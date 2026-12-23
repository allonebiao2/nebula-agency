# -*- coding: utf-8 -*-
"""Les deux languettes de cuir du talon, dessinées à plat d'après SES photos : trèfle multicolore et « adidas » (HUE, pied droit),
deux barres jaunes et « PHARRELL WILLIAMS » (MAN, pied gauche). Une image couvre t de -.27 à .27 (la largeur) et q de .018 à .150 (la hauteur).
    python etiquettes.py        écrit site/assets/3d/paire/cuir-hue.webp et cuir-man.webp"""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFont, ImageFilter
C = Path(__file__).resolve().parents[1]; S = C / "site/assets/3d/paire"; W, H, K = 2048, 500, 2; PX = W * K / .54
CUIR = (238, 126, 22); X = lambda t: (t + .27) * PX; Y = lambda q: (q - .018) * H * K / .132
JAUNE, ROUGE, BLEU, ROSE, CREME, VIOLET = (250, 190, 24), (196, 24, 62), (30, 140, 205), (247, 150, 96), (250, 214, 170), (178, 52, 92)
police = lambda n, t: ImageFont.truetype(f"C:/Windows/Fonts/{n}", int(t * PX))


def feuille(d, cx, cy, l, h, a, c):
    p = []
    for s in (1, -1):
        for i in range(25): u = i / 24 if s > 0 else 1 - i / 24; x, y = s * l / 2 * math.sin(math.pi * u) ** .85, -h * u; p.append((cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)))
    d.polygon([(X(x), Y(y)) for x, y in p], fill=c)


def base():
    m = Image.new("RGB", (W * K, H * K), CUIR); d = ImageDraw.Draw(m)
    for i in range(-46, 47):      # les points sombres qui cousent le biais au cuir
        t = i * .0052; x, y = X(t), Y(.0296); d.line([(x - .0008 * PX, y - .0010 * PX), (x + .0008 * PX, y + .0010 * PX)], fill=(92, 40, 10), width=int(.0010 * PX))
    return m, d


def hue():
    m, d = base(); c, b = 0., .0730
    feuille(d, c, b, .0165, .0265, 0, ROUGE); feuille(d, c - .0068, b + .0012, .0145, .0225, -.92, ROSE); feuille(d, c + .0068, b + .0012, .0145, .0225, .92, BLEU)
    for i, (l, k) in enumerate(((.0275, JAUNE), (.0250, CREME), (.0190, ROUGE))):
        y = b + .0024 + i * .0036; d.rounded_rectangle([X(c - l), Y(y), X(c + l), Y(y + .0021)], radius=.0008 * PX, fill=k)
    d.rectangle([X(c - .0022), Y(b + .0096), X(c + .0022), Y(b + .0122)], fill=BLEU)
    f = police("arialbd.ttf", .0190); tot = sum(d.textlength(l, font=f) / PX + .0008 for l in "adidas"); x = c - tot / 2
    for l, k in zip("adidas", (BLEU, VIOLET, CREME, JAUNE, CREME, ROUGE)): d.text((X(x), Y(b + .0125)), l, font=f, fill=k); x += d.textlength(l, font=f) / PX + .0008
    return m


def man():
    m, d = base(); c = 0.
    for y in (.0520, .0650): d.rounded_rectangle([X(c - .0300), Y(y), X(c + .0300), Y(y + .0082)], radius=.0016 * PX, fill=JAUNE)
    f = police("arialbd.ttf", .0062); t = "PHARRELL WILLIAMS"; l = d.textlength(t, font=f); d.text((X(c) - l / 2, Y(.0800)), t, font=f, fill=CREME); return m


for nom, m, miroir in (("hue", hue(), 1), ("man", man(), 0)):
    m = m.resize((W, H), Image.LANCZOS)
    if miroir: m = m.transpose(Image.FLIP_LEFT_RIGHT)      # la mesure tourne de l'extérieur vers l'intérieur ; MAN est la même forme en miroir
    m.save(S / f"cuir-{nom}.webp", quality=86, method=6); print(nom, (S / f"cuir-{nom}.webp").stat().st_size // 1024, "Ko")
