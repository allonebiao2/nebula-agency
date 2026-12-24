# -*- coding: utf-8 -*-
"""PCS. · les images des rayons sans photo (housses, pochons) et l'image de partage, tirées de NOTRE scène 3D."""
import base64, io
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
I = Path(__file__).resolve().parents[1] / "site" / "assets" / "images"
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(viewport={"width": 1200, "height": 630}); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=45000); g.wait_for_timeout(3200)
    lire = lambda a: Image.open(io.BytesIO(base64.b64decode(g.evaluate(a).split(",")[1]))).convert("RGB")
    g.evaluate("(S.allerA(0, true), S.avancer(60))"); lire("S.photo(S.pieces.find(p => p.rayon === 0 && !p.tag).X, -.68, 2.0, 0xf4f4f2)").save(I / "rayon-vetements.webp", quality=86, method=6)
    g.evaluate("(S.allerA(S.lots.length + 1, true), S.avancer(60))"); lire("S.photo(S.pieces.find(p => p.rayon === 2 && p.tag).X + .05, -.62, 1.7, 0xf4f4f2)").save(I / "rayon-accessoires.webp", quality=86, method=6); g.evaluate("(S.allerA(1, true), S.avancer(60))")
    g.add_style_tag(content=".outils,.geste,.fleche,.bas,#fil,.nb-son,#porte{display:none!important}"); g.evaluate("S.avancer(30)"); Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(I / "og.jpg", quality=86); n.close()
print({f: (I / f).stat().st_size // 1024 for f in ("rayon-vetements.webp", "rayon-accessoires.webp", "og.jpg")})
