# -*- coding: utf-8 -*-
"""Le QR code du catalogue (vérifié en le DÉCODANT) et l'affiche A4 de MARYSE, dans la direction du site.
    python _outils/servir.py 8796     (en tâche de fond, pour photographier la vraie scène 3D)
    python _outils/affiche.py         → assets/docs/qr-maryse.{png,svg}, Affiche_MARYSE_A4.pdf (+ .png)

Le haut de l'affiche est la VRAIE scène 3D du héros (sa bougie Douce Vanille allumée, MARYSE en or derrière), rendue
en 2400 × 3000. Le QR mène à l'adresse définitive https://maryse.pages.dev : l'affiche ne s'imprime qu'à la livraison,
quand la production porte le catalogue validé par Maryse.
"""
import os
import sys
import time

import cv2
import segno
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S = os.path.join(ICI, "site").replace("\\", "/")
URL = "https://maryse.pages.dev"
# 13/12 au soir : l'identité « luxe chaleureux » (plus de fond presque blanc) : la crème, l'encre, l'or, le chocolat du bas
ENCRE, OR, MARBRE, OR_TEXTE, CHOCOLAT = "#2b1d14", "#b98d4a", "#efe3cc", "#7d5726", "#2b1c14"
out = os.path.join(ICI, "assets", "docs"); os.makedirs(out, exist_ok=True)
travail = os.path.join(ICI, "_sources", "_travail"); os.makedirs(travail, exist_ok=True)
hero = os.path.join(travail, "affiche-hero.png")

# 1. la scène 3D du héros, bougie allumée, sans l'interface
if "--sans-3d" not in sys.argv or not os.path.exists(hero):
    with sync_playwright() as pw:
        nav = pw.chromium.launch(args=["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
        pg = nav.new_page(viewport={"width": 800, "height": 1000}, device_scale_factor=3)
        pg.goto("http://127.0.0.1:8796/", wait_until="load")
        pg.wait_for_selector("#scene.pret", timeout=60000)
        pg.wait_for_selector("body.arrive", timeout=20000)   # après l'arrivée et le reflet sur son nom
        # 13/12 au soir : en HAUT, la bougie allumée par l'arrivée, son nom en or net, sans les cartes du site.
    # ⚠️ l'arrêt sur étape (scroll-snap) AIMANTE scrollTo : sans ceci, la page revenait en haut et la carte du site
        # (avec son bouton « Voir les produits ») se retrouvait sur l'affiche
        pg.add_style_tag(content="html{scroll-snap-type:none!important}")
        pg.evaluate("window.scrollTo(0, 0)"); time.sleep(4.4)
        pg.add_style_tag(content="#chargement,.nb-son,.barre,.verre-accroche,.verre-senteurs,.notes,.glisser{display:none!important}")
        time.sleep(0.5); pg.screenshot(path=hero); nav.close()

# 2. le QR, décodé avant d'aller plus loin
qr = segno.make(URL, error="h")
qr.save(os.path.join(out, "qr-maryse.png"), scale=20, border=2, dark=ENCRE, light="#f2e7d3")
qr.save(os.path.join(out, "qr-maryse.svg"), scale=10, border=2, dark=ENCRE, light="#f2e7d3")
lu, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(os.path.join(out, "qr-maryse.png")))
assert lu == URL, f"le QR ne mène pas au site : {lu!r}"
print("QR décodé :", lu)

f = lambda p: "file:///" + p.replace("\\", "/")
html = f"""<!doctype html><html lang="fr"><head><meta charset="utf-8">
<style>
@font-face{{font-family:Gloock;src:url({f(S)}/assets/fonts/gloock.woff2)}}
@font-face{{font-family:'Albert Sans';src:url({f(S)}/assets/fonts/albert-sans.woff2);font-weight:100 900}}
@page{{size:A4;margin:0}} *{{box-sizing:border-box}} html,body{{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}}
body{{width:210mm;height:297mm;background:{MARBRE};color:{ENCRE};font-family:'Albert Sans';position:relative;overflow:hidden}}
.hero{{position:absolute;left:0;top:-4mm;width:210mm;height:262.5mm;object-fit:cover;object-position:center top}}
.fondu{{position:absolute;left:0;right:0;top:158mm;height:60mm;background:linear-gradient(rgba(239,227,204,0),{MARBRE} 45%)}}
.accroche{{position:absolute;left:0;right:0;top:183mm;text-align:center}}
.accroche h1{{margin:0;font:400 26pt/1.05 Gloock;letter-spacing:-.01em}} .accroche h1 em{{font-style:normal;color:{OR_TEXTE}}}
.accroche p{{margin:2.6mm auto 0;font-size:10.5pt;color:#57432f;max-width:180mm}}
.filet{{width:22mm;height:.35mm;background:{OR};margin:3.4mm auto 0}}
.bas{{position:absolute;left:0;right:0;bottom:0;height:85mm;background:url({f(S)}/assets/images/lin-sombre.webp) 0 0/34mm,{CHOCOLAT};color:#f4ead9;padding:9mm 13mm}}
.logo{{height:18mm;display:block;margin-bottom:4.5mm}}
.senteurs{{margin:0 0 4.5mm;font:400 12pt/1.4 Gloock;color:#f4ead9;max-width:118mm}} .senteurs i{{font-style:normal;color:{OR};padding:0 1.6mm}}
.perso{{margin:0 0 5mm;font-size:9.8pt;line-height:1.45;color:#dccbb3;max-width:112mm}} .perso b{{color:#f4ead9;font-weight:600}}
.wa{{display:inline-block;padding:2.8mm 5.5mm;border-radius:99px;background:#157a45;color:#fff;font-weight:700;font-size:12pt;letter-spacing:.01em}}
.carte{{position:absolute;right:13mm;top:5.5mm;width:56mm;padding:4mm 4mm 3mm;background:#f2e7d3;border:.45mm solid {OR};box-shadow:0 3mm 8mm rgba(32,25,19,.28)}}
.carte img{{display:block;width:100%}} .carte p{{margin:2.6mm 0 0;text-align:center;color:{ENCRE};font:700 8pt 'Albert Sans';letter-spacing:.2em}}
.carte span{{display:block;margin-top:.8mm;font:400 7.4pt 'Albert Sans';letter-spacing:.02em;color:#6a5644}}
.credit{{position:absolute;right:13mm;bottom:3.2mm;font-size:7.4pt;color:#b3a089}}
</style></head><body>
<img class="hero" src="{f(hero)}"><div class="fondu"></div>
<div class="accroche"><h1>Une flamme, <em>et la maison sent bon.</em></h1>
<p>Bougies parfumées de bien-être, faites au Bénin, à Cotonou. Pour se faire plaisir, ou pour offrir.</p><div class="filet"></div></div>
<div class="bas">
  <img class="logo" src="{f(S)}/assets/images/logo-complet.webp" alt="Maryse">
  <p class="senteurs">Douce Vanille<i>·</i>Évasion Passion<i>·</i>Nuit Divine<i>·</i>le coffret</p>
  <p class="perso"><b>Mariage, soutenance, anniversaire :</b> vos bougies avec votre texte sur l'étiquette, sur devis.</p>
  <span class="wa">WhatsApp +229 01 66 36 44 44</span>
  <div class="carte"><img src="{f(os.path.join(out, 'qr-maryse.png'))}" alt=""><p>SCANNEZ<span>choisissez, la commande part sur WhatsApp</span></p></div>
  <p class="credit">Catalogue réalisé par NEBULA Agency</p>
</div></body></html>"""
page = os.path.join(travail, "affiche.html"); open(page, "w", encoding="utf-8").write(html)
png = os.path.join(out, "Affiche_MARYSE_A4.png")
with sync_playwright() as p:
    nav = p.chromium.launch(); pg = nav.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=2)
    pg.goto(f(page)); pg.wait_for_timeout(1200)
    pg.pdf(path=os.path.join(out, "Affiche_MARYSE_A4.pdf"), format="A4", print_background=True,
           margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
    pg.screenshot(path=png); nav.close()
lu, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(png))
print("QR décodé SUR L'AFFICHE :", lu); assert lu == URL
print("affiche :", os.path.join(out, "Affiche_MARYSE_A4.pdf"))
