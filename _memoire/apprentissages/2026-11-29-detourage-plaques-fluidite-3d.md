# Détourage net, plaques floutées, fluidité 3D : les techniques réutilisables (CarEasy 229, 29/11)

Mise en œuvre de référence : `clients/12-careasy-229/_outils/` (`detourer_hd.py`, `birefnet_hf.py`, `plaques.py`,
`verifier_plaques.py`, `mesure-fluidite.js`). Détail complet : `clients/12-careasy-229/CONTEXT.md`, « La passe du
29/11 ».

## 1. Détourer « net et parfait » sans carte graphique
- **BiRefNet > isnet** pour un objet aux contours fins (voiture, bijou, meuble). Hors du PC : Hugging Face par
  `gradio_client`, espace `BrianCassidy/birefnet-background-removal` (processeur, sans quota, ~2,5 s).
- **Le masque se nettoie** : ouverture par un noyau horizontal fin (efface poteaux et antennes verticaux), plus grande
  composante + voisines proches (rétroviseurs), contour rempli (vitres teintées), `max(alpha doux, cœur érodé)`.
- **Les bords se décontaminent** par blur fusion (estimation du premier plan : photo = α·F + (1−α)·décor, deux passes
  de flou 90 puis 6 px). Sans ça, un objet posé sur un fond sombre garde le halo clair de la rue.
- **Un sujet coupé par le cadre** : fondre ce côté sur 4 %, jamais un trait net.
- **Toujours contrôler sur magenta ET sur le fond réel** (ici la nuit `#050b16`).
- WebP `alpha_quality=100, exact=True`.

## 2. Flouter des plaques (ou tout texte sensible) pour de bon
- Trouver avec Gemini (`box_2d` normalisé 0-1000, `[ymin, xmin, ymax, xmax]`), une image à la fois.
- **Vérifier à l'œil** : 1 photo sur 6 ratée, axes parfois inversés (dessiner les deux cadres).
- Flouter en **réduisant à 1/14** avant le flou gaussien : l'information est détruite, aucun « défloutage » possible.
- Flouter dans une **copie** des sources et faire partir toute la chaîne de cette copie.

## 3. Une 3D au défilement fluide sur un petit PC
- **Mesurer d'abord** : `PerformanceObserver` de type `long-animation-frame` ; chaque entrée dit quel script et
  quelle fonction ont tenu l'image (`_outils/mesure-fluidite.js`). Dans le VRAI Chrome (la carte graphique compte).
- **Mise en page forcée** = lire une géométrie juste après avoir écrit un style. Remède : géométrie en cache tenue
  par `ResizeObserver`, défilement qui note seulement `scrollY`, un seul calcul par image (`requestAnimationFrame`),
  variables CSS réécrites seulement quand elles changent.
- Textures : `ImageBitmapLoader` (décodage hors du fil principal) + `renderer.initTexture` avant la première vue ;
  une version 1 200 px pour téléphone et 3D (une texture de 4 000 px = 64 Mo de mémoire graphique).
- **Qualité adaptative à hystérésis** : baisser vite, remonter lentement (3 mesures fluides et 10 s après une
  baisse), sinon elle oscille. Pas de MSAA quand on suréchantillonne ni au téléphone.
- ⚠️ Une mesure dans un onglet masqué, ou deux mesures superposées, donnent de faux 8 i/s.
