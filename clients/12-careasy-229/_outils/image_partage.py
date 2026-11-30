# -*- coding: utf-8 -*-
"""Fabrique l'image de partage (site/assets/images/og.jpg, 1200 x 630) : celle que WhatsApp, Facebook et les moteurs
montrent quand on partage le lien. Ré-exécutable.

    python _outils/image_partage.py [voiture/vue]      (par défaut changan-x5-plus/avant-34-droit)

⚠️ Elle part de la vue DÉTOURÉE (assets/images/flotte/), elle-même faite depuis les photos aux plaques floutées :
l'image de la vague A, faite à la main depuis l'original, montrait la plaque (« CM4… », vu le 30/11)."""
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image, ImageDraw, ImageFilter, ImageFont  # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VUE = next((a for a in sys.argv[1:] if not a.startswith("--")), "changan-x5-plus/avant-34-droit")
W, H = 1200, 630
ENCRE = (12, 30, 51)


def degrade():
    """Brume CarEasy en haut (#f2f7fb), bleu glacier très pâle en bas (#d6e8f6)."""
    haut, bas = (242, 247, 251), (214, 232, 246)
    im = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(im)
    for y in range(H):
        k = y / (H - 1)
        d.line([(0, y), (W, y)], fill=tuple(round(h + (b - h) * k) for h, b in zip(haut, bas)))
    return im


def police(taille):
    for f in ("C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf"):
        if os.path.exists(f):
            return ImageFont.truetype(f, taille)
    return ImageFont.load_default()


def main():
    fond = degrade()
    slug, vue = VUE.split("/")
    voiture = Image.open(os.path.join(ICI, "assets", "images", "flotte", slug, vue + ".webp")).convert("RGBA")
    voiture.thumbnail((660, 360), Image.LANCZOS)
    cx, bas = 640, 515
    x, y = cx - voiture.width // 2, bas - voiture.height
    # ombre portée : une ellipse floue sous les roues
    ombre = Image.new("L", (W, H), 0)
    ImageDraw.Draw(ombre).ellipse((cx - voiture.width * .40, bas - 48, cx + voiture.width * .40, bas + 4), fill=120)
    ombre = ombre.filter(ImageFilter.GaussianBlur(16))
    fond.paste(Image.new("RGB", (W, H), (60, 80, 105)), (0, 0), ombre)
    fond.paste(voiture, (x, y), voiture)
    logo = Image.open(os.path.join(ICI, "site", "assets", "images", "logo.png")).convert("RGBA")
    logo.thumbnail((180, 150), Image.LANCZOS)
    fond.paste(logo, (90, 36), logo)
    ImageDraw.Draw(fond).text((50, 560), "Location de véhicules avec ou sans chauffeur au Bénin", font=police(34), fill=ENCRE)
    sortie = os.path.join(ICI, "site", "assets", "images", "og.jpg")
    fond.save(sortie, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"{sortie} ← {VUE} ({voiture.width}x{voiture.height})")


main()
