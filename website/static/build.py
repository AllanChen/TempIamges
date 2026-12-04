#!/usr/bin/env python3
"""Build the Glance website into ./public for Cloudflare Pages.

Pages live in src/pages/*.html. Each starts with a metadata comment:
  <!-- path: /pricing/ | zh: 价格 | en: Pricing | nav: pricing -->
The builder wraps every page with the shared header, footer and head tags,
copies src/assets, and writes Pages control files.
"""
from __future__ import annotations

import json
import os
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
import sys
import re
import shutil
from html import escape
from pathlib import Path
from localize import localize
from homepage import render_home

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
OUT = ROOT / "public"
SITE = "https://glancepreview.com"
# The former address and www redirect to SITE in functions/_middleware.js.
SUPPORT_EMAIL = "support@glancepreview.com"
SUPPORT = f'<a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a>'
SUPPORT_X_URL = "https://x.com/Sir03834855"
TELEGRAM_URL = "https://t.me/+zKBUO5oNceJiYWI1"
# Public profiles of the same product, for the Organization schema and llms.txt.
SAME_AS = [SUPPORT_X_URL, TELEGRAM_URL, "https://www.macosmenubar.com/glance-preview",
           "https://www.indiehackers.com/product/glance-preview"]
SUPPORT_X_HANDLE = "@Sir03834855"
SUPPORT_X = f'<a href="{SUPPORT_X_URL}" target="_blank" rel="noopener">{SUPPORT_X_HANDLE}</a>'
# The signed appcast supplies both the download version and its release date.
SPARKLE = "{http://www.andymatuschak.org/xml-namespaces/sparkle}"
release = max(ET.parse(SRC / "updates/appcast.xml").findall("./channel/item"),
              key=lambda item: int(item.findtext(SPARKLE + "version")))
VERSION = release.findtext(SPARKLE + "shortVersionString")
DMG = f"/download/Glance-{VERSION}.dmg"
# A pre-release version keeps beta positioning; a final version must ship a notarized DMG.
PRERELEASE = "-" in VERSION
UPDATED = parsedate_to_datetime(release.findtext("pubDate")).date().isoformat()
# IndexNow ownership key. It is public by design: the deploy script pings
# api.indexnow.org with changed URLs, and engines verify it at /<key>.txt.
INDEXNOW_KEY = "909a04701230a0b72c22faa5c10d16e1"

WIN_HOST = "downloads.glancepreview.com"


def windows_release() -> dict:
    """Glance for Windows is hosted on R2 (too large for Pages), so its facts come from
    src/windows-release.json instead of being computed from a local file."""
    from urllib.parse import urlparse
    data = json.loads((SRC / "windows-release.json").read_text(encoding="utf-8"))
    version = data.get("version", "")
    if not re.fullmatch(r"\d+\.\d+\.\d+", version):
        raise SystemExit(f"windows-release.json: bad version {version!r}")
    if not data.get("minimumOs"):
        raise SystemExit("windows-release.json: missing minimumOs")
    for kind, suffix in (("setup", "-Setup.exe"), ("zip", ".zip")):
        item = data.get(kind) or {}
        url = urlparse(item.get("url", ""))
        if url.scheme != "https" or url.hostname != WIN_HOST:
            raise SystemExit(f"windows-release.json: {kind} url must be https://{WIN_HOST}/...")
        if not url.path.endswith(f"/Glance-{version}-win-x64{suffix}"):
            raise SystemExit(f"windows-release.json: {kind} file name must match version {version}")
        if not isinstance(item.get("bytes"), int) or isinstance(item.get("bytes"), bool) or item["bytes"] <= 0:
            raise SystemExit(f"windows-release.json: {kind} bytes must be a positive integer")
        if not re.fullmatch(r"[0-9a-f]{64}", item.get("sha256", "")):
            raise SystemExit(f"windows-release.json: {kind} sha256 must be 64 lowercase hex digits")
        if set(item["sha256"]) == {"0"} or item["bytes"] < 1_000_000:
            # Placeholder values: package and upload first, then record the real size and hash.
            raise SystemExit(f"windows-release.json: {kind} still has placeholder size/SHA-256; "
                             "run GlanceWin/package.ps1, upload to R2 and fill in the real values")
        item["size"] = f"{item['bytes'] / 1_000_000:.1f} MB"
    return data


WIN = windows_release()
WIN_VERSION = WIN["version"]

SNAPSHOT = json.loads((SRC / "public-snapshot.json").read_text(encoding="utf-8"))
PRICING_FALLBACK = SNAPSHOT["pricing"]

# The homepage is also published in Japanese and German. Their links to other
# pages go to the English versions.
HOME_EXTRA = ("ja", "de")
HTML_LANG = {"zh": "zh-CN", "en": "en", "ja": "ja", "de": "de"}
OG_LOCALE = {"zh": "zh_CN", "en": "en_US", "ja": "ja_JP", "de": "de_DE"}
HREFLANG = {"zh": "zh-Hans", "en": "en", "ja": "ja", "de": "de"}
LANGUAGE_NAME = {"zh": "中文", "en": "English", "ja": "日本語", "de": "Deutsch"}
HOME_META = {
    "ja": ("Glance Preview — AI ツールと画像比較を備えた Mac 用画像・動画ビューア",
           "Glance Preview は Mac 用の画像・動画ビューアです。画像を並べて比較し、画像内の文字を認識し、その場で AI ツールを使えます。Apple シリコン搭載 Mac 向けに無料でダウンロードできます。"),
    "de": ("Glance Preview — Bild- und Videobetrachter für den Mac mit KI-Werkzeugen und Bildvergleich",
           "Glance Preview ist ein Bild- und Videobetrachter für den Mac: Bilder nebeneinander vergleichen, Text in Bildern erkennen und KI-Werkzeuge direkt nutzen. Kostenloser Download für Macs mit Apple Silicon."),
}
EXTRA_LANGUAGES = ["ja", "de"]
LANGUAGE_NAMES = LANGUAGE_NAME
LANGUAGES = {
    code: (prefix, HTML_LANG[code], HREFLANG[code], OG_LOCALE[code])
    for code, prefix in (("zh", ""), ("en", "/en"), ("ja", "/ja"), ("de", "/de"))
}


def prefix(lang: str) -> str:
    return "" if lang == "zh" else "/" + lang


def page_languages(path: str, page_paths: set[str]) -> tuple[str, ...]:
    if path not in page_paths:
        return ("zh",)
    return ("zh", "en") + tuple(code for code in EXTRA_LANGUAGES if path == "/" or path in TRANSLATIONS[code])


def url_for(lang: str, base_path: str) -> str:
    return prefix(lang) + base_path


def languages_for(base_path: str) -> list[str]:
    return ['zh', 'en'] + [code for code in EXTRA_LANGUAGES if base_path == '/' or base_path in TRANSLATIONS[code]]


NAV = [
    ("features", "/#loop", "功能", "Features", "機能", "Funktionen"),
    ("widgets", "/widgets/", "AI Widget", "AI Widgets", "AI Widget", "KI-Widgets"),
    ("pricing", "/pricing/", "价格", "Pricing", "料金", "Preise"),
    ("install", "/install/", "安装", "Install", "インストール", "Installation"),
]

DESCRIPTIONS = {
    '/': ('Glance Preview 是 Mac 图片和视频查看器，支持并排对比、图片文字识别和就地 AI 工具。免费下载 Apple 芯片 Mac '
          + ('内测版。' if PRERELEASE else '版。'),
          'View images and videos on your Mac, compare changes side by side, and run AI tools where you work. Download '
          + ('the Glance Preview beta' if PRERELEASE else 'Glance Preview') + ' for Apple silicon.'),
    '/pricing/': ('Glance Preview 看图、对比、截图免费，没有订阅；Pro 是一次性买断，云端 AI Widget 按次消耗点数，新账号送 100 点。首次启动有 14 天完整试用。',
                 'Yes, Glance Preview is free to view, compare and capture images, with no subscription. Pro is a one-time purchase; cloud AI Widgets use credits (100 free on signup). 14-day full trial.'),
    '/widgets/': ('查看 Glance Preview AI Widget 的功能、每次点数价格、处理模型与媒体上传说明。',
                 'Explore Glance Preview AI Widgets for your images and videos, including upscaling and background removal. See per-run credits and processing details.'),
    '/ai-models/': ('公开了解 Glance Preview 各 AI Widget 的底层模型、版本信息、第三方处理服务和功能范围，无需登录。',
                    'Public disclosure of the AI models, version information, processing services and capabilities behind Glance Preview Widgets. No login required.'),
    '/install/': ('下载 Glance Preview macOS ' + ('内测版' if PRERELEASE else '版') + '，查看系统要求、安装步骤、首次启动说明和文件校验值。',
                 'Download Glance Preview for Apple silicon Macs. Find system requirements, ' + ('beta ' if PRERELEASE else '')
                 + 'installation instructions, first-launch help, and the download checksum.'),
    '/terms/': ('阅读 Glance Preview 的服务条款、账户与许可、云端任务和付款规则。',
               'Read the Glance Preview terms of service for the Mac app, accounts, licenses, cloud tasks, and payments.'),
    '/privacy/': ('了解 Glance Preview 的本地处理、云端 Widget 媒体上传和账户数据隐私政策。',
                 'Learn how Glance Preview handles local processing, media uploaded for cloud Widgets, and account data in its privacy policy.'),
    '/refunds/': ('阅读 Glance Pro 和点数充值包退款政策，以及云端任务失败的退点说明。',
                 'Read the refund policy for Glance Pro and credit packs, and how refunds work when cloud Widget tasks fail.'),
    '/acceptable-use/': ('阅读 Glance Preview AI Widget 的可接受使用政策、素材授权要求和违规内容举报方式。',
                        'Read the acceptable use policy for Glance Preview AI Widgets, media permissions, and how to report prohibited content.'),
    '/compare-images-mac/': ('在 Mac 上用 Glance Preview 并排或滑杆对比两张图片，检查原图和处理结果的细节。',
                            'Compare two images on Mac side by side or with a reveal slider: what Preview and Quick Look can do, and the free comparison view in Glance Preview.'),
    '/copy-text-from-image-mac/': ('在 Mac 上从图片选取并复制文字。了解系统自带方法和 Glance Preview 的本地文字识别步骤及限制。',
                                  'Copy text from an image on Mac: use Live Text in Preview or Photos, or select text right in the image with free on-device OCR in Glance Preview.'),
}

PAGE_TITLES = {
    '/install/': ('下载 Glance Preview Mac 版：免费 DMG，支持 Apple 芯片',
                  'Download Glance Preview for Mac: Free DMG for Apple Silicon'),
    '/pricing/': ('Glance Preview 免费吗？价格：免费看图、Pro 一次买断、AI 按点数',
                  'Is Glance Preview Free? Pricing: Free Viewer, Pro One-Time, AI Credits'),
    '/compare-images-mac/': ('Mac 上对比两张图片：并排与滑杆检查 · Glance Preview',
                            'Compare Two Images on Mac, Side by Side — Glance Preview'),
    '/copy-text-from-image-mac/': ('Mac 图片文字识别与复制教程 · Glance Preview',
                                  'Copy Text from an Image on Mac: Live Text and OCR · Glance Preview'),
}


def widget_cards(lang: str, limit: int = 0) -> str:
    cards = []
    for widget in SNAPSHOT["widgets"][:limit or None]:
        # Japanese and German pages use the English catalog text with localized labels.
        name = widget["name"] if lang == "zh" else widget["enName"]
        summary = widget["summary"] if lang == "zh" else widget["enSummary"]
        cost = widget["creditCost"]
        billing = widget.get("billing") or {}
        if cost == 0:
            price = {"zh": "免费", "en": "Free", "ja": "無料", "de": "Kostenlos"}[lang]
        elif billing.get("mode") == "duration" and billing.get("unitSeconds"):
            seconds = billing["unitSeconds"]
            price = {"zh": f"{cost} 点 / {seconds} 秒", "en": f"{cost} credits / {seconds} sec",
                     "ja": f"{cost} クレジット / {seconds} 秒", "de": f"{cost} Credits / {seconds} s"}[lang]
        else:
            price = {"zh": f"{cost} 点 / 次", "en": f"{cost} credits / run",
                     "ja": f"{cost} クレジット / 回", "de": f"{cost} Credits / Ausführung"}[lang]
        privacy = ({"zh": "运行时上传所选媒体到云端处理", "en": "Uploads selected media for cloud processing",
                    "ja": "実行時に選択したメディアをクラウドにアップロードして処理", "de": "Lädt die ausgewählten Medien zur Verarbeitung in die Cloud hoch"}
                   if widget["uploadsMedia"] else
                   {"zh": "在 Glance 服务端处理", "en": "Processed by Glance servers",
                    "ja": "Glance のサーバーで処理", "de": "Wird auf Glance-Servern verarbeitet"})[lang]
        cards.append(f'<article class="widget"><div class="widget-icon" aria-hidden="true">{escape(name[:1])}</div>'
                     f'<div class="widget-body"><div class="widget-top"><h3>{escape(name)}</h3><span class="price">{escape(price)}</span></div>'
                     f'<p>{escape(summary)}</p><div class="meta">{escape(privacy)}</div></div></article>')
    return "".join(cards)


def pricing_cards(lang: str, kind: str) -> str:
    pricing = PRICING_FALLBACK
    available = pricing.get("enabled") and pricing.get("paymentsAvailable")
    if not available:
        message = (("In-app purchases are not open during this beta." if PRERELEASE else "In-app purchases are not open yet.")
                   if lang == "en" else ("内测期间应用内购买尚未开放。" if PRERELEASE else "应用内购买暂未开放。"))
        return f'<p class="notice">{message}</p>'
    currency = {"en": "USD", "ja": "JPY", "de": "EUR"}.get(lang, "CNY")
    english = lang != "zh"  # ja/de keep the API's English plan names, exactly like site.js
    rows = []
    items = pricing.get("proTiers" if kind == "tiers" else "packs") or []
    for item in items:
        amount = (item.get(currency) or {}).get("amount")
        if not item.get("enabled") or amount is None:
            continue
        if currency in ("JPY", "EUR"):  # same text as site.js money(): JP¥1480, €9.99
            value = amount if currency == "JPY" else amount / 100
            money = {"JPY": "JP¥", "EUR": "€"}[currency] + (str(int(value)) if value == int(value) else f"{value:.2f}")
        else:
            money = ("$" if currency == "USD" else "¥") + f"{amount / 100:g}"
        if kind == "tiers":
            name = item["name"] if english else {"Personal": "个人版", "Duo": "双机版", "Team (5 people)": "多人版"}.get(item["name"], item["name"])
            if item['id'] == 'team':
                macs = '5 people · 1 Mac each' if english else '5 人 · 每人 1 台 Mac'
            elif english:  # same wording as site.js
                macs = f'{item["deviceLimit"]} Mac' + ('' if item["deviceLimit"] == 1 else 's')
            else:
                macs = f'{item["deviceLimit"]} 台 Mac'
            rows.append(f'<div class="tier"><div class="tier-head"><b>{escape(name)}</b><span class="tier-macs">{macs}</span></div><div class="tier-price">{money}</div></div>')
        else:
            points = (item.get(currency) or {}).get("points", 0)
            unit = "credits" if english else "点"
            shown = f"{points:,}" if lang in EXTRA_LANGUAGES else points  # site.js prints 1,500
            rows.append(f'<div class="pack"><b>{shown}</b><span>{unit} · {money}</span></div>')
    return "".join(rows) or ('<p class="notice">Prices are not published yet.</p>' if english else '<p class="notice">价格尚未公布。</p>')


def bi(zh: str, en: str, tag: str = "span", ja: str | None = None, de: str | None = None) -> str:
    """Shared chrome text. Japanese and German fall back to English when not given."""
    return "".join(f'<{tag} lang="{lang}">{text}</{tag}>'
                   for lang, text in (("zh", zh), ("en", en), ("ja", ja or en), ("de", de or en)))


def header(active: str, lang: str, options: list[tuple[str, str]]) -> str:
    links = "".join(
        f'<a class="hide-sm" href="{href}"{" aria-current=\"page\"" if key == active else ""}>{bi(zh, en, ja=ja, de=de)}</a>'
        for key, href, zh, en, ja, de in NAV)
    # A <details> menu needs no script; site.js only closes it on outside click or Escape.
    items = "".join(f'<a class="lang-option" href="{href}" hreflang="{HREFLANG[option]}"'
                    f'{" aria-current=\"true\"" if option == lang else ""}>{LANGUAGE_NAME[option]}</a>'
                    for option, href in options)
    toggles = (f'<details class="lang-menu"><summary class="lang-toggle" aria-label="Language">{LANGUAGE_NAME[lang]}</summary>'
               f'<div class="lang-menu-list">{items}</div></details>')
    return f"""<a class="skip" href="#main">{bi("跳到正文", "Skip to content", ja="本文へ移動", de="Zum Inhalt springen")}</a>
<header class="site-header"><div class="wrap">
  <a class="brand" href="/">Glance<span class="brand-dot" aria-hidden="true"></span></a>
  <nav class="nav" aria-label="Main">{links}
    {toggles}
    <button class="theme-toggle" type="button" aria-label="{ {'zh':'切换浅色','en':'Switch to light','ja':'ライトに切り替え','de':'Helles Design'}[lang] }" aria-pressed="false"><svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"></path></svg><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14a9 9 0 0 1-10.5-10.5A9 9 0 1 0 20.5 14Z"></path></svg></button>
    <details class="mobile-nav"><summary aria-label="{ {'zh':'菜单','en':'Menu','ja':'メニュー','de':'Menü'}[lang] }">☰</summary><div>{links.replace('class="hide-sm"', '')}</div></details>
    <a class="btn btn-primary" href="/#download">{bi("下载", "Download", ja="入手")}</a>
  </nav>
</div></header>"""


def footer() -> str:
    legal = lambda zh, en, ja, de: bi(zh, en, ja=ja + "（英語）", de=de + " (Englisch)")
    return f"""<footer class="site-footer"><div class="wrap">
  <div class="footer-grid">
    <div>
      <a class="brand" href="/" style="display:flex;padding:0;color:var(--text)"><img src="/assets/img/logo-256.png" alt="" width="30" height="30">Glance Preview</a>
      <p style="margin:14px 0 0;max-width:320px">{bi("AI 时代的 Preview。看图看视频，不满意就地用 AI 改，改完对比确认。",
        "The Preview for the AI era. View images and video, fix them in place with AI, then compare to confirm.",
        ja="AI 時代の Preview。画像や動画を開き、その場で AI で直して、比較して確かめる。",
        de="Die Vorschau für das KI-Zeitalter: Bilder und Videos ansehen, direkt mit KI überarbeiten und vergleichen.")}</p>
    </div>
    <div><h4>{bi("产品", "Product", ja="製品", de="Produkt")}</h4>
      <a href="/#loop">{bi("功能", "Features", ja="機能", de="Funktionen")}</a><a href="/widgets/">{bi("AI Widget", "AI Widgets", ja="AI Widget", de="KI-Widgets")}</a>
      <a href="/ai-models/">{bi("AI 模型说明", "AI Model Disclosure", ja="AI モデルの開示", de="Offenlegung der KI-Modelle")}</a>
      <a href="/pricing/">{bi("价格", "Pricing", ja="料金", de="Preise")}</a><a href="/install/">{bi("下载与安装", "Download & install", ja="ダウンロードとインストール", de="Download &amp; Installation")}</a></div>
    <div><h4>{bi("使用指南", "Guides", ja="ガイド", de="Anleitungen")}</h4>
      <a href="/compare-images-mac/">{bi("对比两张图片", "Compare two images", ja="2 枚の画像を比較", de="Zwei Bilder vergleichen")}</a>
      <a href="/copy-text-from-image-mac/">{bi("从图片复制文字", "Copy text from an image", ja="画像から文字をコピー", de="Text aus einem Bild kopieren")}</a>
      <a href="/en/use-cases/">{bi("使用场景", "Use cases", ja="使い方", de="Anwendungsfälle")}</a>
      <a href="/en/blog/">{bi("博客", "Blog", ja="ブログ", de="Blog")}</a></div>
    <div><h4>{bi("政策", "Legal", ja="規約とポリシー", de="Rechtliches")}</h4>
      <a href="/terms/">{legal("服务条款", "Terms of Service", "利用規約", "Nutzungsbedingungen")}</a><a href="/privacy/">{legal("隐私政策", "Privacy Policy", "プライバシーポリシー", "Datenschutzerklärung")}</a>
      <a href="/refunds/">{legal("退款政策", "Refund Policy", "返金ポリシー", "Rückerstattungsrichtlinie")}</a><a href="/acceptable-use/">{legal("可接受使用政策", "Acceptable Use Policy", "利用ポリシー", "Nutzungsrichtlinie")}</a></div>
    <div><h4>{bi("支持", "Support", ja="サポート", de="Support")}</h4>
      <a href="{SUPPORT_X_URL}" target="_blank" rel="noopener">{bi("X 私信 @Sir03834855", "DM @Sir03834855 on X", ja="X で @Sir03834855 に連絡", de="@Sir03834855 auf X kontaktieren")}</a>
      <a href="{TELEGRAM_URL}" target="_blank" rel="noopener">{bi("Telegram 群组", "Telegram group", ja="Telegram グループ", de="Telegram-Gruppe")}</a>
      <a href="mailto:{SUPPORT_EMAIL}">{SUPPORT_EMAIL}</a>
      <a href="/acceptable-use/#report">{legal("举报违规内容", "Report content", "違反コンテンツを報告", "Inhalte melden")}</a></div>
  </div>
  <div class="footer-bottom">
    <span>© 2026 Glance Preview · glancepreview.com</span>
    <span>{bi("付款由 Pancake by Waffo 作为记录商户（Merchant of Record）处理。",
      "Payments are processed by Pancake by Waffo as Merchant of Record.",
      ja="お支払いは Pancake by Waffo が販売事業者（Merchant of Record）として処理します。",
      de="Zahlungen wickelt Pancake by Waffo als Merchant of Record ab.")}</span>
  </div>
</div></footer>"""


def homepage_schema(lang: str, description: str) -> str:
    data = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "Organization", "@id": SITE + "/#organization", "name": "Glance Preview", "alternateName": "Glance",
             "url": SITE + "/", "logo": SITE + "/assets/img/logo-256.png", "sameAs": SAME_AS},
            {"@type": "WebSite", "@id": SITE + "/#website", "name": "Glance Preview", "alternateName": "Glance",
             "url": SITE + "/", "inLanguage": ["zh-CN", "en", "ja", "de"],
             "publisher": {"@id": SITE + "/#organization"}},
            {"@type": "SoftwareApplication", "@id": SITE + "/#app", "name": "Glance Preview", "alternateName": "Glance",
             "url": SITE + prefix(lang) + "/",
             "description": description, "applicationCategory": "MultimediaApplication",
             "operatingSystem": "macOS 12.3 or later, Apple silicon",
             "softwareVersion": VERSION, "downloadUrl": SITE + DMG,
             "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}},
            {"@type": "SoftwareApplication", "@id": SITE + "/#app-windows", "name": "Glance for Windows",
             "url": SITE + prefix(lang) + "/",
             "applicationCategory": "MultimediaApplication",
             "operatingSystem": "Windows 10 version 2004 or later, Windows 11, x64",
             "softwareVersion": WIN_VERSION, "downloadUrl": WIN["setup"]["url"],
             "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}},
        ],
    }
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('<', '\\u003c') + '</script>'


def page_schema(meta: dict, lang: str, base_path: str, title: str, main_html: str) -> str:
    """BreadcrumbList for indexable pages, plus FAQPage built from the visible guide-faq section."""
    if meta.get('noindex') or base_path == '/404':
        return ''
    from html import unescape
    home = {'zh': '首页', 'en': 'Home', 'ja': 'ホーム', 'de': 'Start'}[lang]
    name = meta.get(lang) or re.split(r'\s[·—|]\s', title)[0]
    graph = [{"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": home, "item": SITE + (prefix(lang) or '') + '/'},
        {"@type": "ListItem", "position": 2, "name": name, "item": SITE + prefix(lang) + base_path}]}]
    section = re.search(r'<section class="guide-section guide-faq".*?</section>', main_html, re.S)
    if section:
        text = lambda s: re.sub(r'\s+', ' ', unescape(re.sub(r'<[^>]+>', '', s))).strip()
        pairs = [(text(q), text(a)) for q, a in re.findall(r'<h3[^>]*>(.*?)</h3>\s*<p[^>]*>(.*?)</p>', section.group(0), re.S)]
        if pairs:
            graph.append({"@type": "FAQPage", "inLanguage": HTML_LANG[lang], "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in pairs]})
    data = {"@context": "https://schema.org", "@graph": graph}
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False).replace('<', '\\u003c') + '</script>'


def page(meta: dict, body: str, lang: str, page_paths: set[str]) -> str:
    if '{{HOME_CONTENT}}' in body:
        body = body.replace('{{HOME_CONTENT}}', render_home(lang, SNAPSHOT, DMG, VERSION, DMG_SIZE, DMG_SHA256, WIN))
    base_path = meta['path']
    path = prefix(lang) + base_path
    if lang in HOME_META:
        title, desc = HOME_META[lang]
    else:
        title = f'{meta[lang]} · Glance Preview'
        if base_path == '/':
            title = 'Glance Preview: Mac Image Viewer with One-Click AI Fixes' if lang == 'en' else 'Glance Preview — Mac 图片与视频查看器、AI 工具和图片对比'
        elif base_path in PAGE_TITLES:
            title = PAGE_TITLES[base_path][lang == 'en']
        desc = DESCRIPTIONS.get(base_path, (meta['zh'] + ' · Glance Preview', meta['en'] + ' · Glance Preview'))[lang == 'en']
    translated = set(TRANSLATIONS[lang]) if lang in EXTRA_LANGUAGES else None
    if lang in EXTRA_LANGUAGES and base_path != '/':
        tmeta, body = TRANSLATIONS[lang][base_path]
        title, desc = tmeta['title'], tmeta['desc']
    main_html = localize(body, lang, page_paths, translated)
    schema = homepage_schema(lang, desc) if base_path == '/' else page_schema(meta, lang, base_path, title, main_html)
    title, desc = escape(title, quote=True), escape(desc, quote=True)
    canonical = SITE + path
    languages = page_languages(base_path, page_paths)
    alternatives = ''
    if base_path in page_paths:
        options = [(other, prefix(other) + base_path) for other in languages]
        alternatives = '\n'.join(f'<link rel="alternate" hreflang="{HREFLANG[other]}" href="{SITE}{prefix(other)}{base_path}">'
                                 for other in languages)
        alternatives += f'\n<link rel="alternate" hreflang="x-default" href="{SITE}/en{base_path}">'
    else:
        options = [('zh', base_path), ('en', '/en/')]
    robots = '<meta name="robots" content="noindex">' if meta.get("noindex") else ""
    # Pancake by Waffo store verification; checked on the homepage only.
    verify = '<meta name="waffo-verify" content="26c71f44eeec84b752100c39e4b32fc3">' if meta["path"] == "/" else ""
    return f"""<!doctype html>
<html lang="{HTML_LANG[lang]}" data-lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canonical}">
{alternatives}
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta property="og:locale" content="{OG_LOCALE[lang]}">
<meta property="og:image" content="{SITE}/assets/video/glance-demo-poster{'' if lang == 'zh' else '-en'}.jpg">
<meta property="og:url" content="{canonical}">
<meta name="twitter:card" content="summary_large_image">
{schema}
<meta name="theme-color" content="#151514">
<script src="/assets/theme-init.js?v={ASSET_VERSION}"></script>
{robots}
{verify}
<link rel="icon" type="image/png" href="/assets/img/favicon-64.png?v=1.1.6">
<link rel="apple-touch-icon" href="/assets/img/logo-256.png?v=1.1.6">
<link rel="stylesheet" href="/assets/site.css?v={ASSET_VERSION}">
<link rel="stylesheet" href="/assets/fonts.css?v={ASSET_VERSION}">
<link rel="stylesheet" href="/assets/shizuka.css?v={ASSET_VERSION}">
</head>
<body>
{localize(header(meta.get('nav', ''), lang, options), lang, page_paths, translated)}
<main id="main">
{main_html}
</main>
{localize(footer(), lang, page_paths, translated)}
<script src="/assets/site.js?v={ASSET_VERSION}" defer></script>
<script src="/assets/presentation.js?v={ASSET_VERSION}" defer></script>
</body>
</html>
"""


def price_facts() -> dict:
    """Answer-first copy quotes Pro prices; read them from the public snapshot so they never go stale."""
    tiers = {t["id"]: t for t in PRICING_FALLBACK.get("proTiers", [])}
    def money(tier, cur):
        amount = (tiers.get(tier, {}).get(cur) or {}).get("amount")
        if amount is None:
            return "—"
        if cur == "JPY":
            return f"¥{amount:,}"
        value = f"{amount / 100:.2f}"
        return {"USD": f"${value}", "EUR": f"{value.replace('.', ',')} €", "CNY": f"¥{value}"}[cur]
    return {"{{PRO_PERSONAL_USD}}": money("personal", "USD"), "{{PRO_PERSONAL_EUR}}": money("personal", "EUR"),
            "{{PRO_PERSONAL_JPY}}": money("personal", "JPY"), "{{PRO_PERSONAL_CNY}}": money("personal", "CNY"),
            "{{TRIAL_DAYS}}": str(PRICING_FALLBACK.get("trialDays", 14)), "{{SIGNUP_CREDITS}}": str(PRICING_FALLBACK.get("signupCredits", 100))}


def render(text: str, lang: str) -> str:
    replacements = {
        "{{SUPPORT_X}}": SUPPORT_X, "{{SUPPORT_X_URL}}": SUPPORT_X_URL, "{{SUPPORT_X_HANDLE}}": SUPPORT_X_HANDLE,
        "{{SUPPORT}}": SUPPORT, "{{VERSION}}": VERSION, "{{DMG}}": DMG,
        "{{UPDATED}}": UPDATED, "{{SITE}}": SITE,
        "{{PRICING_JSON}}": json.dumps(PRICING_FALLBACK, ensure_ascii=False).replace('<', '\\u003c'),
        "{{PRICING_TIERS}}": pricing_cards(lang, "tiers"),
        "{{PRICING_PACKS}}": pricing_cards(lang, "packs"),
        "{{WIDGET_CARDS_ALL}}": widget_cards(lang),
        "{{WIDGET_CARDS_HOME}}": widget_cards(lang, 6),
        "{{DMG_SIZE}}": DMG_SIZE, "{{DMG_SHA256}}": DMG_SHA256,
        **price_facts(),
        "{{WIN_VERSION}}": WIN_VERSION,
        "{{WIN_SETUP_URL}}": WIN["setup"]["url"], "{{WIN_SETUP_SIZE}}": WIN["setup"]["size"],
        "{{WIN_SETUP_SHA256}}": WIN["setup"]["sha256"],
        "{{WIN_ZIP_URL}}": WIN["zip"]["url"], "{{WIN_ZIP_SIZE}}": WIN["zip"]["size"],
        "{{WIN_ZIP_SHA256}}": WIN["zip"]["sha256"],
    }
    for key, value in replacements.items():
        text = text.replace(key, value)
    leftover = re.findall(r"\{\{[A-Z0-9_]+\}\}", text)
    if leftover:
        raise SystemExit(f"Unresolved placeholders: {leftover}")
    return text


def asset_version() -> str:
    """Content hash of the shared CSS and JS, so every change gets a new URL
    and no browser or edge cache can serve a stale script."""
    import hashlib
    digest = hashlib.sha256()
    for name in ("site.css", "site.js", "shizuka.css", "theme-init.js", "presentation.js", "fonts.css"):
        digest.update((SRC / "assets" / name).read_bytes())
    return digest.hexdigest()[:10]


ASSET_VERSION = asset_version()


def dmg_facts() -> tuple[str, str]:
    import hashlib
    path = SRC / DMG.lstrip("/")
    if not path.exists():
        raise SystemExit(f"Missing download: {path}")
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    return f"{path.stat().st_size / 1_000_000:.1f} MB", digest


DMG_SIZE, DMG_SHA256 = dmg_facts()


def dmg_notarized() -> bool:
    """Check new Mac releases with Gatekeeper; carry forward only the already approved public DMG on Windows."""
    import subprocess
    if os.name == "nt" and os.environ.get("GLANCE_RELEASE_PLATFORM") == "windows":
        import hashlib
        def public(path):
            return subprocess.check_output(["curl.exe", "-fsS", "--retry", "2", "--max-time", "180",
                                            SITE + path + "?verify=" + DMG_SHA256])
        if public("/updates/appcast.xml") != (SRC / "updates/appcast.xml").read_bytes():
            raise SystemExit("The signed Mac update feed differs from production. Publish the Mac release first.")
        if hashlib.sha256(public(DMG)).hexdigest() != DMG_SHA256:
            raise SystemExit("The Mac download differs from the public DMG. A new Mac package requires Gatekeeper.")
        install_page = public("/en/install/").decode("utf-8")
        return (f"SHA-256: {DMG_SHA256}" in install_page
                and "The app is notarized by Apple" in install_page)
    path = str(SRC / DMG.lstrip("/"))
    checks = (["xcrun", "stapler", "validate", path],
              ["spctl", "-a", "-t", "open", "--context", "context:primary-signature", path])
    try:
        return all(subprocess.run(c, capture_output=True, timeout=60).returncode == 0 for c in checks)
    except (OSError, subprocess.TimeoutExpired):
        return False


NOTARIZED = dmg_notarized()
if not PRERELEASE and not NOTARIZED:
    raise SystemExit(f"Release {VERSION} requires a notarized, stapled DMG: {DMG}")
SALES_OPEN = bool(PRICING_FALLBACK.get("enabled") and PRICING_FALLBACK.get("paymentsAvailable"))
FLAGS = {"beta": PRERELEASE, "notarized": NOTARIZED, "sales": SALES_OPEN}


def conditional(text: str) -> str:
    """Resolve <!--if:flag-->…<!--endif--> and <!--if:!flag-->…<!--endif--> (innermost first)
    so release-dependent copy always matches the DMG and sales state being published."""
    def choose(match: re.Match) -> str:
        negate, flag, content = match.groups()
        if flag not in FLAGS:
            raise SystemExit(f"Unknown build flag: {flag}")
        return content if FLAGS[flag] != bool(negate) else ""
    pattern = re.compile(r"<!--if:(!?)([a-z]+)-->((?:(?!<!--if:).)*?)<!--endif-->", re.S)
    while True:
        text, count = pattern.subn(choose, text)
        if not count:
            break
    if "<!--if:" in text or "<!--endif-->" in text:
        raise SystemExit("Unbalanced build conditional")
    return text


def load_pages(folder: Path) -> list[tuple[dict, str]]:
    pages = []
    seen = {}
    for source in sorted(folder.glob('*.html')):
        raw = source.read_text(encoding="utf-8")
        match = re.match(r"<!--(.*?)-->\s*", raw, re.S)
        if not match:
            raise SystemExit(f"{source.name}: missing metadata comment")
        meta = dict(part.split(":", 1) for part in (p.strip() for p in match.group(1).split("|")) if part)
        meta = {k.strip(): v.strip() for k, v in meta.items()}
        if "noindex" in meta:
            meta["noindex"] = meta["noindex"] == "true"
        path = meta['path']
        if path in seen:
            raise ValueError(f'Duplicate page path {path}: {seen[path]} and {source.name}')
        seen[path] = source.name
        pages.append((meta, conditional(raw[match.end():])))
    return pages


def load_translations() -> dict[str, dict[str, tuple[dict, str]]]:
    """Load full translated pages from src/i18n/<code>/ for existing page paths."""
    result = {}
    for code in EXTRA_LANGUAGES:
        folder = SRC / 'i18n' / code
        result[code] = {meta['path']: (meta, body) for meta, body in (load_pages(folder) if folder.is_dir() else [])}
    return result


TRANSLATIONS = load_translations()


def git_date(*sources: Path) -> str:
    """Last commit date (YYYY-MM-DD) touching any of the files; '' when git has no answer."""
    import subprocess
    try:
        run = lambda *args: subprocess.run(['git', *args, '--', *map(str, sources)], cwd=ROOT,
                                           capture_output=True, text=True, timeout=20).stdout.strip()
        if run('status', '--porcelain'):  # edited in this deploy, committed right after the build
            from datetime import date
            return date.today().isoformat()
        out = run('log', '-1', '--format=%cs')
    except Exception:
        return ''
    return out if re.fullmatch(r'\d{4}-\d{2}-\d{2}', out) else ''


def page_lastmod(pages) -> dict[str, str]:
    names = {}
    for folder in [SRC / 'pages'] + [SRC / 'i18n' / code for code in EXTRA_LANGUAGES]:
        for source in sorted(folder.glob('*.html')):
            match = re.search(r'path:\s*(\S+)', source.read_text(encoding='utf-8')[:400])
            if match:
                names[(folder.name if folder.name in EXTRA_LANGUAGES else '', match.group(1))] = source
    home_sources = [ROOT / 'homepage.py', SRC / 'homepage.json']
    result = {}
    for meta, _ in pages:
        base = meta['path']
        shared = names.get(('', base))
        for lang in ('zh', 'en', *EXTRA_LANGUAGES):
            source = names.get((lang, base), shared) if lang in EXTRA_LANGUAGES else shared
            if not source:
                continue
            date = git_date(source, *(home_sources if base == '/' else []))
            if date:
                result[prefix(lang) + base] = date
    return result


def main() -> None:
    import xml.etree.ElementTree as ET
    feed = ET.parse(SRC / 'updates/appcast.xml')
    ns = {'sparkle': 'http://www.andymatuschak.org/xml-namespaces/sparkle'}
    if not PRERELEASE:
        items = feed.findall('channel/item')
        current = [item for item in items if item.findtext('sparkle:shortVersionString', namespaces=ns) == VERSION]
        if not current:
            raise SystemExit(f'Update feed must contain release {VERSION}; refusing an empty or stale feed')
        from urllib.parse import urlparse
        for item in items:
            for enclosure in item.iter('enclosure'):
                url = urlparse(enclosure.attrib['url'])
                if url.hostname != 'glancepreview.com':
                    raise SystemExit(f'Unexpected update host: {url.hostname}')
                archive = SRC / url.path.lstrip('/')
                if not archive.is_file() or archive.stat().st_size != int(enclosure.attrib['length']):
                    raise SystemExit(f'Missing or mismatched update archive: {archive}')
    for code, translated_pages in TRANSLATIONS.items():
        unknown = set(translated_pages) - {meta['path'] for meta, _ in load_pages(SRC / 'pages')}
        if unknown:
            raise ValueError(f'{code} translations for unknown pages: {sorted(unknown)}')
    pages = load_pages(SRC / 'pages')
    page_paths = {meta['path'] for meta, _ in pages if not meta.get('noindex')}
    # Validate and render everything before replacing the generated output.
    rendered = []
    for meta, body in pages:
        for lang in page_languages(meta['path'], page_paths):
            path = prefix(lang) + meta['path']
            rendered.append((path, meta.get('noindex'), render(page(meta, body, lang, page_paths), lang)))
    from content import render_content
    rendered.extend(render_content(sys.modules[__name__], page_paths))
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC / 'assets', OUT / 'assets')
    shutil.copytree(SRC / 'download', OUT / 'download')
    shutil.copytree(SRC / 'updates', OUT / 'updates')
    # Glance for Windows checks this once per launch and installs a newer version silently
    # (clients/GlanceWin/src/Glance.App/Updates/AppUpdater.cs); it accepts only the R2 Setup.exe
    # with exactly this size and SHA-256.
    (OUT / 'updates' / 'windows.json').write_text(json.dumps({
        "version": WIN_VERSION,
        "setup": {k: WIN["setup"][k] for k in ("url", "bytes", "sha256")},
    }, indent=2) + "\n", encoding="utf-8")
    paths = []
    for path, noindex, html in rendered:
        if path == '/404':
            target = OUT / "404.html"
        else:
            target = OUT / path.strip('/') / 'index.html'
            if not noindex:
                paths.append(path)
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(html, encoding="utf-8")
    (OUT / "_headers").write_text(f"""/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
/assets/*
  Cache-Control: public, max-age=86400
/download/*
  Cache-Control: public, max-age=3600
  Content-Disposition: attachment
/updates/appcast.xml
  Cache-Control: no-cache
/updates/windows.json
  Cache-Control: no-cache
/pay/*
  Cache-Control: no-store
  X-Robots-Tag: noindex
""", encoding="utf-8")
    retired = sorted(p.name.removesuffix(".sha256") for p in (SRC / "updates").glob("Glance-*.dmg.sha256")
                     if p.name != f"Glance-{VERSION}.dmg.sha256")
    retired_links = "".join(f"/{prefix}/{name} {DMG} 302\n" for name in retired for prefix in ("download", "updates"))
    (OUT / "_redirects").write_text(f"""/refund /refunds/ 301
/refund/ /refunds/ 301
/Glance-1.0.0.dmg {DMG} 302
/Glance-1.0.0-beta.1.dmg {DMG} 302
/download/Glance-1.0.0-beta.1.dmg {DMG} 302
/Glance-1.0.1.dmg {DMG} 302
/download/Glance-1.0.1.dmg {DMG} 302
/download/Glance-1.0.2.dmg {DMG} 302
/updates/Glance-1.0.2.dmg {DMG} 302
/download/Glance-1.0.3.dmg {DMG} 302
/updates/Glance-1.0.3.dmg {DMG} 302
/download/Glance-1.0.4.dmg {DMG} 302
/updates/Glance-1.0.4.dmg {DMG} 302
/download/Glance-1.1.0.dmg {DMG} 302
/updates/Glance-1.1.0.dmg {DMG} 302
/download/Glance-1.1.1.dmg {DMG} 302
/updates/Glance-1.1.1.dmg {DMG} 302
/download/Glance-1.1.2.dmg {DMG} 302
/updates/Glance-1.1.2.dmg {DMG} 302
/download/Glance-1.1.3.dmg {DMG} 302
/updates/Glance-1.1.3.dmg {DMG} 302
/download/Glance-1.1.4.dmg {DMG} 302
/updates/Glance-1.1.4.dmg {DMG} 302
/download/Glance-1.1.5.dmg {DMG} 302
/updates/Glance-1.1.5.dmg {DMG} 302
{retired_links}/download {DMG} 302
/download/ {DMG} 302
/download/windows {WIN["setup"]["url"]} 302
/download/windows-zip {WIN["zip"]["url"]} 302
/aup /acceptable-use/ 301
""", encoding="utf-8")
    from content import llms_text
    (OUT / "llms.txt").write_text(llms_text(sys.modules[__name__], full=False), encoding="utf-8")
    (OUT / "llms-full.txt").write_text(llms_text(sys.modules[__name__], full=True), encoding="utf-8")
    (OUT / "robots.txt").write_text(f"User-agent: *\nAllow: /pay/return/\nDisallow: /pay/\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", encoding="utf-8")
    (OUT / f"{INDEXNOW_KEY}.txt").write_text(INDEXNOW_KEY, encoding="utf-8")
    # lastmod: posts use their updated/date metadata; pages use the last commit date of their source file.
    from content import lastmod_map
    lastmod = {**page_lastmod(pages), **lastmod_map(sys.modules[__name__])}
    urls = "".join(f"<url><loc>{SITE}{p}</loc>" + (f"<lastmod>{lastmod[p]}</lastmod>" if lastmod.get(p) else "") + "</url>"
                   for p in paths)
    (OUT / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n',
        encoding="utf-8")
    print(f"Built {len(list(OUT.rglob('index.html')))} pages into {OUT}")


if __name__ == "__main__":
    main()
