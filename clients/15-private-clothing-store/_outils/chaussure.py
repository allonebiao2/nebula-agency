# -*- coding: utf-8 -*-
"""PCS. · LE MODELEUR COMMUN : une chaussure = sa forme (cotes relevées sur un profil au gabarit), ses pièces posées une à une
(épaisseur, arête arrondie, coutures), sa semelle, sa languette, ses œillets, ses lacets.

    python chaussure.py <modele> [--vite] [--glb]      lit _outils/modeles/<modele>.py, écrit site/assets/3d/<modele>/
    puis gauche.py <modele>, fines.py <modele> (étiquettes très fines, bords qui se recouvrent), mesurer.py, vignettes.py <modele>, catalogue.py

Le gabarit : 1 600 px = la longueur, talon à x = 0, pointe à x = 1600, le sol à y = 830 ; z en px aussi, l'extérieur du pied droit vers +z.
Comment c'est fait : on construit une nappe très dense, chaque pièce y ajoute son épaisseur ; puis on allège la nappe (meshoptimizer) et
la finesse perdue reste dans deux images « à plat » : la couleur, et le relief + la matière. Tout est dessiné par ce programme."""
import gzip, importlib.util, json, struct, subprocess, sys, time
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as Pch, RectBivariateSpline, splev, splprep
from scipy.spatial import ConvexHull, cKDTree
from skimage import measure

sys.stdout.reconfigure(encoding="utf-8")
C = Path(__file__).resolve().parents[1]
F32 = np.float32
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
pas = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))
lit = lambda c: np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], F32) / 255
longueur = lambda P: np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
MAT = dict(lisse=0, toile=1, daim=2, cuir=3, gomme=4, gaufre=5, lacet=6, doublure=7, filet=8, metal=9, liege=10, verni=11, chevron=12, nylon=13, argent=14, mousse=15)


def lisse(P, ferme=False, n=20):
    """une courbe douce par les points ; un point suivi de 1 est un coin vif. Les colonnes de trop (z, angle) suivent."""
    P = [list(p) for p in P]; k = max(len(p) for p in P); base = min(len(p) for p in P); coin = np.array([len(p) > base and bool(p[base]) for p in P]); Q = np.array([p[:base] for p in P], float)
    if ferme:
        if coin.any(): i = int(coin.argmax()); Q, coin = np.roll(Q, -i, 0), np.roll(coin, -i); Q, coin = np.vstack([Q, Q[:1]]), np.append(coin, True)
        else: Q = np.vstack([Q[-2:], Q, Q[:3]])
    elif True: coin = coin.copy(); coin[0] = coin[-1] = True
    def catmull(R):
        if len(R) == 2: return np.linspace(R[0], R[1], n + 1)
        R = np.vstack([2 * R[0] - R[1], R, 2 * R[-1] - R[-2]]); s = []
        for a, b, c, d in zip(R[:-3], R[1:-2], R[2:-1], R[3:]):
            e = lambda u, v: max(np.linalg.norm((v - u)[:2]) ** .5, 1e-6); t0, t1 = 0, e(a, b); t2 = t1 + e(b, c); t3 = t2 + e(c, d); t = np.linspace(t1, t2, n, endpoint=False)[:, None]
            A1 = (t1 - t) / t1 * a + t / t1 * b; A2 = (t2 - t) / (t2 - t1) * b + (t - t1) / (t2 - t1) * c; A3 = (t3 - t) / (t3 - t2) * c + (t - t2) / (t3 - t2) * d; B1 = (t2 - t) / t2 * A1 + t / t2 * A2; B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; s.append((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2)
        return np.vstack(s + [R[-2:-1]])
    if ferme and not coin.any(): s = catmull(Q); return s[2 * n:-2 * n]
    i = np.flatnonzero(coin); r = [catmull(Q[a:b + 1]) for a, b in zip(i[:-1], i[1:])]; return np.vstack([q[:-1] for q in r] + [r[-1][-1:]])


def au_px(pts):
    """y (px) en fonction de x (px)"""
    p = np.array(pts, float); f = Pch(p[:, 0], p[:, 1]); return lambda x: f(np.clip(x, p[0, 0], p[-1, 0]))


# ── les empreintes : demi-largeurs (en longueurs de chaussure), extérieur puis intérieur ; relevées sur les semelles
EMPREINTES = {
    "vans": ([(-.443, 76), (-.344, 88), (-.191, 91), (-.069, 106), (.069, 126), (.191, 129), (.298, 117), (.405, 85), (.470, 43)], [(-.451, 66), (-.359, 83), (-.268, 84), (-.145, 77), (-.038, 75), (.084, 90), (.191, 100), (.313, 98), (.420, 77), (.478, 39)], 654),
    "nike": ([(-.47, 60), (-.42, 82), (-.33, 95), (-.2, 99), (-.05, 104), (.08, 113), (.19, 117), (.29, 107), (.39, 82), (.46, 46)], [(-.47, 56), (-.42, 78), (-.33, 90), (-.2, 86), (-.05, 78), (.08, 86), (.19, 98), (.29, 98), (.39, 80), (.46, 48)], 614),
    "chuck": ([(-.455, 66), (-.40, 84), (-.30, 92), (-.17, 93), (-.03, 101), (.09, 112), (.19, 114), (.29, 104), (.39, 79), (.46, 44)], [(-.455, 62), (-.40, 80), (-.30, 87), (-.17, 78), (-.03, 72), (.09, 84), (.19, 93), (.29, 92), (.39, 74), (.46, 42)], 654),
}


def empreinte(nom, larg=1., N=1600):
    """le contour, N points régulièrement espacés ; il part de la pointe et tourne par l'extérieur ; et ses normales"""
    if nom in EMPREINTES:
        la, me, L = EMPREINTES[nom]; f = lambda t, s: np.array([(x, s * z / L) for x, z in t]); P = np.vstack([[(.5, .004)], f(la, 1)[::-1], [(-.5, 0)], f(me, -1)])
    else: P = np.array(json.loads((C / "_outils/trace/empreintes.json").read_text())[nom]); P = np.roll(P, -int(P[:, 0].argmax()), 0); P = P if P[len(P) // 4, 1] > 0 else np.vstack([P[:1], P[:0:-1]])
    P = P * [1, larg]; t, _ = splprep(np.vstack([P, P[:1]]).T, s=4e-5, per=1); E = np.array(splev(np.linspace(0, 1, 6000), t)).T; L = longueur(E); E = np.stack([np.interp(np.linspace(0, L[-1], N, endpoint=False), L, E[:, k]) for k in (0, 1)], 1)
    E[:, 0] = (E[:, 0] - E[:, 0].min()) / np.ptp(E[:, 0]); E[:, 1] -= 0; E = np.roll(E, -int(E[:, 0].argmax()), 0); d = np.roll(E, -1, 0) - np.roll(E, 1, 0); n = np.stack([-d[:, 1], d[:, 0]], 1); n = unit(n * np.sign((n * (E - E.mean(0))).sum(1).mean())); n = unit(nd.gaussian_filter1d(n, 6, axis=0, mode="wrap"))
    return E * [1600, 1600], n      # en px


def recaler(x0, x1, bas):
    """des points lus sur un profil mal cadré, remis au gabarit (talon 0, pointe 1600, sol 830)"""
    k = 1600 / (x1 - x0); return lambda pts: [((p[0] - x0) * k, 830 - (bas - p[1]) * k) + tuple(p[2:]) for p in pts]


class Maille:
    """sommets (px), normales, uv de matière (px), uv d'image, faces"""
    def __init__(s, P, N, U, A, F): s.P, s.N, s.U, s.A, s.F = np.asarray(P, float).reshape(-1, 3), np.asarray(N, float).reshape(-1, 3), np.asarray(U, float).reshape(-1, 2), np.asarray(A, float).reshape(-1, 2), np.asarray(F, int).reshape(-1, 3)


def grille(n, m, ferme=False):
    i, j = np.meshgrid(np.arange(n if ferme else n - 1), np.arange(m - 1), indexing="ij"); a = i * m + j; b = (i + 1) % n * m + j; return np.concatenate([np.stack([a, b, b + 1], -1).reshape(-1, 3), np.stack([a, b + 1, a + 1], -1).reshape(-1, 3)])


def normales(P, F, soude=1e-3):
    P = np.asarray(P, float).reshape(-1, 3); _, c = np.unique(np.round(P / soude).astype(np.int64), axis=0, return_inverse=True); c = c.reshape(-1); f = P[F]; fn = np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0]); a = np.stack([sum(np.bincount(c[F[:, k]], fn[:, d], c.max() + 1) for k in range(3)) for d in range(3)], 1); return unit(a[c])


def orienter(P, F, dehors):
    """les faces regardent du côté de `dehors` (un vecteur par sommet, ou un point du dedans)"""
    N = normales(P, F); d = np.asarray(dehors, float); d = P.reshape(-1, 3) - d if d.ndim == 1 else d.reshape(-1, 3)
    if (N * d).sum() < 0: F = F[:, ::-1]; N = -N
    return F, N


def cat(l):
    n = np.cumsum([0] + [len(m.P) for m in l]); return Maille(np.concatenate([m.P for m in l]), np.concatenate([m.N for m in l]), np.concatenate([m.U for m in l]), np.concatenate([m.A for m in l]), np.concatenate([m.F + n[i] for i, m in enumerate(l)]))


class Carte:
    """Une nappe à plat : chaque point de l'image connaît sa place sur la chaussure (px). On y pose les pièces."""
    def __init__(s, P, cote=1, nom=""):
        s.P = P.astype(F32); s.h, s.w = P.shape[:2]; s.cote, s.nom = cote, nom; s.H, s.G = np.zeros((s.h, s.w), F32), np.zeros((s.h, s.w), F32); s.C = np.ones((s.h, s.w, 3), F32); s.M = np.zeros((s.h, s.w), np.uint8); s.arbre = None
        u, v = np.gradient(s.P, axis=1), np.gradient(s.P, axis=0); s.E, s.F, s.g = (u * u).sum(2), (u * v).sum(2), (v * v).sum(2); s.det = np.maximum(s.E * s.g - s.F**2, 1e-9)

    def vue(s, vue): return {"cote": (s.P[..., 0], s.P[..., 1]), "dos": (s.P[..., 2] * s.cote, s.P[..., 1]), "dos-vrai": (s.P[..., 2], s.P[..., 1]), "dessus": (s.P[..., 0], s.P[..., 2]), "plat": s.plat if hasattr(s, "plat") else None}[vue]

    def champ(s, poly, vue="cote", doux=True):
        """distance signée (px, + dedans) au polygone, dans la vue"""
        if callable(poly): return poly(*s.vue(vue)).astype(F32)
        if isinstance(poly, np.ndarray) and poly.shape == (s.h, s.w): return poly
        p = lisse(poly, True) if doux else np.array([q[:2] for q in poly], float); k = 2.; o = p.min(0) - 60; t = ((np.ptp(p, axis=0) + 120) * k).astype(int); M = np.zeros((t[1], t[0]), np.uint8); cv2.fillPoly(M, [np.round((p - o) * k * 16).astype(np.int32)], 255, cv2.LINE_8, 4)
        D = (cv2.distanceTransform(M, cv2.DIST_L2, 5) - cv2.distanceTransform(255 - M, cv2.DIST_L2, 5)) / k; D = cv2.GaussianBlur(D, (0, 0), 1.5); X, Y = s.vue(vue); r = cv2.remap(D, ((X - o[0]) * k).astype(F32), ((Y - o[1]) * k).astype(F32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
        loin = np.maximum(np.maximum(o[0] - X, X - o[0] - t[0] / k), np.maximum(o[1] - Y, Y - o[1] - t[1] / k)); return np.where(loin > 0, np.minimum(r, -loin), r).astype(F32)

    def dist(s, D, bande=34.):
        """la vraie distance sur la surface au bord de la pièce (px), et la longueur le long de ce bord (pour les points de couture)"""
        gy, gx = np.gradient(D); n = np.sqrt(np.maximum((s.g * gx**2 - 2 * s.F * gx * gy + s.E * gy**2) / s.det, 1e-8)); d = np.clip(D / n, -400, 400).astype(F32); L = np.zeros_like(d); cs = measure.find_contours(D[::2, ::2], 0.); pts, ls, o = [], [], 0.
        for c in cs:
            if len(c) < 6: continue
            q = np.stack([nd.map_coordinates(s.P[..., k], (c * 2).T, order=1, mode="nearest") for k in range(3)], 1); q = nd.gaussian_filter1d(q, 1.2, axis=0, mode="nearest"); l = longueur(q); m = max(3, int(l[-1] / 1.5)); t = np.linspace(0, l[-1], m); pts.append(np.stack([np.interp(t, l, q[:, k]) for k in range(3)], 1)); ls.append(t + o); o += l[-1] + 50
        if not pts: return np.where(D > 0, 400, -400).astype(F32), L
        pts, ls = np.concatenate(pts), np.concatenate(ls); b = (np.abs(d) < bande) | (np.abs(D) < 3); q, i = cKDTree(pts).query(s.P[b], workers=-1); d[b] = np.where(D[b] > 0, q, -q); L[b] = ls[i]; return d, L

    def teinte(s, m, coul, mat=None):
        c = lit(coul) if isinstance(coul, str) else np.asarray(coul, F32); s.C += (c - s.C) * m[..., None]
        if mat is not None: s.M[m > .5] = MAT[mat]

    def piece(s, poly, coul=None, mat=None, ep=4., r=2.6, piq=(), vue="cote", ombre=.34, net=.75, D=None, dans=None, bombe=0.):
        """une pièce cousue : son contour, son épaisseur (px), l'arrondi de l'arête, ses coutures [(distance au bord, couleur), …]"""
        D = s.champ(poly, vue) if D is None else D
        if dans is not None: D = np.minimum(D, dans)
        if D.max() <= 0: return None, None
        d, L = s.dist(D); m = np.clip(d / net + .5, 0, 1); s.H += ((cv2.GaussianBlur(s.H, (0, 0), 7) - s.H) * m).astype(F32) if coul is not None else 0; t = np.clip((d + .6) / (r + .6), 0, 1); s.H += (ep * np.sqrt(np.maximum(0, 1 - (1 - t) ** 2))).astype(F32) if ep >= 0 else (ep * pas(-.8, 1.4, d)).astype(F32)
        if bombe: s.G += (bombe * pas(0, 60, d)).astype(F32)
        if ombre and ep > 0: s.C *= (1 - ombre * np.exp(-(np.minimum(d, 0) / 2.6) ** 2) * (d < .2))[..., None]
        if coul is not None: s.teinte(m, coul, mat)
        elif mat is not None: s.M[m > .5] = MAT[mat]
        for p in piq: s.couture(d, L, *p)
        return d, L

    def couture(s, d, L, dist, coul="#ffffff", pas_=13., long=9.5, larg=2.6, haut=1.0, ombre=.22):
        e = d - dist; b = np.abs(e) < 9; f = np.mod(L, pas_) - long / 2; h = np.sqrt(np.maximum(0, 1 - (2 * e / larg) ** 2 - np.maximum(0, np.abs(f) - long / 2 + larg / 2) ** 2 * 4 / larg**2)) * (np.abs(f) < long / 2 + .2); s.H += np.where(b, haut * h - .7 * np.exp(-(e / 2.4) ** 2), 0).astype(F32); m = np.where(b, np.clip(h * 2.4, 0, 1), 0); s.C *= (1 - ombre * np.where(b, np.exp(-(e / 2.4) ** 2), 0))[..., None]
        if coul: s.teinte(m.astype(F32), coul)

    def trait(s, pts, vue="cote", doux=True):
        """distance (px) à une ligne ouverte posée sur la chaussure, et la longueur le long"""
        p = lisse(pts) if doux else np.array(pts, float); l = longueur(p); p = np.stack([np.interp(np.arange(0, l[-1], 1.2), l, p[:, k]) for k in (0, 1)], 1); X, Y = s.vue(vue); q = s.poser(p, vue); q = nd.gaussian_filter1d(q, 1.5, axis=0, mode="nearest"); l = longueur(q); d, i = cKDTree(q).query(s.P.reshape(-1, 3), distance_upper_bound=40, workers=-1); d = np.where(np.isfinite(d), d, 400).reshape(s.h, s.w); return d.astype(F32), l[np.minimum(i, len(l) - 1)].reshape(s.h, s.w).astype(F32)

    def poser(s, p, vue="cote", index=False):
        """les points de la vue ramenés sur la surface"""
        if s.arbre is None: s.arbre = {}
        if vue not in s.arbre: X, Y = s.vue(vue); s.arbre[vue] = cKDTree(np.stack([X[::3, ::3].ravel(), Y[::3, ::3].ravel()], 1))
        i = s.arbre[vue].query(np.asarray(p, float))[1]; w3 = len(range(0, s.w, 3)); a, b = i // w3 * 3, i % w3 * 3; return (a, b) if index else s.P[a, b].astype(float)

    def zigzag(s, d, L, coul="#ffffff", amp=9., per=22., larg=2.6, haut=1.):
        """un point zigzag à cheval sur le bord d'une pièce"""
        f = np.abs(np.mod(L / per, 1) - .5) * 4 - 1; e = np.abs(d - amp * f) / np.sqrt(1 + (4 * amp / per) ** 2); h = np.sqrt(np.maximum(0, 1 - (2 * e / larg) ** 2)) * (np.abs(d) < amp + 2); s.H += (haut * h).astype(F32); s.teinte(np.clip(h * 2.4, 0, 1).astype(F32), coul)

    def ligne(s, pts, larg=3., prof=1.6, coul=None, vue="cote", fondu=0):
        d, L = s.trait(pts, vue); g = np.exp(-(2 * d / larg) ** 2); s.H -= (prof * g).astype(F32)
        if coul: s.teinte(np.clip(1.2 - 2 * d / larg, 0, 1), coul)
        else: s.C *= (1 - .3 * g)[..., None]

    def points(s, pts, coul="#ffffff", vue="cote", **k): d, L = s.trait(pts, vue); s.couture(d, L, 0, coul, **k)

    def trous(s, pts, r=4., prof=3., coul="#0c0c0c", vue="cote"):
        q = s.poser(pts, vue); d = cKDTree(q).query(s.P.reshape(-1, 3), distance_upper_bound=r * 4, workers=-1)[0]; d = np.where(np.isfinite(d), d, 99).reshape(s.h, s.w); s.H -= (prof * (1 - pas(r * .7, r * 1.15, d))).astype(F32); s.teinte(1 - pas(r * .75, r * 1.1, d), coul)

    def image(s, im, centre, larg, angle=0., vue="cote", mat=None, ep=0., miroir=False, repere=None):
        """une étiquette, un logo dessiné : im = image RVBA ; centre (px), largeur (px), angle (degrés)"""
        a = np.asarray(im.convert("RGBA"), F32) / 255; h, w = a.shape[:2]; X, Y = s.vue(vue) if repere is None else repere; c, q = np.cos(np.radians(angle)), np.sin(np.radians(angle)); x, y = X - centre[0], Y - centre[1]; u, v = (x * c + y * q) / larg, (-x * q + y * c) / larg; u = -u if miroir != (repere is None and vue == "cote" and s.cote < 0) else u
        b = (abs(u) < .55) & (abs(v) < .55 * h / w + .05); U, V = ((u + .5) * w).astype(F32), ((v * w) + h / 2).astype(F32); r = cv2.remap(a * np.dstack([a[..., 3:]] * 3 + [np.ones((h, w))]).astype(F32), U, V, cv2.INTER_AREA if larg * 1.4 < w else cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0)) if w <= larg * 2.2 else cv2.remap(cv2.GaussianBlur(a * np.dstack([a[..., 3:]] * 3 + [np.ones((h, w))]).astype(F32), (0, 0), w / larg / 3.2), U, V, cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0))
        m = np.where(b, r[..., 3], 0); s.C = np.where(b[..., None], s.C * (1 - m[..., None]) + r[..., :3], s.C); s.H += (ep * m).astype(F32)
        if mat: s.M[m > .5] = MAT[mat]

    def masque(s, trace, miroir=None, vue="cote", dx=0, dy=0):
        """un dessin relevé par tracer.py, reposé sur la chaussure ; miroir = a : x devient a - x (l'autre flanc se lit à l'endroit)"""
        L = [np.array(p) for p in json.loads((C / "_outils/trace" / f"{trace}.json").read_text())]; o = np.min([p.min(0) for p in L], 0) - 8; e = np.max([p.max(0) for p in L], 0) + 8; k = 3; M = np.zeros((int((e[1] - o[1]) * k), int((e[0] - o[0]) * k)), np.uint8); cv2.fillPoly(M, [np.int32((p - o) * k * 16) for p in L], 255, cv2.LINE_AA, 4); M = cv2.GaussianBlur(M, (0, 0), 1.2); X, Y = s.vue(vue); X = X - dx if miroir is None else miroir - X; return cv2.remap(M, ((X - o[0]) * k).astype(F32), ((Y - dy - o[1]) * k).astype(F32), cv2.INTER_LINEAR, borderValue=0).astype(F32) / 255

    def bruit(s, taille=40., force=.6, graine=1):
        """la petite vie de la matière : de très légères ondulations"""
        r = np.random.default_rng(graine); q = s.P / taille; a = 0
        for o in range(4): d = unit(r.normal(size=3)) * (1 + .35 * o); a = a + np.sin(q @ d.astype(F32) * 6.283 + r.uniform(0, 6.283) + 1.7 * np.sin(q @ unit(r.normal(size=3)).astype(F32) * 3.1))
        s.G += (force * a / 4).astype(F32)


class Chaussure:
    LA, HA, HS = 3072, 1024, 288      # une nappe de tige, une nappe de semelle
    def __init__(s, M, vite=False):
        s.M = M; f = 2 if vite else 1; s.LA, s.HA, s.HS, s.HL = Chaussure.LA // f, Chaussure.HA // f, Chaussure.HS // f, 384 // f; s.f = f
        s.E, s.EN = empreinte(M.get("empreinte", "vans"), M.get("largeur", 1.)); s.bas, s.haut = au_px(M["sol"]), au_px(M["couture"]); s.haut_c = {1: s.haut, -1: au_px(M.get("couture_int", M["couture"]))}; s.x0 = float(s.E[:, 0].min()); s.tige(); s.semelle()

    # ── la tige : une nappe de chaque côté, de la semelle jusqu'à l'arête puis au bord de l'ouverture
    def bord_haut(s):
        a = lisse([(x, y, 0, 80) for x, y in s.M["arete"]]); o = lisse(s.M["ouv"]); a[:, 2] = 0; T = np.vstack([a[:-1], o]); l = longueur(T[:, :3]); n = 3000; f = np.linspace(0, l[-1], n); Q = np.stack([np.interp(f, l, T[:, k]) for k in range(4)], 1); return f, Q, l[len(a) - 1]

    def tige(s):
        M, E, EN = s.M, s.E, s.EN; f, Q, lk = s.bord_haut(); kt = int(E[:, 0].argmin()); NAc, NVc = 340, 44; ouv = np.array([p[:4] for p in M["ouv"]], float); low = ouv[ouv[:, 1].argmax()] if "bas_col" not in M else np.array(M["bas_col"]); r_ = M.get("retrait", 14.); s.S = []; s.KP = None
        y0 = s.haut(Q[:, 0]); xb = Q[:, 0] + .17 * np.maximum(0, y0 - Q[:, 1]) * pas(low[0] - 60, low[0] + 200, Q[:, 0]); il = int(np.argmin(np.hypot(Q[:, 0] - low[0], Q[:, 1] - low[1]) + 1e6 * (f < lk))); x_av = M.get("avant", 1470.); ia = int(np.argmax(Q[:, 0] < x_av))
        for cote in (1, -1):
            H = E[:kt + 1] if cote > 0 else np.vstack([E[kt:], E[:1]])[::-1]; nH = EN[:kt + 1] if cote > 0 else np.vstack([EN[kt:], EN[:1]])[::-1]; ret = r_ + M.get("retrait_talon", 0) * np.clip(-nH[:, 0], 0, 1) + M.get("retrait_pointe", 0) * np.clip(nH[:, 0], 0, 1); B0 = H - nH * ret[:, None]; lh = longueur(B0); xs = np.maximum.accumulate(-B0[:, 0]); lx = lambda x: np.interp(-x, xs, lh)
            anc = {0.: 0.}
            for i in np.unique(np.linspace(ia, il, 14).astype(int)): anc[f[i]] = float(lx(min(xb[i], x_av + 40)))
            for q in (.2, .4, .6, .8): anc[f[il] + (f[-1] - f[il]) * q] = anc[f[il]] + (lh[-1] - anc[f[il]]) * q
            anc[f[-1]] = lh[-1]
            for x_t, x_b in M.get("accord", []): anc[float(f[np.argmin(np.abs(Q[:, 0] - x_t) + 1e6 * (f < lk))])] = float(lx(x_b))
            k = sorted(anc); v = np.maximum.accumulate([anc[i] for i in k]) + np.arange(len(k)) * 1e-3; lb = Pch(k, v)(f)
            if s.KP is None: me = np.concatenate([[0], np.cumsum(np.hypot(np.diff(f), np.diff(lb)))]); s.fa = lambda n: np.interp(np.linspace(0, me[-1], n), me, f)
            fa = s.fa(NAc); T = np.stack([np.interp(fa, f, Q[:, j]) for j in range(4)], 1); s.KP = int((fa <= lk).sum()) - 1; s.lk = lk; lbb = np.interp(fa, f, lb); B = np.stack([np.interp(lbb, lh, B0[:, 0]), np.zeros(NAc), np.interp(lbb, lh, B0[:, 1])], 1); B[:, 1] = np.interp(lbb, lh, s.haut_c[cote](H[:, 0])) + 9; n = unit(np.stack([np.interp(lbb, lh, nH[:, j]) for j in (0, 1)], 1))
            cz = np.interp(T[:, 0], *np.array(M.get("axe", [(0, 0), (1600, 0)]), float).T); th = np.radians(T[:, 3]); T3 = np.stack([T[:, 0], T[:, 1], cote * T[:, 2] * (M.get("ouv_int", 1.) if cote < 0 else 1) + cz], 1); tg = unit(nd.gaussian_filter1d(np.gradient(T3, axis=0), 1., axis=0, mode="nearest")); tg[:s.KP + 1, 2] = 0; tg = unit(tg); d = np.stack([0 * th, -np.cos(th), -np.sin(th) * cote], 1); d[:s.KP + 1] = [0, 0, -cote]; pr = (d * tg).sum(1, keepdims=True); d2 = d - pr * tg; q = np.linalg.norm(d2, axis=1); rid = unit(T3[max(1, s.KP - 3)] - T3[max(0, s.KP - 14)]); w = np.clip((q - .25) / .35, 0, 1)[:, None]; d = unit(unit(d2) * w + unit(rid + [0, 0, -.8 * cote]) * (1 - w)); d = unit(nd.gaussian_filter1d(d, 1.6, axis=0, mode="nearest")); d[:s.KP - 3] = [0, 0, -cote]
            ch = np.linalg.norm(T3 - B, axis=1); xg, g1 = np.array(M.get("gonfle", [(0, .05), (150, .10), (400, .06), (800, .12), (1100, .26), (1350, .42), (1600, .5)]), float).T; go = np.interp(B[:, 0], xg, g1) * (1 if cote > 0 else np.interp(B[:, 0], [400, 800, 1100, 1350], [1, .7, .85, 1])); xm, m1 = np.array(M.get("monte", [(0, 1.0), (800, .95), (1200, .85), (1600, .8)]), float).T; mB = np.stack([n[:, 0] * go, -np.interp(B[:, 0], xm, m1), n[:, 1] * go], 1) * ch[:, None]; xt, t1 = np.array(M.get("tire", [(0, .8), (400, .7), (700, .95), (1100, 1.1), (1600, 1.15)]), float).T; mT = d * (ch * np.interp(T[:, 0], xt, t1))[:, None]
            v = np.linspace(0, 1, NVc)[None, :, None]; S = (2 * v**3 - 3 * v**2 + 1) * B[:, None] + (v**3 - 2 * v**2 + v) * mB[:, None] + (3 * v**2 - 2 * v**3) * T3[:, None] + (v**3 - v**2) * mT[:, None]; S[0] = B[0] + (T3[0] - B[0]) * v[0]
            # le talon se creuse au-dessus de la semelle et rentre en haut, comme une vraie coque
            y = v[0, :, 0]; tal = np.exp(-(B[:, 0] / 110) ** 2)[:, None]; S[..., 0] += tal * M.get("creux_talon", 6.) * np.sin(np.pi * y)
            # autour du bas de l'ouverture, la matière se tend
            i = np.arange(NAc); w = (pas(s.KP - 26, s.KP - 6, i) * pas(s.KP + 60, s.KP + 26, i))[:, None, None]
            for _ in range(M.get("tendre", 160)): S[1:-1, 1:-1] += w[1:-1] * .5 * ((S[:-2, 1:-1] + S[2:, 1:-1] + S[1:-1, :-2] + S[1:-1, 2:]) / 4 - S[1:-1, 1:-1])
            y = np.sin(np.pi * v[0, :, 0])[None, :, None] ** .5; w = (pas(s.KP - 40, s.KP + 4, i) * pas(NAc - 4, NAc - 30, i))[:, None, None] * y; L = nd.gaussian_filter1d(S, M.get("doux", 7), axis=0, mode="nearest"); S = S + (L - S) * w
            s.S.append((S, T3, B))
        # les deux flancs partagent l'arête et la ligne du talon
        (a, Ta, _), (b, Tb, _) = s.S; m = (a[:, -1] + b[:, -1]) / 2; k = np.arange(NAc) <= s.KP; a[k, -1] = b[k, -1] = m[k]; a[0] = b[0] = (a[0] + b[0]) / 2; a[-1] = b[-1] = (a[-1] + b[-1]) / 2; s.cartes = []; W, Hh = s.LA, s.HA; fW = s.fa(W); s.jk = int((fW <= s.lk).sum()) - 1
        for (S, T3, B), cote in zip(s.S, (1, -1)):
            ia_, iv = np.arange(NAc), np.linspace(0, 1, NVc); P = np.stack([RectBivariateSpline(ia_, iv, S[..., j], kx=3, ky=3)(np.linspace(0, NAc - 1, W), np.linspace(0, 1, Hh)) for j in range(3)], -1)      # [a, v]
            f, Q, lk = s.bord_haut(); cz = np.interp(Q[:, 0], *np.array(M.get("axe", [(0, 0), (1600, 0)]), float).T); Tx = np.stack([Q[:, 0], Q[:, 1], cote * Q[:, 2] * (M.get("ouv_int", 1.) if cote < 0 else 1) + cz], 1); Tx = np.stack([np.interp(fW, f, Tx[:, j]) for j in range(3)], 1); q = np.linspace(0, 1, Hh)[None, :, None] ** 8; P += (Tx - P[:, -1])[:, None] * q; c = Carte(P.transpose(1, 0, 2), cote, "ext" if cote > 0 else "int"); s.cartes.append(c)
        for a_, b_ in (((slice(None), 0),) * 2, ((slice(None), -1),) * 2, ((-1, slice(0, s.jk + 1)),) * 2): m = (s.cartes[0].P[a_] + s.cartes[1].P[a_]) / 2; s.cartes[0].P[a_] = s.cartes[1].P[a_] = m
        for c in s.cartes:      # l'uv de matière : la longueur le long de la semelle, et la hauteur depuis l'arête
            lb, lt = longueur(c.P[0]), longueur(c.P[-1]); v = np.linspace(0, 1, Hh)[:, None]; hv = np.concatenate([np.zeros((1, W)), np.cumsum(np.linalg.norm(np.diff(c.P[::-1], axis=0), axis=2), 0)])[::-1]; c.U = np.stack([lb[None] * (1 - v) + lt[None] * v, (hv + np.abs(c.P[-1, :, 2])[None]) * c.cote], -1).astype(F32); c.du_bas = (hv[:1] - hv).astype(F32); c.le_long = np.broadcast_to(lb[None], (Hh, W)).astype(F32); c.long_haut = np.broadcast_to(np.maximum(0, lt - lt[s.jk])[None], (Hh, W)).astype(F32); c.du_bord = np.where(np.arange(W)[None] > s.jk, hv, 999).astype(F32)

    # ── la semelle : une bande qui fait le tour, du sol jusqu'au rebord sous la tige
    PROFIL = [(0, -9, 0), (.03, -4, .012), (.07, -.8, .045), (.12, 0, .09), (.5, 0, .5), (.84, 0, .955), (.885, -1, .985), (.92, -3.4, 1.0), (1, -30, 1.0)]
    def semelle(s):
        M = s.M; kt = int(s.E[:, 0].argmin()); pr = np.array(M.get("profil", s.PROFIL), float); t = np.linspace(0, 1, s.HS); off, yf = Pch(pr[:, 0], pr[:, 1])(t), Pch(pr[:, 0], pr[:, 2])(t); s.sem = []
        for cote in (1, -1):
            H = s.E[:kt + 1] if cote > 0 else np.vstack([s.E[kt:], s.E[:1]])[::-1]; n = s.EN[:kt + 1] if cote > 0 else np.vstack([s.EN[kt:], s.EN[:1]])[::-1]; l = longueur(H); q = np.linspace(0, l[-1], s.LA); H = np.stack([np.interp(q, l, H[:, j]) for j in (0, 1)], 1); n = unit(np.stack([np.interp(q, l, n[:, j]) for j in (0, 1)], 1))
            ev = M["evase"](H[:, 0], t[:, None], n) if "evase" in M else 0; O = off[:, None] + ev; x, z = H[:, 0] + n[:, 0] * O, H[:, 1] + n[:, 1] * O; yb, yh = s.bas(H[:, 0])[None], s.haut_c[cote](H[:, 0])[None]; y = yb + (yh - yb) * yf[:, None]; c = Carte(np.stack([x, np.broadcast_to(y, x.shape), z], -1), cote, "sem-ext" if cote > 0 else "sem-int"); c.U = np.stack([np.broadcast_to(q[None] * cote, x.shape), np.concatenate([np.zeros((1, s.LA)), np.cumsum(np.linalg.norm(np.diff(c.P, axis=0), axis=2), 0)])], -1).astype(F32); c.yf = np.broadcast_to(yf[:, None], x.shape).astype(F32); c.t = np.broadcast_to(t[:, None], x.shape).astype(F32); c.hb = (yb - y).astype(F32) * np.ones(x.shape, F32); c.dh = (y - yh).astype(F32) * np.ones(x.shape, F32); c.le_long = np.broadcast_to(q[None], x.shape).astype(F32); c.nx = np.broadcast_to(n[None, :, 0], x.shape).astype(F32); s.sem.append(c)

    # ── l'image à plat : tige extérieure, tige intérieure (retournée, l'arête contre l'arête), semelle × 2, languette, palette
    def places(s):
        r = {}; y = 0
        for c, inv in ((s.cartes[0], False), (s.cartes[1], True), (s.sem[0], False), (s.sem[1], True)): r[c.nom] = (y, inv); y += c.h
        r["langue"] = (y, False); y += s.HL; r["palette"] = (y, False); y += 32 // s.f; s.HT = y; return r

    def uvA(s, c, i, j):
        y, inv = s.pl[c.nom]; return np.stack([(j + .5) / s.LA, (y + (c.h - 1 - i if inv else i) + .5) / s.HT], -1)

    def pastille(s, coul, mat):
        """une couleur unie dans la palette de l'image : pour les lacets, la doublure, les œillets, le dessous"""
        cle = (coul, mat)
        if cle not in s.pal: s.pal[cle] = len(s.pal)
        k = s.pal[cle]; n = 32 // s.f; return np.array([((k + .5) * n) / s.LA, (s.pl["palette"][0] + n / 2) / s.HT])

    def vignette(s, im, larg, haut, fond, mat="lacet"):
        """un dessin pour une petite pièce (cordon, plaque, semelle intérieure) ; rend son rectangle dans l'image (u0, v0, u1, v1)"""
        if not hasattr(s, "vign"): s.vign, s.vx = [], s.LA * 2 // 5 + 16 // s.f
        l, h = larg // s.f, min(haut // s.f, s.HL); y = s.pl["langue"][0]; f = Image.new("RGB", (l, h), fond); q = im.convert("RGBA").resize((l, h), Image.LANCZOS); f.paste(q, (0, 0), q); s.vign.append((s.vx, y, np.asarray(f, F32) / 255, MAT[mat])); r = ((s.vx + 1.5) / s.LA, (y + 1.5) / s.HT, (s.vx + l - 1.5) / s.LA, (y + h - 1.5) / s.HT); s.vx += l + 16 // s.f
        if s.vx > s.LA: raise SystemExit("plus de place pour les vignettes")
        return r

    def nappe(s, c, da, dv):
        """la nappe dense d'une carte : la forme, le gonflant et l'épaisseur des pièces ; les normales restent celles de la forme"""
        j, i = np.unique(np.round(np.linspace(0, c.w - 1, da)).astype(int)), np.unique(np.round(np.linspace(0, c.h - 1, dv)).astype(int)); I, J = np.meshgrid(i, j, indexing="ij"); P = c.P[I, J].astype(float); F = grille(len(i), len(j)); de = np.array([700, 700, 0.]) if "sem" not in c.nom else np.array([800, 760, 0.])
        F, N = orienter(P, F, de); N = nd.gaussian_filter(N.reshape(P.shape), (1.2, 1.2, 0), mode="nearest"); N = unit(N); G = cv2.GaussianBlur(c.G, (0, 0), 3)[I, J]; B = P + N * G[..., None]; Nb = normales(B, F).reshape(P.shape)
        if hasattr(c, "raccord"): c.raccord(Nb, I, J)
        return B, unit(Nb), cv2.GaussianBlur(np.minimum(c.H, 40), (0, 0), 3.2 / s.f)[I, J], F, I, J

    def construire(s, peindre):
        s.pl = s.places(); s.pal = {}; s.langue_ = s.langue(); peindre(s); M = s.M; q = s.f; l = []; da, dv = 860, 250; D = [list(s.nappe(c, da, dv)) for c in s.cartes]; (Ba, Na, Ha, F, I, J), (Bb, Nb, Hb, F2, _, _) = D; kj = int((J[0] <= s.jk).sum())
        # la couture invisible entre les deux flancs : mêmes points, mêmes normales
        for a in ((slice(None), 0), (slice(None), -1), (-1, slice(0, kj))): m = (Ba[a] + Bb[a]) / 2; Ba[a] = Bb[a] = m; m = unit(Na[a] + Nb[a]); Na[a] = Nb[a] = m; m = (Ha[a] + Hb[a]) / 2; Ha[a] = Hb[a] = m
        m = unit((Na[:, -6] + Nb[:, -6]) * [1, 1, 0])      # la ligne du talon : une normale franche, sans pli
        for k in range(1, 6): w = (k - 1) / 5; Na[:, -k], Nb[:, -k] = unit(m * (1 - w) + Na[:, -6] * w), unit(m * (1 - w) + Nb[:, -6] * w)
        s.haut_ = []; s.nappes_ = []
        for c, (B, N, H, F, I, J) in zip(s.cartes, D): P = B + N * H[..., None]; l.append(Maille(P, N, c.U[I, J], s.uvA(c, I, J), F)); s.haut_.append((P, N, B)); s.nappes_.append((P, N, 0))
        SE = [s.nappe(c, 860, 60) for c in s.sem]; SE = [[B + N * H[..., None], N, B, F, I, J] for B, N, H, F, I, J in SE]
        for k in (0, -1): p_, n_ = (SE[0][0][:, k] + SE[1][0][:, k]) / 2, unit(SE[0][1][:, k] + SE[1][1][:, k]); SE[0][0][:, k] = SE[1][0][:, k] = p_; SE[0][1][:, k] = SE[1][1][:, k] = n_      # les deux moitiés de la semelle partagent leurs points : aucune fente
        for c, (P, N, B, F, I, J) in zip(s.sem, SE): s.nappes_.append((B, N, 0)); l.append(Maille(P, N, c.U[I, J], s.uvA(c, I, J), F))
        s.n_nappes = sum(len(m.P) for m in l); l += s.rebord(kj); gros = cat(l); s.corps = l[:2]; fins = s.dessous() + s.semelle_int() + ([s.langue_[0]] if s.langue_ else []); s.pour_rayons = [l[0], l[1]] + ([s.langue_[0]] if s.langue_ else []); fins += s.oeillets(); fins += s.lacets(); fins += [m for f in M.get("plus", []) for m in f(s)]; return gros, fins

    # ── le bord de l'ouverture (il a une épaisseur) et la doublure
    def rebord(s, kj):
        M = s.M; ep = au_px([(a, b) for a, b in M.get("bord", [(0, 9), (.45, 9), (.55, 16), (1, 20)])]); coulD, matD = M["doublure"]; pd = s.pastille(coulD, matD); pb = s.pastille(*M.get("biais", M["doublure"])); r = []; n = 8; prof = M.get("prof_doublure", 1.)
        for c, (P, N, B) in zip(s.cartes, s.haut_):
            T, Nt, L = P[-1, kj - 1:], unit(N[-1, kj - 1:] * 1.), None; bas = unit(B[-1, kj - 1:] - B[-9, kj - 1:]); m = len(T); lt = longueur(T); fr = lt / lt[-1]; e = ep(fr) * np.minimum(1, .15 + np.arange(m) / 6.); Nl = nd.gaussian_filter1d(Nt, 5, axis=0, mode="nearest"); Nl = unit(Nl); Nl[-1, 2] = 0; bl = unit(nd.gaussian_filter1d(bas, 4, axis=0, mode="nearest")); bl[-1, 2] = 0; bl = unit(bl)
            an = np.linspace(0, np.pi, n); A = T[None] - Nl[None] * (e[None, :, None] * (1 - np.cos(an))[:, None, None] / 2) + bl[None] * (e[None, :, None] * np.sin(an)[:, None, None] * .42); A[0] = T; F = grille(n, m); F, NA_ = orienter(A, F, (bl[None] * np.sin(an)[:, None, None] + Nl[None] * np.cos(an)[:, None, None])); U = np.stack([np.broadcast_to(lt[None], (n, m)), np.broadcast_to((np.arange(n) * 3.)[:, None], (n, m))], -1); r.append(Maille(A, NA_, U, np.broadcast_to(pb, (n * m, 2)), F))
            # la doublure descend jusqu'à la semelle intérieure
            iv = np.unique(np.linspace(0, P.shape[0] - 1, 18).astype(int))[::-1]; ja = np.arange(int(np.argmax(P[-1, :, 0] < M.get("doublure_x", P[-1, kj - 1, 0] + 90))), P.shape[1], 8); ja = np.unique(np.append(ja, [kj - 1, P.shape[1] - 1])); ed = np.interp(np.arange(P.shape[1]), np.arange(kj - 1, P.shape[1]), e, left=6); Nn = unit(nd.gaussian_filter(N, (4, 6, 0), mode="nearest")); w = np.linspace(0, 1, len(iv))[:, None]; D = P[iv][:, ja] - Nn[iv][:, ja] * (ed[ja][None] * (1 - .35 * w) + 5 * w * prof)[..., None]; D[0, ja >= kj - 1] = A[-1, ja[ja >= kj - 1] - kj + 1]
            if c.cote > 0: pass
            z = D[:, ja < kj - 1]; D[0, ja < kj - 1, 2] = 0; D[:, -1, 2] = 0; F = grille(len(iv), len(ja)); F, Nd = orienter(D, F, -Nn[iv][:, ja]); r.append(Maille(D, Nd, np.stack([D[..., 0], D[..., 1]], -1), np.broadcast_to(pd, (D.shape[0] * D.shape[1], 2)), F))
        return r

    def dessous(s):
        """le dessous de la semelle, à plat, avec son dessin qui accroche"""
        coul, mat = s.M["dessous"]; e = np.concatenate([s.sem[0].P[0, :-1], s.sem[1].P[0, ::-1][:-1]]).astype(float)[::6]; mi = np.stack([e[:, 0] * .9 + 80, 0 * e[:, 0], np.interp(e[:, 0], [0, 800, 1600], [0, 0, 0])], 1); R = [e * (1 - k) + np.stack([np.clip(e[:, 0], 90, 1500), e[:, 1], 0 * e[:, 2]], 1) * k for k in (0, .02, .06, .35, .7, 1)]
        P = np.stack(R, 1); P[:, 1:, 1] = s.bas(P[:, 1:, 0]) - np.array(s.M.get("creux_dessous", [0, 0, 0, 0, 0]))[None]; F = grille(len(P), P.shape[1], True); F, N = orienter(P, F, np.tile([0, 1., 0], (P.shape[0] * P.shape[1], 1))); return [Maille(P, N, P[..., [0, 2]], np.broadcast_to(s.pastille(coul, mat), (P.shape[0] * P.shape[1], 2)), F)]

    def semelle_int(s):
        coul, mat = s.M.get("premiere", s.M["doublure"]); x = np.linspace(40 + max(0, s.M.get("retrait_talon", 0) - 10), s.M.get("doublure_x", 1180), 70); hy = s.haut(x) - s.M.get("fond", 26); z = [np.interp(x, c.P[0, ::-1, 0], c.P[0, ::-1, 2]) - c.cote * 10 for c in s.cartes]; k = np.linspace(0, 1, 15); P = np.stack([np.stack([x, hy - 10 * (2 * q - 1) ** 6, z[1] + (z[0] - z[1]) * q], 1) for q in k], 1); F, N = orienter(P, grille(70, 15), np.tile([0, -1., 0], (1050, 1))); A = np.broadcast_to(s.pastille(coul, mat), (70, 15, 2)).copy()
        if "dessin" in s.M: im, x0, x1, demi = s.M["dessin"]() if callable(s.M["dessin"]) else s.M["dessin"]; v = s.vignette(im, 900, round(900 * im.height / im.width), coul, mat); u, w = (P[..., 0] - x0) / (x1 - x0), .5 - P[..., 2] / (2 * demi); u, w = np.clip(u, 0, 1), np.clip(w, 0, 1); A[..., 0] = v[0] + (v[2] - v[0]) * u; A[..., 1] = v[1] + (v[3] - v[1]) * w
        return [Maille(P, N, P[..., [0, 2]], A, F)]

    # ── la languette : une lame cambrée qui passe sous les lacets et dépasse en haut
    def langue(s):
        L = s.M.get("langue")
        if not L: return None
        p = lisse(L["ligne"]); l = longueur(p); n, m = 54, 23; t = np.linspace(0, l[-1], n); A = np.stack([np.interp(t, l, p[:, k]) for k in (0, 1)], 1); w = Pch(np.linspace(0, 1, len(L["demi"])), L["demi"])(t / l[-1]); ep = Pch(np.linspace(0, 1, len(L["ep"])), L["ep"])(t / l[-1]) if isinstance(L["ep"], list) else np.full(n, L["ep"]); tg = unit(np.gradient(A, axis=0)); no = np.stack([tg[:, 1], -tg[:, 0]], 1); no *= np.sign(-no[:, 1:].mean()); z = np.linspace(-1, 1, m); arc = L.get("arc", .22); bo = L.get("coin", 40.)      # l'arrondi du haut
        r = np.maximum(0, t - (l[-1] - bo)) / bo; dem = w * np.sqrt(np.maximum(1e-3, 1 - r**L.get("rond", 2.6) * L.get("ferme", .85))); Z = dem[:, None] * z[None]; de = arc * (Z**2) / np.maximum(w[:, None], 1); bord = np.sqrt(np.maximum(0, 1 - np.abs(z) ** 8))[None] * np.sqrt(np.maximum(0, 1 - np.maximum(0, (t - l[-1] + 9) / 9.) ** 2))[:, None]; e = ep[:, None] * bord / 2
        cz = np.interp(A[:, 0], *np.array(s.M.get("axe", [(0, 0), (1600, 0)]), float).T); f = lambda sg: np.stack([A[:, :1] + no[:, :1] * (sg * e - de), A[:, 1:] + no[:, 1:] * (sg * e - de), Z + cz[:, None]], -1); hautP, basP = f(1), f(-1); c = Carte(cv2.resize(hautP.astype(F32).transpose(1, 0, 2), (s.LA * 2 // 5, s.HL), interpolation=cv2.INTER_CUBIC), 1, "langue"); c.U = np.stack([np.broadcast_to(np.linspace(0, l[-1], c.w)[None], (c.h, c.w)), c.P[..., 2]], -1).astype(F32); c.plat = (np.broadcast_to(np.linspace(0, l[-1], c.w)[None], (c.h, c.w)).astype(F32), c.P[..., 2]); c.long = l[-1]; c.du_bord = np.minimum(np.interp(c.plat[0], t, dem) - np.abs(c.P[..., 2] - np.interp(c.plat[0], t, cz)), l[-1] - c.plat[0]).astype(F32); s.cl = c; c.C[:] = lit(L["coul"]); c.M[:] = MAT[L["mat"]]
        F = grille(n, m); hd = np.stack([no[:, 0], no[:, 1], 0 * no[:, 0]], 1); Fh, Nh = orienter(hautP, F, np.repeat(hd[:, None], m, 1)); Fb, Nb = orienter(basP, F, -np.repeat(hd[:, None], m, 1)); UA = np.stack(np.meshgrid(np.linspace(0, c.w - 1, n), np.linspace(0, c.h - 1, m), indexing="ij"), -1); y0 = s.pl["langue"][0]; A1 = np.stack([(UA[..., 0] + .5) / s.LA, (y0 + UA[..., 1] + .5) / s.HT], -1); U = np.stack([np.broadcast_to(t[:, None], (n, m)), Z], -1); pd = s.pastille(*L.get("dos", s.M["doublure"])); return cat([Maille(hautP, Nh, U, A1, Fh), Maille(basP, Nb, U, np.broadcast_to(pd, (n * m, 2)), Fb)]), c

    # ── les œillets et les lacets
    def sur(s, x, y, cote):
        """le point de la tige au droit de (x, y) sur le flanc, et la normale (lissée)"""
        c = s.cartes[0 if cote > 0 else 1]; a, b = c.poser([(x, y)], index=True); a, b = int(a[0]), int(b[0]); a = min(a, c.h - 12); k = 14; A, B_ = slice(max(0, a - k), a + k + 1), slice(max(0, b - k), b + k + 1); Q = c.P[A, B_].reshape(-1, 3).astype(float); u, sv, vt = np.linalg.svd(Q - Q.mean(0), full_matrices=False); n = vt[2]; n = n * np.sign(n[2] * cote if abs(n[2]) > .15 else -n[1]); return c.P[a, b].astype(float) + n * float(c.H[a, b] + c.G[a, b]), n

    def oeillets(s):
        r = []; s.trous_ = {}; O = s.M.get("oeillets", [])
        for i, (x, y) in enumerate(O):
            for cote in (1, -1):
                q = s.M.get("oeillets_int", O)[i] if cote < 0 else (x, y); p, n = s.sur(*q, cote); s.trous_[i, cote] = (p, n); k = s.M.get("anneau")
                if callable(k): k = k(i, cote)
                if not k: continue
                coul, mat, re, ri = k[:4]; ha = k[4] if len(k) > 4 else 3.2; pr = [(ri - .5, -6), (ri, 0), (ri + .8, ha * .8), ((re + ri) / 2, ha), (re - 1.2, ha * .75), (re, 0), (re, -3)]; m = 21; an = np.linspace(0, 2 * np.pi, m); t = unit(np.cross(n, [0, 0, 1.] if abs(n[2]) < .9 else [1., 0, 0])); b = np.cross(n, t); P = np.stack([p + n * h_ + rr * (np.cos(an)[:, None] * t + np.sin(an)[:, None] * b) for rr, h_ in pr]); F, N = orienter(P, grille(len(pr), m), P - (p - n * 40)); r.append(Maille(P, N, np.zeros((P.shape[0] * m, 2)), np.broadcast_to(s.pastille(coul, mat), (P.shape[0] * m, 2)), F)); D = np.stack([p - n * 4 + 0 * an[:, None] * t, p - n * 4 + (ri + .5) * (np.cos(an)[:, None] * t + np.sin(an)[:, None] * b)]); F, N = orienter(D, grille(2, m), np.tile(n, (2 * m, 1))); r.append(Maille(D, N, np.zeros((2 * m, 2)), np.broadcast_to(s.pastille("#0b0b0b", "gomme"), (2 * m, 2)), F))
        return r

    def ruban(s, L, haut, larg, ep, coul, mat="lacet", cotes=14, rond=False, bouts=False, vign=None, tour=False):
        """un lacet le long de la ligne L ; haut = le côté dehors, point par point"""
        t = unit(np.gradient(L, axis=0)); n = unit(haut - (haut * t).sum(1, keepdims=True) * t); b = np.cross(t, n); a = np.linspace(0, 2 * np.pi, cotes + 1); q = 1. if rond else .42; f = lambda x: np.sign(x) * np.abs(x) ** q; X, Y = f(np.cos(a)) * larg / 2, np.sign(np.sin(a)) * np.abs(np.sin(a)) ** (1 if rond else .6) * ep / 2; k_ = np.ones(len(L))
        if bouts: L = np.vstack([L[:1], L[:1] + (L[1] - L[0]) * .03, L, L[-1:] - (L[-1] - L[-2]) * .03, L[-1:]]); L = L[[0, 1] + list(range(3, len(L) - 3)) + [-2, -1]]; t = unit(np.gradient(L, axis=0)); n = np.vstack([n[:1], n[:1], n[1:-1], n[-1:], n[-1:]]); b = unit(np.cross(t, n)); k_ = np.ones(len(L)); k_[[0, -1]] = 0
        P = L[:, None] + b[:, None] * (X[None] * k_[:, None])[..., None] + n[:, None] * (Y[None] * k_[:, None])[..., None]; l = longueur(L); F, N = orienter(P, grille(len(L), cotes + 1), P - L[:, None]); U = np.stack([np.broadcast_to((X / larg + .5)[None] * 1000 * np.where(Y >= -1e-9, 1, 1), P.shape[:2]), np.broadcast_to(l[:, None], P.shape[:2])], -1); A = np.broadcast_to(s.pastille(coul, mat), (P.shape[0], P.shape[1], 2)).copy()
        if vign is not None:      # le dessin suit la longueur (tour=True : il se lit dans l'autre sens)
            u, w = l / l[-1], X / larg + .5; u, w = (1 - u, 1 - w) if tour else (u, w); d = Y >= -1e-9; A[:, d, 0] = (vign[0] + (vign[2] - vign[0]) * u)[:, None]; A[:, d, 1] = (vign[1] + (vign[3] - vign[1]) * w[d])[None]
        return Maille(P, N, U, A, F)

    def brin(s, a, b, larg, ep, dec=(0, 0), leve=0., n=70):
        """un brin tendu d'un œillet à l'autre par-dessus la chaussure : la corde convexe de ce qu'il traverse"""
        import trimesh
        if not hasattr(s, "tri"): m = cat(s.pour_rayons); s.tri = trimesh.Trimesh(m.P, m.F, process=False)
        (p, np_), (q, nq) = a, b; c0 = (p + q) / 2; hautd = unit(np_ + nq); c0 = c0 - hautd * 90; e1 = unit(p - q); e2 = unit(hautd - (hautd @ e1) * e1); A = lambda v: np.arctan2((v - c0) @ e2, (v - c0) @ e1); th = np.linspace(A(p), A(q), n); D = np.cos(th)[:, None] * e1 + np.sin(th)[:, None] * e2; loc, ir, _ = s.tri.ray.intersects_location(np.repeat((c0 + 260 * D), 1, 0), -D, multiple_hits=False); rad = np.full(n, np.nan); rad[ir] = np.linalg.norm(loc - c0, axis=1); lim = np.maximum(np.linalg.norm(p - c0), np.linalg.norm(q - c0)); ok = ~np.isnan(rad); rad = np.interp(th, th[ok][::1] if th[0] < th[-1] else th[ok][::-1], rad[ok] if th[0] < th[-1] else rad[ok][::-1]) if ok.any() else np.full(n, lim)
        pts = rad[:, None] * np.stack([np.cos(th), np.sin(th)], 1); h = np.sort(ConvexHull(np.vstack([pts, [[0, 0]]])).vertices); h = h[h < n]; hp = pts[h]; l = longueur(hp); pp = np.stack([np.interp(np.linspace(0, l[-1], n), l, hp[:, j]) for j in (0, 1)], 1); pp = nd.gaussian_filter1d(pp, 2., axis=0, mode="nearest"); S = c0 + pp[:, :1] * e1 + pp[:, 1:] * e2; dh = unit(S - c0); w = np.linspace(0, 1, n)[:, None]; S = S + dh * (ep * .5 + .6 + leve * np.sin(np.pi * w) ** .7); return S, dh

    def enfiler(s, S, dh, a, b, ep, plonge=(1, 1)):
        """les deux bouts entrent dans les œillets"""
        r, q = [S], [dh]
        for bout, (p, n), k in ((0, a, plonge[0]), (-1, b, plonge[1])):
            if not k: continue
            co = np.array([p + n * (ep * .5 + 2.6), p + n * .5, p - n * 9]); d = np.array([dh[bout] * .8 + unit(S[bout] - S[len(S) // 2]) * .4, unit(S[bout] - S[len(S) // 2]), unit(S[bout] - S[len(S) // 2])])
            if bout == 0: r, q = [co[::-1], r[0][4:]] + r[1:], [d[::-1], q[0][4:]] + q[1:]
            else: r, q = r[:-1] + [r[-1][:-4], co], q[:-1] + [q[-1][:-4], d]
        S, dh = np.concatenate(r), np.concatenate(q); l = longueur(S); u = np.linspace(0, l[-1], 300); S = np.stack([np.interp(u, l, S[:, j]) for j in range(3)], 1); dh = np.stack([np.interp(u, l, dh[:, j]) for j in range(3)], 1); S = nd.gaussian_filter1d(S, 4, axis=0, mode="nearest"); dh = unit(nd.gaussian_filter1d(dh, 6, axis=0, mode="nearest")); i = np.round(np.linspace(0, 299, 64)).astype(int); return S[i], dh[i]

    def plaque(s, c, u, v, w, h, ep, coul, mat, rond=6., courbe=0., n=10, **k_):
        """une patte ou une plaque : centre, axe de la largeur, axe de la hauteur, dimensions (px), un peu cintrée"""
        c, u, v = np.asarray(c, float), unit(np.asarray(u, float)), unit(np.asarray(v, float)); k = unit(np.cross(u, v)); t = np.linspace(-1, 1, n); L = c + v * (t * h / 2)[:, None] + k * (courbe * (1 - t**2))[:, None]; return s.ruban(L, np.tile(k, (n, 1)), w, ep, coul, mat, cotes=16, bouts=True, **k_)

    def decoupe(s, poly, c, u, v, ep, coul, mat, courbe=0., vign=None, anneaux=7, n=72):
        """une plaque de contour quelconque (px, y vers le bas), bombée : écusson, tirette, patte"""
        p = lisse(poly, True); l = longueur(p); p = np.stack([np.interp(np.linspace(0, l[-1], n), l, p[:, k]) for k in (0, 1)], 1); m = (p.min(0) + p.max(0)) / 2; g = p[:-1].mean(0); u, v = unit(np.asarray(u, float)), unit(np.asarray(v, float)); w = unit(np.cross(u, v)); e = np.ptp(p, axis=0); an = [(k / anneaux, 1.) for k in range(anneaux)] + [(.985, .97), (1., .6), (1., -.4)]; P, U = [], []
        for k, h in an: q = g + (p - g) * k; r2 = (((q - m) / e * 2) ** 2)[:, 0]; P.append(c + (q - m)[:, :1] * u + (q - m)[:, 1:] * v + w * (h * ep / 2 - courbe * r2)[:, None]); U.append((q - m) / e + .5)
        P, U = np.stack(P), np.stack(U); F, N = orienter(P, grille(len(an), n), np.tile(w, (len(an) * n, 1))); A = np.broadcast_to(s.pastille(coul, mat), P.shape[:2] + (2,)).copy()
        if vign is not None: A = np.stack([vign[0] + (vign[2] - vign[0]) * U[..., 0], vign[1] + (vign[3] - vign[1]) * U[..., 1]], -1)
        return Maille(P, N, U * 200, A, F)

    def boites(s, C, X, Y, Z, dim, coul, mat):
        """beaucoup de petites pièces (dents de fermeture…) : centres, axes, dimensions"""
        q = np.array([[x, y, z] for x in (-.5, .5) for y in (-.5, .5) for z in (-.5, .5)]) * dim; q[q[:, 2] > 0] *= [.7, .8, 1]; f = np.array([[0, 1, 3], [0, 3, 2], [4, 6, 7], [4, 7, 5], [0, 4, 5], [0, 5, 1], [2, 3, 7], [2, 7, 6], [1, 5, 7], [1, 7, 3]]); r = []
        P = C[:, None] + q[None, :, :1] * X[:, None] + q[None, :, 1:2] * Y[:, None] + q[None, :, 2:] * Z[:, None]; P = P[:, f].reshape(-1, 3); F = np.arange(len(P)).reshape(-1, 3); N = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); m = np.repeat(C, len(f), 0); w = (N * (P[F].mean(1) - m)).sum(1) < 0; F[w] = F[w][:, ::-1]; N[w] *= -1; return Maille(P, np.repeat(unit(N), 3, 0), np.zeros((len(P), 2)), np.broadcast_to(s.pastille(coul, mat), (len(P), 2)), F)

    def chemin(s, pts, cote, n, haut=0.):
        """une ligne posée sur le flanc : n points réguliers, leur tangente et la normale"""
        p = lisse(pts); l = longueur(p); p = np.stack([np.interp(np.linspace(0, l[-1], n), l, p[:, k]) for k in (0, 1)], 1); r = [s.sur(x, y, cote) for x, y in p]; P = nd.gaussian_filter1d(np.array([a for a, _ in r]), 1, axis=0, mode="nearest"); N = unit(nd.gaussian_filter1d(np.array([b for _, b in r]), 1.5, axis=0, mode="nearest")); return P + N * haut, unit(np.gradient(P, axis=0)), N

    def lacets(s):
        K = s.M.get("lacets")
        if not K: return []
        larg, ep, coul = K["larg"], K.get("ep", 5.), K["coul"]; n = len(s.M["oeillets"]); r = []; T = s.trous_
        for i, ca, j, cb, leve in K["brins"](n) if callable(K["brins"]) else K["brins"]: S, dh = s.brin(T[i, ca], T[j, cb], larg, ep, leve=leve); S, dh = s.enfiler(S, dh, T[i, ca], T[j, cb], ep, K.get("plonge", (1, 1))); r.append(s.ruban(S, dh, larg, ep, coul, K.get("mat", "lacet"), rond=K.get("rond", False)))
        return r


# ── les dessins de texte et d'étiquettes, rendus par le navigateur (SVG et vraies polices)
def dessin(svg, larg=1024):
    import hashlib, re
    d = C / "_sources/_dessins"; d.mkdir(parents=True, exist_ok=True); f = d / (hashlib.md5((svg + str(larg)).encode()).hexdigest() + ".png")
    if not f.exists():
        from playwright.sync_api import sync_playwright
        x, y, w, h = map(float, re.search(r'viewBox="([^"]+)"', svg)[1].split()); H = round(larg * h / w)
        with sync_playwright() as p: n = p.chromium.launch(); g = n.new_page(viewport={"width": larg, "height": H}); g.set_content(f"<style>*{{margin:0}}svg{{display:block;width:{larg}px;height:{H}px}}</style>" + svg); g.screenshot(path=str(f), omit_background=True); n.close()
    return Image.open(f).convert("RGBA")


def alleger(m, cible, erreur=.0004, lod=.28, cle="x"):
    """meshoptimizer : garde un sous-ensemble des sommets, là où la forme en a besoin ; rend deux listes de triangles"""
    d = C / "_sources/_outils-node"; f = d / f"in-{cle}.bin"; P = (m.P / 1600).astype("<f4"); A = np.concatenate([m.N * 1., m.A * 1.], 1).astype("<f4"); f.write_bytes(struct.pack("<4I2f", len(P), len(m.F), int(cible), int(cible * lod), erreur, erreur * 5) + P.tobytes() + A.tobytes() + m.F.astype("<u4").tobytes()); (d / "alleger.mjs").write_text(ALLEGER, "utf-8"); r = subprocess.run(["node", "alleger.mjs", cle], cwd=d, capture_output=True, text=True)
    if r.returncode: raise SystemExit(r.stderr)
    g = d / f"out-{cle}.bin"; b = g.read_bytes(); f.unlink(); g.unlink(); n0, n1 = struct.unpack("<2I", b[:8]); I = np.frombuffer(b, "<u4", offset=8).astype(int); return I[:n0].reshape(-1, 3), I[n0:].reshape(-1, 3), r.stdout.strip()


ALLEGER = """import fs from 'fs'; import {MeshoptSimplifier as S} from 'meshoptimizer/simplifier'; await S.ready; const b = fs.readFileSync(`in-${process.argv[2]}.bin`), a = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), h = new Uint32Array(a, 0, 4), e = new Float32Array(a, 16, 2), [nv, nf, c0, c1] = h; let o = 24;
const P = new Float32Array(a, o, nv * 3); o += nv * 12; const A = new Float32Array(a, o, nv * 5); o += nv * 20; const I = new Uint32Array(a, o, nf * 3); const w = [.05, .05, .05, .02, .02];
const [i0, e0] = S.simplifyWithAttributes(I, P, 3, A, 5, w, null, c0 * 3, e[0], []); const [i1, e1] = S.simplifyWithAttributes(I, P, 3, A, 5, w.map(x => x * .3), null, c1 * 3, e[1], []); const s = Buffer.alloc(8); s.writeUInt32LE(i0.length, 0); s.writeUInt32LE(i1.length, 4); fs.writeFileSync(`out-${process.argv[2]}.bin`, Buffer.concat([s, Buffer.from(i0.buffer, i0.byteOffset, i0.byteLength), Buffer.from(i1.buffer, i1.byteOffset, i1.byteLength)])); console.log(nf, '->', i0.length / 3, e0.toFixed(5), '/', i1.length / 3, e1.toFixed(5));"""


def garder(m, F, F1):
    u = np.unique(np.concatenate([F.ravel(), F1.ravel()])); inv = np.full(len(m.P), -1); inv[u] = np.arange(len(u)); return Maille(m.P[u], m.N[u], m.U[u], m.A[u], inv[F]), inv[F1], u


def ombrage(m, rayons=72, portee=230., s=None, n0=0):
    """l'ombre des creux ; les n0 premiers sommets (les grandes nappes) la lisent sur une grille régulière adoucie"""
    import trimesh
    T = trimesh.Trimesh(m.P, m.F, process=False); g = (1 + 5 ** .5) / 2; i = np.arange(rayons) + .5; z = np.sqrt(1 - i / rayons); a = 2 * np.pi * i / g; dome = np.stack([np.cos(a) * np.sqrt(1 - z**2), np.sin(a) * np.sqrt(1 - z**2), z], 1)
    def lancer(P, N):
        t = unit(np.cross(N, np.where(abs(N[:, :1]) > .9, [[0, 1., 0]], [[1., 0, 0]]))); b = np.cross(N, t); r = np.zeros(len(P)); O = P + N * 5.
        for d in dome: D = t * d[0] + b * d[1] + N * d[2]; loc, ir, _ = T.ray.intersects_location(O, D, multiple_hits=False); np.add.at(r, ir, np.clip(1 - np.linalg.norm(loc - O[ir], axis=1) / portee, 0, 1) ** .7)
        return 1 - r / rayons
    ao = np.ones(len(m.P)); ao[n0:] = lancer(m.P[n0:], m.N[n0:])
    if n0:
        reste = np.ones(n0, bool); x, y = m.A[:n0, 0] * s.LA - .5, m.A[:n0, 1] * s.HT - .5
        for (B, N, F_), c in zip(s.nappes_, s.cartes + s.sem):
            h, w = B.shape[:2]; pi, pj = np.linspace(0, h - 1, 44 if "sem" not in c.nom else 22).astype(int), np.linspace(0, w - 1, 190).astype(int); Q, M_ = B[pi][:, pj], N[pi][:, pj]; g_ = nd.gaussian_filter(lancer(Q.reshape(-1, 3), M_.reshape(-1, 3)).reshape(Q.shape[:2]), .8, mode="nearest"); y0, inv = s.pl[c.nom]; k = (y > y0 - 1) & (y < y0 + c.h) & reste; li = y[k] - y0; li = c.h - 1 - li if inv else li; ao[:n0][k] = nd.map_coordinates(g_, [li / (c.h - 1) * (g_.shape[0] - 1), x[k] / (c.w - 1) * (g_.shape[1] - 1)], order=1, mode="nearest")
    return ao


def ecrire(m, F1, ao, dest):
    """positions 16 bits, normales 8, uv de matière 16, uv d'image 16, ombrage 8, triangles (deux finesses) ; en différences, puis gzip"""
    P = np.stack([m.P[:, 0] / 1600 - .5, (830 - m.P[:, 1]) / 1600, m.P[:, 2] / 1600], 1); N = m.N * [1, -1, 1]; F0 = m.F[:, ::-1]; F1 = F1[:, ::-1]; o = np.concatenate([F0.ravel(), F1.ravel()]); _, pr = np.unique(o, return_index=True); od = o[np.sort(pr)]; inv = np.zeros(len(P), int); inv[od] = np.arange(len(od)); P, N, U, A, ao = P[od], N[od], m.U[od] / 1600, m.A[od], ao[od]; dif = lambda a, k: np.diff(a, axis=0, prepend=0).astype(np.int64) & k; b2 = lambda a: [(a & 255).astype(np.uint8).ravel("F"), (a >> 8 & 255).astype(np.uint8).ravel("F")]
    mn, ech = P.min(0), np.ptp(P, axis=0).max(); um, ue = U.min(0), np.ptp(U, axis=0).max(); q = lambda x, k: np.round(x * k).astype(np.int64); corps = b2(dif(q((P - mn) / ech, 65535), 65535)) + [dif(q(N, 127), 255).astype(np.uint8).ravel("F")] + b2(dif(q((U - um) / ue, 65535), 65535)) + b2(dif(q(A, 65535), 65535)) + [dif(q(ao, 255), 255).astype(np.uint8)]
    for F in (F0, F1): i = inv[F].ravel(); di = np.diff(i, prepend=0); z = np.where(di >= 0, 2 * di, -2 * di - 1); corps += [(z >> 8 * k & 255).astype(np.uint8) for k in range(3)]
    t = json.dumps({"n": len(P), "i": [F0.size, F1.size], "min": mn.tolist(), "ech": float(ech), "uv": [float(um[0]), float(um[1]), float(ue)]}).encode(); b = struct.pack("<I", len(t)) + t + gzip.compress(np.concatenate(corps).tobytes(), 9); Path(dest).write_bytes(b); return len(b)


RELIEF = 26.      # px : l'étendue du relief dans l'image (de -10 à +16)


def images(s, dest):
    CO = np.ones((s.HT, s.LA, 3), F32) * .5; RE = np.zeros((s.HT, s.LA), F32); MA = np.zeros((s.HT, s.LA), np.uint8)
    for c in s.cartes + s.sem + ([s.cl] if s.langue_ else []):
        y, inv = s.pl[c.nom]; g = (lambda a: a[::-1]) if inv else (lambda a: a); CO[y:y + c.h, :c.w] = g(c.C); RE[y:y + c.h, :c.w] = g(c.H); MA[y:y + c.h, :c.w] = g(c.M)
    for x, y, a, k in getattr(s, "vign", []): CO[y:y + a.shape[0], x:x + a.shape[1]] = a; MA[y:y + a.shape[0], x:x + a.shape[1]] = k
    n = 32 // s.f
    for (coul, mat), k in s.pal.items(): y = s.pl["palette"][0]; CO[y:y + n, k * n:(k + 1) * n] = lit(coul); MA[y:y + n, k * n:(k + 1) * n] = MAT[mat]
    d = Path(dest); d.mkdir(parents=True, exist_ok=True); im = Image.fromarray(np.round(np.clip(CO, 0, 1) * 255).astype(np.uint8)); r8 = np.round(np.clip((RE + 10) / RELIEF, 0, 1) * 255).astype(np.uint8); rm = Image.fromarray(np.dstack([r8, MA * 16, np.zeros_like(r8)])); t = []
    for nom, k in (("hd", 1), ("", 2)):
        if s.f == 2 and nom == "hd": continue
        k = k if s.f == 1 else 1; a = im if k == 1 else im.resize((im.width // 2, im.height // 2), Image.LANCZOS); b = rm if k == 1 else Image.merge("RGB", [rm.getchannel(0).resize(a.size, Image.BOX), rm.getchannel(1).resize(a.size, Image.NEAREST), rm.getchannel(2).resize(a.size, Image.NEAREST)]); f1, f2 = d / f"couleur{'-' + nom if nom else ''}.webp", d / f"relief{'-' + nom if nom else ''}.webp"; a.save(f1, quality=90, method=5); b.save(f2, lossless=True, quality=80, method=4); t += [f1.stat().st_size // 1024, f2.stat().st_size // 1024]
    return im.size, t


def charger(nom):
    f = C / "_outils/modeles" / f"{nom}.py"; sys.path.insert(0, str(f.parent)); sys.path.insert(0, str(C / "_outils")); sp = importlib.util.spec_from_file_location(nom.replace("-", "_"), f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m


def fabriquer(nom, vite=False):
    t0 = time.time(); m = charger(nom); s = Chaussure(m.M, vite); t1 = time.time(); gros, fins = s.construire(m.peindre); t2 = time.time(); F, F1, msg = alleger(gros, m.M.get("triangles", 30000), cle=nom); g, G1, u = garder(gros, F, F1); t3 = time.time(); f = cat(fins); tout = cat([g, f]); L1 = np.concatenate([G1, f.F + len(g.P)]); ao = ombrage(tout, 40 if vite else 72, s=s, n0=int((u < s.n_nappes).sum())); d = C / "site/assets/3d" / nom; dim, poids = images(s, d); k = ecrire(tout, L1, ao, d / "forme.bin"); print(f"{nom} : {len(tout.F)} triangles ({len(f.F)} fins, léger {len(L1)}), forme {k // 1024} Ko, images {dim} {poids} Ko | {msg} | forme {t1 - t0:.0f} s, pièces {t2 - t1:.0f} s, allège {t3 - t2:.0f} s, ombre {time.time() - t3:.0f} s", flush=True); return s, tout


if __name__ == "__main__": fabriquer(sys.argv[1], "--vite" in sys.argv)
