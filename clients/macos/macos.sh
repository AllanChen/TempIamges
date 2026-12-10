#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
BUILD_SCRIPT="$ROOT_DIR/Glance/build.sh"
SIGNING_SETUP_SCRIPT="$ROOT_DIR/scripts/create-signing-cert.sh"
SIGN_IDENTITY="${GLANCE_SIGN_IDENTITY:-Glance Self-Signed}"

usage() {
    echo "Usage: ./macos.sh [--release]"
    echo "  (default)  Build and launch Glance Dev from this checkout."
    echo "  --release  Build Release and install it at /Applications/Glance.app."
}
if [[ $# -gt 1 ]]; then usage >&2; exit 2; fi
if [[ $# -eq 1 ]]; then
    case "$1" in
        --release)
            export GLANCE_SIGN_IDENTITY="${GLANCE_SIGN_IDENTITY:-Developer ID Application: yongjian chen (4C8WK3Z8YZ)}"
            GLANCE_ALLOW_ADHOC=0 "$BUILD_SCRIPT" Release
            exec "$ROOT_DIR/scripts/install-local-release.sh" "$ROOT_DIR/Glance.app" /Applications/Glance.app
            ;;
        --help|-h) usage; exit 0 ;;
        *) usage >&2; exit 2 ;;
    esac
fi

if [ ! -x "$BUILD_SCRIPT" ]; then
    echo "Error: $BUILD_SCRIPT is missing or not executable."
    exit 1
fi

if [[ "${GLANCE_ALLOW_ADHOC:-0}" != 1 ]] && ! security find-identity -v -p codesigning | grep -F "\"$SIGN_IDENTITY\"" >/dev/null; then
    if [ ! -x "$SIGNING_SETUP_SCRIPT" ]; then
        echo "Error: signing identity '$SIGN_IDENTITY' is missing and setup script was not found."
        exit 1
    fi
    echo "Signing identity '$SIGN_IDENTITY' is missing."
    echo "Running one-time Glance signing setup..."
    if ! "$SIGNING_SETUP_SCRIPT"; then
        echo "Error: signing setup failed. Fix the login keychain before rebuilding."
        echo "Run bash clients/macos/scripts/trust-signing-cert.sh in a local terminal."
        exit 1
    fi
fi

"$ROOT_DIR/run" --stop
"$BUILD_SCRIPT" Debug
exec "$ROOT_DIR/run"
