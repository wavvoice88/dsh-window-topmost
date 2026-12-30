"""Toggle DSH window topmost from the composer's 窗口置顶 button.

Loopback-only HTTP control plus a tiny Win32 pin loop. Starts disabled.
"""
from __future__ import annotations

import ctypes
import ctypes.wintypes as wt
import json
import os
import threading
import time
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

PORT = 38471
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HEARTBEAT = os.path.join(ROOT, "_topmost_heartbeat.txt")
LOG = os.path.join(ROOT, "_topmost_server.log")

user32 = ctypes.windll.user32
user32.GetWindowLongW.argtypes = [wt.HWND, ctypes.c_int]
user32.GetWindowLongW.restype = ctypes.c_long
user32.IsWindowVisible.argtypes = [wt.HWND]
user32.IsWindowVisible.restype = wt.BOOL
user32.GetWindowTextLengthW.argtypes = [wt.HWND]
user32.GetWindowTextLengthW.restype = ctypes.c_int
user32.GetWindowTextW.argtypes = [wt.HWND, wt.LPWSTR, ctypes.c_int]
user32.GetWindowTextW.restype = ctypes.c_int
user32.SetWindowPos.argtypes = [wt.HWND, wt.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_uint]
user32.SetWindowPos.restype = wt.BOOL

GWL_EXSTYLE = -20
WS_EX_TOPMOST = 0x00000008
SWP_NOSIZE = 0x0001
SWP_NOMOVE = 0x0002
SWP_NOACTIVATE = 0x0010
HWND_TOPMOST = wt.HWND(-1)
HWND_NOTOPMOST = wt.HWND(-2)

_lock = threading.Lock()
_enabled = False


def log(message: str) -> None:
    try:
        with open(LOG, "a", encoding="utf-8") as fh:
            fh.write(datetime.now().astimezone().isoformat(timespec="seconds") + " " + message + "\n")
    except OSError:
        pass


def find_dsh_windows() -> list[int]:
    found: list[int] = []
    callback_type = ctypes.WINFUNCTYPE(wt.BOOL, wt.HWND, wt.LPARAM)

    def callback(hwnd, _lparam):
        if user32.IsWindowVisible(hwnd):
            length = user32.GetWindowTextLengthW(hwnd)
            if length > 0:
                buffer = ctypes.create_unicode_buffer(length + 1)
                user32.GetWindowTextW(hwnd, buffer, length + 1)
                if "DeepSeek Harness" in buffer.value:
                    found.append(int(hwnd))
        return True

    user32.EnumWindows(callback_type(callback), 0)
    return found


def apply_once() -> list[str]:
    global _enabled
    with _lock:
        want = _enabled
    results: list[str] = []
    for hwnd in find_dsh_windows():
        was_top = bool(user32.GetWindowLongW(hwnd, GWL_EXSTYLE) & WS_EX_TOPMOST)
        if was_top != want:
            flags = SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE
            if not user32.SetWindowPos(hwnd, HWND_TOPMOST if want else HWND_NOTOPMOST, 0, 0, 0, 0, flags):
                log(f"SetWindowPos failed hwnd={hwnd} want={want} error={ctypes.get_last_error()}")
        now_top = bool(user32.GetWindowLongW(hwnd, GWL_EXSTYLE) & WS_EX_TOPMOST)
        results.append(f"{hwnd}={'top' if now_top else 'normal'}")
    return results


def watcher() -> None:
    while True:
        try:
            results = apply_once()
            stamp = datetime.now().astimezone().isoformat(timespec="milliseconds")
            text = f"{stamp} | enabled={int(_enabled)} | " + (" ; ".join(results) if results else "no-window")
            with open(HEARTBEAT, "w", encoding="utf-8") as fh:
                fh.write(text)
        except Exception as exc:  # keep the control loop alive
            log(f"watcher error: {exc!r}")
        time.sleep(0.75)


class Handler(BaseHTTPRequestHandler):
    def log_message(self, _format, *_args):
        pass

    def _cors(self) -> None:
        origin = self.headers.get("Origin", "")
        allowed = (not origin) or origin == "dsh-app://app" or origin.startswith("http://127.0.0.1:") or origin.startswith("http://localhost:")
        self.send_header("Access-Control-Allow-Origin", origin if allowed and origin else "http://127.0.0.1")
        self.send_header("Vary", "Origin")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Cache-Control", "no-store")

    def _origin_allowed(self) -> bool:
        origin = self.headers.get("Origin", "")
        return (not origin) or origin == "dsh-app://app" or origin.startswith("http://127.0.0.1:") or origin.startswith("http://localhost:")

    def _json(self, status: int, payload: dict) -> None:
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self._cors()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self.send_response(204)
        self._cors()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self) -> None:
        if urlparse(self.path).path != "/state":
            self._json(404, {"error": "not found"})
            return
        with _lock:
            enabled = _enabled
        self._json(200, {"enabled": enabled, "port": PORT})

    def do_POST(self) -> None:
        global _enabled
        if not self._origin_allowed():
            self._json(403, {"error": "origin not allowed"})
            return
        path = urlparse(self.path).path
        if path not in ("/toggle", "/on", "/off"):
            self._json(404, {"error": "not found"})
            return
        with _lock:
            if path == "/toggle":
                _enabled = not _enabled
            elif path == "/on":
                _enabled = True
            else:
                _enabled = False
            enabled = _enabled
        log(f"POST {path} origin={self.headers.get('Origin', '')} enabled={int(enabled)}")
        # Apply right now so the button feels immediate; the watcher will keep it.
        try:
            apply_once()
        except Exception as exc:
            log(f"apply on request failed: {exc!r}")
        self._json(200, {"enabled": enabled, "port": PORT})


def main() -> None:
    threading.Thread(target=watcher, name="dsh-topmost-watcher", daemon=True).start()
    server = ThreadingHTTPServer(("127.0.0.1", PORT), Handler)
    log(f"listening on 127.0.0.1:{PORT}; default enabled=False")
    server.serve_forever()


if __name__ == "__main__":
    main()
