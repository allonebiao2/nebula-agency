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
        Choisissez ce qui vous ressemble, puis faites glisser le fil d'or.</p>
    </header>
    <div class="res" id="resultats" data-pret="0">
      <div class="res-cats" role="tablist" aria-label="Catégorie de soin"></div>
      <div class="res-soucis" role="group" aria-label="Ce qui vous gêne"></div>
      <div class="res-scene">
        <figure class="res-comp">
          <img class="res-apres" src="assets/images/resultats/peau-plus-saine-apres.webp" alt="Un programme pour une peau plus saine : après 5 mois" decoding="async">
          <div class="res-avant-calque"><img class="res-avant" src="assets/images/resultats/peau-plus-saine-avant.webp" alt="Un programme pour une peau plus saine : avant" decoding="async"></div>
          <div class="res-poignee" role="slider" tabindex="0" aria-label="Comparer l'avant et l'après" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span></span></div>
          <span class="res-lab res-lab-av"></span><span class="res-lab res-lab-ap"></span>
          <span class="res-sceau" hidden></span>
        </figure>
        <div class="res-fiche" aria-live="polite">
          <p class="res-compte"></p>
          <h3 class="res-nom"></h3>
          <p class="res-phrase"></p>
          <p class="res-marque" hidden></p>
          <div class="res-actions">
            <a class="res-wa" href="https://wa.me/2290167975626" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M.5 23.5l1.6-6A11.4 11.4 0 1 1 12 23.4a11.3 11.3 0 0 1-5.5-1.4l-6 1.5z" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linejoin="round"/></svg>
              J'ai le même souci</a>
            <button type="button" class="res-voir">Voir sa fiche complète</button>
          </div>
          <div class="res-nav">
            <button type="button" class="res-prec" aria-label="Patiente précédente"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 18l-6-6 6-6" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
            <button type="button" class="res-suiv" aria-label="Patiente suivante"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18l6-6-6-6" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
          </div>
          <p class="res-garantie">Chaque peau répond à son rythme : ces photos ne sont pas une promesse, elles montrent le travail de Mme Sabrina,
            patiente après patiente. Le soin qui vous convient se décide ensemble, en consultation.</p>
        </div>
      </div>
      <div class="res-bande" role="list" aria-label="Les autres patientes"></div>
      <noscript><p class="res-noscript">Nos avant / après sont aussi sur notre Instagram : <a href="https://www.instagram.com/luxuryclub229/">@luxuryclub229</a>.</p></noscript>
      <dialog class="res-dlg" aria-label="La fiche complète"><button type="button" class="res-dlg-fermer" aria-label="Fermer">×</button><img alt=""></dialog>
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
