# -*- coding: utf-8 -*-
"""_entree_poser.py · pose le HALL 3D sur la page d'entrée (index.html), vague A du 30/11.

Mongazi : « que le menu (l'entrée, là où il y a les 3 univers) soit en totalité 3D ». Le hall se place AVANT le hub :
c'est le premier écran (la porte, en HTML), puis la visite au défilement ; le hub d'origine (logo, cartes, biographie,
résultats) reste dessous, lisible sans JavaScript, et ses cartes sont la SEULE source des textes des univers.
Pose, entre des repères (idempotent, rien n'est posé deux fois) :
  · la feuille `assets/js/salon3d/salon3d.css?v=` dans <head> ;
  · la police DM Mono (les étiquettes de la 3D), absente de cette page ;
  · la section #hall juste avant <!-- HUB --> ;
  · le module `boot-entree.js?v=` avant </body>.
Usage : python _outils/_entree_poser.py --version 20261130c
"""
import re
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent
V = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else "20261130c"

SECTION = """<!--HALL-->
<section class="s3d ent" id="hall" aria-label="Le hall de Luxury Club 229, en 3D" data-lumiere="sombre">
  <div class="s3d-scene">
    <canvas aria-hidden="true"></canvas>
    <div class="s3d-points"></div>
    <div class="s3d-calques"></div>
    <nav class="s3d-pastilles" aria-label="Les étapes du hall"></nav>
    <button class="s3d-son" type="button" hidden>Son</button>
    <div class="s3d-jauge" aria-hidden="true"><i></i></div>
    <div class="s3d-indice" aria-hidden="true">Faites défiler</div>
    <div class="ent-depart" aria-hidden="true"></div>
    <div class="s3d-porte" role="button" tabindex="0" aria-label="Entrer dans la maison">
      <div class="battant g"><span class="poignee"></span></div>
      <div class="battant d"><span class="poignee"></span></div>
      <div class="enseigne">
        <img class="ent-logo" src="assets/images/logos/logo-luxury-club-229.png" alt="" width="620" height="413">
        <p class="ent-salut-porte">Bienvenue.</p>
        <h2>Luxury Club 229</h2>
        <p class="ent-sous">La clinique, la boutique INA et le cabinet d'harmonisation, à Cotonou.</p>
        <span class="pousser">Touchez pour entrer</span>
      </div>
    </div>
  </div>
</section>
<!--/HALL-->
"""


def remplacer(s, deb, fin, morceau, avant):
    """Pose `morceau` entre <!--deb--> et <!--/deb--> ; la première fois, juste avant `avant`."""
    bloc = f"<!--{deb}-->{morceau}<!--/{deb}-->"
    if f"<!--{deb}-->" in s:
        return re.sub(re.escape(f"<!--{deb}-->") + r".*?" + re.escape(f"<!--/{deb}-->"), lambda m: bloc, s, count=1, flags=re.S)
    if s.count(avant) != 1:
        raise SystemExit(f"repère introuvable (ou en double) : {avant}")
    return s.replace(avant, bloc + "\n" + avant, 1)


def main():
    p = ICI / "index.html"
    s = p.read_text(encoding="utf-8")
    if "family=DM+Mono" not in s:
        a = "&family=Jost:wght@300;400;500&display=swap"
        if a not in s:
            raise SystemExit("lien des polices introuvable")
        s = s.replace(a, "&family=Jost:wght@300;400;500&family=DM+Mono:wght@400;500&display=swap", 1)
    s = remplacer(s, "HALL-CSS", "", f'<link rel="stylesheet" href="assets/js/salon3d/salon3d.css?v={V}">', "</head>")
    if "<!--HALL-->" in s:
        s = re.sub(r"<!--HALL-->.*?<!--/HALL-->\n", lambda m: SECTION, s, count=1, flags=re.S)
    else:
        if s.count("<!-- HUB -->") != 1:
            raise SystemExit("repère <!-- HUB --> introuvable")
        s = s.replace("<!-- HUB -->", SECTION + "\n<!-- HUB -->", 1)
    s = remplacer(s, "HALL-JS", "", f'<script type="module" src="assets/js/salon3d/boot-entree.js?v={V}"></script>', "</body>")
    p.write_text(s, encoding="utf-8")
    print(f"index.html : hall posé (v={V})")


if __name__ == "__main__":
    main()
