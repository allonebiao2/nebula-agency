# -*- coding: utf-8 -*-
"""Détoure toutes les vues extérieures listées dans VUES, une photo par processus, en sautant celles déjà faites.

    python _outils/detourer_tout.py            (toutes)
    python _outils/detourer_tout.py toyota-yaris"""
import os
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# Les vues EXTÉRIEURES qui servent au plateau tournant (les intérieurs restent des photos entières).
VUES = {
    "toyota-yaris": ["avant-34", "profil", "arriere-34", "arriere"],
    "mercedes-classe-c": ["avant-34-droit", "avant-34-bas", "face", "profil"],
    "changan-uni-z-max": ["avant-34", "face", "arriere-34", "arriere"],
    "toyota-highlander-7-places": ["avant-34", "profil"],
    "bus-45-places": ["avant-34-porte", "face", "arriere"],
    "toyota-rav4": ["avant-34", "face", "profil", "arriere-34", "arriere"],
    "toyota-camry": ["avant-34", "face", "arriere", "arriere-34"],
    "changan-x5-plus": ["avant-34-gauche", "avant-34-droit", "face", "arriere-34-gauche", "arriere-34-droit"],
}
EXTRA = os.path.join(ICI, "_outils", "vues_extra.txt")   # « voiture/vue » ajoutées après classement des vue-N
liste = [f"{v}/{x}" for v, xs in VUES.items() for x in xs]
if os.path.exists(EXTRA):
    liste += [l.strip() for l in open(EXTRA, encoding="utf-8") if l.strip() and not l.startswith("#")]
if len(sys.argv) > 1:
    liste = [c for c in liste if c.split("/")[0] in sys.argv[1:]]

for cle in liste:
    v, x = cle.split("/")
    if os.path.exists(os.path.join(ICI, "assets", "images", "flotte", v, x + ".webp")):
        continue
    r = subprocess.run([sys.executable, os.path.join(ICI, "_outils", "detourer.py"), cle], capture_output=True,
                       text=True, encoding="utf-8")
    print((r.stdout or r.stderr).strip().splitlines()[-1] if (r.stdout or r.stderr) else cle, flush=True)
print("FINI")
