# Catalogue 3D au défilement : calques collants, étiquettes qui dérivent, étiquette de cylindre (2026-12-12, MARYSE)

Appris en construisant le catalogue de MARYSE (`clients/14-maryse/`), fusion des références KERNEL et FOLIA.

## 1. Un titre DOM derrière la 3D, des panneaux devant : trois calques collants frères
- On veut, de l'arrière vers l'avant : le grand nom (texte HTML, net à toute taille), la toile WebGL, puis les panneaux.
- ⚠️ **`position: sticky` crée TOUJOURS un contexte d'empilement** : un titre et des panneaux rangés dans le même cadre collant
  ne peuvent pas s'intercaler avec une toile voisine.
- La recette : dans un conteneur `isolation: isolate`, trois frères collants de 100vh avec `margin-bottom: -100vh` : `.fond`
  (z 0 : marbre, grand nom, mondes de couleur), `canvas` (z 1), puis les sections (z 2, fond transparent). Les trois se
  libèrent ensemble à la fin du conteneur : la vitrine (dernière section, 100vh) part avec eux, sans calcul.

## 2. Des étiquettes posées en coordonnées d'écran dérivent si leur conteneur défile
- La scène projette ses points en coordonnées de l'ÉCRAN ; une étiquette rangée dans une section qui bouge doit retrancher le
  haut de son conteneur : `y - rv.top` pour la vitrine qui arrive par le bas, `y - cadreHaut` pour le cadre collant du héros
  (`cadreHaut = rh.top > 0 ? rh.top : min(0, rh.bottom - vh)`, calculé, sans lecture de mise en page).
- Symptôme vu : les notes remontaient de 211 px pendant le passage à la vitrine et s'empilaient en haut à gauche.
- Une étiquette qui sort de l'écran : la retourner de l'autre côté si elle y tient, sinon la serrer dans l'écran.
- Mesurer la largeur des étiquettes UNE fois (à la création et au redimensionnement), jamais dans la boucle : lire
  `offsetWidth` après des écritures de style force une mise en page à chaque image.

## 3. Une étiquette enroulée sur un cylindre se dessine aux proportions du cylindre
- La texture couvre la circonférence (2πr) sur la hauteur de la bande : pour r = 0,4485 et h = 0,36, le rapport est 7,8.
  Une toile 2048 × 520 (3,9) étirait le texte ×2 : « MARYSE » faisait le tour du pot. Toile 3072 × 392.
- `CylinderGeometry(..., openEnded, thetaStart = π, 2π)` met le milieu de la texture (u = 0,5) face à la caméra (+Z).
- Le mot principal tient dans 20 à 25 % de la circonférence, sinon il passe sur les côtés.

## 4. Les fonds qui changent « comme FOLIA » : des bulles en `clipPath`
- Deux couches (l'ancienne, la nouvelle) ; la nouvelle porte `clip-path: url(#bulles)`, un `<clipPath>` SVG de 7 cercles dont
  JS fait grandir les rayons en cascade (un cercle central jusqu'à la diagonale de l'écran). À la fin, la nouvelle devient
  la base et les rayons repartent à 0. Les cercles sont en coordonnées de la boîte de l'élément (`userSpaceOnUse`).
- Aucune animation infinie dans ces couches : des panneaux de verre (`backdrop-filter`) sont posés dessus.
- Ne réécrire les attributs que si le défilement a bougé (clé `p|t|largeur`) : sinon on repeint 7 cercles à chaque image.

## 5. Le contrôle du son du socle suppose `son.js` à la racine du site
- `nebula-apercus/_socle/verifier_son.py` lit `<site>/son.js` et `<site>/app.js`. Un site rangé en `assets/js/` échoue
  (« pas de son.js ») alors que tout est conforme : ses 4 règles (module identique au socle, `?v=`, -12 LUFS ± 1,5,
  volume ≥ 0,5) sont reprises dans le `qc.py` du client.

## 6. Les tics que relève le contrôle de design (et ce qui les remplace)
- Le contrôle de design l'a relevé sur le grand nom doré : l'**or uni** (`#a98138`) est plus chic et ne trahit rien. Même
  chose pour les halos colorés autour des points (une épingle ivoire et une ombre neutre à la place).
- **Les ombres colorées** (brun-doré sous un bouton, ombre intérieure d'un cachet) : le détecteur les signale une par une ;
  les passer TOUTES à l'encre (`rgba(32,25,19,a)`) d'un coup. Un champ en erreur : une bordure de 2 px, pas un halo.
- **Instrument Sans** est déjà une police « de site fait par IA » (comme Inter, Geist, Space Grotesk) : Albert Sans ici.
- **Le fond crème** est la surface « de bon goût » prise par réflexe : partir du brief. Maryse a dit « blanc », Mongazi a
  choisi « marbre blanc » : blanc de marbre `#f5f4f2`, et la chaleur vient de l'or et de la lumière, pas du fond.
- **Le détecteur ne lit pas `clamp()`** : une section au retrait en `clamp()` passait pour « collée au bord ». Des paliers
  `@media` donnent le même rendu. Ne jamais ajouter d'exception pour faire taire un faux positif qu'on peut lever proprement.
