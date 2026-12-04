"""Publish the Windows x64 installer, portable ZIP and website download metadata."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shlex
import shutil
import subprocess
import sys
from urllib.request import urlopen
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
PROPS = Path("clients/GlanceWin/Directory.Build.props")
MANIFEST = Path("website/static/src/windows-release.json")
HOST = "https://downloads.glancepreview.com/windows"


def git(*args, cwd=ROOT):
    return subprocess.check_output(["git", *args], cwd=cwd, text=True).strip()


def number(text):
    if not re.fullmatch(r"(0|[1-9][0-9]*)(\.(0|[1-9][0-9]*)){2}", text):
        raise ValueError(f"Expected a Windows version such as 0.2.0, got {text!r}")
    return tuple(map(int, text.split(".")))


def digest(stream):
    sha = hashlib.sha256()
    size = 0
    for block in iter(lambda: stream.read(1024 * 1024), b""):
        sha.update(block)
        size += len(block)
    return size, sha.hexdigest()


def upload(path, kind, account):
    with path.open("rb") as source:
        size, checksum = digest(source)
    if not size:
        raise ValueError(f"Empty package: {path}")
    url = f"{HOST}/{path.name}"
    # The conditional write protects versioned files even across release machines.
    result = subprocess.run([
        "aws", "s3api", "put-object", "--bucket", "glance-downloads",
        "--endpoint-url", f"https://{account}.r2.cloudflarestorage.com", "--region", "auto",
        "--key", "windows/" + path.name, "--body", str(path), "--if-none-match", "*",
        "--content-type", kind, "--content-disposition", f'attachment; filename="{path.name}"',
        "--no-cli-pager",
    ], capture_output=True, text=True)
    if result.returncode and "PreconditionFailed" not in result.stderr:
        raise RuntimeError(result.stderr.strip() or "R2 upload failed")
    with urlopen(f"{url}?verify={checksum}", timeout=120) as public:
        if digest(public) != (size, checksum):
            raise RuntimeError(f"Public file differs from the local package: {url}")
    return {"url": url, "bytes": size, "sha256": checksum}


def publish_site(host, repo, commit):
    # A disposable checkout avoids changing open files on the Pages publishing host.
    script = """set -eu
repo=$1
commit=$2
git -C "$repo" fetch -q origin refs/heads/main
test "$(git -C "$repo" rev-parse FETCH_HEAD)" = "$commit" || { echo 'Remote main moved.' >&2; exit 1; }
stage=$(mktemp -d)
git -C "$repo" worktree add -q --detach "$stage/site" "$commit"
cleanup() { git -C "$repo" worktree remove --force "$stage/site" && rmdir "$stage"; }
trap cleanup EXIT
cd "$stage/site"
GLANCE_RELEASE_PLATFORM=windows website/static/deploy.sh --publish
"""
    command = shlex.join(["/bin/bash", "-s", "--", repo, commit])
    subprocess.run(["ssh", "--", host, command], input=script.encode(), check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("version", nargs="?", help="release version (default: next Windows release)")
    parser.add_argument("--resume", action="store_true", help="reuse saved files for the supplied version")
    args = parser.parse_args()
    if args.resume and not args.version:
        parser.error("--resume requires the Windows version to retry")
    if args.version:
        number(args.version)
    if sys.platform != "win32":
        parser.exit(1, "Run the Windows deployment on the Windows build machine.\n")
    host = os.environ["GLANCE_SITE_SSH_HOST"]
    repo = os.environ["GLANCE_SITE_REPO"]
    account = os.environ["CLOUDFLARE_ACCOUNT_ID"]
    if not repo.startswith("/") or not re.fullmatch("[0-9a-fA-F]{32}", account):
        raise ValueError("Set GLANCE_SITE_REPO to an absolute Mac path and CLOUDFLARE_ACCOUNT_ID to the R2 account ID.")
    for tool in ("powershell", "dotnet", "aws", "git", "ssh"):
        if not shutil.which(tool):
            raise RuntimeError(f"Missing release tool: {tool}")
    if git("branch", "--show-current") != "main":
        raise RuntimeError("Run from the main checkout.")
    git("fetch", "origin", "refs/heads/main")
    remote = git("rev-parse", "FETCH_HEAD")
    if not args.resume and git("rev-parse", "HEAD") != remote:
        raise RuntimeError("Sync main with origin before releasing.")
    manifest = json.loads(git("show", f"{remote}:{MANIFEST.as_posix()}"))
    live = number(manifest["version"])
    source = number(ET.fromstring(git("show", f"{remote}:{PROPS.as_posix()}")).findtext(".//Version"))
    target = number(args.version) if args.version else max(source, (live[0], live[1], live[2] + 1))
    if target < live or (not args.resume and (target <= live or target < source)):
        raise ValueError("Choose a version newer than the Windows feed and at least the source version.")
    version = ".".join(map(str, target))
    state = ROOT / "clients/GlanceWin/dist/releases" / version
    work = state / "source"
    if not args.resume:
        state.mkdir(parents=True, exist_ok=False)
        git("worktree", "add", "--detach", str(work), remote)
    if not (work / ".git").is_file():
        raise RuntimeError(f"No saved worktree for Windows {version}: {work}")
    print(f"Windows {version}: {state}", flush=True)
    lock = state / "deploy.lock"
    try:
        lock.touch(exist_ok=False)
    except FileExistsError:
        raise RuntimeError(f"Release already running. After a forced stop, check before removing {lock}.") from None
    try:
        release(work, state, version, remote, account, host, repo)
    finally:
        lock.unlink()


def release(work, state, version, remote, account, host, repo):
    props = work / PROPS
    manifest_file = work / MANIFEST
    # Preserve the XML formatting and line endings of the project file.
    contents, count = re.subn(rb"<Version>[^<]+</Version>", f"<Version>{version}</Version>".encode(), props.read_bytes())
    if count != 1:
        raise ValueError("Expected one Version element in Directory.Build.props.")
    props.write_bytes(contents)
    client = work / "clients/GlanceWin"
    packed = state / "packaged"
    if not packed.exists():
        subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass",
                        "-File", str(client / "package.ps1"), "-Version", version], cwd=client, check=True)
        packed.touch()
    stem = f"Glance-{version}-win-x64"
    manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
    manifest["setup"] = upload(client / "dist" / (stem + "-Setup.exe"), "application/vnd.microsoft.portable-executable", account)
    manifest["zip"] = upload(client / "dist" / (stem + ".zip"), "application/zip", account)
    manifest["version"] = version
    manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    git("add", "--", PROPS.as_posix(), MANIFEST.as_posix(), cwd=work)
    if git("diff", "--cached", "--name-only", cwd=work):
        git("commit", "-m", f"Release Glance for Windows {version}", cwd=work)
    commit = git("rev-parse", "HEAD", cwd=work)
    if commit != remote:
        git("merge-base", "--is-ancestor", remote, commit, cwd=work)
        git("push", "origin", "HEAD:refs/heads/main", cwd=work)
    publish_site(host, repo, commit)
    git("merge", "--ff-only", commit)
    print(f"Glance for Windows {version} published and verified.")


if __name__ == "__main__":
    try:
        main()
    except (KeyError, ValueError, OSError, RuntimeError, subprocess.CalledProcessError) as error:
        sys.exit(f"Windows release stopped: {error}")
