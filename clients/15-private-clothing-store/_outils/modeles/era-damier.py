# -*- coding: utf-8 -*-
"""Vans Era, damier noir et écru : l'extérieur écru, l'intérieur en damier, comme sur la paire de Tupac."""
from vans import *
B, N, FIL = "#efe9db", "#1d1d1f", "#d9d4c6"
M = dict(COL_ERA, anneau=("#e9e7e0", "metal", 26, 13.5, 3.4), doublure=("#e6e3db", "doublure"), biais=("#eeeadf", "toile"), premiere=("#b9bcbb", "toile"), dessous=("#e6dfcd", "gaufre"),
    lacets=dict(larg=50, ep=6.5, coul="#f4f2ec", brins=[(i, 1, i, -1, 3) for i in (1, 2, 3, 4)]))
M["langue"] = dict(M["langue"], coul=B)
def peindre(s):
    v = lambda c: damier(*carreaux(c, 66), 66, N, B); era(s, B, v, lambda c: damier(*[a + 33 for a in carreaux_talon(c)], 66, N, B), FIL, interieur=lambda c: damier(c.P[..., 0] + .12 * c.P[..., 1], c.P[..., 1] - .1 * c.P[..., 0], 66, N, B), fil2="#8d8a83"); semelle(s, blanc="#efeadd", filet=None, etiquette=logos.off_the_wall())
