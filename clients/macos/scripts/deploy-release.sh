#!/bin/bash
# Release from committed main, preserving the caller's working files.
set -euo pipefail
usage() {
    echo 'Usage: clients/macos/scripts/deploy-release.sh [VERSION | --resume VERSION]'
    echo 'Default: increment patch and build, sign, notarize, push release metadata and publish Pages.'
    echo 'Use --resume with the same version after an interruption.'
}
die() { echo "$*" >&2; exit 1; }
mode=new
case "${1:-}" in
    --help|-h) usage; exit 0 ;;
    --resume) mode=resume; shift; [[ $# == 1 ]] || { usage >&2; exit 2; } ;;
esac
[[ $# -le 1 ]] || { usage >&2; exit 2; }
requested=${1:-}
version_pattern='^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$'
[[ $# == 0 || "$requested" =~ $version_pattern ]] || die 'Expected a version such as 1.2.0.'
root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
cd "$root"
[[ "$(git branch --show-current)" == main ]] || die 'Run this script from the main checkout.'
command -v "${WRANGLER:-wrangler}" >/dev/null || die 'Install Wrangler or put its bin directory on PATH, then run wrangler login.'
CLOUDFLARE_ACCOUNT_ID=$("${PYTHON:-python3}" "$root/website/static/pages-account.py")
export CLOUDFLARE_ACCOUNT_ID
base="$root/clients/macos/dist/releases"
mkdir -p "$base"
mkdir "$base/.deploy-lock" 2>/dev/null || die "Release in progress; if interrupted, check before removing $base/.deploy-lock"
trap 'rmdir "$base/.deploy-lock"' EXIT
git fetch origin refs/heads/main
remote=$(git rev-parse FETCH_HEAD)
if [[ "$mode" == new ]]; then
    [[ "$(git rev-parse HEAD)" == "$remote" ]] || die 'Sync main with origin before releasing.'
    # Parse only committed files. Local development edits are outside this release.
    read -r version build < <(python3 - "$requested" <<'PY'
import plistlib, subprocess, sys, xml.etree.ElementTree as ET
def committed(path):
    return subprocess.check_output(["git", "show", "HEAD:" + path])
plist = plistlib.loads(committed("clients/macos/Glance/Info.plist"))
items = ET.fromstring(committed("website/static/src/updates/appcast.xml")).findall("./channel/item")
def parts(s):
    return tuple(map(int, s.split(".")))
current = max(parts(plist["CFBundleShortVersionString"]), *(parts(i.findtext("{*}shortVersionString")) for i in items))
next_version = parts(sys.argv[1]) if sys.argv[1] else (*current[:2], current[2] + 1)
if next_version <= current:
    sys.exit("New release version must exceed the source and website versions.")
build = max(int(plist["CFBundleVersion"]), *(int(i.findtext("{*}version")) for i in items)) + 1
print(".".join(map(str, next_version)), build)
PY
)
else
    version=$requested
fi
state="$base/$version"
work="$state/source"
if [[ ! -d "$state/package" ]]; then
    : "${GLANCE_SIGN_IDENTITY:=Developer ID Application: yongjian chen (4C8WK3Z8YZ)}"
    : "${GLANCE_NOTARY_PROFILE:=glance-notary}"
    : "${GLANCE_UPDATE_KEY_FILE:=$root/infomation/sparkle-update-key.txt}"
    export GLANCE_SIGN_IDENTITY GLANCE_NOTARY_PROFILE GLANCE_UPDATE_KEY_FILE
    [[ "$GLANCE_SIGN_IDENTITY" == 'Developer ID Application:'* && -r "$GLANCE_UPDATE_KEY_FILE" ]] ||
        die "Check the Developer ID identity and Glance Sparkle key at $GLANCE_UPDATE_KEY_FILE (override with GLANCE_UPDATE_KEY_FILE)."
    xcrun notarytool history --keychain-profile "$GLANCE_NOTARY_PROFILE" >/dev/null ||
        die "Configure the Apple notary profile with: xcrun notarytool store-credentials $GLANCE_NOTARY_PROFILE"
fi
if [[ "$mode" == new ]]; then
    mkdir "$state" || die "Version $version already has local release state. Use --resume $version."
    git worktree add --detach "$work" "$remote"
    printf '%s\n' "$build" > "$state/build"
else
    [[ -f "$state/build" && -f "$work/.git" ]] || die "No saved release for $version."
    build=$(cat "$state/build")
fi
echo "Glance $version (build $build)"
cd "$work"
plist=clients/macos/Glance/Info.plist
app=clients/macos/Glance.app
feed=website/static/src/updates
name="Glance-$version.dmg"
export GLANCE_RELEASE_DIR="$state/package"
if [[ ! -d "$GLANCE_RELEASE_DIR" ]]; then
    /usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString $version" "$plist"
    /usr/libexec/PlistBuddy -c "Set :CFBundleVersion $build" "$plist"
    GLANCE_DMG=0 clients/macos/Glance/build.sh Release
    [[ "$(lipo -archs "$app/Contents/MacOS/Glance")" == arm64 ]] || die 'The website release requires an arm64 Mac build.'
    [[ "$(plutil -extract CFBundleVersion raw "$app/Contents/Info.plist")" == "$build" &&
       "$(plutil -extract CFBundleShortVersionString raw "$app/Contents/Info.plist")" == "$version" ]] ||
        die 'Built app and requested release versions differ.'
    export SPARKLE_BIN=${SPARKLE_BIN:-"$work/clients/macos/Glance/DerivedData/SourcePackages/artifacts/sparkle/Sparkle/bin"}
    "$SPARKLE_BIN/sign_update" --verify --ed-key-file "$GLANCE_UPDATE_KEY_FILE" "$feed/appcast.xml"
    export GLANCE_PACKAGE_DIR
    GLANCE_PACKAGE_DIR=$(mktemp -d "$state/packaging.XXXXXX")
    unset GLANCE_APP_NOTARY_SUBMISSION
    clients/macos/scripts/package-release.sh "$work/$app"
    mv "$GLANCE_PACKAGE_DIR" "$GLANCE_RELEASE_DIR"
fi
# The package directory appears only after both notarizations and feed signing succeed.
cp "$GLANCE_RELEASE_DIR/appcast.xml" "$feed/appcast.xml"
(cd "$GLANCE_RELEASE_DIR" && shasum -a 256 "$name") > "$feed/$name.sha256"
git add -- "$plist" "$feed/appcast.xml" "$feed/$name.sha256"
if ! git diff --cached --quiet; then
    git commit -m "Release Glance for macOS $version (build $build)"
fi
if [[ "$(git rev-parse HEAD)" != "$remote" ]]; then
    git merge-base --is-ancestor "$remote" HEAD || die 'Remote main advanced independently. Reconcile the saved release commit before publishing.'
    website/static/deploy.sh --check
    git push origin HEAD:refs/heads/main
fi
GLANCE_RELEASE_PLATFORM=macos website/static/deploy.sh --publish
git -C "$root" merge --ff-only "$(git rev-parse HEAD)"
