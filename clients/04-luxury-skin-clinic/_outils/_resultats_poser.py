# -*- coding: utf-8 -*-
"""_resultats_poser.py · pose l'expérience NOS RÉSULTATS dans index.html (vague B du 30/11).

Remplace l'en-tête, les filtres et la grille vide de la section #temoignages (gardée : le hall, le bouton « Nos
résultats » et les liens de Sabrina y mènent) par le comparateur ; garde « Envoyer mon témoignage » en dessous.
Pose aussi la feuille et le script (`?v=`), et un bloc `resultats-donnees` vide que `_resultats.py` remplit.
Idempotent (repères <!--RES--> … <!--/RES-->). Usage : python _outils/_resultats_poser.py --version 20261130d
"""
import re
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent
V = sys.argv[sys.argv.index("--version") + 1] if "--version" in sys.argv else "20261130d"

MORCEAU = """<!--RES-->
    <header class="res-tete">
      <h2 class="res-titre">Avant de promettre, on vous montre.</h2>
      <p class="res-intro">Des patientes de Mme Sabrina, photographiées avant et après leurs soins, partagées avec leur accord.
        Choisissez un onglet, puis faites défiler.</p>
    </header>
    <div class="res" id="resultats" data-pret="0">
      <div class="res-cats" role="tablist" aria-label="Catégorie de résultats"></div>
      <div class="res-fil" id="resFil" role="tabpanel" aria-live="polite"></div>
      <noscript><p class="res-noscript">Nos avant / après sont aussi sur notre Instagram : <a href="https://www.instagram.com/luxuryclub229/">@luxuryclub229</a>.</p></noscript>
      <script id="resultats-donnees" type="application/json">{}</script>
    </div>
<!--/RES-->
"""


def main():
    p = ICI / "index.html"
    s = p.read_text(encoding="utf-8")
    if "<!--RES-->" in s:
        donnees = re.search(r'<script id="resultats-donnees" type="application/json">.*?</script>', s, re.S).group(0)
        s = re.sub(r"<!--RES-->.*?<!--/RES-->\n", lambda m: MORCEAU.replace('<script id="resultats-donnees" type="application/json">{}</script>', donnees), s, count=1, flags=re.S)
    else:
        i = s.index('<section class="hub-testi" id="temoignages"')
        a = s.index('    <header class="testi-head">', i)
        fin = '<div class="testi-grid" id="testiGrid"></div>\n'
        b = s.index(fin, a) + len(fin)
        s = s[:a] + MORCEAU + s[b:]
    for nom, balise, avant in (("RES-CSS", f'<link rel="stylesheet" href="assets/js/resultats.css?v={V}">', "</head>"),
                               ("RES-JS", f'<script src="assets/js/resultats.js?v={V}" defer></script>', "</body>")):
        bloc = f"<!--{nom}-->{balise}<!--/{nom}-->"
        if f"<!--{nom}-->" in s:
            s = re.sub(re.escape(f"<!--{nom}-->") + r".*?" + re.escape(f"<!--/{nom}-->"), lambda m: bloc, s, count=1, flags=re.S)
        else:
            s = s.replace(avant, bloc + "\n" + avant, 1)
    s = s.replace('aria-label="Nos résultats, en photos"', 'aria-label="Nos résultats, avant et après"', 1)
    p.write_text(s, encoding="utf-8")
    print(f"index.html : NOS RÉSULTATS posé (v={V})")


if __name__ == "__main__":
    main()
