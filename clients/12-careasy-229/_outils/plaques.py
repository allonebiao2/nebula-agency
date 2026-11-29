# -*- coding: utf-8 -*-
"""Floute toutes les plaques d'immatriculation (Mongazi, 29/11 : « floute les plaques aussi »).

    python _outils/plaques.py             # trouve les plaques qui manquent, puis floute tout
    python _outils/plaques.py --copies    # écrit seulement les copies des photos déjà vues (sans appeler Gemini)
    python _outils/plaques.py --planche   # planche des plaques floutées, à REGARDER (illisibles ?)

1. Gemini trouve chaque plaque (avant, arrière, de biais, déjà pixelisée ou à moitié cachée) et rend son cadre.
   Les cadres sont gardés dans _donnees/plaques.json : on peut les relire, les corriger à la main, et on ne
   redemande jamais une photo déjà vue.
2. Chaque plaque est floutée dans une COPIE des sources (_sources/flotte-floutee/), jamais dans les originaux.
   Toute la suite (détourage, galerie) part de cette copie : la même plaque est floutée de la même façon partout.

Le flou est fort et uniforme (réduction à quelques pixels, puis flou gaussien), avec un bord adouci : la plaque
reste une plaque blanche, aucun chiffre ne se lit."""
import base64
import io
import json
import os
import re
import sys
import time
import urllib.request

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from PIL import Image, ImageDraw, ImageFilter, ImageOps  # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ICI, "_sources", "flotte")
DST = os.path.join(ICI, "_sources", "flotte-floutee")
CADRES = os.path.join(ICI, "_donnees", "plaques.json")
MODELES = ["gemini-3-flash-preview", "gemini-3.5-flash-lite", "gemini-2.5-flash"]   # quotas gratuits séparés ; 2.5 et 3.5 épuisés le 29/11
CONSIGNE = ("Find every vehicle license plate in this photo: front or rear, seen straight or at an angle, partially "
            "hidden, small in the background, or already blurred or pixelated. Return ONLY a JSON list, one item per "
            "plate: {\"box_2d\": [ymin, xmin, ymax, xmax]} with coordinates normalized to 0-1000. "
            "Return [] if there is no license plate (interior photos usually have none).")


def gemini(im):
    b = io.BytesIO(); im.save(b, "JPEG", quality=90)
    corps = {"contents": [{"parts": [{"inline_data": {"mime_type": "image/jpeg", "data": base64.b64encode(b.getvalue()).decode()}},
                                     {"text": CONSIGNE}]}],
             "generationConfig": {"temperature": 0, "responseMimeType": "application/json"}}
    for essai in range(6):
        modele = MODELES[essai % len(MODELES)]
        req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{modele}:generateContent",
                                     data=json.dumps(corps).encode(), method="POST",
                                     headers={"Content-Type": "application/json", "x-goog-api-key": os.environ["GEMINI_API_KEY"]})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                rep = json.load(r)
            texte = rep["candidates"][0]["content"]["parts"][0]["text"]
            liste = json.loads(re.search(r"\[.*\]", texte, re.S).group(0)) if "[" in texte else []
            time.sleep(4)                                          # rester sous la limite par minute
            return [x["box_2d"] for x in liste if isinstance(x, dict) and len(x.get("box_2d", [])) == 4]
        except Exception as e:
            print(f"   reprise ({modele}) :", str(e)[:120]); time.sleep(30 if "429" in str(e) else 3)
    raise SystemExit("Gemini ne répond pas")


def flouter(im, cadres):
    im = im.copy(); W, H = im.size
    for y0, x0, y1, x1 in cadres:
        x0, x1, y0, y1 = x0 * W / 1000, x1 * W / 1000, y0 * H / 1000, y1 * H / 1000
        w, h = x1 - x0, y1 - y0
        x0, x1, y0, y1 = int(max(0, x0 - w * .1)), int(min(W, x1 + w * .1)), int(max(0, y0 - h * .18)), int(min(H, y1 + h * .18))
        w, h = x1 - x0, y1 - y0
        if w < 4 or h < 4:
            continue
        zone = im.crop((x0, y0, x1, y1))
        petit = zone.resize((max(2, w // 14), max(1, h // 14)), Image.BILINEAR)       # plus un seul chiffre ne survit
        flou = petit.resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(max(2, h / 6)))
        masque = Image.new("L", (w, h), 0)
        r = int(min(w, h) * .18)
        ImageDraw.Draw(masque).rounded_rectangle((r // 2, r // 2, w - r // 2, h - r // 2), radius=r, fill=255)
        masque = masque.filter(ImageFilter.GaussianBlur(max(1.5, h / 14)))
        im.paste(flou, (x0, y0), masque)
    return im


def main():
    from concurrent.futures import ThreadPoolExecutor, as_completed
    from threading import Lock
    cadres = json.load(open(CADRES, encoding="utf-8")) if os.path.exists(CADRES) else {}
    fichiers = [(slug, f) for slug in sorted(os.listdir(SRC)) for f in sorted(os.listdir(os.path.join(SRC, slug)))
                if f.lower().endswith(".jpg")]
    lire = lambda slug, f: ImageOps.exif_transpose(Image.open(os.path.join(SRC, slug, f))).convert("RGB")
    verrou = Lock()
    manquent = [] if "--copies" in sys.argv else [(s, f) for s, f in fichiers if f"{s}/{f[:-4]}" not in cadres]
    with ThreadPoolExecutor(1) as pool:                      # une à la fois : à quatre, Gemini a coupé (429)
        futurs = {pool.submit(gemini, lire(s, f)): f"{s}/{f[:-4]}" for s, f in manquent}
        for fu in as_completed(futurs):
            cle = futurs[fu]
            with verrou:
                cadres[cle] = fu.result()
                json.dump(dict(sorted(cadres.items())), open(CADRES, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            print(f"{cle} : {len(cadres[cle])} plaque(s)", flush=True)
    # les corrections faites à la main après lecture des planches l'emportent toujours sur Gemini
    f_corr = os.path.join(ICI, "_donnees", "plaques-corrections.json")
    if os.path.exists(f_corr):
        cadres.update({k: v for k, v in json.load(open(f_corr, encoding="utf-8")).items() if not k.startswith("_")})
    for slug, f in fichiers:
        if f"{slug}/{f[:-4]}" not in cadres:          # pas encore vue par Gemini : aucune copie, donc jamais publiée
            continue
        os.makedirs(os.path.join(DST, slug), exist_ok=True)
        flouter(lire(slug, f), cadres[f"{slug}/{f[:-4]}"]).save(os.path.join(DST, slug, f), "JPEG", quality=96, subsampling=0)
    print(f"{len(fichiers)} photos copiées dans _sources/flotte-floutee, {sum(len(v) for v in cadres.values())} plaques floutées")


def planche():
    cadres = json.load(open(CADRES, encoding="utf-8"))
    tu = []
    for cle, cs in cadres.items():
        if not cs:
            continue
        im = Image.open(os.path.join(DST, cle + ".jpg")); W, H = im.size
        for y0, x0, y1, x1 in cs:
            c = im.crop((int(x0 * W / 1000) - 30, int(y0 * H / 1000) - 20, int(x1 * W / 1000) + 30, int(y1 * H / 1000) + 20))
            c.thumbnail((220, 120)); t = Image.new("RGB", (230, 140), "white"); t.paste(c, (5, 5))
            ImageDraw.Draw(t).text((5, 126), cle[:34], fill="black"); tu.append(t)
    P = Image.new("RGB", (230 * 8, 140 * ((len(tu) + 7) // 8)), "white")
    for i, t in enumerate(tu):
        P.paste(t, ((i % 8) * 230, (i // 8) * 140))
    P.save(os.path.join(ICI, "_sources", "_travail", "qc", "plaques-floutees.jpg"), quality=82)
    print(len(tu), "plaques sur la planche")


planche() if "--planche" in sys.argv else main()
