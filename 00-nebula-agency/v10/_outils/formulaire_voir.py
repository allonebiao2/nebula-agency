# -*- coding: utf-8 -*-
"""Photographie le formulaire de commande, écran par écran : python formulaire_voir.py sortie.png LxH"""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[2].split("x")); tel = W < 900; ims = []
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": W, "height": H}, is_mobile=tel, has_touch=tel, locale="fr-FR"); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", (e.stack or str(e))[:500])); g.add_init_script("window.OUV=[];window.open=u=>{OUV.push(u);return null}")
    ph = lambda: ims.append(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=90))).convert("RGB")); at = lambda ms=800: g.wait_for_timeout(ms)
    g.goto("http://127.0.0.1:8811/", wait_until="load"); g.wait_for_function("window.VOYAGE", timeout=45000); g.evaluate("VOYAGE.aller(1)"); g.wait_for_function("VOYAGE.etat().i===1&&VOYAGE.etat().arrive", timeout=12000); at(500)
    g.evaluate("document.querySelector('#catalogue [data-prendre]').click()"); at(1000); ph(); exec(open(sys.argv[3], encoding="utf-8").read()) if len(sys.argv) > 3 else None; c.close(); n.close()
k = 6 if tel else 3; P = Image.new("RGB", ((W + 8) * min(k, len(ims)), (H + 8) * -(-len(ims) // k)), "#000")
for i, x in enumerate(ims): P.paste(x, (i % k * (W + 8), i // k * (H + 8)))
P.save(sys.argv[1])
