# -*- coding: utf-8 -*-
"""Le QR code du site (vérifié en le DÉCODANT) et l'affiche A4 de DANY CODE STUDIO, dans la direction du site.
    python _outils/affiche.py      → assets/docs/qr-danycode.{png,svg}, Affiche_DANY_CODE_A4.pdf (+ .png)"""
import os, sys
sys.stdout.reconfigure(encoding="utf-8")
import segno, cv2
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); S = os.path.join(ICI, "site").replace("\\", "/")
URL = "https://danycode.pages.dev"
out = os.path.join(ICI, "assets", "docs"); os.makedirs(out, exist_ok=True)
qr = segno.make(URL, error="h")
qr.save(os.path.join(out, "qr-danycode.png"), scale=20, border=2, dark="#0c0718", light="#f4f1ff")
qr.save(os.path.join(out, "qr-danycode.svg"), scale=10, border=2, dark="#0c0718", light="#f4f1ff")
lu, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(os.path.join(out, "qr-danycode.png")))
assert lu == URL, f"le QR ne mène pas au site : {lu!r}"
print("QR décodé :", lu)
q = os.path.join(out, "qr-danycode.png").replace("\\", "/")
html = f"""<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="file:///{S}/assets/fonts/polices.css">
<style>@page{{size:A4;margin:0}} *{{box-sizing:border-box}} html,body{{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
body{{width:210mm;height:297mm;background:#0c0718;color:#f4f1ff;font-family:'Instrument Sans';position:relative;overflow:hidden}}
.ph{{position:absolute;right:0;top:0;width:118mm;height:182mm;object-fit:cover;object-position:center 35%}}
.voile{{position:absolute;left:0;top:0;width:210mm;height:182mm;background:linear-gradient(90deg,#0c0718 40%,rgba(12,7,24,.35) 70%,rgba(12,7,24,0))}}
.k{{position:absolute;left:14mm;top:16mm;font:600 9pt 'JetBrains Mono';letter-spacing:.22em;color:#cdbdff}}
.m{{position:absolute;left:14mm;top:28mm;height:24mm}}
h1{{position:absolute;left:13mm;top:62mm;margin:0;font:900 66pt/.82 'Big Shoulders Display';text-transform:uppercase}} h1 span{{color:#cdbdff}}
.metier{{position:absolute;left:14mm;top:150mm;font:500 13pt 'Instrument Sans';color:#d8d1f0;max-width:95mm}}
.bas{{position:absolute;left:0;right:0;bottom:0;height:115mm;background:#f3f0fb;color:#0c0718;padding:14mm}}
.bas h2{{margin:0 0 4mm;font:900 34pt/.9 'Big Shoulders Display';text-transform:uppercase}}
.bas p{{margin:0 0 3mm;font-size:12pt;max-width:95mm}} .qr{{position:absolute;right:14mm;bottom:22mm;width:62mm;height:62mm}}
.qrt{{position:absolute;right:14mm;bottom:13mm;width:62mm;text-align:center;font:600 8.5pt 'JetBrains Mono';letter-spacing:.12em}}
.wa{{display:inline-block;margin-top:4mm;padding:3mm 6mm;border-radius:99px;background:#157a45;color:#fff;font-weight:700;font-size:13pt}}
.rec{{position:absolute;right:12mm;top:12mm;font:600 10pt 'JetBrains Mono';letter-spacing:.14em}} .rec i{{display:inline-block;width:3mm;height:3mm;border-radius:50%;background:#ff3b4e;margin-right:2mm}}
.credit{{position:absolute;left:14mm;bottom:8mm;font-size:8pt;color:#5d5478}}</style></head><body>
<img class="ph" src="file:///{S}/assets/images/photos/tournage-nuit-m.webp"><div class="voile"></div>
<p class="rec"><i></i>REC</p><p class="k">MAISON DE PRODUCTION CRÉATIVE</p><img class="m" src="file:///{S}/assets/images/logo/monogramme.webp">
<h1>On tourne<br>américain,<br><span>partout.</span></h1>
<p class="metier">Cadrage · Réalisation · Montage · Production. Clips, publicités, films d'entreprise, événements.</p>
<div class="bas"><h2>Entrez dans l'objectif</h2><p>Scannez : le studio vous fait visiter son travail, puis votre demande s'écrit toute seule sur WhatsApp.</p>
<p><b>Artistes</b>, <b>marques et entreprises</b>, <b>particuliers</b> : chacun sa porte.</p>
<span class="wa">WhatsApp +229 01 96 74 34 61</span><p style="margin-top:4mm">danycode2000@gmail.com · TikTok @danycode1</p>
<img class="qr" src="file:///{q}"><p class="qrt">DANYCODE.PAGES.DEV</p><p class="credit">Site réalisé par NEBULA Agency</p></div></body></html>"""
f = os.path.join(ICI, "_sources", "_travail", "affiche.html"); open(f, "w", encoding="utf-8").write(html)
with sync_playwright() as p:
    nav = p.chromium.launch(); pg = nav.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=2)
    pg.goto("file:///" + f.replace("\\", "/")); pg.wait_for_timeout(900)
    pg.pdf(path=os.path.join(out, "Affiche_DANY_CODE_A4.pdf"), format="A4", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
    pg.screenshot(path=os.path.join(out, "Affiche_DANY_CODE_A4.png")); nav.close()
lu, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(os.path.join(out, "Affiche_DANY_CODE_A4.png")))
print("QR décodé SUR L'AFFICHE :", lu); assert lu == URL
print("affiche :", os.path.join(out, "Affiche_DANY_CODE_A4.pdf"))
