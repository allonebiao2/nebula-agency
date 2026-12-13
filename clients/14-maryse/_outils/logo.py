# -*- coding: utf-8 -*-
"""Détoure le VRAI logo de Maryse (_sources/logo/logo-maryse-original.jpg) par sa COULEUR, pas au rembg :
un trait doré sur un fond gris clair se sépare par le déficit de bleu (B), l'alpha reste continu et les déliés tiennent.
Sorties (site/assets/images/) :
  logo-complet.webp   emblème + Maryse + « Les douceurs d'intérieur » + « Bougies bien-être »
  logo-barre.webp     emblème + Maryse (la barre du haut, le pied)
  embleme.webp        la flamme seule
  favicon-192.png, favicon-512.png, apple-touch-icon.png   la flamme dorée sur l'encre
    python _outils/logo.py
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
SRC = ICI / "_sources" / "logo" / "logo-maryse-original.jpg"
OUT = ICI / "site" / "assets" / "images"

a = np.asarray(Image.open(SRC).convert("RGB")).astype(np.float32)
fond = np.median(a[:40, :40].reshape(-1, 3), axis=0)          # gris du papier (≈ 247)
# L'alpha se lit sur la CHROMA (R - B), pas sur le bleu : le relief de l'original a des reflets clairs qui, lus au bleu,
# passaient pour semi-transparents et dessinaient un contour. R - B vaut ≈ 0 sur le papier, ≈ 100 sur tout l'or.
chroma = (a[:, :, 0] - a[:, :, 2]) - (fond[0] - fond[2])
alpha = np.clip(chroma / 90.0, 0, 1)
alpha = np.clip((alpha - 0.08) / 0.92, 0, 1)                    # le grain du JPEG
al = np.maximum(alpha, 1e-3)[..., None]
coul = np.clip((a - (1 - al) * fond) / al, 0, 255)               # couleur dé-mélangée du fond
# Aux bords, le JPEG sonne : la couleur dé-mélangée y noircit et fait un liseré sombre sur l'encre. On reprend la
# couleur par convolution normalisée, pondérée par l'alpha au carré : seuls les cœurs de trait la donnent.
from scipy.ndimage import gaussian_filter  # noqa: E402
w = alpha ** 2


def flou(x):
    return gaussian_filter(x, 3)


den = flou(w) + 1e-6
coul = np.dstack([flou(coul[..., i] * w) / den for i in range(3)])
coul = np.clip(coul, 0, 255)
# Le relief doré de l'original (bords plus sombres) dessine un contour sur l'encre : l'or est rendu UNI, à la teinte
# moyenne mesurée de son logo (≈ 200, 155, 98). La forme, elle, vient entière de l'alpha.
OR_LOGO = np.array([200, 155, 98], np.float32)
coul = np.broadcast_to(OR_LOGO, coul.shape)
rgba = np.dstack([coul, alpha * 255]).astype(np.uint8)
img = Image.fromarray(rgba, "RGBA")


def coupe(x0, y0, x1, y1, marge=6):
    return img.crop((x0 - marge, y0 - marge, x1 + marge + 1, y1 + marge + 1))


from scipy.ndimage import label  # noqa: E402


def sans_debris(im, aire_min=400):
    """Retire ce qu'une coupe attrape d'une autre ligne (l'accent du « É » d'INTÉRIEUR monte dans la bande du nom et
    faisait un petit trait doré sous le « e ») et le grain du JPEG : toute tache de moins de `aire_min` pixels."""
    px = np.array(im)
    lab, _ = label(px[..., 3] > 6, structure=np.ones((3, 3)))
    aire = np.bincount(lab.ravel())
    petit = aire < aire_min
    petit[0] = False
    px[petit[lab], 3] = 0
    return Image.fromarray(px, "RGBA")


def ecrire(im, nom, largeur=None):
    if largeur and im.width != largeur:
        im = im.resize((largeur, round(im.height * largeur / im.width)), Image.LANCZOS)
    p = OUT / nom
    im.save(p, "WEBP", quality=86, method=6) if nom.endswith(".webp") else im.save(p)
    print(f"{nom:24s} {im.width}×{im.height}  {p.stat().st_size // 1024} Ko")


# bandes mesurées sur l'original : flamme 200-367, Maryse 382-536, devise 537-572, filet 599-638, ligne 648-679
ecrire(coupe(371, 200, 1138, 679), "logo-complet.webp")
ecrire(sans_debris(img.crop((514, 194, 995, 536))), "logo-barre.webp")
emb = coupe(711, 200, 823, 367, marge=2)
ecrire(emb, "embleme.webp")

ENCRE = (32, 25, 19, 255)
for taille, nom in ((192, "favicon-192.png"), (512, "favicon-512.png"), (180, "apple-touch-icon.png")):
    carre = Image.new("RGBA", (taille, taille), ENCRE)
    h = round(taille * 0.66)
    f = emb.resize((round(emb.width * h / emb.height), h), Image.LANCZOS)
    # sur l'encre, l'or du papier paraît terne : on l'éclaircit un peu (même teinte)
    px = np.asarray(f).astype(np.float32)
    px[..., :3] = np.clip(px[..., :3] * 1.12, 0, 255)
    f = Image.fromarray(px.astype(np.uint8), "RGBA")
    carre.alpha_composite(f, ((taille - f.width) // 2, (taille - f.height) // 2))
    if nom.startswith("apple"):
        carre = carre.convert("RGB")
    ecrire(carre, nom)

# la ligne pour la barre du haut : la flamme à gauche du nom, à la hauteur des capitales
nom = sans_debris(img.crop((516, 378, 993, 536)))   # s'arrête AVANT la devise (qui commence à 537)
fl = emb.resize((round(emb.width * nom.height * 1.05 / emb.height), round(nom.height * 1.05)), Image.LANCZOS)
ecart = round(nom.height * 0.22)
ligne = Image.new("RGBA", (fl.width + ecart + nom.width, max(fl.height, nom.height)), (0, 0, 0, 0))
ligne.alpha_composite(fl, (0, 0))
ligne.alpha_composite(nom, (fl.width + ecart, ligne.height - nom.height))
ecrire(ligne, "logo-ligne.webp")
