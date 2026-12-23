# -*- coding: utf-8 -*-
"""Vans Sk8-Hi Reissue Cap noire et blanche."""
from sk8 import *
M = dict(SK8, anneau=lambda i, c: ("#d2d2d0", "metal", 33 if i == 0 else 27, 16 if i == 0 else 13, 5.) if i in (0, 1, 4) else ("#141416", "gomme", 10, 6, 1.), doublure=("#1b1b1d", "doublure"), biais=("#1b1b1d", "cuir"), premiere=("#1f1f22", "toile"), dessous=("#efe9dc", "gaufre"),
    plus=[quincaillerie("clair", [([(452, 200), (505, 235), (560, 350), (610, 450), (640, 552)], 54, 18)], ("#19191b", "cuir"), logos.texte('"OFF THE WALL"', w=620, h=100, taille=60))])
def peindre(s): sk8(s, ("#17171a", "toile"), ("#26282b", "daim"), ("#1b1b1e", "cuir", "#ececea"), ("#17171a", "daim", "#ececea"), ("#232629", "daim"), ("#151518", "toile"), ("#f3f3f2", "cuir"), "#ececea", "#dfe0e2", ("#232528", "daim"), "#dadad8", "#c9ced6", ("#1c1c1f", "#f3f4f6"))
