# -*- coding: utf-8 -*-
"""Relever le contour d'une semelle vue de dessous : python empreintes.py nom photo [seuil] [cadre x0,y0,x1,y1 en fractions]
Le contour est ramené à la longueur 1, talon à -.5, pointe à +.5, extérieur du pied droit vers +z ; rangé dans _outils/trace/empreintes.json"""
import json, sys
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy.interpolate import splev, splprep
C = Path(__file__).resolve().parents[1]; F = C / "_outils/trace/empreintes.json"; nom, ph = sys.argv[1:3]; seuil = float(sys.argv[3]) if len(sys.argv) > 3 else 12
im = Image.open(ph).convert("RGBA"); im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB"); I = np.array(im)[..., ::-1].copy()
if len(sys.argv) > 4: h, w = I.shape[:2]; a = [float(v) for v in sys.argv[4].split(",")]; I = I[int(a[1] * h):int(a[3] * h), int(a[0] * w):int(a[2] * w)].copy()
k = 1200 / max(I.shape[:2]); I = cv2.resize(I, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); f = np.median(np.concatenate([I[:5].reshape(-1, 3), I[-5:].reshape(-1, 3), I[:, :5].reshape(-1, 3), I[:, -5:].reshape(-1, 3)]), 0); lab = lambda x: cv2.cvtColor(np.float32(x) / 255, cv2.COLOR_BGR2Lab); M = (np.linalg.norm(lab(I) - lab([[f]]), axis=2) > seuil).astype(np.uint8); M = cv2.morphologyEx(cv2.morphologyEx(M, cv2.MORPH_CLOSE, np.ones((15, 15))), cv2.MORPH_OPEN, np.ones((9, 9)))
c = max(cv2.findContours(M, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0].astype(float); vis = I.copy(); cv2.polylines(vis, [c.astype(np.int32)], True, (0, 0, 255), 3)
m = c.mean(0); u, s, v = np.linalg.svd(c - m, full_matrices=False); q = (c - m) @ v.T; q[:, 0] -= (q[:, 0].min() + q[:, 0].max()) / 2; L = np.ptp(q[:, 0]); q /= L
larg = lambda a, b: np.ptp(q[(q[:, 0] > a) & (q[:, 0] < b), 1])
if larg(.1, .3) < larg(-.3, -.1): q[:, 0] *= -1      # l'avant-pied est plus large que le talon
q[:, 1] -= (lambda t: (t.max() + t.min()) / 2)(q[abs(q[:, 0] + .3) < .05, 1])
# l'intérieur se creuse à la voûte : c'est le côté où le contour rentre le plus vers x = -.1
bord = lambda s_: max(s_ * q[(abs(q[:, 0] + .08) < .02) & (s_ * q[:, 1] > 0), 1]) - (max(s_ * q[(abs(q[:, 0] + .32) < .03) & (s_ * q[:, 1] > 0), 1]) + max(s_ * q[(abs(q[:, 0] - .2) < .03) & (s_ * q[:, 1] > 0), 1])) / 2
if bord(1) < bord(-1): q[:, 1] *= -1
t, _ = splprep(np.vstack([q[::4], q[:1]]).T, s=2e-4, per=1); E = np.array(splev(np.linspace(0, 1, 160, endpoint=False), t)).T; E[:, 0] = (E[:, 0] - E[:, 0].min()) / np.ptp(E[:, 0]) - .5
d = json.loads(F.read_text()) if F.exists() else {}; d[nom] = np.round(E, 4).tolist(); F.write_text(json.dumps(d)); print(nom, "largeur avant", round(larg(.1, .3), 3), "talon", round(larg(-.4, -.25), 3), "voûte ext/int", round(bord(1), 3), round(bord(-1), 3)); cv2.imwrite(sys.argv[5] if len(sys.argv) > 5 else str(C / f"_sources/_empreinte-{nom}.jpg"), cv2.resize(vis, None, fx=.4, fy=.4))
