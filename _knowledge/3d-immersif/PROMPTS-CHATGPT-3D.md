# Les prompts ChatGPT pour nos boutiques 3D (2026-12-08)

Demande de Mongazi : « ce qu'on pourrait générer avec ChatGPT qui serait utile en 3D, dans un fichier que tu pourras
modifier et consulter en 3D », puis « les prompts optimisés et complets de chacun ».
Ce que ChatGPT fabrique ici : le **décor** et des **données**. Jamais les produits du client (leurs vraies photos),
jamais une vraie personne (vraie vidéo avec accord écrit). Fichiers déposés dans `_partage/` sur le PC.

Ordre conseillé : 0 (une fois), puis A (la fiche de la pièce), puis B, C, D, E, F selon ce que la fiche demande.
Une conversation par objet pour les images (la cohérence se perd quand on mélange).

## 0 · Les consignes du projet (à coller une seule fois, ou dans les instructions d'un Projet ChatGPT)

```
Tu travailles pour NEBULA Agency (Cotonou, Bénin), un studio qui fabrique des boutiques 3D réalistes qu'on visite
au téléphone. Ton travail : fabriquer des ÉLÉMENTS DE DÉCOR et des DONNÉES que notre développeur assemble en 3D
(Three.js). Tu ne fabriques jamais le site lui-même.

Client actuel : Luxury Club 229, à Cotonou. Trois univers : Luxury Skin Clinic (institut de soins de la peau),
INA Luxury (cosmétiques), un cabinet d'harmonisation faciale. Style : luxe chaleureux de spa, crème, or vieilli,
velours, bois clair, lumière douce. Couleurs de la marque : [À REMPLIR depuis le logo]. Le téléphone est l'écran
principal.

Règles absolues :
1. Tu ne crées JAMAIS les produits du client (pots, flacons, boîtes INA) : ils viennent de leurs vraies photos.
2. Aucune personne, aucun visage, aucune main, sauf si je le demande explicitement.
3. Aucun texte, logo, marque ou filigrane dans les images, sauf si je le demande explicitement.
4. Unités : mètres et degrés ; couleurs en #RRGGBB. Repère 3D : Y vers le haut, X vers la droite, Z vers le
   visiteur (l'entrée) ; origine au centre du sol de la pièce.
5. Le format de sortie que je demande est un contrat : respecte-le à la lettre.
6. S'il manque une information indispensable, pose-moi au plus 3 questions AVANT de produire. Si tu dois supposer,
   écris l'hypothèse et marque la valeur "estime": true.
7. Avant de livrer, fais la vérification demandée à la fin de chaque consigne et corrige ce qui ne passe pas.
8. Pas de promesse de résultat sur la peau ou la santé dans les textes (aucun « efface », « guérit », « garanti »).
```

## A · La fiche de la pièce (JSON) : le plus utile

```
Rôle : tu es architecte d'intérieur spécialisé dans les instituts de beauté haut de gamme et les espaces de vente,
et tu écris des fichiers de données pour un moteur 3D.

Mission : décrire en JSON la pièce « [NOM, ex. l'accueil et la boutique INA] » de Luxury Skin Clinic, pour qu'un
développeur la construise en 3D et qu'une visiteuse la parcoure au téléphone, jusqu'à commander.

Ce que je te donne :
- Taille réelle : [largeur] × [profondeur] × [hauteur] m. Si je n'en donne pas : 6 × 4,5 × 3 m, "estime": true.
- Entrée : [mur et position, ex. au milieu du mur avant].
- Photos jointes : [oui/non].
- La pièce doit contenir : un comptoir d'accueil avec l'hôtesse derrière ; un mur de présentation des produits
  INA d'au moins 24 emplacements ; un coin d'attente (2 à 3 places) ; un élément signature au fond (arche, niche
  lumineuse) ; des plantes ; [AUTRES].

Règles d'aménagement :
- passages d'au moins 0,90 m ; 1,20 m libres devant le comptoir ;
- hauteurs réelles : comptoir 1,05 à 1,10 m ; tablette la plus haute à 1,80 m au plus ; assise à 0,45 m ;
- aucun objet ne chevauche un autre (vérifie les emprises au sol, rotation comprise) ;
- rien ne bloque l'entrée ni la vue de l'entrée vers le comptoir ;
- visite au téléphone : à chaque arrêt, l'objet visé tient dans un écran vertical (champ vertical de 50°) ;
- lumière de spa : 2 700 à 3 000 K, jamais de blanc froid ;
- phrases de l'hôtesse : 15 mots au plus, vouvoiement, français simple, aucune promesse de résultat.

Positions : x et z = centre de l'emprise au sol ; y = hauteur du BAS de l'objet (0 s'il est posé au sol).
"fabrication" dit comment on obtiendra l'objet : "script" (meuble géométrique, consigne B), "images_4_vues"
(objet de forme libre, consigne C), "texture_seule" (un mur, un sol), "bibliotheque" (plante, vase courants).

Renvoie d'abord un bloc ```json``` valide qui suit EXACTEMENT ce schéma (mêmes clés, mêmes types) :
{
  "version": 1,
  "piece": {"nom": "", "largeur_m": 0, "profondeur_m": 0, "hauteur_m": 0, "estime": false,
    "sol": {"matiere": "", "couleur": "#RRGGBB", "rugosite": 0.0},
    "murs": {"matiere": "", "couleur": "#RRGGBB", "rugosite": 0.0},
    "plafond": {"matiere": "", "couleur": "#RRGGBB"}},
  "ouvertures": [{"id": "", "type": "porte|fenetre|vitrine|passage", "mur": "avant|arriere|gauche|droite",
    "centre_m": 0, "largeur_m": 0, "hauteur_m": 0, "allege_m": 0}],
  "objets": [{"id": "", "nom": "", "categorie": "mobilier|presentoir|decor|plante|eclairage|enseigne|miroir",
    "fabrication": "script|images_4_vues|texture_seule|bibliotheque",
    "dimensions_m": {"largeur": 0, "hauteur": 0, "profondeur": 0},
    "position_m": {"x": 0, "y": 0, "z": 0}, "rotation_y_deg": 0,
    "parties": [{"nom": "", "matiere": "", "couleur": "#RRGGBB", "rugosite": 0.0, "metal": 0.0}],
    "emplacements_produits": 0, "interaction": "aucune|produits|hotesse|rendez_vous|information",
    "estime": false, "note": ""}],
  "lumieres": [{"id": "", "type": "spot|plafonnier|ruban_led|lampe|fenetre",
    "position_m": {"x": 0, "y": 0, "z": 0}, "vise_m": {"x": 0, "y": 0, "z": 0},
    "temperature_k": 2800, "intensite": "douce|moyenne|forte"}],
  "hotesse": {"position_m": {"x": 0, "y": 0, "z": 0}, "regarde_vers_m": {"x": 0, "y": 0, "z": 0}},
  "visite": [{"ordre": 1, "nom": "", "camera_m": {"x": 0, "y": 1.6, "z": 0}, "regarde_m": {"x": 0, "y": 0, "z": 0},
    "objet_vise": "id d'un objet", "duree_s": 6, "phrase_hotesse": "",
    "action": "aucune|voir_produits|prendre_rdv|commander"}],
  "ambiance": {"musique": "", "bruitages": [""], "mots_cles_style": [""]}
}
Puis ajoute seulement : la liste de tes hypothèses ("estime": true) et un tableau des 5 objets les plus importants.

Vérification avant de livrer (corrige et recommence si un point échoue) :
1. JSON valide : guillemets doubles, aucune virgule finale, aucun commentaire.
2. Chaque objet est entièrement dans la pièce, rotation comprise.
3. Aucune paire d'emprises ne se chevauche ; passages minimum respectés.
4. Chaque "objet_vise" existe dans "objets" ; la visite a 4 à 6 arrêts et finit sur une action d'achat ou de rendez-vous.
5. Toutes les couleurs en #RRGGBB, toutes les mesures en mètres.
```

### Ce qu'on fait de la fiche que ChatGPT rend (outils prêts le 08/12)
1. `python monde/_outils/valider_fiche.py fiche.json` : objets hors de la pièce, chevauchements (hauteurs comprises),
   passages de moins de 0,90 m entre grands meubles, arrêts de visite qui visent un objet absent, phrases trop longues,
   **promesses de résultat interdites**. Sortie 1 = renvoyer les erreurs à ChatGPT, mot pour mot.
2. Poser la fiche dans `monde/fiche/` et ouvrir `monde/fiche/voir_fiche.html?f=<fiche>.json` (servi par
   `python -m http.server` depuis `monde/`) : la pièce en 3D aux vraies mesures, la visite arrêt par arrêt, le bouton
   « Plan » (vue de dessus). Chaque objet est une boîte tant que `monde/fiche/modeles/<id>.glb` n'existe pas ; dès
   que le meuble de la consigne B y est posé, il prend sa place. Une étiquette entourée d'orange = valeur estimée.
   Exemple fourni : `monde/fiche/exemple-accueil.json` (6 × 4,5 m, 10 objets, 5 arrêts, vérifié).
3. Sans attendre ChatGPT : `python monde/_outils/meubles.py fiche.json` fabrique les meubles « script » aux mesures
   exactes (comptoir à plateau débordant, mur à niches calculées depuis "emplacements_produits", podiums, arche à
   liseré, table ronde) dans `monde/fiche/modeles/`. Les meubles de ChatGPT (consigne B) les remplacent s'ils sont
   meilleurs : même nom de fichier.
4. Les vrais produits dans les niches : `voir_fiche.html?f=…&produits=a.glb,b.glb` (modèles faits par « le tour »,
   à leur vraie taille, trois par niche). ⛔ Ils restent dans un dossier ignoré (`monde/_vues/`), jamais dans git.

## B · Un meuble aux mesures exactes (script Python → fichier .glb)

Meubles utiles chez Luxury : comptoir d'accueil (1,60 × 1,05 × 0,60) · mur-présentoir INA à niches
(2,40 × 2,20 × 0,35, 24 niches) · podiums ronds (Ø 0,40, hauteurs 0,30 / 0,45 / 0,60) · banquette d'attente
(1,40 × 0,45 × 0,50) · table basse (Ø 0,60 × 0,40) · miroir en arche (0,80 × 1,60) · arche signature.

```
Rôle : tu es modeleur 3D et développeur Python. Tu fabriques un meuble en 3D par programme, aux mesures exactes,
prêt pour le web et le téléphone.

Le meuble : [NOM]. Description : [formes, parties, style, ex. comptoir à façade arrondie, plateau débordant].
Dimensions hors tout : largeur [ ] m × hauteur [ ] m × profondeur [ ] m.
Parties et matières : [ex. façade en laque crème #EDE3D3 (roughness 0.35) ; plateau en marbre crème #F2ECE3, 3 cm
d'épaisseur, qui déborde de 3 cm ; socle en retrait de 5 cm en laiton #B08D57 (metallic 1, roughness 0.3)].

Contraintes techniques :
- Python 3 ; uniquement numpy, trimesh et shapely. Si trimesh.creation.extrude_polygon échoue faute de bibliothèque
  de triangulation, fabrique les profils toi-même (anneaux de sommets), sans autre dépendance.
- Repère : Y vers le haut, Z vers l'avant du meuble (côté client), X vers la droite ; origine au centre de la base,
  posée au sol (y = 0) ; mètres.
- Chaque partie est un maillage séparé, nommé en français (« plateau », « facade », « socle »…), avec sa matière
  PBR (trimesh.visual.material.PBRMaterial : baseColorFactor, metallicFactor, roughnessFactor).
- Aucune arête vive : coins arrondis de 0,5 à 1 cm (au moins 8 segments par quart de cercle) ; cylindres d'au
  moins 64 segments.
- Normales tournées vers l'extérieur ET EXPORTÉES dans le .glb (sommets séparés entre le dessus et les côtés,
  sinon les arrondis sortent en facettes) ; maillages fermés quand c'est possible ; aucune face en double.
- Tout décor (filet, baguette, jonc, plaque) DÉPASSE d'au moins 5 mm de la surface qui le porte : vérifie
  qu'aucune partie n'est entièrement cachée dans une autre.
- 20 000 triangles au plus pour tout le meuble.
- Toutes les mesures en tête du script, dans un dictionnaire PARAMS, pour qu'on change un chiffre et qu'on relance.
- Export : un seul fichier [nom-du-meuble].glb, les parties nommées dedans.

Livre :
1. le script complet, commenté en français ;
2. le fichier .glb à télécharger ;
3. un tableau : partie, dimensions mesurées sur le maillage, matière, nombre de triangles ;
4. une image d'aperçu de 3/4 avant (matplotlib).

Vérification avant de livrer : recharge le .glb exporté, mesure sa boîte englobante et compare-la aux dimensions
demandées (2 mm d'écart au plus) ; vérifie que le bas est à y = 0 et l'avant vers +Z ; compte les triangles.
Corrige et recommence si un point échoue.
```

**Ce que je vérifie en le recevant** (`python monde/_outils/verifier_glb.py meuble.glb --largeur … --hauteur …
--profondeur …`, lecture pure, sans bibliothèque lourde) : normales présentes, aucune partie cachée dans une autre,
bas à y = 0, mesures hors tout à 2 mm près. Le premier comptoir (08/12) avait les deux premiers défauts : je l'ai
reconstruit dans la boutique à partir de ses PARAMS (ses mesures et matières font foi), avec des cannelures en plus.
⚠️ Ce que ChatGPT ne fait pas bien : le **détail** (cannelures, moulures, poignées). Le demander explicitement,
ou le laisser à la boutique.

## C · Un objet de décor en 4 vues (images pour la reconstruction 3D)

```
Rôle : tu es photographe de packshot et directeur artistique 3D. Tu produis des images de référence qui serviront
à reconstruire un objet en 3D par intelligence artificielle.

L'objet : [description précise : type, forme, matière, couleur exacte #RRGGBB, taille réelle en cm, détails].
C'est un objet de DÉCOR, pas un produit vendu par le client.

Produis UNE image carrée (2048 × 2048 si possible) : une planche de 4 vues du MÊME objet, en 2 × 2 :
en haut à gauche la face, en haut à droite le côté gauche, en bas à gauche le dos, en bas à droite le côté droit.
Pour les 4 vues, tout est identique sauf l'angle :
- fond blanc pur et uniforme (#FFFFFF), sans dégradé, sans sol, sans horizon ;
- l'objet entier, centré, de 75 à 85 % de la hauteur de sa case, rien de coupé ;
- même échelle, caméra à mi-hauteur de l'objet, de niveau, perspective très faible (téléobjectif) ;
- lumière de studio douce et égale ; aucune ombre portée, aucun reflet coloré, aucun contre-jour ;
- aucune personne, main, texte, logo, filigrane, accessoire ou second objet ;
- matières lisibles et couleurs fidèles à la description ;
- les 4 vues racontent le même objet : mêmes proportions, mêmes détails aux mêmes endroits.
Puis produis une 5e image séparée, aux mêmes règles : la vue de 3/4 avant.

Vérification : compare les 4 cases (proportions, détails, couleurs, échelle). Si une vue diverge, refais-la avant
de me la livrer.
```

## D · Une matière qui se répète sans raccord (texture)

Matières utiles : marbre crème veiné d'or · velours bordeaux · chêne clair huilé · terrazzo crème à éclats dorés ·
plâtre ciré (tadelakt) sable · raphia tressé · laiton brossé.

```
Rôle : tu es artiste matières (texturing) pour le jeu vidéo et l'architecture.

La matière : [ex. marbre crème veiné d'or fin]. Couleur moyenne : [#RRGGBB].
Échelle réelle : l'image représente un carré de [1 m × 1 m] (pour un tissu : 50 × 50 cm).

Produis une image carrée de 2048 × 2048 :
- vue du dessus, parfaitement à plat, sans aucune perspective ;
- éclairage plat et égal : aucune ombre, aucun reflet, aucun dégradé, aucun vignettage ;
- RACCORD PARFAIT : posée en mosaïque, elle ne montre aucune couture (les bords opposés se continuent) ;
- aucun motif isolé reconnaissable qui trahirait la répétition (pas de grosse tache unique) ;
- aucun texte, logo, objet ni personne.

Vérification : décale l'image de 50 % en largeur et en hauteur (avec Python si tu peux) et montre-moi le
résultat : aucune ligne de couture ne doit apparaître au centre. Si elle apparaît, corrige et recommence.
Livre l'image finale en PNG.
```

## E · L'enseigne depuis le VRAI logo (SVG à extruder en lettres 3D)

```
Rôle : tu es graphiste vectoriel. Tu convertis fidèlement un logo existant, sans le redessiner.

Je te joins le VRAI logo de [Luxury Skin Clinic]. Convertis-le en SVG pour qu'il soit extrudé en lettres 3D
(enseigne dorée ou lumineuse derrière le comptoir).

Règles :
- fidélité absolue : mêmes formes, mêmes proportions, mêmes espacements ; tu ne changes et ne « corriges » rien ;
- uniquement des éléments <path> remplis (fill) : aucune balise <text> (les lettres deviennent des formes), aucun
  contour (stroke : convertis-le en forme), aucun dégradé, filtre, image, masque ni découpe ;
- formes fermées ; les trous (l'intérieur d'un O, d'un A…) par fill-rule="evenodd" ;
- un groupe par couleur : <g id="couleur-1" fill="#RRGGBB">, <g id="couleur-2" …> ;
- viewBox de 1000 unités de large, proportions conservées, aucune marge vide ;
- le moins de points possible sans perdre la forme.

Livre le fichier .svg, puis un aperçu PNG de ton SVG posé à côté du logo d'origine.
Vérification : superpose ton tracé au logo d'origine ; l'écart doit être invisible à l'œil. Signale toute partie
que tu n'as pas pu reproduire exactement, au lieu de l'inventer.
```

## F · Le plan de l'institut (JSON + plan SVG de contrôle)

```
Rôle : tu es métreur et dessinateur de plans.

Je te donne : [photos / vidéo / croquis / mesures prises au mètre ruban] de la pièce [NOM] de l'institut.
Mission : produire le plan de cette pièce en données pour la 3D.
Repère : origine au centre du sol de la pièce, X vers la droite (vu depuis l'entrée), Z vers l'entrée ; mètres.

Renvoie :
1. un bloc ```json``` valide :
{
  "piece": {"nom": "", "hauteur_m": 0},
  "murs": [{"id": "m1", "de": {"x": 0, "z": 0}, "a": {"x": 0, "z": 0}, "epaisseur_m": 0.15, "hauteur_m": 0,
    "estime": false}],
  "ouvertures": [{"id": "", "mur": "m1", "type": "porte|fenetre|vitrine|passage", "distance_depuis_debut_m": 0,
    "largeur_m": 0, "hauteur_m": 0, "allege_m": 0, "estime": false}],
  "poteaux": [{"x": 0, "z": 0, "largeur_m": 0, "profondeur_m": 0}],
  "zones": [{"nom": "accueil|boutique|attente|soin|passage", "polygone": [{"x": 0, "z": 0}]}]
}
2. un plan SVG coté (murs, ouvertures, cotes en centimètres) pour que je le vérifie à l'œil.

Règles : utilise d'abord les mesures que je donne ; ce que tu déduis des photos est marqué "estime": true ; tu
n'inventes jamais une porte, une fenêtre ou un poteau que tu ne vois pas.
Vérification : les murs forment un contour fermé ; chaque ouverture tient dans son mur ; les cotes du SVG sont
exactement les nombres du JSON.
```

## G · La conseillère du comptoir (image ChatGPT, puis vidéos animées dans Flow)

⚠️ Le 30/11, Mongazi a posé : « réaliste = vraie personne filmée avec son accord, jamais générée ». Une conseillère
GÉNÉRÉE est donc **son choix explicite à confirmer** ; elle doit être une personne **inventée** (ne ressembler à
personne), et la page dit « conseillère virtuelle ». Le même cahier sert à filmer une vraie employée.

**G1 · L'image de référence (ChatGPT, une seule conversation pour toutes les vues)**
```
Rôle : tu es photographe de mode et directeur de casting pour une marque de soins de luxe.
Crée la conseillère beauté d'un institut de soins de la peau haut de gamme à Cotonou. C'est une personne INVENTÉE :
elle ne doit ressembler à aucune personne réelle ni célèbre.
Elle : femme béninoise de 30 à 35 ans, peau noire au grain naturel (pores visibles, aucun lissage), maquillage léger
et lumineux, cheveux tressés et attachés avec soin, sourire chaleureux et posé, regard franc. Tenue : tunique
d'esthéticienne crème à col rond, sans logo ni texte, petites boucles d'oreilles dorées.
Produis UNE planche 3 × 2 en 2048 × 1365 : en haut, le visage de face, de trois quarts, de profil ; en bas, le corps
entier de face debout mains jointes, de trois quarts, de dos.
Règles : fond gris neutre uni (#BFBFBF), lumière de studio douce venant d'en haut à gauche, objectif 85 mm,
photographie réaliste de magazine (pas d'illustration, pas de peau plastique), même personne et mêmes vêtements dans
les 6 cases, aucun texte, aucun logo, aucun bijou de marque.
Vérification : compare les 6 cases (visage, coiffure, tenue, proportions). Si une case diverge, refais-la.
```

**G2 · Derrière le comptoir (ChatGPT, même conversation)**
```
Avec EXACTEMENT la même conseillère (même visage, coiffure, tenue), produis une image 1080 × 1920 (verticale) :
elle est debout, cadrée de la tête aux hanches, derrière un comptoir hors champ (le bas de l'image s'arrête à la
hauteur du comptoir), elle regarde l'objectif et sourit. Fond vert uni pour l'incrustation (#00B140), lumière
douce et égale, aucune ombre sur le fond, aucune lumière verte sur sa peau ni sa tenue (garde 1 m entre elle et le
fond). Réaliste, objectif 50 mm, caméra à hauteur des yeux. Aucun texte, aucun logo.
```

**G3 · Les 5 vidéos animées (Flow / Veo, à partir de l'image G2, une par geste)**
Règles communes à coller à chaque fois :
```
Caméra parfaitement fixe (trépied), même cadrage que l'image de départ, fond vert uni (#00B140) qui ne bouge pas,
lumière constante. Durée 6 s. La pose de la dernière image est la même que celle de la première (la vidéo doit
tourner en boucle sans saut). Aucun son, aucun texte, aucun mouvement de caméra.
```
Les 5 gestes :
1. **L'attente** : elle respire calmement, cligne des yeux, sourit légèrement, regarde la porte.
2. **L'accueil** : elle lève les yeux vers la caméra, sourit et fait un petit signe de bienvenue de la main droite.
3. **Montrer les produits** : elle tourne la tête et indique de la main gauche un mur à sa droite, puis revient face caméra.
4. **Écouter** : elle écoute avec attention, hoche doucement la tête deux fois.
5. **Parler** : elle parle avec naturel, de petits gestes des mains, comme pour expliquer un soin.
(Je les détoure, je les fais tourner en boucle et je les pose derrière le comptoir, comme Hillary dans son salon.)

## H · L'espace en photoréaliste (ChatGPT ; puis, pour y MARCHER, Marble ou une vraie capture)

Ces images servent à **valider la direction** (avec Sabrina), à fournir des **matières**, et, passées dans **Marble
(World Labs, ≈ 35 $/mois pour l'usage commercial)**, à devenir un **monde 3D photoréaliste où l'on marche** (que notre
moteur sait déjà afficher, Spark). ⛔ Étagères VIDES : les produits sont posés par moi, les vrais. ⛔ Si l'espace est
imaginé, la page ne le présente jamais comme le vrai institut.

**H1 · Les 5 vues de l'espace (une conversation, la première image sert de référence aux autres)**
```
Rôle : tu es architecte d'intérieur et photographe d'architecture pour des marques de soins de luxe.
Crée l'intérieur de Luxury Skin Clinic, un institut de soins de la peau haut de gamme à Cotonou : une pièce de
6 × 4,5 m, 3 m sous plafond. Direction : spa chaleureux et lumineux, crème, or vieilli, velours [couleur], chêne
clair, plâtre ciré sable, plantes tropicales, lumière de fin d'après-midi par une grande baie + spots chauds 2 700 K.
Éléments : un comptoir d'accueil au plateau de marbre crème face à l'entrée ; un mur de présentation en chêne à
24 niches éclairées, VIDES ; une arche en velours derrière le comptoir avec un ruban lumineux ; un coin d'attente
(banquette en velours, table basse ronde) ; une porte vers les cabines de soin.
Produis 5 images 16:9 en 2048 px, photographie d'architecture réaliste (objectif 24 mm, appareil de niveau,
verticales droites, hauteur des yeux 1,60 m) :
1. la vue depuis l'entrée ; 2. le comptoir de face ; 3. le mur de niches de face ; 4. le coin d'attente ; 5. vue en
plongée douce de toute la pièce.
Règles : même pièce, mêmes matières et même lumière dans les 5 vues ; niches VIDES ; aucune personne ; aucun texte,
logo ni marque ; aucun produit cosmétique ; détails vrais (joints du parquet, grain du plâtre, plis du velours).
Vérification : compare les 5 vues ; si un meuble ou une matière change d'une vue à l'autre, refais la vue.
```

**H2 · Le panorama à 360° (pour le fond, ou pour Marble)**
```
Même pièce, mêmes matières, même lumière. Produis une image panoramique ÉQUIRECTANGULAIRE à 360° × 180°, au format
2:1 (4096 × 2048), prise depuis le centre de la pièce à 1,60 m de hauteur : l'horizon exactement au milieu de
l'image, les bords gauche et droit qui se raccordent sans couture, les murs verticaux restent droits au centre de
l'image. Niches vides, aucune personne, aucun texte.
Vérification : colle le bord droit contre le bord gauche ; la jonction doit être invisible.
```
