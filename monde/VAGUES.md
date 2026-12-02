# LE MONDE · le registre des vagues

> Mongazi, 2026-11-12 : « fais tout vague par vague et note-les pour ne rien
> oublier de ce qu'on se dit ».
>
> **Règle** : chaque demande de Mongazi entre ici **au moment où il la fait**,
> avec ses mots, sa vague et son état. On ne coche qu'après l'avoir vu marcher
> (contrôle vert ET capture regardée). ✅ fait · 🔨 en cours · ⏳ attend
> quelque chose · 🙋 attend Mongazi ou Hillary · 💤 plus tard.

---

## Vague 0 · Analyser avant de construire ✅ (2026-11-12)

- ✅ « analyses correctement mes propos… d'abord à 100 % avant de commencer » → `VISION.md`
- ✅ « n'oublie pas d'analyser en profondeur et à 100 % chaque élément ainsi que la vidéo » → planches toutes les 2 s + bande son transcrite (`VISION.md` § 2)
- 🔨 « regarde bien la vidéo… utilise un agent qui va l'analyser en profondeur » → agent lancé, rapport attendu dans `ANALYSE-VIDEO-REFERENCE.md`
- ✅ « analyse et recherche du code des repos open source » → `BRIQUES-LIBRES.md` (vérifié sur l'API GitHub)
- ✅ « gardes tout le déroulement d'un côté… pour créer un skill » → `DEROULEMENT.md`
- ✅ « donnes-moi tout ce que tu veux que je t'apporte » → `A-APPORTER.md`

## LA PASSE DU 2026-12-02 · Hillary seule, des robes nettes, un accueil guidé 🔨

Ses mots exacts (fautes comprises) :

> « pour l'expérience Immersive 3D de Laurie que tu puisses l'améliorer […] au maximum avec la vidéo dont je t'avais dit de
> suivre un peu l'exemple […] enlever toute toutes les clientes à l'intérieur étant donné qu'elles sont bâclée ils perdent juste
> Ilarie 🌹 au fond au niveau du comptoir et les photos donc c'est Produits expose-les bien pour que les gens puissent les voir
> cliquer dessus et voir Laboté il faut que l'affiche ou l'image en même visible soit en qualité maximale quatre Cas Comme ça
> même sans cliquer on peut voir la robe de manière super belle et quand on clique on a les infos en plus les détails et
> assure-toi que l'expérience soit en quatre cas sial minimum plutôt avec plus de 60 images par seconde et une fluidité poussée
> à son maximum […] envoie-moi le lien et fais en sorte que ça ne rame pas »

> puis : « Quand tu finiras tout ça ajoute à l'intérieur […] une ou deux secondes il faut qu'il y ait [Hillary] au contrôle
> [comptoir] là-bas tu lui dises Monsieur avancer s'il vous plaît et qu'il y a un point qui dit venir vers le comptoir […] une
> fois peut-être là-bas […] balader-vous et observer cliquer dessus donc elle donne déjà les directives aux gens et en plus de ça
> les gens pourront aussi voir les points translucide directement et pour pouvoir cliquer aller voir »

| Demande | Fait | Où |
|---|---|---|
| plus de clientes, Hillary seule au comptoir (G2) | ✅ par défaut ; `?visiteuses` les fait revenir | `lieu.js`, `AVEC_VISITEUSES` |
| les robes bien exposées, nettes même sans cliquer (G1) | ✅ mur des créations en affiches de 1,12 × 1,6 m ; photos rendues telles quelles ; filtrage maximal ; version 2048 px chargée près du visiteur | `lieu.js` `totem`, `HD` ; `_outils/photos_hd.py` |
| cliquer = la fiche, les détails | ✅ (existait) ; la fiche montre la photo HD | `socle/boutique.js` `imgFiche` |
| « 4K », plus de 60 i/s, que ça ne rame pas | ✅ finesse adaptative (vise 2x l'écran, natif au téléphone, descend sous 50 i/s), MSAA coupé (+35 % mesuré) | `socle/moteur.js` |
| Hillary appelle au comptoir, un point « Venir au comptoir » | ✅ 1,5 s après l'entrée ; le cercle bat | `lieu.js` `guide`, `deplacement.appeler` |
| au comptoir, elle explique la visite | ✅ quatre phrases puis l'objectif « touchez une robe » | `lieu.js` `guide.expliquer` |
| ⏳ 23 photos agrandies en Lanczos (quota IA épuisé), à refaire en Real-ESRGAN | `python monde/_outils/photos_hd.py --sans-jeton --refaire-lanczos` | |
| ⏳ le lien en ligne : il attend la preuve écrite de l'accord d'Hillary | `_partage/immersive  store 3D/hillary/ACCORD.md` | |

## LE BUT · faire ACHETER 🔨 (Mongazi, 2026-11-12, en fin d'après-midi)

> « je suis allé voir, je vois toujours des Lego, pas des personnages, c'est tout brouillon et
> ils se rentrent dedans. Un des objectifs aussi, surtout, c'est que les gens viennent pour
> acheter : l'expérience doit donner envie au client d'acheter les produits ou services, donc
> ça doit être encore plus pro. On est archi loin du GTA que je t'ai envoyé et de GTA 6. »

Ce que j'ai vu en refaisant le tour dans son Chrome (2026-11-12, 16 h) :
- **les personnages sont des capsules** (le vrai modèle d'Afi existe, il n'est pas encore dans le salon) ;
- **les robes sont des photos collées sur des panneaux** (des silhouettes en carton), pas des vêtements ;
- **les étiquettes s'empilent** : six ou sept bulles à l'écran, dont une posée SUR la robe (« Le comptoir ») ;
- **la rue derrière la vitrine est un dessin** (façades plates, moto en boules) ;
- **les visiteuses ne s'évitent pas entre elles** : `pnj.js` ne contourne que le joueur ;
- **le salon met environ 30 s à s'ouvrir** sur ce PC.

Décisions de Mongazi, le même jour :
- ✅ « oui, télécharge les 7 » (les animations d'Afi sur Mixamo) ;
- **le décor reste en 3D vivante** : « je ne veux pas que ce soit juste des images figées, je veux
  que ça vive » (les panoramas 360° figés sont écartés) ;
- **scanner le vrai lieu = la voie des PROCHAINS clients qui ont un emplacement** : « j'avais pensé
  à filmer… mais Hillary n'en a pas » ;
- 🙋 **il envoie les images faites pour le salon** : elles deviennent le modèle à atteindre (et une
  source de matières), pas un décor plat.

- 🔨 **« même la navigation, et les boutons qui sont trop gros et trop lambda : il faut invoquer
  Impeccable pour rehausser cette qualité, et les polices, etc. C'est trop lambda, ça ressemble à
  un salon de couture et une immersion 3D de 200 dollars ; le but ultime, c'est que ça ressemble à
  une immersion 3D valant 20 000 dollars minimum »** (2026-11-12) → refonte de l'interface
  (navigation, repères, boutons, typographie, bulles de dialogue, fiche, sac, cadran) par le skill
  Impeccable ; **l'étalon : 20 000 $**.

- ✅ **direction de l'interface choisie par Mongazi : « Les enseignes peintes »** (tirage Impeccable,
  `seed:677424d6dda1b16c`) : chaque mot peint à la main comme l'enseigne d'un atelier de Cotonou, au
  niveau d'une maison de couture ; nuancier fermé de 5 pots. Fiche produit : `PRODUCT.md`.
- ✅ **les 7 animations d'Afi téléchargées** (2026-11-12, 17 h 28) : `_partage\immersive  store 3D\personnages\afi\afi-{attendre,marcher,parler,saluer,hocher,reflechir,regarder}.fbx` (8,5 Mo ; seule `attendre` porte le corps ; `marcher` = *Female Walk* sur place)
- 🙋 **« faut lancer Unreal Engine »** (2026-11-12) → le moteur n'est pas installé (installation sur `C:` annulée à 13 h 59) ; lanceur rouvert sur la page Unreal : **choisir `D:\Epic Games`**. ⚠️ ce PC (8 Go, Intel HD 5500) risque de ne pas ouvrir l'éditeur.

- 🔨 **« les conversations comme dans la vidéo de Call of Duty que je t'ai montrée plutôt »**
  (2026-11-12) → **remplace « comme dans Horizon Zero Dawn »** : plus de panneau de dialogue ;
  la réplique en sous-titre (une plaque par ligne, le nom dans sa propre plaque, à 36 % de la
  largeur), les réponses en croix au centre de l'écran sur un voile léger, la scène qui vit
  derrière, toucher n'importe où pour avancer. Peint dans le nuancier des enseignes.
- 🔨 **« je veux que ça vaille au moins et minimum 20 000 euros »** (2026-11-12) : l'étalon passe
  en euros (`PRODUCT.md`). Revue finale Impeccable : verdict « à corriger », 8 corrections, toutes
  appliquées (vis, ombres nettes, lettre peinte partout, nom et prix sur la plaque de chaque pièce,
  nuancier fermé, contrastes, sur-titres retirés, téléphone).
- ✅ **« les enseignes peintes, c'est ringard… rien ne doit remplir l'écran, de la translucidité, des
  boutons plats et petits, un enfant de 5 ans doit savoir s'en servir ; l'expérience commence dehors
  avec l'enseigne d'Hillary et un petit bouton translucide »** (2026-11-12) → `verre.css` : verre fumé,
  boutons plats de 40 px, le nom des créations dans la Bodoni d'Hillary, l'objectif replié en une
  ligne, un seul « Partir » à la fois ; arrivée dehors face au caisson lumineux du logo. QC 48/48,
  captures regardées (`_vues/tel-00-arrivee`, `tel-03-dialogue`, `tel-04-fiche`, `tel-07-afi`).
- ✅ **le rendu cinéma** en qualité haute (GTAO, étalonnage, SMAA) : `_vues/ordi-00-cinema.png`.
- ✅ **« ça doit être tamisé et ultra stylé… les lumières exceptionnelles et luxueuses »** (2026-11-12) →
  murs taupe expresso, plafond brun nuit, coupole en halo ambré, un faisceau chaud par création ;
  vérifié sur captures (`_vues/tel-00-interieur.png`, `ordi-00-cinema.png`)
- ✅ **« télécharge une musique libre de droit sur Pixabay, jouée à l'intérieur du salon »** (2026-11-12) →
  « Lounge » d'AtlasAudio (jazz lounge, 2 min 35, licence Pixabay : usage libre, pas de redistribution
  du morceau seul, donc **hors du dépôt public**, `lieux/hillary-m-styl/musique/` ignoré) ; compressé à
  1,8 Mo, niveau égalisé ; part dès « Entrer », douce dedans, étouffée derrière la vitre dehors, coupée
  avec les autres sons. 🙋 **à écouter sur un vrai téléphone** (un navigateur de test ne prouve pas le son)
- ✅ **POINT 5 FAIT (2026-11-12, nuit) : la relecture finale d'Impeccable et `DESIGN.md`**, à la demande
  de Mongazi (« finalise le 5 au maximum… ne t'arrête pas tant qu'il n'est pas à 100 % »). Revue de la
  version en verre : « à corriger » (8 points), puis deux passes de vérification jusqu'au verdict
  **« ship »** (8 corrections + 3 régressions résolues, aucune nouvelle). `monde/DESIGN.md` écrit par le
  documentaliste depuis le livré, puis le livré aligné sur ses règles (tailles, cibles de 40 px,
  couleurs et arrondis sur l'échelle, anneau au sol fixe, Manrope retirée). Détecteur propre, QC 48/48
  aux deux formats, captures regardées. **Suivant : le point 3, la commande en étapes.**
- ✅ **POINT 3 FAIT (2026-11-12, nuit) : la commande en trois étapes** (votre pièce, la livraison, vous) :
  un écran court à la fois, une barre de progression, le total visible en bas à chaque étape, WhatsApp
  seulement à la fin, « Retour » et l'action côte à côte ; on ne quitte pas la livraison sans pays ni
  ville ; l'astérisque ne marque que l'obligatoire. QC 52/52 (4 contrôles des étapes ajoutés),
  captures regardées (`_vues/tel-05a-etape1`, `tel-05b-etape2`, `tel-05-cadran`).
- 🔨 **Blender** : décor exporté (`monde/_outils/exporter_decor.py`, 116 objets, 3 lampes) ; cuisson à écrire.
- 🔍 **« ce que nous construisons, quelqu'un l'a-t-il déjà fait au Bénin ? »** (2026-11-12, recherche web) :
  **rien trouvé d'équivalent au Bénin** (ce qui ne prouve pas que rien n'existe hors des moteurs de recherche).
  Au plus près : eTourism Benin (visites du patrimoine en réalité virtuelle et boutique d'artisanat),
  AFRIKAFUN (visites 360° d'hôtels à Cotonou). En Afrique : Thrill Digital (Nigeria, jeu de mode
  métavers, 2021) et **Otraverse (Tunisie, 2026 : le catalogue d'un e-commerçant devient une
  boutique 3D générée par IA), le concurrent à surveiller**. Ailleurs : Obsess, Emperia, ByondXR,
  Diakse (surtout des visites 360° ou des boutiques lourdes, pensées pour l'ordinateur).

- ✅ **« hormis la relecture d'Impeccable, quand tu analyses en profondeur, mets-toi dans la peau d'un
  expert en animation 3D et en création de jeu vidéo : qu'est-ce qui peut encore être optimisé et
  apporté à ce niveau ? »** (2026-11-12, nuit) → `monde/AUDIT-JEU-VIDEO.md` (8 chapitres, chaque point
  avec son effet, son coût et ce qui dépend de lui ; l'ordre conseillé en 7 vagues).
- 🔨 **« enchaîne donc chacun jusqu'au dernier, chaque point, et chacun doit être à 100 % ; tu as champ
  libre, utilise tous les moyens possibles pour atteindre cet objectif »**, puis **« fais-les par vagues,
  mets toute ton énergie et tes compétences dans une à la fois, et ne passe pas à une autre tant que
  celle sur laquelle tu es n'est pas à 100 % »** (2026-11-12, nuit) → la méthode de travail du salon
  (`REPRENDRE-ICI.md`, section 2). ✅ Vague 1 (ouverture cinéma, `bcfc59e`) · 🟡 vague 2 (Afi vit,
  `b271315` ; Sènami, Maman et Hillary attendent) · ✅ vague 3 (mise en scène des conversations,
  `f7d60aa`) · ⏭️ vague 4 (la 3G).
- ⏳ **« OUI JE LES ENVOIE D'ici là »** (2026-11-13) : les photos d'Hillary (et son accord), à déposer dans
  `_partage\immersive  store 3D\hillary\`.
- ✅ **« en attendant tu peux enchaîner avec le prochain ; je pense qu'il faut que je génère en 3D les
  autres persos pour te faciliter la tâche, donc laisse-moi les prompts pour les autres persos et tu
  enchaînes en attendant avec le prochain point »** (2026-11-13) → consignes d'image et de 3D dans
  `personnages/CONSIGNES.md` (`6a07d12`) ; 🙋 il génère Sènami et Maman Sènami lui-même.
- ✅ **« pour chacun des prompts, donne-moi des prompts pour animer les images générées »** (2026-11-13) →
  consignes « image → vidéo » dans `personnages/CONSIGNES.md` (`5e9a19d`) : un début commun, six actions
  (attendre, marcher, parler, écouter, saluer, regarder une robe), une action propre à chacune (Sènami
  se filme pour TikTok, Maman palpe le wax), vidéos à déposer dans `…\personnages\<prénom>\videos\`.
- ✅ **« mets tout en mémoire à la lettre près ainsi que tout ce qui reste à faire, comme ça quand je fais
  clear et je démarre une nouvelle discussion tu puisses te repérer à la lettre près »** (2026-11-13) →
  `REPRENDRE-ICI.md` réécrit (état exact, prochaine action, tout ce qui reste, carte du code, pièges),
  scripts de capture rangés dans `monde/_outils/captures/`.

- 🔨 **« le salon doit être virtuel mais le plus réaliste possible, garde en mémoire, tu vas me dire ce
  qu'il faut pour que ce mini-objectif soit atteint à 100 % »** (2026-11-13) → `monde/REALISME.md` : la
  grille R1 à R15 (le réalisme est à 100 % quand toutes sont vraies), ce que je fais seul, ce qu'il faut
  de lui, et l'ordre proposé (la lumière cuite d'abord, la compression 3G fondue dedans), **à confirmer**.
  L'étalon : la photo de vision d'Hillary (robes sur mannequins, podiums, sol brillant, spots, ligne
  lumineuse).
- 🔨 **« je t'envoie les assets tout à l'heure ; en attendant, concentre-toi sur ce que tu peux faire toi.
  Atteins 100 % de chacun en te demandant à chaque fois si ça suffit, regarde ce que tu fais avec Chrome et
  améliore jusqu'à ce que ce soit parfait et à 200 % pour chacun des points, et fais ça un à la fois, et
  termine toujours un avant d'enchaîner l'autre »** (2026-11-13) → la méthode du réalisme
  (`REALISME.md`) ; l'ordre est tranché : **ce que je peux faire seul, en commençant par la lumière cuite
  (R1)**.

- 💤 **LE COMMERCIAL NEBULA** (2026-11-13) : « après, dans chaque boutique ou structure, pour commencer ça sera
  déjà Hillary, y'aura un commercial habillé en gris et marqué avec le logo NEBULA Agency […] quand le client
  est un peu longtemps dans la boutique, il approche, et il demande toujours : "Vous auriez quelques minutes
  que je vous parle ?" ; le client choisit oui ou non ; quand c'est oui, il doit être un expert ultra-puissant
  en vente, pousser à la vente au maximum mais sans encombrer ; pas d'intelligence artificielle pour le
  moment, plus tard oui ; des questions prédéfinies avec des réponses adaptées, un ou plusieurs workflows
  conversationnels autour de la structure, intégrés en lui » → **`monde/COMMERCIAL.md`** (ses mots en entier,
  ce que j'en comprends, 5 questions ouvertes, ce qu'il faudra). À construire « après ».

- 💤 **UN TEASER VIDÉO PAR BOUTIQUE** (2026-11-13) : « à garder en mémoire aussi : pour chaque boutique ou
  structure virtuelle qu'on fera, on fera une vidéo teaser publicitaire pour cette structure, de leurs
  boutiques, avec des plans, mouvements de caméra à l'intérieur, plans, etc., ultra réaliste » →
  **`monde/TEASERS.md`** (les deux façons de la tourner, le montage, les règles).

Règle qui en sort : **chaque choix se juge à « est-ce que ça donne envie d'acheter ? »**. Le
produit est le héros de chaque plan ; le décor, les personnages et les jeux le servent.

## L'INTÉGRATION · ses images deviennent le salon 🔨 (2026-11-13, après-midi)

> Après l'analyse des 24 assets (`ARRIVEES.md`) et mes deux propositions (le jour clair comme ses
> images, le soir tamisé ; garder 16 × 12 × 4,2 m) : **« parfait intègres et /goal assure-toi que ce
> soit parfait et que ça vaille 20 000 euros minimum et que ce soit minimum à 100 % »**.
> Avant : « pour le salon j'ai pas encore fini de générer les plans, et lors des créations j'arrivais
> pas à avoir de la constance entre les images » ; « les personnages aussi ».

Une vague à la fois, chacune à 100 % (QC, captures 390 et 1440 de jour et de nuit, regardées dans
Chrome) avant la suivante :
- ✅ **I1 · la pièce de ses images** (QC 53/53, cuisson 2048 refaite, vue dans Chrome) : de jour, crème et lumineuse ; le soir, tamisée · plafond clair à
  gorge lumineuse dorée sur une courbe et spots encastrés · sol crème brillant qui reflète, au téléphone
  aussi (R6) · comptoir bois clair et laiton sous une arche rétroéclairée au logo · cabine d'essayage à
  rideau de velours magenta · portants dorés · écran vertical (SES vraies photos, rien d'inventé) · banc
  de velours magenta · puis la lumière recuite dans Blender. Références : `salon-plan-iso` (le plan),
  `salon-vue-comptoir-arche` (la lumière).
- 🔨 **I2 · les personnages** : ✅ nouvelle Afi (Mixamo) et ✅ Sènami (squelette d'Afi transféré, Mixamo refusait) dans le salon, animées ; ⏳ Maman (quota 3D du 2026-11-14).
- ⏳ **I3 · ses robes h1 et h2 en 3D** sur mannequins, défauts de planche corrigés ; 🙋 validation d'Hillary.
- 🔨 **« seigneur les visages sont catastrophiques », « la qualité aussi est encore très basse et le chargement aussi »**
  (Mongazi, 2026-11-13, 18 h) → plan : (1) **reprojeter le visage net de l'image d'origine** sur la tête 3D
  (Blender, projection de face + cuisson dans la texture : `_outils/projeter_visage.py`), (2) **chargement** :
  FBX → GLB compressé (meshopt) + textures KTX2, HDR plus léger, fichiers inutiles retirés, (3) **qualité
  d'image** : anticrénelage et étalonnage légers aussi en moyenne.
- 🔨 **I4 · Hillary** : ✅ accord donné (Mongazi, 2026-11-13 : « elle m'a accordé son accord donc vas-y ») ; 3D au retour du quota TRELLIS (2026-11-14), Higgsfield et WaveSpeed à 0 crédit.
- 📝 **« METS TOUT EN MEMOIRE A LA LETTRE PRES. VAIS METTRE EN MEMOIRE ET FAIT CLEAR »** (2026-11-16, 7 h, après avoir passé Claude Code de Fable 5.1 à Opus 5.5 : limite de Fable atteinte jusqu'au 22 novembre) → `REPRENDRE-ICI.md` § « ÉTAT DU 2026-11-16, 7 h », `A-FAIRE.md` § G, la mémoire du dépôt et celle de Claude Code.
- 🔴 **« déjà les corrections à faire : les expositions sont ultra floues, on ne voit pas très bien les images. Les expos : transforme les robes en 3D, les gens pourront toucher et avoir les détails et son image etc. Finalement il y aura juste Hillary dans le salon et je veux qu'elle ait plus d'animations, plus réelle que nature, et être plus optimisée à la vente de ses produits »** (2026-11-16, puis « vas-y », « continue ») → QUATRE chantiers, dans son ordre : (1) la NETTETÉ des expositions ; (2) les robes en volume, touchables, avec leur fiche et leur vraie photo ; (3) plus de visiteuses : Hillary SEULE ; (4) Hillary plus animée et qui VEND (elle parle des pièces qu'on regarde, propose, rassure, mène à la commande, sans rien inventer). Suivi : `monde/A-FAIRE.md` § G.
- (2026-11-15) « utilise un agent qui va analyser Treg… qu'on l'intègre à nos travaux » → agent lancé, coupé deux fois par la limite d'utilisation, relancé le 2026-11-16 à 6 h 46 ; rapport attendu dans `_knowledge/treg-decortique.md`. « Comment avoir des personnages 3D ultra réalistes comme dans GTA 6 ? » → répondu : scans d'acteurs et console hors de portée d'un téléphone ; la vidéo en conversation est faite ; la marche de loin reste le point faible.
- 🔨 **« faut qu'on corrige tous les graphismes, même les personnages, la façon de marcher, tout, on doit tout revoir : comment faire pour que ce soit ultra réaliste ? »** (2026-11-14, après la coupure du PC) → réponse : la technique actuelle (boîtes + textures + personnages TRELLIS/Mixamo) plafonne, on change de MATIÈRE couche par couche : décor en Gaussian splat (Spark, déjà monté), personnages à éprouver sur Afi seule (avatar gaussien animé par Spark `SplatSkinning`, vérifié présent dans Spark 2.4, OU vidéo IA détourée pour les gros plans), marche refaite (vitesse calée sur la foulée, pieds plantés, virages progressifs, mouvement capté d'une vraie vidéo). Banc d'essai d'abord, généraliser ensuite.
- 🔨 **« honnêtement tu regardes mais aucun changement, c'est toujours aussi moins cher ; la qualité doit le plus ressembler à GTA 6, actuellement c'est limite comme un GTA de 2001 »** (2026-11-14, avec « donne-moi le lien », « contrôle Google ») → diagnostic dit : les vagues A à E de la référence changent le comportement, pas l'image ; sur son PC (Intel) le salon tourne en « moyenne » (ni ombres, ni occlusion, ni étalonnage) ; Hillary et Maman sont des mannequins ; la rue est un dessin ; les wax sont dessinés par le code ; la technique (boîtes + textures dessinées) plafonne loin de GTA 6. Trois voies proposées ; **il a choisi : « Monde 3D généré par IA »** (Gaussian splat, rendu Spark/three.js par-dessus lequel restent personnages, pièces et commande). Faits vérifiés (docs.worldlabs.ai) : Marble Free = 4 mondes, une image ou un texte, **sans droits commerciaux** ; Standard 20 $ = export, multi-images ; **Pro 35 $/mois = « commercial rights to generated worlds »**. ⚠️ Extension Chrome de Claude non connectée ce jour-là.
- 🔨 **« REA ce qui est possible de prendre et d'ajouter à 100 % »** (2026-11-14, à propos de la vidéo *Call of Duty* : « tu te rappelles de la vidéo de Call of Duty que je t'ai envoyée ? », « invoque REA ») → ⚠️ **REA refuse le MP4** (« unsupported binary format » : il démonte des programmes, pas des films) ; `reverse-any-video` en ferait une COPIE (interdit ici, et payant). Le démontage existe déjà : `ANALYSE-VIDEO-REFERENCE.md`. **Plan** : relever chacun des 52 procédés (§ 9) transposables ET absents du code, puis les construire un à un, chacun regardé et contrôlé.
- 🔨 **« je veux plus que du 60 images par seconde sur PC et mobile »** (2026-11-13) : l'écran plafonne la cadence (60, 90, 120 ou 144 Hz) ; le moteur ne bride rien, on allège jusqu'à tenir la fréquence de chaque écran.

## Vague 1 · La maquette jouable 🔨 (2026-11-12)

- ✅ « un salon de couture 3D ultra immersif… à la 1re personne… moderne, lumineux, au Bénin »
- ✅ « un comptoir au fond, et vers l'entrée plusieurs expositions de ses réalisations » → 5 podiums, 7 pièces, + mur des créations (les 19 du catalogue, lues dans la vitrine)
- ✅ « des PNJ avec qui on peut interagir… des réponses possibles à donner au choix » → 3 visiteuses, réponses en croix
- ✅ « il peut y avoir 3 personnes, donc le 1 et le 2 » → Afi (Paris), Sènami (Cotonou, TikTok), Maman Sènami
- ✅ « les personnages doivent paraître intelligents, se parler entre eux, on voit ce qu'ils se disent, ils ne font pas les mêmes choses » → agendas, 15 conversations, sous-titres nommés
- ✅ « les conversations comme dans Horizon Zero Dawn »
- ✅ « au comptoir Hillary… on pourra lui parler… elle recommande… un article s'affiche comme dans un jeu… panier… c'est tout ?… c'est parfait, valide ta commande ici… un cadran… WhatsApp »
- ✅ « le jour, la nuit passeront là-bas aussi » → heure réelle de Cotonou
- ✅ « s'il pleut au Bénin, il pleut dans cette réalité virtuelle » → météo réelle (MET Norway)
- ✅ « Point & Click 3D… points lumineux au sol ou sur les éléments… le personnage s'y déplace automatiquement… fluide »
- ✅ « on pourra regarder partout… comme dans Street View »
- ✅ « la majorité des gens utilisent des mobiles… avec un pouce… une zone touchable (habits, affiche, clients inconnus, comptoir, sortir, entrée)… le point lumineux avec le nom » → repères au pouce, « Une visiteuse » tant qu'on ne lui a pas parlé
- ✅ « si elle doit organiser des événements… les affiches aux murs… les gens pourront aller regarder, avoir des infos » → mur des événements, lu dans `faits.json` (vide = « Prochainement », rien d'inventé)
- ✅ « un des PNJ peut évoquer… sur son TikTok… une vidéo qui l'a choqué… s'abonner… son TikTok peut s'afficher » → prêt, **caché tant que le compte n'est pas dans `faits.json`** (🙋 le compte)
- ✅ « il faut prendre en compte les tailles : elle fait 1,68 m, les autres prends en compte toi-même » → Hillary 1,68 · Afi 1,71 · Sènami 1,64 · Maman 1,62
- ✅ « quand on parle avec des gens, ce sont leurs corps mêmes qui bougent… pas en mode des images » → portraits retirés, gestes de parole
- ✅ « ils doivent se mouvoir, vraiment fluides et authentiques : poser une question, écouter la réponse, répondre » → gestes selon le ton (question : paumes ouvertes ; écoute : hochements) · la vraie fluidité viendra de la vague 3
- ✅ « le viewer a des réponses prédéfinies, on pourrait être tenté de tout choisir et apprendre tout sur la boutique : qui l'a créée, la cliente, les réalisations, la vision, absolument tout » → réponses explorées cochées ✓, nouvelles ✦, **le carnet** (« 7 sur 12 ») ; histoire, vision, sens du « M. » : 🙋 les mots d'Hillary (questionnaire)
- 🔨 « il doit y avoir des bruits ultra réalistes, ouverture de porte, cherche des repos de bruitage libres » → voir vague 1 bis
- ✅ contrôle automatique : une visite complète jusqu'au message WhatsApp, au franc près (`_qc.py`)
- ✅ **le contrôle donne 48/48** (2026-11-12) : Afi restait plantée à 55 cm du joueur, son chemin passait par sa position et le réflexe d'évitement la repoussait ; corrigé (chemins qui évitent le joueur, arrivée à 1,50 m)
- ✅ « nous, on ne voit pas le bras » → décision : **le visiteur ne voit jamais ses propres bras** (dans la référence, on voit les mains du joueur payer ; pas chez nous)
- 🔨 « il faut être un peu plus proche ; quand on voit quelqu'un au loin et que le point s'affiche, on va vers lui avec l'animation, ensuite il y a des options : parler, etc., et là la discussion commence » → elle s'arrête et se tourne dès qu'on la choisit, on marche jusqu'à 1,30 m, puis **Parler · Saluer · Laisser** ; Hillary : **Parler · Me conseiller / Valider ma commande · Laisser**
- ✅ le rapport de l'agent (`ANALYSE-VIDEO-REFERENCE.md`, 52 procédés mesurés) a corrigé quatre réglages : **champ de vision 75° en horizontal** (au lieu de ~98°), **yeux à 1,55 m**, **un pas tous les 0,68 m avec la tête qui descend à chaque pas** (au lieu de 3,7 pas/s désaccordés), **le dialogue avance seul** (toucher pour aller plus vite) ; et Hillary **accueille les mains sur le comptoir** (les bras croisés, c'est l'impatience)

- ✅ « en attendant, avances » (2026-11-12) → priorités de l'analyse vidéo, sans rien télécharger : **carte de titre** à l'entrée (6 s, heure et météo réelles), **ta réponse reprise sous « Toi »**, **le regard d'Hillary** qui alterne sa tâche et toi, **le sac magenta sur le comptoir** dès la première pièce, **l'accroche** (Afi vient dans les premières secondes)
- ⏳ restent de l'analyse : fondus pour les longs trajets, exposition qui réagit à la porte, têtes qui se tournent ensemble vers l'écran, passants derrière la vitrine, Hillary qui lève et retourne la pièce

## Vague 1 bis · Les vrais sons 🔨

- 🔨 bruitages libres de droits, vérifiés (licence) : porte, pas sur carrelage, tissus, sac, cintres, machine à coudre, rue de Cotonou, pluie sur la tôle
- 🔨 sons **placés dans l'espace** (la porte s'entend du côté de la porte, les pas d'une visiteuse viennent d'où elle marche)
- ✅ **le son de la pièce** (climatiseur), **la machine à coudre de l'atelier** placée dans l'espace, **la rue qui monte d'environ 10 dB et s'éclaircit dehors**
- ✅ 19 bruitages enregistrés, CC0, 116 Ko (Kenney) : porte, pas, tissus, sac, interface → `SONS.md`
- ⏳ pluie sur la tôle, rue de Cotonou, machine à coudre, tonnerre : encore synthétisés ; 🙋 idéal = **un vrai enregistrement de 2 min devant une vitrine à Cotonou** et 30 s de **la vraie machine d'Hillary**

## Vague 2 · Le salon habillé ⏳

- ⏳ « qualité Call of Duty Korea et GTA 6 » → la sensation : lumière précalculée jour et nuit, matières, densité (dit à Mongazi : pas la qualité console dans un téléphone en 3G)
- ⏳ « utilise Blender, télécharge Unreal Engine… je dirai le 1 [navigateur] mais installe quand même Unreal pour la création » → lanceur installé ✅, compte Epic créé par Mongazi ✅, 🙋 **le moteur à installer sur D:** ; ⚠️ ce PC (8 Go, Intel HD 5500) risque de ne pas l'ouvrir
- ⏳ « il faut que tu utilises Unreal Engine pour la construction aussi » → un plan commun (`plan.json`) lu par le navigateur ET par un script Unreal ; script à écrire, testable une fois le moteur installé
- ✅ script écrit : `unreal/construire_lieu.py` (pièce, dôme, podiums, comptoir, étagères, lumières, **une caméra de cinéma par point** pour la bande-annonce TikTok) · ⚠️ pas encore éprouvé
- ⏳ « la construction, niveau fluidité, tu dois normalement la faire aussi avec Unreal Engine » → Unreal construit, éclaire et filme ; la fluidité DANS LE TÉLÉPHONE reste celle du moteur du navigateur (Unreal ne tourne pas dans un navigateur sans un serveur payé par visiteur)
- 🙋 « je vais t'envoyer une réalisation de jeu faite dans Unreal Engine, c'est beau et fluide, avec des mouvements de caméra immersifs et réalistes » → à analyser comme la référence Call of Duty (caméra, fluidité) dès réception
- 🙋 « concernant Epic, c'est fait » → **le moteur n'est pas encore sur le disque** au 2026-11-12 (vérifié : ni `UE_…` sur C ni sur D, un composant d'installation Epic tournait) : finir l'installation sur `D:`
- ⏳ « l'environnement en 3D, les nuages beaux comme la météo » → ciel physique et nuages (three-geospatial)
- 🙋 les 11 vues du salon et la vue par la fenêtre (Nano Banana Pro, `PROMPTS-NANO-BANANA.md` D1 à D11)
- 🙋 ses vrais tissus photographiés à plat (A1), ses outils (A2)

- 🔨 « LE GRAPHISME ET LA QUALITÉ doivent ressembler extrêmement à Call of Duty Korea, GTA 6… c'est un des objectifs principaux » (2026-11-12) → **piste 1 faite** : lumière photographiée (HDR), sol en vrai marbre, plâtre, chêne, velours scannés, plantes, fauteuils, table basse, vases et suspensions scannés (**Poly Haven, CC0**, 5,3 Mo, chargés APRÈS l'ouverture), tons AgX · ⏳ piste 2 : « salon photo 3D » depuis les panoramas P1 à P4 (🙋 à générer) · ⏳ piste 3 : Unreal diffusé en vidéo (démonstration) · ⏳ le plus gros écart restant : **les personnages** (vague 3)
- 🙋 « télécharge Unreal depuis le navigateur », « prends le contrôle du PC » → la prise de contrôle de l'écran n'existe pas dans cette session (il faut l'application Claude pour ordinateur, option Computer use) ; lanceur ouvert sur la page Unreal par lien interne, installation à finir par Mongazi sur D:

## Vague 3 · Les personnages vivants ⏳

- 🙋 « je veux que Hillary soit dedans avec une véritable ressemblance… comme les personnages des jeux » → son accord écrit + 8 à 10 photos + planche
- ✅ les planches des trois visiteuses, **générées le 2026-11-12** (Cloudflare Workers AI, gratuit) : `lieux/hillary-m-styl/personnages/` · Afi brun moyen, Sènami brun clair, Maman Sènami brun très foncé, pose prête à animer · ⚠️ celle de Sènami montre deux fois le dos au lieu du profil droit · ⏳ la 3D attend WaveSpeed. Demande d'origine : (« les PNJ je te laisse gérer, ça doit être des Noires, claires de peau ou noires ») ; carnations déjà posées dans la maquette
- ✅ « le principal c'est Hillary, je veux qu'elle soit reconnaissable » → consignes B1 à B4 refaites : fidélité stricte (pas de peau éclaircie), pose prête à animer, expressions, **ses gestes filmés**
- ⏳ « les prompts tu vas les modifier ? on doit créer les personnages pour que tu les modélises en 3D et les rendes vivants à 100 % » → consignes refaites pour un squelette d'animation + **vidéos de ses vrais gestes** (capture de mouvement)
- ⏳ squelette, animations (Mixamo et capture), lèvres synchronisées sur la voix (Rhubarb), voix (la sienne si elle accepte, sinon Chatterbox)
- 🔨 « je ne veux pas de Lego, je veux de vrais personnages 3D » + **« voie gratuite »** (2026-11-12) → jeton Hugging Face rangé (compte « mongazi », lecture seule) · ✅ **Afi en vraie 3D** (`personnages/afi.glb`, TRELLIS.2, cohérente sous 4 angles, pose prête pour Mixamo ; 1 m et 115 000 triangles : à mettre à 1,71 m et à alléger) · ⏳ Sènami et Maman : **le compte gratuit limite le NOMBRE de calculs par jour** → demain, en 2 calculs par personnage (détourage fait sur le PC) · ✅ `_outils/glb_vers_obj.py` → `afi-mixamo.zip` · 🙋 **Mixamo** : se connecter (compte Adobe), puis squelette et animations
- 💤 « IA plus tard » : Hillary qui répond librement (avec le garde-fou des prix de LE STANDARD)
- 🔨 **« on doit appliquer les âges aussi dorénavant, moi j'ai 28 ans par exemple, Hillary 26 ans, donc jeune encore, pas trop vieux »** (2026-11-12) → **Hillary 26 ans** (fait) · Afi **29** (partie il y a dix ans, à 19 ans) · Sènami **21** (une adulte, pas une adolescente) · Maman Sènami **47** (pas une grand-mère) · posés dans `lieu.js` (`age`), dans la consigne B1 d'Hillary et dans `personnages/CONSIGNES.md` (consignes gardées mot pour mot) · ⚠️ **les premières images ne tenaient pas l'âge** : Maman Sènami faisait 60-65 ans, Sènami 16-17 ; Afi (≈ 30) passe · ⏳ **refaire les images de Sènami et de sa mère AVANT leur 3D** : quota gratuit de Cloudflare épuisé ce jour-là (10 000 « neurones »), remis à zéro à 1 h, heure du Bénin
- 🔨 **Afi a son squelette sur Mixamo** (2026-11-12, après-midi) : modèle envoyé par l'extension Chrome, 9 repères posés, squelette standard (65 os), marche vérifiée dans l'aperçu · `FBXLoader` copié dans `socle/vendor/three/addons/` (r180, avec `fflate` et `NURBSCurve`) · 🙋 **les 7 téléchargements attendent l'accord de Mongazi**

## Vague 4 · Ses robes en 3D sur mannequins ⏳

- ✅ « les robes seront affichées sur les mannequins en 3D, ses vraies réalisations… un super prompt… sans erreur de pixel » → `PROMPTS-ROBES-3D.md`
- 🙋 les 18 planches (une conversation Nano Banana par pièce)
- ⏳ planche → 3D (WaveSpeed, 🙋 recharger ≈ 40 $) → **validation d'Hillary pièce par pièce** ; la fiche garde la vraie photo

## Vague 5 · La finition et la mise en ligne ⏳

- ⏳ caméra de cinéma, niveaux de qualité, poids pour la 3G, relais météo sur Cloudflare, adresse en ligne, contrôles
- ⏳ « chaque salon a son lien pour y accéder »

## Vague 6 · La ville 💤

- 💤 « un monde virtuel où entreprise, propriété, salon de beauté… comme une virtualisation du monde physique… une sorte de Google Maps, mais virtuel, où l'on peut vraiment se mouvoir »
- 💤 « après je créerai pour Grain d'Esthétique pour ma mère » → le 2e lieu, même socle
- 💤 la carte de Cotonou en 3D (OpenStreetMap + MapLibre), chaque lieu à sa vraie place ; 🙋 le quartier de chaque atelier
- 💤 voir les autres visiteurs (multijoueur)

## Vague 7 · Le back-office du lieu 💤 (demandé le 2026-11-12)

> « il faut qu'on fasse une sorte de back-office pour les clients, donc pour
> Hillary aussi, pour qu'elle puisse faire des modifications : changer de
> tenue, afficher certaines choses réelles ; s'il y a un événement, afficher
> l'affiche dans son salon ou à sa porte d'entrée ; changer ses robes, comme
> une vraie boutique ; pour les périodes, des décorations… plein de choses
> auxquelles tu réfléchiras, qu'on améliorera progressivement »

Premières réflexions (à affiner) :
- **une page sur son téléphone**, pas un logiciel : elle se connecte, voit son salon, change, prévisualise, publie ;
- **les expositions** : quelle pièce sur quel podium, la pièce du moment au centre ;
- **les affiches** : elle envoie l'affiche et choisit où la poser (mur, **porte d'entrée**, vitrine) et **jusqu'à quand** ⚠️ une affiche périmée se retire seule (leçon de Grain d'Esthétique : la promo de la fête des Pères restée en ligne) ;
- **les décorations de saison** : des « habits » du salon qu'on active par période (Noël, Nouvel An, Tabaski, fête des mères, Saint-Valentin, Vodun Days, fête de l'indépendance du 1er août…), avec date de début et de fin ;
- **sa tenue au comptoir** : une de ses pièces 3D ;
- **ses nouvelles** : la dernière vidéo TikTok, l'annonce du jour, ses horaires ;
- ⛔ **les prix restent ceux du catalogue** : le back-office modifie la même source que le site, jamais une deuxième vérité ;
- **toute modification est annulable**, et le cockpit NEBULA voit tout (règle « back-office partout »).

## Vague 8 · L'économie du monde 💤

- 💤 « dans le futur, pour y rester, il faudra payer une sorte de loyer »

---

## Ce qui attend Mongazi ou Hillary (le résumé)

| Quoi | Pour quelle vague | Où c'est expliqué |
|---|---|---|
| ~~installer le moteur Unreal sur `D:`~~ : **abandonné**, Epic et Unreal désinstallés à sa demande le 2026-11-12 (« désinstalle Epic complètement et vide son cache ») | 2 | `REPRENDRE-ICI.md` |
| **Sènami et Maman Sènami en 3D**, qu'il génère lui-même (2026-11-13) | audit, vague 2 | `personnages/CONSIGNES.md` |
| les vidéos d'animation de chaque personnage (image → vidéo) | audit, vague 2 | `personnages/CONSIGNES.md` |
| essayer le salon sur son vrai téléphone et écouter la musique | interface, point 1 | `REPRENDRE-ICI.md`, section 0 |
| la vidéo d'une rue de Cotonou filmée à l'iPhone (Gaussian splat) | audit, vague 7 | `AUDIT-JEU-VIDEO.md` |
| le compte TikTok d'Hillary et sa dernière vidéo | 1 | `QUESTIONNAIRE-HILLARY.md` |
| le questionnaire (ses mots, son histoire, sa vision, le « M. ») | 1 et 3 | `QUESTIONNAIRE-HILLARY.md` |
| ses photos + son accord écrit (visage, voix) | 3 | `PROMPTS-NANO-BANANA.md` B |
| les vidéos de ses vrais gestes | 3 | `PROMPTS-NANO-BANANA.md` B4 |
| ~~les planches des trois visiteuses~~ : **je m'en charge** (Mongazi : « les PNJ je te laisse gérer ») | 3 | `PROMPTS-NANO-BANANA.md` C |
| les 11 vues du salon | 2 | `PROMPTS-NANO-BANANA.md` D |
| les 18 planches de ses robes | 4 | `PROMPTS-ROBES-3D.md` |
| recharger WaveSpeed (≈ 40 $) | 3 et 4 | `A-APPORTER.md` |
| un téléphone Android d'entrée de gamme pour tester | toutes | `A-APPORTER.md` |

## Ce que j'ai trouvé en route (hors salon)

- ✅ **Sur le site en ligne d'Hillary**, l'**Ensemble Jean** et la **Robe Émeraude** affichaient « Type de vêtement introuvable » (jeu `haut_jupe` inexistant). **Corrigé et publié le 2026-11-13** avec ses mots : « tour de taille ; tour de bassin ; hauteur de bassin ; longueur jupe courte ; longueur jupe longue ; longueur genoux » (`clients/10-hillary-m-styl/CONTEXT.md`).
