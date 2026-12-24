# -*- coding: utf-8 -*-
"""LES PHOTOS DU MODÈLE : déposer les images dans _sources/photos/<id de la paire>/ (1.jpg, 2.jpg… dans l'ordre voulu), puis
    python _outils/photos.py && python _outils/catalogue.py
Elles sont redressées, allégées, vidées de leurs données (lieu, téléphone) et rangées dans site/assets/images/photos/<id>/.
24/12, demandé par Mongazi : les photos de modèle que Tupac a envoyées (elles viennent de boutiques en ligne). Le site dit « photo du modèle »,
jamais « la vraie paire ». ⛔ Pas les photos sur la chaise."""
import re, shutil
import numpy as np
from pathlib import Path
from PIL import Image, ImageOps
try:
    import pillow_heif; pillow_heif.register_heif_opener()
except ImportError: pass
R = Path(__file__).resolve().parent.parent; S, D = R / "_sources/photos", R / "site/assets/images/photos"
def cadrer(im): # autour de la chaussure, avec un peu d'air : elles arrivent toutes avec des marges différentes
    a = np.asarray(im).astype(int); m = 6; b = a[m:-m, m:-m]; d = np.abs(b - np.median(np.concatenate([b[:4].reshape(-1, 3), b[-4:].reshape(-1, 3)]), 0)).max(2) > 38; X, Y = np.where(d.mean(0) > .008)[0] + m, np.where(d.mean(1) > .008)[0] + m; x0, x1, y0, y1 = X[0], X[-1], Y[0], Y[-1]; e = int(max(x1 - x0, y1 - y0) * .07)
    return im.crop((max(m, x0 - e), max(m, y0 - e), min(im.width - m, x1 + e), min(im.height - m, y1 + e)))
for d in sorted(x for x in S.iterdir() if x.is_dir()):
    assert (R / f"site/assets/images/paires/{d.name}.webp").exists(), f"paire inconnue : {d.name}"
    F = sorted((f for f in d.iterdir() if f.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".heic")), key=lambda f: [int(t) if t.isdigit() else t for t in re.split(r"(\d+)", f.stem)]); o = D / d.name
    if o.exists(): shutil.rmtree(o)
    if not F: continue
    o.mkdir(parents=True)
    for i, f in enumerate(F, 1):
        im = ImageOps.exif_transpose(Image.open(f)).convert("RGB"); im = cadrer(im); g = im.copy(); g.thumbnail((1400, 1800)); g.save(o / f"{i}.webp", quality=84, method=6)
        if i == 1: ImageOps.pad(im, (240, 180), color=im.getpixel((2, 2))).save(o / "mini.webp", quality=80, method=6)
    print(d.name, len(F), "photos,", sum(x.stat().st_size for x in o.iterdir()) // 1024, "Ko")
