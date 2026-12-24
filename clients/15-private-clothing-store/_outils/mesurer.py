# -*- coding: utf-8 -*-
"""Lit les formes publiées et dit comment chaque paire pend au cordon : le haut du laçage (l'attache), l'inclinaison, les deux longueurs de lacet.
    python _outils/mesurer.py        affiche ; catalogue.py s'en sert pour écrire site/assets/js/paires.js"""
import gzip, json, struct, sys, importlib
from pathlib import Path
import numpy as np
C = Path(__file__).resolve().parent.parent; sys.path[:0] = [str(C / "_outils/modeles"), str(C / "_outils")]
def lire(f):
    b = f.read_bytes(); lt = struct.unpack("<I", b[:4])[0]; t = json.loads(b[4:4 + lt]); d = np.frombuffer(gzip.decompress(b[4 + lt:]), np.uint8).astype(np.int64); n = t["n"]
    P = np.stack([np.cumsum(d[c * n:(c + 1) * n] + (d[(3 + c) * n:(4 + c) * n] << 8)) & 65535 for c in range(3)], 1); o = n * (6 + 3 + 4 + 4 + 1); F = []
    for m in t["i"]: z = d[o:o + m] | d[o + m:o + 2 * m] << 8 | d[o + 2 * m:o + 3 * m] << 16; F.append(np.cumsum(np.where(z & 1, -(z + 1) // 2, z // 2)).reshape(-1, 3)); o += 3 * m
    return np.array(t["min"]) + P / 65535 * t["ech"], F[0]
def dessus(P, F, x, z=0.):
    """la hauteur du point le plus haut au-dessus de (x, z)"""
    A, B, D = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]; d = (B[:, 2] - D[:, 2]) * (A[:, 0] - D[:, 0]) + (D[:, 0] - B[:, 0]) * (A[:, 2] - D[:, 2]); d = np.where(np.abs(d) < 1e-12, np.nan, d)
    u = ((B[:, 2] - D[:, 2]) * (x - D[:, 0]) + (D[:, 0] - B[:, 0]) * (z - D[:, 2])) / d; v = ((D[:, 2] - A[:, 2]) * (x - D[:, 0]) + (A[:, 0] - D[:, 0]) * (z - D[:, 2])) / d; w = 1 - u - v; k = (u >= 0) & (v >= 0) & (w >= 0)
    return float((u * A[:, 1] + v * B[:, 1] + w * D[:, 1])[k].max()) if k.any() else 0.
def mesures(i):
    P, F = lire(C / f"site/assets/3d/{i}/forme.bin"); M = importlib.import_module(i).M; o = np.array(M["oeillets"], float); xs = (o[:, 0] - 800) / 1600; x0 = min(xs[0], xs[-1])
    # le lacet le plus haut : on cherche, juste après le premier œillet, le point le plus haut du laçage
    X = np.linspace(x0 - .005, x0 + .07, 16); h = [dessus(P, F, x) for x in X]; k = int(np.argmax(h)); a = np.array([X[k], h[k]])
    T = P[F]; s = np.linalg.norm(np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]), axis=1); c = (T.mean(1) * s[:, None]).sum(0) / s.sum(); eq = -float(np.clip(np.arctan2(c[0] - a[0], a[1] - c[1]) + .16, .20, .42))
    u, v = P[:, 0] - a[0], P[:, 1] - a[1]; y = u * np.sin(eq) + v * np.cos(eq); ht, bs = float(y.max()), float(-y.min()); L1 = max(.215, ht + .085); L2 = L1 + bs + max(ht + .055, .125)
    return dict(att=[round(float(a[0]), 3), round(float(a[1]) - .22, 3)], eq=round(eq, 3), L=[round(L1, 3), round(L2, 3)], haut=round(float(P[:, 1].max()), 3), lacet=M["lacets"]["coul"]), dict(haut=ht, bas=bs, fin=L2 + bs)
if __name__ == "__main__":
    for p in json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"]:
        if p["id"] != "hue-man": a, b = mesures(p["id"]); print(f"{p['id']:14}", a, {k: round(v, 3) for k, v in b.items()})
