from __future__ import annotations

import json
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import parse_qs, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener


ROOT = Path(__file__).resolve().parent
DIST = ROOT / "dist"
HOST = "127.0.0.1"
PORT = 8765
ALLOWED_HOSTS = {"www.ttbl.de"}
ALLOWED_PATHS = ("/_next/data/",)
CACHE_SECONDS = 30
MAX_BYTES = 5 * 1024 * 1024
cache: dict[str, tuple[float, bytes, str]] = {}
cache_lock = threading.Lock()


class SafeRedirectHandler(HTTPRedirectHandler):
    def redirect_request(self, request, fp, code, message, headers, new_url):
        parsed = urlsplit(new_url)
        if parsed.scheme != "https" or parsed.hostname not in ALLOWED_HOSTS:
            raise HTTPError(new_url, code, "Redirect target is outside the TTBL allowlist", headers, fp)
        return super().redirect_request(request, fp, code, message, headers, new_url)


upstream = build_opener(SafeRedirectHandler())


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def do_GET(self):
        parsed_request = urlsplit(self.path)
        if parsed_request.path == "/ttbl-proxy":
            self.handle_ttbl_proxy(parse_qs(parsed_request.query).get("url", [""])[0])
            return
        super().do_GET()

    def handle_ttbl_proxy(self, target: str):
        try:
            parsed = urlsplit(target)
            has_port = parsed.port is not None
        except ValueError:
            self.send_json(400, {"error": "Malformed TTBL URL."})
            return
        allowed_path = parsed.path == "/bundesliga" or parsed.path.startswith(ALLOWED_PATHS)
        if (
            parsed.scheme != "https"
            or parsed.hostname not in ALLOWED_HOSTS
            or parsed.username
            or parsed.password
            or has_port
            or not allowed_path
        ):
            self.send_json(400, {"error": "Only allowlisted TTBL pages and data endpoints are available."})
            return

        now = time.time()
        with cache_lock:
            cached = cache.get(target)
            if cached and now - cached[0] < CACHE_SECONDS:
                _, body, content_type = cached
                self.send_body(200, body, content_type)
                return

        request = Request(
            target,
            headers={
                "Accept": "application/json,text/html;q=0.9,*/*;q=0.8",
                "User-Agent": "MatchdayPulse local read-only adapter",
            },
            method="GET",
        )
        try:
            with upstream.open(request, timeout=10) as response:
                body = response.read(MAX_BYTES + 1)
                if len(body) > MAX_BYTES:
                    self.send_json(502, {"error": "TTBL response exceeded the local size limit."})
                    return
                content_type = response.headers.get_content_type()
                with cache_lock:
                    cache[target] = (now, body, content_type)
                self.send_body(response.status, body, content_type)
        except HTTPError as error:
            self.send_json(502, {"error": f"TTBL upstream returned HTTP {error.code}."})
        except (URLError, TimeoutError, OSError) as error:
            self.send_json(502, {"error": f"TTBL upstream request failed: {error.reason if isinstance(error, URLError) else error}"})

    def send_body(self, status: int, body: bytes, content_type: str):
        self.send_response(status)
        self.send_header("Content-Type", f"{content_type}; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, status: int, value: dict):
        self.send_body(status, json.dumps(value).encode("utf-8"), "application/json")


if __name__ == "__main__":
    if not (DIST / "index.html").exists():
        raise SystemExit("Build the dashboard first: py build.py")
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Sports dashboard: http://{HOST}:{PORT}/")
    print("TTBL proxy: local-only, HTTPS allowlist, 30-second cache")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nStopping dashboard server.")
    finally:
        server.server_close()
