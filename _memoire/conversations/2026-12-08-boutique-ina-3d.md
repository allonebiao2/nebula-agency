# 2026-12-08 · La boutique 3D INA Luxury (visite à la première personne)

## Ce qui existe le soir du 08/12
- **La boutique** : https://claude.ai/artifact/QG69oURyDyyy8cCD7jxiLG (version 5, privée). Source dans le dépôt PRIVÉ
  `nebula-apercus/_socle/essais/boutique-ina/` (`index.html`, `banc.py`, `catalogue.js` lu dans `ina-luxury.html`,
  34 produits modélisés dans `produits/`). ⛔ Les modèles des produits restent privés tant que Sabrina ne les a pas
  validés un par un.
- **Le parcours** : chargement aux couleurs d'INA qui télécharge TOUT (modèles, matières, lumière, musique, sons),
  dehors la nuit devant la façade et l'enseigne, « Pousser la porte » (clochette, battants vitrés, pas), balade libre,
  produit qui sort de son étagère, fiche en verre dépoli, ajout au panier (le sac INA monte, le produit y tombe),
  conseillère par questions (famille, souci, résultats), commande WhatsApp NEBULA inchangée.
- **La direction de Mongazi** (son image du 08/12) : crème, beige, or ; sol de marbre clair ; une arche par
  sous-catégorie avec liseré lumineux ; étagères éclairées tablette par tablette ; comptoir arrondi cannelé devant
  l'arche au logo « INA · Luxury Skin Clinic » ; spots encastrés ; palmiers, canapé courbe en velours, tapis,
  hortensias, lampadaire tamisé ; Cozy plus doux et plus chaud.
- **Les murs d'exposition** : un écran au mur du fond fait défiler les vrais produits (photo, nom, prix) ; deux
  affiches sous applique. ⛔ Les avant/après de « Nos résultats » ne passent JAMAIS par git : au déploiement sur son
  site, l'écran les lit là où le site les publie (`window.INA_RESULTATS`).
- **Sons** : Pixabay (licence notée dans `son/LICENCES.md`), un par geste.

## Ce qui vient de ChatGPT, et ce qu'on en fait
- Deux fiches de pièce (JSON) : `monde/fiche/ina-luxury.json`, corrigée par `valider_fiche.py --corriger` (clé de
  visite renommée, l'hôtesse retirée des meubles, présentoirs muraux tournés).
- Un comptoir en script Python + .glb : deux défauts (filet de laiton caché dans le corps, aucune normale), trouvés
  désormais par `monde/_outils/verifier_glb.py`. Reconstruit dans la boutique avec SES mesures et SES matières.
- Cinq planches d'arches et une planche d'objets : on garde la FORME, jamais les flacons inventés.
- PDF envoyé : « Ce qu'il reste à créer avec ChatGPT » (8 objets, 6 matières, panorama 360°, 2 affiches sans visage).

## Décisions et règles du jour
- Pas de personne générée au comptoir ni sur les affiches : la conseillère sera une vraie personne filmée, avec son
  accord écrit (protocole de 5 vidéos dans le PDF).
- Le logo INA LUXURY n'existe qu'en CSS sur le site : transcrit en SVG et en PNG 3680 px
  (`clients/04-luxury-skin-clinic/assets/images/logos/ina-luxury-*`). Le SVG montre des coutures hors navigateur
  (contours superposés de Cormorant) : le PNG est la version sûre. ⏳ Tracés vectoriels propres = télécharger la
  police (Mongazi doit dire oui).
- La finesse se règle sur le VRAI coût d'une image (rendu + lecture d'un pixel), MSAA seulement sous densité 2,
  `?mesure` affiche définition et images/s sur le téléphone.

## Ce qui attend
- Mongazi : la capture `?mesure` de son téléphone ; les créations du PDF (D1 marbre d'abord) ; oui ou non pour la
  police ; la vraie conseillère filmée.
- Sabrina : validation des 34 modèles, photos HD et dimensions des produits, ses affiches, l'accord pour les
  avant/après dans la boutique.
- Moi : lumière cuite dans Blender quand le PC a de la mémoire ; TRELLIS pour les objets du décor quand le quota
  revient (la nuit) ; brancher l'écran sur « Nos résultats » au déploiement sur luxuryclub229.com.
- Leçons techniques : `_knowledge/3d-immersif/BOUTIQUE-3D-METHODE.md` § « Leçons du 08/12 ».
