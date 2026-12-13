# 2026-12-13 (matin) · MARYSE : la bougie personnalisée, la 3D photoréaliste

Suite de `2026-12-13-maryse-vrais-produits.md` (client 14). Tout le détail vit dans `clients/14-maryse/CONTEXT.md`
(« FAIT le 13/12 au matin »).

## Ce que Mongazi a demandé (dimanche 13/12, vers 0 h 30)
1. « Écoute ce qu'elle dit » : un vocal de Maryse. Des clientes lui demandent des **bougies personnalisées pour un
   événement** (soutenance, mariage, « telle occasion »), et le prix « dépend de la quantité ». Elle veut le faire.
2. « Détour absolument bien chaque produit. »
3. « Modélise au maximum de tes capacités. Je veux de la super 3D avec de la vraie texture, carrément photoréaliste. »
4. Son Chrome ne marche plus (Edge oui) : à voir ensuite.

## Ce qui a été fait
- **La bougie personnalisée, sur devis** : un vrai produit de la vitrine (le pot de Douce Vanille sur une étiquette vierge
  tirée de sa photo), une fenêtre où l'on choisit l'occasion et écrit son texte, l'étiquette qui s'écrit EN DIRECT sur la
  bougie 3D (le canvas de l'étiquette est la texture de la bougie), une section « Votre événement, sur l'étiquette. », et
  une demande WhatsApp à Maryse avec le nombre de bougies. **Aucun prix** : « Prix selon la quantité ».
- **La 3D photoréaliste** : roses moulées en relief d'après sa photo du dessus, dessus de cire photographié, mèches de coton
  blanc, flaque et braise quand elle brûle, étiquettes ramenées au blanc crème ligne par ligne, verre givré qui ne laisse
  passer qu'une lueur rose (de dos), coffret refait d'après ses trois photos (carte « MERCI », papier de soie rouge, ruban
  doré frisé, sachet de grains sombres).
- **Détourages** : seuls les parfaits restent ; nuit-divine-01 (le livre au travers du verre clair) et coffret 01 et 03
  (tenus à la main) sont retirés.
- **Fluidité** : une page figée 3,5 s au premier passage sur la bougie personnalisée, c'était le coffret voisin qui compilait
  ses shaders ; précompilation en tâche de fond, 133 ms.
- **Publié** sur l'aperçu (`4afeccef`), vérifié par le contenu servi et dans un navigateur ; QC 59 verts.

## Ce qui a été vérifié avant d'agir (et qui a évité une erreur)
- J'allais rendre la rose floue derrière le logo, parce qu'un verre givré ne laisse pas voir net. **Ses photos de face
  montrent le contraire** : le film de l'étiquette, collé, rend le dépoli transparent, et la rose s'y voit nette. Seul le
  dos, sans film, la floute. La 3D suit ses photos, pas l'intuition.
- Le coffret « réel » : ses trois photos sources (tenues à la main, donc hors galerie) montrent ce qu'il y a derrière les
  pots. Elles ont servi de plan, pas d'image.

## Décisions
- La bougie personnalisée est **sur devis** tant que Maryse n'a pas donné ses prix par quantité, son minimum et son délai.
- L'exemple « Awa & Koffi » est marqué « Exemple d'étiquette » ; il sera remplacé par une vraie bougie personnalisée d'elle
  (avec l'accord de sa cliente).

## Ce qui attend
- Le message du dimanche 9 h à Maryse (NEBULA Suivi) : validation, prix par quantité, minimum, délai, nom du coffret,
  Nuit Divine en verre givré, contenances, photo du coffret posé, photos des savons et parfums en « Document ».
- Mongazi : redémarrer le PC (le Chrome bloqué est un processus que seul un redémarrage libère).

## Fichiers touchés
`clients/14-maryse/` : `CONTEXT.md`, `_outils/produits.py`, `_outils/qc.py`, `site/index.html`, `site/assets/css/app.css`,
`site/assets/js/` (`perso.js` nouveau, `app.js`, `catalogue.js`, `scene.js`, `commande.js`, `medias.js`), images produits
(`cire.webp`, `cire-vierge.webp`, `dessus.webp`, `rose.webp`, `relief.png`, galeries) ; `CLAUDE.md` (ligne 14) ;
`_memoire/` (journal, EN-INSTANCE, apprentissage, leçons) ; `nebula-apercus/prospects-jour/envois-2026-12-13-maryse.json`.

## Suite : l'affiche A4 + QR (13/12, après le redémarrage du PC)
Mongazi : « le pc c'est éteint, continu le travail à Maryse ». Aucune réponse de Maryse sur le disque : fait ce qui ne
dépend pas d'elle, l'affiche (`_outils/affiche.py`, `assets/docs/Affiche_MARYSE_A4.pdf`). La scène 3D du site sert de
visuel, ce sont ses vraies bougies. QR vers l'adresse définitive, donc à n'envoyer qu'après la mise en production. Si le
coffret reçoit son nom, relancer `python _outils/affiche.py --sans-3d`.

## Suite : profondeur et matières dans tout le catalogue (après-midi)
Mongazi : « Donc tu veux dire que j'ai pas envoyer de photo. ? Ajoutes plus de profondeur et de textures dans le catalogue entier ».
- **Photos** : il a bien envoyé celles des 3 bougies (7 + 7 + 4) et du coffret (3) ; ce sont elles qui sont en 3D. Ce qui
  n'est jamais arrivé : les photos des **savons** et des **parfums**, et une photo du coffret **posé** (sans la main).
- **Fait** : cinq matières procédurales (gris neutres en `hard-light`, la leçon : l'alpha d'un WebP RGBA est sans perte et
  coûte 10 fois plus), profondeur au défilement, voiles de lumière et brume en 3D. Détail : `clients/14-maryse/CONTEXT.md`,
  section « profondeur et matières ». Déploiement `907eeefa`, `?v=20261213b`.
- **Regardé** sur planches 390 et 1440 : deux réglages après la première planche (la cire faisait crépi, le papier taché :
  adoucis ; les flous du premier plan étaient invisibles sur fond clair : teintés champagne).

## Suite : son logo à la place du « M »
- Mongazi a d'abord ouvert `maryse.pages.dev` (« Je vois rien ») : c'est la production, vide exprès ; l'aperçu est
  `apercu.maryse.pages.dev`.
- Puis : « Le M n'est plus censé être là mais plutôt le logo de Maryse ». Fait : son logo (flamme + Maryse) en dorure à la
  place du cachet « M ». Débris du logo nettoyés à la source (`sans_debris`).
- Piège trouvé en le faisant : le cachet ne se dévoilait plus depuis la retouche faite pour le détecteur (clip-path sur
  l'élément observé). Corrigé, contrôle ajouté, leçon dans `_memoire/lecons.md` et la mémoire (`reference_io-clip-path`).
