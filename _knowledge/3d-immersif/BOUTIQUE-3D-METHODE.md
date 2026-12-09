# LA BOUTIQUE 3D RÉALISTE · la méthode NEBULA (2026-12-08)

Demande de Mongazi (08/12) : « la boutique 3D d'Hillary plaît, on doit apprendre à en faire d'autres ultra
réalistes, avec la modélisation 3D des pièces et des produits, interagir, pouvoir acheter directement ;
avoir une méthodologie claire ».

**L'exemple fait de bout en bout, en un après-midi, pour 0 F** : « Le présentoir INA »,
https://claude.ai/artifact/DyocqWDSU1Ya4c1Euf3NEK (privé). Trois vrais produits d'INA Luxury modélisés en 3D
depuis leurs photos, posés sur des podiums laqués dans une niche en velours cerclée d'or ; on touche un produit,
il vient en main, on le tourne au doigt, on lit SA vraie étiquette, on l'ajoute au panier, la commande part
sur WhatsApp. Sources : scratchpad de la session (`boutique3d/`), outils dans `monde/_outils/`.

## La règle d'or : la forme par l'IA, la vérité par la photo

L'IA (TRELLIS) rend une **forme** et des **matières** très crédibles (couvercle doré, pot givré, compte-gouttes),
mais elle **brouille tout texte** : « CREME ICE » devient « IOXHIIDOI ». Donc :
- la forme et le volume viennent de l'IA ;
- **l'étiquette, le logo, le texte viennent toujours de la vraie photo, projetée sur le modèle** ;
- les prix, les noms, les descriptions sont **lus sur la page du client**, jamais recopiés ni inventés.

## Les quatre voies du réalisme sur le web (Utsubo, guide 2026) et notre choix

| Voie | Ce que c'est | Chez NEBULA |
|---|---|---|
| Temps réel PBR | le modèle est dessiné en direct, on le tourne | **les produits qu'on touche** |
| Séquence pré-rendue | des images calculées d'avance, jouées au défilement | le héros parfait, le **verre et les liquides** (trop chers en direct) |
| Lumière cuite | la lumière calculée une fois (Blender), collée dans les textures | **la pièce** d'un lieu entier (`monde/_outils/cuire.py`) |
| Splats | une vraie boutique scannée, photographique | un **lieu réel filmé** (Spark, déjà dans LE MONDE) |

« Si le client doit changer le produit, il faut du temps réel. S'il doit être ébloui, le pré-rendu ou les splats
gagnent. Les grandes pages font les deux. » Le présentoir INA = temps réel pour les produits, matières CC0 + HDR
pour la pièce.

## Les neuf étapes

1. **Recevoir** : les photos du client (face, et si possible dos et côté), sur fond uni, dans la plus grande
   définition ; la page qui porte les prix et les textes. ⚠️ Les photos INA font 200 à 800 px : l'étiquette
   projetée est juste lisible. **Une vraie photo en 2000 px, c'est une étiquette parfaite.**
2. **Détourer** : BiRefNet (démo Hugging Face `BrianCassidy`), voir `reference_detourage-transparence`.
3. **Modéliser**. ⚡ D'abord la question : **le produit est-il ROND** (pot, flacon, tube, bougie, bouteille) ?
   - **OUI → « le tour »**, la meilleure voie (08/12) : forme EXACTE tirée de la silhouette, étiquette DÉROULÉE
     depuis la photo (nette sur tout le tour, sans l'étirement d'une projection), quelques secondes, sur le PC :
     `python monde/_outils/tourner_produit.py photo-detouree.png brut.glb --anneaux 90 --cotes 96` puis l'étape 4
     (90 × 96 suffit pour un objet de 5 à 12 cm, vu de près : 17 600 triangles, 0,31 Mo publié, lisse à l'œil).
     Il mesure la perspective (la photo prise d'un peu au-dessus montre le fond en ellipse), retire les reflets
     figés sur les bandes d'or, et donne au dos la couleur dominante de chaque ligne (les filets font le tour).
   - **NON → TRELLIS** (≈ 90 s par produit, gratuit, licence MIT) :
   `python monde/_outils/en_3d.py photo.png --sortie brut.glb --texture 2048 --faces 100000`
   Avec plusieurs photos du même objet : `--vues dos.png cote.png` (la démo les fusionne).
   ⚠️ La démo officielle TRELLIS.2 exige un abonnement depuis le 08/12 (« 360 s de carte graphique ») :
   l'outil passe par défaut par `trellis-community/TRELLIS` (TRELLIS v1, MIT). Si une démo change, lire son
   `…/config` (champ `dependencies`) : 30 secondes.
4. **Finir** (`python monde/_outils/finir_produit.py brut.glb fini.glb --hauteur-cm 5`) :
   - retire la « jupe » et les débris sous le fond (sinon le produit flotte) ;
   - calcule des normales lisses (sinon des stries sur l'or) ;
   - reconnaît l'or à sa teinte et en fait du **vrai métal** à couleur unie : les reflets peints par l'IA sont
     effacés, c'est la lumière de la scène qui les refait, et ils bougent quand on tourne ;
   - règle la brillance du reste (0,4 brillant, 0,55 pot givré, 0,7 papier) ;
   - met le produit à sa **taille réelle** ; textures en JPEG 1024 : **5 Mo → 1,3 Mo**.
5. **Projeter l'étiquette** (produits NON ronds seulement ; le tour a déjà la sienne) : la fonction `projeter()` de la page mélange la vraie photo sur les faces tournées
   vers l'avant, jamais sur le métal (masque par la carte de métal). Réglages par produit : `dy`, `sy`, `force`.
6. **Construire la pièce** :
   - matières photographiées **Poly Haven, CC0**, déjà sur le PC (`monde/socle/ressources/polyhaven/`,
     `polyhaven.py` pour en ajouter) ; ⚠️ le plâtre est peint en rouge : garder son relief, pas sa couleur ;
   - **arêtes arrondies** (aucun meuble n'a d'arête vive, c'est le reflet sur l'arrondi qui dit « objet ») ;
   - **une ombre de contact sous TOUT objet posé** (produits, podiums, vase, plante) : c'est elle qui pose ;
   - lumière : HDR de studio pour les reflets (faible), **un spot chaud qui sculpte** avec ombres, une lueur
     au fond de la niche, très peu d'ambiance ; tonemapping **Neutral** (Khronos PBR Neutral, fait pour le
     commerce : les couleurs des produits restent vraies) ;
   - le cadrage se calcule pour que les produits tiennent **du téléphone à l'écran large**.
7. **Faire acheter** :
   - une **étiquette de prix** flottante par produit (le prix seul au téléphone, jamais coupée au bord) ;
   - **toucher = le produit vient en main** (la pièce s'assombrit, une lumière d'examen s'allume) ;
   - **glisser = tourner** (inertie, puis il tourne doucement seul) ;
   - fiche : gamme, nom, description, prix, **« Ajouter · 18 000 F »**, « Reposer » ;
   - panier (quantités, total), **commande WhatsApp au message déjà écrit**, ou Mobile Money (SasPay) ;
   - le son : **la vraie musique de la boutique** au premier toucher (une seule piste `<audio>` en boucle, `preload="none"`,
     montée en 2,5 s, coupée quand l'onglet est caché ; jamais un repli synthétique qui la doublerait), un verre qui tinte
     à l'ajout, un souffle à la prise en main. Le banc vérifie que la musique part après le premier toucher.
8. **Publier sans se faire piéger** (leçon du 08/12, vue EN LIGNE seulement) : une page Artifact **bloque les
   téléchargements internes** (`fetch`, data URI) ; seuls passent les **modules JavaScript** et les **images**. En
   local tout marchait, en ligne les produits manquaient. Donc : `python monde/_outils/glb_en_module.py modele.glb
   modele.js --prefixe produits/` (géométrie en base64 dans un module, textures en images), la page décode et appelle
   `GLTFLoader.parse` ; l'éclairage HDR passe de même (`HDRLoader().parse`). ⚠️ **Le banc d'essai porte la même règle
   de sécurité** (`connect-src 'none'`), sinon il ment. ⚠️ En ligne, le premier affichage a pris 25 à 40 s sur la
   connexion de Cotonou : l'écran reste gris avant même notre écran de chargement.
9. **Contrôler** : le banc (`boutique3d-banc/banc.py`) photographie en 390 et 1440, au repos, chaque produit en
   main, relève les erreurs ; **regarder les captures**. Confort : 20 images/s au repos, finesse qui baisse seule
   si l'appareil peine.

## Ce que l'IA ne sait pas faire, et la parade

| Limite | Parade |
|---|---|
| le texte, les logos | projection de la vraie photo |
| le dos jamais photographié | une 2e photo (`--vues`) ; sinon le dos reste celui de l'IA, plausible |
| le verre transparent, les liquides | ✅ 08/12 : **la coque de reflets** (ci-dessous) ; pour un verre vide ou un liquide qui bouge : pré-rendu |
| les vêtements (le tissu) | TRELLIS est faible : photos face/dos en relief, et **validation de la cliente pièce par pièce** |
| une pièce entière | matières CC0 + lumière cuite (Blender, `cuire.py`) ; ou un monde en splats |

## Les mesures du présentoir INA

- 3 produits modélisés, 86 s chacun, 0 F ; tous les contrôles verts, 0 erreur ;
- 22 appels de dessin, 118 000 triangles ; prêt en 3 s sur PC, 7 s en téléphone simulé ;
- poids en ligne : 9,7 Mo, puis **6,1 Mo** après la **quantification** (`KHR_mesh_quantization` dans `finir_produit.py` :
  positions 16 bits, normales 8 bits, géométrie deux fois plus légère) et un éclairage HDR réduit à 512 × 256 ;
- l'examen : le produit arrive **de face** (c'est l'étiquette qu'on veut voir), puis se balance doucement de ±25° ;
- ⚠️ ce PC (8 Go, Intel HD 5500) sature avec la scène ouverte dans Chrome **et** un banc d'essai : **un seul à la fois**.

## Les règles NEBULA qui ne bougent pas

- ⛔ Un modèle 3D généré d'un produit du client est **validé par le client** avant toute mise en ligne.
- ⛔ Jamais un produit inventé ; une ambiance générée reste permise.
- Les prix et les textes sont **lus** sur la page du client.
- La page publiée d'une démonstration le dit en tête (« Démonstration NEBULA »).
- Prix de vente d'une boutique 3D : **250 000 à 300 000 F** (`feedback_prix-minimum-50000`).

## Ce qui vient ensuite (par ordre d'effet)

1. ✅ **Le tour** : fait le 08/12 (`tourner_produit.py`), les trois produits du présentoir en sont issus.
2. **La lumière cuite** de la pièce dans Blender (`cuire.py`, déjà éprouvé sur le salon d'Hillary).
3. **« Voir chez moi »** en réalité augmentée (`model-viewer` : Android direct, iPhone par USDZ, à éprouver).
4. Alléger : compression des maillages (meshopt) et des textures (KTX2). ⚠️ `npx` a été refusé par le garde-fou
   le 08/12 : demander à Mongazi avant de l'installer.
5. Le paiement Mobile Money **dans** la boutique.

## Le verre sans perdre l'étiquette : la coque de reflets (08/12, testé sur le Rose Hydra Sérum)

La photo d'un flacon montre déjà ce qu'on voit À TRAVERS le verre (l'huile, l'étiquette). Ce qui manque en 3D, ce
sont les **reflets qui glissent** quand on le tourne. Trois essais comparés côte à côte :
1. sans verre : net, mais « plastique » ;
2. verre physique `transmission` (indice 1,5) : vrai verre, mais **l'étiquette floute** (la réfraction lisse ce qu'il y
   a derrière) et chaque image coûte une passe de rendu en plus (**22 → 37 appels de dessin**) ;
3. ✅ **la coque de reflets** : une copie du flacon un peu plus large (2,5 %), **jusqu'à l'épaule seulement** (la poire
   en caoutchouc reste mate), en `MeshPhysicalMaterial` **noir + vernis (clearcoat) + mélange ADDITIF** : elle n'ajoute
   que la lumière réfléchie. Étiquette aussi nette qu'avant, bords lumineux et reflets verticaux de vrai verre,
   **un seul appel de dessin de plus**. Réglage par produit : `verre: { haut: 0.56 }`.

## La voie payante : Higgsfield en 3D (lu le 08/12, sans dépenser : 0 crédit sur le compte)

Sa méthode officielle « photo vers modèle 3D » (`get_preset_instructions /photo-to-3d-model`) et son catalogue 3D :
| Besoin | Modèle | Ce qui compte |
|---|---|---|
| un produit, une photo | `meshy_v7_image_to_3d` (défaut) | `should_texture: true`, `enable_pbr: true`, `target_polycount` |
| 2 à 4 photos du même objet | `hunyuan3d_v3_image_to_3d` | toutes les photos dans `medias` ; fichiers lourds (≈ 40 Mo) |
| l'éclairage figé sur la photo | `tripo_p2_image_to_3d` | **`delight: true`** : retire la lumière peinte AVANT de texturer (ce que `finir_produit.py` fait à la main sur l'or) |
| coller à la photo, à la vraie taille | `tripo_h3_1_image_to_3d` | `texture_alignment: "original_image"`, `auto_size: true` |
| un personnage qui bouge | Meshy + `enable_rigging`, `enable_animation` | 678 gestes (`animation_actions`) : attendre = 0, saluer = 28 |
- ⚠️ **Le piège** : chaque fournisseur a SES noms de champs (`face_limit` chez Tripo, `target_polycount` chez Meshy,
  `face_count` chez Hunyuan). Un mauvais nom est **ignoré sans erreur** : le modèle sort à plus d'un million de
  triangles. Plus de 3 fois le budget = un mauvais champ, on régénère, on ne « remaille » pas.
- **Budgets** : web et réalité augmentée 30 000 à 50 000 triangles avec PBR ; mobile 2 000 à 8 000 ; impression 200 000 et plus.
- Tripo a échoué deux fois dans leurs propres essais (10 minutes puis « failed ») : seulement si on le demande.
- ⛔ Même payants, ces modèles **brouillent le texte d'une étiquette** comme TRELLIS : pour un produit rond, le tour
  reste meilleur et gratuit ; l'étiquette vient toujours de la vraie photo.
- ⛔ Un personnage généré et animé reste un personnage de synthèse : Mongazi a refusé les silhouettes 3D stylisées
  (30/11). Pour une vraie hôtesse au comptoir : une vraie personne filmée sur fond uni, avec son accord écrit (méthode
  de LE MONDE, `perso_video.py`).

## La pièce RÉELLE en 3D photographique : filmer le lieu au téléphone (splat), le protocole (08/12)

Pour un client qui a un vrai lieu (l'institut de Luxury, le salon d'Hillary), le plus réaliste n'est pas de
reconstruire chaque meuble : c'est de **capturer la pièce** en Gaussian splat (une « photo 3D » où l'on se déplace)
et d'y poser nos produits modélisés. Notre moteur le lit déjà (Spark 2.4 dans LE MONDE, `?monde=<.spz>`).

**Le protocole de prise de vue** (PlayCanvas et SketchUp, les deux sources sérieuses) :
- tourner autour de la pièce en **3 ou 4 « anneaux » à des hauteurs différentes** (genoux, poitrine, tête, bras levé),
  une prise tous les **15 à 20 degrés** (18 à 24 par anneau), **70 à 80 % de recouvrement** d'une image à l'autre ;
- soigner les **coins**, et les jonctions avec le sol et le plafond ;
- une lumière **constante** : stores fermés (pas de taches de soleil), toutes les lampes allumées, pas de nuage qui passe ;
- **personne qui bouge** dans le champ ; ⚠️ **miroirs et vitres** se reconstruisent mal : les couvrir ou les éviter ;
- méthode plutôt que quantité : 80 photos méthodiques battent 300 photos prises au hasard (test informel) ;
- le téléphone compte peu (iPhone 15, Pixel 8, Galaxy S24 comparables) ; il retouche chaque photo (netteté,
  exposition) : bloquer l'exposition si l'appli le permet.

**Les outils, et le piège des licences** :
- **Scaniverse** (Niantic) : capture et calcul **sur le téléphone, gratuits, sans limite** ; exporte en `.spz`
  (format ouvert MIT, 10 fois plus léger que `.ply`). ⚠️ Les sources se contredisent : la formule gratuite serait
  **non commerciale et sans export des splats**. **Vérifier la page des prix avant de le vendre à un client.**
- Polycam : pas de splats en gratuit. Postshot : gratuit non commercial, sans export, et il faut une carte NVIDIA
  (ce PC n'en a pas). World Labs Marble : payant (≈ 35 $/mois pour l'usage commercial), depuis des images.
- ⛔ Un lieu capturé montre souvent des **personnes et des visages** : rien n'est publié sans l'accord écrit de
  chacun, et le lieu du client avec son accord.

Sources : https://developer.playcanvas.com/user-manual/gaussian-splatting/creating/taking-photos/ ·
https://help.sketchup.com/en/gaussian-splats-best-practices ·
https://developer.playcanvas.com/user-manual/gaussian-splatting/creating/recommended-tools/ ·
https://scaniverse.com/news/spz-gaussian-splat-open-source-file-format · https://radiancefields.com/platforms/scaniverse

## Sources

- Utsubo, « Photorealistic 3D for the Web: 4 Production Routes & Costs (2026) » :
  https://www.utsubo.com/blog/photorealistic-3d-web-product-visualization-guide
- Three.js Journey, « Realistic render » : https://threejs-journey.com/lessons/realistic-render
- Lumière cuite dans le navigateur (cuisine rendue sous Corona) : https://maverickframe.com/blog/baked-lighting-three-js/
- Comparatifs image vers 3D 2026 (Rodin meilleur réalisme payant, TRELLIS.2 meilleur libre) :
  https://www.3daistudio.com/3d-generator-ai-comparison-alternatives-guide/best-image-to-3d-tools-2026
- Boutiques virtuelles du commerce (Emperia, Obsess ; chiffres déclarés par eux) :
  https://www.ecommercetimes.com/story/vr-platforms-deliver-metaverse-style-experiences-to-online-shopping-176865.html
- Profit Studio, Claude Code + Higgsfield (production en étapes, coûts) : https://www.youtube.com/watch?v=4doKHpXFcqs

## Leçons du 08/12 (boutique INA, direction de Mongazi)

- **Mesurer le VRAI coût d'une image** : chronométrer `requestAnimationFrame` ne mesure que l'écran (16,7 ms sur un
  60 Hz), la marge de la carte graphique reste invisible et la finesse ne monte jamais à la définition native. On
  rend, on lit UN pixel (`gl.readPixels`, ce qui oblige la carte à finir), on chronomètre. Le coût suit le nombre de
  pixels : finesse visée = finesse × √(10 ms / coût mesuré), plafonnée à la densité de l'écran (3 au plus).
- **MSAA seulement sur les écrans peu denses** (densité < 2, les ordinateurs) : c'est là que l'escalier se voit. Un
  téléphone est rendu à sa définition native, l'escalier y disparaît pour une fraction du coût.
- **`?mesure`** affiche à l'écran définition réelle, images/s, coût, appels de dessin : la 4K/60 se PROUVE sur le
  téléphone du client, pas sur ce PC.
- **Une lumière de plus coûte sur TOUT l'écran** (rendu avant) : la lueur d'un socle ou d'une tablette éclairée est un
  dégradé en mélange additif (`AdditiveBlending`, `depthWrite: false`), pas une lampe.
- **Une planche ChatGPT donne une FORME, jamais un catalogue** : des arches pleines de flacons inventés → on garde la
  niche voûtée, le liseré, le pied de laiton, et on y range les vrais produits. Une arche par sous-catégorie : la
  façade est UNE forme extrudée percée de trous (`Shape.holes`), le liseré un tube par arche, fusionnés (un dessin).
- **Les meubles venus de ChatGPT passent `monde/_outils/verifier_glb.py`** : le premier comptoir avait un filet caché
  dans le corps et aucune normale.
- ⚠️ **Piège de retouche** : insérer un `// commentaire` au milieu d'une ligne de plusieurs instructions AVALE la
  suite. Le plafond a disparu ainsi (on voyait la nuit à travers). Commentaire toujours en FIN de ligne, et
  `node --check` du module avant chaque essai.

## Leçons du 09/12 (boutique INA : meubles réels, vrai marbre, voix)
- **Un meuble de décor se RECONSTRUIT depuis une planche, il ne se dessine pas en code.** Canapé et palmier passés par
  TRELLIS (`monde/_outils/en_3d.py`) : forme fidèle à la planche, rien à voir avec un canapé en extrusions. ⚠️ Le mode
  **5 vues** a échoué (« ZeroGPU worker error ») ; **une vue de trois quarts** passe en 53 s. Quota gratuit : 2 objets
  par jour environ, puis 24 h d'attente (⛔ ne jamais contourner le quota).
- **Puis `finir_produit.py` sur chaque meuble**. Le .glb de TRELLIS n'a pas de `metallicFactor` : le format vaut alors
  **1**, et tout sort **brun foncé** (vu le 09/12, canapé caramel rendu chocolat). ⚠️ Son détecteur d'or a pris le
  **velours caramel pour de l'or (84 %)** : `--sans-or` pour un tissu. Le palmier, lui : 43 débris retirés, or du pot
  trouvé (2 %).
- **Chargés SANS le gestionnaire du chargement** : la version dessinée reste en place pendant le téléchargement, puis
  s'efface. Cacher l'ancien **avant** de poser le neuf quand le neuf est son enfant (sinon on cache les deux).
- **Un marbre se PHOTOGRAPHIE.** Les veines dessinées en Python ressemblaient à des gribouillis dès qu'on les voyait de
  près. ambientCG (CC0, usage commercial permis) a de vrais marbres de luxe : **Marble014** (crème à veines dorées,
  type Crema Marfil) pour le sol, **Marble018** (blanc à veines chaudes) pour le comptoir. Poly Haven n'en a pas de
  clair et veiné (ses « marble » sont des dalles de pierre beige). Le dallage : chaque dalle de 1,20 m est un morceau
  différent de la photo, tourné d'un quart de tour, joint fin à l'endroit exact du creux de la carte de relief, carte
  de brillance tirée de la photo (poli mais pas miroir, joint mat). `cuire_matieres.py`.
- **La voix** : ElevenLabs, voix « Alimata » (français, accent d'Afrique de l'Ouest), modèle v4, une phrase par
  fichier, puis **loudnorm à -18 LUFS** pour que les sept phrases aient le même volume. La musique baisse pendant
  qu'elle parle. ⚠️ Chrome se fige à chaque action quand Blender cuit : passer Blender en priorité basse.
- **Un détecteur se renforce à chaque cas qu'il rate** : `code_avale.py` ne voyait pas « // … seul if (mat.map) … });
  ». Deux motifs ajoutés (`if/for/while (`, fin de bloc `});`), et il a aussitôt attrapé une autre ligne avalée.
- **La lumière cuite, HYBRIDE** (vu en captures avant/après le 09/12). La cuisson seule surexposait, tirait vers
  l'orange et **décollait les îlots du sol** : dans Blender, les spots ne pesaient que 0,39 W face aux rubans LED, et
  la page retirait leur lumière directe. Retenu : les **spots restent en temps réel** avec leurs ombres, la carte ne
  remplace que les lampes ponctuelles et la lumière qui **rebondit** (la méthode des jeux). `cuisson_finir.py
  --calibrer 0.5 --saturation 0.55`. Ce qu'elle apporte et qu'aucun réglage en direct ne donne : les **niches en arche
  éclairées de l'intérieur** et la lumière douce sur les murs.
- **Toujours comparer avec et sans** (`?sans-cuisson`) sur les mêmes vues avant de publier, et **zoomer sur le pied
  d'un objet** : c'est là qu'une lumière fausse se voit d'abord.
- **Un meuble TRELLIS s'allège avant de partir** : le palmier faisait 80 800 triangles (×3 dans la pièce). Blender sans
  écran, modificateur « Decimate » à 0,33 sur le .glb BRUT, puis `finir_produit.py` : 22 900 triangles, identique à
  l'œil à 1,5 m, 174 000 triangles de moins dans la scène. `monde/_outils/decimer_blender.py`.

## Leçons de la nuit du 09/12 (13 retours de Mongazi sur la boutique INA)
- **Toujours `<meta name="viewport">`** : sans elle, l'iPhone rend 980 px réduits, tout paraît minuscule et « pas 4K ».
- **Une classe d'animation ne se partage pas** : `.rond` (cercle du chargement, animé en boucle) faisait clignoter les boutons.
- **Le MSAA coûte 15 ms sur une carte Intel** : là, FXAA dans une image intermédiaire. ⚠️ En linéaire, les lueurs ajoutées
  changent d'aspect : marquer la cible `isXRRenderTarget` (8 bits, `colorSpace` sRGB) fait appliquer tons et sRGB DANS les
  matières, comme à l'écran. Compiler pour CETTE cible (`setRenderTarget` puis `compileAsync`).
- **Ce qui coûte, c'est le pixel** : 13 lumières évaluées par pixel sur le sol, les murs et le plafond. Les lampes déjà cuites
  n'apportent plus que des reflets (−12 ms). Mesurer en cachant les éléments un par un, pas en devinant.
- **Ne jamais descendre sous la définition de l'écran à l'arrêt** (« la qualité chute ») : baisser seulement en mouvement.
- **Chaque cran de qualité qui recompile coûte des secondes** sur une carte faible : un seul saut, avant la compilation.
- **La lecture d'un pixel (`readPixels`) exagère le coût sur les cartes à tuiles** (téléphones) : n'en tirer aucun allègement
  des matières, seulement la finesse.
- **Deux surfaces au même endroit = rayures** (montant de porte et bord du mur) : décaler de quelques millimètres.
- **Une plaque de texte doit tenir en hauteur ET en largeur**, à 2 048 px/m.
- **Une boîte photographiée de trois quarts se redresse** (4 coins, transformation projective) ; ses autres faces prennent son
  motif à la même échelle (chaque face, la part qui correspond à sa taille).
- **Une étiquette 4K ne s'invente pas** : la limite, c'est la photo source (100 à 500 px ici). L'IA qui agrandit invente des
  lettres : interdit pour une étiquette. Demander les photos ; en attendant, montrer la vraie photo dans la fiche.
- **Un onglet Chrome en arrière-plan tourne à 1 image/s** : toute mesure faite ainsi est fausse.
