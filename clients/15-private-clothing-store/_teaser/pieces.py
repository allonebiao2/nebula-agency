# -*- coding: utf-8 -*-
"""Regarder les pièces d'une paire une par une (essai)."""
import base64, io, sys, threading; from pathlib import Path; from PIL import Image
sys.argv = [sys.argv[0], "x"] ; import importlib.util
from playwright.sync_api import sync_playwright
import http.server; ICI = Path(__file__).resolve().parent; SITE = ICI.parent / "site"
class G(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p): p = p.split("?")[0]; return str(ICI / p[8:] if p.startswith("/teaser/") else SITE / p.lstrip("/"))
    def log_message(self, *a): pass
s = http.server.ThreadingHTTPServer(("127.0.0.1", 0), G); threading.Thread(target=s.serve_forever, daemon=True).start()
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(); g.on("pageerror", lambda e: print("ERREUR", e)); g.goto(f"http://127.0.0.1:{s.server_address[1]}/teaser/index.html?l=540&t=1"); g.wait_for_function("window.F", timeout=100000)
    print(g.evaluate("F.dem.pcs.map(p => p.k + ' ' + p.nom + ' ' + p.t).join(' | ')"))
    I = []
    for k in (0, 1, 2, 3, 4): I.append(Image.open(io.BytesIO(base64.b64decode(g.evaluate("k => { F.dem.pcs.forEach(p => p.pv.scale.setScalar(p.k === k ? 1 : 0)); return F.image(1.2, 2, .9); }", k).split(",")[1]))).crop((0, 250, 540, 900)))
    P = Image.new("RGB", (540 * 5, 650)); [P.paste(i, (540 * k, 0)) for k, i in enumerate(I)]; P.save(sys.argv[0] + ".jpg"); n.close()
