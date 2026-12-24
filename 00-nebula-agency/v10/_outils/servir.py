# -*- coding: utf-8 -*-
"""Serveur local : python servir.py [port]   (8811 par défaut)   /api/* passe à Karaba (node api/ici.mjs, port 8812)"""
import http.server, os, sys, urllib.request, urllib.error
ICI = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "site")
class G(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"; timeout = 30
    def __init__(s, *a, **k): super().__init__(*a, directory=ICI, **k)
    def log_message(s, *a): pass
    def do_POST(s):
        q = s.rfile.read(int(s.headers.get("Content-Length") or 0))
        try: r = urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8812" + s.path, q, {"Content-Type": s.headers.get("Content-Type") or "text/plain", "Origin": "http://127.0.0.1:8812"}), timeout=40); c, t, b = r.status, r.headers["Content-Type"], r.read()
        except urllib.error.HTTPError as e: c, t, b = e.code, e.headers.get("Content-Type", "text/plain"), e.read()
        except Exception as e: c, t, b = 502, "text/plain", str(e).encode()
        s.send_response(c); s.send_header("Content-Type", t); s.send_header("Content-Length", str(len(b))); s.end_headers(); s.wfile.write(b)
    def end_headers(s): s.send_header("Cache-Control", "no-store"); super().end_headers()
    def translate_path(s, p): q = super().translate_path(p); return q + ".html" if not os.path.exists(q) and os.path.exists(q + ".html") else q
class T(http.server.ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True
T(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8811), G).serve_forever()
