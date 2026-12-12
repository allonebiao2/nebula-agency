# -*- coding: utf-8 -*-
"""Les matières du catalogue MARYSE, CUITES en images une fois pour toutes (jamais dessinées par la page au chargement).

Aucune image générée par IA : du bruit, des veines, des couleurs, calculés ici.
    python _outils/matieres.py      → site/assets/images/marbre.webp (2048, se répète sans couture)
                                    → site/assets/images/marbre-doux.webp (1024, fond des sections, très pâle)
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "site", "assets", "images")
rng = np.random.default_rng(1966)


def bruit(n, cellules):
    """Bruit de valeurs qui se répète sans couture (grille périodique, interpolation douce)."""
    g = rng.random((cellules, cellules))
    t = np.linspace(0, cellules, n, endpoint=False)
    i = t.astype(int)
    f = t - i
    f = f * f * (3 - 2 * f)
    i1 = (i + 1) % cellules
    a = g[np.ix_(i, i)]; b = g[np.ix_(i, i1)]; c = g[np.ix_(i1, i)]; d = g[np.ix_(i1, i1)]
    fx = f[None, :]; fy = f[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(n, base, octaves):
    s = np.zeros((n, n)); amp = 1.0; tot = 0.0
    for o in range(octaves):
        s += amp * bruit(n, base * 2 ** o); tot += amp; amp *= 0.5
    return s / tot


def flou(a, sigma):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(sigma))).astype(float) / 255


def veine(x, y, n, kx, ky, ampl, phase, epais):
    """Une famille de veines qui coulent en diagonale : sinusoïde périodique, déviée doucement (grandes ondes) puis
    rendue irrégulière (petites ondes), d'épaisseur variable."""
    lent = fbm(n, 2, 3) - 0.5
    vif = fbm(n, 16, 3) - 0.5
    d = np.abs(np.sin(np.pi * (kx * x + ky * y) + 2 * np.pi * (lent * ampl + vif * 0.05) + phase))
    e = epais * (0.35 + 1.3 * fbm(n, 3, 3) ** 2)
    return np.clip(1 - d / e, 0, 1) ** 1.4


def marbre(n=2048):
    y, x = np.mgrid[0:n, 0:n] / n
    principale = veine(x, y, n, 2, 2, 1.1, 0.0, 0.05)    # les grandes veines du calacatta
    seconde = veine(x, y, n, 3, -1, 0.9, 1.7, 0.035)     # celles qui croisent
    fils = veine(x, y, n, 5, 3, 1.4, 0.6, 0.018)         # les filaments
    halo = flou(principale, n / 90) * 0.55 + flou(seconde, n / 120) * 0.35   # le gris laiteux autour des veines
    nuage = (fbm(n, 4, 6) - 0.5) * 0.05
    dore = np.clip((fbm(n, 2, 3) - 0.42) * 4, 0, 1)      # l'or ne court que sur une partie des grandes veines
    fond = np.array([245, 244, 241], float) / 255        # blanc de marbre, jamais un blanc pur
    c_gris = np.array([146, 143, 138], float) / 255
    c_or = np.array([181, 138, 58], float) / 255
    img = np.ones((n, n, 3)) * fond + nuage[..., None]
    img = img * (1 - halo[..., None] * 0.22) + c_gris * halo[..., None] * 0.22
    for m, k in ((seconde, 0.55), (fils, 0.3)):
        img = img * (1 - m[..., None] * k) + c_gris * m[..., None] * k
    g = principale * (1 - dore) * 0.7
    o = principale * dore * 0.95
    img = img * (1 - g[..., None]) + c_gris * g[..., None]
    img = img * (1 - o[..., None]) + c_or * o[..., None]
    return np.clip(img * 255, 0, 255).astype(np.uint8)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True)
    m = marbre(2048)
    im = Image.fromarray(m)
    im.save(os.path.join(OUT, "marbre.webp"), quality=88, method=6)
    # le fond des sections : le même marbre, adouci et pâli (il ne doit jamais gêner la lecture)
    doux = im.resize((1024, 1024), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
    a = np.asarray(doux).astype(float)
    a = 245 - (245 - a) * 0.42
    Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).save(os.path.join(OUT, "marbre-doux.webp"), quality=82, method=6)
    for f in ("marbre.webp", "marbre-doux.webp"):
        print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "Ko")
