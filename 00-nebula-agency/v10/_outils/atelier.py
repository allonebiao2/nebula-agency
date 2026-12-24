# -*- coding: utf-8 -*-
"""L'atelier 3D de NEBULA v10. Chaque forme porte deux descriptions : sa distance (SDF), qui sert aux ombres et à l'occlusion, et son
maillage exact (arêtes biseautées, normales justes), qui sert à l'image. Les formes fondues, elles, sont maillées depuis la distance.
    python mondes/marche.py      (chaque monde est un script qui appelle Monde(...).cuire())"""
import json, os, sys, time
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt, map_coordinates, gaussian_filter
from scipy.spatial import Delaunay
import shapely, shapely.affinity; from shapely.geometry import Polygon
from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.abspath(__file__)); SORTIE = os.path.join(ICI, "_brut"); os.makedirs(SORTIE, exist_ok=True)
F = np.float32; PAS = float(os.environ.get("PAS", 1))          # PAS=1.7 : brouillon rapide
def lon(*a): return np.sqrt(sum(x * x for x in a))

def fin(r): return min(r, .016 + .28 * r)                       # arêtes de produit fini : fines, jamais gonflées
class S:
    """Une forme : f(P) donne la distance, lo et hi son encombrement, g(pas) son maillage exact (points, normales, triangles)."""
    def __init__(s, f, lo, hi, g=None): s.f, s.lo, s.hi, s.maille = f, np.array(lo, float), np.array(hi, float), g
    def __call__(s, P): return s.f(P)
    def _g(s, h, k=1.):
        if s.maille is None: return None
        def g(pas): V, N, T = s.maille(pas / k); return (*h(V, N), T)
        return g
    def t(s, x=0, y=0, z=0):
        v = np.array([x, y, z], F); return S(lambda P: s.f(P - v), s.lo + v, s.hi + v, s._g(lambda V, N: (V + v, N)))
    def m(s, M):
        M = np.array(M, F); c = np.array([[a, b, d] for a in (s.lo[0], s.hi[0]) for b in (s.lo[1], s.hi[1]) for d in (s.lo[2], s.hi[2])]) @ M.T
        return S(lambda P: s.f(P @ M), c.min(0), c.max(0), s._g(lambda V, N: (V @ M.T, N @ M.T)))
    def rx(s, a): c, k = np.cos(np.radians(a)), np.sin(np.radians(a)); return s.m([[1, 0, 0], [0, c, -k], [0, k, c]])
    def ry(s, a): c, k = np.cos(np.radians(a)), np.sin(np.radians(a)); return s.m([[c, 0, k], [0, 1, 0], [-k, 0, c]])
    def rz(s, a): c, k = np.cos(np.radians(a)), np.sin(np.radians(a)); return s.m([[c, -k, 0], [k, c, 0], [0, 0, 1]])
    def e(s, k): return S(lambda P: s.f(P / F(k)) * F(k), s.lo * k, s.hi * k, s._g(lambda V, N: (V * F(k), N), k))
    def __or__(s, o): return S(lambda P: np.minimum(s.f(P), o.f(P)), np.minimum(s.lo, o.lo), np.maximum(s.hi, o.hi))
    def moins(s, o, k=.02): return S(lambda P: -lisse(-s.f(P), o.f(P), min(k, .02)), s.lo, s.hi)
    def __and__(s, o): return S(lambda P: -lisse(-s.f(P), -o.f(P), .02), np.maximum(s.lo, o.lo), np.minimum(s.hi, o.hi))
    def main(s, *a): return s

# ---- maillages exacts
def _quads(nu, nv, fu=False, fv=False):
    """indices d'une grille nu x nv, fermée ou non dans chaque sens"""
    a = np.arange(nu * nv).reshape(nu, nv); A = a if not fu else np.vstack([a, a[:1]]); A = A if not fv else np.hstack([A, A[:, :1]]); p, q, r, s = A[:-1, :-1].ravel(), A[1:, :-1].ravel(), A[1:, 1:].ravel(), A[:-1, 1:].ravel(); return np.concatenate([np.stack([p, q, r], 1), np.stack([p, r, s], 1)])
def _coller(L):
    b = 0; V, N, T = [], [], []
    for v, n, t in L: V.append(v); N.append(n); T.append(t + b); b += len(v)
    return np.concatenate(V).astype(F), np.concatenate(N).astype(F), np.concatenate(T)
def _sens(V, N, T):
    """triangles tournés vers leurs normales, triangles plats jetés"""
    a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; g = np.cross(b - a, c - a); k = (g * (N[T[:, 0]] + N[T[:, 1]] + N[T[:, 2]])).sum(1); T = np.where((k < 0)[:, None], T[:, ::-1], T); return V, N, T[np.linalg.norm(g, axis=1) > 1e-9]
def _m_boite(x, y, z, r):
    def g(pas):
        ax = []; m = max(pas * 4.5, .16)
        for d in (x, y, z): h = d / 2 - r; k = max(1, int(np.ceil(2 * h / m))); e = r * np.tan(np.radians([15, 30, 45] if r > .03 else [22, 45] if r > .012 else [45])); ax.append(np.concatenate([-h - e[::-1], np.linspace(-h, h, k + 1), h + e]))
        H = np.array([x, y, z]) / 2 - r; L = []
        for i in range(3):
            j, k = (i + 1) % 3, (i + 2) % 3
            for s in (-1, 1): U, W = np.meshgrid(ax[j], ax[k], indexing="ij"); P = np.zeros((U.size, 3)); P[:, i] = s * (H[i] + r); P[:, j] = U.ravel(); P[:, k] = W.ravel(); q = np.clip(P, -H, H); n = P - q; n /= np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]; L.append((q + n * r, n, _quads(*U.shape)))
        return _sens(*_coller(L))
    return g
def _arrondir(p, r, ferme, n=3):
    """coins d'une ligne brisée remplacés par de petits arcs"""
    p = [np.array(q, float) for q in p]; R = []; N = len(p)
    for i in range(N):
        if not ferme and i in (0, N - 1): R.append(p[i]); continue
        a, b, c = p[i - 1], p[i], p[(i + 1) % N]; u, v = a - b, c - b; lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        if lu < 1e-6 or lv < 1e-6: continue
        u, v = u / lu, v / lv; ang = np.arccos(np.clip(u @ v, -1, 1))
        if ang > 2.75 or r <= 0: R.append(b); continue
        t = min(r / np.tan(ang / 2), .46 * lu, .46 * lv); A, B = b + u * t, b + v * t
        for k in range(n + 1): w = k / n; R.append((1 - w) ** 2 * A + 2 * w * (1 - w) * b + w * w * B)
    return np.array(R)
def _couper(p, m, ferme):
    R = []; N = len(p)
    for i in range(N if ferme else N - 1): a, b = p[i], p[(i + 1) % N]; k = max(1, int(np.ceil(np.linalg.norm(b - a) / m))); R += [a + (b - a) * j / k for j in range(k)]
    if not ferme: R.append(p[-1])
    return np.array(R)
def _norm2(p, ferme):
    """normales d'une ligne : à droite du sens de marche"""
    a = np.roll(p, 1, 0); c = np.roll(p, -1, 0)
    if not ferme: a[0] = p[0] * 2 - p[1]; c[-1] = p[-1] * 2 - p[-2]
    u, v = p - a, c - p; lu, lv = np.linalg.norm(u, axis=1)[:, None], np.linalg.norm(v, axis=1)[:, None]; u, v = u / np.maximum(lu, 1e-9), v / np.maximum(lv, 1e-9); w = u / np.maximum(lu, 1e-3) + v / np.maximum(lv, 1e-3); n = np.stack([w[:, 1], -w[:, 0]], 1); return n / np.maximum(np.linalg.norm(n, axis=1), 1e-9)[:, None]
def _m_tour(V, a):
    """tournage : le profil (rayon, y) fait le tour de l'axe"""
    V = [np.array(q, float) for q in V]; k = [i for i in range(len(V)) if abs(V[i][0]) < 1e-6 and abs(V[(i + 1) % len(V)][0]) < 1e-6]; ferme = not k
    if k: i = k[0] + 1; V = V[i:] + V[:i]
    def g(pas):
        p = _couper(_arrondir(V, a, ferme), max(pas * 4.5, .14), ferme); n = _norm2(p, ferme); A = np.sum(p[:-1, 0] * p[1:, 1] - p[1:, 0] * p[:-1, 1]) + (p[-1, 0] * p[0, 1] - p[0, 0] * p[-1, 1])
        if A < 0: n = -n
        if not ferme: n[0], n[-1] = [0, np.sign(n[0][1]) or 1], [0, np.sign(n[-1][1]) or 1]
        R = p[:, 0].max(); m = int(np.clip(6.283 * R / max(pas * 1.5, .035), 18, 96)); t = np.arange(m) / m * 2 * np.pi; c, s = np.cos(t), np.sin(t)
        P = np.stack([np.outer(c, p[:, 0]), np.tile(p[:, 1], (m, 1)), np.outer(s, p[:, 0])], 2).reshape(-1, 3); N = np.stack([np.outer(c, n[:, 0]), np.tile(n[:, 1], (m, 1)), np.outer(s, n[:, 0])], 2).reshape(-1, 3); return _sens(P, N, _quads(m, len(p), True, ferme))
    return g
def _tuyau(p, r, pas, bouts=True):
    """un tube de rayon r (nombre ou liste) le long des points p"""
    p = np.array(p, float); n = len(p); r = np.broadcast_to(np.array(r, float), (n,)); d = np.gradient(p, axis=0); d /= np.maximum(np.linalg.norm(d, axis=1), 1e-9)[:, None]; m = int(np.clip(6.283 * r.max() / max(pas * .8, .014), 7, 28))
    u = np.cross(d[0], [0, 1, 0] if abs(d[0][1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); L = []; t = np.arange(m) / m * 2 * np.pi
    for i in range(n): u = u - d[i] * (u @ d[i]); u /= np.linalg.norm(u); L.append((p[i], d[i], u.copy(), np.cross(d[i], u), r[i]))
    A = []
    if bouts: A += [(L[0][0] - L[0][1] * L[0][4] * np.sin(q), *L[0][1:4], L[0][4] * np.cos(q), -np.sin(q)) for q in (1.5707, 1.05, .52)]
    A += [(*q, 0.) for q in L]
    if bouts: A += [(L[-1][0] + L[-1][1] * L[-1][4] * np.sin(q), *L[-1][1:4], L[-1][4] * np.cos(q), np.sin(q)) for q in (.52, 1.05, 1.5707)]
    V, N = [], []
    for c, dd, uu, vv, R, k in A: q = np.outer(np.cos(t), uu) + np.outer(np.sin(t), vv); V.append(c + q * R); N.append(q * np.sqrt(max(0, 1 - k * k)) + dd * k)
    return _sens(np.concatenate(V), np.concatenate(N), _quads(len(A), m, False, True))
def _m_sphere(R):
    R = np.array(R, float)
    def g(pas): m = int(np.clip(6.283 * R.max() / max(pas * 1.3, .03), 12, 64)); k = max(7, m // 2 + 1); t, q = np.arange(m) / m * 2 * np.pi, np.linspace(0, np.pi, k); n = np.stack([np.outer(np.cos(t), np.sin(q)), np.tile(np.cos(q), (m, 1)), np.outer(np.sin(t), np.sin(q))], 2).reshape(-1, 3); N = n / R; return _sens(n * R, N / np.linalg.norm(N, axis=1)[:, None], _quads(m, k, True))
    return g
def _m_plaque(poly, h, a):
    """un contour (shapely, trous compris) épaissi en z, arêtes biseautées en quart de rond"""
    def g(pas):
        L = []; m = max(pas * 4., .1)
        for q in (poly.geoms if hasattr(poly, "geoms") else [poly]):
            b = m
            for essai in range(5):
                C = [_couper(np.array(c.coords)[:-1], b, True) for c in (q.exterior, *q.interiors)]; C = [c if (np.sum(c[:, 0] * np.roll(c[:, 1], -1) - np.roll(c[:, 0], -1) * c[:, 1]) > 0) == (i == 0) else c[::-1] for i, c in enumerate(C)]; Nn = [_norm2(c, True) for c in C]; bord = np.concatenate([c - n * a for c, n in zip(C, Nn)]); cen = Polygon((C[0] - Nn[0] * a), [c - n * a for c, n in zip(C[1:], Nn[1:])])
                x0, y0, x1, y1 = q.bounds; X, Y = np.meshgrid(np.arange(x0 + m * .8, x1, m * 1.6), np.arange(y0 + m * .8, y1, m * 1.6)); I = np.stack([X.ravel(), Y.ravel()], 1); I = I[shapely.contains_xy(q.buffer(-a - b * .55), I[:, 0], I[:, 1])] if len(I) else I; P = np.concatenate([bord, I]); T = Delaunay(P).simplices; G = P[T].mean(1); T = T[shapely.contains_xy(cen, G[:, 0], G[:, 1])]; v = P[T]; s = np.abs(np.cross(np.c_[v[:, 1] - v[:, 0], np.zeros(len(v))], np.c_[v[:, 2] - v[:, 0], np.zeros(len(v))])[:, 2]).sum() / 2
                if abs(s - cen.area) < .006 * cen.area + 1e-5: break
                b *= .5
            for z in (-1, 1): L.append(_sens(np.c_[P, np.full(len(P), z * h / 2)], np.tile([0., 0, z], (len(P), 1)), T))
            H = h / 2 - a; k = max(1, int(np.ceil(2 * H / m))); an = np.radians([90, 60, 30, 0]); niv = [(a * (1 - np.cos(t)), -H - a * np.sin(t), np.cos(t), -np.sin(t)) for t in an] + [(0, -H + 2 * H * i / k, 1, 0) for i in range(1, k)] + [(a * (1 - np.cos(t)), H + a * np.sin(t), np.cos(t), np.sin(t)) for t in an[::-1]]
            for c, n in zip(C, Nn): L.append(_sens(np.concatenate([np.c_[c - n * d, np.full(len(c), z)] for d, z, _, _ in niv]), np.concatenate([np.c_[n * w, np.full(len(c), u)] for _, _, w, u in niv]), _quads(len(niv), len(c), False, True)))
        return _coller(L)
    return g
def nappe(fn, nu, nv, ombre, fu=False, double=True):
    """une surface libre fn(u, v) -> (x, y, z), u et v de 0 à 1 ; ombre = la forme simple qui la représente pour les ombres"""
    def g(pas):
        u, v = np.arange(nu) / (nu if fu else nu - 1), np.linspace(0, 1, nv); U, W = np.meshgrid(u, v, indexing="ij"); q = lambda a, b: np.stack(np.broadcast_arrays(*fn(a, b)), -1).reshape(-1, 3).astype(float); e = 1e-3; P = q(U, W); N = np.cross(q(U + e, W) - q(U - e, W), q(U, W + e) - q(U, W - e)); N /= np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]; T = _quads(nu, nv, fu); N = -N if not double and (N * (P - (ombre.lo + ombre.hi) / 2)).sum() < 0 else N; A = _sens(P, N, T)
        return _coller([A, _sens(P, -N, T)]) if double else A
    return S(ombre.f, ombre.lo, ombre.hi, g)

def lisse(a, b, k):
    if k <= 0: return np.minimum(a, b)
    h = np.maximum(k - np.abs(a - b), 0) / F(k); return np.minimum(a, b) - h * h * F(k * .25)
def fond(k, *l):
    """union fondue, comme deux boules de pâte qu'on presse"""
    def f(P):
        if len(l) < 4 or len(P) < 64:
            d = l[0].f(P)
            for o in l[1:]: d = lisse(d, o.f(P), k)
            return d
        q = [np.sqrt((np.maximum(np.maximum(o.lo - P, P - o.hi), 0).astype(F) ** 2).sum(1)) for o in l]; d = np.min([b + np.float32(np.linalg.norm(o.hi - o.lo)) for b, o in zip(q, l)], 0)   # majorant : on n'évalue que ce qui peut être le plus proche
        for b, o in zip(q, l):
            i = np.where(b < d + k)[0]
            if len(i): d[i] = lisse(d[i], o.f(P[i]), k)
        return d
    return S(f, np.min([o.lo for o in l], 0) - k * .25, np.max([o.hi for o in l], 0) + k * .25)
def uni(*l): u = fond(0, *l); u.maille = lambda pas: _coller([mailler(o, pas) for o in l]); return u

# ---- formes de base
def boule(r): return S(lambda P: lon(P[:, 0], P[:, 1], P[:, 2]) - F(r), [-r] * 3, [r] * 3, _m_sphere([r] * 3))
def oeuf(x, y, z):
    R = np.array([x, y, z], F)
    def f(P): a = P / R; b = a / R; k = np.sqrt((a * a).sum(1)); return k * (k - 1) / np.maximum(np.sqrt((b * b).sum(1)), F(1e-4))
    return S(f, -R, R, _m_sphere([x, y, z]))
def boite(x, y, z, r=.1, rr=None):
    """rr : rayon exact voulu (coussins, verre épais) ; sinon l'arête est fine"""
    r = min(rr or fin(r), min(x, y, z) * .49)
    H = np.array([x / 2 - r, y / 2 - r, z / 2 - r], F)
    def f(P): q = np.abs(P) - H; m = np.maximum(q, 0); return np.sqrt((m * m).sum(1)) + np.minimum(q.max(1), 0) - F(r)
    return S(f, [-x / 2, -y / 2, -z / 2], [x / 2, y / 2, z / 2], _m_boite(x, y, z, r))
def _ar(a, b, r): return np.minimum(np.maximum(a, b), 0) + np.sqrt(np.maximum(a, 0) ** 2 + np.maximum(b, 0) ** 2) - F(r)
def cyl(r, h, a=.08): return tour([(0, -h / 2), (r, -h / 2), (r, h / 2), (0, h / 2)], min(a, h * .48))
def cone(r1, r2, h, a=.08):
    """tronc de cône, r1 en bas, r2 en haut"""
    return tour([(0, -h / 2), (r1, -h / 2), (r2, h / 2), (0, h / 2)], a)
def tore(R, r):
    def g(pas): m = int(np.clip(6.283 * R / max(pas * 1.5, .035), 18, 80)); k = int(np.clip(6.283 * r / max(pas * .8, .012), 8, 24)); t, q = np.arange(m) / m * 2 * np.pi, np.arange(k) / k * 2 * np.pi; n = np.stack([np.outer(np.cos(t), np.cos(q)), np.tile(np.sin(q), (m, 1)), np.outer(np.sin(t), np.cos(q))], 2).reshape(-1, 3); c = np.repeat(np.stack([np.cos(t), 0 * t, np.sin(t)], 1), k, 0) * R; return _sens(c + n * r, n, _quads(m, k, True, True))
    return S(lambda P: lon(lon(P[:, 0], P[:, 2]) - F(R), P[:, 1]) - F(r), [-R - r, -r, -R - r], [R + r, r, R + r], g)
def baton(a, b, r, r2=None):
    a, b = np.array(a, F), np.array(b, F); ba = b - a; n = F((ba * ba).sum()); r2 = r if r2 is None else r2; m = max(r, r2)
    def f(P): pa = P - a; h = np.clip((pa @ ba) / n, 0, 1); q = pa - h[:, None] * ba; return np.sqrt((q * q).sum(1)) - (F(r) + F(r2 - r) * h)
    return S(f, np.minimum(a, b) - m, np.maximum(a, b) + m, lambda pas: _tuyau([a + (b - a) * t for t in np.linspace(0, 1, 2 + int(np.sqrt(float(n)) / max(pas * 9, .4)))], np.linspace(r, r2, 2 + int(np.sqrt(float(n)) / max(pas * 9, .4))), pas))
def fil(pts, r, n=5):
    """un boudin de pâte qui passe par ces points"""
    p = np.array(pts, float); q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); L = []
    for i in range(len(p) - 1):
        a, b, c, d = q[i:i + 4]
        for t in np.linspace(0, 1, n, endpoint=False): L.append(.5 * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    L.append(p[-1]); u = fond(0, *[baton(L[i], L[i + 1], r) for i in range(len(L) - 1)]); u.maille = lambda pas: _tuyau(L, r, pas); return u

# ---- formes dessinées puis épaissies ou tournées
def _poly(V):
    V = np.array(V, F); W = np.roll(V, 1, 0)
    def f(x, y):
        d = np.full(x.shape, 1e9, F); s = np.ones(x.shape, F)
        for a, b in zip(V, W):
            ex, ey = b[0] - a[0], b[1] - a[1]; wx, wy = x - a[0], y - a[1]; h = np.clip((wx * ex + wy * ey) / max(ex * ex + ey * ey, 1e-9), 0, 1)
            d = np.minimum(d, (wx - ex * h) ** 2 + (wy - ey * h) ** 2)
            c1, c2, c3 = y >= a[1], y < b[1], ex * wy > ey * wx; s = np.where((c1 & c2 & c3) | (~c1 & ~c2 & ~c3), -s, s)
        return s * np.sqrt(d)
    return f
def contour(V, rond=0, coin=.02, trous=()):
    """le contour propre : grossi de rond, coins adoucis, trous percés"""
    p = Polygon(V)
    if not p.is_valid: p = p.buffer(0)
    if rond: p = p.buffer(rond, quad_segs=5)
    for t in trous: p = p.difference(contour(t, 0, coin))
    return p.buffer(-coin, quad_segs=3).buffer(2 * coin, quad_segs=3).buffer(-coin, quad_segs=3) if coin and p.buffer(-coin).area > 0 else p
def plaque(V, h, a=.06, rond=0, trous=(), coin=None):
    """un contour (x, y) épaissi en z ; rond = coins du contour adoucis ; trous = contours percés"""
    a = min(fin(a), h * .48); V = np.array(V, float); p = contour(V, rond, a * 1.05 if coin is None else coin, trous); g = _poly(V); T = [_poly(np.array(t, float)) for t in trous]
    def d2(x, y):
        d = g(x, y) - F(rond)
        for t in T: d = np.maximum(d, -t(x, y))
        return d
    return S(lambda P: _ar(d2(P[:, 0], P[:, 1]) + F(a), np.abs(P[:, 2]) - F(h / 2 - a), a), [*(V.min(0) - rond), -h / 2], [*(V.max(0) + rond), h / 2], _m_plaque(p, h, a))
def tour(V, a=.05):
    """un profil (rayon, y) tourné autour de y"""
    g = _poly(np.array(V, float)); V = np.array(V, float); r = V[:, 0].max(); return S(lambda P: g(lon(P[:, 0], P[:, 2]), P[:, 1]), [-r, V[:, 1].min(), -r], [r, V[:, 1].max(), r], _m_tour(V, fin(a)))
def etoile2(n, R, r, rot=90): return [(q * np.cos(np.radians(rot + 180 * i / n)), q * np.sin(np.radians(rot + 180 * i / n))) for i, q in enumerate([R, r] * n)]
def coeur2(k=1, n=44):
    t = np.linspace(0, 2 * np.pi, n, endpoint=False); return [(k * 16 * np.sin(a) ** 3 / 17, k * (13 * np.cos(a) - 5 * np.cos(2 * a) - 2 * np.cos(3 * a) - np.cos(4 * a)) / 17) for a in t]
def coussin(V, h, bomb=1.6, rond=0):
    """contour bombé, plus épais au milieu : cœur, sceau, galet"""
    V = np.array(V, float); g = _poly(V); q = contour(V, rond, .02); c = np.array(q.centroid.coords[0])
    def f(P): d = g(P[:, 0], P[:, 1]) - F(rond); e = F(h / 2) * np.sqrt(np.clip(1 - np.clip(1 + d * F(bomb) / F(h), 0, 1) ** 2, 1e-4, 1)); return np.where(d > 0, lon(d, np.maximum(np.abs(P[:, 2]) - .01, 0)), (np.abs(P[:, 2]) - e) * F(.7))
    def m(pas):
        C = _couper(np.array(q.exterior.coords)[:-1], max(pas * 1.1, .025), True); L = []; ang = np.linspace(0, np.pi / 2, 16)
        for s in (-1, 1):
            P = np.concatenate([np.c_[c + (C - c) * np.cos(t) ** .8, np.full(len(C), s * h / 2 * np.sin(t))] for t in ang]); T = _quads(len(ang), len(C), False, True); a, b, d = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]; w = np.cross(b - a, d - a); w *= np.where(w[:, 2] * s < 0, -1, 1)[:, None]; N = np.zeros_like(P); [np.add.at(N, T[:, k], w) for k in range(3)]; N[-len(C):] = [0, 0, s]; N[:len(C), 2] *= .15; L.append(_sens(P, N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None], T))
        return _coller(L)
    return S(f, [*(V.min(0) - rond), -h / 2], [*(V.max(0) + rond), h / 2], m)
def taillee(V, h):
    """un contour taillé à facettes, comme une pierre : arête au milieu, reflets nets"""
    V = np.array(V, float); g = _poly(V); c = V.mean(0)
    def m(pas):
        P, N, T = [], [], []
        for s in (-1, 1):
            for a, b in zip(V, np.roll(V, -1, 0)):
                t = np.array([[*a, s * h * .06], [*b, s * h * .06], [*c, s * h / 2]]); n = np.cross(t[1] - t[0], t[2] - t[0]); n /= np.linalg.norm(n); n *= np.sign(n[2] * s); k = 4; i = [(u, v) for u in range(k + 1) for v in range(k + 1 - u)]; o = {q: j + len(P) for j, q in enumerate(i)}; P += [t[2] + (t[0] - t[2]) * u / k + (t[1] - t[2]) * v / k for u, v in i]; N += [n] * len(i)
                T += [(o[u, v], o[u + 1, v], o[u, v + 1]) for u, v in i if u + v < k] + [(o[u + 1, v], o[u + 1, v + 1], o[u, v + 1]) for u, v in i if u + v < k - 1]
        C = np.r_[V, V[:1]]
        for a, b in zip(C[:-1], C[1:]): n = np.array([(b - a)[1], -(b - a)[0], 0]); n = n / np.linalg.norm(n) * np.sign(n[:2] @ ((a + b) / 2 - c)); o = len(P); P += [np.array([*a, -h * .06]), np.array([*b, -h * .06]), np.array([*b, h * .06]), np.array([*a, h * .06])]; N += [n] * 4; T += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        return _sens(np.array(P), np.array(N), np.array(T))
    return S(lambda P: np.maximum(g(P[:, 0], P[:, 1]), np.abs(P[:, 2]) - F(h * .28)) * F(.8), [*V.min(0), -h / 2], [*V.max(0), h / 2], m)
def _lettres(mot, taille, police):
    """le mot en vrais contours de police, centré en x, posé sur y = 0"""
    t = TTFont(os.path.join(ICI, police)); gs, cm = t.getGlyphSet(), t.getBestCmap(); x = 0; R = None
    for ch in mot:
        n = cm[ord(ch)]; p = DecomposingRecordingPen(gs); gs[n].draw(p); c = []; o = None
        for op, a in p.value:
            if op == "moveTo": c = [a[0]]
            elif op == "lineTo": c.append(a[0])
            elif op == "qCurveTo":
                a = list(a); q = c[-1]
                for i in range(len(a) - 1): e = a[i + 1] if i == len(a) - 2 else ((a[i][0] + a[i + 1][0]) / 2, (a[i][1] + a[i + 1][1]) / 2); c += [((1 - k) ** 2 * q[0] + 2 * k * (1 - k) * a[i][0] + k * k * e[0], (1 - k) ** 2 * q[1] + 2 * k * (1 - k) * a[i][1] + k * k * e[1]) for k in (.2, .4, .6, .8, 1.)]; q = e
            elif op == "curveTo": q = c[-1]; c += [tuple((1 - k) ** 3 * q[d] + 3 * k * (1 - k) ** 2 * a[0][d] + 3 * k * k * (1 - k) * a[1][d] + k ** 3 * a[2][d] for d in (0, 1)) for k in (.17, .33, .5, .67, .83, 1.)]
            elif op in ("closePath", "endPath") and len(c) > 2: g = Polygon([(u + x, v) for u, v in c]).buffer(0); o = g if o is None else o.symmetric_difference(g)
        x += t["hmtx"][n][0] + 26
        if o is not None: R = o if R is None else R.union(o)
    a, b, c, d = R.bounds; k = taille / (d - b); return shapely.affinity.affine_transform(R, [k, 0, 0, k, -(a + c) / 2 * k, -b * k])
_pol = {}
def texte(mot, taille, h=.16, police="fonts/enseigne.ttf", a=.05, gras=0):
    a = min(fin(a), taille * .05); p = _lettres(mot, taille, police); p = p.buffer(gras) if gras else p
    """des lettres en pâte : centrées en x, posées sur y = 0"""
    c = (mot, police)
    if c not in _pol:
        E = 160; ft = ImageFont.truetype(os.path.join(ICI, police), E); b = ft.getbbox(mot); m = 40; im = Image.new("L", (b[2] - b[0] + 2 * m, b[3] - b[1] + 2 * m)); ImageDraw.Draw(im).text((m - b[0], m - b[1]), mot, 255, font=ft); A = np.asarray(im) / 255.
        d = np.where(A > .5, -distance_transform_edt(A > .5) + .5, distance_transform_edt(A <= .5) - .5); _pol[c] = (gaussian_filter(d.astype(F), 1.2), im.size, m, b[3] - b[1])
    D, (w, H), m, hh = _pol[c]; k = taille / hh
    def g(x, y): return map_coordinates(D, [(H - m) - y / k, x / k + w / 2], order=1, mode="nearest").astype(F) * F(k)
    X = (w / 2 - m) * k
    return S(lambda P: _ar(g(P[:, 0], P[:, 1]) - F(gras) + F(a), np.abs(P[:, 2]) - F(h / 2 - a), a), [-X - gras - .02, -gras - .02, -h / 2], [X + gras + .02, taille + gras + .02, h / 2], _m_plaque(p, h, a))

# ---- du modelé au maillage
def rvb(h): h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], F) / 255
MAT = dict(satin=0, laque=1, verre=2, metal=3, tissu=4, bois=5, cuir=6, papier=7, feuille=8, ecran=9, pierre=10, grille=11, creme=12)
def mailler(s, pas):
    if s.maille is not None: return s.maille(pas * PAS)
    pas = pas * PAS * .72
    lo, hi = s.lo - pas * 1.6, s.hi + pas * 1.6; n = np.maximum(np.ceil((hi - lo) / pas).astype(int) + 1, 4)
    ax = [lo[i] + np.arange(n[i]) * pas for i in range(3)]; V = np.empty(n, F); yy, zz = np.meshgrid(ax[1], ax[2], indexing="ij"); yz = np.stack([yy.ravel(), zz.ravel()], 1).astype(F); m = max(1, 400000 // len(yz))
    for i in range(0, n[0], m):
        x = ax[0][i:i + m]; P = np.concatenate([np.repeat(x, len(yz))[:, None].astype(F), np.tile(yz, (len(x), 1))], 1); V[i:i + m] = s.f(P).reshape(len(x), n[1], n[2])
    if not (V.min() < 0 < V.max()): raise ValueError(f"pièce vide ou coupée ({V.min():.3f} à {V.max():.3f})")
    p, t, _, _ = marching_cubes(V, 0, spacing=(pas,) * 3); p = (p + lo).astype(F)
    for _ in range(2): N, d = normales(s, p, pas * .35); p = p - N * np.clip(d, -pas * .5, pas * .5)[:, None]
    N, _ = normales(s, p, max(.008, pas * .3)); a, b, c = p[t[:, 0]], p[t[:, 1]], p[t[:, 2]]; g = np.cross(b - a, c - a)
    if (g * N[t[:, 0]]).sum() < 0: t = t[:, ::-1]
    return p, N, t.astype(np.uint32)
def normales(s, p, e):
    e = F(e); d = s.f(p); g = np.stack([s.f(p + np.array(v, F) * e) - s.f(p - np.array(v, F) * e) for v in ((1, 0, 0), (0, 1, 0), (0, 0, 1))], 1); return g / np.maximum(np.sqrt((g * g).sum(1)), 1e-6)[:, None], d
def scene(P, L, lim=1.6):
    """distance à la pièce la plus proche, sans calculer celles qui sont loin"""
    d = np.full(len(P), F(lim))
    for s in L:
        q = np.maximum(np.maximum(s.lo - P, P - s.hi), 0); b = np.sqrt((q * q).sum(1)); k = np.where(b < d)[0]
        if len(k): d[k] = np.minimum(d[k], np.maximum(s.f(P[k]), b[k]))
    return d
def occlusion(P, N, L, port=1.):
    o = np.zeros(len(P), F); w = 1.
    for h in (.06, .14, .28, .5, .85): h *= port; o += F(w) * np.clip(h - scene(P + N * F(h), L), 0, h) / F(h); w *= .72
    return np.clip(1 - o / 2.6 * 1.25, .05, 1)
def ombre(P, N, L, dir, dur=7., n=18):
    dir = np.array(dir, F); dir /= np.linalg.norm(dir); r = np.ones(len(P), F); t = np.full(len(P), F(.07)); O = P + N * F(.04); v = np.arange(len(P))
    for _ in range(n):
        d = scene(O[v] + dir * t[v][:, None], L); r[v] = np.minimum(r[v], np.clip(dur * d / t[v], 0, 1)); t[v] += np.clip(d, .06, .7); v = v[(r[v] > .01) & (t[v] < 9)]
        if not len(v): break
    return r * r * (3 - 2 * r)

class Monde:
    """Une couleur s'écrit « #rrvvbb » ou « #rrvvbb:matière ». Le verre d'un groupe part dans un calque à lui (nom~v), dessiné après le reste.
    Un monde = des groupes. Chaque groupe bouge d'un bloc autour de son pivot. fixe=True : il fait de l'ombre aux autres."""
    def __init__(s, nom, cle=(.5, 1., .45), rayon=5.2): s.nom, s.cle, s.R, s.G = nom, cle, rayon, []
    def groupe(s, nom, pieces, pivot=(0, 0, 0), fixe=True, sol=False): s.G.append(dict(nom=nom, pieces=pieces, pivot=pivot, fixe=fixe, sol=sol)); return s
    def cuire(s, carte=384 if PAS == 1 else 144):
        t0 = time.time(); fixes = [p[0] for g in s.G if g["fixe"] for p in g["pieces"]]; tete, blocs = [], []; nv = 0
        def m_(q): return q[1].split(":")[1] if ":" in q[1] else "satin"
        def ombrant(q): return m_(q) != "verre"
        fixes = [p[0] for g in s.G if g["fixe"] for p in g["pieces"] if ombrant(p)]; G2 = []
        for g in s.G:
            a, b = [q for q in g["pieces"] if ombrant(q)], [q for q in g["pieces"] if not ombrant(q)]
            if a: G2.append({**g, "pieces": a})
            if b: G2.append({**g, "nom": g["nom"] + "~v", "pieces": b, "sol": False, "tous": a})
        for g in G2:
            V, N, C, T, A, M = [], [], [], [], [], []; b = 0; L = fixes if g["fixe"] else [p[0] for p in g["pieces"] + g.get("tous", [])]
            for i, q in enumerate(g["pieces"]):
                f, coul, pas = q[:3]; mat = MAT[m_(q)] * 1000 + (q[3] if len(q) > 3 else 0) * 900; coul = coul.split(':')[0]
                try: p, n, t = mailler(f, pas)
                except ValueError as e: raise SystemExit(f"⛔ {s.nom} / {g['nom']} / pièce {i} : {e}")
                ao = occlusion(p, n, L); om = ombre(p, n, L, s.cle) if g["fixe"] else np.ones(len(p), F)
                V.append(p); N.append(n); T.append(t + b); b += len(p); C.append(np.tile(rvb(coul), (len(p), 1))); A.append(np.stack([ao, om], 1)); M.append(np.full(len(p), mat, F))
            V, N, C, T, A, M = map(np.concatenate, (V, N, C, T, A, M)); V = V - np.array(g["pivot"], F); nv += len(V)
            tete.append(dict(nom=g["nom"], pivot=[float(x) for x in g["pivot"]], sol=g["sol"], nv=len(V), nt=len(T))); blocs += [V.astype(F), N.astype(F), C.astype(F), A.astype(F), M.astype(F), T.astype(np.uint32)]
        if carte:                                                                                # l'ombre douce posée au sol, en image
            u = (np.arange(carte) + .5) / carte * 2 * s.R - s.R; X, Z = np.meshgrid(u, u); P = np.stack([X.ravel(), np.zeros(X.size), Z.ravel()], 1).astype(F); H = np.tile(np.array([0, 1, 0], F), (len(P), 1)); L = [p[0] for g in s.G if g["fixe"] and not g["sol"] for p in g["pieces"] if ombrant(p)]
            a = occlusion(P, H, L, 1.25).reshape(carte, carte); o = ombre(P, H, L, s.cle, 5.).reshape(carte, carte); Image.fromarray((np.stack([a, o, np.zeros_like(a)], 2) * 255).astype(np.uint8)).save(os.path.join(SORTIE, s.nom + "-sol.png"))
        with open(os.path.join(SORTIE, s.nom + ".brut"), "wb") as f:
            j = json.dumps(dict(nom=s.nom, rayon=s.R, cle=s.cle, groupes=tete)).encode(); f.write(np.uint32(len(j)).tobytes()); f.write(j + b" " * ((4 - (4 + len(j)) % 4) % 4))
            for x in blocs: f.write(x.tobytes())
        print(f"{s.nom} : {len(s.G)} groupes, {nv} points, {time.time() - t0:.1f} s")
