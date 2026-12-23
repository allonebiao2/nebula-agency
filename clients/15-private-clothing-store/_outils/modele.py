# -*- coding: utf-8 -*-
"""PCS. · LA PAIRE CONSTRUITE PIÈCE PAR PIÈCE (plus rien d'une IA) : semelle, chausson, col, cage ajourée, blocs, lettres brodées,
languettes du talon, lacets. Les cotes viennent d'une vue de profil pure (1 600 px = la longueur) : 1 unité = la longueur de la chaussure.

    python modele.py forme.glb          écrit le pied droit (HUE) pour l'atelier
Repère : x = la longueur (pointe vers +x), y = la hauteur, z = la largeur (extérieur du pied droit vers +z)."""
import json, struct, sys
from pathlib import Path
import cv2
import numpy as np
from scipy import ndimage as nd
from scipy.interpolate import PchipInterpolator as Pch, CubicSpline, splev, splprep
from scipy.spatial import Delaunay, cKDTree
from skimage import measure

sys.stdout.reconfigure(encoding="utf-8")
C = Path(__file__).resolve().parents[1]
X = lambda p: (np.asarray(p, float) - 800) / 1600
Y = lambda p: (830 - np.asarray(p, float)) / 1600
px = lambda x: np.asarray(x) * 1600 + 800
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-12)
pas = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((np.asarray(x, float) - a) / (b - a), 0, 1))


def courbe(pts, conv=Y, ext=False):
    p = np.array(pts, float); f = Pch(X(p[:, 0]), conv(p[:, 1])); lo, hi = X(p[0, 0]), X(p[-1, 0]); return lambda x: f(np.clip(x, lo, hi))


def longueur(P):
    return np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])


# ── les lignes de la semelle
y_bas = courbe([(0, 790), (30, 803), (150, 818), (330, 826), (600, 830), (900, 830), (1100, 826), (1250, 812), (1350, 795), (1450, 766), (1520, 735), (1570, 700), (1600, 668)])
y_gom = courbe([(0, 774), (60, 786), (160, 797), (330, 808), (600, 815), (900, 815), (1100, 808), (1250, 793), (1350, 775), (1400, 762), (1470, 738), (1540, 707), (1585, 672), (1600, 650)])
y_haut = courbe([(0, 640), (78, 632), (170, 640), (340, 648), (580, 654), (700, 665), (850, 690), (970, 706), (1100, 712), (1300, 708), (1400, 697), (1480, 681), (1540, 658), (1575, 634), (1600, 614)])


def empreinte(N=420):
    """Le contour de la semelle vue de dessous, relevé sur la photo, corrigé de la perspective ; part de la pointe, tourne par l'extérieur."""
    lat = [(330, 345), (350, 303), (400, 270), (450, 252), (520, 245), (600, 240), (700, 233), (800, 214), (900, 193), (1000, 177), (1075, 174), (1150, 181), (1220, 203), (1290, 240), (1350, 283), (1395, 340)]
    med = [(330, 478), (350, 522), (400, 573), (450, 594), (520, 602), (600, 598), (700, 580), (800, 563), (850, 562), (900, 568), (1000, 592), (1075, 604), (1150, 604), (1220, 594), (1290, 565), (1350, 518), (1395, 455)]
    c = lambda y, x: ((y - 323) / 1089 - .5, (400 - x) / 1089 * .93 * (.93 + .07 * (y - 323) / 1089))
    P = np.array([c(1412, 396)] + [c(*p) for p in lat[::-1]] + [c(323, 412)] + [c(*p) for p in med]); P = np.vstack([P, P[:1]])
    t, _ = splprep(P.T, s=2.5e-5, per=1); E = np.array(splev(np.linspace(0, 1, 4000), t)).T; L = longueur(E); E = np.stack([np.interp(np.linspace(0, L[-1], N, endpoint=False), L, E[:, k]) for k in (0, 1)], 1)
    E[:, 0] = (E[:, 0] - E[:, 0].min()) / np.ptp(E[:, 0]) - .5; E = np.roll(E, -int(E[:, 0].argmax()), 0)
    d = np.roll(E, -1, 0) - np.roll(E, 1, 0); n = unit(np.stack([-d[:, 1], d[:, 0]], 1)); n *= np.sign((n * (E - E.mean(0))).sum(1).mean()); n = unit(nd.gaussian_filter1d(n, 3, axis=0, mode="wrap")); return E, n


E, EN = empreinte(); NE = len(E)
retrait = .012 + .034 * np.clip(-EN[:, 0], 0, 1) ** 1.5 + .012 * pas(-.05, -.32, E[:, 0]) - .0085 * np.clip(EN[:, 0], 0, 1) ** 2
_o = np.argsort(E[:, 0]); _lat = E[:, 1] > np.interp(E[:, 0], [-.5, .5], [-.02, .0])
_xs = np.linspace(-.46, .46, 60); _mil = [(np.interp(x, *E[_lat][np.argsort(E[_lat, 0])].T) + np.interp(x, *E[~_lat][np.argsort(E[~_lat, 0])].T)) / 2 for x in _xs]
milieu = lambda x: np.interp(x, _xs, nd.gaussian_filter1d(_mil, 4))


class Piece:
    """Une pièce : sommets, faces, uv, matière. Les normales se calculent en soudant les sommets confondus."""
    def __init__(s, nom, P, F, uv=None, ao=None): s.nom, s.P, s.F, s.uv, s.ao, s.N = nom, np.asarray(P, float), np.asarray(F, int), uv, ao, None

    def normales(s, soude=1e-5, sauf=None):
        _, c = np.unique(np.round(s.P / soude).astype(np.int64), axis=0, return_inverse=True); c = c.reshape(-1); f = s.P[s.F]; fn = np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0]); a = np.zeros((c.max() + 1, 3)); fn = fn if sauf is None else fn * ~sauf[:, None]
        for k in range(3): np.add.at(a, c[s.F[:, k]], fn)
        s.N = unit(a[c]); return s


def grille(P, ferme=False):
    """faces d'une nappe (i, j) ; ferme = la première ligne suit la dernière"""
    n, m = P.shape[:2]; i, j = np.meshgrid(np.arange(n if ferme else n - 1), np.arange(m - 1), indexing="ij"); a = i * m + j; b = (i + 1) % n * m + j; return np.concatenate([np.stack([a, b, b + 1], -1).reshape(-1, 3), np.stack([a, b + 1, a + 1], -1).reshape(-1, 3)])


def vers_dehors(p, centre=(0, .1, 0)):
    p.normales()
    if ((p.P - np.array(centre)) * p.N).sum(1).mean() < 0: p.F = p.F[:, ::-1]; p.normales()
    return p


def semelle():
    ring = lambda off, y: np.stack([E[:, 0] + EN[:, 0] * off, y(np.clip(E[:, 0] + EN[:, 0] * off, -.5, .5)), E[:, 1] + EN[:, 1] * off], 1)
    go = lambda x: np.minimum(y_gom(x), y_haut(x) - .012); L = longueur(np.vstack([E, E[:1]]))[:-1]; un = np.ones(NE)
    # la gomme : dessous, arête, flanc, petite gorge
    dess = [np.stack([np.clip(E[:, 0], -.40, .42) * (1 - k) + (E[:, 0] - EN[:, 0] * .034) * k, 0 * un, milieu(np.clip(E[:, 0], -.40, .42)) * (1 - k) + E[:, 1] * k], 1) for k in (0, .3, .55, .75, .9)]
    for d in dess: d[:, 1] = y_bas(d[:, 0]) + .001
    bout = np.clip(EN[:, 0], 0, 1) ** 2
    ro, ry = .009 + .024 * bout, .0055 + .011 * bout
    R = dess + [ring(-ro * (1 - np.sin(q)), lambda x, q=q: np.minimum(y_bas(x) + ry * (1 - np.cos(q)), go(x) - .0035)) for q in np.linspace(0, np.pi / 2, 6)] + [ring(0 * un, lambda x: go(x) - .003), ring(-.0006 * un, lambda x: go(x) - .0009), ring(-.004 * un, go)]
    P = np.stack(R, 1); g = Piece("gomme", P.reshape(-1, 3), grille(P, True), np.stack([P[..., 0], P[..., 2]], -1).reshape(-1, 2)); vers_dehors(g, (0, .03, 0))
    # la mousse : elle gonfle un peu, rentre vers le haut, et passe sous le chausson
    R = [ring(-.004 * un, go)]; V = [0]
    for w in np.linspace(0, 1, 13): R.append(ring(.0075 * np.sin(np.pi * w ** .85) - retrait * w ** (2.1 - .95 * np.clip(-EN[:, 0], 0, 1)), lambda x, w=w: go(x) + .003 + (y_haut(x) - go(x) - .003) * (1 - (1 - w) ** 1.15)))
    R += [ring(-retrait - .003, lambda x: y_haut(x) + .0012), ring(-retrait - .008, lambda x: y_haut(x) + .0004), ring(-retrait - .03, lambda x: y_haut(x) - .012)]
    P = np.stack(R, 1); P = np.concatenate([P, P[:1]], 0); haut = np.concatenate([np.zeros((len(P), 1)), np.cumsum(np.linalg.norm(np.diff(P, axis=1), axis=2), 1)], 1); Lf = np.append(L, L[-1] + np.linalg.norm(E[0] - E[-1])); tour = np.round(Lf[-1] / .2) * .2
    m = Piece("mousse", P.reshape(-1, 3), grille(P), np.stack([np.repeat((Lf / Lf[-1] * tour)[:, None], P.shape[1], 1), haut], -1).reshape(-1, 2)); return [g, vers_dehors(m, (0, .06, 0))]


# ── le chausson : pour chaque ligne, un point B au bord de la semelle et un point T sur l'arête du dessus (puis le bord du col)
ARETE = [(1577, 628), (1573, 604), (1558, 584), (1530, 568), (1490, 555), (1450, 542), (1400, 524), (1300, 490), (1230, 468), (1150, 442), (1040, 397), (960, 353), (900, 318), (830, 272), (775, 232), (720, 186), (680, 146), (650, 107), (620, 66), (592, 32), (570, 12), (550, 3)]
COL = [(550, 3, 0), (532, 9, .036), (510, 32, .066), (488, 78, .087), (476, 125, .098), (480, 170, .105), (492, 212, .110), (494, 248, .113), (474, 277, .116), (437, 293, .117), (390, 300, .116), (335, 293, .112), (290, 277, .106), (260, 252, .100), (247, 215, .094), (238, 182, .086), (222, 157, .070), (200, 144, .048), (180, 139, .024), (172, 138, 0)]
NA, NV = 240, 30


def arete_haute():
    """T(a) pour le côté extérieur, avec la direction d'arrivée de la maille en T"""
    A = np.array([(X(x), Y(y), 0) for x, y in ARETE]); K = np.array([(X(x), Y(y), z) for x, y, z in COL]); P = np.vstack([A, K[1:]]); n1 = len(A) - 1
    l = longueur(P); fin = np.linspace(0, l[-1], 3000)
    f1, f2 = CubicSpline(l[:n1 + 1], A), CubicSpline(l[n1:], K, bc_type=((1, (0, 0, 1.)), (1, (0, 0, -1.)))); Q = np.where((fin < l[n1])[:, None], f1(fin), f2(fin)); Q[fin < l[n1], 2] = 0
    dirs = [(0, (0, 0, -1)), (l[n1], (0, 0, -1)), (l[n1 + 1], (-.05, .45, -.9)), (l[n1 + 2], (-.15, .7, -.65)), (l[n1 + 3], (-.28, .85, -.4)), (l[n1 + 4], (-.38, .88, -.25)), (l[n1 + 6], (-.42, .88, -.15)), (l[n1 + 7], (-.35, .9, -.1)), (l[n1 + 8], (-.15, 1, -.08)), (l[n1 + 9], (0, 1, -.06)), (l[n1 + 13], (.05, 1, -.02)), (l[n1 + 16], (.02, 1, 0)), (l[-1], (0, 1, 0))]
    D = np.stack([np.interp(fin, [d[0] for d in dirs], [d[1][k] for d in dirs]) for k in range(3)], 1); return fin, Q, unit(D), l, n1


KP_ = lambda a, x: int((a <= x).sum()) - 1


def cotes():
    """les deux flancs : nappes [a, v, 3], l'extérieur puis l'intérieur"""
    fin, Q, D, l, n1 = arete_haute(); q = px(Q[:, 0]); av = fin <= l[n1]; rep = lambda x: np.interp(-x, -q[av], fin[av])
    B0 = np.stack([E[:, 0] - EN[:, 0] * (retrait + .004), 0 * retrait, E[:, 1] - EN[:, 1] * (retrait + .004)], 1); B0[:, 1] = y_haut(B0[:, 0]) - .007
    kt = int(B0[:, 0].argmin()); sorties = []
    # les lignes : (mesure sur T, abscisse de B)
    anc = [(0, None), (rep(1530), 1548), (rep(1400), 1440), (rep(1230), 1270), (rep(1040), 1085), (rep(900), 960), (rep(775), 850), (rep(680), 755), (rep(620), 695), (l[n1], 640), (l[n1 + 3], 604), (l[n1 + 5], 572), (l[n1 + 7], 528), (l[n1 + 8], 492), (l[n1 + 9], 448), (l[n1 + 10], 395), (l[n1 + 12], 290), (l[n1 + 15], 185), (l[n1 + 17], 118), (l[-1], None)]
    dens = np.interp(np.linspace(0, 1, 4000), [0, .03, .12, .3, 1], [3.2, 2.4, 1.2, 1, 1]); cum = np.cumsum(dens); cum = (cum - cum[0]) / (cum[-1] - cum[0]); a = np.interp(np.linspace(0, 1, NA), cum, np.linspace(0, l[-1], 4000))
    for cote in (1, -1):
        H = B0[:kt + 1] if cote > 0 else np.vstack([B0[kt:], B0[:1]])[::-1]; nH = EN[:kt + 1] if cote > 0 else np.vstack([EN[kt:], EN[:1]])[::-1]; lh = longueur(H); hx = px(H[:, 0])
        lb = Pch([t for t, _ in anc], [0 if i == 0 else lh[-1] if x is None else np.interp(-x, -hx, lh) for i, (_, x) in enumerate(anc)])(a)
        B = np.stack([np.interp(lb, lh, H[:, k]) for k in range(3)], 1); n = unit(np.stack([np.interp(lb, lh, nH[:, k]) for k in (0, 1)], 1))
        T = np.stack([np.interp(a, fin, Q[:, k]) for k in range(3)], 1); d = np.stack([np.interp(a, fin, D[:, k]) for k in range(3)], 1); xb = px(B[:, 0])
        cz = np.interp(xb, [78, 300, 600, 900, 1577], [B0[kt, 2], -.018, -.008, .004, B0[0, 2]]); T[:, 2] = cote * T[:, 2] + cz; d[:, 2] *= cote
        ch = np.linalg.norm(T - B, axis=1); gonfle = np.interp(xb, [78, 200, 400, 700, 900, 1150, 1400, 1577], [.10, .10, .02, .02, .16, .30, .42, .55]) * (1 if cote > 0 else np.interp(xb, [400, 700, 950, 1200], [1, .4, .8, 1]))
        mB = np.stack([n[:, 0] * gonfle, np.interp(xb, [78, 700, 1200, 1577], [1, 1, .9, .8]), n[:, 1] * gonfle], 1) * ch[:, None]
        mT = unit(d) * (ch * np.interp(a, [0, rep(1400), rep(1040), rep(775), l[n1], l[n1 + 4], l[-1]], [1.15, 1.1, 1.15, 1.15, .95, .55, .9]))[:, None]
        v = np.linspace(0, 1, NV)[None, :, None]; h = (2 * v**3 - 3 * v**2 + 1) * B[:, None] + (v**3 - 2 * v**2 + v) * mB[:, None] + (3 * v**2 - 2 * v**3) * T[:, None] + (v**3 - v**2) * mT[:, None]
        # le talon : la photo le montre plus creusé au milieu, droit en haut ; les flancs se pincent sous le col
        w = v[..., 0]; tal = np.exp(-((xb - 78) / 130) ** 2)[:, None]; h[..., 0] += tal * .010 * np.sin(np.pi * w) * pas(.15, .8, w)
        h[0] = B[0] + (T[0] - B[0]) * v[0]
        # autour de la languette, la maille se tend comme un tissu : on relâche la nappe, bords tenus
        w = (pas(KP_(a, l[n1]) - 34, KP_(a, l[n1]) - 8, np.arange(NA)) * pas(KP_(a, l[n1]) + 92, KP_(a, l[n1]) + 60, np.arange(NA)))[:, None, None]
        for _ in range(420): h[1:-1, 1:-1] += w[1:-1] * .5 * ((h[:-2, 1:-1] + h[2:, 1:-1] + h[1:-1, :-2] + h[1:-1, 2:]) / 4 - h[1:-1, 1:-1]); arr_ = slice(1, KP_(a, l[n1]) + 1); r_ = (np.abs(h[arr_, -2, 2] - h[arr_, -1, 2]) / np.maximum(np.abs(h[arr_, -3, 2] - h[arr_, -1, 2]), 1e-6))[:, None] ** 2; h[arr_, -2, :2] += w[arr_, 0] * (h[arr_, -1, :2] - (h[arr_, -1, :2] - h[arr_, -3, :2]) * np.minimum(r_, .6) - h[arr_, -2, :2])
        sorties.append(h)
    # les deux flancs partagent la même arête et la même ligne de talon
    s0, s1 = sorties; m = (s0[:, -1] + s1[:, -1]) / 2; k = a <= l[n1]; s0[k, -1] = s1[k, -1] = m[k]; s0[-1] = s1[-1] = (s0[-1] + s1[-1]) / 2; s0[0] = s1[0] = (s0[0] + s1[0]) / 2
    for S in (s0, s1): S[:, 0, 1] -= .009; S[:, 1, 1] -= .002
    return s0, s1, int(k.sum()) - 1


F0, F1, KP = cotes()


DN = lambda S: vers_dehors(Piece("", S.reshape(-1, 3), grille(S)), (0, .12, 0)).N.reshape(S.shape)
N0, N1 = DN(F0), DN(F1)


def chausson():
    """la maille : u, v en longueurs réelles. Devant, on mesure depuis l'arête. Derrière les lacets, le tricot est tourné de 60 degrés pour
    suivre la languette : un tricot en nid d'abeille tourné de 60 degrés est le même, donc le talon reste droit. Le raccord passe sous le dernier brin."""
    pieces = []; A, Bh = np.array([-.5, .8660254]), np.array([-.8660254, -.5])
    for S, c in ((F0, 1), (F1, -1)):
        d = np.concatenate([np.zeros((NA, 1)), np.cumsum(np.linalg.norm(np.diff(S, axis=1), axis=2), 1)], 1); arete = longueur(S[:, -1]); bord = longueur(S[:, 0]); v = np.linspace(0, 1, NV)[None]; x = px(S[..., 0])
        i7 = int(np.argmin(abs(px(S[:KP + 1, -1, 0]) - 795))); ub = np.interp(X(795), S[::-1, 0, 0], bord[::-1]) - bord; avant = np.stack([(arete[i7] - arete)[:, None] * v + ub[:, None] * (1 - v), c * (d[:, -1:] - d)], -1)
        w = pas(330, 230, x); sx = S[..., 0] * (1 - w) + (X(795) + ub)[:, None] * w; R7 = S[i7, -1, :2]; q = np.stack([sx, S[..., 1]], -1) - R7; U, V = q @ A, q @ Bh; ar = S[i7 - 6:KP + 1, -1, :2] - R7; Vr = np.interp(U, ar @ A, ar @ Bh); V = V - Vr * (1 - pas(.05, .20, V))
        zc = np.interp(U, ar @ A, S[i7 - 6:KP + 1, -1, 2]); zz = np.abs(S[..., 2] - zc); k = pas(330, 450, x); arr = np.stack([-U, c * (np.maximum(V, 0) + .88 * (zz * k + .11 * (1 - k)))], -1)
        P, F = S.reshape(-1, 3), grille(S); ce = P[F].mean(1); cx, cy = px(ce[:, 0]), 830 - ce[:, 1] * 1600; derriere = cx < np.interp(cy, [40, 246, 585 if c > 0 else 591, 680], [900, 797, 594, 540]); m = F.max() + 1; F = np.where(derriere[:, None], F + m, F); UV = np.concatenate([avant.reshape(-1, 2), arr.reshape(-1, 2)]); garde, inv = np.unique(F, return_inverse=True)
        pieces.append(vers_dehors(Piece("maille", np.concatenate([P, P])[garde], inv.reshape(-1, 3), UV[garde]), (0, .12, 0)))
    return [joindre("maille", pieces, soude=True)]


def joindre(nom, l, soude=False):
    n = np.cumsum([0] + [len(p.P) for p in l]); q = Piece(nom, np.concatenate([p.P for p in l]), np.concatenate([p.F + n[i] for i, p in enumerate(l)]), None if l[0].uv is None else np.concatenate([p.uv for p in l]))
    if soude or any(p.N is None for p in l): q.normales()
    else: q.N = np.concatenate([p.N for p in l])
    return q


def boucle_col():
    """le tour de l'ouverture : de la pointe de la languette, par l'extérieur, le talon, puis l'intérieur"""
    i0 = list(range(KP, NA)); return [(F0, N0, i) for i in i0] + [(F1, N1, i) for i in i0[::-1][1:-1]]


def descendre(S, N, i, dist):
    """le point de la ligne i à la distance dist (perpendiculaire au bord) sous l'arête, et sa normale"""
    P = S[i][::-1]; l = longueur(P); t = unit(S[min(i + 1, NA - 1), -1] - S[max(i - 1, KP), -1]); d = unit(P[2] - P[0]); sn = max(.35, np.linalg.norm(np.cross(t, d))); q = np.asarray(dist) / sn
    return np.stack([np.interp(q, l, P[:, k]) for k in range(3)], -1), unit(np.stack([np.interp(q, l, N[i][::-1][:, k]) for k in range(3)], -1))


def col():
    """le biais côtelé qui borde l'ouverture : une bande dehors, le rouleau, une bande dedans ; puis la doublure et la semelle intérieure"""
    B = boucle_col(); T = np.array([S[i, -1] for S, N, i in B]); lis = lambda a, q: nd.gaussian_filter1d(a, q, axis=0, mode="wrap"); T = lis(T, .8); t = unit(lis(np.roll(T, -1, 0) - np.roll(T, 1, 0), 1.5))
    K = np.array([(X(x), Y(y), z) for x, y, z in COL]); lk = longueur(K); lk /= lk[-1]; m0 = NA - KP; la = longueur(T[:m0]); la /= la[-1]
    NK = np.array([(.57, .82, 0), (.5, .68, .5), (.3, .3, .9), (.15, .08, .98), (.06, 0, 1)] + [(0, 0, 1)] * 8 + [(-.1, 0, 1), (-.25, 0, .97), (-.45, 0, .9), (-.7, 0, .7), (-.88, 0, .45), (-.97, 0, .22), (-1, 0, 0)])
    n = np.stack([np.interp(la, lk, NK[:, k]) for k in range(3)], 1); n = np.vstack([n, (n * [1, 1, -1])[::-1][1:-1]]); n = unit(lis(n, 2)); n = unit(n - (n * t).sum(1, keepdims=True) * t); haut = np.cross(t, n); fond_ = np.array([S[i, -5] for S, N, i in B]); haut *= np.sign(((T - fond_) * haut).sum())
    dense = lambda S: nd.zoom(S, (3, 4, 1), order=1).reshape(-1, 3); arbre = cKDTree(np.concatenate([dense(F0[max(0, KP - 60):]), dense(F1[max(0, KP - 60):])])); DP = arbre.data
    G = []; dedans = [(.0262, -.0012), (.0256, .0034), (.0228, .0046), (.016, .0050), (.009, .0050), (.0035, .0040)]
    rond = [(.0035 - .0078 * np.sin(a), -.0040 + .0080 * np.cos(a)) for a in np.linspace(.25, np.pi - .25, 9)]; retour = [(.004, -.0125), (.010, -.0135), (.017, -.0135), (.023, -.0130), (.0262, -.0085)]
    prof = np.array(dedans + rond + retour)
    for d, e in prof:
        if d <= .0035 or e < 0 and d != .0262: G.append(T - haut * d + n * e); continue
        q = T - haut * d
        for _ in range(3): q = lis(DP[arbre.query(q)[1]], 1.5); q = q + haut * (((T - q) * haut).sum(1) - d)[:, None]
        G.append(q + n * e)
    G = np.stack(G, 1); G = lis(G, 1.); G = np.concatenate([G, G[:1]]); l = longueur(G[:, 8]); tt = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(prof, axis=0), axis=1))]); uv = np.stack([np.broadcast_to((l / l[-1] * round(l[-1] / .06) * .06)[:, None], G.shape[:2]), np.broadcast_to(tt / tt[-1], G.shape[:2])], -1)
    c = Piece("biais", G.reshape(-1, 3), grille(G), uv.reshape(-1, 2)).normales(); vrai = (c.N.reshape(G.shape)[:-1, 3] * n).sum(1).mean()
    if vrai < 0: c.F = c.F[:, ::-1]; c.normales()
    L = []; C3 = np.append(np.arange(0, NV - 1, 3), NV - 1)      # jusqu'à l'arête comprise, sinon on voit le jour au travers
    for S, N in ((F0, N0), (F1, N1)):
        N = nd.gaussian_filter(N, (3, 1.5, 0), mode="nearest"); N[:KP + 1, :, 2] *= np.interp(np.linspace(0, 1, NV), [.80, 1], [1, 0])[None]; N = unit(N)      # les deux moitiés se rejoignent sur l'arête
        i = np.arange(int(np.argmin(abs(px(S[:, -1, 0]) - 1500) + 1e3 * (np.arange(NA) > KP))), NA, 2); i = np.append(i, NA - 1) if i[-1] != NA - 1 else i; Q = S - N * np.interp(np.linspace(0, 1, NV), [0, .85, 1], [.0115, .0115, .0095])[None, :, None]; kq = np.interp(np.arange(NA), [KP + 6, KP + 34], [1, 0])[:, None]; Q[:, NV - 1] = Q[:, NV - 1] * kq + Q[:, NV - 3] * (1 - kq); Q = Q[i][:, C3]; q = Piece("doublure", Q.reshape(-1, 3), grille(Q), np.stack([Q[..., 0], Q[..., 1]], -1).reshape(-1, 2)).normales()
        if (q.N * N[i][:, C3].reshape(-1, 3)).sum() > 0: q.F = q.F[:, ::-1]; q.normales()
        L.append(q)
    x = np.linspace(X(135), X(1498), 60); ay = np.interp(x, F0[:KP + 1, -1, 0][np.argsort(F0[:KP + 1, -1, 0])], F0[:KP + 1, -1, 1][np.argsort(F0[:KP + 1, -1, 0])]); monte = .8 * pas(1330, 1498, px(x)) ** 2 * np.maximum(0, ay - y_haut(x) - .020); b = [np.interp(x, S[::-1, 0, 0], S[::-1, 0, 2]) - c * .013 for S, c in ((F0, 1), (F1, -1))]; P = np.stack([np.stack([x, y_haut(x) + .012 + monte * (1 - (2 * k - 1) ** 6), b[1] + (b[0] - b[1]) * k], 1) for k in np.linspace(0, 1, 13)], 1); fond = Piece("premiere", P.reshape(-1, 3), grille(P), np.stack([P[..., 0], P[..., 2]], -1).reshape(-1, 2)).normales()
    if fond.N[:, 1].mean() < 0: fond.F = fond.F[:, ::-1]; fond.normales()
    return [c, joindre("doublure", L), fond]


def languette_talon():
    """la pièce de cuir du talon, sous le biais, avec ses deux coins qui descendent"""
    B = boucle_col(); P = np.array([S[i, -1] for S, N, i in B]); l = longueur(P); k0 = NA - 1 - KP; g = l - l[k0]; bas = Pch([-.27, -.21, -.17, -.125, -.075, -.03, 0, .03, .075, .125, .17, .21, .27], [Y(v) for v in (318, 366, 394, 404, 380, 345, 337, 345, 380, 404, 394, 366, 318)]); G, uv = [], []
    for (S, N, i), t in zip(B, g):
        if abs(t) > .262: continue
        c = S[i][::-1]; L = longueur(c); y0 = np.interp(.020, L, c[:, 1]); yb = min(float(bas(t)), y0 - .001); fin = np.interp(-yb, -c[:30, 1], L[:30]); w = np.concatenate([np.linspace(0, .97, 13), [.985, 1, 1]]); q = .020 + (fin - .020) * w
        p = np.stack([np.interp(q, L, c[:, k]) for k in range(3)], 1); n = unit(np.stack([np.interp(q, L, N[i][::-1][:, k]) for k in range(3)], 1)); e = np.concatenate([.0026 * pas(.0215, .0285, q[:13]), [.0024, .0016, -.001]]); G.append(p + n * e[:, None]); uv.append(np.stack([np.full(len(q), t), q], 1))
    G = np.array(G); q = Piece("cuir", G.reshape(-1, 3), grille(G), np.array(uv).reshape(-1, 2)); return [vers_dehors(q, (0, .2, 0))]


# ── les coques : un dessin à plat (avec ses trous) posé sur un relief, avec une vraie épaisseur et des arêtes arrondies
PXC = 2.0     # points de dessin par pixel de la photo


def relief(axe, pieces, pas_=.0025, lissage=0., droit=0.):
    """la carte de hauteur vue de l'extérieur (z), de l'intérieur (-z) ou du dessus (y)"""
    u, v, w, sg = {"z": (0, 1, 2, 1), "-z": (0, 1, 2, -1), "y": (0, 2, 1, 1), "x": (2, 1, 0, 1)}[axe]; o = np.array({"y": (-.52, -.26), "x": (-.26, -.02)}.get(axe, (-.52, -.02))); dim = (int(1.04 / pas_), int(.56 / pas_)); Z = np.full(dim, -9.)
    import trimesh      # un vrai lancer de rayons par point de la carte : pas de marches d'escalier
    n = np.cumsum([0] + [len(p.P) for p in pieces]); T = trimesh.Trimesh(np.concatenate([p.P for p in pieces]), np.concatenate([p.F + n[i] for i, p in enumerate(pieces)]), process=False); g = np.stack(np.meshgrid(np.arange(dim[0]), np.arange(dim[1]), indexing="ij"), -1).reshape(-1, 2) * pas_ + o; O = np.zeros((len(g), 3)); O[:, u], O[:, v], O[:, w] = g[:, 0], g[:, 1], sg * 2.; d = np.zeros(3); d[w] = -sg
    loc, ir, _ = T.ray.intersects_location(O, np.repeat(d[None], len(O), 0), multiple_hits=False); Z.reshape(-1)[ir] = sg * loc[:, w]
    vide = Z < -8; Z[vide] = Z[tuple(nd.distance_transform_edt(vide, return_indices=True)[1])][vide]
    if lissage: Z = nd.gaussian_filter(nd.grey_dilation(Z, 5) if axe != "y" else Z, lissage / pas_)
    gx, gy = np.gradient(Z, pas_); carte = lambda C, p: nd.map_coordinates(C, ((np.asarray(p) - o) / pas_).T, order=1, mode="nearest")
    def f(p, h):
        z, a, b = carte(Z, p), carte(gx, p), carte(gy, p); n = unit(np.stack([-a * (1 - droit), -b * (1 - droit), np.ones(len(z))], 1)); q = np.concatenate([p, z[:, None]], 1) + n * np.asarray(h)[:, None]; r = np.zeros_like(q); r[:, u], r[:, v], r[:, w] = q[:, 0], q[:, 1], sg * q[:, 2]; return r
    return f


def coque(nom, plein, trous, pose, ep, rayon, dedans=.004, maille=.009, arrondi=3., relief_plus=None, fin=(), ech=1600., bord=.0046, noyer=False):
    """plein, trous : polygones en pixels de photo (ou en unités si ech = 1) ; pose(p, h) : du dessin vers l'espace"""
    tout = np.concatenate([np.array(p, float) for p in plein]); k = 2600 / 1600 * 1600 / ech; org = tout.min(0) - 12 / k * (ech / 1600) - 6 / k; t = ((np.ptp(tout, axis=0) + 24 / k) * k + 24).astype(int); M = np.zeros((t[1], t[0]), np.uint8)
    d = lambda p: np.round((np.array(p, float) - org) * k * 16).astype(np.int32)
    cv2.fillPoly(M, [d(p) for p in plein], 255, cv2.LINE_AA, 4); Mo = M.copy()
    for h in trous: cv2.fillPoly(M, [d(h)], 0, cv2.LINE_AA, 4)
    sdf = lambda m: (lambda b: cv2.distanceTransform((b > .5).astype(np.uint8), cv2.DIST_L2, 5) - cv2.distanceTransform((b <= .5).astype(np.uint8), cv2.DIST_L2, 5))(cv2.GaussianBlur(m.astype(np.float32) / 255, (0, 0), arrondi * k * 1600 / ech / 1.625 if ech == 1600 else arrondi))
    D, Dx = nd.gaussian_filter(sdf(M), 1.), sdf(Mo); u = 1 / (k * ech)      # une unité de carte, en longueur de chaussure
    r = rayon / u; inter = lambda C, p: nd.map_coordinates(C, p.T[::-1], order=1, mode="nearest"); Dl = cv2.GaussianBlur(D, (0, 0), max(1.2, r * .5)); gy, gx = np.gradient(Dl)
    vraie = lambda p: (p / k + org); ab = lambda p: np.stack([X(vraie(p)[:, 0]), Y(vraie(p)[:, 1])], 1) if ech == 1600 else vraie(p)
    plus = lambda p, h: h if relief_plus is None else h + relief_plus(vraie(p), inter(Dx, p) * u)
    prof = [(0, -dedans), (0, ep - rayon)] + [(r * (1 - np.cos(a)), ep - rayon + rayon * np.sin(a)) for a in np.linspace(0, np.pi / 2, 4)[1:]] + [(r + .0016 / u, ep)]; r2 = r + .0016 / u; tot, F, uv, dernier, n = [], [], [], [], 0
    dehors = lambda f, nn: (np.cross(f[:, 1] - f[:, 0], f[:, 2] - f[:, 0]) * nn).sum(1) < 0
    for c in measure.find_contours(D, 0.):
        l = longueur(c)
        if l[-1] * u < .012: continue
        fine = lambda c: np.max([inter(D, c + unit(np.stack([inter(gx, c), inter(gy, c)], 1)) * w) for w in np.linspace(.2, 1.3, 12) * r2], 0)
        s_ = np.linspace(0, l[-1], max(60, int(l[-1] * u / .001)), endpoint=False); c = np.stack([np.interp(s_, l, c[:, 1]), np.interp(s_, l, c[:, 0])], 1); esp = nd.gaussian_filter1d(np.clip(fine(c) * 1.25 * u, .0014, bord), 3, mode="wrap"); cu = np.concatenate([[0], np.cumsum(1 / esp)]); m = max(14, int(round(cu[-1] * l[-1] * u / len(c)))); q_ = np.interp(np.linspace(0, cu[-1], m, endpoint=False), cu, np.arange(len(c) + 1)); cc = np.vstack([c, c[:1]]); c = np.stack([np.interp(q_, np.arange(len(cc)), cc[:, e]) for e in (0, 1)], 1); c = nd.gaussian_filter1d(c, .6, axis=0, mode="wrap")
        g = unit(np.stack([inter(gx, c), inter(gy, c)], 1)); g = unit(nd.gaussian_filter1d(g, .8, axis=0, mode="wrap")); borne = nd.gaussian_filter1d(np.minimum(1, nd.minimum_filter1d(fine(c), 3, mode="wrap") * .80 / r2), 1., mode="wrap")[:, None]; i = np.arange(m); s2 = (i + 1) % m
        for q, (dd, h) in enumerate(prof):
            p = c + g * dd * borne; H = np.full(m, h); H = plus(p, H) if (q >= 2 or noyer) and relief_plus is not None else H; tot.append(pose(ab(p), H)); uv.append(ab(p))
            if q:
                a = n + (q - 1) * m; f1, f2 = np.stack([a + i, a + s2, a + m + s2], 1), np.stack([a + i, a + m + s2, a + m + i], 1); V = np.concatenate([tot[-2], tot[-1]]); vers = pose(ab(c - g * 2), np.full(m, h)) - pose(ab(c), np.full(m, h)) + (pose(ab(c), np.full(m, 1.)) - pose(ab(c), np.zeros(m))) * (.0 if q < 2 else .004)
                f_ = np.concatenate([f1, f2]); mal = dehors(V[f_ - a], np.concatenate([vers, vers])); mal[:] = mal.mean() > .5; f_[mal] = f_[mal][:, ::-1]; F.append(f_)
        dernier.append((c + g * r2 * borne, n + (len(prof) - 1) * m + i, int(inter(D, c - g * 3).mean() > inter(D, c + g * 3).mean() or cv2.contourArea(c.astype(np.float32)) < .5 * max(cv2.contourArea(k_.astype(np.float32)[:, ::-1]) for k_ in measure.find_contours(D, 0.)) and inter(Dx, c).mean() > 2))); n += len(prof) * m
    pts = np.concatenate([d_[0] for d_ in dernier]); ids = np.concatenate([d_[1] for d_ in dernier])
    g = np.stack(np.meshgrid(np.arange(0, M.shape[1], maille / u), np.arange(0, M.shape[0], maille / u * .866)), -1); g[1::2, :, 0] += maille / u / 2; g = g.reshape(-1, 2)
    if len(fin): fi = np.concatenate([d(f).reshape(-1, 2) / 16. for f in fin]); g = np.concatenate([g[cKDTree(fi).query(g)[0] > maille / u * .6], fi])
    g = g[(inter(D, g) > r2 * .9) & (cKDTree(pts).query(g)[0] > min(maille, .008) / u * .5)]; P2 = np.concatenate([pts, g]); ids = np.concatenate([ids, n + np.arange(len(g))]); dl = Delaunay(P2).simplices; fz = 8; de = np.zeros((M.shape[0] * 2, M.shape[1] * 2), np.uint8); [cv2.fillPoly(de, [np.round(d_[0] * 2 * 2 ** fz).astype(np.int32)], 0 if trou else 255, cv2.LINE_8, fz) for trou in (0, 1) for d_ in dernier if d_[2] == trou]; dl = dl[nd.map_coordinates(de.astype(np.float32), P2[dl].mean(1).T[::-1] * 2, order=0) > 127]; a3 = P2[dl]; aire = (a3[:, 1, 0] - a3[:, 0, 0]) * (a3[:, 2, 1] - a3[:, 0, 1]) - (a3[:, 1, 1] - a3[:, 0, 1]) * (a3[:, 2, 0] - a3[:, 0, 0]); dl = dl[abs(aire) > 1e-2]; a3 = P2[dl]; cotes_ = np.linalg.norm(a3 - np.roll(a3, 1, 1), axis=2).max(1); mince = (np.abs((a3[:, 1, 0] - a3[:, 0, 0]) * (a3[:, 2, 1] - a3[:, 0, 1]) - (a3[:, 1, 1] - a3[:, 0, 1]) * (a3[:, 2, 0] - a3[:, 0, 0])) / cotes_**2 < .12) & (dl < len(pts)).all(1); polys = [(d_[0].astype(np.float32), d_[2]) for d_ in dernier]; dans = lambda c: any(cv2.pointPolygonTest(q, c, False) > 0 for q, t in polys if not t) and not any(cv2.pointPolygonTest(q, c, False) > 0 for q, t in polys if t); garde = np.ones(len(dl), bool); garde[mince] = [dans((float(c[0]), float(c[1]))) for c in a3[mince].mean(1)]; dl, mince = dl[garde], mince[garde]
    if len(g): tot.append(pose(ab(g), plus(g, np.full(len(g), float(ep))))); uv.append(ab(g))
    P = np.concatenate(tot); f = ids[dl]; hx = pose(ab(P2[:1]), [1.])[0] - pose(ab(P2[:1]), [0.])[0]; mal = dehors(P[f], hx); f[mal] = f[mal][:, ::-1]; return Piece(nom, P, np.concatenate(F + [f]), np.concatenate(uv)).normales(sauf=np.concatenate([np.zeros(sum(len(x) for x in F), bool), mince]))


CAGE = [(180, 607), (205, 583), (240, 556), (300, 522), (380, 482), (450, 450), (490, 431), (512, 425), (532, 429), (552, 447), (590, 485), (632, 528), (660, 541), (740, 563), (850, 596), (950, 632), (1010, 654), (1060, 664), (1150, 674), (1250, 686), (1306, 694), (1306, 716), (1200, 716), (1060, 716), (975, 703), (900, 692), (800, 679), (700, 668), (640, 660), (575, 655), (560, 700), (300, 700), (176, 690), (170, 640)]
TROUS = [[(485, 470), (497, 452), (520, 454), (530, 474), (520, 489), (500, 485)],
    [(408, 502), (420, 488), (440, 483), (458, 490), (452, 514), (445, 516), (415, 508)], [(470, 500), (476, 494), (508, 500), (514, 507), (508, 530), (500, 531), (468, 520)], [(530, 517), (540, 510), (570, 520), (566, 545), (556, 546), (526, 535)],
    [(326, 541), (350, 528), (378, 519), (381, 524), (370, 547), (362, 549)], [(392, 526), (398, 522), (432, 530), (438, 536), (430, 559), (424, 561), (390, 552), (386, 546)], [(456, 540), (462, 537), (495, 547), (499, 554), (490, 573), (482, 574), (452, 563), (449, 557)], [(518, 556), (524, 552), (552, 562), (558, 569), (550, 586), (542, 587), (514, 576), (511, 570)], [(576, 572), (582, 567), (612, 579), (617, 586), (610, 603), (602, 604), (574, 592), (571, 586)],
    [(262, 579), (280, 565), (297, 555), (287, 581)], [(312, 559), (318, 553), (350, 560), (356, 566), (348, 585), (342, 587), (308, 582), (304, 576)], [(375, 568), (380, 564), (416, 572), (421, 579), (414, 591), (408, 592), (371, 586), (367, 581)], [(442, 577), (478, 584), (483, 590), (478, 597), (441, 593), (437, 587)], [(502, 588), (522, 590), (549, 600), (543, 606), (502, 600)],
    [(634, 588), (640, 584), (674, 594), (679, 600), (672, 615), (665, 617), (633, 606), (631, 601)], [(700, 605), (706, 603), (738, 612), (743, 618), (736, 633), (728, 634), (697, 622), (693, 617)], [(762, 625), (768, 621), (800, 631), (804, 637), (798, 648), (790, 649), (759, 640), (757, 635)], [(820, 640), (826, 637), (862, 649), (869, 656), (862, 665), (855, 665), (821, 656), (817, 650)],
    [(568, 605), (580, 604), (606, 617), (609, 624), (600, 632), (590, 628), (574, 616)], [(628, 622), (634, 620), (664, 632), (669, 638), (660, 644), (650, 642), (625, 632), (623, 627)], [(689, 637), (728, 647), (733, 652), (725, 657), (689, 650), (684, 643)], [(754, 651), (793, 660), (788, 666), (755, 660)]]
BLOC_AR = [(190, 604), (206, 603), (558, 628), (570, 634), (581, 762), (574, 775), (560, 775), (162, 757), (150, 747), (152, 735), (180, 618)]
BLOC_AV = [(990, 684), (1286, 692), (1303, 699), (1318, 742), (1312, 752), (1296, 755), (970, 784), (956, 780), (954, 768), (973, 696)]
# le côté intérieur : une cage plus courte et un seul bloc
CAGE_I = [(168, 625), (186, 588), (230, 556), (300, 518), (370, 484), (430, 460), (486, 452), (530, 462), (560, 480), (640, 505), (730, 533), (816, 560), (890, 592), (950, 632), (985, 672), (978, 704), (900, 692), (800, 679), (700, 668), (640, 660), (575, 655), (560, 700), (300, 700), (176, 690), (166, 650)]
TROUS_I = [[(x + dx, y + dy) for x, y in t] for t, dx, dy in ([(t, 0, 16) for t in TROUS[:3]] + [([(526, 520), (536, 514), (566, 524), (562, 549), (552, 550), (522, 539)], 0, 6)] + [(t, 0, 6) for t in TROUS[4:9]] + [(t, 0, 3) for t in TROUS[9:14]] + [(t, 0, -4) for t in TROUS[14:18]] + [(t, 0, 0) for t in TROUS[18:22]])]


def armature():
    corps = CORPS; r = []
    nerf = lambda a, b, l, h: (lambda p, d: h * np.exp(-(np.abs((p[:, 1] - a[1]) - (b[1] - a[1]) / (b[0] - a[0]) * (p[:, 0] - a[0])) / l) ** 2.4) * pas(a[0] - 6, a[0] + 4, p[:, 0]) * pas(b[0] + 6, b[0] - 4, p[:, 0]))
    ligne = lambda a, b, e: [(x, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) + o) for x in np.arange(a[0] - 8, b[0] + 8, 9) for o in e]
    cadre = lambda p, d: .0016 * (1 - pas(.0075, .0125, d)) * (p[:, 1] < 600)
    for axe, cage, tr, blocs in (("z", CAGE, TROUS, (BLOC_AR, BLOC_AV)), ("-z", CAGE_I, TROUS_I, (BLOC_AR,))):
        pose = relief(axe, corps, lissage=.013); r.append(coque("cage", [cage], tr, pose, .0068, .0022, dedans=.006, maille=.011, arrondi=2.2, relief_plus=cadre)); dur = relief(axe, corps, lissage=.02, droit=.9)
        for b, (a, c) in zip(blocs, (((192, 682), (542, 706)), ((990, 744), (1292, 722)))): r.append(coque("bloc", [b], [], dur, .0165, .0042, dedans=.014, maille=.011, arrondi=2.6, relief_plus=nerf(a, c, 4.2, .0017), fin=[ligne(a, c, (-11, -7, -4, -1.5, 1.5, 4, 7, 11))]))
    return [joindre("cage", [p for p in r if p.nom == "cage"]), joindre("bloc", [p for p in r if p.nom == "bloc"])]


def pare_pierre():
    """la gomme qui remonte sur la pointe et se fond dans la semelle"""
    c = float(E[0, 1]); h = [(-.086, 648), (-.074, 624), (-.061, 594), (-.040, 577), (0, 565), (.040, 577), (.061, 594), (.074, 624), (.086, 648), (.07, 657), (0, 659), (-.07, 657)]; f = np.array([(z + c, Y(y)) for z, y in h]); q = splev(np.linspace(0, 1, 120), splprep(np.vstack([f, f[:1]]).T, s=0, per=1, k=3)[0]); return coque("pointe", [np.array(q).T], [], relief("x", CORPS, lissage=.0065), .0036, .0024, dedans=.012, maille=.008, noyer=True, arrondi=1.5, ech=1., relief_plus=lambda p, d: -.0110 * pas(Y(620), Y(656), p[:, 1]))


# ── les lettres brodées : (x vers la droite, y vers le haut), hauteur 1
H_ = [[(0, 0), (.24, 0), (.24, .39), (.46, .39), (.46, 0), (.70, 0), (.70, 1), (.46, 1), (.46, .61), (.24, .61), (.24, 1), (0, 1)]]
t_ = np.linspace(0, np.pi, 15)
U_ = [[(0, 1)] + [(.35 - .35 * np.cos(a), .33 - .33 * np.sin(a)) for a in t_] + [(.70, 1), (.46, 1)] + [(.35 + .11 * np.cos(a), .34 - .125 * np.sin(a)) for a in t_] + [(.24, 1)]]
E_ = [[(0, 0), (.64, 0), (.64, .21), (.24, .21), (.24, .395), (.58, .395), (.58, .595), (.24, .595), (.24, .79), (.64, .79), (.64, 1), (0, 1)]]
M_ = [[(0, 0), (.225, 0), (.225, .60), (.385, 0), (.565, 0), (.725, .60), (.725, 0), (.95, 0), (.95, 1), (.625, 1), (.475, .42), (.325, 1), (0, 1)]]
A_ = [[(0, 0), (.24, 0), (.285, .20), (.475, .20), (.52, 0), (.76, 0), (.52, 1), (.24, 1)]]; A_t = [[(.325, .37), (.435, .37), (.38, .68)]]
N_ = [[(0, 0), (.225, 0), (.225, .56), (.46, 0), (.69, 0), (.69, 1), (.465, 1), (.465, .44), (.23, 1), (0, 1)]]
MOTS = {"hue": [(H_, [], .414, .100), (U_, [], .284, .100), (E_, [], .152, .092)], "man": [(M_, [], .428, .137), (A_, A_t, .264, .106), (N_, [], .136, .098)]}


def lettres(mot):
    pose = relief("y", CHAUSSON, pas_=.002, lissage=.0045); r = []; sg = 1 if mot == "hue" else -1; haut = .146
    for pl, tr, x0, larg in MOTS[mot]:
        w = max(q[0] for p in pl for q in p); f = lambda p: [(x0 - x / w * larg, sg * (y - .5) * haut * (1 - .10 * (.414 - x0) / .27) + float(milieu(x0 - .05)) * .6) for x, y in p]
        r.append(coque("lettre", [f(p) for p in pl], [f(p) for p in tr], pose, .0026, .0013, dedans=.003, maille=.010, arrondi=1.2, ech=1., bord=.0034))
    return [joindre("lettre", r)]


# ── les lacets : six brins tendus d'une cage à l'autre, posés sur le chausson
def tube(nom, L, r, cotes_=10, plat=.8, haut=None):
    """un cordon le long de la ligne L ; plat = son écrasement contre la chaussure ; haut = la direction dehors en chaque point"""
    t = unit(np.gradient(L, axis=0)); n = haut if haut is not None else np.tile([0, 1., 0], (len(L), 1)); n = unit(n - (n * t).sum(1, keepdims=True) * t); b = np.cross(t, n); a = np.linspace(0, 2 * np.pi, cotes_ + 1); P = L[:, None] + r * (np.cos(a)[None, :, None] * b[:, None] + plat * np.sin(a)[None, :, None] * n[:, None]); l = longueur(L)
    p = Piece(nom, P.reshape(-1, 3), grille(P), np.stack([np.broadcast_to(a / 2 / np.pi, P.shape[:2]), np.broadcast_to(l[:, None], P.shape[:2])], -1).reshape(-1, 2)).normales(); d = P - L[:, None]
    if (p.N.reshape(P.shape) * d).sum() < 0: p.F = p.F[:, ::-1]; p.normales()
    return p


OEILS = {1: [(508, 470), (549, 528), (594, 585)], -1: [(508, 486), (545, 538), (594, 591)]}      # extérieur, intérieur
BRINS = [(0, 702, -6), (0, 723, 7), (1, 744, -7), (1, 765, 7), (2, 785, -7), (2, 806, 7)]
RL = .0066


def lacets():
    import trimesh
    corps = trimesh.Trimesh(CHAUSSON[0].P, CHAUSSON[0].F, process=False); arm = trimesh.Trimesh(np.concatenate([p.P for p in ARMATURE]), np.concatenate([ARMATURE[0].F, ARMATURE[1].F + len(ARMATURE[0].P)]), process=False); r = []; bouts = {}
    cp = {c: relief("z" if c > 0 else "-z", CORPS, lissage=.013) for c in (1, -1)}
    for k, (o, xr, dec) in enumerate(BRINS):
        R = np.array([X(xr), np.interp(X(xr), F0[KP::-1, -1, 0][::-1][::-1], F0[KP::-1, -1, 1][::-1][::-1]), 0.]); i = np.argmin(abs(F0[:KP + 1, -1, 0] - X(xr))); R = F0[i, -1].copy(); W = {}
        for c in (1, -1): q = np.array([[X(OEILS[c][o][0] + dec), Y(OEILS[c][o][1])]]); W[c] = cp[c](q, [.0])[0]
        c0 = R * .35 + (W[1] + W[-1]) / 2 * .65; e1 = unit(W[1] - W[-1]); n = unit(np.cross(W[1] - R, W[-1] - R)); e2 = np.cross(n, e1); e2 *= np.sign((R - c0) @ e2); ang = lambda p: np.arctan2((p - c0) @ e2, (p - c0) @ e1); th = np.linspace(ang(W[1]), ang(W[-1]) if ang(W[-1]) > 0 else ang(W[-1]) + 2 * np.pi, 90); D = np.cos(th)[:, None] * e1 + np.sin(th)[:, None] * e2
        loc, ir, it = corps.ray.intersects_location(np.repeat(c0[None], len(th), 0), D, multiple_hits=False); L = np.full((len(th), 3), np.nan); L[ir] = loc; bon = ~np.isnan(L[:, 0]); rad = np.interp(th, th[bon], np.linalg.norm(L[bon] - c0, axis=1)); rad = nd.gaussian_filter1d(np.maximum(rad, nd.gaussian_filter1d(rad, 5)), 2)
        # tendu : l'enveloppe convexe du profil, comme un vrai lacet qui tire
        pts = rad[:, None] * np.stack([np.cos(th), np.sin(th)], 1); from scipy.spatial import ConvexHull; h = np.sort(ConvexHull(np.vstack([pts, [[0, 0]]])).vertices); h = h[h < len(pts)]; hp = pts[h]; ht = np.arctan2(hp[:, 1], hp[:, 0]); ht = np.where(ht < th[0] - 1e-6, ht + 2 * np.pi, ht); oo = np.argsort(ht); lh = longueur(hp[oo]); pp = nd.gaussian_filter1d(np.stack([np.interp(np.linspace(0, lh[-1], 90), lh, hp[oo, j]) for j in (0, 1)], 1), 1.5, axis=0, mode="nearest")
        S = c0 + pp[:, :1] * e1 + pp[:, 1:] * e2; dh = unit(S - c0); S = S + dh * RL * .75
        # au-dessus de la cage, puis dans l'œillet
        for c, idx in ((1, range(0, 40)), (-1, range(89, 49, -1))):
            for j in idx:
                q = S[j]; z = cp[c](q[None, :2], [.0068 + RL * .8])[0]; ds = abs(q[1] - W[c][1])
                if arm.ray.intersects_any(np.array([[q[0], q[1], c * .4]]), np.array([[0, 0, -c * 1.]]))[0] and c * q[2] < c * z[2]: S[j, 2] = z[2]
        for c in (1, -1):
            f = lambda h: cp[c](np.array([[X(OEILS[c][o][0] + dec * .55), Y(OEILS[c][o][1])]]), [h])[0]; coude = np.array([f(.0068 + RL * 1.0), f(.004), f(-.010)]); coude[0, 1] += .006
            if c > 0: S = np.vstack([coude[::-1], S[4:]])
            else: S = np.vstack([S[:-4], coude])
        l = longueur(S); u = np.linspace(0, l[-1], 400); S = np.stack([np.interp(u, l, S[:, j]) for j in range(3)], 1); S = nd.gaussian_filter1d(S, 6, axis=0, mode="nearest"); u = np.linspace(0, 399, 110); S = np.stack([np.interp(u, np.arange(400), S[:, j]) for j in range(3)], 1); r.append(tube("lacet", S, RL, haut=unit(S - c0)))
    return [joindre("lacet", r)]


def ombrage(pieces, rayons=96, portee=.16):
    """l'ombre des creux, sommet par sommet : un dôme de rayons, la distance compte"""
    import trimesh
    n = np.cumsum([0] + [len(p.P) for p in pieces]); V = np.concatenate([p.P for p in pieces]); N = np.concatenate([p.N for p in pieces]); T = trimesh.Trimesh(V, np.concatenate([p.F + n[i] for i, p in enumerate(pieces)]), process=False); g = (1 + 5 ** .5) / 2; i = np.arange(rayons) + .5; z = np.sqrt(1 - i / rayons); a = 2 * np.pi * i / g; dome = np.stack([np.cos(a) * np.sqrt(1 - z**2), np.sin(a) * np.sqrt(1 - z**2), z], 1)
    t = unit(np.cross(N, np.where(abs(N[:, :1]) > .9, [[0, 1., 0]], [[1., 0, 0]]))); b = np.cross(N, t); s = np.zeros(len(V)); O = V + N * .0012
    for d in dome:
        D = t * d[0] + b * d[1] + N * d[2]; loc, ir, _ = T.ray.intersects_location(O, D, multiple_hits=False); q = np.linalg.norm(loc - O[ir], axis=1); np.add.at(s, ir, np.clip(1 - q / portee, 0, 1) ** .7)
    ao = 1 - s / rayons
    for k, p in enumerate(pieces): p.ao = ao[n[k]:n[k + 1]]


def tout(mot):
    global CORPS, CHAUSSON, ARMATURE
    se = semelle(); CHAUSSON = chausson(); CORPS = se + CHAUSSON; ARMATURE = armature(); return se + CHAUSSON + col() + languette_talon() + [pare_pierre()] + ARMATURE + lettres(mot) + lacets()


def ecrire_glb(pieces, f, coul=None):
    b = bytearray(); vues, acc, mail, mats = [], [], [], []
    def mettre(a, cible, typ, comp, mm=False):
        while len(b) % 4: b.append(0)
        vues.append({"buffer": 0, "byteOffset": len(b), "byteLength": a.nbytes, "target": cible}); b.extend(a.tobytes()); d = {"bufferView": len(vues) - 1, "componentType": comp, "count": len(a), "type": typ}
        if mm: d["min"], d["max"] = a.min(0).tolist(), a.max(0).tolist()
        acc.append(d); return len(acc) - 1
    for p in pieces:
        if p.N is None: p.normales()
        at = {"POSITION": mettre(p.P.astype("<f4"), 34962, "VEC3", 5126, True), "NORMAL": mettre(p.N.astype("<f4"), 34962, "VEC3", 5126)}
        mats.append({"doubleSided": True, "pbrMetallicRoughness": {"baseColorFactor": list((coul or {}).get(p.nom, (.7, .7, .7))) + [1], "metallicFactor": 0, "roughnessFactor": .7}}); mail.append({"primitives": [{"attributes": at, "indices": mettre(p.F.astype("<u4").ravel(), 34963, "SCALAR", 5125), "material": len(mats) - 1}]})
    j = {"asset": {"version": "2.0"}, "scene": 0, "scenes": [{"nodes": list(range(len(mail)))}], "nodes": [{"mesh": i} for i in range(len(mail))], "meshes": mail, "materials": mats, "accessors": acc, "bufferViews": vues, "buffers": [{"byteLength": len(b)}]}
    t = json.dumps(j).encode(); t += b" " * (-len(t) % 4); b += b"\0" * (-len(b) % 4); Path(f).write_bytes(struct.pack("<4sII", b"glTF", 2, 28 + len(t) + len(b)) + struct.pack("<I4s", len(t), b"JSON") + t + struct.pack("<I4s", len(b), b"BIN\0") + bytes(b))


# le numéro de matière que lit site/assets/js/paire.js
COUCHES = {"maille": 0, "mousse": 1, "gomme": 2, "pointe": 2, "cage": 3, "bloc": 3, "lacet": 4, "lettre": 5, "biais": 6, "cuir": 7, "doublure": 8, "dessous": 9, "premiere": 10}


def compacter(P):
    """le dessous de la semelle devient une matière à part ; l'ombrage est déjà posé"""
    r = []
    for p in P:
        if p.nom != "gomme": r.append(p); continue
        b = (p.N[p.F][:, :, 1] < -.8).all(1)
        for nom, k in (("dessous", b), ("gomme", ~b)): v, inv = np.unique(p.F[k], return_inverse=True); q = Piece(nom, p.P[v], inv.reshape(-1, 3), p.uv[v], p.ao[v]); q.N = p.N[v]; r.append(q)
    return r


def ecrire_bin(pieces, f):
    """pour chaque matière : positions 16 bits, normales 8 bits, uv 16 bits, ombrage 8 bits, triangles ; en différences, puis gzip"""
    import gzip
    tout_ = np.concatenate([p.P for p in pieces]); mn = tout_.min(0); ech = np.ptp(tout_, axis=0).max(); tete, corps = [], []; dif = lambda a, m: (np.diff(a, axis=0, prepend=0).astype(np.int64) & m); b2 = lambda a: [(a & 255).astype(np.uint8).ravel("F"), (a >> 8 & 255).astype(np.uint8).ravel("F")]
    for p in pieces:
        o = p.F.ravel(); _, pr = np.unique(o, return_index=True); od = o[np.sort(pr)]; inv = np.zeros(len(p.P), int); inv[od] = np.arange(len(od)); F = inv[p.F]; um, ue = p.uv[od].min(0), max(np.ptp(p.uv[od], axis=0).max(), 1e-6)
        idx = F.ravel(); di = np.diff(idx, prepend=0); z = np.where(di >= 0, 2 * di, -2 * di - 1)
        corps += b2(dif(np.round((p.P[od] - mn) / ech * 65535).astype(np.int64), 65535)) + [dif(np.round(p.N[od] * 127).astype(np.int64), 255).astype(np.uint8).ravel("F")] + b2(dif(np.round((p.uv[od] - um) / ue * 65535).astype(np.int64), 65535)) + [dif(np.round(p.ao[od] * 255).astype(np.int64), 255).astype(np.uint8)] + [(z >> 8 * k & 255).astype(np.uint8) for k in range(3)]
        tete.append({"m": COUCHES[p.nom], "n": len(od), "i": len(idx), "uv": [float(um[0]), float(um[1]), float(ue)]})
    t = json.dumps({"min": mn.tolist(), "ech": float(ech), "pieces": tete}).encode(); c = gzip.compress(np.concatenate(corps).tobytes(), 9); Path(f).write_bytes(struct.pack("<I", len(t)) + t + c); return len(c)


if __name__ == "__main__":
    f = Path(sys.argv[1])
    if f.suffix == ".glb":
        P = tout("hue"); C_ = {"maille": (.83, .25, .02), "gomme": (.8, .8, .8), "pointe": (.8, .8, .78), "mousse": (.85, .85, .83), "cage": (.012, .012, .014), "bloc": (.012, .012, .014), "lettre": (.9, .9, .9), "lacet": (.58, .24, .02), "biais": (.75, .27, .02), "cuir": (.7, .2, .015), "doublure": (.5, .15, .01), "premiere": (.02, .015, .02)}
        ecrire_glb(P, f, C_); print({p.nom: len(p.F) for p in P}, sum(len(p.F) for p in P))
    else:      # python modele.py site/assets/3d/paire : la forme commune, et les lettres de chaque pied
        for mot in ("hue", "man"):
            P = tout(mot); ombrage(P)
            if mot == "hue": q = compacter([p for p in P if p.nom != "lettre"]); print("forme.bin", ecrire_bin(q, f / "forme.bin") // 1024, "Ko", sum(len(p.F) for p in q), "triangles", {p.nom: len(p.F) for p in q}); c = [p for p in P if p.nom == "cuir"][0]; print("cuir uv", c.uv.min(0), c.uv.max(0))
            q = [p for p in P if p.nom == "lettre"]; print(mot, ecrire_bin(q, f / f"{mot}.bin") // 1024, "Ko", len(q[0].F))
        i = np.argmin(abs(F0[:KP + 1, -1, 0] - X(702))); print("sommet du laçage", np.round(F0[i, -1], 4).tolist())
