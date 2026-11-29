# -*- coding: utf-8 -*-
"""Planches de contrôle des plaques : chaque photo extérieure PUBLIÉE, avec le cadre de Gemini lu dans les deux sens
(rouge = [ymin, xmin, ymax, xmax] comme demandé, bleu = axes inversés : gemini-3-flash-preview le fait parfois).
À REGARDER : toute plaque lisible hors d'un cadre rouge se corrige à la main dans _donnees/plaques.json.

    python _outils/verifier_plaques.py   →  _sources/_travail/qc/plaques-NN.jpg"""
import json, os, sys
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
from PIL import Image, ImageDraw, ImageOps
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ns = {"__file__": os.path.join(ICI, "_outils", "construire.py")}
exec(open(os.path.join(ICI, "_outils", "construire.py"), encoding="utf-8").read().split("def webp(")[0], ns)
ECARTEES, MOTS = ns["ECARTEES"], ns["MOTS_INTERIEUR"]
c = json.load(open(os.path.join(ICI, "_donnees", "plaques.json"), encoding="utf-8"))
c.update({k: v for k, v in json.load(open(os.path.join(ICI, "_donnees", "plaques-corrections.json"), encoding="utf-8")).items() if not k.startswith("_")})
src = os.path.join(ICI, "_sources", "flotte")
cles = [f"{s}/{f[:-4]}" for s in sorted(os.listdir(src)) for f in sorted(os.listdir(os.path.join(src, s)))
        if f.lower().endswith(".jpg") and f[:-4] not in ECARTEES.get(s, set()) and not any(m in f[:-4] for m in MOTS)
        and f"{s}/{f[:-4]}" in c and "--interieurs" not in sys.argv]
TW, TH = 420, 560
for n in range(0, len(cles), 8):
    P = Image.new("RGB", (TW * 4, (TH + 24) * 2), "white")
    for i, cle in enumerate(cles[n:n + 8]):
        im = ImageOps.exif_transpose(Image.open(os.path.join(src, cle + ".jpg"))).convert("RGB")
        W, H = im.size; d = ImageDraw.Draw(im)
        for a, b, e, f in c[cle]:
            d.rectangle((b * W / 1000, a * H / 1000, f * W / 1000, e * H / 1000), outline=(255, 0, 0), width=6)
            d.rectangle((a * W / 1000, b * H / 1000, e * W / 1000, f * H / 1000), outline=(0, 90, 255), width=4)
        im.thumbnail((TW, TH)); x, y = (i % 4) * TW, (i // 4) * (TH + 24)
        P.paste(im, (x, y)); ImageDraw.Draw(P).text((x + 4, y + TH + 4), f"{n + i:02d} {cle}", fill="black")
    P.save(os.path.join(ICI, "_sources", "_travail", "qc", f"plaques-{n // 8:02d}.jpg"), quality=78)
print(len(cles), "photos extérieures publiées vérifiables,", (len(cles) + 7) // 8, "planches")
for i, k in enumerate(cles): print(f"{i:02d} {k} {c[k]}")
