# -*- coding: utf-8 -*-
"""Détoure UNE photo de voiture de CarEasy 229 (isnet-general-use, un processus par photo :
onnxruntime ne rend pas sa mémoire sur un PC de 8 Go ; birefnet le fait geler, jamais).

    python _outils/detourer.py <voiture>/<vue>          ex. toyota-yaris/avant-34

Lit   _sources/flotte/<voiture>/<vue>.jpg
Écrit _sources/_travail/masques/<voiture>--<vue>.png      le masque brut (on ne relance pas le modèle)
      assets/images/flotte/<voiture>/<vue>.webp            la voiture détourée, pleine définition, alpha exact
      _sources/_travail/controle/<voiture>--<vue>.jpg      la même posée sur MAGENTA, à regarder avant de la poser

Le masque est durci : on garde la plus grande forme (la voiture) et les morceaux proches d'elle (rétroviseurs),
on bouche les trous (vitres teintées que le modèle croit transparentes), on rogne d'un pixel le liseré du décor."""
import os
import sys

os.environ.setdefault("OMP_NUM_THREADS", "2")
sys.stdout.reconfigure(encoding="utf-8")
import cv2                                              # noqa: E402
import numpy as np                                      # noqa: E402
import psutil                                           # noqa: E402
from PIL import Image, ImageOps                         # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cle = sys.argv[1]
voiture, vue = cle.split("/")
src = os.path.join(ICI, "_sources", "flotte", voiture, vue + ".jpg")
f_masque = os.path.join(ICI, "_sources", "_travail", "masques", f"{voiture}--{vue}.png")
f_sortie = os.path.join(ICI, "assets", "images", "flotte", voiture, vue + ".webp")
f_controle = os.path.join(ICI, "_sources", "_travail", "controle", f"{voiture}--{vue}.jpg")
for f in (f_masque, f_sortie, f_controle):
    os.makedirs(os.path.dirname(f), exist_ok=True)

im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
if os.path.exists(f_masque) and "--refaire" not in sys.argv:
    masque = Image.open(f_masque).convert("L")
else:
    libre = psutil.virtual_memory().available // 2**20
    if libre < 700:
        sys.exit(f"mémoire libre {libre} Mo : trop peu pour lancer le modèle")
    import onnxruntime as ort
    from rembg import remove
    from rembg.sessions.dis_general_use import DisSession
    opts = ort.SessionOptions(); opts.enable_cpu_mem_arena = False; opts.enable_mem_pattern = False
    opts.intra_op_num_threads = 2; opts.inter_op_num_threads = 1
    masque = remove(im, session=DisSession("isnet-general-use", opts), only_mask=True).convert("L")
    masque.save(f_masque)

a = np.asarray(masque).astype(np.float32) / 255.0
dur = (a > 0.5).astype(np.uint8)
# les poteaux et antennes de la rue (formes verticales fines) : une ouverture horizontale les efface, la voiture reste
k = max(9, im.width // 90)
dur = cv2.morphologyEx(dur, cv2.MORPH_OPEN, np.ones((1, k), np.uint8))
n, lab, stats, _ = cv2.connectedComponentsWithStats(dur, 8)
if n > 1:
    grand = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    x, y, w, h = stats[grand, :4]
    garde = np.zeros_like(dur)
    for k in range(1, n):
        sx, sy, sw, sh, sa = stats[k]
        proche = sx < x + w + 0.05 * w and sx + sw > x - 0.05 * w and sy < y + h and sy + sh > y - 0.05 * h
        if k == grand or (sa > 0.002 * stats[grand, cv2.CC_STAT_AREA] and proche):
            garde[lab == k] = 1
    dur = garde
# boucher les trous intérieurs (vitres)
contours, _ = cv2.findContours(dur, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
plein = np.zeros_like(dur)
cv2.drawContours(plein, contours, -1, 1, thickness=-1)
# l'alpha garde la douceur du modèle sur le bord, plein à l'intérieur ; liseré rogné d'un pixel
bord = cv2.erode(plein, np.ones((3, 3), np.uint8))
alpha = np.where(bord > 0, np.maximum(a, cv2.erode(plein, np.ones((9, 9), np.uint8)).astype(np.float32)), 0)
alpha = np.where(plein > 0, alpha, 0)
alpha = cv2.GaussianBlur(alpha, (0, 0), 0.6)
alpha8 = (np.clip(alpha, 0, 1) * 255).astype(np.uint8)

ys, xs = np.where(alpha8 > 8)
m = 6
x0, x1 = max(0, xs.min() - m), min(im.width, xs.max() + m)
y0, y1 = max(0, ys.min() - m), min(im.height, ys.max() + m)
rgba = np.dstack([np.asarray(im), alpha8])[y0:y1, x0:x1]
out = Image.fromarray(rgba, "RGBA")
out.save(f_sortie, "WEBP", quality=90, method=6, exact=True)

fond = Image.new("RGB", out.size, (255, 0, 255))
fond.paste(out, mask=out.split()[3])
fond.thumbnail((900, 900))
fond.save(f_controle, quality=85)
print(f"{cle} : {out.width}x{out.height}, mémoire libre {psutil.virtual_memory().available // 2**20} Mo")
