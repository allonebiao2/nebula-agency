# -*- coding: utf-8 -*-
"""PCS. · les matières du vestiaire, dessinées une fois ici (jamais dans le téléphone du client).
Son logo peint au mur, la housse noire à zip rouge, le pochon blanc, le sac, le cordon, les étiquettes."""
import io
from pathlib import Path
import numpy as np
from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont
import logo
C = Path(__file__).resolve().parents[1]; S = C / "site" / "assets"; D = S / "3d"; D.mkdir(parents=True, exist_ok=True)
f = TTFont(S / "fonts" / "anybody.woff2"); f.flavor = None; b = io.BytesIO(); f.save(b); TTF = b.getvalue(); AXES = [a.axisTag for a in f["fvar"].axes]; print({a.axisTag: (a.minValue, a.maxValue) for a in f["fvar"].axes})
rng = np.random.default_rng(7); ROUGE = (238, 34, 34)   # son rouge (#ff3131), un cran sous la lumière du vestiaire


def police(t, wdth, wght=900):
    p = ImageFont.truetype(io.BytesIO(TTF), t); p.set_variation_by_axes([{"wdth": wdth, "wght": wght}.get(a, 0) for a in AXES]); return p


def mot(texte, w, h, wdth, marge=0.0, wght=900):
    """Le texte étiré EXACTEMENT au rectangle demandé (masque gris)."""
    p = police(600, wdth, wght); x0, y0, x1, y1 = p.getbbox(texte); m = Image.new("L", (x1 - x0, y1 - y0)); ImageDraw.Draw(m).text((-x0, -y0), texte, font=p, fill=255)
    return m.resize((w, h), Image.LANCZOS)


def ratio(texte, wdth, wght=900):
    p = police(600, wdth, wght); x0, y0, x1, y1 = p.getbbox(texte); return (x1 - x0) / (y1 - y0)


def bruit(h, w, s, a): return np.array(Image.fromarray((rng.random((max(2, h // s), max(2, w // s))) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) / 255 * a - a / 2


# 1. le mur : son logo entier, « PCS. » et sa phrase dessous, comme sur son image
def enseigne(w, jeu=.105, large=1.0):
    """« PCS. » et la phrase centrée dessous (masque gris) ; large = largeur de la phrase par rapport à PCS."""
    a = logo.masque(w); n = logo.nom(round(w * large)); W = max(a.width, n.width); im = Image.new("L", (W, a.height + round(w * jeu) + n.height)); im.paste(a, ((W - a.width) // 2, 0)); im.paste(n, ((W - n.width) // 2, im.height - n.height)); return im
e = enseigne(2032); m = Image.new("L", (e.width + 16, e.height + 16)); m.paste(e, (8, 8)); m.save(D / "mur.webp", quality=84, method=6); print("mur", m.size)

# 2. la housse : nylon noir, coutures, zip rouge au milieu, le nom en long
W, H = 768, 1408; a = np.zeros((H, W, 3), float) + np.array([24, 24, 26]); y, x = np.mgrid[0:H, 0:W]
a += (((x % 14) < 1) | ((y % 14) < 1))[..., None] * 9 + bruit(H, W, 2, 5)[..., None] + bruit(H, W, 60, 10)[..., None]
im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); zx = W // 2
for bx in (52, W - 52): [d.line([(bx, q), (bx, q + 7)], fill=(96, 96, 100), width=2) for q in range(0, H, 13)]
d.rectangle([zx - 15, 60, zx + 15, H - 70], fill=(150, 10, 12)); d.rectangle([zx - 12, 60, zx + 12, H - 70], fill=ROUGE)
for q in range(64, H - 74, 8): d.rectangle([zx - 5, q, zx + 5, q + 4], fill=(92, 0, 8)); d.rectangle([zx - 4, q, zx + 4, q + 2], fill=(238, 70, 80))
m = logo.masque(236); im.paste((244, 244, 242), (92, 430), m)
im.save(D / "housse.webp", quality=86, method=6)

# 3. le pochon : coton blanc, le nom en noir
W = H = 768; y, x = np.mgrid[0:H, 0:W]; a = np.zeros((H, W, 3), float) + np.array([236, 235, 231]); t = (np.sin(x * 1.57) * np.sin(y * 1.57)) * 5 + bruit(H, W, 2, 12) + bruit(H, W, 40, 8); a += t[..., None]
im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); e = enseigne(268, .148, 1.88); im.paste((18, 18, 19), ((W - e.width) // 2, 392), e); im.save(D / "pochon.webp", quality=84, method=6)

# 4. le sac en papier, noir (mur blanc) et blanc (mur noir)
W, H = 768, 896; y, x = np.mgrid[0:H, 0:W]
for nom, fond, encre in (("sac-noir", (20, 20, 21), (244, 244, 242)), ("sac-blanc", (240, 240, 237), (16, 16, 17))):
    a = np.zeros((H, W, 3), float) + np.array(fond) + (bruit(H, W, 2, 7) + bruit(H, W, 5, 6))[..., None]; im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    e = enseigne(352, .148, 1.88); im.paste(encre, ((W - e.width) // 2, 318), e)
    d.rectangle([0, 30, W, 33], fill=tuple(int(c * .82 + 12) for c in fond)); [im.paste(ROUGE, (q - 13, 74, q + 13, 100), Image.fromarray((np.hypot(*np.mgrid[-13:13, -13:13]) < 12).astype(np.uint8) * 255)) for q in (W // 2 - 150, W // 2 + 150)]
    im.save(D / f"{nom}.webp", quality=84, method=6)

# 5. cordon rouge tressé et lacet orange moucheté : une tuile, avec son relief
def tresse(fichier, c1, c2, mouche=None, n=128):
    y, x = np.mgrid[0:n, 0:n] / n; u = (x + y) * 4 % 1; v = (x - y) * 4 % 1; s = ((x * 4 % 1 > .5) ^ (y * 4 % 1 > .5)); k = np.where(s, np.sin(np.pi * u), np.sin(np.pi * v)); k = .35 + .65 * k
    a = np.array(c2) * (1 - k[..., None]) + np.array(c1) * k[..., None] + rng.normal(0, 7, (n, n, 1))
    if mouche is not None: m = (np.floor((x + y) * 8) % 8 == 0) & (np.floor((x - y) * 8) % 4 == 0); a[m] = mouche
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(D / fichier, quality=86, method=6)
tresse("cordon.webp", (246, 40, 40), (112, 2, 6))
print({q.name: q.stat().st_size // 1024 for q in D.glob("*.webp")})

# 6. les étiquettes qui pendent aux pièces
def etiquette(nom, l1, l2, fond, encre, accent):
    im = Image.new("RGB", (320, 480), fond); d = ImageDraw.Draw(im); d.rectangle([12, 12, 307, 467], outline=accent, width=4); d.ellipse([144, 36, 176, 68], fill=accent)
    m = logo.masque(150); im.paste(encre, (44, 96), m); d.rectangle([44, 200, 276, 204], fill=accent)
    for i, l in enumerate(l1): im.paste(encre, (44, 232 + i * 62), mot(l, min(232, int(46 * ratio(l, 60))), 46, 60))
    p = police(27, 80, 600); [d.text((44, 372 + i * 32), l, font=p, fill=encre) for i, l in enumerate(l2)]; im.save(D / nom, quality=86, method=6)
etiquette("tag-paire.webp", ["HUE", "MAN"], ["Prix sur", "WhatsApp"], (246, 246, 244), (16, 16, 17), ROUGE)
etiquette("tag-bientot.webp", ["BIENTÔT"], ["Demandez", "à la voir"], ROUGE, (250, 250, 248), (250, 250, 248))
