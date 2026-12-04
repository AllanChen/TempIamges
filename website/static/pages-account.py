"""Print the verified Cloudflare Pages account ID for a Glance release."""
import json
import os
import re
import shutil
import subprocess
import sys
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen


def wrangler_json(*args):
    cli = os.environ.get("WRANGLER", "wrangler")
    result = subprocess.run([shutil.which(cli) or cli, *args, "--json"], stdout=subprocess.PIPE, check=False)
    if result.returncode:
        sys.exit("Wrangler authentication failed. Run 'wrangler login' on the release Mac, "
                 "or configure CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.")
    try:
        return json.loads(result.stdout)
    except ValueError:
        sys.exit("Expected JSON from Wrangler. Update Wrangler or configure the account ID and API token.")


def main():
    account = os.environ.get("CLOUDFLARE_ACCOUNT_ID")
    if not account:
        identity = wrangler_json("whoami")
        accounts = identity.get("accounts") or []
        if not identity.get("loggedIn"):
            sys.exit("Run 'wrangler login' on the release Mac.")
        if len(accounts) != 1:
            sys.exit("Set CLOUDFLARE_ACCOUNT_ID to the account that owns glancepreview.com "
                     "(list accounts with 'wrangler whoami').")
        account = accounts[0]["id"]
    if not re.fullmatch(r"[a-fA-F0-9]{32}", account):
        sys.exit("CLOUDFLARE_ACCOUNT_ID must be the 32-character account ID.")
    token = os.environ.get("CLOUDFLARE_API_TOKEN")
    if not token:
        token = wrangler_json("auth", "token").get("token")
    if not token:
        sys.exit("Run 'wrangler login' or set CLOUDFLARE_API_TOKEN.")
    url = f"https://api.cloudflare.com/client/v4/accounts/{account}/pages/projects/glance"
    request = Request(url, headers={"Authorization": "Bearer " + token})
    with urlopen(request, timeout=30) as response:
        project = json.load(response)["result"]
    if project["production_branch"] != "main" or "glancepreview.com" not in project["domains"]:
        sys.exit("Pages project 'glance' does not match the production domain and branch.")
    print(account)


if __name__ == "__main__":
    try:
        main()
    except HTTPError as error:
        sys.exit(f"Cannot read Pages project 'glance' (HTTP {error.code}). Check account and Pages permissions. "
                 "For a Wrangler login, run: wrangler login --scopes account:read user:read workers:write pages:write")
    except (KeyError, ValueError, OSError, URLError) as error:
        sys.exit(f"Cannot check Cloudflare Pages: {error}")
