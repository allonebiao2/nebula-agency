# -*- coding: utf-8 -*-
"""Le socle des Vans Sk8-Hi Reissue Cap : montante, col en boudins, fermeture éclair, semelle rapiécée, rabats."""
from vans import *
Q = recaler(3, 1598, 806)
GORGE = [(1150, 424, 0, 74), (1148, 423, 22, 66, 1), (1050, 378, 36, 56), (950, 346, 44, 48), (850, 288, 52, 42), (750, 220, 60, 36), (680, 158, 66, 31), (620, 100, 71, 26), (575, 52, 76, 21), (535, 20, 82, 16), (490, 4, 90, 12), (430, 6, 98, 8), (380, 12, 104, 7), (320, 22, 112, 6), (240, 42, 120, 5), (170, 50, 118, 5), (125, 48, 98, 6), (97, 44, 58, 7), (88, 42, 0, 7)]
SK8 = dict(sol=Q([(3, 748), (30, 766), (90, 783), (180, 791), (320, 796), (520, 801), (720, 806), (950, 806), (1100, 800), (1250, 785), (1400, 765), (1500, 743), (1598, 712)]),
    couture=Q([(3, 612), (243, 612), (253, 553), (655, 553), (664, 613), (968, 613), (978, 579), (1100, 580), (1250, 565), (1350, 548), (1450, 526), (1530, 508), (1598, 494)]), couture_int=Q([(3, 612), (500, 616), (968, 613), (978, 579), (1100, 580), (1250, 565), (1350, 548), (1450, 526), (1530, 508), (1598, 494)]),
    empreinte="vans", retrait=15., retrait_pointe=60., retrait_talon=-9., creux_talon=2., doux=20, evase=lambda x, t, n: -46 * np.clip(n[:, 0], 0, 1) ** 1.3 * pas(.55, 1., t),
    arete=Q([(1538, 510), (1530, 504), (1505, 500), (1440, 489), (1380, 477), (1300, 461), (1230, 446), (1150, 424)]), ouv=Q(GORGE), bas_col=Q([(230, 44)])[0], fond=20, doublure_x=1100,
    gonfle=[(0, .02), (150, .05), (500, .07), (900, .18), (1150, .38), (1350, .62), (1600, .9)], tire=[(0, .55), (400, .6), (700, .85), (1100, 1.1), (1600, 1.1)], bord=[(0, 9), (.45, 9), (.55, 20), (.8, 28), (1, 28)],
    oeillets=Q([(505, 83), (565, 160), (636, 228), (715, 296), (800, 350), (895, 386), (990, 410), (1088, 430)]),
    langue=dict(ligne=Q([(1185, 458), (1100, 414), (1000, 372), (900, 326), (800, 262), (720, 192), (640, 110), (572, 42), (515, -18), (478, -46)]), demi=[46, 60, 74, 88, 98, 102, 102], ep=[8, 14, 18], arc=.62, mat="daim", coul="#202023", coin=26, rond=3.4),
    lacets=dict(larg=44, ep=7, coul="#f6f6f5", brins=[(7, 1, 7, -1, 2)] + [b for i in range(7, 1, -1) for b in ((i, 1, i - 1, -1, 2), (i, -1, i - 1, 1, 10))]))
PLIS = [Q([(60, 141), (150, 149), (220, 148), (280, 139), (330, 128), (420, 112)]), Q([(50, 227), (150, 235), (230, 238), (300, 230), (390, 212), (470, 190)]), Q([(30, 309), (130, 318), (200, 326), (280, 324), (360, 308), (450, 286), (530, 262)])]
RABAT = Q([(-60, 30, 1), (84, 30, 1), (86, 130), (80, 180), (78, 235), (86, 310), (102, 370), (122, 425), (148, 475), (178, 535), (210, 600), (232, 680, 1), (-60, 680, 1)])
RABAT_S = Q([(-60, 560, 1), (196, 560, 1), (214, 615), (234, 672), (256, 738, 1), (150, 738), (60, 730), (-20, 718), (-60, 718, 1)])
GARDE = Q([(393, 12, 1), (420, 70), (468, 138), (520, 200), (580, 256), (640, 308), (700, 348), (780, 386), (850, 414), (950, 440), (1040, 458), (1082, 480), (1102, 512), (1116, 560), (1130, 640, 1), (1290, 640, 1), (1258, 562), (1232, 515), (1210, 470), (1180, 440), (1146, 410, 1), (1100, 300, 1), (700, -60, 1), (420, -60, 1)])
GARDE_I = Q([(393, 12, 1), (420, 70), (468, 138), (520, 200), (580, 256), (640, 308), (700, 348), (780, 386), (850, 414), (950, 440), (1040, 458), (1070, 480), (1078, 520), (1078, 640, 1), (1215, 640, 1), (1218, 520), (1206, 470), (1180, 440), (1146, 410, 1), (1100, 300, 1), (700, -60, 1), (420, -60, 1)])
SANGLE = Q([(1100, 500, 1), (1118, 575), (1145, 655), (1160, 662), (1200, 660), (1278, 646), (1288, 636), (1282, 604), (1255, 550), (1230, 500, 1)])
BANDE = Q([(90, 420, 1), (118, 420), (200, 408), (280, 385), (350, 356), (420, 338), (480, 332), (530, 348), (585, 385), (640, 430), (700, 470), (760, 498), (820, 506), (858, 484), (888, 446), (900, 420, 1), (985, 440, 1), (972, 470), (940, 500), (900, 540), (860, 566), (800, 578), (740, 570), (690, 545), (640, 505), (580, 450), (530, 424), (470, 405), (420, 410), (350, 430), (280, 455), (200, 475), (150, 485), (90, 490, 1)])
VOLET = Q([(300, 10, 1), (292, 115), (340, 175), (400, 250), (450, 300), (505, 340), (560, 392), (620, 440), (700, 482), (790, 512, 1), (850, 480), (892, 430, 1), (700, 300, 1), (420, 0, 1)])
DENTS = Q([(352, 40), (390, 118), (450, 184), (520, 243), (560, 277), (620, 330), (700, 392), (760, 424), (828, 456)])
ARCS = [Q([(1205, 476), (1300, 481), (1380, 488), (1428, 497)]), Q([(1222, 514), (1330, 511), (1400, 506), (1462, 497)])]


def sk8(s, ext, inte, garde, garde_i, rabat, volet, bande, fil, fil_i, bout, zig, zig_i, carre, fil_rabat="#e9e9e7", blanc="#f3f4f7", filet="#26272a"):
    """ext, inte… = (couleur, matière) de chaque pièce, côté extérieur puis intérieur"""
    for c in s.cartes:
        e = c.cote > 0; f_ = fil if e else fil_i; coul, mat = ext if e else inte; un = np.ones((c.h, c.w), F32); c.teinte(un, coul, mat); c.bruit(170, .8, 5); X = c.P[..., 0]; Y = c.P[..., 1]
        # le col en boudins
        dd = [c.trait(p) for p in PLIS]; m = pas(560, 420, X) * pas(PLIS[2][3][1] + 40, PLIS[2][3][1] - 10, Y); pr = np.minimum.reduce([d for d, _ in dd]); pr = np.minimum(pr, np.where(Y < 100, np.abs(c.du_bord), 400)); c.G += (15 * m * (1 - np.exp(-np.minimum(pr, 60) / 15))).astype(F32)
        for d, L in dd: c.couture(np.where(X < 500, d, 99).astype(F32), L, 0, f_); c.H -= (2 * np.exp(-(d / 3) ** 2) * (X < 500)).astype(F32)
        c.points(Q([(528, 442), (508, 500), (490, 556)]), f_)
        # le bout en daim
        c.piece(Q([(1150, 380, 1), (1156, 424), (1180, 470), (1196, 520), (1206, 620, 1), (1720, 620, 1), (1720, 380, 1)]), *bout, ep=2.5, r=2.2)
        for a in ARCS: c.points(a, fil)
        D = c.champ(BANDE); d, L = c.dist(D)
        if e: c.piece(None, *bande, ep=4., r=2.4, D=D); c.zigzag(d - 2, L, zig)
        else: c.zigzag(d, L, zig_i, amp=8, per=20)
        if e: c.piece(VOLET, *volet, ep=3., r=2.2, piq=((9, zig if volet[0][1] > "8" else fil),)); d, L = c.trait(DENTS); c.H -= (4 * pas(15, 9, d)).astype(F32); c.teinte(pas(13, 11, d).astype(F32), "#17171a" if volet[0][1] < "8" else "#cfcdc6", "toile")
        g = garde if e else garde_i; c.piece(GARDE if e else GARDE_I, g[0], g[1], ep=4., r=2.6, piq=((9, g[2]),)); c.couture(np.where(X > 560, np.abs(c.du_bord - 10), 99).astype(F32), c.long_haut, 0, g[2])
        c.piece(RABAT, *rabat, ep=4.5, r=2.6, piq=((10, fil_rabat),))
    for c in s.sem:
        e = c.cote > 0; un = np.ones((c.h, c.w), F32); c.teinte(un, blanc, "gomme"); d = c.dh; X = c.P[..., 0]; b = lambda a, z, w: (np.clip(d - a + .5, 0, 1) * np.clip(z - d + .5, 0, 1) * w).astype(F32); A = lambda x: (x - 3) * 1600 / 1595; av = (X > A(974)); c.bruit(300, .2, 3)
        for k in (23, 32): c.H -= (1.2 * np.exp(-((d - k) / 1.6) ** 2) * ~av).astype(F32)
        q = np.minimum(X - A(974), 999).astype(F32); c.piece(None, ep=4., r=2.4, D=q, ombre=.2); c.teinte(b(16, 31, av), filet)
        if e:
            p = c.champ(Q([(251, 520, 1), (658, 520, 1), (656, 718, 1), (253, 719, 1)]), doux=False); c.piece(None, blanc, "gomme", ep=5., r=2.4, D=p, ombre=.22); z = (X > A(252)) & (X < A(657)); c.teinte(b(24, 45, z), filet); c.H -= (3 * np.exp(-((X - A(455)) / 1.8) ** 2) * z * (d < 60)).astype(F32); c.image(logos.off_the_wall2(), ((455 - 3) * 1.003, 655 + 24), 196, 0, ep=2., mat="verni")
            c.piece(SANGLE, garde[0], garde[1], ep=9., r=3.4, piq=((10, garde[2]),), ombre=.4)
        else:
            u, v = (X - A(1190)) / A(132), (c.P[..., 1] - s.bas(X) + 4) / 92; k = (np.hypot(u, np.minimum(v, 0)) < 1) & (v < 1); a = damier(X, c.hb, 27, *carre)[...]; r = np.clip((1 - np.hypot(u, v)) * 60, 0, 1).astype(F32)[..., None]; c.C[:] = c.C * (1 - r) + a * r
        c.piece(RABAT_S, *rabat, ep=8., r=3.4, piq=((10, fil_rabat),), ombre=.4); c.couture(np.where(X < 214, np.abs(d - 12), 99).astype(F32), c.le_long, 0, fil_rabat if rabat[0] < "#5" else "#1a1a1c")
    lg = s.cl; lg.image(logos.langue_vans(), (0, 78), 150, 0, mat="toile", ep=2.5, repere=(-lg.plat[1], lg.long - lg.plat[0]))


def quincaillerie(tirette, cordon, patte, texte=None):
    """la fermeture : dents, curseur, tirette, cordon, et les deux pattes du haut (flanc extérieur seulement)"""
    def f(s):
        r = []; P, T, N = s.chemin(DENTS, 1, 58, 2.5); B = np.cross(N, T); k = np.where(np.arange(58) % 2, 5., -5.)[:, None]; r.append(s.boites(P + B * k, T, B, N, (5.2, 17, 7), "#c9b79a" if tirette == "clair" else "#a9a7a2", "metal")); met = "#c8c9cc" if tirette == "clair" else "#4a4a4e"
        p, t, n = P[0], T[0], N[0]; b = B[0]; r.append(s.plaque(p + t * 14 + n * 9, b, t, 44, 58, 15, met, "metal", n=8)); r.append(s.plaque(p + t * 18 + n * 20, b, t, 15, 46, 10, met, "metal", courbe=5, n=8))
        L = Q([(378, 62), (412, 130), (448, 196)]); p2, t2, n2 = s.chemin(L, 1, 14, 0); m2 = unit(n2.mean(0)); w = np.linspace(0, 1, 14)[:, None]; e2 = max(0, float(((p2 - (p2[0] * (1 - w) + p2[-1] * w)) @ m2).max())); p2 = p2[0] * (1 - w) + p2[-1] * w + m2 * (e2 + 20); r.append(s.ruban(p2, np.tile(m2, (14, 1)), 50, 5, met, "metal", bouts=True))
        if cordon:
            vg = s.vignette(texte.transpose(1), 620, 100, "#f4f4f2") if texte else None      # retourné de haut en bas : le cordon est posé vu de dessous
            for (l, w, e) in cordon: a, _, m = s.chemin(Q(l), 1, 26, e); m = unit(nd.gaussian_filter1d(m, 6, axis=0, mode="nearest")); m = np.tile(unit(m.mean(0)), (26, 1)) if w > 30 else m; r.append(s.ruban(a, m, w, 6 if w > 20 else w * .8, tirette if tirette.startswith("#") else "#f4f4f2", "lacet", bouts=True, rond=w < 20, vign=vg if w > 30 else None, tour=True))
        for (x, y), a, h in (((356, 10), 14, 118), ((284, 40), -28, 100)):
            q, m = s.sur(*Q([(x, y)])[0], 1); v = np.array([np.sin(np.radians(a)) * -1, -np.cos(np.radians(a)), 0]); m = unit(m * [1, 0, 1]); v = unit(v - (v @ m) * m); r.append(s.plaque(q + v * h * .34 + m * 9, np.cross(v, m), v, 74, h, 9, *patte, n=12, courbe=4))
        return r
    return f
