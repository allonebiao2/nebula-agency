# -*- coding: utf-8 -*-
"""Le socle des Vans : la semelle vulcanisée, le damier, et le corps de l'Era."""
import numpy as np
from chaussure import *
import logos

SOL = [(0, 806), (40, 818), (120, 826), (300, 830), (700, 830), (950, 826), (1100, 815), (1250, 795), (1400, 763), (1500, 737), (1600, 706)]
COUTURE = [(0, 606), (60, 611), (180, 624), (320, 632), (520, 636), (680, 636), (820, 631), (1000, 621), (1150, 608), (1300, 589), (1420, 570), (1520, 551), (1600, 534)]
COL_ERA = dict(sol=SOL, couture=COUTURE, empreinte="vans", retrait=15., retrait_talon=18., retrait_pointe=12., creux_talon=-3.,
    arete=[(1573, 548), (1566, 538), (1545, 531), (1510, 525), (1460, 519), (1400, 509), (1300, 487), (1200, 455), (1130, 425), (1086, 402)],
    ouv=[(1086, 402, 0, 72), (1084, 401, 27, 66, 1), (1000, 354, 40, 56), (900, 312, 54, 48), (800, 281, 66, 42), (745, 269, 76, 36), (712, 272, 88, 26), (690, 288, 100, 16), (655, 334, 122, 8), (615, 382, 144, 5), (565, 420, 163, 4), (490, 443, 178, 4), (410, 438, 184, 4), (320, 416, 180, 5), (230, 384, 164, 6), (150, 347, 132, 7), (105, 323, 92, 8), (84, 312, 48, 8), (79, 310, 0, 8)],
    gonfle=[(0, .06), (150, .10), (400, .10), (700, .10), (950, .20), (1200, .42), (1400, .62), (1600, .8)],
    bord=[(0, 8), (.34, 8), (.42, 14), (.55, 22), (1, 24)], bas_col=(480, 443), fond=30,
    oeillets=[(764, 337), (841, 355), (916, 376), (985, 397), (1057, 422)],
    langue=dict(ligne=[(1120, 446), (1060, 408), (980, 366), (890, 319), (800, 271), (740, 236), (695, 208), (664, 191)], demi=[52, 64, 82, 98, 108, 110], ep=[6, 9, 11], arc=.85, mat="toile", coul="#2fb3cb", coin=30, rond=3.2))


def semelle(s, blanc="#f3f5f6", filet="#26272a", etiquette=None, bout="#eef1f2", bande=(19, 34), talon=725):
    """le bandage de caoutchouc : la lèvre du haut, le filet, le pare-pierre du bout, l'étiquette du talon"""
    for c in s.sem:
        c.teinte(np.ones((c.h, c.w), F32), blanc, "gomme"); d = c.dh; m = lambda a, b: (np.clip(d - a + .5, 0, 1) * np.clip(b - d + .5, 0, 1)).astype(F32)
        if filet: c.teinte(m(*bande), filet); c.H += (1.2 * pas(bande[0] - 1, bande[0] + 2, d) * pas(bande[1] + 1, bande[1] - 2, d)).astype(F32)
        c.H -= (1.5 * np.exp(-((d - bande[1] - 5) / 1.7) ** 2) + 1.2 * np.exp(-((d - bande[0] + 5) / 1.6) ** 2)).astype(F32); c.C *= (1 - .16 * np.exp(-((d - bande[1] - 5) / 2.2) ** 2))[..., None]
        # le pare-pierre : une bande de plus, à l'avant, avec sa texture
        q = c.champ([(1010, 840, 1), (1022, 790), (1052, 742), (1100, 700), (1160, 672), (1230, 655), (1700, 540, 1), (1700, 840, 1)]); q = np.minimum(q, d - bande[1] - 6); c.piece(None, ep=2.2, r=2., ombre=.14, D=q.astype(F32))
        c.bruit(300, .2, 3)
        if etiquette is not None: etiqueter(c, etiquette, talon)


def etiqueter(c, im, y, larg=168, ep=1.8, mat="verni"):
    """l'étiquette du talon épouse l'arrondi : on mesure depuis le milieu du talon, le long de la semelle"""
    c.image(im, (0, y), larg, ep=ep, mat=mat, repere=(np.where(c.nx < 0, c.cote * (c.le_long[0, -1] - c.le_long), 9999).astype(F32), c.P[..., 1]))


def damier(U, V, taille, a, b):
    """le damier tissé : deux couleurs, un bord net"""
    d = lambda x: np.abs(np.mod(x / taille, 2.) - 1) * taille - taille / 2; k = np.clip(d(U) * 1.1 + .5, 0, 1); q = np.clip(d(V) * 1.1 + .5, 0, 1); m = (k * q + (1 - k) * (1 - q))[..., None]; return lit(a) * m + lit(b) * (1 - m)


def carreaux(c, taille, incl=11., du=0., dv=0.):
    """le repère du tissu sur l'empeigne : il suit l'arête du dessus"""
    q = np.radians(incl); return c.P[..., 0] * np.cos(q) + c.P[..., 1] * np.sin(q) + du, c.U[..., 1] + dv


def carreaux_talon(c): return (c.le_long[:, -1:] - c.le_long) * c.cote, c.P[..., 1]


EMPEIGNE = [(1119, 380, 1), (1116, 440), (1104, 474), (1072, 486), (990, 490), (900, 497), (840, 507), (782, 527), (733, 561), (697, 605), (670, 670, 1), (1700, 720, 1), (1700, 380, 1)]
CONTREFORT = [(-60, 372, 1), (30, 382), (100, 403), (150, 431), (202, 470), (242, 512), (275, 562), (298, 614), (306, 670, 1), (-60, 670, 1)]
SURPIQURE = [(226, 505), (300, 532), (400, 554), (470, 559), (540, 548), (602, 521), (660, 480), (712, 434), (744, 404), (766, 401, 1), (850, 414), (950, 438), (1040, 460), (1096, 470)]


def era(s, tige, empeigne, contrefort, fil, col=None, drapeau=True, fil2=None, interieur=None):
    """l'Era : le quartier, le col matelassé, l'empeigne et le contrefort surpiqués"""
    for c in s.cartes:
        c.teinte(np.ones((c.h, c.w), F32), tige, "toile"); g = c.champ([(200, 480, 1)] + SURPIQURE[:9] + [(780, 300, 1), (780, 150, 1), (-100, 150, 1), (-100, 420, 1)], doux=True); dg, _ = c.dist(g); c.G += (9 * pas(2, 58, dg)).astype(F32); c.H -= (1.2 * np.exp(-(dg / 4) ** 2)).astype(F32)
        if interieur and c.cote < 0: c.C[:] = interieur(c)
        if col: c.teinte(np.clip(dg + .5, 0, 1), col, "toile")
        c.bruit(150, .9, 5); c.points(SURPIQURE, fil)
        for z in (-15, 15): e = np.abs(c.P[..., 2] - z); m = (c.P[..., 0] < 200); c.couture(np.where(m, e, 99).astype(F32), c.P[..., 1], 0, fil)
        e = np.where(c.P[..., 0] < 200, np.abs(c.P[..., 2]), 99); c.H -= (1.6 * np.exp(-(e / 2.2) ** 2)).astype(F32); c.C *= (1 - .3 * np.exp(-(e / 1.8) ** 2))[..., None]
        for poly, f, k in ((CONTREFORT, contrefort, ((9, fil),)), (EMPEIGNE, empeigne, ((9, fil2 or fil), (22, fil2 or fil)))):
            d, _ = c.piece(poly, ep=3.4, r=2.2, mat="toile", ombre=.3); m = np.clip(d + .5, 0, 1)[..., None]; c.C[:] = c.C * (1 - m) + (f(c) if callable(f) else lit(f)) * m
            _, L = c.dist(c.champ(poly))
            for p in k: c.couture(d, L, *p)
        if drapeau and c.cote > 0: c.image(logos.etiquette_vans(), (938, 475), 118, 0, ep=3.)
    lg = s.cl; d = np.abs(lg.long - 26 - lg.plat[0]); lg.couture(d, lg.plat[1], 0, fil)
