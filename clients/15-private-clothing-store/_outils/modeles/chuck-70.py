# -*- coding: utf-8 -*-
"""Converse Chuck 70 montante noire, semelle écrue, filet noir."""
from chuck import *
T, G = "#1a1a1c", "#ece6d6"
M = dict(CHUCK, doublure=("#e6dfcb", "toile"), biais=(T, "toile"), premiere=("#dfd7c0", "toile"), dessous=("#7a4b35", "gaufre"))
def peindre(s):
    chuck(s, T, G, "#dedcd4", trait="#17171a", talon=logos.talon_converse(), fond_talon="#17171a"); s.cartes[1].image(logos.ecusson(), (262, 300), 240, ep=2.2)
    for x in (470, 676): evt(s, x, 566)
