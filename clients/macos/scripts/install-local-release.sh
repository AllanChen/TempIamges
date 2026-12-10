#!/bin/bash
# Stage and verify on the destination volume before replacing the installed bundle.
set -euo pipefail
source_app=${1:?Missing built app}
target=${2:?Missing installation path}
target_dir=$(dirname "$target")
bundle_id() { plutil -extract CFBundleIdentifier raw "$1/Contents/Info.plist"; }

if [[ -L "$target" || ( -e "$target" && "$(bundle_id "$target")" != com.glance.app ) ]]; then
    echo "Expected a Glance application at $target; check the existing item." >&2
    exit 1
fi
stage=$(mktemp -d "$target_dir/.glance-install.XXXXXXXX")
trap 'rm -rf "$stage"' EXIT
ditto "$source_app" "$stage/Glance.app"
if [[ "$(bundle_id "$stage/Glance.app")" != com.glance.app || ! -x "$stage/Glance.app/Contents/MacOS/Glance" ]]; then
    echo "Expected a Release build of com.glance.app." >&2
    exit 1
fi
codesign --verify --deep --strict "$stage/Glance.app"

# Quit only the installed copy, and reopen it only if it was running.
# Apple's atomic swap leaves the previous app intact if installation fails.
xcrun swift - "$stage/Glance.app" "$target" <<'SWIFT'
import AppKit
import Darwin

let staged = URL(fileURLWithPath: CommandLine.arguments[1])
let target = URL(fileURLWithPath: CommandLine.arguments[2]).standardizedFileURL
let existing = FileManager.default.fileExists(atPath: target.path)
let running = NSRunningApplication.runningApplications(withBundleIdentifier: "com.glance.app").filter {
    $0.bundleURL?.standardizedFileURL.path == target.path
}
for app in running { app.terminate() }
let deadline = Date().addingTimeInterval(15)
while running.contains(where: { !$0.isTerminated }) && Date() < deadline {
    RunLoop.current.run(until: Date().addingTimeInterval(0.1))
}
if running.contains(where: { !$0.isTerminated }) {
    fputs("Quit the installed Glance and try again.\n", stderr)
    exit(1)
}
if renamex_np(staged.path, target.path, existing ? UInt32(RENAME_SWAP) : UInt32(RENAME_EXCL)) != 0 {
    perror("Installing Glance")
    exit(1)
}
if !running.isEmpty {
    let launch = Process()
    launch.executableURL = URL(fileURLWithPath: "/usr/bin/open")
    launch.arguments = [target.path]
    try launch.run()
    launch.waitUntilExit()
    if launch.terminationStatus != 0 {
        fputs("Glance was installed. Open it from Applications to restart it.\n", stderr)
        exit(1)
    }
}
SWIFT
echo "Installed $target"
