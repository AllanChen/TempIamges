import AppKit
import Sparkle

@MainActor
final class AppUpdater: NSObject, NSMenuItemValidation {
    static let shared = AppUpdater()
    private let driver = LaunchUpdateDriver()
    private lazy var updater = SPUUpdater(hostBundle: .main, applicationBundle: .main,
                                          userDriver: driver, delegate: nil)
    private var started = false

    func start() {
        if !ClientEnvironment.isDevelopmentApp { check(manual: false) }
    }

    @objc func checkForUpdates(_ sender: Any?) {
        NSApp.activate(ignoringOtherApps: true)
        check(manual: true)
    }

    func validateMenuItem(_ menuItem: NSMenuItem) -> Bool {
        !updater.sessionInProgress
    }

    private func check(manual: Bool) {
        guard !updater.sessionInProgress else { return }
        do {
            if !started {
                // Older installations may still have Sparkle's periodic scheduler enabled.
                if updater.automaticallyChecksForUpdates { updater.automaticallyChecksForUpdates = false }
                try updater.start()
                started = true
            }
            driver.manualCheck = manual
            updater.checkForUpdates()
        } catch {
            Logger.warning("Could not start the Glance updater: \(error.localizedDescription)")
            if manual { NSAlert(error: error).runModal() }
        }
    }
}

/// Sparkle owns compatibility checks, signature verification, installation and relaunch.
@MainActor
private final class LaunchUpdateDriver: NSObject, SPUUserDriver {
    var manualCheck = false
    private var updating = false
    private lazy var notice = InspectToastWindow()

    func showUpdateFound(with appcastItem: SUAppcastItem, state: SPUUserUpdateState,
                         reply: @escaping (SPUUserUpdateChoice) -> Void) {
        guard appcastItem.signingValidationStatus == .succeeded else {
            Logger.warning("Ignoring a Glance update without a verified feed signature")
            if manualCheck {
                let alert = NSAlert()
                alert.messageText = "The update signature could not be verified.".localized
                alert.runModal()
            }
            reply(.dismiss)
            return
        }
        if manualCheck {
            let alert = NSAlert()
            alert.messageText = String(format: "Glance %@ is available.".localized, appcastItem.displayVersionString)
            if appcastItem.isInformationOnlyUpdate {
                alert.informativeText = "This version requires a manual download.".localized
            } else if !ClientEnvironment.isDevelopmentApp {
                alert.addButton(withTitle: "Install".localized)
                alert.addButton(withTitle: "Cancel".localized)
            }
            guard alert.runModal() == .alertFirstButtonReturn else {
                reply(.dismiss)
                return
            }
        }
        guard !ClientEnvironment.isDevelopmentApp, !appcastItem.isInformationOnlyUpdate else {
            reply(.dismiss)
            return
        }
        updating = true
        NSApp.dockTile.badgeLabel = "Updating…".localized
        if let window = NSApp.keyWindow {
            let message = String(format: "Updating Glance to %@. Glance will reopen automatically.".localized,
                                 appcastItem.displayVersionString)
            notice.show(message: message, over: window)
        }
        reply(.install)
    }

    func showReady(toInstallAndRelaunch reply: @escaping (SPUUserUpdateChoice) -> Void) {
        reply(.install)
    }

    func showUpdaterError(_ error: Error, acknowledgement: @escaping () -> Void) {
        Logger.warning("Glance update failed: \(error.localizedDescription)")
        if manualCheck || updating { NSAlert(error: error).runModal() }
        acknowledgement()
    }

    func dismissUpdateInstallation() {
        manualCheck = false
        if updating {
            NSApp.dockTile.badgeLabel = nil
            notice.orderOut(nil)
            updating = false
        }
    }

    func show(_ request: SPUUpdatePermissionRequest,
              reply: @escaping (SUUpdatePermissionResponse) -> Void) {
        reply(SUUpdatePermissionResponse(automaticUpdateChecks: false, sendSystemProfile: false))
    }

    func showUpdateNotFoundWithError(_ error: Error, acknowledgement: @escaping () -> Void) {
        if manualCheck {
            let alert = NSAlert(error: error)
            alert.alertStyle = .informational
            alert.runModal()
        }
        acknowledgement()
    }
    func showUpdateInstalledAndRelaunched(_ relaunched: Bool, acknowledgement: @escaping () -> Void) { acknowledgement() }

    func showUserInitiatedUpdateCheck(cancellation: @escaping () -> Void) {}
    func showUpdateReleaseNotes(with downloadData: SPUDownloadData) {}
    func showUpdateReleaseNotesFailedToDownloadWithError(_ error: Error) {}
    func showDownloadInitiated(cancellation: @escaping () -> Void) {}
    func showDownloadDidReceiveExpectedContentLength(_ expectedContentLength: UInt64) {}
    func showDownloadDidReceiveData(ofLength length: UInt64) {}
    func showDownloadDidStartExtractingUpdate() {}
    func showExtractionReceivedProgress(_ progress: Double) {}
    func showInstallingUpdate(withApplicationTerminated applicationTerminated: Bool,
                              retryTerminatingApplication: @escaping () -> Void) {}
}
