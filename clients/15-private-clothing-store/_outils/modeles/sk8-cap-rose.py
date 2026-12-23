# -*- coding: utf-8 -*-
"""Vans Sk8-Hi Reissue Cap noire, blanche, rose et bleu ciel."""
from sk8 import *
R = "#f0559f"
M = dict(SK8, anneau=lambda i, c: ("#bdb59d", "metal", 30 if i == 0 else 26, 15 if i == 0 else 13, 5.) if i in (0, 1, 4) else ("#e9e9ea" if c > 0 else "#93a0bd", "gomme", 10, 6, 1.), doublure=("#e7e4df", "doublure"), biais=("#e9e6e1", "toile"), premiere=("#d8d5cf", "toile"), dessous=("#a8683f", "gaufre"),
    plus=[quincaillerie(R, [([(452, 200), (470, 270), (440, 350), (415, 470)], 15, 14), ([(456, 200), (482, 280), (478, 360), (490, 455)], 15, 12), ([(436, 214), (460, 226), (486, 216)], 24, 18)], ("#ecebea", "cuir"))])
M["langue"] = dict(M["langue"], coul="#b3183f", mat="toile")
def peindre(s): sk8(s, ("#19191b", "toile"), ("#3b343a", "toile"), ("#eeeef1", "toile", "#d3d6de"), ("#9dabc9", "daim", "#dfe3ea"), ("#a3b0cb", "daim"), ("#efeeec", "toile"), (R, "cuir"), "#e3e3e3", "#b9c2d4", ("#17171a", "daim"), "#f3e9ee", "#a9b9d6", ("#17171a", "#1d8f80"), fil_rabat="#dfe5ee")
