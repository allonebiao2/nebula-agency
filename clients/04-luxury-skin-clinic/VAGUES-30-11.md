# LUXURY CLUB 229 · les vagues du 30/11 (Mongazi, dans cet ordre)

## 0. La musique de l'entrée : « la 417 Hz du tout début »
- Mongazi : « la 417HZ Frequency, la musique que tu avais mise au tout départ, mets-la juste dans le menu, à l'entrée,
  là où il y a les 3 univers ». C'est `luxury-ambiance.mp3` (commit `a72f21e`, retirée le 26/11 par `e03a276`) :
  mesurée le 30/11, fondamentale 69,5 Hz et ses harmoniques, la 6e à 417 Hz. Elle va sur l'ENTRÉE (`index.html`)
  seulement ; la clinique, INA et le cabinet gardent leur morceau de détente.
- ⚡ **REMPLACÉE le 30/11 à 14 h** : Mongazi a téléchargé lui-même quatre morceaux Pixabay, « 1 pour le menu et les
  trois autres pour chaque univers ». L'entrée joue désormais « Chill Music » (blesksound). Détail : `REFONTE-26-11.md`,
  vague 11.

## A. VAGUE A · « le menu » = l'entrée (les 3 univers) ENTIÈREMENT EN 3D
Ses mots : « que le menu soit en totalité 3D, de la profondeur au maximum, qu'on sente que le menu est dans un institut
de beauté, des réactions et de l'envergure, qui varie en fonction de l'heure, les couleurs vont changer, adaptatif,
immersif, donner envie d'explorer les 3 univers. Pousse ce travail au maximum. »
- Le hall d'un institut (une rotonde haute), trois portails vers la clinique, la boutique INA et le cabinet
  d'harmonisation ; le défilement mène de la porte au choix d'un univers.
- La lumière suit l'heure du visiteur : aube, jour, heure dorée, nuit (couleurs, ciel de la verrière, lampes).
- Des réactions au toucher (le portail s'éclaire, s'ouvre, la musique et un son répondent).
- Socle commun `assets/js/salon3d/` (three r180 local, moteur, matières), un `monde-entree.js` + `boot-entree.js`.
- Le site normal reste dessous (lisible sans JavaScript).
- ✅ **FAITE le 30/11** (`assets/js/salon3d/monde-entree.js` + `boot-entree.js`, posés par `_outils/_entree_poser.py
  --version <v>` ; habillage `.s3d.ent` dans `salon3d.css`). Six étapes : le seuil, la verrière, INA, la clinique, le
  cabinet, nos résultats. Rotonde de marbre noir veiné d'or, coupole à corniche lumineuse, verrière dont le ciel suit
  l'heure (`PHASES` : aube 5 h 30, jour 9 h, doré 16 h 30, nuit 19 h 30, glissement sur 1 h 30), bassin et anneau de
  laiton (le toucher montre la maison à une autre heure ; l'eau fait des ronds), trois arches profondes avec imposte,
  enseigne gravée et une « vision » dessinée en code au fond (la galerie d'or d'INA, les lattes et le LS de la clinique,
  le profil au fil d'or du cabinet), appliques allumées le soir, plantes. Les fiches passent en clair le matin et le
  jour, en sombre le soir (`data-lumiere`). « Entrer » : fondu dans la couleur de l'univers. Sons : les vrais
  enregistrements de la maison (`LCSons`), aucune synthèse. Textes des univers LUS dans les cartes `.brand` du hub.
  QC entrée 16 + 17. Planches regardées aux 4 heures, en 1440 et en 390.
- ⚠️ **INCIDENT 30/11** : `_dist.py` n'excluait pas `_sources/` ; l'aperçu `a35a7187` a servi les 62 photos de patientes
  quelques minutes (production jamais touchée). Corrigé (`_sources` exclu, aperçu republié, 404 vérifié). Le
  déploiement `a35a7187` sert encore ces photos à son adresse unique : **Mongazi a refusé que Claude le supprime** ;
  il peut le faire lui-même (Cloudflare Pages, luxury-club-229, Deployments).

## B. VAGUE B · les témoignages : « super immersif, qu'on s'y retrouve, plus envie de faire confiance à Sabrina »
Sa consigne à elle : « tu fais catégorie par catégorie pour les témoignages » (Cheveux · Visage · Visage/corps).
Les 62 images reçues (4 lots) sont dans `_sources/temoignages-3011/` (HORS git, ce sont des patientes) : **32 flyers
différents**, planche `_planche.jpg`, doublons `_doublons.json`, `_inventaire.py` refait les deux.
Classement (numéros de la planche) :
- **Visage · acné** : 02, 06, 07, 12, 17 (Acné Programme), 18 (ancien, porte des PRIX 36 000 / 33 500 : ne montrer
  que les photos, jamais la bande des prix), 21 (jour 1 / 22 jours), 25.
- **Visage · taches, mélasma** : 03 et 13 (Pigment Protocol), 08 (Duo hyperpigmentation, jour 0 / semaine 6),
  09 (Pigment Contrôle), 23 (Pigment Control, jour 30), 27 (Pigment Control, jours 0 / 30 / 60), 30 (lèvres),
  32 (mélasma).
- **Visage · cernes** : 04 (zone infraorbitaire, 1 seule séance).
- **Visage · texture et barrière** : 11 (Peau plus saine, 5 mois), 15 (Réparation de la barrière cutanée).
- **Corps** : 31 (Pityriasis versicolor, jour 0 / jour 100) ; **enfants (gamme AYÓ)** : 05, 16, 24, 26.
- **Cheveux** : 01, 10, 19, 28 (Sérum ANAGEN), 14 et 20 (AYÓ Edge Drop, 1 mois / 2 mois et demi), 22 et 29
  (alopécie de traction, Sérum ANAGEN complex peptide).
L'expérience : « ce qui me ressemble » (on choisit son souci) → ses cas, chacun avec un comparateur avant / après à
faire glisser, la durée, le nom du protocole, et « j'ai le même souci » → WhatsApp pré-rempli.
⏳ À confirmer : AYÓ est-elle sa marque ? Les visages non floutés (04, 09, 17, 23, 11) : à elle de garantir l'accord.

- ✅ **FAITE le 30/11**. `_outils/_resultats.py` : 32 paires (avant, après, vignette, et sa fiche entière sauf la
  fiche ancienne aux prix imprimés) en WebP dans `assets/images/resultats/`, découpées d'après des cadres **relevés à
  la main** (`BOITES`, sur `_vues/grille-*.jpg` : le repérage automatique prenait les titres pour des photos) ; planche
  de contrôle `--planche` → `_vues/resultats-decoupes.jpg` (À REGARDER). `_outils/_resultats_poser.py --version <v>`
  pose la section dans #temoignages (gardée : le hall et le bouton y mènent). `assets/js/resultats.js` +
  `resultats.css` : Visage 19 · Corps 5 · Cheveux 8, puis le souci (acné, taches, cernes, peau fragilisée, corps,
  enfants, chute, edges), un grand comparateur au fil d'or (souris, doigt, clavier), la durée en sceau, ses mots, « J'ai
  le même souci » (WhatsApp pré-rempli avec le résultat vu), « Voir sa fiche complète », la bande des autres patientes,
  et une phrase honnête (« ces photos ne sont pas une promesse »). Une seule animation non demandée : le premier passage
  du fil. QC entrée 23 + 24 (7 contrôles neufs : paires, images, aucun prix, aucun original). Aperçu `fdd2c40d`.
- ⛔ **Les 127 images de `assets/images/resultats/` ne sont PAS dans git** (dépôt public : une photo de patiente se retire
  d'un site en un déploiement, pas de l'historique). Elles se refont sur le PC de Cotonou : `python _outils/_resultats.py`
  (les originaux sont dans `_sources/`). ⚠️ Un déploiement depuis une autre machine les ferait DISPARAÎTRE du site.
- 🐞 Trouvés en route : `requestIdleCallback(f, 600)` arrêtait le démarrage (le 2e argument est un objet) ; le bouton
  flottant « Nos résultats » ne se masquait JAMAIS (son animation d'entrée `both` écrasait `.hidden`) ; un `` écrit
  depuis un heredoc était devenu un vrai caractère de contrôle dans le QC.
- ⏳ À confirmer par Sabrina : AYÓ est-elle sa marque ? Les visages non floutés (fiches 4b35a9c6, 1f07120c, 629e3824,
  22dbf88d, 07940580) : elle garantit l'accord des patientes.

## C. VAGUE C · « au comptoir, mets des gens qui peuvent interagir » (Mongazi, 30/11)
- Le comptoir d'accueil en demi-lune de la visite 3D de la clinique (station « Accueil », `monde-clinique.js`).
- Des personnages qui saluent, réagissent au toucher, proposent le rendez-vous. ⛔ Aucun visage GÉNÉRÉ : des
  personnages dessinés (comme l'hôtesse dessinée du site), jamais une fausse photo.

- 🔁 **Essayée puis RETIRÉE le 30/11** : deux silhouettes dessinées en 3D (façon porcelaine, sans visage) qui
  saluaient et répondaient au toucher. Mongazi : « enlève-les, je pensais qu'ils pouvaient être réalistes ». Des
  personnes RÉALISTES voudraient des visages et des corps générés : ⛔ interdit sur ce site (aucune image générée de
  visage ou de peau), et à côté de vrais avant / après, de fausses personnes minent la confiance. La seule voie
  réaliste : de VRAIES photos ou une vraie vidéo de l'équipe, avec leur accord écrit.
- ✅ Gardé de la vague : à l'accueil, « Voir les créneaux » et **« Demander conseil »** (WhatsApp pré-rempli pour Mme
  Sabrina, `boot-clinique.js`, numéro de la maison). Le moteur accepte désormais `pM` (la place d'un point au téléphone).
- ⚠️ Appris : `node --check` a laissé passer un VRAI saut de ligne dans une chaîne d'un module ; vérifier un module
  comme le navigateur le lit : `new vm.SourceTextModule(src)` (`node --experimental-vm-modules`).

## B bis. Son vocal (16 h 56) : « visage, corps, cheveux, RAJEUNISSEMENT »
- « Faut mettre visage, corps, cheveux et harmonisation faciale. Non pas harmonisation, rajeunissement. […] Dans
  rajeunissement, c'est le truc où il y a les seringues, c'est tout un autre protocole. Donc c'est pas dans visage.
  Visage c'est les produits cosmétiques. »
- Nos résultats : 4e catégorie **Rajeunissement** ; la « Zone infraorbitaire » (cernes, 1 seule séance, au format sombre
  et or du cabinet, comme ses flyers d'injections) y passe. Visage 18 · Corps 5 · Cheveux 8 · Rajeunissement 1.
  ⏳ À confirmer par elle : c'est bien le seul cas « seringues » parmi ses 32 fiches.
- Au téléphone, les quatre catégories en deux colonnes de deux.

## D. L’Afro Head Spa (flyers complets, 30/11 au soir)
- « Le Hair Spa » DEVIENT « L’Afro Head Spa » (`_outils/_afro_3011.py`) : même place (soins capillaires, « c'est dans la
  catégorie soin capillaire »), son texte détaillé gardé, fréquence 2 fois par mois (nouveau flyer), cinq formules dans
  `niveaux` avec un 3e élément (la description) : multivitaminé, anti-casse, antipelliculaire, détox à 15 000 F,
  Psoriasis solution à 20 000 F. La fiche les affiche en lignes, la réservation dit « selon la formule », Google a une
  offre par formule, `tarifs.md` dit « Formules ». Ses deux flyers sans visage dans le détail (`assets/images/soins/`).
  Orthographe des flyers corrigée sur le site (psoriasis, des cheveux, détoxifier).
- ⚠️ Nom avec apostrophe TYPOGRAPHIQUE (’) : une droite casserait `n:'…'` et les lecteurs Python.

## E. 4K et 60 images/s (Mongazi : « assure-toi de la 4K et de +60 images par seconde »)
- Le moteur vise la 4K (plancher 2x, budget 3840 × 2160) et 60 i/s, et allège sous 55 i/s (effets, puis définition,
  jamais sous la netteté native). Sur un téléphone, « la 4K » = la pleine définition de l'écran (un iPhone n'a pas
  3840 × 2160 pixels).
- Mesuré sur le PC de Cotonou (Intel HD 5500, classée faible) : hall et clinique à 40 i/s en 1080p ; téléphone simulé :
  60 i/s à 1,75x. Corrigé : les particules de l'entrée tournaient SOUS le hall (pause tant qu'il est à l'écran), et le
  hall n'a plus que deux appliques qui éclairent (11 lumières → 7).
- **`?mesure` dans l'adresse** affiche la définition rendue et les images par seconde RÉELLES (à lire sur l'iPhone).

## F. « Dans INA, deux musiques qui se chevauchent » (Mongazi, 30/11)
- Mesuré dans le navigateur en espionnant chaque son : en plus de la guitare, l'ANCIENNE MÉLODIE DE SYNTHÈSE (mLoop :
  une note toutes les 2 à 4 s et une basse) tournait par moments. Cause : `_kick` écoute aussi `scroll` ; un défilement
  pendant le chargement appelait `musicStart()` AVANT que `LCMusique` (posé en fin de page) existe, et le code retombait
  sur la synthèse, qui continuait ensuite sous la vraie piste. Intermittent, d'où deux mesures différentes.
- Corrigé sur l'entrée, la clinique et INA (et dans `_musique_poser.py`) : jamais de synthèse, on attend la vraie piste.
- Et le bol tibétain (4,5 s) qui sonnait à CHAQUE étape des visites 3D, dans une autre tonalité que la musique : retiré
  des quatre visites (le hall avait une note) ; les bruitages au toucher restent.
- Vérifié : une seule piste par page (INA, clinique, entrée). QC vert. Aperçu `7c0c8922`.

## G. Clinique : « l'ancien, le tout premier et le dernier simultanément » ; hall : « fond blanc, écrit doré, illisible »
- Sur luxuryclub229.com, la correction F n'était pas encore publiée (le repli en synthèse y jouait toujours). En plus, la
  TOUTE PREMIÈRE ambiance de synthèse (`Ambiance` dans la clinique, `Audio` dans l'entrée, branchées sur l'ancien bouton
  `#audio-btn`, masqué) est neutralisée : `start()` vide. Vérifié : une seule piste sur la clinique.
- Sabrina (vocal 17 h 54, capture de son téléphone) : au téléphone, les étapes du bandeau du HALL étaient des pastilles
  blanches écrites en crème et en or (le style de la clinique, claire). Elles prennent l'encre et l'or du hall, à toute
  heure (`salon3d.css`, `.s3d.ent .s3d-pastilles`). Photographié de jour et de nuit.

## H. Nos résultats, en simple (vocaux de Sabrina, 18 h 26 et 18 h 28)
- « Je préfère que tu mettes juste les images, juste à défiler […] le plus minimaliste et simple possible […] la
  connexion […] comme s'il défilait des messages. » Le comparateur est retiré : quatre onglets collés en haut, puis SES
  fiches entières, l'une sous l'autre (`resultats.js` réécrit, ~40 lignes). La première image d'un onglet vient tout de
  suite, les autres au fil du défilement ; 32 fiches = 2,1 Mo en tout. La fiche ancienne est coupée sous ses pastilles
  « Avant / Après » (sans les prix).
- ⚠️ Le nom du 4e onglet : à 16 h 56 elle s'était corrigée (« non pas harmonisation, rajeunissement ») ; à 18 h 28 elle
  dit « harmonisation faciale ». Gardé : **Rajeunissement** (sa correction délibérée). Changer = une valeur dans `CATS`
  (`_outils/_resultats.py`), puis le relancer.

## ✅ EN PRODUCTION le 30/11 au soir (`4f03f4f7`, « publie pour Sabrina »)
Vérifié par le corps : les 4 pages en 200, Nos résultats en fil simple à 4 onglets (Rajeunissement), plus de
comparateur, une seule musique (synthèse coupée sur l'entrée, la clinique et INA, première ambiance neutralisée, plus
de bol à chaque étape), étapes du hall lisibles au téléphone, Afro Head Spa, numéro de la maison intact, `_sources` en
404, cache sain.

## Toujours en attente (d'avant)
- La production : `wrangler pages deploy _dist --project-name luxury-club-229 --branch main` est REFUSÉ à Claude par
  le garde-fou ; Mongazi la lance lui-même (au moment où la session attend, sinon elle arrive comme un message).
- L'Afro Head Spa (flyers complets), ses vocaux, les rappels tous les 30 jours (à trancher).

## I. 01/12 au matin : trois retours de Mme Sabrina (vocal + messages)
- **Le menu** : « tous les produits, mon panier, faire ma consultation, faut mettre ça EN HAUT, ils n'auront pas la
  présence d'esprit d'aller en bas ». `menu.js` : les raccourcis de chaque page passent juste sous le titre du menu (le
  premier en or), avant les familles, les soins ou les techniques. Sur les quatre pages.
- **Milk Beauty Bar** : « existe uniquement maintenant en 100 g : 100 g 3 000, lot de 2 5 500 ». `variants` :
  100 g 3 000 F · Lot de 2 5 500 F (vérifié : le lot arrive au panier à 5 500). Nouvelle image.
- **Bonbon Scrub** : nouvelle image ; sa contenance passe à **150 ml** (c'est ce que dit son étiquette ; c'était 150 g).
- ⚠️ Les deux photos sont DÉCOUPÉES DES CAPTURES WhatsApp (1170 px) : `milk-beauty-bar-100g.jpg`,
  `bonbon-scrub-150ml.jpg` (nouveaux noms : `/assets/*` est en cache une heure). Les originaux restent à demander.
  Détourés pour la 3D et le menu (`_detourer_ina.py` puis `_detours_affiner.py "Milk Beauty Bar" "Bonbon Scrub"`,
  vérifiés sur magenta), entrées du manifeste en `?v=20261201a`. Corrigé en route : la planche magenta plantait sur
  les `?v=` du manifeste.
- QC vert sur les quatre pages. Aperçu publié ; production à la demande de Mongazi.

## J. 07/12 : « tu as oublié de modifier les photos » (Mme Sabrina, messages du 02/12)
- **Kojic Beauty Bar : nouvelle image** (sa photo du 02/12, 1086 px) → `corps/beauty-bar/kojic-beauty-bar-2.jpg`
  (nouveau nom : `/assets/*` est en cache une heure). Détourée (`_detourer_ina.py` puis `_detours_affiner.py "Kojic
  Beauty Bar"`), regardée sur magenta et sur noir : net, sans halo, le reflet du bas est parti. Manifeste en
  `?v=20261207a`, et ses trois lecteurs aussi (`menu.js`, `boot-ina.js`, `monde-clinique.js`) ; `menu.js?v=` monté
  sur les quatre pages.
- **« Corps / Enfant, tu as mis aussi des témoignages d'enfant là »** → Mongazi : un 5e onglet **« Enfant »** à part.
  `_resultats.py` : catégorie `enfant`, le souci « Peau des enfants » y passe (les 4 fiches AYÓ) ; Corps garde le
  pityriasis seul. Onglets : Visage 18 · Corps 1 · Cheveux 8 · Rajeunissement 1 · Enfant 4. Au téléphone, deux
  colonnes et le dernier sur toute la largeur (`resultats.css`). QC : « cinq onglets ». `resultats.css/js?v=20261207a`.
- QC vert : accueil 23, INA 18 (390). Photographié en 390 et 1440. **EN PRODUCTION le 07/12 : `71560393`** (lancé par Mongazi), vérifié par le corps sur luxuryclub229.com.
- ⏳ **Question pour Mme Sabrina (vue le 08/12 en essayant une galerie 3D)** : la fiche INA **« Baume Pailleté · Nuit Scintillante » (9 000 F)** porte la photo `assets/images/cozy/corps/baume-paillete.jpg`, qui montre un pot **« Body Butter · Nuit étoilé »**. Même produit sous deux noms, ou photo échangée ? Rien n'a été changé.

## K. 08/12 : INA plus rapide à acheter, et les produits de la 3D refaits (Mongazi)
- **Grille au téléphone : 2 produits par ligne** même sous 400 px (avant : 1), et **carte compacte** (description en
  2 lignes qui s'ouvre au toucher, une seule étiquette, avis et menus resserrés) : un produit tient en un écran.
  Rien n'est retiré de l'achat (« INA doit rester comme avant pour faciliter les ventes »). EN LIGNE `35b1cd4f`.
- **Bouton « + » doré sur la photo** de chaque produit : ajoute 1 exemplaire au format choisi (33/34 : pas sur la
  rupture ni le prix sur demande). Testé : compteur et panier justes, le bouton Panier marche toujours.
- **Les 34 produits détourés refaits** (`_outils/_detourer_4k.py`) : BiRefNet **en ligne** (espace HF
  `BrianCassidy/birefnet-background-removal`, ~25 s ; en local 15 min par photo, mesuré), bord affiné au filtre guidé
  sur l'image ×2, bord resserré (plus de halo), décontamination + **débord de couleur sous la transparence** (sinon
  le blanc du studio revient en liseré avec les mipmaps), **enveloppe convexe pour les pains** (le bas du Kojic et du
  Milk était grignoté). Sorties : `_detoures/<nom>.webp` (1024 px) et `_detoures/2x/` (2048 px, grands écrans,
  `2x/liste.json`). Avant : 180 × 255 px pour le Baby Beauty Bar, maintenant 472 × 680.
- **Rendu des bords dans la 3D** (`monde-ina.js`) : fondu (`transparent`) au lieu d'`alphaTest 0.45 + alphaToCoverage`,
  qui ne lisse qu'avec l'anticrénelage, coupé sur les écrans fins → les marches d'escalier. + **ombre de contact
  étroite** sous chaque base. Manifeste et lecteurs en `?v=20261208a`.
- ⚠️ La vraie 4K (Real-ESRGAN ×4) : 10 s par carré de 128 px sur ce PC, ~6 min par produit : option `--ia`, pas lancée.
- QC vert : INA 18 (390 et 1440), accueil 23.
