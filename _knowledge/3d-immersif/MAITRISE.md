# Boutiques 3D, sites au défilement, portfolios immersifs : ce qu'il faut maîtriser
Recherche du 07-08/12/2026 (objectif de Mongazi : « devenir un pro, des résultats qui valent plus de 100 000 $ »).
Complète `_knowledge/vitrines-3d-decortiquees.md` (la grammaire et notre recette « le voyage », 19/11) et
`_knowledge/videos/` (ce que ses vidéos ont appris). Sources en bas.
⚡ **Pour un produit précis à modéliser (chaussure, sac, montre), la procédure pas à pas est dans `PROCEDURE-PRODUIT-3D-EN-PIECES.md`** (PCS., 23/12).

## 1. Trois techniques, et quand choisir laquelle
| Technique | Ce que c'est | Pour quoi | Limite |
|---|---|---|---|
| **Séquence d'images au défilement** (« l'effet Apple ») | une vidéo découpée en 150 à 256 images, dessinées sur un `<canvas>` selon la position du défilement | le voyage cinématographique, le produit qui tourne ou s'ouvre, les traversées | on ne peut pas se promener librement : c'est un rail |
| **Vraie 3D temps réel** (Three.js) | une scène, une caméra sur une courbe, des objets touchables | la boutique où l'on marche, toucher une pièce, configurer | photoréalisme difficile, coûte en performance sur les vieux téléphones |
| **Gaussian splats** (Spark + Three.js) | un vrai lieu filmé puis reconstruit en nuage de « taches » | un lieu RÉEL photoréaliste où l'on se déplace | fichiers lourds ; rester sous ~1 million de taches au téléphone ; il faut filmer le lieu |
Règle : **le viral « site 3D au défilement » n'est presque jamais de la vraie 3D, c'est une séquence d'images**. Les meilleurs combinent : séquence pour le spectacle, vraie 3D ou CSS 3D pour ce qu'on touche (les vrais produits).

## 2. Le moteur de la séquence, fait comme les pros (mesuré par scroll-canvas)
- **Canvas, pas vidéo** : afficher une image = 0,1 ms sur canvas contre 5 à 13 ms pour un saut dans une vidéo ; c'est le saut vidéo qui saccade sur iPhone. Même poids total (7,2 Mo pour 256 images en 2176 px ; **1,2 Mo au téléphone** avec moitié de largeur et une image sur deux).
- **Deux jeux d'images** : « large » pour l'ordinateur, « téléphone » (moitié de largeur, moitié des images). Mieux : un jeu **vertical** refait pour le téléphone.
- **Tenu par CSS `position: sticky`, pas par `pin`** : la section fait sa vraie hauteur dès le HTML (ex. `600svh` pour cinq écrans de défilement), la scène est collée dedans. Avec `pin`, un rechargement au milieu fait sauter la page.
- **Un seul moteur de défilement** sur la page (GSAP ScrollTrigger), Lenis branché dessus pour l'amorti ; avec Lenis `scrub: true`, sans Lenis `scrub: 1`. Jamais de gros `scrub` (20 = saccades).
- `snap: "index"` pour tomber sur des images entières ; **dessiner l'image la plus proche déjà chargée** quand on défile vite ; charger dans un ordre malin (une image sur 4, puis les trous).
- Titres, boutons et fondus **sur la même ligne de temps** que les images (un titre à 30 %, un bouton à 80 %).
- `prefers-reduced-motion` : une image fixe.
- Si on garde une vidéo : H.264 avec **une image clé à chaque image** (`-g 1`) et `faststart`, sinon remonter saccade.
- Images : WebP ou AVIF ; ~1600 px qualité 88 suffit en grand (réglage du skill scroll-cinematic).

## 3. La chaîne « Claude + Higgsfield » (scroll-cinematic, open source)
1. Image héros par `nano_banana_pro` ; 2. clips 3D par `seedance_2_0` en 1080p (tour à 360°, survol, explosion, révélation) ;
3. ffmpeg découpe ~180 images par clip ; 4. canvas + Lenis ; 5. sections de marque qui se révèlent.
~10-15 min et 1-2 $ de crédits par site. Les modèles qui acceptent **image de début ET de fin** (pour enchaîner les plans sans coupure) : Veo 3.1, Kling 3.0 (pas Turbo), Seedance 2.0 (à vérifier) ; **boucle parfaite = même image au début et à la fin**, mouvement écrit « qui revient ».
⚠️ Chez nous : le compte Higgsfield est **à 0 crédit** (08/12). Flow (Mongazi génère à la main) reste la voie gratuite.
⛔ Le produit du client n'est JAMAIS généré : il est posé par-dessus, en vraie photo détourée.

## 4. Le photoréalisme sans moteur lourd (vidéo du 04/12)
Géométrie et caméra dans Blender (Claude par MCP) → rendu brut → **Nano Banana** rend chaque vue photoréaliste avec la même description du lieu et la vue précédente en référence → agrandissement (Magnific) → plans vidéo entre les vues → séquence au défilement. Verrouiller ce qui est fini.

## 5. Raconter : le scrollytelling
- **Le récit d'abord, la technique ensuite** : « la plus grande erreur est de commencer par la technologie ».
- **Linéaire, par battements** : chaque scène s'appuie sur la précédente ; une idée par battement.
- **Le chiffre qui compte : la hauteur de défilement par battement (vh par battement)**. Trop court, on n'a pas le temps de lire ; trop long, on croit que la page est cassée. Repère de départ : 100 à 150 vh par idée simple, 200 à 300 vh pour une transformation qu'on doit regarder.
- **Scène collée** : l'image reste, le texte défile à côté, puis la scène se décolle quand le chapitre finit.
- Jamais remplacer le défilement par un glissé imposé au téléphone.
- Bruno Simon (le portfolio le plus cité) : **la navigation EST le contenu** (on conduit une petite voiture pour trouver ses travaux). Les portfolios mémorables mettent la personnalité avant la structure, et laissent le travail facile à trouver.

## 6. Ce qui sépare l'amateur du pro (à se répéter avant chaque livraison)
1. **Un budget de performance chiffré, tenu** : 16 ms par image (60 i/s), nombre d'appels de dessin, mémoire des textures, LCP et INP mesurés ; savoir **quel effet on coupe** pour tenir le téléphone moyen. « Un senior gère un budget, pas une impression. »
2. **Une matrice d'appareils** : vieux Android, iPhone, ordinateur ; tester sur le vrai réseau (3G de Cotonou).
3. **Les détails que personne ne nomme** : courbes d'accélération, décalages en cascade, le rythme.
4. **Le chargement est une scène** : premier écran léger (< 320 Ko chez nous), le reste arrive pendant qu'on regarde.
5. **Le son** : musique et bruitages calés sur le récit, au premier toucher.
6. **Accessibilité** : clavier, mouvement réduit, contraste mesuré.
7. Grille Awwwards (ce que les jurys notent) : **Design 40 %, Utilisabilité 30 %, Créativité 20 %, Contenu 10 %**. La plupart échouent sur l'**utilisabilité**, où la performance compte.

## 7. Le portfolio immersif (offre de Mongazi, 04/12)
- Un voyage en 4 à 6 battements : qui je suis → ce que je sais faire (une scène par compétence, le geste du métier) → mes preuves → me contacter.
- **Sa voix qui suit le défilement** : Web Audio, une `GainNode` (ou un `PannerNode` avec `distanceModel` et `refDistance`) dont le volume et la position suivent la progression : la voix est proche au début du battement, s'éloigne quand on avance, la suivante arrive. Toujours **sous-titrée** (beaucoup regardent sans le son) et lancée au premier toucher.
- La carte de visite avec QR mène au portfolio ; le CV en PDF téléchargeable.
- ⛔ Voix clonée = accord écrit de la personne.

## 8. Le marché (pour savoir ce que vaut ce qu'on fait)
- Un site WebGL entièrement sur mesure par un studio de premier plan (type Lusion) : **80 000 à 200 000 $ et plus, 3 à 6 mois** (estimation d'un tiers, pas un prix publié).
- Les sites « cinématiques » faits avec Claude + Higgsfield se vendent « 10 000 $ » dans les vidéos américaines : c'est l'**effet** qui se vend, la technique coûte 1-2 $.
- Ce qui vaut 100 000 $, ce n'est pas l'effet (copiable en une commande), c'est : une **direction artistique propre au client**, un **récit**, des **interactions qui servent la vente**, une **performance tenue sur tous les appareils**, le **son**, et le **service autour** (vidéo REA de laforet.dev : « ce que tu vends ne doit pas être uniquement du code »).

## 9. Ce qu'on change chez NEBULA, dès le prochain travail
- ✅ **08/12 : le socle de séquence est passé en V2** (`nebula-apercus/_socle/sequence.js`) : chargement en passes 1/8 → 1/4 → 1/2 → tout, position par `getBoundingClientRect`, une seule boucle, finesse plafonnée aux images, mouvement réduit ; testé (positions justes dans un parent positionné, 61 boucles/s, 0 hors écran). Les sites déjà livrés gardent leur copie.
- Chaque voyage s'écrit d'abord en **battements, avec leur hauteur en vh**, avant toute image.
- Pour les boutiques : séquence pour le voyage d'entrée, **vraie 3D ou CSS 3D pour les vrais produits** qu'on touche ; mini-plan « vous êtes ici » et vue d'ensemble (vidéo du 04/12).
- Un **budget écrit** par projet (images/s visées, poids du premier écran, appareils de test) et vérifié avant livraison.

## 10. Marcher dans la boutique : la caméra sur une courbe (Codrops, juillet 2026, lu en entier)
- **Dessiner le trajet dans Blender** (courbe de Bézier) : « le vrai choix créatif, c'est la courbe ». L'exporter en JSON par un script Python qui **convertit les axes** : `[x, z, -y]` (Blender a Z vers le haut, Three.js a Y).
- Dans Three.js : `new THREE.CatmullRomCurve3(points, fermée, 'catmullrom', 0.5)` ; `curve.getPoint(t)` donne la position, `curve.getTangent(t)` la direction (et la normale pour poser des objets de part et d'autre du trajet).
- **Deux valeurs** : `cible` change tout de suite au défilement, `t` la rejoint en douceur (`gsap.quickTo(proxy,'t',{duration:1, ease:'power3.out'})`) ; la caméra lit `t` à chaque image. `quickTo` réutilise une seule animation au lieu d'en créer une par image (500 objets = 500 animations par image sinon).
- Sensibilité rapportée à la hauteur d'écran (`1 / (innerHeight * 4)`) pour le même ressenti sur tout appareil ; GSAP `Observer` unifie molette, doigt et souris.
- **Mise au point** : un objet grossit quand il approche (`1 + f³ × (max − 1)`, le cube rend l'effet local) ; filtrer d'abord par distance pour ne rien calculer de loin ; sur une courbe fermée, mesurer la plus courte distance (`dt > 0.5 ? 1 − dt : dt`).
- Le brouillard (`scene.fog`) fond le lointain : profondeur gratuite.
- Pour NEBULA : la boutique où l'on marche = **le trajet dessiné dans le plan réel du magasin**, les vrais produits posés le long, chacun qui « vient au point » quand on passe devant.

## 11. Le lieu réel photoréaliste : Spark 2.0 et Marble (World Labs, lu en entier)
- **Spark** (open source, Three.js, WebGL2 : ordinateur, iPhone, Android, casque) rend des « splats » ; la **2.0** ajoute un niveau de détail continu : un **budget fixe de 500 000 à 2,5 millions de taches selon l'appareil**, donc une cadence stable quelle que soit la taille du monde.
- **Format `.RAD`** (outil `build-lod`) : en morceaux de 64 000 taches ; **le premier morceau donne tout de suite une version grossière** de toute la scène, puis le détail arrive là où l'on regarde (3 workers en parallèle). Plus de détail au centre du regard (« fovéation »).
- Mémoire GPU fixe (16 M de taches en pages échangées) : de très grands mondes passent sur téléphone (démo de 40 M de taches fluide sur smartphone, selon World Labs).
- **Marble** (World Labs) **crée un monde en splats à partir d'une phrase ou d'une image**, et Marble Studio en assemble plusieurs. **Prix (sources tierces, à vérifier sur marble.worldlabs.ai/pricing)** : gratuit (~7 000 crédits/mois, ~4 mondes, export à vérifier), Standard ~20 $/mois, **Pro ~35 $/mois = droits d'usage commercial** + export maillage GLB ; API à 1 $ les 1 250 crédits (minimum 5 $). ⏳ à évaluer : et surtout **la photo du vrai magasin du client comme point de départ** (c'est son lieu, pas une invention) ; les produits restent les vraies photos posées dedans.
- Chez nous, LE MONDE a déjà un « splat prêt » (Spark, `?monde=`) : c'est la voie la plus courte vers une boutique **photoréaliste ET où l'on se déplace**.

## 12. L'essai du 08/12 : « la galerie où l'on marche » (ce que la mesure a appris)
Fichiers : `nebula-apercus/_socle/essais/galerie-marche/` (page, mesure Playwright, captures). 12 vrais produits INA détourés, caméra sur une courbe en S, arches d'or, socles, mini-plan « vous êtes ici », la sélection en grille à la fin.
- **Mesuré** sur ce PC (Intel HD 5500, Chrome avec GPU) : **56 rendus/s en 1440, 42 en 390** (finesse descendue seule à 1,5), **0 rendu à l'arrêt**, aucune erreur, le bon nom de produit au bon moment.
- **Ce qui a fait la différence, dans l'ordre où les défauts sont apparus sur les captures** :
  1. au téléphone le produit annoncé n'était **pas à l'écran** : une allée pensée pour un écran large ne marche pas en vertical → **écart latéral propre au format** (1,6 contre 2,1) ;
  2. le produit proche était **coupé** : → **le regard se tourne vers le produit qui approche** (poids lissé, plus fort au téléphone), puis repart vers l'allée ;
  3. la scène était **vide** : → une **flaque de lumière** sous chaque socle et une aura derrière (un seul dégradé dessiné une fois, mélange additif : aucune lumière de plus à calculer) ;
  4. l'étiquette se perdait sur un socle clair : → **bande de bord en dégradé** sous tout texte posé sur la 3D.
- **Techniques de budget** qui tiennent : arches en **InstancedMesh** (un appel de dessin pour 14), **une géométrie et un matériau partagés**, **rendu seulement quand la caméra bouge** (+ 40 images pour laisser finir les douceurs), **finesse baissée d'un cran si la cadence mesurée passe sous 45 i/s**, brouillard pour la profondeur, boucle arrêtée hors écran.
- **Deuxième passe, le niveau « studio » (même jour)**, chaque défaut trouvé sur une capture :
  5. le produit restait coupé au moment où on le frôle → **un ARRÊT devant chaque produit** : une **table du rythme** (défilement → position sur le chemin) par morceaux, « marche » puis « arrêt » (poids 1 et 0,55), adoucie entre deux points. C'est le « vh par battement » appliqué à la marche ; et la caméra s'arrête **un peu avant** le produit (de trois quarts, entier), jamais en face ;
  6. l'étiquette nommait le produit **déjà dépassé**, puis, dans un virage, un produit **hors de l'écran** → **c'est le récit qui nomme, pas la géométrie** : le produit courant est lu dans la table du rythme (battement en cours), la distance ne sert qu'au regard ;
  7. une arche passait **devant** le produit regardé → **le décor se pose ENTRE les arrêts**, jamais sur la ligne de regard d'un arrêt.
- **Mesure finale** : **57 rendus/s en 390, 56 en 1440** (la finesse remonte seule à 2 au téléphone quand la cadence le permet), 0 rendu à l'arrêt, aucune erreur, le même produit nommé au même endroit dans les deux formats. Captures : `arret_1440_3.jpg`, `arret_390_6.jpg`.
- ⏳ Pour aller au bout : le **son** (bruitage à chaque arrêt), un **décor photoréaliste** derrière (splats ou séquence), le **prix et le bouton WhatsApp** dans l'arrêt, et un essai sur un vrai téléphone.
- ⚠️ Effet de bord utile : l'essai a révélé que la fiche « Baume Pailleté » de Luxury montre un pot « Body Butter · Nuit étoilé » (question notée pour Sabrina). **Voir un catalogue en grand, produit par produit, est aussi un contrôle qualité.**

## 13. L'exemple complet du 08/12 : « Le voyage NEBULA » (de la bible à la page publiée)
Page : https://claude.ai/artifact/6nNbbw3HcKizxfzWHofgKZ · fichiers : `nebula-apercus/_socle/essais/portfolio-nebula/`
(`BIBLE.md`, `rendu/scene.html` + `rendu/rendre.py`, `site/index.html`, `mesurer.py`).
- **L'ordre suivi** : bible d'une page (sujet + objet, monde, lumière, ce qu'on refuse) → récit en battements (vh)
  → preuves réelles (3 sites photographiés en ligne) → **scène 3D pré-rendue image par image** (Three.js, hors temps
  réel, 144 images en 1920×1080 et 144 en 864×1536 portrait, **1 min 24 et 54 s** sur ce PC) → page qui joue la
  séquence au défilement avec **arrêts** devant chaque étoile → textes et cartes en HTML net par-dessus → son
  synthétisé (nappe au premier toucher, souffle à chaque étoile) → mesure.
- **Mesuré** : 58 images/s en 390, 50 en 1440, 0 erreur ; 5,4 Mo (large) et 4,4 Mo (téléphone), chargés par passes.
- **Ce que les images de test ont appris (3 passes)** : 1. **le mélange additif sature** : 520 nappes de gaz à 0,2-0,5
  d'opacité = un écran blanc ; il faut **0,03-0,08** par nappe ; 2. **les ombres font la nébuleuse** : des nappes de
  poussière sombre (mélange normal), jamais devant une étoile ; 3. **le contraste de couleur** : du gaz DORÉ autour des
  étoiles d'or sur un fond bleu-violet, sinon tout vire au rose ; 4. **doser l'étoile** : un halo trop grand remplit
  l'écran à l'arrêt ; 2 aigrettes fines valent mieux que 8 (le flash « bon marché ») ; 5. **le cadrage par format** :
  l'étoile d'un côté sur grand écran (la carte de l'autre), dans le tiers haut au téléphone (la carte dessous).
- ⚠️ **Banc d'essai** : une page d'artefact n'a ni `<meta charset>` ni `viewport` (l'enveloppe les ajoute) : servie
  telle quelle, accents cassés et téléphone en 980 px. Le banc (`mesurer.py`) les ajoute.
- ⚠️ Publier un artefact : les sources doivent être dans le dossier de travail ou le scratchpad ; 255 fichiers par envoi
  (ici deux envois : page + grand écran, puis téléphone).

## 14. Comment travaille un lauréat Awwwards (Ilja van Eck, « Site of the Day » + prix du développeur, 20 min lues en entier)
Site d'un DJ (Paul Kalkbrenner) pour l'agence Holographic. Ce qu'il montre, et qui sépare le pro de l'amateur :
1. **Une bibliothèque à soi de composants éprouvés, réglables** (son « coffre » Osmo : il en a placé **24** dans ce seul
   site), adaptés à une maquette entièrement sur mesure : « nulle part on ne sent les composants tout faits ». Exemples :
   **une seule fonction de parallaxe** pilotée par des attributs HTML (début, fin, sens, scrub, par taille d'écran) au
   lieu d'écrire une animation par élément ; une transition « pixelisée » au défilement (colonnes et lignes réglables) ;
   un **compteur à rouleau** (odomètre) réutilisé à trois endroits par la même fonction ; un bandeau défilant qui
   **change de sens avec le sens du défilement** ; une pile de cartes qu'on peut lancer.
2. **La transition tirée du sujet** : passer d'une page à l'autre comme on **feuillette des disques** (deux pages dans
   le DOM en même temps, Barba.js). Même règle que notre « animation tirée du métier ».
3. **Les détails que personne ne nomme** : le survol des liens en lettres décalées avec un dégradé qui les traverse ;
   le **curseur-texte qui ne se laisse jamais couper au bord** (il bascule de l'autre côté) ; un disque qu'on peut faire
   tourner (le petit cadeau caché) ; un accordéon animé en CSS pur (grille) qui grandit quelle que soit la longueur.
4. **Signaler qu'on peut toucher** : la galerie **se joue une fois toute seule** quand elle arrive à l'écran, pour
   montrer qu'elle est interactive.
5. **Pas de faux chargement** : une entrée (diaporama plein écran qui se réduit, le titre qui se pose), pas une attente.
6. **Le client n'a jamais rien à mettre à jour** : les dates de tournée tirées de son outil (Bandsintown) par API vers
   le CMS, les concerts passés archivés tout seuls. **Le service fait partie du produit.**
7. Les pages les plus réussies sont celles faites **en aller-retour avec les designers**.
**Pour NEBULA** : construire NOTRE coffre de composants réglables par attributs (parallaxe, séquence d'images, odomètre,
bandeau à sens du défilement, transition par pixels, curseur-texte, révélation de texte), au lieu de tout réécrire par
client ; et relier les sites à ce que le client utilise déjà (carte, stock, rendez-vous) pour qu'il n'ait rien à mettre
à jour.

## 15. Le photoréalisme SANS crédits vidéo : la « photo 3D » (essai du 08/12, réussi)
Fichiers : `nebula-apercus/_socle/essais/photo3d/` (`photo3d.html`, `rendre3d.py`). Vidéo d'essai envoyée à Mongazi.
1. **Une image photoréaliste** : FLUX.1-schnell sur Hugging Face (`black-forest-labs/FLUX.1-schnell`, jeton
   `secrets/huggingface.env`, gratuit, ~10 s). ⚠️ **Les négations ne marchent pas** (« no products » a rempli les
   étagères de flacons inventés) : écrire en POSITIF (« empty shelves »). ⛔ Jamais un produit inventé chez un client.
2. **Sa profondeur** : Depth Anything V2 sur Hugging Face (`depth-anything/Depth-Anything-V2`, point `/on_submit`, la
   sortie en niveaux de gris : blanc = près). Résultat net : chaque étagère, l'arche, la cour.
3. **Le relief** : un maillage de 384 × 256 carrés, chaque sommet reculé selon la profondeur
   (`z = −3,2 × (1 − d)^1,35`), **agrandi selon sa distance** pour garder sa place vu de la caméra de départ ; la photo
   posée dessus.
4. **La caméra avance** (de 1,8 à 1,02, léger balancement) : 120 images, rendues en quelques secondes, puis jouées au
   défilement comme le voyage NEBULA.
- **La règle** : un mouvement MODÉRÉ. Plus loin, les bords des objets s'étirent (l'image ne sait pas ce qu'il y a
  derrière un meuble). Pour un grand déplacement : plusieurs images clés reliées par une vidéo (Flow, image de début et
  de fin), ou des splats (Marble).
- **Pour NEBULA** : la photo du VRAI magasin du client (prise au téléphone) peut devenir l'entrée en relief de sa
  boutique, sans rien inventer ; ses vrais produits posés par-dessus.
- ⚠️ La clé Cloudflare Workers AI (`scripts/image_cf.py`) répond **401** le 08/12 : à renouveler (Mongazi).

## 16. Le coffre NEBULA, construit le 08/12 (`nebula-apercus/_socle/coffre/`)
Réponse à la leçon du lauréat Awwwards (§ 14) : une bibliothèque à nous, réglable par attributs, à poser sur chaque site
au lieu de réécrire. `coffre.js` (aucune dépendance, une seule boucle, un seul observateur, rien hors écran, mouvement
réduit respecté), `demo.html`, `tester.py` (**tout vert en 390 et 1440**, 9 contrôles par largeur).
| Attribut | Ce qu'il fait |
|---|---|
| `data-parallaxe="y:-18%; echelle:1.08; debut:0; fin:100"` | la couche bouge pendant que son parent traverse l'écran |
| `data-odometre="2026"` (+ `Coffre.odometre(el, n)`) | compteur à rouleaux quand il arrive à l'écran, `aria-label` pour les lecteurs d'écran |
| `data-bandeau="vitesse:60"` | bandeau qui défile et **change de sens avec le défilement** |
| `data-revele="mots|lignes"` | le texte se révèle en arrivant |
| `data-pixels="colonnes:12; lignes:7"` | la section se découvre en carrés |
| `data-curseur-texte="Voir"` | étiquette qui suit la souris et **ne se laisse jamais couper au bord** (souris seulement) |
| `data-indice` | classe `joue` une seule fois en arrivant (montrer qu'on peut toucher) |
+ le moteur de séquence d'images (`_socle/sequence.js`, V2) déjà là. À ajouter au fil des projets : transition entre
pages, galerie qu'on lance, curseur aimanté sur les boutons.

## 17. La production Claude + Higgsfield, étape par étape (Profit Studio, 27 min lues dans Chrome)
Exemple : « Noctaire », un parfum de luxe ; on fait défiler, des pétales de rose passent, le flacon se révèle (et
remonter rejoue à l'envers). Le déroulé à reprendre tel quel quand Higgsfield aura des crédits :
1. **Le plan créatif d'abord** (rien n'est généré) : le produit et sa description · **le moment signature** (l'animation
   principale : pour un parfum « des pétales au produit » ou « transformation liquide ») · la direction visuelle (sombre
   cinéma, minimal éditorial, futuriste…) · **les images du produit : générées, À PARTIR DE NOS VRAIES PHOTOS, ou les
   deux** (⛔ chez NEBULA : toujours « vraies photos du produit, décor généré autour ») · le but (montrer, vendre, prendre
   des contacts) et le bouton · **le niveau de production** : essentiel (une animation signature), équilibré, vitrine
   (plus de scènes = plus de crédits).
2. **Coût vérifié et APPROUVÉ avant chaque génération payante** (le prompt l'exige de Claude). Ordre : **l'image
   d'ancrage** (le produit, référence de cohérence) → **l'image d'ouverture** (qui colle à l'ancrage) → **le film**.
   Claude **relit chaque résultat** contre le plan (cadrage, cohérence du produit) et propose de refaire ou non.
   Coût mesuré pour le niveau « essentiel » : **~80 crédits** (ancrage + ouverture + film de 48 crédits, + 2 crédits
   d'un essai de recadrage raté qu'il a fallu jeter : « ne pas continuer à dépenser sur ce qui marche déjà »).
3. **Construire** (Opus, effort élevé) : la page, le film relié au défilement ; **Claude ouvre lui-même un navigateur,
   fait défiler, teste téléphone et ordinateur, corrige**. Les défauts de timing du film se corrigent dans le code, sans
   regénérer.
4. **Affiner** par tours (« plus premium, garder le flacon et l'animation principale »), sans tout refaire.
5. **Publier** (chez lui Hostinger par connecteur ; chez nous Cloudflare Pages) puis **vérifier le site en ligne**.

## 18. La boutique 3D réaliste, faite de bout en bout (08/12) → `BOUTIQUE-3D-METHODE.md`
Les neuf étapes (recevoir, détourer, modéliser [rond = « le tour »], finir, projeter l'étiquette, construire la pièce,
faire acheter, publier en modules [la page en ligne bloque fetch et data URI], contrôler), les outils (`monde/_outils/en_3d.py`, `monde/_outils/finir_produit.py`) et l'exemple « Le présentoir INA »
(https://claude.ai/artifact/DyocqWDSU1Ya4c1Euf3NEK). La règle d'or : **la forme par l'IA, la vérité par la photo**
(l'IA brouille tout texte d'étiquette ; on projette la vraie photo).

## 19. La grille de maîtrise, tenue honnêtement (08/12) : ce que je PRODUIS déjà, ce qui manque

| Domaine | Produit et vérifié | Manque (et ce qui le débloque) |
|---|---|---|
| Produits en 3D | rond : « le tour », forme exacte + étiquette déroulée ; autre : TRELLIS + photo projetée ; or, verre (coque de reflets), taille réelle, 0,31 Mo | photos en grande taille (le client) ; produits souples (tissu) |
| Pièce | **vrais marbres et laine photographiés** (ambientCG CC0) taillés en dalles ; meubles **reconstruits par TRELLIS** depuis des planches et finis ; **lumière cuite HYBRIDE** dans Blender sur ce PC (rebonds et LED cuits, spots en direct avec leurs ombres), comparée avec/sans (09/12) | beauté cuite COMPLÈTE (Cycles sur carte graphique gratuite, meubles compris) ; **vraie pièce filmée** en splat |
| Personnes | méthode LE MONDE (vraie personne filmée, détourée, accord écrit) ; **relief 2,5D** par carte de profondeur (Depth Anything V2 Small, Apache-2.0, 09/12) | **la personne et son accord** ; ses gestes filmés |
| Achat | prise en main, fiche, panier, WhatsApp, vérifiés EN LIGNE | paiement Mobile Money dans la page ; « Voir chez moi » (réalité augmentée) |
| Son | vraie musique au premier toucher, bruitages ; **voix de la conseillère** (ElevenLabs, 7 phrases au même volume, musique qui baisse quand elle parle, EN LIGNE 09/12) | une voix par produit ; licence commerciale ElevenLabs à confirmer |
| Défilement, récit | Le voyage NEBULA (séquence pré-rendue, 58 i/s) ; coffre de 7 composants ; **LA LIGNE DE TEMPS UNIQUE** (`coffre/ligne.js`, § 21) : un t pilote caméra, textes, lumière, son, voix ; 60 i/s téléphone et PC, test 12/12 | l'appliquer à un vrai voyage client ; un récit filmé (Flow/Higgsfield) quand il y aura des crédits |
| Publication | modules (la page en ligne bloque fetch), banc à la même règle, vérif en Chrome | — |
| Preuve de valeur | — | **un client qui paie** une boutique 3D (250 000 à 300 000 F) : c'est la seule preuve qui compte |

La différence entre un amateur et un pro, vue sur ce chantier : **le pro vérifie là où le client regardera** (en ligne,
au téléphone, sur 3G), **compare plusieurs essais côte à côte** avant de choisir (le verre : 3 essais), **sait ce que
l'IA rate** (le texte) et le contourne par le vrai (la photo), et **pèse chaque octet**.

## 20. Ce que font les meilleurs (lu en entier le 09/12) et ce que ça change chez nous

**1. Le réalisme d'une pièce = la lumière CUITE, pas la lumière en direct** (Maverickframe, « Baked lighting three.js »,
une cuisine Corona passée dans le navigateur). Toute la pièce est rendue une fois dans un vrai moteur (Corona), et chaque
surface reçoit UNE image « beauté complète » (couleur + lumière + ombres) sur un second jeu d'UV, affichée par un matériau
SANS calcul de lumière. Tailles : 4096 px les grandes surfaces, 2048 les meubles, 1024 les petits objets. 1,14 Go réduits à
41 Mo (WebP « companded » HDR + Meshopt + gzip). Pièges notés par eux : l'export GLB de 3ds Max perdait les UV2 (passer par
FBX → Blender → glTF) ; un objet qui bouge ne recalcule pas son ombre cuite ; une porte ou une lampe qu'on allume demande UNE
cuisson par état ; vérifier les coutures sur fond magenta ; **un contrôle technique vert n'a pas valu l'accord du client**.
→ **Chez nous** : la boutique INA garde ses produits et sa conseillère en direct, et la PIÈCE (murs, sol, meubles, arches)
doit passer en beauté cuite. Ce PC (8 Go, Intel HD) ne cuit pas : **cuire sur une carte graphique gratuite (Colab ou Kaggle,
Blender sans écran, Cycles)**, comme VIDÉO HD. C'est LA marche qui reste vers « comme Unreal ».

**2. Une seule ligne de temps pilote tout** (Immersive Garden, Audemars Piguet « The Extraordinary Lab », Awwwards, juin
2026 ; 3,5 mois, ~10 personnes ; three.js + Theater.js + GSAP + Blender). Défiler ou glisser fait avancer UNE ligne de
temps qui commande caméra, dialogues, interface, ambiance ET son. Theater.js laisse régler le rythme en direct dans
l'expérience au lieu de l'écrire en dur. Objectif tenu : **60 i/s sur iPhone 11 et 12**, le téléphone pensé dès le départ
(composition, textures, shaders, chargement). **Le son ne s'accélère jamais** quand on fait défiler vite (fondus, pauses,
continuité). Leur leçon : **le soin invisible** (synchronisation, transitions, stabilité, son continu) est ce que les gens
ressentent le plus. Leurs essais d'IA pour les silhouettes étaient trop inégaux : retour à la 3D et au compositing.
→ **Chez nous** : nos voyages au défilement (Dany Code, CarEasy, Luxury) doivent piloter le SON par la même ligne de temps
(jamais de son accéléré), et le rythme se règle À L'ŒIL dans la page (un panneau de réglage caché, `?regler`), pas en
relançant le code.

**3. Ce qui est déjà juste chez nous, confirmé par eux** : réflexions et matières par textures cuites plutôt que calculées,
la vraie personne en vidéo plutôt qu'un humain 3D, des effets coupés sur les appareils faibles (Active Theory, Halo 5), le
brouillard et les silhouettes pour alléger (Active Theory, Hogwarts).

## 21. La ligne de temps unique, construite et éprouvée (09/12) → `nebula-apercus/_socle/coffre/ligne.js`

Ce qui manquait après le § 20 (« une seule ligne de temps pilote tout ») est un composant du coffre, sans dépendance :
- **t suit le défilement par un ressort amorti CRITIQUE** (solution exacte, indépendante de la fréquence d'images) :
  un saut du haut en bas est lissé (t = 0,33 à 0,57 après 0,25 s selon l'écran), monte sans jamais reculer et ne
  dépasse jamais sa cible. Le doigt peut être brusque, l'image ne l'est jamais.
- **Le son a une PLAGE, pas une position** : dans sa plage il joue à vitesse 1 et monte en fondu compté en SECONDES ;
  hors plage il descend puis se met en pause. Vérifié : vitesse 1 à chaque image d'un saut brutal. Une **parole** se dit
  une fois à son repère et baisse l'ambiance.
- **Repères avec hystérésis** : un doigt qui hésite sur un seuil (± 0,15 %) ne fait rien clignoter (0 bascule mesurée).
- **`?regler`** : forcer t, déplacer une clé, copier le JSON. On règle le rythme à l'œil, pas en relançant le code.
- **Au téléphone, la caméra recule** (× 1,45 en portrait) : le produit reste au-dessus du texte. Vu sur la première
  capture, où « Apaise, répare, hydrate » passait sur l'étiquette.
- Pas de boucle propre : la page appelle `L.avancer(dt)` dans LA sienne (règle du coffre). Démonstration :
  `coffre/ligne-demo.html` (« le soin qui se dépose », Crème Ice HD, voix et musique de la boutique) ; test :
  `python _socle/coffre/tester_ligne.py`.
→ **Chez nous** : le prochain voyage au défilement (client ou démonstration NEBULA) part de ce composant, avec son
panneau `?regler` pour caler le rythme avec Mongazi devant l'écran.

## 22. Deux portfolios immersifs lus en entier (Codrops, 09/12) et ce qu'on en garde

**6G Studio** (Evan Fasquelle, déc. 2026) : un avatar en verre en chute libre, les projets en HÉLICE autour, un mode
« gravité zéro » qui inverse la page et ralentit la musique. **Construit en entier par Claude Code**, l'auteur n'étant
pas développeur : Vite + TypeScript, `three` et `gsap` seulement, Sanity, Cloudflare Pages (une page prérendue par
route), Figma MCP, Blender en ligne de commande pour le rig. Chiffres de méthode : **1 284 messages, 185 images,
630 déploiements, 63 règles en mémoire** (chaque correction devenait une règle), ~40 dispositions de galerie essayées
pour en garder une. Variantes comparées par touches, paramètres d'URL ou curseurs, puis le code d'essai SUPPRIMÉ.
Règles de transition écrites : apparitions décalées et ordonnées, **sortie plus rapide que l'entrée**, l'ancienne page
sort avant que la nouvelle entre, mêmes délais pour un même type d'élément partout. Détails d'orfèvre : reflet de
l'avatar à 0,04 (« on le remarque quand une carte passe »), loader mesuré image par image à 60 i/s, passe-bas de 420 à
1 900 Hz sur la musique (constante 2,2 s) pour un easter egg. Échec avoué : l'avatar en T-pose (rig difficile),
remplacé par une génération directe en pose de chute.

**« More Than a Portfolio »** (Joseph Santamaria, avr. 2026) : un LIEU qu'on traverse, chaque section cadrée comme un
plan de film. Three.js + GSAP (ScrollTrigger, **Observer** pour unifier souris, tactile et pavé), Blender (cuisson),
**KTX2/Basis** (textures décompressées par la carte : « la différence » entre une scène qui rampe et une fluide),
**instancing** (30 → 144 i/s selon lui), Draco, **culling** décidé par la caméra scriptée au lieu de LOD, effets
d'atmosphère rendus sur une cible plus petite. **Les aimants** : chaque section se pose sur son point de repos, avec un
mode « bloc » où quatre moments se verrouillent un à un ; « personne ne le remarque quand ça marche, tout le monde le
sent quand ça manque ». Le personnage a 4 états fondus avec leur courbe (jamais de saut). Ouvrir un projet ÉTOUFFE la
musique (passe-bas), la fermer la rend. Une transition PROPRE à chaque projet, pas un fondu par défaut. 3 mois + 3
semaines de finitions, 3 versions jamais publiées. Ce qui sépare : un effet qui a l'air généré d'un effet qui a l'air
fait main.

**Ce qui manque aux deux et qu'on garde comme avance** : ni « mouvement réduit », ni version sans 3D, ni chiffres
mesurés de façon reproductible (sauf le loader). Nous : `prefers-reduced-motion`, banc et tests chiffrés.

→ **Chez nous, fait le 09/12** : les **aimants** et la **musique étouffée** sont dans `coffre/ligne.js` (test 18/18).
→ **À faire au prochain portfolio** : une règle de transition écrite et tenue partout (sortie plus rapide que
l'entrée) ; une transition propre par projet ; KTX2 pour les grandes textures ; tout le code d'essai retiré avant
livraison ; chaque correction de Mongazi devient une règle écrite (on le fait déjà en mémoire).

## Sources
- Baked lighting dans three.js, cuisine Corona : https://maverickframe.com/blog/baked-lighting-three-js/
- Immersive Garden × GQ × Audemars Piguet (Awwwards) : https://www.awwwards.com/gq-audemars-piguet-the-extraordinary-lab.html
- Active Theory (Neve, Halo 5, Hogwarts) : https://medium.com/active-theory
- scroll-canvas (mesures canvas contre vidéo, sticky contre pin) : https://github.com/omisilli/scroll-canvas
- GSAP, séquence d'images : https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub/
- scroll-cinematic (Claude + Higgsfield) : https://github.com/zubair-trabzada/scroll-cinematic-claude
- Splats, Spark 2.0 : https://worldlabs.ai/blog/spark-2.0 · guide : https://www.utsubo.com/blog/gaussian-splatting-guide
- Grille Awwwards : https://awwwards.com/about-evaluation · https://www.hontran.dev/blog/awwwards-judging-criteria
- Senior contre junior : https://www.hontran.dev/blog/how-to-hire-a-creative-developer · https://prodreadyrecruitment.com/blog/article/how-to-find-an-experienced-webgl-developer
- Scrollytelling : https://pudding.cool/process/scrollytelling-sticky/ · https://pudding.cool/process/responsive-scrollytelling/ · https://developer.chrome.com/docs/modern-web-guidance/guides/ui-behaviors/scrollytelling
- Caméra sur une courbe Blender : https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/
- Image de début et de fin : https://fuser.studio/articles/first-last-frame-video-guide
- Lusion, budget : https://dappasol.com/guides/immersive-website-examples/ · https://tympanus.net/codrops/2026/04/13/lusion-where-digital-craft-meets-ambitious-experimentation/
- Caméra sur courbe (lu en entier) : https://tympanus.net/codrops/2026/07/07/building-a-scroll-driven-3d-gallery-using-a-blender-camera-path-with-three-js-and-gsap/
- Spark 2.0 et Marble (lu en entier) : https://worldlabs.ai/blog/spark-2.0
- Ilja van Eck, « Breaking down my Awwwards winning project » (transcription lue) : https://www.youtube.com/watch?v=Mc2QP_mJQ2Y
- DesignCourse, « How to Win Site of the Day » : https://www.youtube.com/watch?v=DOlIfC8cvj4
- Viktor Oddy, Antigravity + Google Flow : https://www.youtube.com/watch?v=lfziS2qL7tg
- Profit Studio, « Claude Code + Higgsfield AI = INSANE Cinematic Websites » (transcription lue) : https://www.youtube.com/watch?v=4doKHpXFcqs
- Son spatial : https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Web_audio_spatialization_basics
