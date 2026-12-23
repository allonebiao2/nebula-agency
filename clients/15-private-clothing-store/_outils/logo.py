# -*- coding: utf-8 -*-
"""Le logo d'Eliézer, « PCS. », net à toute taille. Ses images font 500 px : chaque lettre est redessinée en droites et en courbes,
puis chaque point est réglé jusqu'à ce que le dessin, réduit à 500 px, retombe sur SON image.
Sa phrase « PRIVATE CLOTHING STORE » (15 px de haut chez lui) est posée en tracé dans la lettre la plus proche, à SA proportion ;
s'il retrouve son fichier d'origine, il remplace _outils/trace/nom.json.
    python logo.py      écrit _outils/trace/*.json et site/assets/images/*.svg ; les autres outils appellent masque(largeur) et nom(largeur)"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding="utf-8")
C = Path(__file__).resolve().parents[1]; L = C / "_sources/logo"; J_ = C / "_outils/trace"; J_.mkdir(exist_ok=True)   # ses images restent hors du dépôt, le tracé y est
# le dessin de départ : dans une lettre, deux nombres égaux sur le même axe restent égaux (bords droits, courbes qui arrivent à plat)
D = {"P": ["M0 10 L230 10 C330 10 397 90 397 260 C397 430 330 507 230 507 L160 507 L160 826 L0 826 Z", "M160 159 L190 159 C225 159 237 195 237 257 C237 320 225 355 190 355 L160 355 Z"],
     "C": ["M845 331 L685 331 L685 195 C685 165 672 149 645 149 C618 149 607 165 607 195 L607 640 C607 670 620 687 645 687 C672 687 685 670 685 640 L685 477 L848 477 L848 600 C848 750 780 835 645 835 C510 835 444 740 444 610 L444 225 C444 90 510 0 645 0 C780 0 845 80 845 215 Z"],
     "S": ["M1281 241 L1118 241 L1118 195 C1118 165 1105 149 1078 149 C1055 149 1042 165 1042 190 C1042 235 1080 265 1130 313 S1180 360 1243 432 S1287 530 1287 600 C1287 750 1220 835 1087 835 C950 835 888 750 888 610 L888 524 L1047 524 L1047 640 C1047 668 1060 686 1087 686 C1113 686 1126 665 1126 640 C1126 590 1115 560 1065 510 S990 440 955 400 S888 290 888 205 C888 80 945 0 1080 0 C1220 0 1281 80 1281 215 Z"],
     ".": ["M1335 693 L1499 693 L1499 830 L1335 830 Z"]}
E, OX, OY = 7.603, 151.6, 189.2


def lire(t):
    """le dessin devient (opérations, valeurs de départ) ; un S prolonge la courbe d'avant sans cassure"""
    V, cle, ops = [], {}, []
    def v(x, axe):
        k = (axe, x)
        if k not in cle: cle[k] = len(V); V.append(float(x))
        return cle[k]
    for c in t:
        for m in __import__("re").findall(r"([MLCSZ])([^MLCSZ]*)", c):
            n = m[1].split(); ops.append((m[0], [v(x, i % 2) for i, x in enumerate(n)] + ([len(V)] if m[0] == "S" else [])))
            if m[0] == "S": V.append(1.)
    return ops, np.array(V)


def tracer(ops, V):
    """les contours en points, et le chemin SVG (coordonnées de l'image de 500 px)"""
    S, d, F, av = [], "", None, None; q = lambda i, k: np.array([V[i[k]] / E + OX, V[i[k + 1]] / E + OY])
    w = np.linspace(0, 1, 28)[1:, None]
    for o, i in ops:
        if o == "Z": S.append(np.array(F)); d += "Z"; continue
        if o in "ML": p = q(i, 0); F = [p] if o == "M" else F + [p]; d += f"{o}{p[0]:.2f} {p[1]:.2f}"; av = None; continue
        if o == "C": a, b, p = q(i, 0), q(i, 2), q(i, 4)
        else: b, p = q(i, 0), q(i, 2); a = F[-1] + (F[-1] - av) * V[i[4]]
        z = F[-1]; F = F + list((1 - w) ** 3 * z + 3 * w * (1 - w) ** 2 * a + 3 * w * w * (1 - w) * b + w ** 3 * p); av = b; d += "C" + " ".join(f"{x:.2f} {y:.2f}" for x, y in (a, b, p))
    return S, d


def peindre(S, boite, k):
    x0, y0, x1, y1 = boite; im = Image.new("L", ((x1 - x0) * k, (y1 - y0) * k), 0); g = ImageDraw.Draw(im)
    for n, f in enumerate(S): g.polygon([((x - x0) * k - .5, (y - y0) * k - .5) for x, y in f], fill=0 if n else 255)
    return np.asarray(im, np.float32).reshape(y1 - y0, k, x1 - x0, k).mean((1, 3)) / 255


def nom(largeur, sur=4): return masque(largeur, sur, "nom")


def masque(largeur, sur=4, quoi="pcs"):
    """le logo en gris (lettres blanches), à la largeur demandée"""
    J = json.loads((J_ / f"{quoi}.json").read_text()); x0, y0, w, h = J["boite"]; k = largeur * sur / w; im = Image.new("L", (round(w * k), round(h * k)), 0); d = ImageDraw.Draw(im)
    for F, plein in J["points"]: d.polygon([((x - x0) * k, (y - y0) * k) for x, y in F], fill=255 if plein else 0)
    return im.resize((largeur, round(largeur * h / w)), Image.LANCZOS)


if __name__ == "__main__":
    g = 1 - np.asarray(Image.open(L / "pcs-noir.jpg").convert("L"), np.float32) / 255; B = {"P": (149, 186, 207, 302), "C": (207, 186, 266, 302), "S": (266, 186, 324, 302), ".": (324, 270, 353, 302)}; tous, chemin, lettres = [], "", {}
    for l, t in D.items():
        ops, V = lire(t); b = B[l]; vu = g[b[1]:b[3], b[0]:b[2]]; f = lambda V: peindre(tracer(ops, V)[0], b, 8); e0 = np.abs(f(V) - vu).mean(); lam = .02
        for _ in range(14):
            r = f(V) - vu; pas = np.where(np.abs(V) == 1., .15, 2.4); pas = np.array([.15 if any(o == "S" and i[4] == j for o, i in ops) else 2.4 for j in range(len(V))]); J = np.stack([(f(V + np.eye(len(V))[j] * p) - f(V - np.eye(len(V))[j] * p)).ravel() for j, p in enumerate(pas)], 1) / 2; H = J.T @ J
            s = np.linalg.solve(H + lam * np.diag(np.diag(H)) + 1e-3 * np.eye(len(V)), J.T @ r.ravel()); N = V - np.clip(s, -3, 3) * pas
            if (((f(N) - vu) ** 2).sum()) < (r ** 2).sum(): V, lam = N, lam * .4
            else: lam *= 6
        S, d = tracer(ops, V); tous += [(s_, n == 0) for n, s_ in enumerate(S)]; chemin += d; lettres[l] = d; print(l, len(V), "réglages · écart moyen", round(float(e0) * 255, 2), "→", round(float(np.abs(f(V) - vu).mean()) * 255, 2), "sur 255")
    T = np.vstack([s for s, _ in tous]); x0, y0 = T.min(0); w, h = T.max(0) - [x0, y0]
    (J_ / "pcs.json").write_text(json.dumps({"boite": [round(float(v), 3) for v in (x0, y0, w, h)], "points": [[np.round(s, 3).tolist(), p] for s, p in tous], "chemin": chemin, "lettres": lettres}))
    (C / "site/assets/images/pcs.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.2f} {y0:.2f} {w:.2f} {h:.2f}" fill-rule="evenodd"><path d="{chemin}"/></svg>', encoding="utf-8"); print("boîte", round(w, 1), round(h, 1), "chemin", len(chemin), "octets")
    # sa phrase
    from fontTools.pens.recordingPen import DecomposingRecordingPen
    from fontTools.ttLib import TTFont
    f = TTFont("C:/Windows/Fonts/PER_____.TTF"); gs, cm, T = f.getGlyphSet(), f.getBestCmap(), "PRIVATE CLOTHING STORE"; k = f["head"].unitsPerEm; H = 0; pts, d, x = [], "", 0; ecart = 0
    def poser(ecart):
        pts, d, x = [], "", 0
        for c in T:
            p = DecomposingRecordingPen(gs); gs[cm[ord(c)]].draw(p); F = None; q = lambda a: (x + a[0], -a[1]); n = lambda *P: " ".join(f"{u:.0f} {v:.0f}" for u, v in P)
            for o, a in p.value:
                if o == "moveTo": F = [q(a[0])]; d += "M" + n(F[0])
                elif o == "lineTo": F.append(q(a[0])); d += "L" + n(F[-1])
                elif o == "qCurveTo":
                    for i in range(len(a) - 1):
                        z, m = F[-1], q(a[i]); e = q(a[-1]) if i == len(a) - 2 else tuple((u + v) / 2 for u, v in zip(m, q(a[i + 1]))); F += [tuple((1 - w) ** 2 * z[j] + 2 * w * (1 - w) * m[j] + w * w * e[j] for j in (0, 1)) for w in np.linspace(0, 1, 9)[1:]]; d += "Q" + n(m, e)
                elif o in ("closePath", "endPath"): pts.append(F); d += "Z"
            x += f["hmtx"][cm[ord(c)]][0] + ecart
        A = np.vstack([np.array(p) for p in pts]); return pts, d, [*A.min(0), *(A.max(0) - A.min(0))]
    b = poser(0)[2]; pts, d, b = poser((18.47 * b[3] - b[2]) / (len(T) - 1)); aire = lambda c: sum(u[0] * v[1] - v[0] * u[1] for u, v in zip(c, c[1:] + c[:1])); s = np.sign(aire(max(pts, key=lambda c: abs(aire(c)))))
    (J_ / "nom.json").write_text(json.dumps({"boite": [round(float(v), 1) for v in b], "points": sorted([[np.round(np.array(p), 1).tolist(), bool(np.sign(aire(p)) == s)] for p in pts], key=lambda q: -abs(aire([tuple(z) for z in q[0]]))), "chemin": d}))
    (C / "site/assets/images/nom.svg").write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{b[0]:.0f} {b[1]:.0f} {b[2]:.0f} {b[3]:.0f}"><path d="{d}"/></svg>', encoding="utf-8"); print("phrase", len(d), "octets, proportion", round(b[2] / b[3], 2))
