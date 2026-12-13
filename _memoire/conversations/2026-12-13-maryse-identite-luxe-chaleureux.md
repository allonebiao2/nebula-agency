# 2026-12-13 (soir) · MARYSE : identité « luxe chaleureux », arrêt sur chaque étape, chargement

Suite de `2026-12-13-maryse-iphone-4k-fluidite.md`. Déploiement **`a2d53bc5`** sur `apercu`
(https://apercu.maryse.pages.dev), `?v=20261213h`, **QC 77 verts sur 77**, détecteur de design à **0** (avant :
`2807e7f9`, `?v=20261213g`).

## Les demandes, dans l'ordre
1. Trois captures iPhone (11 h 22), Mongazi : « il faut que chaque scroll tombe sur la fin d'une animation », « Ouvres
   chrome toi-même… analyses en profondeur, trouves absolument toutes les erreurs et corriges-les ».
2. « ajoutes encore et énormément plus de profondeur pour bien séparer les produits de l'arrière-plan ».
3. « la fluidité doit être à 1000 % ».
4. « Le chargement pour Maryse à l'entrée doit être parfait et bien visible ».
5. **Le retour de la cliente** (relayé) : trop de blanc, pas assez de relief ni de caractère ; un « effet waouh » dès
   l'arrivée ; un **luxe chaleureux** (crème, ivoire, beige chaud, caramel, taupe, touches de brun chocolat et de champagne
   doré) ; les **écritures décoratives derrière les bocaux plus discrètes** ; pas un site sombre mais des contrastes, des
   sections plus chaudes ; et **« Maison de senteurs » devient « Les douceurs d'intérieur »**, sa vraie signature.

## Ce qui a été fait
- **Arrêt sur chaque étape** : `html { scroll-snap-type: y mandatory }`, crans `scroll-snap-stop: always` sur le héros,
  la vitrine et un cran invisible à 88vh (la bougie allumée, ses trois notes sorties, soit 0,8 du parcours). La suite
  (maison → pied) se lit librement. Vérifié dans Chrome ET dans le moteur de Safari, en local et en ligne.
- **Identité** : mur du héros en **enduit poli** (`stuc.webp`, fait par le code, 5 Ko), socle en **marbre chocolat**
  (Emperador, `marbre-chocolat.webp`), papiers ivoire, lin chocolat. Sections alternées : mur beige · vitrine à la teinte
  du produit · maison chocolat · sur-mesure crème · contact champagne (enduit champagne, cachet bronze) · pied chocolat
  nuit. Jetons `--creme --beige --champagne --chocolat --nuit --or-fonce…`, contrastes **mesurés** (tableau dans le
  CONTEXT). Teintes des onze produits réchauffées et approfondies.
- **Signature** : « Les douceurs d'intérieur · Cotonou » au héros, dans la description et l'image de partage.
- **Profondeur** : ombres portées plus denses, bougie du héros plus grande au téléphone, MARYSE en **or plein brossé**
  avec un relief (ombre portée, arête claire) sur un calque à part, mise au point qui floute le nom quand la bougie
  s'allume, pastilles avec SES photos.
- **Détecteur de design** (`.claude/skills/impeccable/scripts/impeccable detect site/index.html`) : il relevait 6 points.
  Corrigés : le **dégradé dans les lettres** de MARYSE (devenu or plein + brossé) et le **halo coloré** de la flamme du
  chargement (retiré). Deux exceptions **écrites dans la page** avec leur raison : le crème (demande écrite de la
  cliente) et `.fond` (décor fixe, sans texte). Résultat : 0.
- Vus en regardant le héros : « bien-être » se coupait en fin de ligne (classe `.insecable`) ; « Glissez, la bougie
  s'allume », en or foncé sur le socle chocolat, était illisible (or clair + ombre douce).
- **Écritures derrière les bocaux** : 3 rangées au lieu de 11, opacité 0,06 / 0,1, flou doux : une empreinte dans le
  mur, plus un titre.
- **Chargement** : son style et son script vivent DANS `index.html` (en-tête), `app.css` est appelé après lui dans le
  corps. Fond chocolat, SON logo complet en dorure (masque `logo-complet-masque.webp`, 29 Ko, agrandi ×1,3 puis lissé),
  un reflet, la mèche, une sortie en éclosion de lumière. Mesuré DANS la page en ligne : **le logo démarre à 0,7 s
  (Safari) et 1,0 s (Chrome), avant le premier affichage du contenu**. La 3D n'est déclarée prête qu'une fois ses images
  arrivées (6 s au plus) : plus de rose noire une seconde.
- **Notes du héros au téléphone** : la plus haute passait sous la barre (bougie agrandie + rapproché de 10 %) :
  rapproché ramené à 4 % au téléphone, notes redescendues. Les trois sont lisibles.
- **Photos HD** : 14 regardées une à une ; **Nuit Divine 03 retirée** (« BOUGIES » réécrit « HOUGIES » malgré le ×2
  préalable). 13 restent.
- **Nettoyage** : `marbre.webp` et `marbre-doux.webp` retirés (plus appelés).

## Contrôles ajoutés au QC (77)
- arrêt sur étape : à mi-chemin du héros, on tombe sur les notes sorties ; juste avant la vitrine, sur la vitrine arrivée ;
- la photo HD de la fiche, **sur une bougie** (le contrôle ouvrait un savon, sans photo) et en **vrais pixels**
  (`naturalWidth` rend la largeur divisée par la densité du `srcset`) ;
- **la vitrine DESSINE le produit** : écart de détail du cœur du produit contre le mur nu (17,5 contre 5,3, seuil 10).
  Né d'une capture où les étiquettes flottaient sans la bougie (non reproduit ensuite : navigateur de test surchargé) ;
- le chargement s'est retiré, a démarré son logo, montre `logo-complet-masque`.

## Mesures
- 390 px (téléphone de test) : 52 à 60 i/s. 1440 px : 55 à 60 i/s. Aucune erreur, aucun fichier manquant (Chrome et
  WebKit, local et en ligne).
- Sur CE PC (lent), la 3D est prête vers 13 s en ligne : le chargement se retire avant, le dessin 2D tient la place, puis
  la 3D arrive. **À vérifier sur son iPhone** : https://apercu.maryse.pages.dev/?mesure

## Honnête, pour Mongazi
- L'iPhone plafonne à 60 i/s (30 en économie d'énergie) : « 1000 % » = pas une image perdue à 60.
- La vraie 4K des photos demande ses originaux « en Document ».
- L'ancien `marbre.webp` répond encore une heure sur l'alias (cache), 404 sur le déploiement : sans effet.
- L'affiche A4 et `og.jpg` gardent l'ancien blanc : à refaire aux nouvelles couleurs avant la mise en production.

## Fichiers
`clients/14-maryse/_outils/{matieres,logo,qc,voir}.py`, `site/index.html`, `site/assets/css/app.css`,
`site/assets/js/{app,scene,catalogue,medias}.js`, images `stuc`, `stuc-champagne`, `papier-creme`, `marbre-chocolat`,
`logo-complet-masque`, `logo-barre-masque` (+ `papier-fond`, `papier-carte`, `lin-sombre` refaits), photos `*-hd.webp`.
