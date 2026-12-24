# -*- coding: utf-8 -*-
"""L'image de partage (1200x630) : l'accueil du site, tel qu'il est : python og.py"""
import io, os
from playwright.sync_api import sync_playwright
from PIL import Image
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../site/assets/og-nebula.jpg")
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": 1200, "height": 630}, device_scale_factor=2); g = c.new_page(); g.goto("http://127.0.0.1:8811/", wait_until="load"); g.wait_for_function("window.VOYAGE&&VOYAGE.M[0].pret", timeout=45000)
    g.add_style_tag(content=".barre nav,.barre .bouton,.nb-son,.astre-b,#mot,.aide,.rail{display:none!important}.marque{margin:0 auto!important;transform:scale(1.15)}"); g.wait_for_timeout(2600); im = Image.open(io.BytesIO(g.screenshot())).convert("RGB").resize((1200, 630), Image.LANCZOS); im.save(D, quality=86, optimize=True, progressive=True); print(os.path.getsize(D) // 1024, "Ko"); c.close(); n.close()
