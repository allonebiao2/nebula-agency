# -*- coding: utf-8 -*-
"""Photographier le catalogue MARYSE, étape par étape, en téléphone (390) ou en PC (1440), et relever les erreurs.
    python _outils/voir.py 390|1440 [dossier]      (le serveur : python _outils/servir.py 8796)
Un seul navigateur à la fois (PC de 8 Go). Les planches sont à REGARDER, pas seulement à produire."""
import os
import sys
import time

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
LARG = int(sys.argv[1]) if len(sys.argv) > 1 else 390
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.environ.get("TEMP", "."), "maryse-vues")
os.makedirs(OUT, exist_ok=True)
URL = "http://127.0.0.1:8796/?mesure"
mobile = LARG < 760
H = 844 if mobile else 900

with sync_playwright() as pw:
    nav = pw.chromium.launch(args=["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
    ctx = nav.new_context(viewport={"width": LARG, "height": H}, device_scale_factor=2 if mobile else 1, is_mobile=mobile, has_touch=mobile)
    page = ctx.new_page()
    erreurs = []
    page.on("console", lambda m: erreurs.append(f"[{m.type}] {m.text}") if m.type in ("error", "warning") else None)
    page.on("pageerror", lambda e: erreurs.append(f"[pageerror] {e}"))
    page.goto(URL, wait_until="load")
    # le chargement (13/12, « parfait et bien visible ») : juste après l'arrivée, puis le logo monté
    page.screenshot(path=os.path.join(OUT, f"{LARG}-00-chargement-a.png")); time.sleep(1.3)
    page.screenshot(path=os.path.join(OUT, f"{LARG}-00-chargement-b.png"))
    # ⚠️ le défilement s'arrête sur chaque étape (scroll-snap) : sans ceci, scrollTo() serait AIMANTÉ et on ne
    # photographierait jamais les états intermédiaires
    page.add_style_tag(content="html{scroll-snap-type:none!important}")
    try:
        page.wait_for_selector("#scene.pret", timeout=25000); print("3D prête")
    except Exception:
        print("⚠️ 3D pas prête après 25 s")
    time.sleep(1.8)

    def vue(nom, attente=0.9):
        time.sleep(attente)
        page.screenshot(path=os.path.join(OUT, f"{LARG}-{nom}.png"))
        print("·", nom, page.evaluate("document.querySelector('div[style*=monospace]')?.textContent || ''"))

    def defiler(y):
        page.evaluate(f"window.scrollTo(0, {y})")

    vh = page.evaluate("innerHeight")
    vue("01-heros")
    defiler(int(vh * 0.35)); vue("02-allumee", 1.4)
    defiler(int(vh * 0.85)); vue("03-notes", 1.4)
    defiler(int(vh * 1.35)); vue("04-transition", 1.2)
    page.evaluate("document.querySelector('#vitrine').scrollIntoView()"); vue("05-vitrine", 1.8)
    page.click(".fleche-suiv"); vue("06-suivant", 1.6)
    page.click(".onglets button[data-famille=savons]"); vue("07-savons", 2.0)
    page.click(".onglets button[data-famille=parfums]"); vue("08-parfums", 2.0)
    page.click("#fiche-details"); vue("09-details", 0.8)
    page.click("#det-ajouter"); vue("10-panier", 1.0)
    page.keyboard.press("Escape"); time.sleep(0.6)
    page.evaluate("document.querySelector('#maison').scrollIntoView()"); vue("11-maison", 1.6)
    page.evaluate("document.querySelector('#evenements').scrollIntoView()"); vue("11b-evenements", 1.4)
    page.evaluate("document.querySelector('#contact').scrollIntoView()"); vue("12-contact", 1.4)
    print("\n".join(erreurs) or "aucune erreur")
    nav.close()
print("planches :", OUT)
