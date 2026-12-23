# -*- coding: utf-8 -*-
"""Le socle des Converse Chuck 70 montantes : la toile, le bout en caoutchouc, le bandage en couches, les huit œillets."""
import numpy as np
from chaussure import *
import logos
Q = recaler(0, 1598, 800)
CHUCK = dict(empreinte="chuck", retrait=16., retrait_pointe=92., retrait_talon=2., creux_talon=30., doux=22, doublure_x=1150, fond=20,
    sol=Q([(0, 782), (25, 795), (60, 800), (250, 800), (450, 797), (640, 793), (800, 797), (950, 801), (1050, 800), (1150, 794), (1250, 780), (1350, 758), (1450, 726), (1550, 682), (1598, 652)]),
    couture=Q([(0, 596), (200, 596), (400, 594), (700, 593), (850, 592), (1000, 587), (1100, 578), (1200, 565), (1300, 549), (1400, 526), (1480, 507), (1540, 497), (1598, 492)]),
    evase=lambda x, t, n: -78 * np.clip(n[:, 0], 0, 1) ** 1.3 * pas(.42, 1., t),
    arete=Q([(1499, 499), (1494, 491), (1480, 485), (1445, 482), (1400, 483), (1350, 485), (1300, 482), (1250, 474)]),
    ouv=Q([(1250, 474, 0, 74), (1248, 473, 20, 68, 1), (1150, 452, 30, 56), (1050, 425, 40, 48), (950, 380, 48, 42), (850, 332, 54, 38), (780, 291, 58, 34), (715, 235, 62, 28), (672, 188, 66, 24), (647, 138, 70, 20), (630, 80, 74, 16), (612, 20, 78, 13), (594, -15, 82, 11), (570, -35, 87, 9), (545, -43, 92, 8), (500, -42, 99, 7), (440, -31, 107, 6), (380, -15, 114, 5), (310, 1, 118, 5), (240, 11, 117, 5), (180, 12, 108, 5), (130, 7, 88, 6), (102, 1, 52, 7), (92, -2, 0, 7)]),
    bas_col=Q([(300, 3)])[0], bord=[(0, 7), (1, 7)], gonfle=[(0, .02), (150, .05), (500, .07), (900, .16), (1150, .34), (1350, .62), (1600, .9)], tire=[(0, .55), (400, .6), (700, .85), (1100, 1.1), (1600, 1.1)],
    oeillets=Q([(542, 53), (595, 155), (664, 256), (753, 330), (858, 392), (968, 440), (1078, 470), (1192, 489)]), anneau=("#d6d7da", "metal", 28, 14, 5.),
    langue=dict(ligne=Q([(1290, 512), (1200, 482), (1100, 456), (1000, 424), (900, 375), (800, 322), (715, 252), (665, 180), (632, 108), (596, 36), (545, -45), (490, -110), (458, -134)]), demi=[40, 54, 68, 80, 90, 95, 96], ep=[5, 6, 7], arc=.72, mat="toile", coul="#1b1c20", coin=74, rond=2.1),
    lacets=dict(larg=35, ep=6.5, coul="#ebe7da", brins=[(7, 1, 7, -1, 2)] + [b for i in range(7, 1, -1) for b in ((i, 1, i - 1, -1, 2), (i, -1, i - 1, 1, 9))]))
OEIL = Q([(438, -36), (470, 40), (518, 148), (560, 220), (600, 272), (650, 322), (700, 364), (780, 408), (850, 442), (950, 473), (1050, 499), (1150, 517), (1200, 534), (1246, 562)]); OEIL2 = Q([(452, -36), (484, 38), (532, 144), (574, 214), (614, 263), (662, 311), (712, 353), (790, 396), (858, 430), (956, 461), (1056, 487), (1156, 505), (1208, 523), (1252, 548)])
EMP = Q([(842, 596), (870, 548), (905, 526), (955, 517), (1010, 523), (1100, 542), (1180, 551), (1240, 554)]); EMP2 = Q([(856, 596), (884, 558), (912, 540), (955, 531), (1008, 537), (1098, 555), (1180, 564), (1232, 566)])
BOUT = Q([(1310, 470, 1), (1313, 484), (1332, 510), (1356, 542), (1364, 600, 1), (1720, 620, 1), (1720, 380, 1), (1310, 380, 1)])
def chuck(s, toile, gomme, fil, trait=None, talon=None, bande=None, fond_talon=None):
    for c in s.cartes:
        un = np.ones((c.h, c.w), F32); c.teinte(un, toile, "toile"); c.bruit(170, 1.1, 5)
        for l in (OEIL, OEIL2, EMP, EMP2): c.points(l, fil)
        c.ligne([(a[0] + 7, a[1] + 1) for a in OEIL[1:]], 5, .8); c.points(Q([(1268, 484), (1238, 560)]), fil); c.points(Q([(1280, 486), (1250, 562)]), fil)
        for d in (11, 27): c.couture(np.abs(c.du_bord - d), c.long_haut, 0, fil)
        d, _ = c.piece([(x, y) + tuple(r) for x, y, *r in BOUT], gomme, "gomme", ep=-5., vue="cote"); e = np.where(d < 0, -d, 99)
        c.H += (6. * pas(-1, 2, -d) * pas(60, 10, -d)).astype(F32); b, L = c.dist(-d)
        for k in (11, 25): c.couture(np.abs(-d - k), L, 0, fil)
        q = np.where(c.P[..., 0] < 260, 44 - np.abs(c.P[..., 2]), -99).astype(F32)
        c.piece(None, bande or toile, "toile", ep=3., r=2., D=q, ombre=.3, piq=((6, fil),) if not bande else ((5, "#dcdcda"),))
        if not bande:
            c.couture(np.where(c.P[..., 0] < 260, np.abs(np.abs(c.P[..., 2]) - 18), 99).astype(F32), c.P[..., 1], 0, fil)
    lg = s.cl; e = lg.du_bord; f = np.abs(np.mod((lg.plat[0] + lg.plat[1] * 1.) / 13, 1) - .5) * 2; m = (pas(30, 27, e) * pas(.25, .45, f)).astype(F32) * (lg.plat[0] > lg.long - 150); m = np.maximum(m, pas(7, 5, e) * (lg.plat[0] > lg.long - 150)).astype(F32); lg.teinte(m, "#dedbd0"); lg.H += 1.6 * m
    for c in s.sem:
        c.teinte(np.ones((c.h, c.w), F32), gomme, "gomme"); d, hb = c.dh, c.hb; H = d + hb; c.bruit(260, .3, 4)
        g = lambda y, l: np.exp(-((d - y) / l) ** 2)
        c.H += (2.2 * pas(60, 66, d) + 2.4 * (pas(108, 111, d) - pas(124, 128, d))).astype(F32); c.C *= (1 - .22 * g(61, 2.2) - .16 * g(127, 2.4) - .10 * g(109, 2.))[..., None]
        m = (pas(15, 13, hb)).astype(F32); c.teinte(m, "#6d5149", "gomme"); c.H -= (2. * np.exp(-((hb - 15) / 1.6) ** 2)).astype(F32)
        if trait: c.teinte((pas(106, 108, d) * pas(125, 123, d)).astype(F32), trait); c.teinte(pas(8.5, 7, d).astype(F32), trait)
        # le pare-pierre du bout : gros losanges en haut, pointes fines en bas
        q = np.minimum(c.champ(Q([(1176, 900, 1), (1172, 612, 1), (1720, 480, 1), (1720, 900, 1)]), doux=False), np.minimum(d - (64 - 24 * pas(1250, 1600, c.P[..., 0])), hb - 14)).astype(F32); u, v = c.le_long, d; w = lambda a, p: 1 - 2 * np.abs(np.mod(a / p, 1) - .5)
        haut = (pas(1, 5, q) * pas(1, -1, d - 116)); bas = (pas(1, 4, q) * pas(121, 124, d)); gros = np.minimum(w(u + v * 1.5, 46), w(u - v * 1.5, 46)); fin = np.minimum(w(u + v, 15), w(u - v, 15)); c.piece(None, gomme, "gomme", ep=5, r=2.6, D=q, ombre=.28); c.H += (haut * 2.6 * (gros - .3) + bas * 1.3 * (fin - .4)).astype(F32)
        if talon is not None: rr = (np.where(c.nx < 0, c.cote * (c.le_long[0, -1] - c.le_long), 9999)).astype(F32); c.piece(None, fond_talon or gomme, "gomme", ep=5, r=3, D=np.minimum(94 - np.abs(rr), 56 - np.abs(c.P[..., 1] - 754)).astype(F32), ombre=.3); c.image(talon, (0, 754), 184, ep=1.2, mat="gomme", repere=(rr, c.P[..., 1]))
def evt(s, x, y):
    """les deux trous d'aération, côté intérieur : dessinés dans la nappe, en métal"""
    c = s.cartes[1]; q = c.poser([(x, y)])[0]; d = np.linalg.norm(c.P - q.astype(F32), axis=2); c.H += (4.5 * np.sqrt(np.maximum(0, 1 - ((d - 17) / 8) ** 2))).astype(F32); c.teinte((pas(26, 24.5, d)).astype(F32), "#d6d7da", "metal"); c.teinte((pas(11, 9.5, d)).astype(F32), "#0c0c0d", "gomme"); c.H -= (4 * pas(11, 8, d)).astype(F32)
