#!/usr/bin/env python3
"""One-shot OAuth helper for the local machine.

Writes the consent URL to state/auth_url.txt AND prints it, then serves the loopback
callback on a fixed port until the user approves. Saves token.json on success.

  python -u scripts/auth_helper.py

Robustness notes (2026-11-21 rewrite after a silent failure):
- listens on BOTH 127.0.0.1 and [::1] because browsers resolve "localhost" to ::1 first;
- logs every request to state/auth_requests.log so a failed callback is diagnosable;
- a request without ?code= or ?error= no longer kills the server (favicons, prefetches);
- hard timeout after 15 minutes instead of hanging forever.
"""
import json
import os
import socket
import sys
import threading
import time
import traceback
import urllib.parse

from google_auth_oauthlib.flow import Flow

SCOPES = [
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/youtube.force-ssl",
]
PORT = 8765
REDIRECT = f"http://localhost:{PORT}/"
TIMEOUT_S = 15 * 60

here = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(here)
os.makedirs("state", exist_ok=True)

flow = Flow.from_client_secrets_file(
    "client_secret.json", scopes=SCOPES, redirect_uri=REDIRECT,
)
url, _ = flow.authorization_url(
    access_type="offline", include_granted_scopes="true", prompt="consent",
)
with open("state/auth_url.txt", "w", encoding="utf-8") as f:
    f.write(url)
print("AUTH_URL " + url, flush=True)

import http.server
import socketserver

result = {}          # {"code": ...} or {"error": ...}
done = threading.Event()
servers = []


def log_request(path):
    with open("state/auth_requests.log", "a", encoding="utf-8") as f:
        f.write(f"{time.strftime('%Y-%m-%d %H:%M:%S')} {path}\n")


class Handler(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        log_request(self.path)
        params = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        code = params.get("code", [None])[0]
        err = params.get("error", [None])[0]

        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.end_headers()

        if code:
            result["code"] = code
            self.wfile.write(b"<h2>Authorized.</h2><p>You can close this tab and "
                             b"return to the agent.</p>")
            done.set()
        elif err:
            result["error"] = err
            desc = params.get("error_description", [""])[0]
            self.wfile.write(
                f"<h2>Not authorized.</h2><p>{err}</p><p>{desc}</p>".encode())
            done.set()
        else:
            self.wfile.write(b"<h2>Waiting.</h2><p>This is the OAuth callback "
                             b"listener. Finish the Google consent screen.</p>")

    def log_message(self, *a):
        pass


class Server4(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True


class Server6(Server4):
    address_family = socket.AF_INET6


def serve(server):
    try:
        server.serve_forever(poll_interval=0.3)
    except Exception:
        with open("state/auth_err.log", "a", encoding="utf-8") as f:
            traceback.print_exc(file=f)


for cls, addr in ((Server4, ("127.0.0.1", PORT)), (Server6, ("::1", PORT))):
    try:
        srv = cls(addr, Handler)
    except OSError as e:
        print(f"SKIP {addr}: {e}", flush=True)
        continue
    servers.append(srv)
    threading.Thread(target=serve, args=(srv,), daemon=True).start()

if not servers:
    sys.exit(f"could not bind port {PORT} on IPv4 or IPv6")

print(f"LISTENING on {REDIRECT} (ipv4+ipv6)", flush=True)

if not done.wait(TIMEOUT_S):
    for s in servers:
        s.shutdown()
    sys.exit("timed out waiting for authorization (15 min)")

for s in servers:
    s.shutdown()

if "code" not in result:
    sys.exit("no code received: " + json.dumps(result))

flow.fetch_token(code=result["code"])
creds = flow.credentials
with open("token.json", "w", encoding="utf-8") as f:
    f.write(creds.to_json())
try:
    os.chmod("token.json", 0o600)
except OSError:
    pass
print("TOKEN_SAVED", flush=True)

sys.path.insert(0, os.path.join(here, "scripts"))
from yt_auth import get_service  # noqa: E402

yt = get_service()
r = yt.channels().list(part="snippet", mine=True).execute()
for c in r.get("items", []):
    print(f"CONNECTED: {c['snippet']['title']} ({c['id']})", flush=True)
with open("state/auth_done.txt", "w", encoding="utf-8") as f:
    json.dump({"ok": True, "items": r.get("items", [])}, f)
