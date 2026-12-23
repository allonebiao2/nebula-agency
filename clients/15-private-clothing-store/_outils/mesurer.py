# -*- coding: utf-8 -*-
"""Lit les formes publiées : boîte de chaque paire, et le point du laçage par où elle pend. python _outils/mesurer.py"""
import gzip, json, struct, sys, importlib
from pathlib import Path
import numpy as np
C = Path(__file__).resolve().parent.parent; sys.path[:0] = [str(C / "_outils/modeles"), str(C / "_outils")]
def lire(f):
    b = f.read_bytes(); lt = struct.unpack("<I", b[:4])[0]; t = json.loads(b[4:4 + lt]); d = np.frombuffer(gzip.decompress(b[4 + lt:]), np.uint8); n = t["n"]
    P = np.stack([np.cumsum(d[c * n:(c + 1) * n].astype(np.int64) + (d[(3 + c) * n:(4 + c) * n].astype(np.int64) << 8)) & 65535 for c in range(3)], 1); return np.array(t["min"]) + P / 65535 * t["ech"], t
def attache(P, x):
    m = (np.abs(P[:, 2]) < .02) & (np.abs(P[:, 0] - x) < .012); return float(P[m, 1].max()) if m.any() else None
def pendue(P, a, eq=-.40):
    """de combien la paire dépasse au-dessus et au-dessous de son attache quand elle pend, penchée de eq"""
    x, y = P[:, 0] - a[0], P[:, 1] - a[1]; v = x * np.sin(eq) + y * np.cos(eq); u = x * np.cos(eq) - y * np.sin(eq); return float(v.max()), float(-v.min()), float(u.min()), float(u.max())
def mesures(i):
    P, t = lire(C / f"site/assets/3d/{i}/forme.bin"); o = np.array(importlib.import_module(i).M["oeillets"], float); x = (o[0][0] - 800) / 1600; h = [attache(P, x + k * .006) or 0 for k in (-1, 0, 1)]
    a = (round(x, 3), round(max(h), 3)); return dict(att=a, haut=round(float(P[:, 1].max()), 3), pend=[round(v, 3) for v in pendue(P, a)], n=t["n"])
if __name__ == "__main__":
    for f in sorted((C / "site/assets/3d").glob("*/forme.bin")):
        if f.parent.name != "paire": print(f.parent.name, mesures(f.parent.name))
