"""Compare deployed HTML after accounting for Cloudflare's email protection."""
from pathlib import Path
import re
import sys

SUPPORT = b"support@glancepreview.com"
LINK = b'<a href="mailto:' + SUPPORT + b'">' + SUPPORT + b'</a>'
PROTECTED_LINK = re.compile(
    rb'<a href="/cdn-cgi/l/email-protection#([0-9a-f]+)">'
    rb'<span class="__cf_email__" data-cfemail="([0-9a-f]+)">\[email&#160;protected\]</span></a>'
)
DECODER = re.compile(rb'<script data-cfasync="false" src="/cdn-cgi/scripts/[0-9a-f]+/cloudflare-static/email-decode\.min\.js"></script>')


def matches(expected, live):
    if expected == live:
        return True

    def restore(match):
        for value in match.groups():
            if len(value) != 2 * (len(SUPPORT) + 1):
                return match[0]
            raw = bytes.fromhex(value.decode("ascii"))
            if bytes(byte ^ raw[0] for byte in raw[1:]) != SUPPORT:
                return match[0]
        return LINK

    decoded = PROTECTED_LINK.sub(restore, live)
    return decoded != live and DECODER.sub(b"", decoded, count=1) == expected


if __name__ == "__main__":
    sys.exit(0 if matches(Path(sys.argv[1]).read_bytes(), Path(sys.argv[2]).read_bytes()) else 1)
