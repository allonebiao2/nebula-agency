# -*- coding: utf-8 -*-
"""Photographie un monde seul : python regard.py sortie.png LxH 'requête' ['requête' …]   (planche si plusieurs)"""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
W, H = map(int, sys.argv[2].split("x")); ims = []
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(viewport={"width": W, "height": H}); g.on("pageerror", lambda e: print("ERREUR", str(e)[:400])); g.on("console", lambda m: print(m.type, m.text[:900]) if m.type in ("error", "warning") and "ReadPixels" not in m.text else None)
    for q in sys.argv[3:]:
        g.goto("http://127.0.0.1:8811/essai?" + q, wait_until="commit")
        try: g.wait_for_function("document.title.startsWith('pret')", timeout=15000)
        except Exception: print("pas prêt :", q)
        print(g.title()); ims.append(Image.open(io.BytesIO(g.screenshot())).convert("RGB"))
    n.close()
c = min(len(ims), 2 if len(ims) < 5 else 3); l = -(-len(ims) // c); P = Image.new("RGB", (W * c, H * l))
for i, x in enumerate(ims): P.paste(x, (i % c * W, i // c * H))
P.save(sys.argv[1])
