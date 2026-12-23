# -*- coding: utf-8 -*-
"""Mettre une photo de profil au gabarit : talon à x = 0, pointe à x = 1600, le sol à y = 830 (les cotes de _outils/chaussure.py).
    python gabarit.py <modele> <photo> [--miroir] [--nom profil]       écrit _sources/<modele>/<nom>.png (2× : 3200 px)
    python gabarit.py --voir <modele> x0,y0,x1,y1 sortie.jpg [--nom profil] [--large 1500]   une zone agrandie, avec le quadrillage des cotes"""
import sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
C = Path(__file__).resolve().parents[1]; A = sys.argv[1:]; HAUT = 300      # la feuille va de y = -300 à y = 900
def opt(n, d=None):
    if n in A: i = A.index(n); v = A[i + 1]; del A[i:i + 2]; return v
    return d
cadre = opt("--cadre"); nom = opt("--nom", "profil"); large = int(opt("--large", 1500)); angle = float(opt("--tourne", 0)); seuil = float(opt("--seuil", 14)); pas_ = int(opt("--pas", 0)); miroir = "--miroir" in A and (A.remove("--miroir") or True); voir = "--voir" in A and (A.remove("--voir") or True)
def feuille(m, n="profil"): return cv2.imread(str(C / "_sources" / m / f"{n}.png"))
if voir:
    m, z, s = A; x0, y0, x1, y1 = map(int, z.split(",")); I = feuille(m, nom); Z = I[2 * (y0 + HAUT):2 * (y1 + HAUT), 2 * x0:2 * x1]; k = large / (x1 - x0); Z = cv2.resize(Z, (large, int((y1 - y0) * k)), interpolation=cv2.INTER_CUBIC if k > 2 else cv2.INTER_AREA)
    im = Image.fromarray(Z[..., ::-1]); d = ImageDraw.Draw(im, "RGBA"); p = pas_ or (100 if x1 - x0 > 900 else 50 if x1 - x0 > 420 else 20); f = ImageFont.truetype("arial.ttf", 15)
    for x in range(-(-x0 // p) * p, x1, p): X = (x - x0) * k; d.line((X, 0, X, im.height), fill=(255, 0, 255, 90)); d.text((X + 2, 1), str(x), fill=(200, 0, 200, 255), font=f)
    for y in range(-(-y0 // p) * p, y1, p): Y = (y - y0) * k; d.line((0, Y, im.width, Y), fill=(0, 140, 255, 90)); d.text((2, Y + 1), str(y), fill=(0, 90, 220, 255), font=f)
    im.save(s, quality=90); sys.exit()
m, ph = A; ph = Path(ph); im = Image.open(ph).convert("RGBA"); im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB"); I = np.array(im)[..., ::-1].copy()
if miroir: I = I[:, ::-1].copy()
if angle: h, w = I.shape[:2]; I = cv2.warpAffine(I, cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1), (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
bord = np.concatenate([I[:6].reshape(-1, 3), I[:, :6].reshape(-1, 3), I[:, -6:].reshape(-1, 3)]); f = np.median(bord, 0); e = cv2.cvtColor(np.float32(I) / 255, cv2.COLOR_BGR2Lab) - cv2.cvtColor(np.float32([[f]]) / 255, cv2.COLOR_BGR2Lab); M = (np.linalg.norm(e, axis=2) > seuil).astype(np.uint8)
n, L, S, _ = cv2.connectedComponentsWithStats(cv2.morphologyEx(M, cv2.MORPH_CLOSE, np.ones((9, 9)))); k = 1 + S[1:, 4].argmax(); x, y, w, h = S[k, :4]; bas = y + h
c = cadre
if c: x, w, bas = (lambda a: (a[0], a[1] - a[0], a[2]))(list(map(float, c.split(","))))
s = 3200 / w; Mt = np.float32([[s, 0, -x * s], [0, s, 2 * (830 + HAUT) - bas * s]]); R = cv2.warpAffine(I, Mt, (3200, 2400), flags=cv2.INTER_CUBIC, borderValue=[float(v) for v in f]); cv2.imwrite(str(C / "_sources" / m / f"{nom}.png"), R); print(m, "cadre", x, x + w, bas, "échelle", round(s, 2), "haut", round(830 - h * s / 2))
