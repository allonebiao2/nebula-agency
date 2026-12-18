# -*- coding: utf-8 -*-
"""L'image de partage (WhatsApp, Facebook) du catalogue MARYSE : la VRAIE scène 3D du héros, photographiée en 1200 × 630.
    python _outils/image_partage.py      (le serveur doit tourner : python _outils/servir.py 8796)
"""
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
SORTIE = ICI / "site" / "assets" / "images" / "og.jpg"

with sync_playwright() as pw:
    nav = pw.chromium.launch(args=["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist"])
    page = nav.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=1)
    page.goto("http://127.0.0.1:8796/", wait_until="load")
    page.wait_for_selector("#scene.pret", timeout=30000)
    # 13/12 au soir : l'arrivée allume la bougie et fait passer un reflet sur son nom ; on photographie APRÈS lui
    page.wait_for_selector("body.arrive", timeout=20000)
    # 13/12 au soir : en HAUT, la bougie allumée par l'arrivée, son nom en or net, sans les cartes du site.
    # 18/12 : ses notes sortent SEULES 1,6 s après l'arrivée et rentrent 6,6 s plus tard (le souffle, app.js) : on attend
    # qu'elles soient rentrées, la bougie au repos (sinon leurs dessins dorés entrent dans l'image)
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(9.0)
    page.add_style_tag(content="#chargement,.nb-son,.barre,.verre-accroche,.verre-senteurs,.notes,.glisser{display:none!important}")
    time.sleep(0.4)
    page.screenshot(path=str(SORTIE), type="jpeg", quality=86)
    nav.close()
print("image de partage :", SORTIE, SORTIE.stat().st_size // 1024, "Ko")
