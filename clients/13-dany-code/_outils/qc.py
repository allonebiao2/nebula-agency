# -*- coding: utf-8 -*-
"""Le contrôle de DANY CODE STUDIO, avant toute publication. Sortie 1 si un point est rouge : on ne publie pas.

    python _outils/qc.py            (le serveur local doit tourner : python _outils/servir.py 8795)
    python _outils/qc.py --sans-navigateur

Ce qu'il vérifie :
1. les fichiers : chaque média de MEDIAS existe (photo pleine, -t, -m ; vidéo PC, téléphone, affiche), chaque adresse
   d'un HTML ou d'un JS pointe vers un fichier qui existe ;
2. les textes : chaque clé data-t des pages existe en français ET en anglais, aucun tiret cadratin, aucun « à valider »,
   le numéro WhatsApp est le bon partout (01 compris) ;
3. le son : le module son.js est celui du socle, la musique à -12 LUFS, volume ≥ 0,5, adresse versionnée ;
4. dans un vrai navigateur, en 390 et en 1440, sur les trois pages : 0 erreur de console, 0 débordement horizontal, la
   langue anglaise remplace bien les textes, le message WhatsApp de la demande contient ce qu'on a coché.
"""
import json
import os
import re
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ICI, "site")
verts, rouges = [], []


def ok(cond, nom):
    (verts if cond else rouges).append(nom)
    if not cond:
        print("  ✗", nom)


commun = open(os.path.join(SITE, "assets/js/commun.js"), encoding="utf-8").read()
medias = re.findall(r'\{ id: "([^"]+)", type: "(photo|video)"', commun)
ok(len(medias) >= 15, f"{len(medias)} médias déclarés")
for mid, typ in medias:
    if typ == "photo":
        for s in ("", "-t", "-m"):
            ok(os.path.exists(os.path.join(SITE, f"assets/images/photos/{mid}{s}.webp")), f"photo {mid}{s}")
    else:
        for s in (".mp4", "-m.mp4", ".webp"):
            ok(os.path.exists(os.path.join(SITE, f"assets/videos/{mid}{s}")), f"vidéo {mid}{s}")

pages = ["index.html", "realisations.html", "devis.html", "404.html"]
fichiers = pages + [f"assets/js/{f}" for f in os.listdir(os.path.join(SITE, "assets/js")) if f.endswith(".js")] + ["assets/css/dany.css"]
for f in fichiers:
    t = open(os.path.join(SITE, f), encoding="utf-8").read()
    for ref in re.findall(r'(?:src|href)="((?:assets/|/assets/)[^"?#]+)', t) + re.findall(r'"(assets/[^"?#`$]+\.(?:webp|png|jpg|mp3|woff2|js|css))', t):
        if "${" not in ref:
            ok(os.path.exists(os.path.join(SITE, ref.lstrip("/"))), f"{f} → {ref}")
    ok("—" not in t, f"{f} : aucun tiret cadratin")
    ok("à valider" not in t.lower(), f"{f} : aucun « à valider »")
    for n in re.findall(r"wa\.me/(\d+)", t):
        ok(n == "2290196743461", f"{f} : numéro WhatsApp {n}")

fr = set(re.findall(r'"([a-z0-9.]+)": "', commun.split("  en: {")[0].split("  fr: {")[1]))
en = set(re.findall(r'"([a-z0-9.]+)": "', commun.split("  en: {")[1]))
ok(fr == en, f"mêmes clés en français et en anglais ({len(fr)} / {len(en)})" + (f" : {sorted(fr ^ en)}" if fr != en else ""))
cles = set()
for f in fichiers:
    t = open(os.path.join(SITE, f), encoding="utf-8").read()
    cles |= set(re.findall(r'data-t(?:-aria|-ph)?="([a-z0-9.]+)"', t)) | set(re.findall(r'\bt\("([a-z0-9.]+)"\)', t))
cles |= {f"{g}.v" for g in ("cadrer", "eclairer", "tourner", "monter", "livrer")} | {f"f.{x}" for x in ("tout", "clips", "coulisses", "portraits", "evenements")}
cles |= {f"s.{x}" for x in ("cadrage", "realisation", "montage", "production", "photo")} | {f"fmt.{x}" for x in ("clip", "pub", "entreprise", "evenement", "reseaux", "portrait")}
manquantes = sorted(k for k in cles if k not in fr or k not in en)
ok(not manquantes, "chaque texte utilisé existe dans les deux langues" + (f" : {manquantes}" if manquantes else ""))

# le son, par le contrôle du socle (ffmpeg pris dans imageio si besoin)
try:
    import imageio_ffmpeg
    os.environ["PATH"] = os.path.dirname(imageio_ffmpeg.get_ffmpeg_exe()) + os.pathsep + os.environ["PATH"]
    ffdir = os.path.join(ICI, "_sources", "_travail", "ffmpeg")
    os.makedirs(ffdir, exist_ok=True)
    cible = os.path.join(ffdir, "ffmpeg.exe")
    if not os.path.exists(cible):
        import shutil; shutil.copy(imageio_ffmpeg.get_ffmpeg_exe(), cible)
    os.environ["PATH"] = ffdir + os.pathsep + os.environ["PATH"]
except Exception:
    pass
# les règles de _socle/verifier_son.py, appliquées là où l'appel vit ici (commun.js, pas app.js)
import hashlib
import importlib.util
SOCLE = r"C:\Users\USER\nebula-apercus\_socle"
spec = importlib.util.spec_from_file_location("verifier_son", os.path.join(SOCLE, "verifier_son.py"))
vs = importlib.util.module_from_spec(spec); spec.loader.exec_module(vs)
md5 = lambda f: hashlib.md5(open(f, "rb").read()).hexdigest()
ok(md5(os.path.join(SITE, "assets/js/son.js")) == md5(os.path.join(SOCLE, "son.js")), "son.js identique au socle")
appel = commun[commun.index("ambiance("):commun.index("ambiance(") + 400]
src = re.search(r'musique:\s*"([^"]+)"', appel)
ok(bool(src) and "?v=" in src.group(1), "la musique porte un ?v=")
niveau = vs.lufs(os.path.join(SITE, src.group(1).split("?")[0])) if src else None
print("  musique :", niveau, "LUFS")
ok(niveau is not None and abs(niveau + 12) <= 1.5, "musique à -12 LUFS (± 1,5)")
vols = [float(v) for v in re.findall(r"volume:\s*(?:[^,]*?\?\s*)?([\d.]+)(?:\s*:\s*([\d.]+))?", appel)[0] if v] if "volume" in appel else []
ok(bool(vols) and min(vols) >= .5, f"volume de lecture {vols} (au moins 0,5)")

if "--sans-navigateur" not in sys.argv:
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        nav = p.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for L in (390, 1440):
            for page in ("", "realisations", "devis?pour=marques"):
                ctx = nav.new_context(viewport={"width": L, "height": 844 if L < 800 else 900}, is_mobile=L < 800, has_touch=L < 800)
                pg = ctx.new_page(); err = []
                pg.on("console", lambda m: err.append(m.text) if m.type == "error" else None)
                pg.on("pageerror", lambda e: err.append(str(e)))
                pg.goto(f"http://127.0.0.1:8795/{page}", wait_until="domcontentloaded")
                if page == "":
                    try: pg.wait_for_selector("#mise-au-point.pret", timeout=90000)
                    except Exception: pass
                    ok(pg.evaluate("!!document.querySelector('#mise-au-point.pret')"), f"{L} accueil : la mise au point arrive à 100 %")
                    pg.evaluate("document.querySelector('#mise-au-point .sans-son')?.click()")
                pg.wait_for_timeout(2500)
                for f in (.3, .7, 1):
                    pg.evaluate(f"scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * {f})"); pg.wait_for_timeout(700)
                over = pg.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
                ok(over <= 0, f"{L} /{page} : aucun débordement ({over} px)")
                # l'anglais remplace bien les textes
                pg.evaluate("document.querySelector('.bouton-langue').click()"); pg.wait_for_timeout(300)
                ok(pg.evaluate("document.documentElement.lang") == "en", f"{L} /{page} : passage en anglais")
                if page.startswith("devis"):
                    pg.evaluate("document.querySelector('input[name=quoi][value=montage]').click(); const p = document.querySelector('input[name=prenom]'); p.value = 'Ama'; p.dispatchEvent(new Event('input', {bubbles: true}))")
                    msg = pg.evaluate("document.getElementById('message').textContent")
                    href = pg.evaluate("document.getElementById('envoyer').href")
                    ok("Editing" in msg and "Ama" in msg and "Advert" in msg, f"{L} devis : le message reprend ce qu'on a coché, en anglais")
                    ok(href.startswith("https://wa.me/2290196743461?text="), f"{L} devis : le bouton ouvre la bonne discussion WhatsApp")
                pg.evaluate("document.querySelector('.bouton-langue').click()")
                ok(not err, f"{L} /{page} : 0 erreur de console" + (f" {err[:3]}" if err else ""))
                ctx.close()
        nav.close()

print(f"\n  {len(verts)} verts, {len(rouges)} rouges")
sys.exit(1 if rouges else 0)
