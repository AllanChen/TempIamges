import AppKit

/// Account purchases and payments stay separate from Widget execution.
final class BillingCoordinator {
  static let shared = BillingCoordinator()
  private final class Payment {
    let order: BillingOrder
    let ownerID: Int
    let panel: BillingWindow
    weak var parent: NSWindow?
    let started = Date()
    var poll: DispatchWorkItem?
    var finished = false
    var abandoned = false
    var displayedSlow = false
    init(
      order: BillingOrder, ownerID: Int, panel: BillingWindow, parent: NSWindow?
    ) {
      self.order = order
      self.ownerID = ownerID
      self.panel = panel
      self.parent = parent
    }
  }
  private var panels: [UUID: BillingWindow] = [:]
  private var payments: [String: Payment] = [:]
  private var owners: [NSObjectProtocol] = []
  private let toast = InspectToastWindow()
  private init() {
    owners.append(
      NotificationCenter.default.addObserver(
        forName: NSWindow.willCloseNotification, object: nil, queue: .main
      ) { [weak self] note in
        guard let self, let closed = note.object as? NSWindow else { return }
        for payment in self.payments.values where payment.parent === closed {
          payment.abandoned = true
          payment.panel.dismiss()
        }
      })
    owners.append(
      NotificationCenter.default.addObserver(forName: .authDidChange, object: nil, queue: .main) {
        [weak self] _ in
        guard let self else { return }
        let id = AuthManager.shared.session?.user.id
        for payment in self.payments.values where payment.ownerID != id {
          payment.poll?.cancel()
          payment.abandoned = true
        }
      })
  }
  private func makePanel(over parent: NSWindow?) -> BillingWindow {
    let panel = BillingWindow()
    panel.currency = BillingManager.shared.pricing?.defaultCurrency ?? "USD"
    panel.onCheckout = { [weak self, weak panel, weak parent] product, pack, tier, currency, price in
      guard let panel else { return }
      self?.checkout(
        product: product, pack: pack, tier: tier, currency: currency, displayedPrice: price,
        panel: panel, parent: parent)
    }
    panel.onResumeOrder = { [weak self, weak panel, weak parent] order in
      guard let panel else { return }
      self?.resumePayment(order, panel: panel, parent: parent)
    }
    return panel
  }
  private static func featureKey(_ title: String) -> String {
    if title == "Compress".localized || title == "Compress…".localized { return "compress" }
    if title == "Copy Image".localized { return "copy" }
    if title.localizedCaseInsensitiveContains("base64") { return "base64" }
    if title == "Export".localized { return "convert" }
    if title == "Save".localized { return "edit" }
    return "export"
  }
  @discardableResult
  func requireLocalTool(_ title: String, over parent: NSWindow?, source: URL? = nil) -> Bool {
    let manager = BillingManager.shared
    manager.observeForUse()
    // Paid Widget results and captures are usable independently of Pro.
    if let source,
      WidgetTaskManager.shared.completedRecord(for: source) != nil
        || BillingResultAccess.contains(source) || CaptureOutput.isCapture(source)
    {
      return true
    }
    guard !manager.localToolsAllowed else {
      let key = Self.featureKey(title)
      manager.trackTrialActivity(key)
      return true
    }
    manager.track("feature_click", feature: Self.featureKey(title))
    manager.track("locked_click", feature: Self.featureKey(title))
    let panel = makePanel(over: parent)
    if manager.entitlements?.licenseStatus == "active" && !manager.hasPro {
      if manager.deviceWasReleased {
        panel.showStatus(
          title: "This Mac was released".localized,
          subtitle: "Your files, history and credits are kept.".localized,
          primary: "Reactivate this Mac".localized, secondary: "Continue free".localized,
          onPrimary: {
            manager.activateDevice { result in
              if case .success = result { panel.showAccount() } else { panel.showDevices() }
            }
          }, onSecondary: { panel.dismiss() }, iconName: "BillingWarning")
      } else {
        panel.showDevices()
      }
      retain(panel)
      panel.present(over: parent)
      return false
    }
    if manager.offlineAuthorizationExpired {
      panel.showStatus(
        title: "Connect to verify your Pro license".localized,
        subtitle:
          "Your offline authorization has expired. Connect to refresh it without purchasing again."
          .localized,
        primary: "Verify license".localized, secondary: "Continue free".localized,
        onPrimary: {
          let verify = {
            manager.refreshEntitlements { result in
              if case .failure(let error) = result {
                panel.showError(error.localizedDescription)
              } else {
                panel.showAccount()
              }
            }
          }
          if AuthManager.shared.isSignedIn { verify() } else { panel.showLogin(completion: verify) }
        }, onSecondary: { panel.dismiss() })
      retain(panel)
      panel.present(over: parent)
      return false
    }
    panel.showStatus(
      title: String(format: "%@ requires Pro".localized, title),
      subtitle:
        "Viewing, comparing, capturing and AI Widgets remain available. Files and results are kept."
        .localized,
      primary: "View Pro".localized, secondary: "Cancel".localized,
      onPrimary: { [weak panel] in panel?.showPro() },
      onSecondary: { [weak panel] in panel?.dismiss() })
    retain(panel)
    panel.present(over: parent)
    return false
  }
  private func retain(_ panel: BillingWindow) {
    let key = UUID()
    panels[key] = panel
    panel.onDismiss = { [weak self] in self?.panels.removeValue(forKey: key) }
  }
  @discardableResult
  func requireWidgetSignIn(
    over parent: NSWindow?, freeWidget: Bool, completion: @escaping () -> Void
  ) -> Bool {
    guard !AuthManager.shared.isSignedIn else { return true }
    let panel = makePanel(over: parent)
    let hasParent = parent != nil
    retain(panel)
    panel.showLogin(freeWidget: freeWidget) { [weak panel, weak parent] in
      panel?.dismiss()
      // Let the login sheet detach before presenting a Widget input sheet.
      DispatchQueue.main.async { [weak parent] in
        guard (!hasParent || parent?.isVisible == true), AuthManager.shared.isSignedIn else { return }
        completion()
      }
    }
    panel.present(over: parent)
    return false
  }
  /// Preflight only: no task, upload or debit exists until completion returns a quote.
  /// `onNeedsAttention` fires once if the check needs the user (an error, or a top-up) and so shows a panel.
  func confirmWidgetTask(widget: WidgetManifest, command: WidgetCommand, mediaURLs: [URL],
                         over parent: NSWindow?, liveCompare: Bool = false, onNeedsAttention: (() -> Void)? = nil,
                         completion: @escaping (WidgetTaskQuote?) -> Void) {
    let panel = makePanel(over: parent)
    retain(panel)
    let ownerID = AuthManager.shared.session?.user.id
    let hadParent = parent != nil
    var finished = false
    var checking = false
    panel.taskJourneyID = UUID().uuidString
    if liveCompare {
      BillingManager.shared.track("feature_click", journeyID: panel.taskJourneyID, feature: "live_compare")
    }
    var evidence: WidgetVideoEvidence?
    var preparedVideoURL: URL?
    var presented = false
    func present() {
      guard !presented else { return }
      presented = true
      onNeedsAttention?()
      panel.present(over: parent)
    }
    let release = panel.onDismiss
    panel.onDismiss = {
      release?()
      panel.onDismiss = nil
      panel.onResumeTask = nil
      guard !finished else { return }
      finished = true
      completion(nil)
    }
    func active() -> Bool {
      !finished && AuthManager.shared.session?.user.id == ownerID
        && (!hadParent || parent?.isVisible == true)
    }
    func loading() {
      panel.showStatus(title: "Checking task price".localized,
                       subtitle: "No upload or charge until you confirm.".localized,
                       primary: "Cancel".localized, onPrimary: { panel.dismiss() })
    }
    func refreshQuote() {
      guard active() else { panel.dismiss(); return }
      guard !checking else { return }
      checking = true
      loading()
      var body: [String: Any] = ["widgetID": widget.id, "commandID": command.id]
      if let evidence { body["evidence"] = evidence.dictionary }
      BillingManager.shared.request("/api/v2/task-quotes", body: body) { (result: Result<WidgetTaskQuote, Error>) in
        checking = false
        guard active() else { panel.dismiss(); return }
        switch result {
        case .failure(let error): present(); panel.showError(error.localizedDescription, retry: refreshQuote)
        case .success(var quote):
          quote.preparedVideoURL = preparedVideoURL
          quote.billingIntentID = panel.taskJourneyID
          quote.topupOrderID = panel.taskTopupOrderID
          panel.taskName = widget.displayName
          panel.taskCost = quote.totalCredits
          panel.taskBalance = quote.balance
          panel.requiresTaskConfirmation = true
          panel.autoSubmit = true
          // Resuming after payment only refreshes the price. It never starts work.
          panel.onResumeTask = refreshQuote
          if quote.balance < quote.totalCredits {
            present()
            if let journey = panel.taskJourneyID {
              BillingManager.shared.track("insufficient", id: "insufficient-" + journey, journeyID: journey, feature: "widget")
            }
            BillingManager.shared.refreshPricing { result in
              guard active() else { panel.dismiss(); return }
              switch result {
              case .failure(let error): panel.showError(error.localizedDescription, retry: refreshQuote)
              case .success: panel.showTopup()
              }
            }
            return
          }
          guard let expires = BillingDates.parse(quote.expiresAt), expires > Date() else { refreshQuote(); return }
          finished = true
          panel.onResumeTask = nil
          panel.dismiss()
          completion(quote)
        }
      }
    }
    loading()
    if widget.usesDurationBilling {
      guard mediaURLs.count == 1, let source = mediaURLs.first else {
        present()
        panel.showError("Select one video per task.".localized)
        return
      }
      WidgetTaskClient.shared.prepareLocalInput(source) { local in
        DispatchQueue.main.async {
          guard active() else { panel.dismiss(); return }
          switch local {
          case .failure(let error): present(); panel.showError(error.localizedDescription)
          case .success(let url):
            preparedVideoURL = url
            WidgetVideoEvidence.inspect(url) { result in
              guard active() else { panel.dismiss(); return }
              switch result {
              case .failure(let error): present(); panel.showError(error.localizedDescription)
              case .success(let value): evidence = value; refreshQuote()
              }
            }
          }
        }
      }
    } else { refreshQuote() }
  }

  func showAuthenticationError(_ message: String) {
    if panels.values.contains(where: { $0.displayAuthenticationError(message) }) { return }
    let panel = makePanel(over: NSApp.mainWindow)
    retain(panel)
    panel.showLogin { [weak panel] in panel?.showAccount() }
    panel.present(over: NSApp.mainWindow)
    panel.displayAuthenticationError(message)
  }
  func showAccount(over parent: NSWindow? = nil, wallet: Bool = false) {
    let panel = makePanel(over: parent)
    retain(panel)
    let show = { [weak panel] in if wallet { panel?.showWallet() } else { panel?.showAccount() } }
    if AuthManager.shared.isSignedIn {
      show()
      BillingManager.shared.refreshWallet { _ in panel.refreshAccountState() }
      BillingManager.shared.refreshEntitlements { _ in panel.refreshAccountState() }
    } else {
      panel.showLogin { BillingManager.shared.refreshWallet { _ in show() } }
    }
    panel.present(over: parent)
  }
  func showPro(over parent: NSWindow? = nil, source: String = "pro") {
    let panel = makePanel(over: parent)
    panel.proSource = source
    retain(panel)
    BillingManager.shared.refreshPricing { result in
      switch result {
      case .success: panel.showPro()
      case .failure(let error): panel.showError(error.localizedDescription)
      }
      panel.present(over: parent)
    }
  }

  func showProEntry(over parent: NSWindow? = nil) {
    if BillingManager.shared.shouldManagePro {
      showAccount(over: parent)
    } else {
      showPro(over: parent)
    }
  }
  private func checkout(
    product: String, pack: BillingPack?, tier: BillingTier?, currency: String,
    displayedPrice: BillingPrice, panel: BillingWindow, parent: NSWindow?
  ) {
    let purchaseJourneyID = product == "pro" ? panel.proJourneyID : panel.taskJourneyID
    BillingManager.shared.track("checkout_click", journeyID: purchaseJourneyID, feature: product)
    guard AuthManager.shared.isSignedIn else {
      panel.showLogin(purchase: product != "credits") {
        // The user reviews the refreshed offer after login; never open
        // checkout automatically from a stale anonymous price.
        BillingManager.shared.refreshPricing { _ in
          if product == "credits" {
            panel.showTopup()
          } else {
            panel.showPro()
          }
        }
      }
      return
    }
    #if MAS
    purchaseFromAppStore(product: product, pack: pack, tier: tier, panel: panel, parent: parent)
    return
    #else
    let key = UUID().uuidString
    func create() {
      BillingManager.shared.createOrder(
        product: product, pack: pack, tier: tier, currency: currency, key: key,
        displayedPrice: displayedPrice, intentID: purchaseJourneyID
      ) { [weak self, weak panel, weak parent] result in
        guard let self, let panel else { return }
        switch result {
        case .failure(let error as BillingAPIError) where error.code == "price_changed":
          BillingManager.shared.refreshPricing { _ in
            panel.showStatus(
              title: "The price changed".localized,
              subtitle: "Review the latest price before paying.".localized,
              primary: "Review price".localized,
              onPrimary: {
                if product == "credits" {
                  panel.showTopup()
                } else {
                  panel.showPro()
                }
              })
          }
        case .failure(let error as BillingAPIError) where error.code == "pending_order":
          if let data = error.details,
            let bytes = try? JSONSerialization.data(withJSONObject: data),
            let order = try? JSONDecoder().decode(BillingOrder.self, from: bytes)
          {
            panel.showStatus(
              title: "You have an unpaid order".localized, subtitle: order.id,
              primary: "Continue payment".localized,
              secondary: "Not now".localized,
              onPrimary: { self.resumePayment(order, panel: panel, parent: parent) },
              onSecondary: { panel.dismiss() })
          } else {
            panel.showError(error.localizedDescription)
          }
        case .failure(let error): panel.showError(error.localizedDescription, retry: create)
        case .success(let checkout):
          guard let userID = AuthManager.shared.session?.user.id else { return }
          let payment = Payment(
            order: checkout.order, ownerID: userID, panel: panel, parent: parent
          )
          self.track(payment)
          if let raw = checkout.checkoutUrl, let url = URL(string: raw), url.scheme == "https" {
            NSWorkspace.shared.open(url)
          }
          self.showPayment(payment)
          self.poll(payment)
        }
      }
    }
    create()
    #endif
  }
  #if MAS
  /// App Store build: Apple's purchase sheet replaces the hosted checkout. The
  /// service grants the purchase before StoreKit's transaction is finished.
  private func purchaseFromAppStore(
    product: String, pack: BillingPack?, tier: BillingTier?, panel: BillingWindow, parent: NSWindow?
  ) {
    guard let productID = pack.map(AppStorePurchases.productID(pack:))
      ?? tier.map(AppStorePurchases.productID(tier:)) else { return }
    func purchase() {
      panel.showStatus(
        title: "Waiting for the App Store…".localized,
        subtitle: "Complete the purchase in the App Store window.".localized,
        primary: "Close".localized, onPrimary: { panel.dismiss() })
      AppStorePurchases.shared.purchase(productID) { [weak self, weak panel, weak parent] result in
        guard let self, let panel else { return }
        switch result {
        case .success(let status):
          guard let userID = AuthManager.shared.session?.user.id else { return }
          self.fulfilled(Payment(order: status.order, ownerID: userID, panel: panel, parent: parent), status: status)
        case .failure(AppStorePurchaseError.cancelled):
          product == "credits" ? panel.showTopup() : panel.showPro()
        case .failure(AppStorePurchaseError.pending):
          panel.showStatus(
            title: "Purchase awaiting approval".localized,
            subtitle: AppStorePurchaseError.pending.localizedDescription,
            primary: "Done".localized, onPrimary: { panel.dismiss() })
        case .failure(let error as BillingAPIError) where error.code == "app_store_account_mismatch":
          panel.showError(error.localizedDescription)
        case .failure(let error as BillingAPIError) where error.code.hasPrefix("app_store_"):
          // Apple charged, but the service has not recorded it yet. The
          // transaction stays open and is retried automatically.
          panel.showStatus(
            title: "Purchase received, still confirming".localized,
            subtitle: error.localizedDescription,
            primary: "Done".localized, onPrimary: { panel.dismiss() },
            iconName: "BillingWarning",
            explanation: "If it hasn't arrived after you reopen Glance, choose Glance > Restore Purchases.".localized)
        case .failure(let error):
          panel.showError(error.localizedDescription, retry: purchase)
        }
      }
    }
    purchase()
  }
  #endif
  private func showPayment(_ payment: Payment, confirming: Bool = false) {
    guard !payment.abandoned else { return }
    let slow = Date().timeIntervalSince(payment.started) > 120
    payment.panel.showStatus(
      title: slow
        ? "Payment confirmation is taking longer".localized
        : confirming
          ? "Confirming your payment".localized : "Complete payment in your browser".localized,
      subtitle: slow
        ? "If you have been charged, your purchase will arrive automatically. Please do not pay again."
          .localized
        : "Your purchase is confirmed only after the payment provider notifies Glance.".localized,
      rows: [
        ("Order".localized, payment.order.id),
        (
          "Amount".localized,
          BillingManager.shared.money(payment.order.amount, currency: payment.order.currency)
        ),
      ],
      primary: slow ? "Contact support".localized : "I have completed payment".localized,
      secondary: slow ? "Check again".localized : "Abandon payment".localized,
      onPrimary: { [weak self, weak payment] in
        guard let self, let payment else { return }
        if slow {
          self.contactSupport(order: payment.order.id)
        } else {
          self.showPayment(payment, confirming: true)
          self.poll(payment)
        }
      },
      onSecondary: { [weak self, weak payment] in
        guard let self, let payment else { return }
        if slow { self.poll(payment) } else { self.confirmAbandon(payment) }
      }, iconName: "BillingTasks")
    if payment.order.currency == "CNY" {
      payment.panel.showPaymentHelp("WeChat Pay is unavailable?".localized) {
        [weak self, weak payment] in if let payment { self?.showWeChatHelp(payment) }
      }
    }
  }
  private func showWeChatHelp(_ payment: Payment) {
    payment.panel.showStatus(
      title: "WeChat Pay is unavailable?".localized,
      subtitle:
        "The cashier may hide WeChat Pay when the buyer's monthly merchant limit is reached."
        .localized,
      primary: "Switch to USD payment".localized, secondary: "Cancel".localized,
      onPrimary: { [weak self, weak payment] in
        guard let self, let payment else { return }
        BillingManager.shared.request("/api/v2/orders/\(payment.order.id)/abandon", body: [:]) {
          (result: Result<EmptyBillingResponse, Error>) in
          switch result {
          case .failure(let error):
            payment.panel.showError(
              error.localizedDescription, retry: { self.showWeChatHelp(payment) })
          case .success:
            payment.abandoned = true
            payment.panel.currency = "USD"
            if payment.order.product == "credits" {
              payment.panel.showTopup()
            } else {
              payment.panel.showPro()
            }
          }
        }
      }, onSecondary: { [weak self] in self?.showPayment(payment) }, iconName: "BillingWarning",
      explanation:
        "If you have paid, check the order first. Otherwise you can use a USD order with card, Apple Pay or Google Pay."
        .localized)
  }
  private func confirmAbandon(_ payment: Payment) {
    payment.panel.showStatus(
      title: "Abandon this payment?".localized,
      subtitle:
        "If you have already paid, check the result instead of paying again. Unpaid checkout sessions expire automatically."
        .localized,
      primary: "I have paid, check again".localized, secondary: "Abandon payment".localized,
      onPrimary: { [weak self] in
        self?.showPayment(payment, confirming: true)
        self?.poll(payment)
      },
      onSecondary: {
        payment.abandoned = true
        BillingManager.shared.request("/api/v2/orders/\(payment.order.id)/abandon", body: [:]) {
          (_: Result<EmptyBillingResponse, Error>) in
        }
        payment.panel.dismiss()
      })
  }
  private func poll(_ payment: Payment) {
    payment.poll?.cancel()
    guard !payment.finished, payment.ownerID == AuthManager.shared.session?.user.id else { return }
    BillingManager.shared.order(payment.order.id) { [weak self, weak payment] result in
      guard let self, let payment, !payment.finished else { return }
      if case .success(let status) = result {
        if status.order.isPaid {
          self.fulfilled(payment, status: status)
          return
        }
        if status.order.status == "refunded" {
          payment.finished = true
          self.payments.removeValue(forKey: payment.order.id)
          BillingManager.shared.refreshEntitlements()
          BillingManager.shared.refreshWallet()
          return
        }
        if status.order.status == "expired" {
          payment.finished = true
          if !payment.abandoned {
            payment.panel.showStatus(
              title: "Order expired".localized,
              subtitle: "If payment was completed, it will still be credited after confirmation."
                .localized,
              primary: "Try again".localized,
              onPrimary: {
                if payment.order.product == "credits" {
                  payment.panel.showTopup()
                } else {
                  payment.panel.showPro()
                }
              })
          }
          return
        }
      }
      if !payment.abandoned, !payment.displayedSlow, Date().timeIntervalSince(payment.started) > 120
      {
        payment.displayedSlow = true
        self.showPayment(payment, confirming: true)
      }
      let next = DispatchWorkItem { [weak self, weak payment] in
        if let payment { self?.poll(payment) }
      }
      payment.poll = next
      DispatchQueue.main.asyncAfter(deadline: .now() + 3, execute: next)
    }
  }
  private func fulfilled(_ payment: Payment, status: BillingOrderStatus) {
    payment.finished = true
    payment.poll?.cancel()
    forget(payment.order.id, userID: payment.ownerID)
    AuthManager.shared.updateCredits(status.balance)
    BillingManager.shared.refreshWallet()
    if payment.order.product == "credits",
       let journey = payment.panel.taskJourneyID, payment.order.intentID == journey {
      payment.panel.taskTopupOrderID = payment.order.id
    }
    if !payment.abandoned, payment.panel.requiresTaskConfirmation,
       let resume = payment.panel.onResumeTask {
      resume()
      return
    }
    BillingManager.shared.refreshEntitlements(activate: true) { [weak self, weak payment] _ in
      guard let self, let payment else { return }
      if !payment.abandoned {
        if payment.order.product != "credits"
          && BillingManager.shared.entitlements?.licenseStatus == "active"
          && !BillingManager.shared.hasPro
        {
          payment.panel.showDevices()
        } else {
          var rows = [("Current balance".localized, String(status.balance))]
          if payment.order.product != "credits" {
            rows = [
              (
                "Purchase gift".localized,
                String(format: "%d credits".localized, status.order.bonusCredits)
              ),
              ("Current balance".localized, String(status.balance)),
              ("Updates".localized, "Lifetime, free".localized),
              (
                "Active Macs".localized,
                "\(BillingManager.shared.entitlements?.devices.count ?? 0) / \(BillingManager.shared.entitlements?.deviceLimit ?? 2)"
              ),
            ]
          }
          payment.panel.showStatus(
            title: payment.order.product == "credits"
              ? "Credits have arrived".localized : "Pro is activated".localized,
            subtitle: payment.order.id, rows: rows, primary: "Done".localized,
            onPrimary: {
              if payment.parent?.isVisible == true {
                payment.panel.dismiss()
              } else if payment.order.product == "credits" {
                payment.panel.showWallet()
              } else {
                payment.panel.showAccount()
              }
            }, iconName: "BillingSuccess")
        }

      } else if let parent = payment.parent ?? NSApp.keyWindow {
        self.toast.show(
          message: "Your purchase has arrived.".localized, kind: .success, over: parent)
      }
    }
  }
  func handlePaymentReturn(_ url: URL) -> Bool {
    guard url.scheme == ClientEnvironment.urlScheme, url.host == "payment", url.path == "/return",
      let id = URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: {
        $0.name == "order"
      })?.value,
      id.range(of: "^order_[A-Za-z0-9-]{1,80}$", options: .regularExpression) != nil
    else { return false }
    if let payment = payments[id], payment.ownerID == AuthManager.shared.session?.user.id {
      payment.finished = false
      payment.abandoned = false
      payment.panel.present(over: payment.parent?.isVisible == true ? payment.parent : nil)
      showPayment(payment, confirming: true)
      poll(payment)
    } else {
      let panel = makePanel(over: nil)
      retain(panel)
      if AuthManager.shared.isSignedIn {
        lookupReturn(id, panel: panel)
      } else {
        panel.showLogin { [weak self, weak panel] in
          if let panel { self?.lookupReturn(id, panel: panel) }
        }
        panel.present()
      }
    }
    return true
  }
  private func lookupReturn(_ id: String, panel: BillingWindow) {
    BillingManager.shared.order(id) { [weak self, weak panel] result in
      guard let self, let panel, let owner = AuthManager.shared.session?.user.id else { return }
      switch result {
      case .failure(let error): panel.showError(error.localizedDescription)
      case .success(let status):
        let payment = Payment(
          order: status.order, ownerID: owner, panel: panel, parent: nil)
        self.track(payment)
        self.showPayment(payment, confirming: true)
        self.poll(payment)
      }
      panel.present()
    }
  }
  private func resumePayment(_ order: BillingOrder, panel: BillingWindow, parent: NSWindow?) {
    BillingManager.shared.request("/api/v2/orders/\(order.id)/checkout", body: [:]) {
      [weak self] (result: Result<BillingCheckout, Error>) in
      switch result {
      case .failure(let error): panel.showError(error.localizedDescription)
      case .success(let checkout):
        guard let self, let owner = AuthManager.shared.session?.user.id else { return }
        let payment = Payment(
          order: checkout.order, ownerID: owner, panel: panel, parent: parent)
        self.track(payment)
        if let raw = checkout.checkoutUrl, let url = URL(string: raw), url.scheme == "https" {
          NSWorkspace.shared.open(url)
        }
        self.showPayment(payment)
        self.poll(payment)
      }
    }
  }
  private func track(_ payment: Payment) {
    payments[payment.order.id] = payment
    remember(payment.order.id, userID: payment.ownerID)
    let onDismiss = payment.panel.onDismiss
    payment.panel.onDismiss = { [weak payment] in
      payment?.abandoned = true
      onDismiss?()
    }
  }
  private func remember(_ id: String, userID: Int) {
    let key = "glance.billing.pending.\(userID)"
    var ids = UserDefaults.standard.stringArray(forKey: key) ?? []
    if !ids.contains(id) { ids.append(id) }
    UserDefaults.standard.set(ids, forKey: key)
  }
  private func forget(_ id: String, userID: Int) {
    let key = "glance.billing.pending.\(userID)"
    UserDefaults.standard.set(
      (UserDefaults.standard.stringArray(forKey: key) ?? []).filter { $0 != id }, forKey: key)
  }

  func showNotice(_ message: String, over parent: NSWindow) {
    toast.show(message: message, kind: .info, over: parent, duration: 4)
  }
  func showTrialEnded(over parent: NSWindow) {
    let panel = makePanel(over: parent)
    retain(panel)
    panel.showStatus(
      title: "Your full trial has ended".localized,
      subtitle:
        "Viewing, comparing, capturing and AI Widgets remain available. Files and results are kept."
        .localized,
      primary: "View Pro".localized, secondary: "Continue free".localized,
      onPrimary: { panel.showPro() }, onSecondary: { panel.dismiss() })
    panel.present(over: parent)
  }
  func restorePendingPayments() {
    guard let owner = AuthManager.shared.session?.user.id else { return }
    for id in UserDefaults.standard.stringArray(forKey: "glance.billing.pending.\(owner)") ?? []
    where payments[id]?.finished != false {
      BillingManager.shared.order(id) { [weak self] result in
        guard let self, AuthManager.shared.session?.user.id == owner,
          case .success(let status) = result
        else { return }
        let panel = self.makePanel(over: nil)
        let payment = Payment(
          order: status.order, ownerID: owner, panel: panel, parent: nil)
        payment.abandoned = true
        self.payments[id] = payment
        if status.order.isPaid {
          self.fulfilled(payment, status: status)
        } else if status.order.status == "pending" {
          self.poll(payment)
        } else {
          self.forget(id, userID: owner)
          self.payments.removeValue(forKey: id)
        }
      }
    }
  }
  private func contactSupport(order: String) {
    guard let email = BillingManager.shared.pricing?.supportEmail, !email.isEmpty else { return }
    var c = URLComponents()
    c.scheme = "mailto"
    c.path = email
    c.queryItems = [URLQueryItem(name: "subject", value: "Glance payment \(order)")]
    if let url = c.url { NSWorkspace.shared.open(url) }
  }
}
