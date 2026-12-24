# -*- coding: utf-8 -*-
"""Une page entière en photo, sans 3D : python plan.py sortie.png page LxH [LxH…]"""
import sys, io
from playwright.sync_api import sync_playwright
from PIL import Image
ims = []
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000)
    for t in sys.argv[3:]:
        W, H = map(int, t.split("x")); c = n.new_context(viewport={"width": W, "height": H}, is_mobile=W < 900, has_touch=W < 900); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", str(e)[:300])); g.goto("http://127.0.0.1:8811/" + sys.argv[2], wait_until="load"); g.wait_for_timeout(500)
        g.evaluate("async()=>{for(const i of document.images)i.loading='eager';for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,60))}scrollTo(0,0)}"); g.wait_for_timeout(500); print(t, "largeur", g.evaluate("document.documentElement.scrollWidth")); ims.append(Image.open(io.BytesIO(g.screenshot(full_page=True, type="jpeg", quality=85))).convert("RGB")); c.close()
    n.close()
h = 2600; cols = [im.crop((0, y, im.width, min(im.height, y + h))) for im in ims for y in range(0, im.height, h)]; P = Image.new("RGB", (sum(x.width + 8 for x in cols), h), "#000"); x = 0
for q in cols: P.paste(q, (x, 0)); x += q.width + 8
P.save(sys.argv[1])
