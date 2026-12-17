import { launchMetrics } from './launch-analytics';
import type { Env } from './index';
import { authenticatedUser } from './users';
import { requestDevice } from './entitlements';
import { BillingError, billingBody, billingReply, isoNow, readPricing,sha256 } from './pricing';

const kinds = new Set(['trial_started','first_preview_success','login_prompt','login_success','insufficient','pro_offer','locked_click','trial_activity','checkout_click','feature_click']);
const features = new Set(['live_peek','live_hint','live_start','live_refresh','live_panel','live_repeat','live_compare','widget','compare','convert','compress','copy','export','edit','ocr','base64','pro','credits','account']);
export async function recordBillingEvent(env:Env,request:Request) {
  const body=await billingBody(request),device=await requestDevice(request);
  const user=request.headers.has('Authorization')?await authenticatedUser(env,request):null;
  if (typeof body.id!=='string' || !/^[A-Za-z0-9:_-]{16,128}$/.test(body.id) || !kinds.has(String(body.kind)) ||
    (body.journeyID!=null && (typeof body.journeyID!=='string' || !/^[A-Za-z0-9_-]{16,128}$/.test(body.journeyID))) ||
    (body.feature!=null && !features.has(String(body.feature)))) throw new BillingError('invalid_event','Invalid analytics event.');
  if (['login_success','insufficient'].includes(String(body.kind)) && !user) throw new BillingError('sign_in_required','Sign in is required.',401);
  const optional = (key:string, pattern:RegExp): string|null => {
    const value=body[key];
    if (value==null) return null;
    if (typeof value!=='string' || !pattern.test(value)) throw new BillingError('invalid_event','Invalid client metadata.');
    return value;
  };
  const appVersion=optional('appVersion',/^\d{1,4}\.\d{1,4}(?:\.\d{1,4})?(?:-[a-z0-9.-]{1,24})?$/);
  const appBuild=optional('appBuild',/^\d{1,10}$/);
  const macosVersion=optional('macOS',/^\d{1,3}\.\d{1,3}(?:\.\d{1,3})?$/);
  const architecture=optional('architecture',/^(arm64|x86_64)$/);
  const language=optional('language',/^(en|zh-Hans|ja|de)$/);
  const buildChannel=optional('buildChannel',/^(debug|release)$/);
  const mediaKind=optional('mediaKind',/^(image|video)$/);
  if (body.kind==='first_preview_success' && !mediaKind) throw new BillingError('invalid_event','Successful preview requires a media kind.');
  const mode=env.WAFFO_ENVIRONMENT==='prod' && buildChannel!=='debug'?'prod':'test';
  const now=isoNow(),window=Math.floor(Date.now()/60000);
  const limited=await env.DB.prepare(`INSERT INTO user_auth_limits(key,count,window_start) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN window_start=excluded.window_start THEN count+1 ELSE 1 END,
    window_start=excluded.window_start WHERE window_start!=excluded.window_start OR count<120 RETURNING count`)
    .bind('billing-events:'+device,window).first();
  if (!limited) throw new BillingError('rate_limited','Too many events.',429);
  const ipKey='billing-events-ip:'+await sha256(request.headers.get('CF-Connecting-IP')??'unknown');
  const ipLimited=await env.DB.prepare(`INSERT INTO user_auth_limits(key,count,window_start) VALUES(?,1,?)
    ON CONFLICT(key) DO UPDATE SET count=CASE WHEN window_start=excluded.window_start THEN count+1 ELSE 1 END,
    window_start=excluded.window_start WHERE window_start!=excluded.window_start OR count<1200 RETURNING count`).bind(ipKey,window).first();
  if (!ipLimited) throw new BillingError('rate_limited','Too many events.',429);
  const trialStart=typeof body.startedAt==='string'?Date.parse(body.startedAt):Date.now();
  if (!Number.isFinite(trialStart) || trialStart<1577836800000) throw new BillingError('invalid_trial','Invalid trial start.');
  const start=new Date(Math.min(trialStart,Date.now())).toISOString();
  // Server identity and device scope are part of the key. A caller cannot
  // overwrite another account's event by guessing its client-generated ID.
  const id=[mode,user?.id??'anonymous',device,body.id].join(':');
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO billing_trials(device_hash,user_id,started_at,updated_at) VALUES(?,?,?,?)
      ON CONFLICT(device_hash) DO UPDATE SET user_id=COALESCE(billing_trials.user_id,excluded.user_id),
      started_at=min(billing_trials.started_at,excluded.started_at),updated_at=excluded.updated_at`).bind(device,user?.id??null,start,now),
    env.DB.prepare(`INSERT OR IGNORE INTO billing_events(id,kind,user_id,device_hash,journey_id,feature,created_at,billing_mode,
      app_version,app_build,macos_version,architecture,language,media_kind,trial_started_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .bind(id,body.kind,user?.id??null,device,body.journeyID??null,body.feature??null,now,mode,
        appVersion,appBuild,macosVersion,architecture,language,mediaKind,start)
  ]);
  return billingReply({recorded:true},202);
}
const ratio=(numerator:number,denominator:number)=>({numerator,denominator,rate:denominator?numerator/denominator:null});
export async function billingMetrics(env:Env,request:Request) {
  // Either a preset window or an explicit start (e.g. local midnight or launch time) up to now.
  const params=new URL(request.url).searchParams,start=params.get('from');
  const environment=params.get('environment')??'prod';
  if (!['prod','test'].includes(environment)) throw new BillingError('invalid_environment','Use prod or test.');
  const days=start==null?Number(params.get('days')??30):null,startMs=start==null?NaN:Date.parse(start);
  if (days!=null && ![7,30,90].includes(days)) throw new BillingError('invalid_range','Use 7, 30 or 90 days.');
  if (start!=null && (!Number.isFinite(startMs) || startMs>Date.now() || startMs<Date.now()-366*86400000))
    throw new BillingError('invalid_range','Start must be a valid time within the last year.');
  const until=isoNow(),requestedFrom=new Date(days!=null?Date.now()-days*86400000:startMs).toISOString(),config=await readPricing(env);
  const since=(await env.DB.prepare('SELECT started_at FROM billing_metrics_meta WHERE id=1').first<{started_at:string}>())!.started_at;
  const from=requestedFrom>since?requestedFrom:since;
  // Filter all event reads, including correlated subqueries, in one place.
  const scoped=(sql:string)=>sql.replace(/billing_mode='prod'/g,`billing_mode='${environment}'`)
    .replace(/\bbilling_events\b/g,`(SELECT * FROM billing_events WHERE billing_mode='${environment}')`)
    .replace(/\bwidget_tasks\b/g,`(SELECT * FROM widget_tasks WHERE billing_mode='${environment}')`);
  const one=async(sql:string,args:unknown[]=[])=>env.DB.prepare(scoped(sql)).bind(...args).first<Record<string,number>>();
  const all=async(sql:string,args:unknown[]=[]) => (await env.DB.prepare(scoped(sql)).bind(...args).all()).results;
  const [login,gift,insufficient,taskResume,trial,payments,methods,taskRefunds,cancellations,refunds,locks]=await Promise.all([
    one(`SELECT COUNT(*) denominator,COALESCE(SUM(EXISTS(SELECT 1 FROM billing_events done WHERE done.kind='login_success'
      AND done.journey_id=p.journey_id AND done.device_hash=p.device_hash AND done.created_at>=p.started AND done.created_at<=?)),0) numerator FROM
      (SELECT journey_id,device_hash,MIN(created_at) started FROM billing_events WHERE kind='login_prompt' AND created_at>=? AND journey_id IS NOT NULL GROUP BY journey_id,device_hash) p`,[until,from]),
    one(`SELECT COUNT(*) denominator,COALESCE(SUM(EXISTS(SELECT 1 FROM billing_events e WHERE e.kind='gift_depleted' AND e.user_id=g.user_id)),0) numerator
      FROM user_credit_ledger g WHERE g.reason IN ('signup','signup_bonus') AND g.amount>0 AND g.created_at>=?
      AND EXISTS(SELECT 1 FROM billing_events started LEFT JOIN billing_trials t ON t.device_hash=started.device_hash
        WHERE COALESCE(started.user_id,t.user_id)=g.user_id AND started.kind='trial_started')
      AND julianday(g.created_at)<=julianday(?)-7`,[from,until]),
    one(`SELECT COUNT(*) denominator,COALESCE(SUM(EXISTS(SELECT 1 FROM orders o WHERE o.user_id=e.user_id
      AND o.billing_intent_id=e.journey_id AND o.product='credits' AND o.paid_at IS NOT NULL
      AND COALESCE(o.payment_method,'')!='mock' AND o.billing_mode='prod')),0) numerator FROM
      (SELECT DISTINCT user_id,journey_id FROM billing_events WHERE kind='insufficient' AND created_at>=? AND journey_id IS NOT NULL) e`,[from]),
    one(`SELECT COUNT(*) denominator,COALESCE(SUM(EXISTS(SELECT 1 FROM widget_tasks t WHERE t.topup_order_id=o.id
      AND t.billing_intent_id=o.billing_intent_id AND t.owner_id='user_'||o.user_id)),0) numerator
      FROM orders o WHERE o.product='credits' AND o.paid_at>=? AND o.billing_intent_id IS NOT NULL
      AND COALESCE(o.payment_method,'')!='mock' AND o.billing_mode='prod'`,[from]),
    one(`WITH subjects AS (SELECT COALESCE('user:'||COALESCE(e.user_id,t.user_id),'device:'||e.device_hash) subject,
      COALESCE(e.user_id,t.user_id) user_id,MIN(COALESCE(e.trial_started_at,e.created_at)) started_at
      FROM billing_events e JOIN billing_trials t ON t.device_hash=e.device_hash WHERE e.kind='trial_started' GROUP BY subject)
      SELECT COUNT(*) denominator,COALESCE(SUM(EXISTS(SELECT 1 FROM billing_events e LEFT JOIN billing_trials t ON t.device_hash=e.device_hash
        WHERE e.kind='trial_activity' AND e.feature IN ('compare','convert','widget') AND COALESCE('user:'||COALESCE(e.user_id,t.user_id),'device:'||e.device_hash)=s.subject
        AND julianday(e.created_at) BETWEEN julianday(s.started_at) AND julianday(s.started_at)+?)),0) active,
      COALESCE(SUM(julianday(s.started_at)+?+7<=julianday(?)),0) mature,
      COALESCE(SUM(julianday(s.started_at)+?+7<=julianday(?) AND EXISTS(SELECT 1 FROM orders o WHERE o.user_id=s.user_id
        AND o.product='pro' AND COALESCE(o.payment_method,'')!='mock' AND o.billing_mode='prod'
        AND julianday(o.paid_at) BETWEEN julianday(s.started_at)+?-7 AND julianday(s.started_at)+?+7)),0) converted
      FROM subjects s WHERE s.started_at>=?`,[config.trialDays,config.trialDays,until,config.trialDays,until,config.trialDays,config.trialDays,from]),
    all(`SELECT currency,COUNT(*) created,COUNT(paid_at) paid FROM orders
      WHERE created_at>=? AND COALESCE(payment_method,'')!='mock' AND billing_mode='prod' GROUP BY currency`,[from]),
    all(`SELECT currency,COALESCE(payment_method,'unreported') method,COUNT(*) orders,COUNT(paid_at) paid
      FROM orders WHERE created_at>=? AND COALESCE(payment_method,'')!='mock' AND billing_mode='prod' GROUP BY currency,method`,[from]),
    all(`SELECT t.widget_id,w.name,COUNT(*) tasks,COALESCE(SUM(EXISTS(SELECT 1 FROM user_credit_ledger l WHERE l.id='refund:'||t.id)),0) refunded
      FROM widget_tasks t LEFT JOIN widgets w ON w.id=t.widget_id WHERE t.type='production' AND t.credit_cost>0 AND t.created_at>=? GROUP BY t.widget_id`,[from]),
    one(`SELECT COUNT(*) denominator,COALESCE(SUM(status='cancelled'),0) numerator FROM widget_tasks WHERE type='production' AND created_at>=?`,[from]),
    all(`SELECT product,COUNT(paid_at) paid,SUM(status='refunded') refunded FROM orders
      WHERE paid_at>=? AND COALESCE(payment_method,'')!='mock' AND billing_mode='prod' GROUP BY product`,[from]),
    all(`SELECT feature,COUNT(*) clicks FROM billing_events WHERE kind='locked_click' AND created_at>=? GROUP BY feature ORDER BY clicks DESC`,[from])
  ]);
  // Keep source attribution separate from all-Pro totals. Only a real, matching
  // checkout can count. Trial maturity and the refund window are separate clocks.
  const [usage,purchases,comparison]=await Promise.all([
    one(`WITH devices AS (
      SELECT device_hash,
        MAX(feature='live_repeat') repeated, MAX(feature='live_start') started,
        COUNT(DISTINCT CASE WHEN feature='live_refresh' THEN date(created_at) END) active_days
      FROM billing_events WHERE kind='feature_click' AND feature IN ('live_repeat','live_start','live_refresh')
        AND created_at BETWEEN ? AND ? AND device_hash IS NOT NULL GROUP BY device_hash)
      SELECT COUNT(*) FILTER(WHERE repeated=1) repeated,COUNT(*) FILTER(WHERE started=1) started,
        COUNT(*) FILTER(WHERE active_days>0) refreshed,COUNT(*) FILTER(WHERE active_days>1) reused FROM devices`,[from,until]),
    one(`WITH attributed AS (
      SELECT DISTINCT o.user_id,o.id,o.paid_at,o.status,o.refund_status,o.refunded_at,e.trial_started_at
      FROM billing_events e JOIN billing_events c ON c.journey_id=e.journey_id AND c.device_hash=e.device_hash
        AND c.kind='checkout_click' AND c.feature='pro' AND c.created_at>=e.created_at
      JOIN orders o ON o.billing_intent_id=c.journey_id AND o.user_id=c.user_id AND o.created_at>=c.created_at
      WHERE e.kind='pro_offer' AND e.feature IN ('live_panel','live_hint') AND e.created_at BETWEEN ? AND ?
        AND o.billing_mode='prod' AND o.product='pro' AND o.paid_amount>0 AND o.paid_at BETWEEN o.created_at AND ?
        AND o.payment_method NOT IN ('mock','gift','grant') AND (e.user_id IS NULL OR e.user_id=o.user_id)
        AND NOT EXISTS (SELECT 1 FROM orders prior WHERE prior.user_id=o.user_id AND prior.product='pro'
          AND prior.billing_mode='prod' AND prior.paid_at<o.paid_at AND prior.payment_method!='mock' AND prior.paid_amount>0))
      SELECT COUNT(DISTINCT user_id) buyers,
        COUNT(DISTINCT CASE WHEN status='paid' AND refunded_at IS NULL AND COALESCE(refund_status,'') IN ('','rejected')
          AND julianday(paid_at)+14<=julianday(?) AND julianday(trial_started_at)+?+7<=julianday(?)
          AND julianday(paid_at) BETWEEN julianday(trial_started_at) AND julianday(trial_started_at)+?+7
          AND trial_started_at>=? THEN user_id END) retained FROM attributed`,
      [from,until,until,until,config.trialDays,until,config.trialDays,from]),
    one(`SELECT COUNT(*) tasks,COALESCE(SUM(t.credit_cost),0) credits,
      COALESCE(SUM(CASE WHEN EXISTS(SELECT 1 FROM user_credit_ledger l WHERE l.id='refund:'||t.id)
        THEN t.credit_cost ELSE 0 END),0) refundedCredits, COUNT(DISTINCT t.topup_order_id) linkedTopups
      FROM widget_tasks t WHERE t.type='production' AND t.created_at BETWEEN ? AND ? AND EXISTS(
        SELECT 1 FROM billing_events e WHERE e.feature='live_compare' AND e.kind='feature_click'
        AND e.journey_id=t.billing_intent_id AND t.owner_id='user_'||e.user_id)`,[from,until])
  ]);
  const launch=await launchMetrics(env,from,until,environment);
  return billingReply({live:{usage,purchases,comparison},launch,environment,from,until,days,requestedFrom,instrumentedSince:since,login:ratio(login!.numerator,login!.denominator),giftDepletion:ratio(gift!.numerator,gift!.denominator),
    insufficientTopup:ratio(insufficient!.numerator,insufficient!.denominator),topupTaskSubmission:ratio(taskResume!.numerator,taskResume!.denominator),
    trialActivity:ratio(trial!.active,trial!.denominator),trialConversion:ratio(trial!.converted,trial!.mature),payments,paymentMethods:methods,
    taskRefunds,cancellations:ratio(cancellations!.numerator,cancellations!.denominator),refunds,lockedClicks:locks,
    notes:['Client events are best effort; payment, task and refund counts use server records.',
      'Gift depletion uses cohorts at least 7 days old; trial conversion uses cohorts 7 days past trial end.',
      'Pancake reports the actual payment method on success only. Unpaid USD orders remain unreported; a method-specific failure rate cannot be inferred.']});
}
