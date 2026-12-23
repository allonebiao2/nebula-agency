# -*- coding: utf-8 -*-
"""Relever un dessin imprimé (graffiti, logo) sur un profil au gabarit : ses contours, simplifiés, en px du gabarit → _outils/trace/<sortie>.json
    python tracer.py <modele> <sortie> "expression sur h, s, v (0-255) et x, y" [x0,y0,x1,y1] [--nom profil] [--min 40]"""
import json, sys
from pathlib import Path
import cv2, numpy as np
C = Path(__file__).resolve().parents[1]; A = sys.argv[1:]
def opt(n, d):
    if n in A: i = A.index(n); v = A[i + 1]; del A[i:i + 2]; return v
    return d
nom, mini = opt("--nom", "profil"), float(opt("--min", 40)); m, sortie, ex = A[:3]; z = list(map(int, A[3].split(","))) if len(A) > 3 else [0, -300, 1600, 900]
I = cv2.imread(str(C / "_sources" / m / f"{nom}.png"))[2 * (z[1] + 300):2 * (z[3] + 300), 2 * z[0]:2 * z[2]]; I = cv2.GaussianBlur(I, (0, 0), 1.2); h, s, v = [a.astype(int) for a in cv2.split(cv2.cvtColor(I, cv2.COLOR_BGR2HSV))]; b, g, r = [a.astype(int) for a in cv2.split(I)]; y, x = np.mgrid[z[1]:z[3]:.5, z[0]:z[2]:.5]; M = cv2.GaussianBlur(np.uint8(eval(ex)) * 255, (0, 0), 1.6); M = np.uint8(M > 127) * 255
cs, hi = cv2.findContours(M, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE); r = []
for c in cs:
    if cv2.contourArea(c) < mini * 4: continue
    p = cv2.approxPolyDP(c, 1.1, True)[:, 0] / 2. + z[:2]; r.append(np.round(p, 1).tolist())
f = C / "_outils/trace" / f"{sortie}.json"; f.write_text(json.dumps(r, separators=(",", ":"))); T = np.full(((z[3] - z[1]) * 2, (z[2] - z[0]) * 2), 255, np.uint8); cv2.fillPoly(T, [np.int32((np.array(p) - z[:2]) * 2 * 8) for p in r], 0, cv2.LINE_AA, 3); cv2.imwrite(str(C / "_sources" / f"_trace-{sortie}.png"), T); print(sortie, len(r), "contours", sum(map(len, r)), "points", f.stat().st_size // 1024, "Ko")
