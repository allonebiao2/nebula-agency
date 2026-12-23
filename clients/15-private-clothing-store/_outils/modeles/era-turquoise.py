# -*- coding: utf-8 -*-
"""Vans Era, damier bleu turquoise."""
import vans as V
from vans import *
B, K, FIL = "#62c3d6", "#f3eedd", "#e9efee"
M = dict(COL_ERA, anneau=("#f6f7f7", "verni", 27, 13.5, 3.4), doublure=("#f1f1ec", "doublure"), biais=("#f4f4f0", "toile"), premiere=("#e9e2cd", "toile"), dessous=("#a4603a", "gaufre"),
    lacets=dict(larg=50, ep=6.5, coul="#f7f7f5", brins=[(i, 1, i, -1, 3) for i in (1, 2, 3, 4)]))
M["langue"] = dict(M["langue"], coul=B)
def peindre(s):
    era(s, B, lambda c: damier(*carreaux(c, 66), 66, B, K), lambda c: damier(*[a + 33 for a in carreaux_talon(c)], 66, B, K), FIL); semelle(s, etiquette=logos.off_the_wall())
