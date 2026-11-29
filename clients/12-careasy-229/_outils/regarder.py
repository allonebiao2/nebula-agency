# -*- coding: utf-8 -*-
"""Photographie le site CarEasy 229 en local, section par section, en 390 et en 1440 (à REGARDER).

    python _outils/regarder.py [page] [--largeur 390|1440] [--positions 0,0.1,...]

Écrit _sources/_travail/captures/<page>-<largeur>-<k>.jpg et une planche par largeur. Relève les erreurs de console
et les images par seconde mesurées dans la page."""
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright  # noqa: E402
from PIL import Image  # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(ICI, "_sources", "_travail", "captures")
os.makedirs(SORTIE, exist_ok=True)
args = sys.argv[1:]
page_nom = args[0] if args and not args[0].startswith("--") else "index.html"
nom_f = page_nom.replace("?", "_").replace("=", "-")
largeurs = [int(args[args.index("--largeur") + 1])] if "--largeur" in args else [390, 1440]
positions = [float(x) for x in args[args.index("--positions") + 1].split(",")] if "--positions" in args else None

with sync_playwright() as p:
    nav = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for L in largeurs:
        H = 844 if L < 800 else 900
        ctx = nav.new_context(viewport={"width": L, "height": H}, device_scale_factor=1, is_mobile=L < 800, has_touch=L < 800)
        pg = ctx.new_page()
        erreurs = []
        pg.on("console", lambda m: erreurs.append(m.text) if m.type == "error" else None)
        pg.on("pageerror", lambda e: erreurs.append(str(e)))
        pg.goto(f"http://localhost:8792/{page_nom}", wait_until="networkidle")
        pg.wait_for_timeout(2500)
        fichiers = []
        if page_nom.startswith("index"):
            pg.screenshot(path=os.path.join(SORTIE, f"{nom_f}-{L}-chargement.jpg"), quality=70)
            fichiers.append(f"{nom_f}-{L}-chargement.jpg")
            b = pg.locator("#contact .sans-son")
            if b.count():
                b.click(); pg.wait_for_timeout(3200)
        else:
            pg.wait_for_timeout(1800)
        hauteur = pg.evaluate("document.documentElement.scrollHeight - innerHeight")
        pos = positions or [0, .05, .1, .16, .22, .3, .42, .55, .62, .7, .8, .9, 1]
        for k, f in enumerate(pos):
            pg.evaluate(f"window.scrollTo(0, {int(hauteur * f)})")
            pg.wait_for_timeout(1400)
            nom = f"{nom_f}-{L}-{k:02d}.jpg"
            pg.screenshot(path=os.path.join(SORTIE, nom), quality=72)
            fichiers.append(nom)
        ips = pg.evaluate("window.__ips || null")
        over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        print(f"{page_nom} {L}px : {len(fichiers)} captures, débordement {over}px, erreurs {len(erreurs)}")
        for e in erreurs[:8]:
            print("   ", e[:220])
        ims = [Image.open(os.path.join(SORTIE, f)) for f in fichiers]
        tw = 300 if L < 800 else 480
        th = int(ims[0].height * tw / ims[0].width)
        cols = 7 if L < 800 else 4
        rows = (len(ims) + cols - 1) // cols
        planche = Image.new("RGB", (tw * cols, th * rows), "white")
        for i, im in enumerate(ims):
            planche.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
        planche.save(os.path.join(SORTIE, f"planche-{nom_f}-{L}.jpg"), quality=72)
        ctx.close()
    nav.close()
