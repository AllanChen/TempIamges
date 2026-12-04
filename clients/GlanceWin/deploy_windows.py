"""Package Glance for Windows, upload both downloads, and publish and verify the official website."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
from time import time_ns
from urllib.parse import urlsplit
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
PROPS = Path("clients/GlanceWin/Directory.Build.props")
MANIFEST = Path("website/static/src/windows-release.json")
HOST = "https://downloads.glancepreview.com/windows"
DEFAULT_ACCOUNT_ID = "a9507752bb0dde285fba2a464f8c6409"
SITE = "https://glancepreview.com"


def git(*args, cwd=ROOT):
    return subprocess.check_output(["git", *args], cwd=cwd, encoding="utf-8").strip()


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


def package_info(path):
    with path.open("rb") as source:
        size, checksum = digest(source)
    if not size:
        raise ValueError(f"Empty package: {path}")
    return {"url": f"{HOST}/{path.name}", "bytes": size, "sha256": checksum}


def public_package(info):
    # Windows curl uses the system proxy and trust store. Stream large downloads to disk.
    with tempfile.TemporaryDirectory() as folder:
        target = Path(folder) / "download"
        status = subprocess.check_output([
            "curl.exe", "-sS", "--retry", "2", "--max-time", "300", "--output", str(target),
            "--write-out", "%{http_code}", info["url"] + f"?verify={time_ns()}",
        ], text=True)
        if status == "404":
            return False
        if status != "200":
            raise RuntimeError(f"Download returned HTTP {status}: {info['url']}")
        with target.open("rb") as stream:
            if digest(stream) != (info["bytes"], info["sha256"]):
                raise RuntimeError(f"Versioned file differs from the release manifest: {info['url']}")
    return True


def publish_packages(client, manifest, wrangler):
    for key, content_type in (("setup", "application/vnd.microsoft.portable-executable"), ("zip", "application/zip")):
        info = manifest[key]
        if public_package(info):
            continue
        path = client / "dist" / Path(urlsplit(info["url"]).path).name
        if package_info(path) != info:
            raise RuntimeError(f"Saved package differs from the release manifest: {path}")
        print(f"Uploading {path.name} to R2...", flush=True)
        subprocess.run([wrangler, "r2", "object", "put", "glance-downloads/windows/" + path.name,
                        "--remote", "--file", str(path), "--content-type", content_type,
                        "--content-disposition", "attachment; filename=" + path.name], check=True)
        if not public_package(info):
            raise RuntimeError(f"Uploaded package is not publicly available yet: {info['url']}")


def website(bash, checkout, mode):
    # Run the committed LF script even when the Windows checkout uses CRLF.
    script = git("show", "HEAD:website/static/deploy.sh", cwd=checkout)
    subprocess.run([str(bash), "-c", script, "website/static/deploy.sh", mode], cwd=checkout, check=True)


def finish_site(bash, manifest):
    website(bash, ROOT, "--publish")
    suffix = "?release=" + git("rev-parse", "HEAD")
    for route, key in (("windows", "setup"), ("windows-zip", "zip")):
        redirect = subprocess.check_output(["curl.exe", "-fsSI", "--retry", "2", "--max-time", "30",
                                            "-o", os.devnull, "-w", "%{redirect_url}",
                                            f"{SITE}/download/{route}{suffix}"], text=True)
        if redirect.split("?")[0] != manifest[key]["url"]:
            raise RuntimeError(f"The live /download/{route} link does not match the release manifest.")
    feed = json.loads(subprocess.check_output(["curl.exe", "-fsS", "--retry", "2", "--max-time", "30",
                                               SITE + "/updates/windows.json" + suffix]))
    if feed != {"version": manifest["version"], "setup": manifest["setup"]}:
        raise RuntimeError("The public Windows update feed does not match the release manifest.")
    print(f"Glance for Windows {manifest['version']} is live: {SITE}/download/windows", flush=True)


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
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID") or DEFAULT_ACCOUNT_ID
    if not re.fullmatch("[0-9a-fA-F]{32}", account):
        raise ValueError("CLOUDFLARE_ACCOUNT_ID must contain 32 hexadecimal characters.")
    os.environ.update(CLOUDFLARE_ACCOUNT_ID=account, GLANCE_RELEASE_PLATFORM="windows",
                      PYTHON=sys.executable.replace("\\", "/"), PYTHONUTF8="1")
    # An SDK developer shell may put its private, older node.exe ahead of Node.js.
    node_dir = Path(os.environ["ProgramFiles"]) / "nodejs"
    npm_bin = Path(os.environ["APPDATA"]) / "npm"
    os.environ["PATH"] = os.pathsep.join([str(node_dir), os.environ["PATH"], str(npm_bin)])
    for tool in ("powershell", "dotnet", "node", "curl.exe", "git.exe"):
        if not shutil.which(tool):
            raise RuntimeError(f"Missing release tool: {tool}")
    bash = Path(shutil.which("git.exe")).resolve().parents[1] / "bin/bash.exe"
    if not bash.is_file():
        raise RuntimeError("Install Git for Windows with Git Bash on the release PC.")
    wrangler = shutil.which(os.environ.get("WRANGLER", "wrangler"))
    if not wrangler:
        raise RuntimeError("Install Wrangler with npm install -g wrangler@4, then run wrangler login.")
    subprocess.run([sys.executable, str(ROOT / "website/static/pages-account.py")], check=True)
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
    if args.resume and target == live:
        # Metadata was already pushed, possibly from a different release PC.
        git("merge", "--ff-only", remote)
        if git("rev-parse", "HEAD") != remote:
            raise RuntimeError("Sync main with origin before publishing the website.")
        for key, suffix in (("setup", "-Setup.exe"), ("zip", ".zip")):
            info = manifest[key]
            if info["url"] != f"{HOST}/Glance-{version}-win-x64{suffix}" or not public_package(info):
                raise RuntimeError(f"Missing or invalid public {key} for Windows {version}.")
        finish_site(bash, manifest)
        return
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
        release(work, state, version, remote, wrangler, bash)
    finally:
        lock.unlink()


def release(work, state, version, remote, wrangler, bash):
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
        print(f"Testing and packaging Windows {version}...", flush=True)
        subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass",
                        "-File", str(client / "package.ps1"), "-Version", version], cwd=client, check=True)
        packed.touch()
    else:
        print(f"Reusing saved Windows {version} packages.", flush=True)
    stem = f"Glance-{version}-win-x64"
    manifest = json.loads(manifest_file.read_text(encoding="utf-8"))
    manifest["setup"] = package_info(client / "dist" / (stem + "-Setup.exe"))
    manifest["zip"] = package_info(client / "dist" / (stem + ".zip"))
    manifest["version"] = version
    manifest_file.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    git("add", "--", PROPS.as_posix(), MANIFEST.as_posix(), cwd=work)
    if git("diff", "--cached", "--name-only", cwd=work):
        git("commit", "-m", f"Release Glance for Windows {version}", cwd=work)
    commit = git("rev-parse", "HEAD", cwd=work)
    if commit != remote:
        git("merge-base", "--is-ancestor", remote, commit, cwd=work)
        # Reserve the immutable version and its hashes before either object is written.
        # Concurrent releases with different packages cannot acquire the same tag.
        tag = f"refs/tags/windows-v{version}"
        git("push", "origin", f"{commit}:{tag}", cwd=work)
        publish_packages(client, manifest, wrangler)
        website(bash, work, "--check")
        print("Pushing the verified Windows release metadata...", flush=True)
        git("push", "origin", "HEAD:refs/heads/main", cwd=work)
    git("merge", "--ff-only", commit)
    finish_site(bash, manifest)


if __name__ == "__main__":
    try:
        main()
    except (KeyError, ValueError, OSError, RuntimeError, subprocess.CalledProcessError) as error:
        sys.exit(f"Windows release stopped: {error}")
