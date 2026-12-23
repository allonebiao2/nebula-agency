# -*- coding: utf-8 -*-
"""Converse × Comme des Garçons PLAY, Chuck 70 montante noire : le cœur sort de la semelle, bande blanche au talon."""
from chuck import *
T, G = "#1c1d22", "#dcd9cf"
M = dict(CHUCK, doublure=("#e3ddcd", "toile"), biais=(T, "toile"), premiere=("#d9d2bf", "toile"), dessous=("#6d5149", "gaufre"))
def peindre(s):
    chuck(s, T, G, "#d8d8d6", bande="#eeeeec", talon=logos.talon_converse(G, "#b9b5a8"))
    c = s.cartes[0]; m = c.masque("coeur", dy=30); c.teinte(m, "#c01a24"); c.H += .6 * m; c.teinte(c.masque("yeux", dy=30), "#f2f2f0"); s.cartes[1].image(logos.ecusson("#c4232d", "#27306b", "#efede8"), (290, 292), 250, ep=2.2)
    for x in (540, 755): evt(s, x, 565)
