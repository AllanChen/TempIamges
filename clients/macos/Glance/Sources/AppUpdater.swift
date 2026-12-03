import AppKit
import Sparkle

@MainActor
final class AppUpdater {
    static let shared = AppUpdater()
    private let updater = SPUUpdater(hostBundle: .main, applicationBundle: .main,
                                     userDriver: LaunchUpdateDriver(), delegate: nil)
    private var started = false

    func start() {
        guard !started else { return }
        do {
            // Older installations may still have Sparkle's periodic scheduler enabled.
            if updater.automaticallyChecksForUpdates { updater.automaticallyChecksForUpdates = false }
            try updater.start()
            started = true
            // Explicit checks also find versions skipped in previous releases.
            updater.checkForUpdates()
        } catch {
            Logger.warning("Could not start the Glance updater: \(error.localizedDescription)")
        }
    }
}

/// Sparkle owns compatibility checks, signature verification, installation and relaunch.
@MainActor
private final class LaunchUpdateDriver: NSObject, SPUUserDriver {
    private var updating = false
    private lazy var notice = InspectToastWindow()

    func showUpdateFound(with appcastItem: SUAppcastItem, state: SPUUserUpdateState,
                         reply: @escaping (SPUUserUpdateChoice) -> Void) {
        guard appcastItem.signingValidationStatus == .succeeded else {
            Logger.warning("Ignoring a Glance update without a verified feed signature")
            reply(.dismiss)
            return
        }
        guard !appcastItem.isInformationOnlyUpdate else {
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
        if updating { NSAlert(error: error).runModal() }
        acknowledgement()
    }

    func dismissUpdateInstallation() {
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

    func showUpdateNotFoundWithError(_ error: Error, acknowledgement: @escaping () -> Void) { acknowledgement() }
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
