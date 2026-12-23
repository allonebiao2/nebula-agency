# -*- coding: utf-8 -*-
"""Le socle des Nike et des Jordan : les logos, les semelles en caoutchouc surpiquées, l'imprimé éléphant."""
import json
import numpy as np
from chaussure import *
SWOOSH = "M24 7.8L6.442 15.276c-1.456.616-2.679.925-3.668.925-1.12 0-1.933-.392-2.437-1.177-.317-.504-.41-1.143-.28-1.918.13-.775.476-1.6 1.036-2.478.467-.71 1.232-1.643 2.297-2.8a6.122 6.122 0 00-.784 1.848c-.28 1.195-.028 2.072.756 2.632.373.261.886.392 1.54.392.522 0 1.11-.084 1.764-.252L24 7.8z"
def svg(w, h, corps, l=900): return dessin(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}">{corps}</svg>', l)
def jumpman(coul, l=700): p = json.loads((C / "_outils/trace/jumpman.json").read_text()); return svg(400, 391, f'<path fill="{coul}" d="M' + "L".join(f"{a} {b}" for a, b in p) + 'Z"/>', l)
def nike_mot(coul, fond="none", l=800, swoosh=True, w=300, h=170): return svg(w, h, f'<rect width="{w}" height="{h}" fill="{fond}"/><g fill="{coul}"><text x="{w / 2 - 4}" y="{h * .5}" font-family="Futura,Century Gothic,Arial" font-weight="900" font-style="italic" font-size="78" text-anchor="middle" textLength="190" lengthAdjust="spacingAndGlyphs" stroke="{coul}" stroke-width="5">NIKE</text>' + (f'<path transform="translate({w / 2 - 118} {h * .36}) scale(9.6 7.4)" d="{SWOOSH}"/>' if swoosh else "") + '</g>', l)
def ailes(coul, l=900): return svg(400, 190, f'<g fill="none" stroke="{coul}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><circle cx="200" cy="104" r="42"/><path d="M160 92Q200 112 240 92M160 118Q200 98 240 118M200 62V146"/>' + "".join(f'<path d="M{200 + s * 48} {70 + 13 * i}Q{200 + s * (120 - 4 * i)} {58 + 13 * i} {200 + s * (190 - 17 * i)} {44 + 17 * i}"/>' for s in (-1, 1) for i in range(6)) + f'</g><path id="a" d="M62 74Q200 -18 338 74" fill="none"/><text font-family="Arial" font-weight="900" font-size="40" fill="{coul}" text-anchor="middle"><textPath href="#a" startOffset="50%" textLength="270">AIR JORDAN</textPath></text>', l)
def au_dos(c, im, y, larg, ep=1., mat=None, x=260): c.image(im, (0, y), larg, ep=ep, mat=mat, repere=(np.where(c.P[..., 0] < x, c.P[..., 2], 9999).astype(F32), c.P[..., 1]))
CROISE = lambda leve=(2, 9), droit=True: lambda n: ([(n - 1, 1, n - 1, -1, 2)] if droit else []) + [b for i in range(n - 1, 0, -1) for b in ((i, 1, i - 1, -1, leve[0]), (i, -1, i - 1, 1, leve[1]))]


def cupsole(s, blanc, sem, lim, piq=34, crans=(), pointe=1190, coul_piq="#d4d5da", larg_cran=3.2, mat="gomme", texture=1.4, retrait=2.2):
    """la semelle surpiquée : le flanc, la rainure et ses longs points, la semelle d'usure sous la ligne `lim`, ses crans"""
    for c in s.sem:
        c.teinte(np.ones((c.h, c.w), F32), blanc, "gomme"); X, Y = c.P[..., 0], c.P[..., 1]; b = (Y - Pch(*np.array(lim, float).T)(np.clip(X, lim[0][0], lim[-1][0]))).astype(F32); m = np.clip(b + .5, 0, 1); c.bruit(260, .3, 3)
        c.teinte(m, sem, mat); c.H -= (retrait * pas(-1, 1, b) + 1.4 * np.exp(-(b / 1.8) ** 2)).astype(F32); c.C *= (1 - .25 * np.exp(-(b / 1.8) ** 2))[..., None]
        if piq: g = np.exp(-((c.dh - piq) / 3.6) ** 2); c.H -= (2.4 * g).astype(F32); c.C *= (1 - .13 * g)[..., None]; c.couture(np.abs(c.dh - piq), c.le_long, 0, coul_piq, pas_=58, long=53, larg=4.2, haut=1.7, ombre=.05)
        for x in crans: g = np.exp(-((X - x) / larg_cran) ** 4) * m; c.H -= (6 * g).astype(F32); c.C *= (1 - .6 * g)[..., None]
        if pointe: u, v = c.le_long, Y; w = lambda a, p: 1 - 2 * np.abs(np.mod(a / p, 1) - .5); q = (m * pas(pointe, pointe + 4, X)); c.H += (texture * q * (np.minimum(w(u + v, 13), w(u - v, 13)) - .4)).astype(F32)


def elephant(U, taille=1., clair="#a9a7ab", noir="#23263f", part=.2):
    """l'imprimé éléphant : des taches qui se touchent presque, un réseau de fentes sombres"""
    f = C / "_sources/_dessins/elephant3.npy"
    if not f.exists():      # des cellules, réunies au hasard deux à deux ou trois à trois, séparées par des fentes
        r = np.random.default_rng(11); n = 620; p = r.random((n, 2)) * 1024; g = np.arange(n); q9 = np.concatenate([p + [i, j] for i in (-1024, 0, 1024) for j in (-1024, 0, 1024)]); id9 = np.tile(np.arange(n), 9); T = cKDTree(q9)
        for i in r.permutation(n)[: int(n * .85)]: v = [k for k in id9[T.query(p[i], 6)[1]] if k != i]; g[g == g[i]] = g[v[r.integers(0, 3)]] if (g == g[i]).sum() < 4 else g[i]
        y, x = np.mgrid[0:1024, 0:1024].astype(float); b = lambda k: nd.gaussian_filter(np.random.default_rng(k).normal(size=(1024, 1024)), 13, mode="wrap") * 13 * 3.6 * 9; d, i = T.query(np.stack([x + b(1), y + b(2)], -1).reshape(-1, 2), 9, workers=-1); G = g[id9[i]]; o = G != G[:, :1]; k = np.where(o.any(1), o.argmax(1), 8); e = (d[np.arange(len(d)), k] - d[:, 0]).reshape(1024, 1024); e = nd.gaussian_filter(e + b(3) * .5, 4.4, mode="wrap"); np.save(f, e.astype(F32))
    a = np.load(f); k = 1024 / (640 * taille); u, v = np.mod(U[..., 0] * k, 1024), np.mod(U[..., 1] * k, 1024); e = cv2.remap(np.pad(a, ((0, 1), (0, 1)), "wrap"), u.astype(F32), v.astype(F32), cv2.INTER_LINEAR); q = np.quantile(a, part); m = pas(q - 1.6, q + 1.6, e).astype(F32)[..., None]; return lit(noir) * (1 - m) + lit(clair) * m, m[..., 0]


def imprime(c, D, f, ep=3.4, mat="daim", piq=(), r=2.4, creux=0.):
    """une pièce qui porte un motif : f = (couleurs, relief) de la nappe entière"""
    d, L = c.piece(None, ep=ep, r=r, D=D, mat=mat); m = np.clip(d + .5, 0, 1).astype(F32); c.C[:] = c.C * (1 - m[..., None]) + f[0] * m[..., None]; c.H += (creux * f[1] * m).astype(F32)
    for p in piq: c.couture(d, L, *p)
    return d, L


def mouchete(c, m, coul, n=900, r=(1.2, 5.5), graine=3):
    """des éclaboussures de peinture, au hasard mais toujours les mêmes"""
    g = np.random.default_rng(graine + (c.cote > 0)); h, w = c.h, c.w; k = np.stack([g.integers(0, h, n), g.integers(0, w, n)], 1); q = c.P[k[:, 0], k[:, 1]]; ra = r[0] + (r[1] - r[0]) * g.random(n) ** 5; d, i = cKDTree(q).query(c.P.reshape(-1, 3), distance_upper_bound=r[1] + 2, workers=-1); ok = np.isfinite(d); e = np.zeros(h * w, F32); e[ok] = np.clip(ra[i[ok]] - d[ok] + .5, 0, 1); c.teinte(e.reshape(h, w) * m, coul)


def zone(c, poly, coul, mat="gomme", **k): return c.piece(poly, coul, mat, **k)


def liege(U, taille=1.):
    """le liège : des grains de plusieurs bruns, tassés, avec des fentes sombres par endroits ; rend (couleurs, relief)"""
    f = C / "_sources/_dessins/liege.npz"
    if not f.exists():
        r = np.random.default_rng(5); n = 1500; p = r.random((n, 2)) * 1024; q9 = np.concatenate([p + [i, j] for i in (-1024, 0, 1024) for j in (-1024, 0, 1024)]); T = cKDTree(q9); y, x = np.mgrid[0:1024, 0:1024].astype(float); b = lambda k, s: (lambda a: a / a.std())(nd.gaussian_filter(np.random.default_rng(k).normal(size=(1024, 1024)), s, mode="wrap"))
        d, i = T.query(np.stack([x + b(1, 7) * 7, y + b(2, 7) * 7], -1).reshape(-1, 2), 2, workers=-1); e = (d[:, 1] - d[:, 0]).reshape(1024, 1024); k = (i[:, 0] % n).reshape(1024, 1024); pal = np.array([lit(c) for c in ("#c18d5e", "#b67f50", "#cc9a6c", "#a97246", "#c0875a", "#d3a478", "#b9835a", "#9c683f")]); col = pal[r.integers(0, len(pal), n)] * (1 + r.normal(0, .05, (n, 1))); I = col[k]; I = I * (1 + .05 * b(4, 1.2) + .05 * b(5, 5))[..., None]; fente = np.exp(-(e / 1.7) ** 2) * pas(.15, 1.1, b(6, 14)); trou = pas(2.5, 2.9, b(7, 2.6)); m = np.clip(fente * .85 + trou * .8, 0, 1)[..., None]; I = I * (1 - m) + lit("#4b3020") * m; I = nd.gaussian_filter(I, (.7, .7, 0), mode="wrap"); np.savez(f, c=np.clip(I, 0, 1).astype(F32), h=(-1.6 * m[..., 0] + .35 * np.clip(e / 8, 0, 1)).astype(F32))
    z = np.load(f); k = 1024 / (620 * taille); u, v = np.mod(U[..., 0] * k, 1024).astype(F32), np.mod(U[..., 1] * k, 1024).astype(F32); g = lambda a: cv2.remap(np.pad(a, ((0, 1), (0, 1)) + ((0, 0),) * (a.ndim - 2), "wrap"), u, v, cv2.INTER_LINEAR); return g(z["c"]), g(z["h"])


def craquele(c, force=1., taille=1.):
    """le caoutchouc « vieilli » : une peau finement ridée"""
    g = lambda s, k: cv2.GaussianBlur(np.random.default_rng(k).normal(size=(c.h, c.w)).astype(F32), (0, 0), s) * s; a = g(2.6 * taille, 1) - g(4.6 * taille, 1); a /= a.std(); c.H += (force * np.clip(.7 - np.abs(a), -.6, .7)).astype(F32)


def liege3(P, pas_=21., graine=5):
    """le liège « dans la masse » : les grains sont semés dans l'espace, donc ni étirement ni raccord entre les pièces"""
    h, w = P.shape[:2]; X = P.reshape(-1, 3).astype(float); r = np.random.default_rng(graine); a = np.array([-120., -160., -280.]); n = (np.array([1760., 960., 560.]) / pas_).astype(int)
    G = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing="ij"), -1).reshape(-1, 3); G = a + (G + r.random(G.shape)) * pas_; onde = lambda k: sum(np.sin(X @ (r.normal(size=3) / (4.5 + 5 * j)) + r.random() * 7)[:, None] * r.normal(size=3) for j in range(k))
    d, i = cKDTree(G).query(X + onde(4) * 1.5, 2, workers=-1); e = d[:, 1] - d[:, 0]; pal = np.array([lit(c) for c in ("#cd9a72", "#c69069", "#d6a881", "#bd865f", "#cb966e", "#d9ae8b", "#c58f6a", "#b9825c")]); col = pal[r.integers(0, len(pal), len(G))] * (1 + r.normal(0, .03, (len(G), 1))); C_ = col[i[:, 0]]
    fin = r.normal(size=(h, w)).astype(F32); g = lambda s: (lambda b: (b / b.std()).reshape(-1))(cv2.GaussianBlur(fin, (0, 0), s)); C_ = C_ * (1 + .035 * g(1.) + .03 * g(3.5))[:, None]; q = r.random(len(G))[i[:, 0]]; m = np.clip(np.exp(-(e / .85) ** 2) * pas(.45, .75, q) * .8 + pas(2.3, 2.8, g(2.2)) * .7, 0, 1)
    return np.clip(C_ * (1 - m[:, None]) + lit("#553723") * m[:, None], 0, 1).reshape(h, w, 3).astype(F32), (-m).reshape(h, w).astype(F32)


def anse(s, pts, larg, ep, coul, mat="lacet", vign=None, n=36, **k):
    """une tirette en boucle : la ligne vue de côté (px déjà recalés), le dessin tourné vers le dehors"""
    p = lisse(pts); l = longueur(p); p = np.stack([np.interp(np.linspace(0, l[-1], n), l, p[:, j]) for j in (0, 1)], 1); P = np.concatenate([p, np.zeros((n, 1))], 1); c = P.mean(0); return s.ruban(P, P - c, larg, ep, coul, mat, bouts=True, vign=vign, **k)


def confettis(c, m, tons, n=160, long=9., r=2.7, graine=4, haut=1.6):
    """des points de broderie semés dans la zone m : tons = [(couleur, x0, x1), …]"""
    g = np.random.default_rng(graine + (c.cote > 0)); y, x = np.nonzero(m > .8); k = g.permutation(len(y))[:n * 6]; q = c.P[y[k], x[k]]; garde = []
    for i, p in enumerate(q):
        if all(np.linalg.norm(p - q[j]) > 21 for j in garde): garde.append(i)
        if len(garde) >= n: break
    q = q[garde]; a = g.normal(-1.2, .55, len(q)); d = np.stack([np.cos(a), np.sin(a), np.zeros(len(q))], 1) * long * (.7 + .6 * g.random(len(q)))[:, None]; t = np.linspace(-1, 1, 7); pts = (q[:, None] + d[:, None] * t[None, :, None]).reshape(-1, 3); D, i = cKDTree(pts).query(c.P.reshape(-1, 3), distance_upper_bound=r + 2, workers=-1); ok = np.isfinite(D); e = np.zeros(c.h * c.w, F32); e[ok] = np.clip(r - D[ok] + .5, 0, 1); id_ = np.zeros(c.h * c.w, int); id_[ok] = i[ok] // 7; e = e.reshape(c.h, c.w); id_ = id_.reshape(c.h, c.w)
    choix = np.array([g.choice([j for j, (_, a_, b_) in enumerate(tons) if a_ <= p[0] <= b_] or [0]) for p in q]); C_ = np.array([lit(k_[0]) for k_ in tons])[choix[id_]]; c.C[:] = (c.C * (1 - e[..., None]) + C_ * e[..., None]).astype(F32); c.H += (haut * e).astype(F32); c.M[e > .5] = MAT["lacet"]


def dessus(Q, courbe, pied=()):
    """tout ce qui est au-dessus d'une courbe qui fait le tour de la chaussure : elle finit d'aplomb sur l'arête"""
    x, y = courbe[-1][:2]; return Q([(-90, courbe[0][1], 1)] + list(courbe[:-1]) + [(x - 5, y + 5), (x, y - 12, 1), (x, -260, 1), (-90, -260, 1)])
