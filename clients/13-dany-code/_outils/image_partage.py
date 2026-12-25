# -*- coding: utf-8 -*-
"""L'image de partage (WhatsApp, Facebook) : 1200 × 630, sa vraie photo, son monogramme, le titre du site.
    python _outils/image_partage.py        → site/assets/images/og.jpg"""
import os, sys
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = os.path.join(ICI, "site").replace("\\", "/")
html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file:///{S}/assets/fonts/polices.css">
<style>body{{margin:0;width:1200px;height:630px;background:#0c0718;overflow:hidden;font-family:'Instrument Sans'}}
.ph{{position:absolute;right:0;top:0;width:560px;height:630px;object-fit:cover;object-position:center 30%}}
.voile{{position:absolute;inset:0;background:linear-gradient(90deg,#0c0718 44%,rgba(12,7,24,.55) 62%,rgba(12,7,24,.1))}}
.t{{position:absolute;left:64px;top:118px;font:900 112px/.82 'Big Shoulders Display';text-transform:uppercase;color:#f4f1ff;margin:0}}
.t span{{color:#cdbdff}} .k{{position:absolute;left:66px;top:62px;font:600 18px 'JetBrains Mono';letter-spacing:.2em;color:#cdbdff}}
.b{{position:absolute;left:66px;bottom:62px;font:500 24px 'Instrument Sans';color:#d8d1f0}}
.m{{position:absolute;left:66px;bottom:118px;height:74px}} .rec{{position:absolute;right:28px;top:26px;font:600 18px 'JetBrains Mono';letter-spacing:.14em;color:#fff}}
.rec i{{display:inline-block;width:12px;height:12px;border-radius:50%;background:#ff3b4e;margin-right:8px}}</style></head><body>
<img class="ph" src="file:///{S}/assets/images/photos/tournage-ecran-m.webp"><div class="voile"></div>
<p class="k">MAISON DE PRODUCTION CRÉATIVE</p><h1 class="t">On tourne<br>américain,<br><span>partout.</span></h1>
<img class="m" src="file:///{S}/assets/images/logo/monogramme.webp"><p class="b">Cadrage · Réalisation · Montage · Production</p>
<p class="rec"><i></i>REC</p></body></html>"""
f = os.path.join(ICI, "_sources", "_travail", "og.html"); open(f, "w", encoding="utf-8").write(html)
with sync_playwright() as p:
    nav = p.chromium.launch(); pg = nav.new_page(viewport={"width": 1200, "height": 630})
    pg.goto("file:///" + f.replace("\\", "/")); pg.wait_for_timeout(800); pg.evaluate("document.fonts.ready")
    sortie = os.path.join(ICI, "site", "assets", "images", "og.jpg"); pg.screenshot(path=sortie, type="jpeg", quality=88); nav.close()
print(sortie, os.path.getsize(sortie) // 1024, "Ko")
