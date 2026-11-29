# -*- coding: utf-8 -*-
"""Fabrique _dist/ (ce qu'on déploie) à partir de site/.

    python _outils/distribuer.py

Copie site/ tel quel (sons compris : ils sont hors de git, pas hors du site), puis écrit les adresses propres
que Cloudflare Pages sert : « flotte » au lieu de « flotte.html », « ./ » au lieu de « index.html ». Sans ça,
chaque clic passe par une redirection 308, soit un aller-retour réseau de plus en 3G, et le menu ne reconnaît
pas la page où l'on est (page.js lit « /services » dans l'adresse).

En local, site/ garde ses .html : le petit serveur Python ne connaît pas les adresses propres."""
import os
import re
import shutil
import sys

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE, DIST = os.path.join(ICI, "site"), os.path.join(ICI, "_dist")
PAGES = ["index", "flotte", "vehicule", "reserver", "services", "contact"]
LIEN = re.compile(r"\b(" + "|".join(PAGES) + r")\.html\b")
propre = lambda m: "./" if m.group(1) == "index" else m.group(1)

if os.path.isdir(DIST):
    shutil.rmtree(DIST)
shutil.copytree(SITE, DIST)

changes = 0
for racine, _, fichiers in os.walk(DIST):
    for f in fichiers:
        if not f.endswith((".html", ".js")) or "vendor" in racine:
            continue
        p = os.path.join(racine, f)
        with open(p, encoding="utf-8") as fh:
            t = fh.read()
        n = LIEN.sub(propre, t)
        if f == "404.html":  # servie à n'importe quelle profondeur : ses fichiers doivent partir de la racine
            n = n.replace('href="assets/', 'href="/assets/').replace('src="assets/', 'src="/assets/')
        if n != t:
            changes += len(LIEN.findall(t))
            with open(p, "w", encoding="utf-8", newline="") as fh:
                fh.write(n)

# contrôle : plus aucun lien vers une page en .html, et rien qui n'a rien à faire en ligne
restes = []
for racine, _, fichiers in os.walk(DIST):
    for f in fichiers:
        p = os.path.join(racine, f)
        if f.endswith((".py", ".md")) or f in ("CONTEXT.md",):
            restes.append("fichier interne : " + os.path.relpath(p, DIST))
        if f.endswith((".html", ".js")) and "vendor" not in racine:
            with open(p, encoding="utf-8") as fh:
                for m in LIEN.finditer(fh.read()):
                    restes.append(f"{os.path.relpath(p, DIST)} : {m.group(0)}")
taille = sum(os.path.getsize(os.path.join(r, f)) for r, _, fs in os.walk(DIST) for f in fs)
print(f"_dist : {sum(len(fs) for _, _, fs in os.walk(DIST))} fichiers, {taille / 1e6:.1f} Mo, {changes} liens rendus propres")
if restes:
    print("⛔ À corriger :")
    for r in restes:
        print("   ", r)
    sys.exit(1)
print("✅ prêt à déployer")
