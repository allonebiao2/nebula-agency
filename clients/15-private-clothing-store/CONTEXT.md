# PCS. · PRIVATE CLOTHING STORE (client 15)

**Qui** : Eliézer Avoce, que Mongazi appelle « Tupac », un ami. Vêtements, chaussures, accessoires, Cotonou.
**WhatsApp** : 01 66 02 53 12 (`2290166025312`, ⏳ à tester une fois). **Réseaux** : « @private Clothing store » (liens à recevoir).
**Commande** : Catalogue Digital + QR Code, 50 000 F + 20 000 F tous les 6 mois. Objectif : vendre, le plus vite possible.
**Marque** : logo « PCS. » (noir, rouge, ou rouge sur noir) et sa phrase « PRIVATE CLOTHING STORE ». Rouge `#ff3131`, noir, blanc.
Son e-mail est dans la fiche de commande, jamais ici (dépôt public).

## 🔴 REPRENDRE ICI (24/12)
- 🟢 **APERÇU EN LIGNE le 24/12 (accord de Mongazi) : https://apercu.private-clothing-store.pages.dev** (Cloudflare Pages `private-clothing-store`,
  branche `apercu`, `noindex`, déploiement `775d59f5`). Vérifié : 152 fichiers servis identiques aux nôtres, contrôles refaits **sur l'adresse en ligne** tout verts.
  ⚠️ L'adresse définitive private-clothing-store.pages.dev reste **vide** : le QR « Entrer au vestiaire » de l'affiche y mène, **ne pas imprimer** avant `main`.
  Le jour de `main` : `og:image` repasse sur private-clothing-store.pages.dev et `noindex` s'enlève (`site/index.html`).
- **Republier** : `python _outils/distribuer.py`, puis `wrangler pages deploy _dist --project-name private-clothing-store --branch apercu --commit-dirty=true`
  (si l'envoi reste à 0 fichier, connexion trop lente : d'abord `node scripts/envoi_pages_lent.mjs <_dist> private-clothing-store`).
- **Ouverture en ligne** (téléphone simulé, ce PC, 24/12) : 6 à 10 s à la première visite, contre 10 à 15 avant que `index.html` demande tous les scripts d'un
  coup (`modulepreload`) ; 36 s vues une fois, réseau de Cotonou au plus mal. ⚠️ Un nouveau fichier JS s'ajoute à cette liste.
- En local : `python _outils/servir.py 8797` puis http://localhost:8797/ · contrôler en ligne : `python _outils/qc.py https://apercu.private-clothing-store.pages.dev [lot]`
- **Noms, pointures, prix en F CFA** : `_outils/catalogue.json`, seule source, puis `python _outils/catalogue.py` (écrit `paires.js`).
- **Étiquettes et talons nets de tout près (24/12, `?v=20261224j`, en ligne)** : `_outils/fines.py` refait chaque étiquette en grande image à part, chargée
  quand la fiche s'ouvre ; la fiche a les vues De côté, Derrière, Dessus, Étiquettes et le zoom. Contrôles `qc.py fiche` et `fichepc` en plus (316 verts en tout).
- **TEASER TIKTOK (24/12)** : 23,75 s, 9:16, 4K, 60 images par seconde, tout en 3D, voix off et double appel (« PCS » et « MAGASIN »). Tout vit dans `_teaser/` (voir plus bas, « Le teaser »).
- 🙋 **Attend Mongazi** : dire si le pincement marche sur son iPhone et si le bouton « Main » va chez Tupac ; refaire ou non l'écran du teaser (« Mettre dans le sac »). Les photos dans la fiche sont validées sur son iPhone (24/12).
- ⚠️ **Hors git** : `site/assets/images/photos/` (photos d'autres boutiques, dépôt public), à refaire par `_outils/photos.py` depuis `_sources/photos/` ; `_main/modeles/hand_landmarker.task` (modèle Google MediaPipe, 7,8 Mo). **Sans les photos sur le disque, ne pas publier : elles disparaîtraient du site.**
- 🙋 **Attend Eliézer** : le prix de la Vans Style 36, la pointure des deux Vans Sk8-Hi, la validation des 16 paires en 3D, leur état,
  les photos de ses vraies paires et des autres pièces (en « Document »), adresse et Maps, liens des réseaux, tester le numéro.
- **Décidé par Mongazi** : toutes les paires pendent par des **lacets**, même celles qui n'en ont pas (les planchettes ne lui plaisaient pas) ;
  catégories immersives (Running, Montantes, Damiers, Basses) ; plus de photos prises à la main.
- **« Les catégories » (24/12)** : Tupac voulait les catégories en haut, il n'avait pas vu le lien ; c'est maintenant un vrai bouton (`.vers-cat`) qui clignote et qui brille, à la demande de Mongazi. ⏳ Si Tupac ne le voit toujours pas : le monter dans l'en-tête.
- **Photos (24/12, demandé par Tupac puis Mongazi)** : la photo de modèle de chaque paire est sur le site (dans la fiche même, sous « Ajouter au panier » : on glisse vers le bas, ou on touche la paire 3D, ou le badge « Photo » d'une carte ; ⛔ pas de fenêtre à part, demande de Mongazi) (⚠️ iPhone : Safari ne fait pas défiler un conteneur en `pointer-events:none` et fait défiler la page derrière ; la fiche suit donc le doigt en JavaScript, `touchmove` non passif. Contrôle : `python _outils/safari.py <dossier>`, moteur WebKit). Ce sont les images que Tupac a envoyées, prises à des **boutiques en ligne** : le site écrit « Photo du modèle », jamais « la vraie paire » ; ⛔ « Demander les vraies photos » retiré partout (Mongazi, 24/12). ⚠️ Droits à ces boutiques : les remplacer par ses propres photos avant la mise en ligne définitive (Mongazi averti). ⛔ Jamais les photos sur la chaise (« nulles »). Ajouter : `_sources/photos/<id>/1.jpg, 2.jpg…` puis `python _outils/photos.py && python _outils/catalogue.py` (plusieurs photos = l'une sous l'autre). Contrôles : `qc.py photos`, `photospetit`, `photospc`.
- Sur le cordon et les cartes, **nos vues de studio, tirées
  de nos modèles 3D** (`studio.py`, `vignettes.py`), et le site le dit. Ses 7 photos de la HUE MAN sont rangées dans `_sources/retirees/`.
- **Vitesse (24/12, vraie fenêtre, Intel HD 5500 de 2015)** : collé au maximum de l'écran partout, sans arrêt. Sans limite d'écran : 73 à 117
  par seconde sur ordinateur ; 85 à 114 au format téléphone, 55 à 63 quand on enchaîne trois catégories en deux secondes. Son écran est à
  60 Hz : il ne peut pas en montrer plus ; au-delà, cela se voit sur un téléphone à 90 ou 120 Hz. ⏳ Pas encore essayé sur un vrai téléphone.
  Ouverture : environ 6 s à la première visite sur ce PC, 3 s ensuite.

## Ce que c'est
« **Le vestiaire privé** » : un cordon rouge tressé traverse tout le site, les pièces y pendent et se balancent.
1. **La porte** : les lettres du logo pendent au cordon et se remplissent de rouge pendant le chargement.
2. **Le vestiaire** (entrée) : on glisse le cordon, une salle et une enseigne par catégorie, 16 paires entre les housses et les pochons, on commande tout de suite.
3. **La tirette** éteint la lumière : une vague monte, le mur devient noir et le logo rouge.
4. **La fiche** : la paire se dénoue du cordon, on la tourne au doigt, on choisit sa pointure.
5. **Le sac** : la paire plonge dans un sac en 3D à son logo, le compteur monte, le message WhatsApp est écrit.
6. **La visite** au défilement de la paire regardée, les portes des catégories (modèles et prix), toutes les paires avec filtres, les vues de studio, les étapes.
Musique au premier toucher et bruitages synthétisés. Référence : `nebula-apercus/_socle/references/HANGER-RAIL-zain_dev-PROMPT.md`.

## Où est quoi
- `_outils/catalogue.json` : **le catalogue, le seul endroit** où ajouter une paire, une pointure ou un prix (absent = « Prix sur WhatsApp »), puis `catalogue.py`.
- Une paire = `_outils/modeles/<id>.py` → `python _outils/chaussure.py <id>` → `site/assets/3d/<id>/` ; puis `mesurer.py`, `vignettes.py <id>`.
- `soulier.js` (une paire et ses images), `forme.js` et `lecteur.js` (lecture dans un fil à part), `paires.js` (produit, ne pas éditer).
- `site/assets/js/scene.js` (la 3D), `paire.js` (la chaussure et ses matières GLSL), `main.js` (la page), `bruits.js`, `son.js`.
- `_outils/modele.py` construit la chaussure → `site/assets/3d/paire/*.bin` ; `etiquettes.py` ses languettes ; `logo.py` le logo.
- `_outils/matieres.py` (mur, housse, pochon, sac, étiquettes) → `rayons.py` → `images.py` → `affiche.py` (affiche A4 + 2 QR).
- Contrôles : `qc.py [statique catalogue achat categories ordinateur formats secours]`, `collisions.py 390|1440 [id]`,
  `ensac.py LxH fiche|cordon` (la mise au sac), `fluidite.py 390|1440 [libre]`, `voir.py` (captures), `atelier.py` (une chaussure seule).
- ⚠️ `?v=` : une seule marque dans tout le site ; les images et modèles 3D la suivent seuls.

## Règles et choix
- **Les mots (24/12, Mongazi)** : français simple et habituel, jamais d'image. On dit « Ajouter au panier », « Votre panier », « Choisissez une catégorie », « Voir les paires », « Revenir au catalogue » ; jamais « poussez une porte », « mettre dans le sac », « décrocher », « sous housse ». Les textes des paires se corrigent dans `_outils/catalogue.py`, jamais dans `paires.js`.
- ⚠️ Ne jamais demander un fichier avec sa nouvelle marque `?v=` AVANT de publier : l'ancien contenu reste en cache sous le nouveau nom (arrivé le 24/12, il a fallu changer de marque).
- ⛔ Les photos de la paire trouvées sur internet ont servi de **modèles et de cotes** (`_sources/nmd-hue-man/web/`, hors git) :
  jamais publiées, jamais projetées. La galerie montre nos vues de studio 3D.
- ⛔ On n'écrit ni « neuve » ni « authentique » : rien ne le dit encore. Aucun prix, taille ou stock inventé.
- Sa phrase est posée dans la lettre la plus proche de la sienne (son image fait 15 px de haut) : s'il a le fichier d'origine, le mettre.
- Les housses et pochons sont des emballages dessinés, jamais présentés comme ses articles (« arrivent »).
- MP3 hors git (licence Pixabay). L'affiche mène à l'adresse publique : ne l'imprimer qu'une fois le site publié.

## Le teaser (`_teaser/`)
- **Ce que c'est** : le film est un programme. `film.js` = les plans, comptés en temps de musique (1 temps = 0,594 s, 32 temps, 19,008 s) ;
  `moteur.js` = caméra, lumières, argile, fils de fer, chaussure démontée en 49 pièces, flou de mouvement ; `son.py` = la musique du site
  (`site/assets/son/private.mp3`, calée pour que sa chute tombe à 4,75 s) et un bruit par geste ; `ecran.py` = les captures du vrai catalogue pour le téléphone.
- **Refaire** : serveur `python _outils/servir.py 8797`, puis `python _teaser/ecran.py 44` (une seule fois), `python _teaser/son.py`,
  `python _teaser/rendre.py film --l 2160 --n 4 --dossier rendu`, puis `python _teaser/assembler.py`.
  Regarder avant : `python _teaser/rendre.py planche essai.jpg 0,1.2,3.5 --l 400 --n 4`.
- ⚠️ `rendre.py` ouvre un navigateur neuf à chaque plan (sinon le PC manque de mémoire au milieu) et reprend où il s'est arrêté :
  **vider `rendu/` après avoir changé un plan**, sinon l'ancien morceau reste. Ne rien lancer d'autre de lourd en même temps.
- **Ce qu'il montre est vrai** : nos modèles 3D, le vrai catalogue, le vrai prix de l'Air Max 97 (6 000 F, pointure 40). Si ce prix change, refaire les plans 26 à 32.
- L'appel est « COMMENTE « PCS » ET REÇOIS LE CATALOGUE » : l'adresse d'aperçu n'est pas la définitive, donc elle n'apparaît pas.
- Référence décortiquée : `_studio-video/references/CHAUSSURE-3D-DEVOILEE.md`. MP4 et WAV hors git.

## Essai « AVEC LA MAIN » (24/12, demandé par Mongazi) : la caméra suit la main
- **24/12, soir** : bouton « Main » en petite pastille (34 px, zone de toucher 44 px) à droite sous le panier, ⛔ jamais sur la tirette (contrôlé par `qc_main.py`) ; il clignote et brille à la demande de Mongazi (halo, reflet, main qui fait coucou), arrêt pendant l'usage. Toujours seulement sur la branche `essai-main` ; ⏳ sa réponse pour le site de Tupac.
- **Adresse à part** : https://essai-main.private-clothing-store.pages.dev (`noindex`, branche `essai-main`). ⛔ `site/` et l'aperçu d'Eliézer n'en contiennent rien.
- **Les gestes** (fiche d'une paire, bouton « Avec la main ») : main ouverte = la paire tourne · pouce et index pincés = on l'attrape · au-dessus du panier, on ouvre les doigts = ajoutée. Main perdue ou lâchée ailleurs = rien n'est ajouté.
- **Code** : `_main/geste.js` (gestes, dessins), `_main/oeil.js` (détecteur MediaPipe dans un ouvrier), `_main/geste.css`, modèle `_main/modeles/hand_landmarker.task` (Google, 7,8 Mo), MediaPipe pris dans `labobine/vendor`. Construire : `python _outils/essai_main.py [servir]` (greffe le tout sur une copie de `site/`, port 8792). Contrôles, un par un : `_outils/qc_main.py 390 780` (aussi 320 568 et 1366 768), `_outils/qc_main_vraie.py <main.mjpeg>`.
- **24/12, 23 h : panne sur l'iPhone d'une amie de Mongazi, corrigée (`20261224m7`)** : « Votre téléphone n'arrive pas à suivre la main », écrit par-dessus le prix. Avant iOS 17 (et dans Chrome sur iPhone), l'ouvrier plantait à tous les coups, tout se téléchargeait deux fois, et une seule coupure suffisait à échouer. Maintenant : toile donnée par nous, morceaux de 2 Mo repris cinq fois et gardés, processeur ou carte graphique choisi en mesurant sur une main témoin (`_main/temoin.jpg`, CC0), relevé d'usage de MediaPipe vers Google coupé, réouverture si le téléphone reprend la carte graphique, message sur une **carte pleine** qui ne couvre ni le nom, ni le prix, ni le bouton, avec un petit code en cas d'échec. Dans Instagram, TikTok ou Facebook : « Ouvrir dans Safari / Chrome » et « Copier le lien » (`?paire=N` rouvre la même paire). Contrôles : `_outils/qc_main_vieux.py <cas>` (un cas à la fois) et `_outils/qc_main_moteurs.py <main.mjpeg> firefox|safari|safari15|chrome-iphone`. Leçon : `_memoire/apprentissages/2026-12-24-mediapipe-tous-les-navigateurs.md`. ⏳ À confirmer sur SON iPhone : on n'a pas eu la vraie cause de son téléphone, seulement les pannes reproduites ici.
- ⚠️ `Permissions-Policy: camera=(self)` obligatoire, sinon la caméra est refusée sans un mot · détecteur sur le **processeur** quand il suit (la carte graphique met plus longtemps à démarrer et se dispute avec la 3D), sinon sur la carte graphique · la définition de la 3D baisse pendant le geste · fausse caméra de Chrome : MJPEG en `yuvj420p`, sinon image grise.
- ⏳ L'essai sur l'iPhone de Mongazi et un Android décide si ça entre dans `site/`. Un vrai pincement n'a pas été testé (seulement simulé). Claquement de doigts : « peut-être après ».
