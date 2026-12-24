# -*- coding: utf-8 -*-
"""La longueur de la page, en écrans, partie par partie : python longueur.py [LxH] [sortie.png]   (photo du bas de la page si une sortie est donnée)"""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, (sys.argv[1] if len(sys.argv) > 1 else "390x844").split("x")); tel = W < 900
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": W, "height": H}, is_mobile=tel, has_touch=tel, locale="fr-FR"); g = c.new_page(); g.goto("http://127.0.0.1:8811/", wait_until="load"); g.wait_for_function("window.VOYAGE", timeout=45000); g.wait_for_timeout(800)
    for x in g.evaluate("[...document.querySelectorAll('.etape,.dalle,footer')].map(e=>[e.id||e.tagName,e.offsetHeight/innerHeight])"): print(f"{x[0]:16} {x[1]:.2f} écran")
    print(f"TOTAL {g.evaluate('document.documentElement.scrollHeight/innerHeight'):.2f} écrans")
    if len(sys.argv) > 2:
        g.add_style_tag(content="#mot,.astre-b{display:none!important}"); y0, tot = g.evaluate("[document.querySelector('.dalle').getBoundingClientRect().top+scrollY,document.documentElement.scrollHeight]"); ims = []; y = y0
        while y < tot and len(ims) < 14: g.evaluate("y=>scrollTo(0,y)", y); g.wait_for_timeout(450); ims.append(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=86))).convert("RGB")); y += H - 90
        k = 7 if tel else 3; P = Image.new("RGB", ((W + 8) * min(k, len(ims)), (H + 8) * -(-len(ims) // k)), "#000")
        for i, x in enumerate(ims): P.paste(x, (i % k * (W + 8), i // k * (H + 8)))
        P.save(sys.argv[2])
    c.close(); n.close()
