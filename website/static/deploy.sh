#!/bin/bash
# Build an isolated copy of the checked-out commit. Production is opt-in.
set -euo pipefail
usage() {
    echo 'Usage: website/static/deploy.sh [--check | --publish]'
    echo 'Checks committed website sources. GLANCE_RELEASE_DIR can supply the DMG and any delta files.'
}
case "${1:---check}" in
    --help|-h) usage; exit 0 ;;
    --check|--publish) mode=${1:---check} ;;
    *) usage >&2; exit 2 ;;
esac
[[ $# -le 1 ]] || { usage >&2; exit 2; }
root=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
commit=$(git -C "$root" rev-parse HEAD)
site=https://glancepreview.com
artifacts=${GLANCE_RELEASE_DIR:-"$root/clients/macos/dist/updates"}
if [[ -d "$artifacts" ]]; then artifacts=$(cd "$artifacts" && pwd); fi
python=${PYTHON:-python3}
node=${NODE:-node}
wrangler=${WRANGLER:-wrangler}
if [[ "$mode" == --publish ]]; then
    command -v "$wrangler" >/dev/null || { echo 'Install Wrangler or set WRANGLER.' >&2; exit 1; }
    : "${CLOUDFLARE_ACCOUNT_ID:?Set the account ID for the glance Pages project}"
    : "${CLOUDFLARE_API_TOKEN:?Set a Pages deployment token for that account}"
    remote_head=$(git -C "$root" ls-remote --exit-code origin refs/heads/main | cut -f1)
    [[ "$commit" == "$remote_head" ]] || { echo 'Publish the current origin/main commit.' >&2; exit 1; }
fi
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone --quiet --shared --no-checkout "$root" "$tmp/site"
git -C "$tmp/site" sparse-checkout set website/static
git -C "$tmp/site" checkout --quiet --detach "$commit"
cd "$tmp/site/website/static"

# Restore ignored release binaries from the packaging machine or the live site.
"$python" - "$artifacts" "$site" <<'PY'
import hashlib, re, shutil, subprocess, sys
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree as ET

artifacts = Path(sys.argv[1])
feed = ET.parse("src/updates/appcast.xml")
versions = {i.findtext("{*}shortVersionString") for i in feed.findall("./channel/item")}
for enc in feed.iter("enclosure"):
    url = urlsplit(enc.attrib["url"])
    if (url.scheme != "https" or url.netloc != "glancepreview.com" or url.query or url.fragment
            or not re.fullmatch(r"/updates/[A-Za-z0-9._-]+\.(?:dmg|delta)", url.path)):
        sys.exit(f"Invalid release URL: {url.geturl()}")
    target = Path("src") / url.path.lstrip("/")
    source = artifacts / target.name
    if source.is_file():
        shutil.copyfile(source, target)
    else:
        subprocess.run(["curl", "-fsSL", "--retry", "2", "--max-time", "180",
                        sys.argv[2] + url.path, "-o", target], check=True)
    if target.stat().st_size != int(enc.attrib["length"]):
        sys.exit(f"Update enclosure length mismatch: {target.name}")
    if target.suffix == ".dmg" and target.name in {f"Glance-{v}.dmg" for v in versions}:
        expected = Path(str(target) + ".sha256").read_text().split()[0]
        if hashlib.sha256(target.read_bytes()).hexdigest() != expected:
            sys.exit(f"SHA-256 mismatch: {target.name}")
        dest = Path("src/download") / target.name
        dest.parent.mkdir(exist_ok=True)
        shutil.copyfile(target, dest)
PY
"$python" refresh_public_snapshot.py
"$python" build.py
"$python" -m unittest discover -p 'test_*.py'
"$node" --check src/assets/site.js
"$node" --test test_middleware.cjs test_presentation.cjs test_analytics.cjs
if [[ "$mode" == --check ]]; then
    echo "Website checks passed for $commit."
    exit 0
fi

# Confirm the selected account and project actually own the production domain.
"$python" - <<'PY'
import json, os, urllib.request
account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
request = urllib.request.Request(f"https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects/glance",
                                 headers={"Authorization": "Bearer " + os.environ["CLOUDFLARE_API_TOKEN"]})
with urllib.request.urlopen(request, timeout=30) as response:
    project = json.load(response)["result"]
if project["production_branch"] != "main" or "glancepreview.com" not in project["domains"]:
    raise SystemExit("Cloudflare project does not match the production domain and branch.")
PY
"$wrangler" pages deploy public --project-name glance --branch main --commit-hash "$commit" --commit-dirty=true
for file in public/download/*.dmg public/updates/*.{xml,json,dmg} public/sitemap.xml public/en/index.html; do
    [[ -f "$file" ]] || continue
    path=${file#public/}
    url="$site/${path%index.html}?release=$commit"
    for attempt in 1 2 3 4 5 6; do
        if curl -fsSL --retry 1 --max-time 180 "$url" -o "$tmp/live" && cmp -s "$file" "$tmp/live"; then break; fi
        if [[ "$attempt" == 6 ]]; then echo "Deployment submitted; live verification failed for $url" >&2; exit 1; fi
        sleep 5
    done
done
echo "Published and verified $commit at $site."
