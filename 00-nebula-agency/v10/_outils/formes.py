# -*- coding: utf-8 -*-
"""Les objets des mondes, modelés comme des produits : proportions vraies, arêtes fines, une matière par pièce.
Chaque fonction rend une liste de pièces (forme, « couleur:matière », finesse, lumière)."""
import math
from shapely.geometry import LineString, Point, box
from shapely.ops import unary_union
from atelier import *
from atelier import _ar, _coller, _sens
OR, AC, NOIR, IVO = "#c9a062:metal", "#9aa3b8:metal", "#0b0e1a:laque", "#e4ded2"
def poser(L, x=0, y=0, z=0, ry=0, rx=0, rz=0, e=1):
    """déplace tout un objet ; la finesse suit la taille"""
    R = []
    for q in L:
        f = q[0]
        if e != 1: f = f.e(e)
        if rz: f = f.rz(rz)
        if rx: f = f.rx(rx)
        if ry: f = f.ry(ry)
        R.append((f.t(x, y, z), q[1], q[2] * e, *q[3:]))
    return R
def arr(l, h, r, x=0, y=0, n=6):
    """contour d'un rectangle aux coins ronds"""
    r = min(r, l / 2 - 1e-3, h / 2 - 1e-3); return [(x + sx * (l / 2 - r) + r * math.cos(a), y + sy * (h / 2 - r) + r * math.sin(a)) for sx, sy, d in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for a in np.radians(np.linspace(d, d + 90, n))]
def carte(l, h, ep, r=.08, trous=(), a=.02): return plaque(arr(l, h, r), ep, a, 0, trous, 0)
def pts(p): return list(p.exterior.coords)[:-1]
def trait(P, w, h, a=.02):
    """un trait épais, bouts ronds : coche, notes, dessins"""
    return plaque(pts(LineString(P).buffer(w, quad_segs=5)), h, a, 0, (), 0)
def tige(a, b, r): return baton(a, b, r)
def ile(R=5., dessus="#3a4560", flanc="#1c2a55", lueur="#fff3d6"):
    """le socle : un plateau de présentation, un filet d'or, une lumière dessous, un pied de verre"""
    return [(tour([(0, -.3), (R - .06, -.3), (R, -.24), (R, -.05), (R - .05, 0), (0, 0)], .05), dessus, .13), (cyl(R * .985, .07, .03).t(0, -.35), OR, .1), (tour([(0, -.98), (R * .8, -.98), (R * .94, -.72), (R * .955, -.39), (0, -.39)], .1), flanc + ":laque", .13), (tore(R * .74, .035).t(0, -1.01), lueur, .1, 1.), (cyl(R * .7, .16, .06).t(0, -1.12), "#8ea6d8:verre", .13)]
def etoile4(c="#fff3d0:metal", k=1.): return [(taillee(etoile2(4, 1, .27), .42).e(k), c, .05 * k)]
def etoile5(c="#d9a94f:metal", k=1.): return [(taillee(etoile2(5, .98, .43), .5).e(k), c, .05 * k)]
def coeur(c="#d8ac5c:laque", k=1.): return [(coussin(coeur2(.8, 60), .42).e(k), c, .045 * k)]
def sac(c="#9a5430", c2="#6b351c", c3=OR):
    """un sac à main : corps en cuir, rabat piqué, anses, fermoir et anneaux en métal"""
    cu, cf = c + ":cuir", c2 + ":cuir"; rab = [(-.485, .735), (.485, .735), (.47, .42), (.3, .3), (-.3, .3), (-.47, .42)]; pq = [(-.44, .7, .235), (-.43, .44, .235), (-.285, .335, .235), (0, .335, .235), (.285, .335, .235), (.43, .44, .235), (.44, .7, .235)]
    return [(plaque([(-.54, .04), (.54, .04), (.47, .72), (-.47, .72)], .38, .1, .02), cu, .045), (boite(1.1, .06, .4, .05).t(0, .045), cf, .04), (plaque(rab, .045, .04, .012).t(0, 0, .205), cu, .035), (boite(.98, .045, .43, .04).t(0, .74), cf, .035), (fil(pq, .0065, 3), "#e0b98a", .02),
            (fil([(-.26, .72, .13), (-.25, .98, .13), (-.14, 1.14, .11), (0, 1.18, .1), (.14, 1.14, .11), (.25, .98, .13), (.26, .72, .13)], .03, 4), cf, .03), (fil([(-.26, .72, -.13), (-.25, .98, -.13), (-.14, 1.14, -.11), (0, 1.18, -.1), (.14, 1.14, -.11), (.25, .98, -.13), (.26, .72, -.13)], .03, 4), cf, .03),
            (uni(*[cyl(.043, .05, .012).t(x, .77, z) for x in (-.26, .26) for z in (-.13, .13)], carte(.2, .13, .03, .035).t(0, .34, .24), cyl(.034, .045, .01).rx(90).t(0, .34, .265), *[boule(.028).t(x, .015, z) for x in (-.42, .42) for z in (-.13, .13)]), c3, .022)]
def flacon(c="#b98545", c2="#131a33", c3=IVO):
    """un parfum : verre épais, liquide teinté, col doré, bouchon laqué"""
    return [(boite(.72, .8, .36, rr=.075).t(0, .41), c + ":verre", .045), (boite(.58, .54, .23, rr=.05).t(0, .36), c + ":laque", .045, .12), (cyl(.135, .1, .02).t(0, .85), OR, .025), (cyl(.075, .1, .01).t(0, .92), AC, .025), (cyl(.17, .3, .04).t(0, 1.08), c2 + ":laque", .028), (cyl(.174, .035, .01).t(0, .955), OR, .025),
            (carte(.36, .24, .014, .02, a=.004).t(0, .42, .186), c3 + ":papier", .03), (uni(boite(.22, .022, .008, .003).t(0, .46, .195), boite(.14, .014, .008, .003).t(0, .4, .195)), OR, .02)]
def gateau(c="#efe3d0", c2="#5a2a1c", c3="#8e1220"):
    """un gâteau : deux étages de crème, nappage qui coule, perles pochées, cerise"""
    g = [cyl(.475, .1, .09).t(0, .585)] + [baton((.462 * math.cos(a), .57, .462 * math.sin(a)), (.47 * math.cos(a), .57 - l, .47 * math.sin(a)), .046) for a, l in [(i * math.pi / 8, [.15, .27, .12, .22, .18, .3, .13, .2][i % 8]) for i in range(16)]]
    return [(tour([(0, 0), (.42, 0), (.44, .025), (.64, .05), (.66, .075), (0, .075)], .02), IVO + ":laque", .04), (uni(cyl(.46, .24, .05).t(0, .2), cyl(.46, .24, .05).t(0, .455)), c + ":creme", .045), (cyl(.465, .035, .015).t(0, .328), "#fff8ef:creme", .035), (fond(.045, *g), c2 + ":laque", .032),
            (uni(*[oeuf(.05, .042, .05).t(.47 * math.cos(a), .1, .47 * math.sin(a)) for a in np.linspace(0, 6.283, 26, False)]), "#fff8ef:creme", .034), (uni(*[oeuf(.055, .06, .055).t(.36 * math.cos(a), .665, .36 * math.sin(a)) for a in np.linspace(0, 6.283, 12, False)]), "#fff8ef:creme", .03),
            (boule(.105).t(0, .73), c3 + ":laque", .03), (fil([(0, .82, 0), (.03, .96, 0), (.12, 1.04, 0)], .011), "#4d6b2f", .016)]
from scipy.interpolate import PchipInterpolator
_X = np.array([-.67, -.655, -.6, -.48, -.34, -.2, -.05, .1, .25, .4, .55, .66, .715, .73]); _W = PchipInterpolator(_X, [0, .06, .125, .165, .17, .16, .16, .178, .197, .203, .185, .13, .06, 0]); _H = PchipInterpolator(_X, [.36, .5, .64, .69, .665, .635, .605, .545, .47, .4, .345, .285, .22, .16])
def _pied(x, a, o=0):
    """la peau de la basket : x le long du pied, a de 0 (bord droit) à pi (bord gauche), o = épaisseur ajoutée"""
    w, h = np.maximum(_W(np.clip(x, -.67, .73)), 0), _H(np.clip(x, -.67, .73)); c, s = np.cos(a), np.clip(np.sin(a), 0, 1); return x, .13 + (h - .13 + o) * s ** .72, (w + o) * np.sign(c) * np.abs(c) ** .8
def basket(c=IVO, c2="#1f3f9a", c3="#c9a062"):
    """une basket, pointe vers +x : tige galbée, empiècements, col matelassé, lacets, semelle en trois couches"""
    plan = [(-.68, -.09), (-.6, -.17), (-.42, -.2), (-.1, -.185), (.2, -.215), (.48, -.23), (.66, -.17), (.75, -.03), (.715, .1), (.5, .21), (.2, .2), (-.1, .185), (-.42, .2), (-.6, .17), (-.68, .09)]; pl = pts(Polygon(plan).buffer(-.05).buffer(.1, quad_segs=6).buffer(-.05, quad_segs=6)); sol = lambda e, h, k=0: plaque([(x * (1 + k), y * (1 + k)) for x, y in pl], h, .03, 0, (), 0).rx(-90).t(0, e)
    om = fond(.15, oeuf(.33, .17, .2).t(.4, .22), oeuf(.44, .24, .2).t(-.04, .3), oeuf(.27, .3, .18).t(-.41, .38)); P = math.pi
    def pan(x0, x1, a0, a1, o=.007, pente=0., n=18, m=9): return nappe(lambda u, v: _pied(x0 + (x1 - x0) * u + pente * (v - .5), a0 + (a1 - a0) * v, o), n, m, om, False, False)
    cote = lambda x0, x1, a0, a1, **k: [pan(x0, x1, a0, a1, **k), pan(x0, x1, P - a0, P - a1, **k)]; ya = lambda x: float(_H(x))
    return [(pan(-.669, .729, 0, P, 0, n=56, m=27), c + ":cuir", .034), (sol(.02, .04, .01), c2 + ":cuir", .04), (sol(.085, .1), IVO, .04), (sol(.142, .02, -.02), c3 if ":" in c3 else c3 + ":satin", .04),
            (uni(pan(.5, .728, .0, P, .009, n=14, m=21), *cote(-.668, -.47, .0, .95, o=.009, n=12)), c2 + ":cuir", .025), (uni(*cote(-.46, .3, .4, .52, o=.01, n=22, m=4), *cote(-.12, .02, .1, .4, o=.009, pente=.1, n=6, m=6)), c2 + ":cuir", .02), (uni(*cote(-.02, .36, 1.02, 1.2, o=.012, n=12, m=5)), IVO + ":cuir", .02),
            (tore(.17, .036).m([[1.12, 0, 0], [0, 1, 0], [0, 0, .74]]).rz(-9).t(-.37, .68), c2 + ":tissu", .03), (oeuf(.175, .02, .115).rz(-9).t(-.37, .685), "#0b0e1a:papier", .03), (fond(.05, oeuf(.05, .13, .1).rz(20).t(-.165, .74), oeuf(.12, .03, .085).rz(-20).t(-.07, .635)), c2 + ":tissu", .028),
            (uni(*[fil([np.array(_pied(np.array(x), np.array(a), .014 + .012 * math.sin((a - .95) / 1.24 * P)), float) for a in np.linspace(.95, 2.19, 6)], .014, 3) for x in np.linspace(.0, .33, 6)]), IVO + ":tissu", .02)]
def robe(c="#26366e", c2=OR, cintre=False):
    """une robe plissée ; les plis s'effacent à la taille"""
    P = np.array([(0, .47), (.12, .43), (.3, .345), (.5, .245), (.66, .168), (.74, .165), (.86, .205), (.98, .225), (1.1, .205)]); r = lambda y: np.interp(y, P[:, 0], P[:, 1])
    def f(u, v): y = 1.1 * v; q = np.clip(1 - y / .66, 0, 1); R = r(y) * (1 + .13 * q ** .8 * np.cos(u * 6.2832 * 13)); return R * np.cos(u * 6.2832), y + .015 * q * np.cos(u * 6.2832 * 13), R * np.sin(u * 6.2832) * .82
    L = [(nappe(f, 104, 17, tour([(0, 0), *[(a, y) for y, a in P], (0, 1.1)], .02), True), c + ":tissu", .05), (tore(.168, .024).m([[1, 0, 0], [0, 1.3, 0], [0, 0, .84]]).t(0, .7), c2, .022), (uni(fil([(-.14, 1.07, .06), (-.12, 1.26, 0), (-.14, 1.07, -.06)], .014), fil([(.14, 1.07, .06), (.12, 1.26, 0), (.14, 1.07, -.06)], .014)), c + ":tissu", .018)]
    return L + ([(uni(fil([(-.21, 1.2, 0), (0, 1.31, 0), (.21, 1.2, 0)], .016), fil([(0, 1.31, 0), (0, 1.4, 0), (.05, 1.45, 0), (0, 1.5, 0), (-.05, 1.46, 0)], .011)), AC, .02)] if cintre else [])
def telephone(corps="#2a3044", ecran="#1a2140", h=3.6, l=1.85, ep=.3):
    """un téléphone : cadre en métal, dalle noire, écran allumé, îlot, boutons ; la face reste à z = ep / 2"""
    e, r = ep * .62, l * .15; z = ep / 2
    return [(plaque(arr(l, h, r, n=8), e, .14, 0, (), 0).t(0, 0, z - e / 2), corps + ":metal", .06), (plaque(arr(l - .045, h - .045, r - .02, n=8), .02, .02, 0, (), 0).t(0, 0, z + .004), NOIR, .06), (plaque(arr(l - .13, h - .13, r - .06, n=8), .012, .01, 0, (), 0).t(0, 0, z + .014), ecran + ":ecran", .06, .5), (carte(l * .27, l * .072, .012, .06, a=.004).t(0, h / 2 - .075 - l * .075, z + .025), NOIR, .03),
            (uni(boite(.03, h * .1, e * .34, .012).t(l / 2 + .008, h * .16, z - e / 2), boite(.03, h * .06, e * .34, .012).t(-l / 2 - .008, h * .2, z - e / 2), boite(.03, h * .06, e * .34, .012).t(-l / 2 - .008, h * .12, z - e / 2)), corps + ":metal", .03), (carte(l * .42, l * .42, .05, .1).t(-l * .22, h / 2 - l * .32, z - e - .02), corps + ":laque", .05), (uni(*[cyl(l * .075, .05, .015).rx(90).t(-l * .22 + a, h / 2 - l * .32 + b, z - e - .05) for a, b in ((-l * .09, l * .09), (l * .09, -l * .09))]), NOIR, .04)]
def feuilles(C, n, t=.13, g=0, ouvre=.55):
    """de vraies feuilles, posées sur des boules (x, y, z, r) et tournées vers le dehors"""
    r = np.random.RandomState(g); C = np.array(C, float); w = C[:, 3] ** 2; k = r.choice(len(C), n, p=w / w.sum()); d = r.normal(size=(n, 3)); d /= np.linalg.norm(d, axis=1)[:, None]; P0 = C[k, :3] + d * C[k, 3:4]; dedans = np.array([((np.linalg.norm(p - C[:, :3], axis=1) < C[:, 3] * .97).any()) for p in P0]); P0, d = P0[~dedans], d[~dedans]
    e = np.cross(d, r.normal(size=d.shape)); e /= np.linalg.norm(e, axis=1)[:, None]; q = np.cross(d, e); ax = e * (1 - ouvre) + d * ouvre; ax /= np.linalg.norm(ax, axis=1)[:, None]; no = np.cross(ax, q); L = t * r.uniform(.75, 1.25, len(P0))[:, None]
    V = np.stack([P0, P0 + ax * L * .5 + q * L * .27 + no * L * .06, P0 + ax * L, P0 + ax * L * .5 - q * L * .27 + no * L * .06, P0 + ax * L * .52 - no * L * .03], 1); m = len(P0); T = np.array([[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]); N = np.repeat((d * .75 + no * np.sign((no * d).sum(1))[:, None] * .5)[:, None], 5, 1); N[:, 1] += q * .3; N[:, 3] -= q * .3; N /= np.linalg.norm(N, axis=2)[..., None]
    T = (T[None] + 5 * np.arange(m)[:, None, None]).reshape(-1, 3); V, N = V.reshape(-1, 3), N.reshape(-1, 3); bo = [boule(c[3] + t * .25).t(*c[:3]) for c in C]; u = fond(0, *bo); return S(u.f, u.lo - t, u.hi + t, lambda pas: _coller([(V, N, T), (V, N, T[:, ::-1])]))
def buis(C, c="#2c6b50", n=300, t=.13, g=0):
    """un feuillage taillé : le cœur sombre, puis les feuilles"""
    s = "#%02x%02x%02x" % tuple(int(x * 255 * .55) for x in rvb(c)); return [(uni(*[boule(r * .97).t(x, y, z) for x, y, z, r in C]), s + ":feuille", .1), (feuilles(C, n, t, g), c + ":feuille", .1)]
def arbre(c="#2c6b50", c2="#4a3224", k=1., g=0):
    """un buis taillé en boule sur sa tige"""
    return [(q[0].e(k), *q[1:]) for q in buis([(0, 1.72, 0, .58), (.22, 1.95, .1, .4), (-.2, 1.5, .12, .42)], c, 620, .17, g)] + [(baton((0, 0, 0), (0, 1.3, 0), .062, .05).e(k), c2 + ":bois", .05 * k)]
def feuillage(c="#2c6b50", n=9, k=1.):
    """une plante d'intérieur : des feuilles arquées, nervurées"""
    L = []
    for i in range(n):
        a, h, d = i * 2.399, .98 - .46 * i / n, .24 + .5 * i / n; ca, sa = math.cos(a), math.sin(a); w = .115 + .03 * (i % 3)
        def f(u, v, ca=ca, sa=sa, h=h, d=d, w=w): t = np.clip(v, 0, 1); R = d * (t ** 1.35) * 1.15; y = h * (1.5 * t - .62 * t ** 2.6); b = (u - .5) * 2; W = w * np.sin(np.pi * np.clip(t * .97 + .03, 0, 1) ** .72) ** .8 * b; return R * ca - W * sa, y + .05 * np.abs(b) * np.sin(np.pi * t), R * sa + W * ca
        L.append(nappe(f, 5, 11, fil([(0, 0, 0), (d * .4 * ca, h * .62, d * .4 * sa), (d * ca, h * .86, d * sa)], w * .42, 3)))
    return [(uni(*L).e(k), c + ":feuille", .05 * k)]
def pot(c=IVO, k=1.): return [(tour([(0, 0), (.25, 0), (.36, .56), (.375, .62), (.335, .62), (.32, .54), (0, .54)], .02).e(k), c + ":pierre", .045 * k), (cyl(.315, .03, .01).t(0, .555).e(k), "#4a342b:papier", .05 * k), (tore(.262, .012).t(0, .05).e(k), OR, .03 * k)]
def bulle(c="#158a5c:laque", l=1.7, h=1., ep=.34): return [(plaque(pts(unary_union([Polygon(arr(l, h, h * .27)), Polygon([(-l * .36, -h * .3), (-l * .1, -h * .45), (-l * .4, -h * .8)]).buffer(.015)])), ep * .5, .05, 0, (), .03), c, .05)]
def coche(c=IVO, k=1., r=.085): return [(trait([(-.28, .02), (-.09, -.18), (.3, .24)], r * .72, r * 1.1).e(k), c, .035 * k)]
def arche2(l, h, n=20): r = l / 2; return [(-r, 0), (r, 0)] + [(r * math.cos(a), h - r + r * math.sin(a)) for a in np.linspace(0, np.pi, n)]
def fleur(c="#8e2a38", c2="#c79a55", k=1., n=6):
    """des pétales minces, creusés, et un cœur d'étamines"""
    L = []
    for i in range(n):
        for q, (R, z0, kk) in enumerate(((.46, .0, 1.), (.31, .035, .78))):
            a = 6.2832 * (i + .5 * q) / n
            def f(u, v, a=a, R=R, z0=z0, kk=kk): b = (u - .5) * 2; W = .165 * kk * np.sin(np.pi * np.clip(v * .86 + .06, 0, 1)) ** .6 * b; r = R * v * (1 - .1 * b * b); z = z0 + .13 * kk * v * v + .07 * b * b * v; return r * math.cos(a) - W * math.sin(a), r * math.sin(a) + W * math.cos(a), z
            L.append(nappe(f, 5, 6, oeuf(R * .5, .13, .04).t(R * .5, 0, .06).rz(math.degrees(a))))
    return [(uni(*L).e(k), c + ":creme", .06 * k), (uni(oeuf(.075, .075, .06).t(0, 0, .06), *[boule(.017).t(.075 * math.cos(a), .075 * math.sin(a), .1) for a in np.linspace(0, 6.283, 9, False)]).e(k), c2, .04 * k)]
def ballon(c="#d8ac5c", l=1.9):
    t = np.linspace(.0, np.pi, 26); return [(tour([(max(0., .53 * math.sin(a) * (1 + .1 * math.cos(a))), .62 * math.cos(a) - .05 * math.sin(a) ** 2 * (1 if math.cos(a) < 0 else 0)) for a in t], .01), c + ":laque", .055, .06), (tour([(0, -.7), (.055, -.71), (.028, -.62), (0, -.6)], .01), c + ":laque", .02), (fil([(0, -.7, 0), (.06, -.7 - l * .3, .04), (-.05, -.7 - l * .65, -.03), (0, -.7 - l, 0)], .009), IVO, .02)]
def auvent(l=4.1, n=7, prof=1.3, c="#1f3f9a", c2=IVO, inc=20, ep=.15):
    """un store banne : toile rayée tendue, lambrequin festonné, barre et bras en métal ; attaché à z = 0, y = 0"""
    w = l / n; L = []; a = math.radians(inc); dy, dz = math.sin(a) * prof, math.cos(a) * prof; f = w * .5
    for i in range(n):
        x = -l / 2 + w * (i + .5); cc = (c if i % 2 == 0 else c2) + ":tissu"; bord = pts(unary_union([box(-w / 2, -f * .5, w / 2, .02), Point(0, -f * .5).buffer(w / 2, quad_segs=6).intersection(box(-w, -f * 2, w, -f * .5 + .001))]))
        L += [(uni(boite(w, ep * .28, prof, .01).rx(inc).t(x, -dy / 2, dz / 2), plaque(bord, .024, .006, 0, (), 0).t(x, -dy, dz + .01)), cc, .055)]
    return L + [(uni(baton((-l / 2, -dy + .01, dz), (l / 2, -dy + .01, dz), prof * .02 + .008), baton((-l / 2 + .06, -dy * 1.55, 0), (-l / 2 + .06, -dy, dz * .98), prof * .015 + .006), baton((l / 2 - .06, -dy * 1.55, 0), (l / 2 - .06, -dy, dz * .98), prof * .015 + .006)), AC, .04), (boite(l + .05, ep * .9, ep * .9, .04).t(0, .02, ep * .2), IVO + ":laque", .05)]
def lampe(h=3.2, c="#12172b", l="#ffe3a1"):
    """un réverbère : fût fin, globe de verre, ampoule"""
    return [(uni(tour([(0, 0), (.26, 0), (.26, .06), (.13, .16), (.075, .42), (0, .42)], .02), baton((0, .3, 0), (0, h, 0), .046, .036), cyl(.09, .05, .015).t(0, h * .55), tour([(0, h - .02), (.1, h - .02), (.17, h + .06), (0, h + .06)], .015)), c + ":metal", .045), (boule(.27).t(0, h + .3), "#fff1cf:verre", .05), (boule(.15).t(0, h + .28), l, .04, 1.), (tour([(0, h + .55), (.13, h + .55), (.05, h + .64), (0, h + .72)], .012), c + ":metal", .03)]
def appareil(c="#d5d2ca", c2="#12172b", c3="#6f93c4"):
    """un appareil photo : capot métal, gainage cuir, objectif à bagues"""
    ob = lambda r, h, z, k: (cyl(r, h, .025).rx(90).t(.05, -.04, z), k, .035)
    return [(boite(1.5, .92, .44, rr=.07), c, .05), (boite(1.512, .5, .452, rr=.05).t(0, -.06), c2 + ":cuir", .045), (plaque([(-.3, 0), (.4, 0), (.28, .2), (-.18, .2)], .42, .06).t(0, .44), c, .035), ob(.4, .14, .27, AC), ob(.36, .16, .39, c2), (uni(*[boite(.02, .035, .1, .008).t(0, .362).rz(i * 9) for i in range(40)]).t(.05, -.04, .39), c2, .03), ob(.33, .09, .5, c2 + ":laque"), (tore(.325, .014).rx(90).t(.05, -.04, .545), OR, .025), (oeuf(.27, .27, .07).t(.05, -.04, .515), c3 + ":laque", .035, .08), (oeuf(.285, .285, .1).t(.05, -.04, .52), "#a9c0e8:verre", .035),
            (cyl(.09, .07, .015).t(-.55, .49), AC, .025), (cyl(.13, .08, .02).t(.56, .49), c2 + ":metal", .025), (carte(.26, .12, .02, .03).t(-.5, .34, .225), "#cfe0ff:ecran", .03, .3), (cyl(.028, .02, .006).rx(90).t(.56, .33, .228), "#b8313c", .02, .8)]
def micro(c="#12172b", c2="#9aa3b8"): return [(boule(.38).t(0, .75), c2 + ":grille", .045), (cyl(.392, .07, .02).t(0, .7), OR, .03), (tour([(0, -.62), (.11, -.62), (.15, -.56), (.27, .42), (.335, .5), (.335, .58), (0, .58)], .03), c, .045), (tore(.145, .014).t(0, -.5), OR, .02), (carte(.075, .15, .02, .03).t(0, .16, .262), AC, .02)]
def palette(c="#8c6544"):
    p = unary_union([shapely.affinity.scale(Point(0, 0).buffer(1, quad_segs=14), .87, .68), shapely.affinity.scale(Point(.45, -.27).buffer(1, quad_segs=14), .5, .42)]).buffer(-.12).buffer(.2).buffer(-.08); t = pts(shapely.affinity.scale(Point(.42, -.24).buffer(1, quad_segs=8), .15, .12))
    return [(plaque(pts(p), .06, .02, 0, [t], 0), c + ":bois", .05)] + [(uni(oeuf(.14, .125, .06).t(x, y, .045), oeuf(.07, .055, .06).t(x + .05, y + .03, .07)), k + ":laque", .035) for x, y, k in [(-.52, .1, "#9a5430"), (-.24, .38, "#1f3f9a"), (.16, .42, "#2f7d68"), (-.44, -.27, "#c8924a"), (.52, .24, "#26366e")]] + [(baton((-.9, -.62, .16), (.3, -.02, .12), .022, .034), "#8a5a34:bois", .025), (baton((.3, -.02, .12), (.42, .04, .115), .036), AC, .025), (baton((.42, .04, .115), (.6, .13, .11), .042, .008), "#12172b:tissu", .025)]
def bobine(c="#9a5430", c2="#8c6544"): return [(uni(cyl(.36, .08, .025).t(0, .04), cyl(.36, .08, .025).t(0, .92), cyl(.12, .86, .01).t(0, .48)), c2 + ":bois", .04), (uni(*[tore(.255, .034).t(0, .13 + .058 * i) for i in range(13)], cyl(.25, .74, .01).t(0, .48)), c + ":tissu", .032)]
def fauteuil(c="#7a4a30", c2=OR):
    """un fauteuil : coque tendue, coussin épais, passepoil, pieds fuselés"""
    ve = c + ":tissu"; return [(uni(boite(1.42, .24, 1.22, rr=.06).t(0, .42), boite(1.5, .98, .22, rr=.1).rx(-9).t(0, .93, -.54), boite(.2, .5, 1.2, rr=.09).t(-.66, .66, .02), boite(.2, .5, 1.2, rr=.09).t(.66, .66, .02)), ve, .06), (boite(1.08, .24, .98, rr=.09).t(0, .65, .08), IVO + ":tissu", .055), (boite(.62, .42, .16, rr=.075).rx(-16).t(.1, .95, -.3), "#26366e:tissu", .045), (uni(*[baton((x * 1.12, .02, z * 1.12), (x, .32, z), .022, .038) for x in (-.55, .55) for z in (-.45, .45)]), c2, .03)]
def pixels(M, cote, h, a=.0):
    """une grille de cases pleines : le QR code, en relief net"""
    A = np.asarray(M); n = len(A); k = cote / n; L = []
    for i, l in enumerate(A):
        j = 0
        while j < n:
            if l[j]:
                d = j
                while j < n and l[j]: j += 1
                L.append((-cote / 2 + d * k, cote / 2 - (i + 1) * k, -cote / 2 + j * k, cote / 2 - i * k))
            else: j += 1
    def g(pas):
        V, N, T = [], [], []
        for x0, y0, x1, y1 in L:
            for n3, q in (((0, 0, 1), ((x0, y0, h / 2), (x1, y0, h / 2), (x1, y1, h / 2), (x0, y1, h / 2))), ((0, 1, 0), ((x0, y1, -h / 2), (x1, y1, -h / 2), (x1, y1, h / 2), (x0, y1, h / 2))), ((0, -1, 0), ((x0, y0, -h / 2), (x1, y0, -h / 2), (x1, y0, h / 2), (x0, y0, h / 2))), ((1, 0, 0), ((x1, y0, -h / 2), (x1, y1, -h / 2), (x1, y1, h / 2), (x1, y0, h / 2))), ((-1, 0, 0), ((x0, y0, -h / 2), (x0, y1, -h / 2), (x0, y1, h / 2), (x0, y0, h / 2)))): o = len(V); V += q; N += [n3] * 4; T += [(o, o + 1, o + 2), (o, o + 2, o + 3)]
        return _sens(np.array(V, float), np.array(N, float), np.array(T))
    c = cote / 2; return S(lambda P: np.maximum(np.maximum(np.abs(P[:, 0]), np.abs(P[:, 1])) - F(c), np.abs(P[:, 2]) - F(h / 2)), [-c, -c, -h / 2], [c, c, h / 2], g)
def feu(cs=("#ffd9a0", "#ffc766", "#a9c8ff"), n=26, g=0):
    """un bouquet d'artifice : des traînées fines, une étincelle au bout"""
    L = [[], [], []]; n = n * 2
    for i in range(n): y = 1 - 2 * (i + .5) / n; r = math.sqrt(1 - y * y); a = i * 2.399 + g; v = np.array([r * math.cos(a), y, r * math.sin(a)]); q = .82 + .18 * ((i * 7) % 5) / 4; L[i % 3] += [baton(v * q * .42, v * q, .003, .013), boule(.026).t(*(v * q))]
    return [(uni(*l), c, .03, 1.) for l, c in zip(L, cs)]
def confetti(cs=("#d8ac5c", "#c79a55:metal", "#6f93c4", "#e4ded2"), n=44, g=1, R=1.):
    r = np.random.RandomState(g); L = [[] for _ in cs]
    for i in range(n * 2):
        v = r.normal(size=3); v = v / np.linalg.norm(v) * r.uniform(.35, 1) * R; A = np.linalg.qr(r.normal(size=(3, 3)))[0]; l, w, b = r.uniform(.07, .12), r.uniform(.035, .06), r.uniform(-.06, .06)
        L[i % len(cs)].append(nappe(lambda u, q, v=v, A=A, l=l, w=w, b=b: tuple(v[k] + A[k, 0] * (u - .5) * 2 * w + A[k, 1] * (q - .5) * 2 * l + A[k, 2] * b * np.sin(q * 3.14 * 1.4) for k in range(3)), 2, 5, boule(.06).t(*v)))
    return [(uni(*l), c, .05, .12) for l, c in zip(L, cs)]
