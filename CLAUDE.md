# NEBULA Agency — Cerveau Principal

## Identité
- Agence : NEBULA Agency
- Fondateur : Mongazi, Cotonou Bénin
- Marché : Afrique de l'Ouest francophone
- Mission : **digitalisation sectorielle** — concevoir le **logiciel métier** de chaque secteur (SaaS vertical), en plus des vitrines digitales et de l'automatisation IA
- Positionnement : **studio de solutions verticales / éditeur de logiciels métier** (*vertical SaaS*), pas une simple agence de sites. Slogan : « Un outil pensé pour VOTRE secteur, pas un site générique. » Preuves : Digital HSE (industrie/HSE), Vendora (commerce), vitrines par métier. Méthode = *product factory* (socle réutilisable décliné par secteur, cf. skill `nebula-site`). Détail en mémoire : `project_positionnement-vertical`.
- Autres marques : AXIO IA (éducation IA), KARABA Finance

## Stack technique
- Vitrines : HTML pur, CSS inline, images base64
- Automatisation : n8n self-hosted (Hostinger VPS 72.61.103.56)
  ⚠️ **CETTE LIGNE CONTREDIT LA SECTION INFRASTRUCTURE** : le VPS `72.61.103.56`
  **n'appartient plus à Mongazi** (certificat au nom de `api-preprod.normly.fr`).
  Donc, sauf preuve du contraire, **il n'y a plus de n8n utilisable**. Deux
  chantiers s'appuyaient dessus sans le savoir : la relance des renouvellements,
  et « la livraison à l'heure choisie » de MA LETTRE À… (ex-LE PLI) (celle-là vit désormais dans la
  lettre, elle n'attend plus rien). ⏳ **Mongazi doit dire si un n8n tourne
  ailleurs**, oui ou non ; en attendant, ne rien planifier qui en dépende.
- IA : Claude Anthropic, Gemini, Groq llama-3.3-70b
- Images/vidéos générées : **WaveSpeed** (961 modèles, un seul solde, à l'image).
  Le meilleur : `google/nano-banana-pro/text-to-image`, **0,14 $**. Clé dans
  `secrets/wavespeed.env`. Mode d'emploi et pièges :
  `_memoire/apprentissages/2026-08-05-wavespeed-nano-banana-pro.md`.
  ⛔ **Une image générée ne devient jamais le catalogue d'un client** : ambiance,
  matière et lieu sont autorisés, une pièce présentée comme vendable ne l'est pas.
- **Montage vidéo : Remotion 4.0.512**, dans **`_studio-video/`** (jamais à la
  racine du dépôt). Une vidéo est un programme : on change une question, on
  relance, la vidéo est refaite à l'identique. Les trois séries TikTok
  « oui / non » y sont montées à partir des cartes de `_cartes.py`.
  **Avant toute vidéo TikTok : relire `_knowledge/tiktok/ALGORITHME.md`** (cocher « Contenu généré par IA » et
  « Votre marque » ; la voix se mixe en sonie et se vérifie par transcription, cf. `pot_ina.py`).
  ⚠️ **Licence** : gratuite tant que NEBULA emploie **3 personnes au plus**,
  usage commercial compris, **mais on livre le MP4, jamais le projet** (si le
  client détient la propriété intellectuelle, les effectifs des deux sociétés
  s'additionnent et la licence lui incombe). ⚠️ **La licence change en 5.0** :
  la version est figée, ne pas faire `npm update` sans la relire.
  ⚠️ Sur ce PC, garder `setDelayRenderTimeoutInMilliseconds(120000)` dans
  `remotion.config.ts` : à 30 s le rendu meurt avant que Chrome ait démarré.
  ⛔ **Ce réglage ne couvre PAS le démarrage du navigateur**, qui a son propre
  délai de 25 s **écrit en dur** dans `@remotion/renderer/dist/open-browser.js`
  et qu'aucune configuration n'atteint. Au premier rendu après une
  réinstallation, lancer une fois
  `node_modules/.remotion/chrome-headless-shell/win64/chrome-headless-shell-win64/chrome-headless-shell.exe`
  à la main : Defender scanne les 270 Mo, retient son verdict, et tous les
  rendus suivants passent. ⚠️ **`rotate: 12` en nombre nu sort en `rotate:12px`,
  donc invalide et ignoré sans un mot** (React n'a que `scale` dans sa table
  des valeurs sans unité) : toute rotation s'écrit avec son `deg`.
  Le studio porte aussi **la démonstration vidéo de MA LETTRE À…** (`lepli-demo`, ancien nom gardé,
  30 s, six plans). Détail : `_studio-video/README.md`.
  Et **la vidéo de marque NEBULA** (`nebula-30s`, 30 s, « le tour de magie » : vitrine,
  catalogue, outil, puis la vidéo elle-même), livrée le 2026-10-02 : `out/NEBULA-Agency-30s.mp4`.
  ⚠️ **Sur ce PC, rendre à UN onglet** (`npm run rendu:nebula30`) : à deux, Claude Code a
  coupé le rendu faute de mémoire. ⚠️ Les noms de fichiers ignorent la casse sous Windows.
- WhatsApp : Twilio
- Base de données : Supabase
- Hébergement vitrines : Netlify
- Versioning : GitHub (allonebiao2)

## Règles absolues
- Images toujours en base64, jamais Google Drive CDN
- Ne jamais modifier les liens WhatsApp sans confirmation
- Toujours montrer les changements avant commit
- **Sauvegarder ET publier sans demander** (Mongazi, 2026-12-25 : « ne plus me demander après, quand tu termines un travail. Publie directement ») : à la fin d'un travail contrôlé, commit + push dans `main` puis mise en ligne Cloudflare du projet concerné, et vérification de ce qui est servi (sauf risque réel : là, prévenir avant) ; seulement ses propres fichiers, après avoir vérifié qu'aucune clé ni donnée privée n'y est
- Chaque client a son dossier dans /clients/
- Assets organisés en images/ videos/ docs/
- Clés API et secrets : uniquement dans `.env` local, jamais commités
- Clé secrète FedaPay (`sk_live_*`) : JAMAIS dans le HTML ni côté client

## FedaPay — Paiement Mobile Money
- Provider de paiement pour les vitrines clients (Mobile Money, cartes)
- Clés API stockées dans `.env` local (voir `.env.example` pour la structure)
  - `FEDAPAY_PUBLIC_KEY` (pk_live_*) : utilisable côté client / HTML
  - `FEDAPAY_SECRET_KEY` (sk_live_*) : uniquement côté serveur (n8n, backend)
- Intégration dans vitrines : utiliser UNIQUEMENT la clé publique
- Sous-comptes clients : créer via "+ Ajouter un compte" dans le dashboard FedaPay
- Notifications paiement : WhatsApp + MyFeda (app) + Email natif FedaPay
- Voir `_memoire/stack.md` pour la doc complète du stack technique

## Journal automatique
À chaque fin de session Claude Code :
1. Créer ou mettre à jour _memoire/journal/[date]-journal.md
2. Lister toutes les modifications faites
3. Lister les fichiers touchés
4. Commit automatiquement ce journal

## Éléments d'une vitrine NEBULA
### Sections standard
- Hero (titre + accroche + CTA WhatsApp)
- Services/Produits (grille avec photos)
- Galerie (photos + vidéos)
- Témoignages clients
- Contact (WhatsApp + localisation)

### Assets nécessaires par vitrine
- Logo (base64 PNG)
- Photos produits/services (base64)
- Vidéo présentation (lien YouTube/MP4)
- Palette couleurs (primaire, secondaire, fond)
- Numéro WhatsApp Business
- Textes (accroche, description services)

### Checklist avant livraison
- Images en base64 ✓
- Liens WhatsApp testés ✓
- Mobile responsive ✓
- Vitesse chargement ok ✓
- Textes validés par client ✓

## Clients actifs
| # | Client | Business | Statut | WhatsApp |
|---|---|---|---|---|
| 01 | Jocelyne (mère de Mongazi) | **Grain d'Esthétique** — institut de beauté · Cotonou Haie-Vive · Sothys/Sultane de Saba | **MIGRÉ Cloudflare Pages** (projet `grain-esthetique`) + **domaine `graindesthetique.com`** (Hostinger→Cloudflare, SSL en activation 2026-07-02) · **passe premium 2026-07-02** : promo Fête des Pères expirée retirée, emojis→SVG, SEO/OG/JSON-LD, a11y (nav boutons), CTA « Prendre rendez-vous » + FAB WhatsApp, **1 animation signature par section** (Éclosion/Radiance/Respiration/Glisse/Vernis/Élévation/Assurance) · ⚠️ n° WhatsApp `2290197085576` INCHANGÉ (91 liens) · ancien Netlify obsolète à débrancher | 0197085576 |
| 02 | Cédène | Little Sun Pearls - bijoux | En attente photos | - |
| 03 | Abakar | WECS - montage vidéo | En cours | - |
| 04 | Gloria (Ahouangnimon) · Mme Sabrina | **LUXURY CLUB 229** : hub + **Luxury Skin Clinic** (institut, Mme Sabrina) · **INA Luxury** (cosmétiques, **Cozy fusionné dedans** le 26/11) · **Harmonisation faciale** (`harmonisation-faciale.html`, ex-Cozy : ses 4 techniques, flyers et tarifs) | 🟢 **REFONTE 3D EN LIGNE, ROUVERTE LE 30/11** (maintenance du 26 au 30/11 ; la remettre : `wrangler pages deploy _maintenance --project-name luxury-club-229 --branch main`) · publier = `python _outils/_dist.py` puis `wrangler pages deploy _dist --project-name luxury-club-229 --branch main` (essais : `--branch apercu`, https://apercu.luxury-club-229.pages.dev) · **refonte du 26/11 : les trois univers en VISITE 3D au défilement** (three r180 en local, `assets/js/salon3d/`) : clinique en salon de plein jour, INA en galerie d'arches d'or (34 produits détourés, 2x sur grand écran), cabinet d'harmonisation · Menu qui mène au site normal · « Nos résultats » (avant/après) · musique de spa, bruitages, hôtesse dessinée · **4K et 60 i/s visés**, `window.S3D` dans la console · ⛔ **jamais déployer le dossier entier** (`CONTEXT.md` et les photos sources étaient publics) · `_headers` : une heure sur `/assets/*`, **jamais `immutable`** (images sans `?v=`), modules 3D en `no-cache` · ⚠️ `_salon3d_poser.py` : **toujours `--version`** · QC `python _outils/_qc.py --page <page> --largeur 390|1440`, **un à la fois** (clinique 90 · INA 18 · harmonisation 18 · hub 15/14) · ⚠️ `_jsonld.py` et `_llms.py` à relancer après tout changement de tarif ou de FAQ · ⛔ aucune image générée qui montre visage, peau ou soin ; `consultation-peau.jpg` (avant/après d'origine inconnue) jamais intégré · **30/11 EN PRODUCTION** (déploiement `cb94009a`, vérifié par le corps) : l'entrée devient un **hall 3D** (verrière qui suit l'heure, trois arches), **« Nos résultats »** (32 patientes, 4 onglets, ses fiches à faire défiler ; ⛔ leurs photos JAMAIS dans git, refaites par `_outils/_resultats.py` depuis `_sources/`), 417 Hz à l'entrée · détail `VAGUES-30-11.md` · **Vitaminothérapie au catalogue le 30/11** (case `niveaux` : trois prix, jamais aplatis, lus par chaque lecteur) · musique : **4 morceaux choisis par Mongazi le 30/11** (menu, clinique, INA, cabinet ; `_musique_detente.py`) · L’Afro Head Spa (5 formules), une seule musique par page : dernière production `4f03f4f7` (30/11) · **01/12 EN PRODUCTION le 02/12** (`f6feb63d` : raccourcis en haut du menu, Milk Beauty Bar 100 g 3 000 F / lot de 2 5 500 F, Bonbon Scrub 150 ml), puis **`291183d0`** : la boucle 3D ne part plus deux fois au démarrage (`salon3d/moteur.js`, `lancerBoucle()`) · `?mesure` affiche définition et i/s · 🟢 **boutique 3D INA EN PRODUCTION** (09/12, accord de Sabrina) : luxuryclub229.com/boutique-3d/, **annoncée en haut de `/ina-luxury` par « la porte »** (09/12 : façade qui s'ouvre, bouton dans l'en-tête et la barre du bas, Menu ; blocs `<!--B3D-->`) · `_dist.py` l'inclut **d'office** et s'arrête si la source privée `nebula-apercus` manque (`--sans-boutique-3d` retire tout) · commandes sur le WhatsApp de Sabrina · conseillère qui parle · rue de Cotonou, marche à pas, repères, sortie vers les autres mondes (salon d'Hillary…), qualité adaptée sans chute (FXAA sur Intel), étiquettes 2 048 px devant la zone (09/12, `24f702d0`, détail CONTEXT) · ⏳ ses photos avant/après, ses nouveaux soins visage, les routines INA à revoir, les rappels clientes tous les 30 jours (à trancher), le prix Mobile Money (Mongazi), l'adresse exacte, la fiche Google · **tout : `REFONTE-26-11.md`, `MAINTENANCE.md`, `CONTEXT.md`** | **0167975626** |
| 05 | Saeir Thiam | **Djambar Team** (⚠️ JAMAIS « groupe » — redondant avec « team » ; dire « la maison » / « les pôles ») — pôle **Saeir Thiam Bijouterie** (or/argent/sur-mesure) + comm./événementiel à venir · Cotonou (Agla Gbodjètin) · hub multi-pages évolutif | **LIVE https://djambarteam.com** (domaine final, Cloudflare Pages) · finition complète 23/06 (motion, hero nuit vidéo, formulaire devis→WhatsApp, conversion, ergonomie mobile) · 24/06 « groupe » retiré partout (→ « la maison »/« Cotonou ») · 24/06 **V18** : 11 animations signatures par section (bijouterie) + pôles différenciés (Comm = studio/égaliseur, Événementiel = scène/projecteurs) · **V19 conversion** (FAQ+FAQPage, process 3 étapes, garantie, barre CTA mobile+tel:) · **V20 héros média** (accueil still chaîne d'or Ken-Burns + bijouterie vidéo joaillerie 376 Ko) `?v=20260625b` · reste : **vrais avis + photos sans watermark + fiche Google Business** | 0197967671 |
| 06 | Samelia FAGBOHOUN | **Miss cakes** — pâtisserie artisanale en ligne (gâteaux sur commande) · Cotonou · page unique vitrine + catalogue commandable | **LIVE https://miss-cakes.pages.dev** (Cloudflare Pages, skill `nebula-site`) · motion spectaculaire (drips glaçage, CTA AA raspberry) + **une animation signature DIFFÉRENTE par section `?v=20260624c`** (hero parallax, engagements ligne dorée, La maison clip+unfold, créations en perspective, galerie scatter, éditorial Ken-Burns, avis slide+étoiles, commander poussière de sucre, contact tampons, CTA confettis) + **boutons Liquid Glass** (verre raspberry/vert/givré, AA) + **police texte Bricolage Grotesque** (ex-Jost/Hanken jugés « trop basiques » ; grotesque à caractère) `?v=20260624f` + **VRAIES images câblées** : hero = **vidéo cinemagraph** (cake) + 3 fonds photo (éditorial/CTA/La maison, Nano Banana Pro) · rose poudré + chocolat + crème · formulaire commande→WhatsApp · affiche A4+QR · reste : vrai logo + photos galerie + vrais avis + **confirmer n° WhatsApp** | 2290167748955 (à confirmer) |
| 07 | Ck | **SPEED SHOPPING × WEINKELLER BY CK** — maison « BY CK » à **2 marques/mondes opposés** (la cliente : « deux mondes carrément différents ») · **Speed Shopping** = achat-pour-autrui France→Bénin + colis 2 sens (Cotonou/Paris, bleu) · **Weinkeller by CK** = cave vins/champagnes/spiritueux (Porto-Novo, noir/rouge/or) | **LIVE https://speed-weinkeller.pages.dev** (Cloudflare Pages, skill `nebula-site`, `?v=20260626b`) · concept **hub à 2 mondes + seuil-éclair** (accueil splash façon « match » : éclair central, 1 bouton/côté, sceau CK) — exigence Mongazi « totalement différent » tenue · **Speed** clair/kinetic (Anton, vol France→Bénin animé, 6 catégories, 3 étapes, FAQ+JSON-LD) · **Weinkeller** sombre/cave (Cinzel+Spectral, silhouettes bouteilles SVG, sélection filtrable placeholder « à valider ») · logo Speed détouré, OG×3, affiche A4+2 QR · **n° : Bénin +229 0197158484 (confirmé Mongazi, MÊME pour les 2 marques) + France +33761666887** · **2e passe 2026-06-26 `?v=20260626c`** : **8 CHAMPAGNES RÉELS** (Ruinart/Moët/Veuve Clicquot/Lanson/Nicolas Feuillatte, photos client détourées fond→transparent `_build_bottles.py`, noms+prix) + **3D/animations** = **coverflow 3D** champagnes au hero (perspective, reflets, halo, auto+drag+fiche live) + cartes photo profondeur 3D + poussière d'or · reste : **autres caves Weinkeller (rouges/spiritueux… noms+prix+photos)** · logo Weinkeller défin. · adresses Maps exactes · **facturiers séparés = outil distinct** · **VAGUE 2026-07-01 (`?v=20260701m`, détail `_memoire/conversations/2026-07-01-speed-weinkeller-evolutions.md`)** : Weinkeller = **vrai logo blason** (loader/nav/favicon/OG) + **3 fiches services animées** (Commande spéciale import FR/DE→BJ · Événementiel · Bar à domicile, animations distinctes) + **bannière provenance FR+DE dans le héros** & **carrousel champagnes en bas** + **8 catégories** (Vins/Champagnes/Whiskys/Tequila/Rhum/Gin/Pastis/Vodka, 6 « bientôt »→état vide commande spéciale) + **architecture = drawer DROIT global** ouvert par **bouton brillant à gauche (auto-masqué quand « Parcourir » visible)** + **recherche de boissons** + **pop-up coffrets à chaque visite** (exit-intent+animation) · Speed = refonte 4 services+N.B.+carrousel bas + **typo compacte mobile** + nav sans « Commander » + barre mobile « Appeler » seul · commun = **bruitage de touché** + perf(golddust idle)+révélations distinctes/zone + cibles ≥44 + retrait « à valider/à confirmer » + **bloc légal en pied** (confidentialité/conditions-usage/mentions par marque) + **affiche A4+QR** régénérée (`assets/docs/Affiche_BY_CK_A4.pdf`) · ⚠️ bumps/sync **via Node/Python UTF-8** (jamais PowerShell Get-Content/WriteAllText = mojibake) · **VAGUE 2026-07-02 (`?v=20260701n`, détail `_memoire/conversations/2026-07-02-speed-weinkeller-whiskys.md`)** : catégorie **Whiskys ACTIVÉE** (10 = 4 single malts Lagavulin/Aberlour/BenRiach + 6 cognacs Hennessy/Martell/Rémy/Camus · sous-filtres **Single Malt/Cognacs**) + **Rhum** (Eminente Reserva) — vraies bouteilles Ck **détourées IA rembg** (`_build_whisky.py` isnet 1100px + `_apply_whisky.py` inject idempotente UTF-8) · 3e carte « Nos caves » Whiskies&cognacs · notice en-stock MAJ · QC Playwright (32 bouteilles, 0 err/0 404, détourage sans halo) déployé+vérifié 200 · **Eminente laissé en Rhum ⏳ att. réponse Ck** · **Martell VS(65k)>VSOP(60k) confirmé garder** (Mongazi) · **VAGUE 2026-07-13 (`?v=20260713a`, détail `_memoire/conversations/2026-07-13-speed-weinkeller-catalogue.md`)** : catalogue **60 fiches** (+28 bouteilles détourées rembg) · **2 nouveaux onglets = Cognacs + Apéritifs & liqueurs** (Cognacs sortis des Whiskys→onglet dédié, Whiskys à plat, Ricard→Apéritifs, **Pastis retiré**) · répartition Champagnes 13/Whiskys 15/Cognacs 6/Tequila 8/Rhum 6/Gin 4/Vodka 1/Apéritifs 7, seul **Vins** reste « bientôt » · **Clase Azul Reposado image corrigée** (re-détour) · 6 sans prix « Prix sur demande » ⏳ att. Ck · `_build_newcave.py`+`_apply_cave.py` idempotents UTF-8, `_dist` allégé 5,9 Mo (sources `gallery`/`Wenkeller` exclues) · déployé Cloudflare + vérifié 200 | +229 0197158484 (les 2 marques, confirmé) |
| 08 | HH Design | **HH DESIGN** — **maison d'ébénisterie / mobilier bois noble** à Cotonou (⚠️ PAS immobilier : erreur de 1er brief corrigée le 2026-07-04 via les planches de marque `_partage/inspiration 1..8.JPG`) · meubles bois massif faits main (étagères, bibliothèques, tables de chevet, tables basses, consoles) · bois mindi/acajou, finitions roasted coffee/naturelle/pearl brushed · « L'élégance du bois » / « Créé pour durer, pensé pour vous » | **LIVE https://hh-design.pages.dev** — **REFONTE TOTALE v2 2026-07-04** (crème sable + bois + or vieilli + espresso, **Cormorant Garamond + Archivo**) : hero bois brut Ken-Burns · manifeste espresso 3 piliers · **collection filtrable des VRAIES pièces** (Ayula/Leon/Cancun/Tabasco/Natura/Console) en cartes « spécimen » → **fiche modale** (specs + WhatsApp pré-rempli « commander/sur-mesure ») · bande ambiance · **matières & finitions** (4 échantillons bois) · sur-mesure 4 étapes · contact form→WhatsApp · **vraies photos extraites des planches** (WebP ~250 Ko) · affiche A4 + 2 QR (site+WhatsApp) refaites · QC impeccable+node+captures OK · ⚠️ v1 immobilière (blanc/or/noir Marcellus) OBSOLÈTE · reste : **confirmer n° WhatsApp** + vrai logo + handle IG + adresse Maps + prix | **+229 01 62 68 67 68** (⚠️ à confirmer · issu des planches HH · remplace l'ancien 0167975626) |
| 09 | Au Braisé d'Or | **Au Braisé d'Or** — restaurant **braisé / grillades au feu de bois** à Cotonou (« De Paris à Cotonou ») · **catalogue digital** + traiteur & place des fêtes | **LIVE https://au-braise-dor.pages.dev** · ⚠️ **l'adresse sert le projet Next.js de `experience/`** depuis le 2026-08-12 (Next 14 + TypeScript + Tailwind + GSAP + Swiper + Lenis, pile maintenue par Mongazi), plus `index.html` · ⚠️ **mais `index.html` reste la vérité des données** : `node _outils/_extraire_carte.js` en tire `experience/data/carte.ts`, qu'on n'édite jamais à la main · **53 plats en 9 rubriques** + un **héros des 14 sauces** où l'on commande (un pont vers la fiche de la carte, pas un second moteur) · ⚠️ **le héros lit le `DECO` de `dishes.ts`, pas le dossier** : une photo livrée n'est affichée qu'une fois déclarée · **cinq façons d'avoir un prix** (`p` · `p2` deux tailles · `pMax` fourchette · `paliers` · `p:0` prix sur demande, jamais au panier) + **`choix`** obligatoire à prix égal (attiéké poisson ou viande) · publier = `npm run build` + `cp -r ../assets/docs out/` + `wrangler pages deploy out --project-name au-braise-dor --branch main` · QC `python _outils/_qc.py` **117 verts** + `_qc_partage.py` **36** · ✅ les photos de plats générées par IA sont **gardées, sujet clos** (Mongazi, 2026-08-20) : héritage de ce client, la règle du 2026-08-01 reste entière ailleurs · ⛔ **LE SITE PORTE DEUX NUMÉROS** : `index.html` `2290156057157`, `dishes.ts` (le fichier servi) `22956057157` sans le `01`, rien touché, à trancher · ⏳ la photo de l'attiéké (Mongazi l'envoie) et sa description, vraie photo de la salle, vrais avis, adresse et Maps, logo, réseaux, « gbata » ou « gbotâ » · **tout le détail : `clients/09-au-braise-dor/CONTEXT.md`** | 0156057157 (à confirmer, vs 43 99 29 29 enseigne · ⚠️ **et `dishes.ts` en utilise un AUTRE, sans le `01`**) |
| 10 | Hillary | **HILLARY M. STYL** — maison de couture (monogramme H.M.S) · prêt-à-porter par tailles **+ sur-mesure** · magenta `#E6007E` + encre, Bodoni Moda + Archivo + Manrope | **LIVE https://hillary-m-styl.pages.dev** · **V4 « LA COUPE »** (magenta = sa signature, une animation signature par section) · ⚠️ **on édite `_v4/*`**, jamais `_vitrine_src.html` ni `vitrine.html` : `python _v4/_assembler.py` monte la source et refuse d'écrire si l'un des 18 identifiants du moteur manque, et les morceaux `garde-*` (modale, toucher, moteur) ne sont jamais régénérés · publier = `python3 _predeploy.py` (assembleur, construction, QC, puis `_dist/`) puis `wrangler pages deploy _dist --project-name hillary-m-styl --branch main` (**wrangler 3 global**, `npx wrangler` ne marche plus sur le PC) ⚠️ **si le QC échoue, `_predeploy.py` s'arrête AVANT `_dist/`** : déployer quand même republie l'ancienne version sans un mot · QC `python _qc.py` **192 verts** · **19 pièces, toutes en sur-mesure, toutes avec leur photo** (face et dos qui basculent, héros de 16 diapositives ordonnées en ΔE L\*a\*b\*) · **panier** : délai = la pièce la plus lente, supplément express propre à chaque pièce, aucun prix stocké · commande : **prénom, nom, téléphone et lieu de résidence obligatoires** + ville de livraison · Mobile Money seul, rien n'est payé sur le site · détourage **`birefnet-general`** (isnet efface l'organza), **un processus par photo** · ⛔ « Ensemble Volants » **retiré le 2026-08-27** : fiche fabriquée par Claude le 2026-08-16, doublon de h10 (**six prix identiques = doublon jusqu'à preuve du contraire**) · ⛔ la branche `claude/github-repo-context-nisd2r` est **périmée** (la fusionner supprimerait 30 790 lignes) · ⏳ les **11 mesures de la robe ovale**, la matière de chaque pièce, le sac beige de l'Ensemble Orange, « PRÊT-À-PORTER » encore au héros, les originaux non sauvegardés (`_sources/` ignoré, dépôt public), **l'adresse** (bloque la fiche Google, dossier `GOOGLE-BUSINESS.md`) · **tout le détail : `clients/10-hillary-m-styl/CONTEXT.md`** | **+229 51 37 47 93** ✅ posé et EN LIGNE (`wa.me/22951374793`, donné 2026-08-01 · ⚠️ tester une fois : le dépôt a 2 formats, sinon `2290151374793`) |
| 11 | Angélique AVOCEVOU | **ANGY ART** — **artiste plasticienne** · Cotonou · œuvres contemporaines en relief sur l'identité, la mémoire et le patrimoine africain (scarifications, symboles, masques, textiles) · portfolio + moteur de demande | **LIVE https://angyart.online** (son nom de domaine depuis le 2026-09-10 · Cloudflare Pages `angy-art`, l'origine `angy-art.pages.dev` répond toujours et le `canonical` la déréférence) · portfolio éditorial noir `#0a0a0a` / crème `#f3efe6`, Playfair Display + Public Sans, **son or `#bd9f64`** (`#7e6d3a` sur fond clair) · **aucune bibliothèque** · **aucune image générée** : photos d'atelier réelles, « MISE EN SITUATION » écrit sur les décors montés · **six œuvres nommées par elle, SANS PRIX depuis le 2026-09-05** ⚠️ un prix vivait à quatre endroits (cartel, message WhatsApp, `Offer` du JSON-LD, phrases) et **`llms.txt` n'en porte aucun**, un contrôle le vérifie · **« Ma sélection »** = une liste sans total, un seul message · **créations sur mesure** : 15 questions, le formulaire rédige un message WhatsApp et ne soumet rien · navigation = barre à 6 entrées + WhatsApp, sommaire du héros, bouton « Découvrir » flottant qui **s'ajoute** · **musique EN LIGNE** : WETHU (*Culture Capital*, a remplacé le lofi le 2026-09-10), `<audio loop>` nu, part au premier contact, coupure mémorisée, marque `VER_SON` à part, crédit au pied, licence **tranchée par Mongazi, sujet clos** · ⚠️ **assets `immutable` un an : bumper `?v=` à chaque modification d'`app.css` ou `app.js`** · ⛔ **ne pas remettre le grain plein écran** (`mix-blend-mode` fixe) · publier = **`python clients/11-angy-art/_publier.py`** (récupère `main`, QC, `_dist`, déploie, **purge le cache de zone**, vérifie ce qui est servi) ; une session distante ne peut pas publier · QC **244 verts** · ⏳ photos des œuvres seules, adresse, vrais avis, tester le numéro, et à trancher : l'obfuscation d'e-mail de Cloudflare (illisible sans JavaScript) et les tranches de budget du formulaire · **tout le détail : `clients/11-angy-art/CONTEXT.md`** | **+229 01 52 00 64 90** (⚠️ à tester une fois : 8 et 10 chiffres coexistent) |
| 12 | Kanel KOTY | **CAREASY 229** : location de véhicules avec ou sans chauffeur · Bidossèsi, Abomey-Calavi · bleu clair luxe, FR + EN · **proche de Mongazi : site OFFERT, jamais facturé**, il sert de preuve à filmer | 🟢 **vague A EN LIGNE le 29/11 : https://careasy229.pages.dev** (`noindex`) · salle d'exposition 3D au défilement (`monde.js`), chargement « le contact », 12 véhicules, 6 pages · ✅ passe du 30/11 publiée · ✅ **passe du 02/12 PUBLIÉE (`fb7d30c5`)** : boucle 3D dédoublée corrigée (45 → 54 i/s), échelle réelle par vue, plus de colonnes dans les voitures, profondeur, `?v=20261202a` · reprendre par « 🔴 REPRENDRE ICI » du `CONTEXT.md` · ⚠️ lot lourd (détourage, `construire.py`) **au premier plan, un par appel** · publier = `python _outils/distribuer.py` (⛔ jamais `cp -r site _dist` : adresses propres) puis `wrangler pages deploy _dist --project-name careasy229 --branch main --commit-dirty=true` · ⚠️ bumper `?v=` à chaque JS ou CSS · ⏳ vague B = son espace d'administration (Supabase `careasy`), vague C = conditions, FAQ, anglais, SEO, avis · ⏳ de Kanel : 8 prix, caution, 24 h ?, options, contrat, adresse et Maps, photos des 9 véhicules sans photo · **tout : `clients/12-careasy-229/CONTEXT.md`** | +229 01 67 21 11 32 |
| 13 | Dylan NGOMBE | **DANY CODE STUDIO** : maison de production créative, réalisateur, cadreur, monteur vidéo (⚠️ pas un développeur ; ⛔ plus de « Cotonou » sur son site, sa demande du 25/12) · **proche de Mongazi : site OFFERT, jamais facturé**, il sert de preuve à filmer | 🟢 **EN LIGNE le 02/12 : https://danycode.pages.dev** (`noindex` jusqu'à sa validation) · voyage 3D **« Dans l'objectif »** : on traverse les anneaux de sa caméra (diaphragme qui s'ouvre), 5 gestes Cadrer, Éclairer, Tourner, Monter, Livrer avec SES photos et vidéos, puis 3 portes (artistes, marques, particuliers) et « Coupez ! » · « On tourne américain, partout » · FR + EN · demande composée → WhatsApp, sur devis · musique de studio Pixabay (« Vintage Trap Beat », -12,7 LUFS) + bruitages Pixabay au glissé (projecteur), au toucher (déclencheur), au clic (bip REC) · photos agrandies 2x par IA (visages regardés) · QR + affiche A4 et **deux cartes de visite** (la maison, la sienne ; ⚠️ son numéro personnel jamais dans git) dans `assets/docs/` · QC `python _outils/qc.py` **154 verts** (serveur `_outils/servir.py 8795`) · publier = `distribuer.py` puis `wrangler pages deploy _dist --project-name danycode --branch main` · ⚠️ vidéos hors git (`preparer.py videos`) · ⏳ ses originaux 4K, ses clips finis, liens Instagram/YouTube/LinkedIn, accord écrit des personnes · **tout : `clients/13-dany-code/CONTEXT.md`** | +229 01 96 74 34 61 |
| 14 | Maryse Djikpeto (amie de Mongazi, **payante**) | **MARYSE** : bougies parfumées de bien-être, savons décoratifs, parfums · Cotonou · signature **« Les douceurs d'intérieur »** (⛔ plus « Maison de senteurs ») · **luxe chaleureux** (crème, ivoire, beige, caramel, taupe, chocolat, champagne : SA demande écrite du 13/12) | 🟡 **APERÇU EN LIGNE : https://apercu.maryse.pages.dev** (`noindex` ; la production `maryse.pages.dev` reste vide exprès ; dernier déploiement `f2cf5ff0`, 18/12) · **SES VRAIES BOUGIES** : Douce Vanille, Évasion Passion, Nuit Divine, chacune en **deux verres** (givré + couvercle bois 12 000, transparent 7 000 : « même parfum »), Coffret 3 bougies 30 600 (nom à lui demander), en **3D photoréaliste** d'après SES photos (`python _outils/produits.py`, galeries et mesures de l'étiquette dedans ; verre transparent sur fond noir : `verre_sur_fond`) · **18/12 : ses photos de studio partout** (les mauvaises retirées, piliers de « La maison » refaits), **plus de 3D au défilement** (héros et vitrine à la hauteur de l'écran, une seule scène posée dans l'écran regardé, l'autre garde sa photo ; ses notes sortent seules), **la conseillère vient à vous** (bulle à 5 s, produit regardé 8 s, après un ajout, en bas de page ; quatre au plus, « × » la fait taire) · **+ bougie personnalisée SUR DEVIS** (`perso.js`), ⛔ aucun prix affiché · savons et parfums : encore des exemples · jazz lounge Pixabay (**MP3 hors git**) · QC `python _outils/qc.py` **169 verts** (serveur `_outils/servir.py 8796`) + détecteur de design à 0 · publier = `distribuer.py` puis `wrangler pages deploy _dist --project-name maryse --branch apercu` (jeton dans `secrets/cloudflare.env` ; **`main` seulement quand tout est réel et validé par elle**, et repasser `og:image` et `og:url` sur maryse.pages.dev) · ⚠️ bumper `?v=` (`20261218b`) · ⚠️ la 3D attend ses images et ses shaders AVANT de remplacer le dessin 2D · ⚠️ détourage : repli sans quota `BrianCassidy/birefnet-background-removal` · affiche A4 + QR et `og.jpg` refaits le 18/12 · **50 000 F : 20 000 payés le 12/12, 30 000 à la livraison** · ⏳ Nuit Divine : rose et deux mèches (3D) ou ni l'une ni l'autre (ses photos du 18/12) ? · confirmer Évasion Passion transparente et Nuit Divine givrée, **son nom de domaine** (16/12 : `marysebougies.com` conseillé, rien d'acheté, 30 000 F puis 20 000 F/an ; le jour de `main` il remplace maryse.pages.dev partout, affiche et QR compris), son avis sur l'aperçu, ses prix par quantité (minimum, délai), le nom du coffret, contenances, photos des savons et parfums (en « Document ») · **tout : `clients/14-maryse/CONTEXT.md`** | +229 01 66 36 44 44 |
| 15 | Eliézer Avoce (« Tupac », ami de Mongazi) | **PCS. · PRIVATE CLOTHING STORE** : vêtements, chaussures, accessoires · Cotonou · noir, blanc, **son rouge `#ff3131`** · Catalogue + QR 50 000 F + 20 000 F / 6 mois | 🟢 **APERÇU EN LIGNE le 24/12 : https://apercu.private-clothing-store.pages.dev** (`noindex` ; la production reste vide, donc affiche et QR à ne pas imprimer) : « le vestiaire privé », un cordon rouge traverse tout, **16 paires construites en 3D** y pendent par des lacets (Mongazi les veut pour toutes), quatre salles (Running, Montantes, Damiers, Basses), portes avec modèles et prix en F CFA, la paire tombe dans le sac en 3D, message WhatsApp avec total · **`_outils/catalogue.json` = noms, pointures, prix, seule source**, puis `python _outils/catalogue.py` · une paire = `_outils/modeles/<id>.py` + `chaussure.py` · contrôles un par un : `qc.py [lot]`, `collisions.py 390\|1440`, `ensac.py`, `fluidite.py`, `voir.py` · serveur `_outils/servir.py 8797` · publier = `python _outils/distribuer.py` puis `wrangler pages deploy _dist --project-name private-clothing-store --branch apercu` · photos de modèle envoyées par Tupac (boutiques en ligne) publiées le 24/12 à la demande de Mongazi, toujours écrites « Photo du modèle » ; à remplacer par ses vraies photos avant la mise en ligne définitive ; elles vivent dans la fiche, sous le bouton, et **pas dans git** · essai « avec la main » à part (`_main/`, `_outils/essai_main.py`, branche `essai-main`), pas chez Tupac tant que Mongazi n'a pas dit oui · ⛔ ni « neuve » ni « authentique », rien d'inventé · ⏳ essai sur un vrai téléphone, validation de la 3D par Eliézer, prix de la Vans Style 36, pointures des deux Sk8-Hi, vraies photos, adresse, réseaux, tester le numéro · méthode : `_knowledge/3d-immersif/PROCEDURE-PRODUIT-3D-EN-PIECES.md` · **tout : `clients/15-private-clothing-store/CONTEXT.md`** | +229 01 66 02 53 12 |

## Produits internes NEBULA (édités par l'agence, pas des vitrines client)

### Boussole — gestion financière du commerçant  *(SaaS vertical n°1)*
- **Ce que c'est** : l'outil qui dit au commerçant ce qu'il **gagne vraiment**. Il encaisse, Boussole calcule (coût de revient, marge, **3 enveloppes** : relance production / charges / bénéfice net) et **lui parle** (avis honnêtes, leçons d'argent, alertes).
- **Cible** : tout commerçant d'Afrique de l'Ouest (nourriture, produits importés, services…). Devise FCFA. Doit rester utilisable **« par un enfant de 5 ans »**.
- **Où c'est** :
  - **prod** `boussole/` → https://boussole-19d.pages.dev (Cloudflare Pages, projet `boussole`)
  - **proto en cours** `boussole/_proto/app.html` + `connexion.html` → preview branche `proto` : https://proto.boussole-19d.pages.dev/_proto/connexion
  - ⚠️ **Tout le développement se fait sur le PROTO** ; l'app prod n'est PAS encore migrée (intégration finale = vague à venir).
- **Direction artistique** : « **ORANGE & NUIT** » depuis le 2026-08-02 — orange signature `#ff8a1e` sur noir chaud `#0a0a0c`, **deux thèmes** (sombre et clair `data-theme="light"`), cartes très arrondies, aplats pleins, boutons pilule. Police Bricolage Grotesque. Toutes les couleurs passent par des **jetons** (`--acc`, `--good`, `--fg` en composantes RVB) : c'est ce qui rend le thème clair possible, dans le CSS **et** dans les couleurs générées par le JavaScript. *(Avant : « verre de nuit » or ambre + émeraude. Le skin Spider-Verse avait été essayé puis retiré le 2026-07-21.)*
- **Publication** : `python boussole/_outils/_build_dist.py` puis `wrangler pages deploy boussole/_dist --project-name boussole --branch main`. ⚠️ `sw.js` (**kill-switch** du service worker) et `_headers` vivent dans `boussole/_deploy/` — ils n'étaient nulle part dans le dépôt avant le 2026-08-02, et un redéploiement les aurait effacés.
- **Charte de couleur des actions** : **or = action primaire** (Enregistrer, valider) · **rouge = destructif uniquement** (Supprimer) · vert = encaisser. Ne jamais mettre un bouton de validation en rouge.
- **Stack** : HTML/CSS/JS pur (aucun build), **Web Audio** synthétisé (aucun fichier son), **Supabase** (auth + table `boussole_proto_etat` en jsonb + RLS — voir `boussole/_proto/etat.sql`), stockage local `sm:state`, PWA offline-first côté prod.
- **Règles Boussole** :
  - **Jamais de données de démo imposées** : l'onboarding propose « mes vraies données » (zéro) ou « explorer la démo » (`SM.meta.demo`).
  - **Toute suppression doit être annulable** (toast « Annuler »).
  - **Aucune animation infinie sous un `backdrop-filter`** (leçon latence 2026-07-21) et **jamais de `transform` sur un écran contenant un `position:fixed`** (leçon FAB 2026-07-25).
  - Édits du fichier via **scripts Python/Node UTF-8**, `node --check` du module inline, puis **suite QC Playwright** avant tout déploiement.
- **QC** : suites cumulatives `qc_v4` → `qc_v9` (données/métier, coffre+coûts, transitions, accueil, salutations+sons, sweep UI mobile+PC). **Toutes doivent être vertes** avant déploiement.
- **Reste à faire** : Agenda · comparateur de 2 périodes · vague 2 des transitions (Bilan-ECG, Stats-constellation, Carnet, Factures, Équipe, Réglages) · exécuter `etat.sql` dans Supabase pour activer la synchro · migration proto → app live.
- Détail complet : `boussole/README.md` + `_memoire/conversations/2026-07-25-boussole-*.md`

### PISTE — vendre des prospects d'entreprise  *(SaaS vertical n°2)*
- **Ce que c'est** : le client dit qui il cherche, PISTE lui livre un **carnet
  de prospects réels**, avec le message déjà écrit pour chacun. Pas un fichier :
  un carnet de travail qu'on ouvre au téléphone, où on appuie, et la
  conversation WhatsApp démarre.
- **En ligne** : https://piste.nebula-agency.online · cockpit `#/cockpit` ·
  carnet client `#/carnet/<jeton>` · reçu `#/recu/<jeton>`
- **Qui achète** : celui qui vend AUX commerçants (grossiste, assureur,
  fournisseur, banque, agence). ⚠️ **Pas les partenaires NEBULA.**
- **Le barème** : **100 F la fiche, 250 F maximum tout compris.** Quatre
  suppléments qui valent exactement 150 F réunis (numéro testé +60 · pas de
  site +40 · dirigeant +30 · message écrit +20). Minimum 10 fiches,
  exclusivité 90 jours, livraison 24 h, **MTN MoMo seul**.
- **Le vivier** : 7 817 fiches (Bénin, Togo, Côte d'Ivoire), 18 métiers. Le
  moteur tourne **chaque nuit sur GitHub Actions**, gratuitement.
- **⚠️ La marchandise n'est JAMAIS dans le dépôt** : `allonebiao2/nebula-agency`
  est PUBLIC. Le dépôt garde les outils, Supabase (schéma `piste`) garde les
  données. Les numéros d'aperçu sont **coupés à la source**, pas masqués à
  l'affichage.
- **Les outils** (sur le PC, jamais dans le site) :
  `python piste/_moteur.py --voir|--collecter` · `python piste/_carnet.py …
  --ecrire` · `python piste/_carnet.py --relances` · `python piste/_stock.py`
- **Le contrôle** : `_qc.js` + `_qc_generateur.js` + `_qc_carnet.mjs`, tous
  verts avant déploiement. ⚠️ Ils LISENT le stock et les libellés dans les
  données : ne jamais y recopier un chiffre ou un nom de métier.
- **LE PAIEMENT EN LIGNE (SasPay) EST OUVERT** (2026-09-03) : le site encaisse
  par Mobile Money ou carte, **et livre le carnet tout seul** — `piste-paiement-recu`
  appelle `piste-livrer` dès qu'un paiement est confirmé, à trois heures du matin
  comme à midi. ⚠️ **Il l'appelle, il ne le recopie pas.** La **porte interne**
  (`PISTE_JETON_INTERNE`) ne desserre que le mot de passe du cockpit et le verrou
  anti-force-brute (sinon un inconnu tapant des mots de passe empêcherait un client
  qui a **payé** d'être livré) ; **une porte interne n'est pas une porte dérobée**.
  ⛔ **Un échec de livraison ne fait jamais échouer l'encaissement.**
  ⚠️ **Un moyen de paiement n'est pas un bouton, c'est une hypothèse dans tout
  l'entonnoir** : le numéro Mobile Money était obligatoire pour tout le monde, la
  route `#/merci` où SasPay ramène le client **n'existait pas**, et les étapes
  disaient « envoyez une capture » au-dessus d'un bouton Payer.
  ⚠️ **Lien de paiement ≠ session de checkout** : le lien est réutilisable à
  montant fixe, la session est à usage unique au montant de la commande — seule
  la seconde relie un paiement à une commande. La page « Liens de paiement » du
  tableau de bord reste vide, c'est normal.
  ✅ **Vérifié sur les 61 réseaux** : Bénin (MTN/Moov/Celtiis), Togo (Mixx/Moov/
  Togocel, **pas de MTN**), Côte d'Ivoire (MTN/Moov/Orange/Wave/Djamo), tous en XOF.
  ⚠️ Minimum **200 XOF**. ⚠️ **Les listes de leur API sont paginées et le `limit`
  est ignoré** : 61 réseaux annoncés, 20 rendus — vérifier `count` et `next` avant
  de conclure.
  ⛔ **LE PREMIER PAIEMENT RÉEL N'A PAS EU LIEU** : c'est le seul essai qui prouve
  le dernier maillon, celui qui relie une notification à une commande.
  ⛔ **L'ANCIEN CHEMIN EST SUPPRIMÉ** (dépôt à la main + redirection WhatsApp) :
  il n'y a plus qu'un seul moyen de payer. ⚠️ **La redirection WhatsApp faisait
  sortir le client du tunnel juste avant qu'il paie** ; WhatsApp reste comme
  moyen de nous joindre, pas comme étape. ⚠️ **Le filet n'est plus le client qui
  envoie sa capture, c'est Mongazi qui regarde le tableau de bord et le
  journal** — dit avant de le faire.
  Détail : `piste/PAIEMENT.md` et `_memoire/conversations/2026-09-03-piste-paiement-en-ligne.md`.
- **Source de vérité : `piste/PRODUCT.md`**, 88 décisions.

### MON BÉNIN — l'expérience du pays  *(objet éditorial, pas un SaaS)*
- **Ce que c'est** : « pas un site sur le Bénin, **un voyage au Bénin qui dure
  sept minutes** ». 8 stations dans l'ordre réel de la latitude, de la **Porte
  du Non-Retour (km 0)** au **fleuve Niger (km 617)**, sur une échelle de 700 km.
  Le défilement est la route, l'anneau du coin est **gradué en kilomètres**.
- **La règle qui fait tout** : **un verbe d'interaction DIFFÉRENT par lieu**
  (tenir, remonter, choisir, pagayer, frotter, descendre, attendre, arriver).
  Si une interaction pourrait être copiée-collée ailleurs, elle est à refaire.
- **Le refus fondateur** : la référence de Mongazi (« GLOBETROTTER ») a un bouton
  **« HASARD »**, donc c'est un catalogue. Ici **l'ordre des lieux EST le sens**,
  et rien ne se tire au sort.
- **Où** : `benin-mon-pays/` · `python benin-mon-pays/_qc.py` (**107 contrôles**),
  `_voir.py` (planches 390 + 1440, à REGARDER), `_logo.py` + `_logo_png.py`,
  `_images.py`.
- **LA MARQUE (2026-08-11, demandée par Mongazi) : le CONTOUR DU BÉNIN rempli
  du DRAPEAU**, traversé par la ligne des 700 km, point d'or au km 0, sept
  graduations. Le méridien gradué d'avant est retiré. ⚠️ Contour **Natural
  Earth 50 m, domaine public** (geoBoundaries est en CC BY : un logo se recopie
  partout, il ne peut pas traîner un crédit) · couleurs **lues sur le fichier
  officiel** (`#008751` `#fcd116` `#e8112d`, bande verte à **40 %**) · la ligne
  est **prolongée et arrêtée par la découpe du pays**, sinon elle s'interrompt
  au milieu du jaune · ⚠️ **PIÈGE : `filter: invert(1)` dans la barre rendait
  le vert MAGENTA** (légitime tant que la marque était monochrome) → la petite
  marque est **remplie, sans contour ni ligne**, et un contrôle lit le `filter`
  calculé · **un seul favicon** désormais · l'**image de partage porte la
  marque** · PNG rendus par **Playwright** (cairosvg inutilisable ici).
- **CE QUE MONGAZI DOIT APPORTER : `benin-mon-pays/CE-QUE-TU-DOIS-APPORTER.md`**
  (2026-08-11). ⚠️ **Les 8 photos en ligne sont vraies mais EMPRUNTÉES**
  (CC BY / CC BY-SA, crédit obligatoire, en paysage) : ce ne sont pas nos
  images. Ordre conseillé : les 2 photos de la Porte, une voix sur ce lieu,
  puis l'accord écrit des 5 artisans.
- ⚠️ **Le bouton annonçait « Les onze lieux » pour 8 sections** (les 11 sont
  décidés, pas construits) : corrigé le 2026-08-11, et **un contrôle vérifie
  que le mot et le nombre concordent**. Même famille que la jauge qui
  contredisait son étiquette.
- **LIVE : https://mon-benin.pages.dev — UNE SEULE ADRESSE** · projet
  Cloudflare Pages `mon-benin`, **branche `main` uniquement** · publier =
  `python benin-mon-pays/_dist.py` puis déployer `_dist` sur `main`
  · ⚠️ **le site a longtemps répondu à DEUX adresses** (`dev.` et la
  production, qui elle rendait 404) **et n'en nommait aucune** : ni `canonical`
  ni `og:url`. Mongazi : « il est censé y en avoir une seule ». Les 9
  déploiements `dev` sont supprimés. **Pour essayer, le QC et un serveur local,
  jamais une deuxième adresse en ligne**
  · **le portail avance TOUT SEUL** (6,2 s) avec 4 garde-fous, et **ne
  télécharge aucune ambiance** en tournant (380 Ko non demandés)
  · **le héros porte la PHOTO du lieu** (`-po.webp`, `_photos_portail.py`, qui
  **vise un poids** et non une qualité), et le contraste du titre est mesuré
  **sur les huit lieux**, pas sur un seul
  · ⚠️ **BÉNINÉO = agence de tourisme** (`@mybenineo`), partenaire possible et
  première halte naturelle ; **ses photos ne sont sur aucun disque** et **rien
  d'elle n'est publié sans accord écrit**
  · **premier écran sous 320 Ko**, donc les 3 s en 3G sont tenues par
  construction · ⚠️ un agent non navigateur reçoit **403** sur `*.pages.dev`
  (filtrage de bots) : vérifier avec un vrai `User-Agent`.
- **13 décisions prises par Mongazi le 2026-08-10** : nom **MON BÉNIN** +
  « sept cents kilomètres » · **départ à la Porte** · cible **diaspora
  afro-descendante** · **bilingue FR/EN dès la sortie** · **11 lieux** (les 8 +
  Porto-Novo « retourner », Grand-Popo « mêler », Dassa « compter ») · photos
  **sous licence à chercher** · **sons générés (WaveSpeed)** · voix **plus tard**
  · haltes **oui, Mongazi demande l'accord des 5 artisans** · annuaire **en objet
  SÉPARÉ, même identité** · **cap sur les Vodun Days de janvier**.
- ✅ **WaveSpeed FAIT de l'audio** (vérifié 2026-08-10) : 342 modèles audio sur
  979. Le bon pour une ambiance est **`mirelo-ai/sfx-1.6/text-to-audio` avec
  `ambience: true`**, le SEUL qui boucle sans couture, à **0,01 $ la seconde**.
  Les 8 ambiances de Mon Bénin ont coûté **0,64 $**. (Moins cher :
  `sonilo/v1/text-to-sfx` à 0,002 $/s, mais aucune garantie de boucle.)
- ⚠️ **Le son généré est une MATIÈRE, pas un document.** Une ambiance fabriquée
  présentée comme « le bruit de Ganvié » est le même mensonge qu'une photo
  générée du lieu. C'est **écrit dans le pied de page** de Mon Bénin, et un
  contrôle le vérifie. À remplacer par de vrais enregistrements.
- ⚠️ **Toujours mesurer un son généré, jamais l'écouter de confiance** : 8
  fichiers de taille identique (débit constant) peuvent être 8 fois le même.
  Comparer les MD5 **et** le profil spectral. Vérifier le **raccord de boucle**
  (début contre fin) et **normaliser les niveaux** : bruts, l'écart entre deux
  ambiances atteignait un facteur 15.
- ⚠️ **L'annuaire d'entreprises (« un Google My Business béninois, ultra stylé »)
  est un SECOND objet**, pas une couche du voyage : un parcours linéaire de 11
  lieux ne porte pas 5 000 fiches. **Note due à Mongazi** : ce que perdrait PISTE
  (100 F la fiche, exclusivité 90 j) contre ce que gagnerait l'annuaire.
- ⚠️ **Les km sont des latitudes converties**, pas des distances routières
  (Cotonou→Malanville fait ~730 km par la route et casserait l'échelle).
- ⛔ **Aucune image générée d'un lieu réel.** En attendant les photos, le site est
  un **atlas dessiné** (relevés SVG qui se tracent), fini en l'état.
- **Couche « haltes » conçue mais PAS ouverte** : l'unité est « quelqu'un qui
  fabrique quelque chose, dans un endroit », donc une coiffeuse et un parc
  national sont le même objet ; un commerce apparaît à sa **latitude réelle** et
  **la position ne s'achète pas**. Les 5 artisans déjà clients sont les premières
  haltes naturelles, **mais il faut leur accord écrit**.
- **Règle des éléments fixes, née ici** : un **instrument flottant ne recouvre
  jamais du texte** ; seules les **bandes de bord** en ont le droit, et elles
  doivent être **vraiment opaques** (vérifié en photographiant, pas en lisant le
  CSS). Réserver une marge ne suffit pas : un `fixed` est ancré au viewport.
- Détail complet : `benin-mon-pays/CONTEXT.md`

### MA LETTRE À… · la lettre digitale  *(produit interne, ex-MINUIT, ex-LE PLI · **nom tranché le 2026-10-16**)*
- **Ce que c'est** : une enveloppe cachetée qu'on ouvre à l'heure dite. L'acheteur écrit (ou **la plume**, l'agent,
  écrit avec lui : un savoir-faire par occasion dans `_shared/savoirs.ts`, des retouches, banc `_banc_plume.mjs`),
  choisit l'heure, paie, **envoie le lien lui-même** ; le cachet dort jusqu'à l'heure du téléphone de qui la reçoit,
  puis s'allume. « Ma lettre à Afi ». Code : **`malettre/`** (ex-`lepli/`, renommé le 2026-10-16).
- 🟢 **EN LIGNE DEPUIS LE 2026-10-21 : https://malettre.nebula-agency.online** (Pages `malettre`, schéma Supabase
  `malettre`, 4 fonctions `malettre-*`, webhook SasPay à **son propre secret** `MALETTRE_SECRET_WEBHOOK`).
  ⏳ **Le premier franc réel n'a pas eu lieu.** Détail : `PAIEMENT.md` § 4.
- ⛔ **ZÉRO GRATUITÉ depuis le 2026-10-22** (Mongazi : un essai gratuit « se contourne en changeant de navigateur
  ou de téléphone ») : **La Carte 1 000 F** (7 jours, une photo, notre signature) · Le Mot 2 000 · La Lettre 5 000
  (10 photos, code) · Le Coffret 10 000 · faire-part sur demande **35 000 F** (`faire-part/offre.json`, seule
  source). Les deux grilles (`creer.html`, `_shared/lettre.ts`) changent ensemble, la caisse les compare. **La
  plume (+500 F) est COUPÉE en ligne** (`PLUME_OUVERTE`, note `#plume-coupee`) jusqu'à ce qu'elle écrive APRÈS le
  paiement : le chantier suivant. Détail : `malettre/CONTEXT.md` § « LES PRIX » et « LE 22 OCTOBRE ».
- **Six vagues, FR et EN partout** (`i18n/en.txt`, `_traduire.py`) : langues, lettre 3D, habillage payant,
  vitrine, faire-part ✅ (⛔ fiches des couples dans `faire-part/_couples/`, JAMAIS dans git) ; **la pub** 🟡 :
  le film YouTube **« Minuit pile, pour maman »** (`malettre-minuit` dans `_studio-video/`, 16:9, 60 i/s, 56 s, 3D
  Three.js, voix et musiques de Mongazi) est RENDU : `_studio-video/out/MaLettreA-Minuit-pile-YouTube.mp4`.
  ⛔ Pas publiable tant que la plume est coupée (il la vend). Les six compositions `malettre-*` du 21 finissent
  désormais sur « Dès 1 000 F », voix à enregistrer. Accueil : `_accueil_src.html` → `python
  malettre/_build_accueil.py` (jamais `index.html`). **Les ouvertures 3D** (`malettre/RITES.md`, `malettre/rites/`, `python malettre/_rites.py`) :
  18 ouvertures, 9 mécaniques (portes plein écran, rideau, feu d'artifice, lanternes, lettre pliée…), trois au
  moins par occasion (`rites/carte.json`), puis la lettre S'ÉCRIT ; démonstration `python malettre/rites/_demo.py` ;
  l'ouverture de l'occasion incluse partout, les « grandes » à +1 000 F ; reste le constructeur, le serveur, la
  caisse ; rien de déployé.
- **Contrôles, tous verts avant toute publication, UN PAR UN** (à plusieurs, ou Chrome ouvert, le PC manque de
  mémoire et un faux échec ressemble à un défaut) : `_qc.py` (284) · `node --experimental-strip-types
  malettre/_qc_caisse.mjs` (382) · `_qc_accueil.py` (322, FR + EN) · `_qc_langues.py` (52) · `_qc_faire_part.py` (83).
- **Publier** : `python malettre/_dist.py` puis `wrangler pages deploy malettre/_dist --project-name malettre
  --branch main`. ⛔ Jamais le dossier entier. Une fonction : `npx -y supabase@2 functions deploy <nom>
  --project-ref xukduhqqfzogisoimhyo --use-api`, depuis `malettre/` (`--no-verify-jwt` pour `-paiement-recu` et
  `-lettre`). Le relais `_relais.js` (`_dist/_worker.js`) porte `/l/*` et pose les en-têtes. ⛔ **Supabase sert
  tout HTML en `text/plain` + `sandbox`** : le relais rend leur type à NOS pages. ⚠️ `lettre.html` est à 68
  octets de son seuil (61 440).
- **La vitrine** : GSAP 3.13 servi d'ici après le premier écran, la nuit des lettres, fonds `_fonds.py`, musique
  `_son.py` (⛔ MP3 hors dépôt, licence Pixabay), logo `_logo.py`, Commissioner « flair », bruitages Web Audio
  **lus dans `creer.html`** : depuis le 22, **un clic de verre fin** (synthèse modale, choisi à l'oreille parmi
  trois matières). Premier écran < 320 Ko.
- ⛔ **Pièges qui ont déjà mordu** : `</script>` et U+2028 écrits par un acheteur tuent la page (`_injecter.py`) ·
  on ne stocke JAMAIS le HTML du navigateur · le prix ne vient jamais du navigateur · NEBULA n'écrit jamais à la
  destinataire, pas de deuil tant qu'il n'est pas relu · au téléphone, un élément trop large **dézoome** · un décor
  3D invisible prend le doigt (sonde sur page NEUVE) · **un décor qui est son propre déclencheur ScrollTrigger se
  mesure PENCHÉ** (les timbres se levaient 389 px trop tard : `depuis()` compte par `offsetTop`) · **`to()`
  depuis la pose déjà peinte fige une animation** (la nuit : `fromTo`) · l'erreur « Blocked a frame with origin
  null » en ligne vient du script anti-robots de Cloudflare, pas de nous.
- ⚠️ **Le 22, la box de Cotonou n'atteignait plus `188.114.96.3` ni `.97.3`**, les adresses que Cloudflare donne à
  ce domaine (PISTE est sur d'autres). Vérifier par `curl --resolve malettre.nebula-agency.online:443:172.67.129.33`.
- ⏳ **Ce qui attend Mongazi** : **le premier franc** (1 000 F, La Carte) · la commission SasPay, qui relit le deuil
  · acheter `malettre.app` ou non · faire lire les exemples · regarder le film, et les voix anglaises s'il veut la
  version EN · faire-part pour novembre ·
  critères d'arrêt : le 1er décembre, ou huit semaines après la mise en ligne (16 décembre).
- **Tout le détail** (le récit LE PLI recopié intégralement) : `malettre/CONTEXT.md`.

### LE STANDARD — l'agent WhatsApp des clients  *(produit interne, 2026-08-28)*
- **Ce que c'est** : celui qui décroche. Un client écrit sur le WhatsApp d'une
  maison, l'agent répond avec **la carte réelle de cette maison**, prend la
  commande, prévient le patron, et **passe la main dès qu'il ne sait pas**. Les
  onze vitrines finissent toutes sur « écrire sur WhatsApp » : c'était le seul
  maillon que personne n'avait automatisé.
- **Où** : `whatsapp-agent/` · `python whatsapp-agent/demonstration.py` (le voir
  travailler, garde-fou compris) · `simuler.py <maison>` (lui parler) ·
  **`installer.py`** (l'assistant : deux numéros, un jeton, et c'est branché) ·
  `_qc.py` (**171 contrôles**, sans clé et sans réseau) · `serveur.py` = le webhook.
- **QUATRE CANAUX, et le choix compte** : ⚡ **Whapi.cloud** branche le WhatsApp
  ORDINAIRE du client en scannant un QR code — ni vérification d'entreprise, ni
  Phone Number ID : c'est le chemin qui met un commerçant de Cotonou en ligne le
  jour même. ⚠️ **Ce n'est PAS l'API officielle** : abonnement mensuel par numéro
  et **WhatsApp peut suspendre un numéro qui automatise par ce chemin** (un
  restaurant qui perd son numéro perd son carnet d'adresses) → pilote oui,
  définitif non. ⚠️ **Whapi ne signe pas ses appels** : poser `WA_WHAPI_SECRET`
  et le recopier dans les « custom headers » (`X-Nebula-Secret`), sinon
  l'adresse du webhook suffit à faire parler l'agent d'un client — le serveur le
  crie au démarrage. · **Meta Cloud API** = l'officiel, à livrer. · **Twilio** =
  le bac à sable. · **console** = les essais.
- ⚠️ **Ce n'est PAS Vendora.** `boutique-ia/` est le SaaS des commerçants qui
  s'inscrivent ; LE STANDARD sert les **clients NEBULA qui existent déjà**, dont
  le catalogue vit dans leur propre dossier.
- **LA RÈGLE FONDATRICE : le catalogue n'est jamais recopié, il est LU** dans le
  fichier qui fait autorité sur le site (`carte.ts` chez Au Braisé d'Or, `PIECES`
  chez Hillary), par un lecteur de littéraux JS/TS qui **n'exécute aucun code**.
  La maison change un prix sur son site, l'agent change le jour même. ⚠️ Preuve
  arrivée toute seule le jour de l'écriture : `main` a retiré une pièce
  d'Hillary, l'agent est passé de **20 à 19 sans une ligne modifiée**, QC vert.
- ⛔ **LE GARDE-FOU DES PRIX, et c'est lui qui rend le kit livrable** : une
  consigne dans un prompt n'est pas un contrôle. Le code **relit chaque réponse
  avant l'envoi** et bloque tout montant que la carte ne porte pas. ⚠️ Le montant
  est **ATTACHÉ au plat nommé dans la même phrase** — mesuré, vérifier un total
  nu ne vaut rien chez un restaurateur (**90 %** des montants ronds sont une
  addition possible de la carte, contre **2 %** chez Hillary). D'où la règle
  « nomme l'article que tu chiffres » dans le prompt. Blocage = le client reçoit
  une phrase honnête, le patron reçoit **le message bloqué en entier**.
- **Les cinq façons d'avoir un prix** sont toutes portées (simple · deux tailles
  · fourchette · barème à N crans · prix sur demande) : la carte du Braisé d'Or
  les utilise toutes, et les aplatir faisait encaisser 1 000 F une glace à 2 500.
- **Stack** : Python, **aucune dépendance hors `anthropic` et PyYAML** (HTTP,
  webhooks, signatures, base : bibliothèque standard) · SQLite par numéro ·
  **`claude-sonnet-5`** (règle maison : jamais Opus sur du texte client) · socle
  mis en cache, l'heure posée **après** la coupure · trois canaux (Meta Cloud
  API, Twilio, console).
- **Ses lecteurs servent aussi LA BOBINE** (vidéos tirées du catalogue) : `Article.photo` (2026-11-02) garde la photo que le site nomme.
- **Ajouter un client = deux fichiers** : un `lecteurs/<client>.py` (~60 lignes)
  et une fiche `maisons/<client>.yaml`. ⚠️ **Aucun prix dans une fiche** — le QC
  le refuse : un prix recopié est une deuxième vérité.
- ⚠️ **La fenêtre de 24 h** : répondre à un client est toujours permis,
  **prévenir le patron ne l'est pas toujours**. Hors fenêtre il faut un modèle
  pré-approuvé par Meta — pas fait. L'escalade est journalisée et gardée en base.
- ⛔ **RESTE À FAIRE, et ça bloque la mise en ligne** : **le numéro d'Au Braisé
  d'Or** (le dépôt en porte deux, l'enseigne un troisième — fiche **vide
  exprès**, le serveur refuse de démarrer et dit ce qui manque) · le numéro qui
  reçoit les alertes par maison · **le premier appel réel au modèle** (le
  conteneur d'écriture n'avait pas de clé) · vocaux et images (passés à un
  humain, pas transcrits).
- **Coût** : une conversation de dix messages ≈ **16 F CFA** cache chaud,
  **33 F** cache froid. Conversation de service Meta gratuite jusqu'à 1 000/mois.
- Détail : `whatsapp-agent/README.md` et
  `_memoire/conversations/2026-08-28-standard-whatsapp.md`

### NEBULA VOIX · les agents vocaux qui appellent  *(produit interne, lancé le 2026-11-04)*
- **Ce que c'est** : des agents vocaux IA qui décrochent et appellent au Bénin, puis en Afrique, pour prendre des rendez-vous et vendre. Le service est revendu aux structures qui cherchent des téléconseillers. L'objectif de Mongazi : « l'agence n°1 des appels au Bénin ».
- **Où** :
  - le code est dans le dépôt **PRIVÉ** `allonebiao2/nebula-voix` (sur le disque `C:\Users\USER\nebula-voix`), créé et poussé le 2026-11-05 ;
  - **le plan** est dans `nebula-voix/docs/PLAN.md` ;
  - la recherche et la grille des 85 fonctions sont dans `_documents/nebula-agency/voix/`.
- **Prototype « Awa »** (`coeur/standardiste.py`, LiveKit Agents 1.8.10, Claude Sonnet 5.5, Deepgram Nova-3 et Aura-2 Agathe) : il lit la carte RÉELLE par les lecteurs de LE STANDARD, passe chaque phrase au garde-fou des prix avant la voix, annonce l'IA, inscrit l'opposition au registre et écrit les numéros en +229 01. Essayé à la voix le 2026-11-05. LiveKit Cloud est branché, et l'essai se fait sur agents-playground.livekit.io.
- ⛔ **La loi d'abord** :
  - aucun appel automatisé à un particulier sans accord préalable prouvé (Code du numérique, art. 245 et 332) ;
  - autorisation de l'APDP pour envoyer la voix à l'étranger (art. 391) ;
  - SIM box interdite (art. 248).
- **Clés** : `secrets/deepgram.env`, `livekit.env`, `cloudflare.env` (CLOUDFLARE_AI_TOKEN). Toutes ont été rangées depuis le presse-papier de Mongazi, sans être affichées.
- **Pour le produit**, le clonage de voix passe par Chatterbox (MIT). VoiceStudio/OmniVoice est sous CC-BY-NC : réservé à STELLA, assistant personnel et dernière vague.
- Détail : mémoire `project_agent-vocal-numeros-benin`, et `_memoire/conversations/2026-11-05-nebula-voix.md`.

### LE MONDE · les lieux en 3D  *(produit interne, nom provisoire, 2026-11-12)*
- **Ce que c'est** : des commerces visitables en 3D à la première personne, dans le navigateur, d'abord au téléphone. **Premier lieu : le salon d'HILLARY M. STYL**. Objectif de Mongazi : « GTA 6 et Call of Duty », « 100 000 dollars », faire ACHETER.
- **EN ARRIVANT : lire `monde/REPRENDRE-ICI.md`, section « ÉTAT DU 2026-11-16, 7 h »** (complète à elle seule : quoi relancer, la prochaine action exacte, les commandes pour refaire les vidéos, la carte du code, les pièges), puis **`monde/A-FAIRE.md` § G** et **`monde/VAGUES.md`** (chaque demande avec ses mots ; ⚡ toute nouvelle demande y entre aussitôt). La consigne de qualité : `monde/PROMPT-FABLE.md` (7 critères notés sur des captures, aucune question, rien d'acheté).
- 🔴 **LE CAP (Mongazi, 2026-11-16)** : ✅ **(G1) expositions NETTES** et ✅ **(G2) Hillary SEULE** faits le 2026-12-02 (+ un **accueil guidé** : elle appelle au comptoir puis explique la visite) · ⏭️ (G3) **robes en volume, touchables** · (G4) **Hillary plus animée** · (G5) **Hillary qui VEND**.
- **État au 2026-12-02** : ✅ **VALIDÉ PAR MONGAZI (« J'adore », commit `31933bb`, déploiement `cf9b072e` = la référence à ne pas casser)** · 🟢 **EN LIGNE https://salon-hillary.pages.dev** (`noindex`, pour le partager à Hillary ; publier = `python monde/_construire.py --partage` puis `wrangler pages deploy monde/_dist --project-name salon-hillary --branch main --commit-dirty=true` ; ⏳ sa preuve écrite d'accord à déposer) · local : `python monde/_servir.py --sans-construire` → QC `python monde/_qc.py` **74/74** (`?visiteuses` fait revenir les clientes). Finesse adaptative (2x l'écran visé), **MSAA coupé** (30 → 55 i/s sur l'Intel HD 5500), photos 2048 px à la demande (`img-hd/`, `_outils/photos_hd.py`, ⚠️ pièces DÉTOURÉES : l'alpha s'agrandit à part ; ⏳ 23 en Lanczos à refaire en IA). Avant : personnages en vidéo, marche, rendu de film, soleil par la vitrine, wax, splat prêt (Spark, `?monde=`). ⚠️ Les affiches du mur ont grandi : le décor est à recuire (184 maillages cuits sur 200).
- ⚠️ **Les vidéos des personnages ne sont PAS dans git** (Hillary est une personne réelle) : les refaire par les commandes de `REPRENDRE-ICI.md` § F. ⚠️ **Claude Code tue le serveur** dès que la session est en pause et que la mémoire manque : le relancer à chaque reprise.
- ⛔ **Catalogue LU dans la vitrine** (`_construire.py`), jamais recopié · ⛔ **rien d'inventé** · ⛔ **aucun visage réel sans accord écrit** (Hillary : parole de Mongazi dans `_partage/…/hillary/ACCORD.md`, preuve d'elle à déposer avant la mise en ligne) · ⛔ **une robe 3D générée est validée par Hillary pièce par pièce**, la fiche garde la vraie photo · photos d'Hillary dans `_partage/**/hillary/` (exclu de GitHub).
- ⚠️ Ce PC : 8 Go, UN seul travail lourd à la fois (un navigateur de test, OU un détourage, OU Blender) · quota gratuit ZeroGPU de quelques minutes par jour · Epic et Unreal désinstallés · Treg (« OpenRouter des outils ») analysé : **pas maintenant** (`_knowledge/treg-decortique.md`).

### LA BOBINE · l'éditeur vidéo  *(produit interne, 2026-11-02)*
- **Ce que c'est** : le montage vidéo dans le navigateur, PC et téléphone. Mongazi veut « exactement CapCut, renommé » :
  on vise ses **familles de fonctions** et son **modèle payant** (`_knowledge/capcut-decortique.md`), avec **notre code,
  notre design, nos ressources**. ⛔ Rien de CapCut n'est repris.
- **Où** : `labobine/` · 🟢 **EN LIGNE https://labobine.pages.dev** (Pages `labobine`, 2026-11-02, export réel vérifié
  en ligne) · ⏳ domaine `labobine.nebula-agency.online` à brancher par Mongazi (Pages → Custom domains).
- **Vagues 1, 2 (et 2 bis) et 3 faites** (montage ; images clés, couleur, fond vert, masques ; 15 effets, 17 stickers, rythme et calage, lecture à l'envers, LUT `.cube`, export GIF et son seul ; IA **sur l'appareil** : Whisper, MediaPipe, débruiteur, LUFS) · QC `node labobine/_qc_modele.mjs` puis `python labobine/_qc.py` dans un vrai Chrome (`--sans-ia` si le PC manque de mémoire) · publier = `python labobine/_dist.py` puis `wrangler pages deploy labobine/_dist --project-name labobine --branch main`.
- **Vidéo depuis le catalogue du commerçant** (2026-11-02) : bouton de l'accueil, ou lien non listé `#catalogue/hillary-m-styl` · `#catalogue/au-braise-dor`, lu **à la source** par les lecteurs de LE STANDARD (`labobine/_catalogues.py`, refait à chaque publication) · 3 styles, calé sur la musique, projet retouchable · ⛔ numéro jamais deviné (Au Braisé d'Or : vide).
- **Règles** : le verrou est à l'export (gratuit = filigrane, 720/1080p, 30 i/s ; Pro = sans filigrane, 4K, 60 i/s) ·
  `estPro()` toujours faux jusqu'au paiement Mobile Money (vague 4), aucune porte dérobée · **un seul moteur de dessin**
  pour l'aperçu et l'export · les fichiers restent sur l'appareil (IndexedDB).
- **Vague 4 (comptes, Pro 1 500 F/mois · 12 000 F/an, SasPay, nuage du montage) : base et fonctions INSTALLÉES le 2026-11-02, interface encore cachée (`OUVERT = false`)** · reste : secret du webhook SasPay (Mongazi), ouverture · ✅ **les e-mails de connexion du projet partagé partent par Resend** depuis le 2026-11-02 (`connexion@nebula-agency.online`, en français avec le code de 8 chiffres ; avant, Supabase n'écrivait qu'à l'équipe, Boussole comprise) · `labobine/INSTALLER-COMPTES.md`.
- Détail, vagues 2 à 5, pièges : `labobine/CONTEXT.md`.

### LE MONTEUR · l'agent de montage vidéo  *(produit interne, 2026-11-11, nom provisoire)*
- **Ce que c'est** : l'agent IA qui monte **tout type de vidéo**, à partir de rushes ou **sans rush** (juste une
  demande), pour une appli vendue en abonnement. Objectif de Mongazi : « des vidéos qui valent 10 000 € minimum ».
- 🔴 **Il vit HORS de ce dépôt** : dépôt **PRIVÉ** `allonebiao2/nebula-montage` (`C:\Users\USER\nebula-montage`).
  **Lire son `REPRENDRE-ICI.md` en arrivant**, puis `PLAN.md`. Les rushes et rendus de clients ne vont jamais dans git.
- **La chaîne** :
  - lecture : Deepgram mot à mot, plans, visages ;
  - réalisateur Claude Opus 5.5 (plan JSON validé par le code), ou scénariste sans rush (voix Aura-2, images FLUX.2) ;
  - fabrication ffmpeg exacte à l'image, puis banc de 16 mesures ;
  - relecteur Claude qui juge sur planches et corrige.
  **Gemini en secours** si Claude est indisponible. `python _qc.py` (60 contrôles), `python monter.py <projet>`.
- ⛔ **Licences** : aucun code AGPL (OpenMontage, YOLO) ; vérifier les **poids** d'un modèle, pas seulement son code
  (InfiniteYou et MMAudio sont non commerciaux). Recherche : `_knowledge/montage-ia-decortique.md`.
- **Où on en est** : la pub sans rush de MA LETTRE À… est propre (banc 16/16) mais vaut 50 à 150 € (un diaporama).
  Plan en 4 phases :
  1. pub v2 : vrais plans du produit, une héroïne, rythme, titres animés ;
  2. images animées par Wan 2.2 ;
  3. concept et story-board, avec 3 validations humaines en premium ;
  4. l'appli.
  Le calcul GPU pour les clients sera payant.
- ⏳ crédit de l'API Anthropic épuisé (Gemini prend le relais : clé rangée, éprouvée sur `gemini-3.8-flash`) · `gh` accepté, à installer à la reprise · ⏸️ **en pause depuis le 2026-11-12** (Mongazi).

### PUBS VIDÉO IA · les pubs générées pour les commerçants  *(offre, branche ouverte le 2026-11-16)*
- **Ce que c'est** : des pubs vidéo pour TikTok, Reels, statuts WhatsApp et Facebook, **sans tournage** : personnages,
  décors et voix générés (Nano Banana Pro puis Veo 3.1, dans **Google Flow**). **Le produit montré est le vrai**
  (photos ou vidéos du client, incrustées au montage).
- **Qui fait quoi** (Mongazi, 2026-11-16) : le scénario se construit **en conversation, court, d'abord** ; Claude écrit
  le dossier de production quand Mongazi le demande ; **Mongazi génère** les plans et les anime ; **Claude monte** dans
  `_studio-video/`, ultra dynamique (texte animé, dessins SVG, bruitages).
- **Le cerveau de l'offre** : `_memoire/videos-pub/` (`cerveau.md`, `methode.md`, `tarifs.md`, `projets/`).
- **1re pub : « L'AUTRE »** (une dispute de couple à 3 h du matin qui finit sur un catalogue), **en dessin animé 2D**
  (le style d'« Aya de Yopougon », nommé dans les prompts avec « personnages originaux » ; une seule voix par clip) · R0 à R3 et l'image de P02 validées (2026-11-17), **prochaine étape : Mongazi anime P02** (le test) · fiche des
  prompts : https://claude.ai/artifact/GTZdNfrpwPfQXsXNEpLEc5, refaite par `python _studio-video/_outils/pub_fiche_prompts.py` ·
  `_memoire/videos-pub/projets/01-l-autre.md`.
- **Deux consignes de Mongazi** : la pub **ne dit pas** qu'elle est faite avec l'IA ; le **français reste très simple**
  (phrases courtes, mots de la rue). ⚠️ **Sur TikTok, l'étiquette IA reste exigée** pour une voix ou une image IA
  réaliste (sans effet sur la diffusion, d'après TikTok) : à trancher par Mongazi (`EN-INSTANCE`).
- ⛔ Jamais un produit généré présenté comme celui du client, jamais un faux témoignage, aucun visage réel sans accord
  écrit, **le client qui achète sait que c'est de l'IA**, on livre le MP4.
- ✅ **Aucun filigrane visible** sur les générations Flow de Mongazi (vérifié par lui le 2026-11-16, boutique 3D).
- ✅ **Prix validés le 2026-11-16** : **pub modèle 20 000 F** (une histoire fabriquée une fois, déclinée à chaque client ;
  la pub annonce « dès 20 000 F »), **sur mesure 25 000 F (30 s) ou 35 000 F (1 min)**. Inscrits au socle, § 1.4.

### PALABRE · le jeu de cartes de la francophonie  *(produit interne, 2026-10-15)*
- 🔴 **Il vit HORS de ce dépôt** : `C:\Users\USER\NEBULA AGENCY GAME` (coffre Obsidian ET dépôt git local, demandé
  « à part » par Mongazi). **Lire son `CLAUDE.md` et `00 Accueil/REPRENDRE-ICI.md` en arrivant.**
- **En ligne** : https://palabre-4cn.pages.dev (Cloudflare Pages `palabre`). « Le Costaud fait taire le Tchatcheur, le
  Tchatcheur embrouille le Malin, le Malin roule le Costaud » : un duel d'une minute, contre l'ordinateur, contre un ami
  en temps réel (revanche à quitte ou double), en soirée à 3 à 8 téléphones (le Tribunal des mèmes), ou sur le Tour de
  la francophonie. 24 cartes dessinées en vectoriel.
- ⚠️ **Son temps réel passe par le projet Supabase partagé** (canaux broadcast, aucune table) : s'il prend de l'ampleur,
  le sortir de là.
- ⛔ **Mèmes : la phrase, jamais le visage ni la voix**, aucun chef d'État africain, aucune parole de chanson, aucune
  mise d'argent réel sans juriste. Recherche par pays : `reports/Mèmes francophones viraux par pays.md` (dans le coffre).
- ⏸️ **La v1 ne plaît pas à Mongazi** (2026-10-15 : « je veux un jeu de stratégie »). Nouvelle direction **ROYAUMES**
  (temps réel + conquête de la carte de l'Afrique depuis sa vraie ville), **en attente, rien de construit** : lire
  `01 Concept/ROYAUMES · la nouvelle direction.md` dans le coffre avant d'y toucher.

### NEBULA TRADER · agent de trading EUR/USD  *(produit interne)*
- 🔴 **CE PRODUIT A DÉMÉNAGÉ LE 2026-09-23.** Il vit désormais dans un dépôt
  **séparé et privé** : **`allonebiao2/nebula-trader`**, sur le disque
  **`C:\Users\USER\nebula-trader`**. Plus rien de trading n'atterrit ici.
- **Pourquoi** : ce dépôt-ci est **public**, et le trader porte les identifiants
  MT5, la clé privée qui signe les licences, et l'avantage qu'on cherche à
  construire. `secrets/mt5.env`, `secrets/deriv.env` et
  `secrets/nebula-trader-licence.pem` ont suivi.
- **Ce qu'il contient** : l'agent (`trading/`, **219 contrôles**) **et son
  cerveau** (`cerveau/` + `_cerveau/`, **71 contrôles**) : registre des essais,
  scellé des données, cimetière des méthodes mortes, leçons rattachées au code
  qui les impose, tour de nuit, vue d'ensemble.
- **En arrivant là-bas** : `_cerveau/CERVEAU.md`, puis `_cerveau/VUE-DENSEMBLE.md`.
- ⛔ **Rien n'est rentable, rien ne tourne en réel.** Le test d'un an du
  2026-09-18 a montré que LE REFLUX perd chez un vrai courtier ; les chiffres
  flatteurs venaient d'un simulateur non causal. **26 méthodes au cimetière**,
  dont toutes celles qui avaient un jour paru marcher. Les 30 septembre et
  1er octobre, les méthodes 0010 et 0011 et deux exhumations ont été jugées :
  **aucune ne tient** (renvoi : `_memoire/conversations/2026-10-01-recherche-trading.md`).
  Les 1er et 2 octobre, la méthode 0012 a été jugée : elle **ne tient pas** non plus. Une page privée
  d'entraînement, « Trainer of Trader », a été créée (renvoi : `_memoire/conversations/2026-10-02-trainer-of-trader.md`).
  Les 5 et 6 octobre, la méthode 0014, tirée d'une vidéo YouTube, a été jugée : **une seule piste sur l'or**, qui
  passe juste sous le seuil, est mise en démo ; FTMO a été étudié (renvoi : `_memoire/conversations/2026-10-05-recherche-trading.md`).
  Le 6 octobre, la méthode 0015 (profil de volume, vidéo de Casper SMC) et la méthode 0016 (scalping
  EMA 50/200, vidéo de Trade Pro) ont été jugées, puis la 0017 (la 0016 + le profil de volume, idée de
  Mongazi) : **aucune ne tient** ; le scellé EUR/USD 2003-2011 a été ouvert pour la 0016. **Les trois sont
  enterrées le 7 octobre** (Mongazi : « d'accord ») (renvoi : `_memoire/conversations/2026-10-06-recherche-trading.md`).
  Le 7 octobre, la méthode 0018 (breaker block, vidéo de BananaFX) et la méthode 0019 (le breaker + l'EMA 50 + le
  POC, idée de Mongazi) ont été jugées, puis une recherche sur 10 368 combinaisons du breaker (0020) : **rien ne
  tient**, le hasard fait mieux ; le scellé EUR/USD a été ouvert pour la 0018. **Les trois sont enterrées le
  7 octobre** (Mongazi : « oui enterre les trois ») (renvoi : `_memoire/conversations/2026-10-07-recherche-trading.md`).
  Le 7 octobre aussi, la méthode 0021 (HalfTrend + Laguerre RSI + Fibonacci, GBP/JPY, vidéo « 91 % ») a été jugée sur
  26 244 combinaisons : **elle ne tient pas** (aucun finaliste ne confirme), gardée en attente par Mongazi, pas enterrée.
  Puis la méthode 0022 (scalping 15 s, IBLV Trading, Nasdaq à l'ouverture de New York), 4 374 combinaisons : **ne confirme
  pas** selon la règle (S&P 500 négatif), mais un **effet propre au Nasdaq** est visible hors verdict (64 % des combinaisons
  positives en 2022-2026). Un défaut du simulateur (stop sur le prix prévu) a été corrigé, 0021 rejouée sans changement.
  **Nommée « LE PIÈGE DE L'OUVERTURE »** et mise **en démo, conduite par Claude** (D-072) : tâche « NEBULA PIEGE demo »,
  lun-ven 14 h 15 (Bénin), 0,75 % du solde démo depuis D-089 ; arrêt : `schtasks /Delete /TN "NEBULA PIEGE demo" /F`.
  Les méthodes vivantes sont listées dans `_cerveau/PISTES.md` (dépôt privé).
  **Le carnet des démos** (2026-10-07) : https://nebula-carnet.pages.dev, lecture réservée à l'e-mail de Mongazi (RLS,
  table `public.trader_journal` du projet Supabase partagé), Telegram à chaque trade, battement du soir à 23 h.
  Le 8 octobre, après un arrêt brutal du PC, la méthode 0023 (« la boîte de la bougie d'ouverture américaine », Nasdaq et
  or) a été jugée sur 1 296 combinaisons : **elle ne tient pas**, aucun effet hors verdict, **enterrée** le jour même
  (Mongazi : « oui, enterre-la »). Puis sa propre méthode « liquidity in the water » (0024) : 11 planches validées, 102 millions
  de combinaisons, **ne confirme pas**, sa lecture complète est trop rare pour être jugée ; ajustée à sa demande (D-075, imbalance
  non extrême, vierge ou non, couleur libre) : **ne confirme pas non plus**, ses meilleurs gains tiennent dans 5 trades (renvoi :
  `_memoire/conversations/2026-10-08-recherche-trading.md`). Le soir, la méthode 0025 (« le PO3 de la bougie 4 h », vidéo
  Locked In Profits « je n'ai pas perdu un seul jour en 3 mois ») : 3 456 combinaisons, **ne tient pas** ; son calendrier sans
  jour rouge vient de sa gestion (objectifs à 1:0,3, arrêt au premier gain), pas de la méthode ; FTMO simulé (D-076).
  Les 8 et 9 octobre, la méthode de **Tori Trades** (six vidéos, lignes de tendance) : 0026 (M3/M5/M15) puis 0026b, sa version
  complète (4 h à M3, pétrole et platine Deriv) : **aucune ne tient**, le miroir fait mieux en recherche. Un **carnet vivant
  de sa méthode** est à enrichir à chaque nouvelle vidéo : `_cerveau/methodes/tori-trades-sources/CARNET-METHODE.md` (dépôt
  privé) (renvoi : `_memoire/conversations/2026-10-09-recherche-trading.md`).
  Le 9 octobre aussi, la méthode 0027 « les macros ICT » (BananaFX, 9 h 50 / 10 h 50 / 11 h 50 New York) : son jour retrouvé
  (Nasdaq, pas l'EUR/USD qu'il annonce), 144 réglages sur Nasdaq, EUR/USD, USD/JPY : **ne tient pas**, 5 à 21 % d'objectifs
  (même renvoi).
  Le soir, **sa méthode BBLOCK (0029)** a été jugée (D-081, D-082) : **elle ne tient pas**, ni unité par unité ni en unités
  combinées ; ULTIME METHOD (0028) est en pause. **Test à l'aveugle D-083 en cours dans Trainer of Trader** (60 figures, il
  trade lui-même, compte prop firm simulé). **Scanner BBLOCK en direct (D-084) : ARRÊTÉ le 2026-10-14**
  par Mongazi (« on avait déjà conclu que ça ne servait à rien »), tâche « NEBULA BBLOCK alertes » supprimée ; son journal de
  signaux est resté vide (un bug d'écriture), donc aucun test en avant. **D-085** (les entrées de Tori avec sa ligne de
  sortie) : ne tient pas (même renvoi). Le 14 octobre, **sa méthode « CDS + EMA 13/50 » (0030, D-086)**, Nasdaq et S&P 500
  en M5 : sa vente du 7/10 retrouvée à la bougie près, 256 versions jugées, **ne tient pas** (aucune positive après frais,
  pas mieux que le hasard dans la tendance) ; **enterrée** le jour même (Mongazi : « hasard donc on l'enterre ») (renvoi : `_memoire/conversations/2026-10-14-recherche-trading.md`). Le même jour, la méthode 0031 « la double structure » (Benjamin Deleuze, vidéo de 54 min, forex, 28 paires, M30 à H4) : ses trois trades retrouvés, sa méthode telle quelle et 189 réglages jugés (D-087) : **ne tient pas** (20 % de gagnants, un peu mieux que le hasard mais négative après frais) ; **enterrée** le jour même (24 méthodes au cimetière). Puis **le portefeuille FTMO (D-088)** : VWAP or + LE PIÈGE + ORB rejoués ensemble, 10 000 parcours FTMO de 24 mois par réglage ; conseillé les trois à 0,75 % par trade (+1 970 $ par mois en moyenne sur 100 000 $, +1 222 $ si l'avantage est divisé par deux), mais une grosse part vient de la règle du jeu de FTMO, pas des pistes ; **D-089** : les trois en démo ensemble à 0,75 % depuis le 15/10 (ORB relancée), suivies dans le carnet (onglet « Les trois ensemble ») et par **NOVA** sur Telegram : le robot @Nova_de_nebula_bot sert aussi aux partenaires ; **depuis le 2026-10-20 son webhook arrive sur NOVA (Cloudflare)**, qui remet le reste au Bureau (le Bureau avait perdu `NAFF_TG_SECRET` et refusait tout en 403), et un garde GitHub la repose toutes les 15 min. **Les démos se relèvent seules** (tâche « NEBULA reprise ») : `_cerveau/lecons/15-une-demo-doit-se-relever-seule.md` (dépôt privé).
  Le 15 octobre, la méthode 0032 « l'OPR de 15 h 30 » (OlinVest, boîte de la bougie 15 min de 9 h 30 New York, entrée au
  retour) : **ne tient pas**, **enterrée** (25 méthodes au cimetière) ; sa **cousine « au marché », L'ÉLAN DE 15 H 30**,
  confirme sur 2022-2025 mais c'est une époque, **gardée à côté sans démo** ; face à FTMO (D-091) : 0,5-0,75 % par trade,
  jamais 1 % (renvoi :
  `_memoire/conversations/2026-10-15-recherche-trading.md`). Le soir, **sa méthode ADR (0033, daily cycle + TDI)** :
  ses exemples retrouvés, 36 288 puis 3 888 réglages sur 7 majeures (D-092, D-093) : **ne tient pas**, ni seule ni avec
  le TDI ; garder la nuit rapporte moins ; **son envers** (0033c, D-095, vrai ordre stop ou au marché) **ne tient pas non
  plus** ; gardée en attente par Mongazi (même renvoi).
  Le 20 octobre : les trois en démo s'appellent **LE TRIO** (D-099) ; la **0034** (QQE MOD) **ne tient pas** (D-096) ;
  le 21 la **0035** (SuperTrend + QQE) **ne tient pas** non plus (D-097 : mieux que le hasard, perte quand même) ; la **0036 « breakout & retest
  des quarts »** (méthode de Mongazi, 58 752 réglages, D-100) **ne tient pas** (aucun réglage positif, finalistes sous le hasard,
  aucun FTMO viable ; **enterrée le 21**, cimetière à 26)
  (renvoi : `_memoire/conversations/2026-10-20-trading-reprise-nova-quarts.md`).
- ⛔ **Aucun chiffre de trading annoncé sans rejeu par le moteur de l'agent.**
  Cette règle vaut partout, y compris dans une conversation tenue ici.
- **Le périmètre de RECHERCHE s'est élargi** le 2026-09-30, sur décision de
  Mongazi : 28 paires, le S&P 500 et le NAS100. **Aucun ordre réel.**
- ⛔ **LE TRIO EST COUPÉ le 2026-11-04** (Mongazi : « plus de TRIO, ce sera juste pour la nouvelle Triple EMA ») :
  les tâches « NEBULA VWAP demo », « NEBULA PIEGE demo », « NEBULA ORB demo », « NEBULA reprise » et « NEBULA CARNET
  battement » sont **supprimées**, aucune position n'était ouverte. **Plus aucune démo ne tourne sur ce PC.** Le code
  reste dans `trading/live/` (dépôt privé). ⚠️ **Mongazi trade à la main sur le même compte démo** (ses ordres sont
  dans l'historique MT5, magic 0). Le compte sert désormais à **sa méthode 0037 « Triple EMA (TES) »** (EMA 5/13/50
  en M5) : détecteur écrit, ses 11 trades retrouvés, **10 planches à valider une à une**, rien de calculé ; ses alertes
  viendront sur une **application installable sur son iPhone** (pas Telegram), après les 10 planches.
- ⏳ **Trois décisions attendent Mongazi** (`_cerveau/DECISIONS.md`) : le seuil
  des séries perdantes, qui fait passer le critère réel de 50 % à **66,2 %** ·
  la date et le chiffre d'arrêt du projet · le plafond mensuel de dépense.
- Historique jusqu'au 2026-09-18 : `_memoire/conversations/2026-09-1*-nebula-trader*.md`.
  Le déménagement : `_memoire/conversations/2026-09-23-cerveau-trading.md`.

## Infrastructure — où tourne quoi (2026-08-02)

| Ce qui tourne | Où | Notes |
|---|---|---|
| Les 12 vitrines et outils | **Cloudflare Pages** | un déploiement est un **instantané complet** : ce qui manque sur le disque disparaît du site |
| **Bureau des partenaires** | **Render** (`srv-d9nni7e7bikc73c9oksg`) + **Supabase** (schéma `naff`) | Railway a fait disparaître l'app le 2026-08-01, données de prod perdues |
| Le domaine des partenaires | relais Cloudflare Pages `nebula-partenaires` | change d'origine sans toucher au DNS |

⚠️ **UN SEUL PROJET SUPABASE PORTE TROIS PRODUITS** (vérifié 2026-09-03) : la référence
`xukduhqqfzogisoimhyo`, région `eu-central-1`, **affichée sous le nom `boussole`** dans le
tableau de bord. Elle contient le schéma **`piste`** (10 tables), le schéma **`naff`** du
bureau des partenaires (16 tables), **`public.boussole_proto_etat`**, et depuis le 2026-10-21 le
schéma **`malettre`** de MA LETTRE À… (4 tables, 4 fonctions `malettre-*`) : **quatre produits**. Le nom du projet ne
dit donc pas ce qu'il contient. ⛔ **Si ce projet est mis en pause, les trois tombent
ensemble** — et les deux autres projets du compte (`cercle`, `allonebiao2@gmail.com's
Project`) sont déjà en pause, donc ça arrive. ⚠️ Un **jeton d'accès** Supabase est lié au
**compte**, pas à un projet : `supabase.com/dashboard/account/tokens`.

⚠️ **Railway est abandonné** (exige une carte). ⚠️ **Le VPS Hostinger `72.61.103.56`
n'appartient plus à Mongazi** (certificat au nom de `api-preprod.normly.fr`) : ne jamais y
toucher. ⚠️ **L'auto-déploiement Render ne marche pas** (dépôt branché par URL publique) :
`POST /v1/services/{id}/deploys`. Clés dans `secrets/` : `render.env`, `supabase.env`,
`nebula-affilies.env` (miroir des variables du service), `cloudflare.env`.

⚠️ **10 SITES SUR 15 N'ONT PAS DE `_headers`** (mesuré le 2026-09-04, fichiers **et**
en-têtes servis) : ni `X-Frame-Options`, ni HSTS, et **aucun cache sur les assets** —
Cloudflare Pages sert alors `max-age=0, must-revalidate` sur tout, donc les 31 images
d'Hillary sont revalidées à chaque visite sur la 3G de Cotonou. En ont un : Djambar, Miss
cakes, Angy Art, Boussole, PISTE. ⚠️ **Les deux réglages vont ensemble** : poser
`immutable` sur `/assets/*` gagne le cache **et rend obligatoire le bump du `?v=`** à
chaque modification d'un asset — l'ajouter à un site qui ne versionne pas ses images
**crée** le piège du cache périmé. ⛔ Rien n'est corrigé, **Mongazi tranche** : c'est un
déploiement vers dix sites clients. ✅ **Luxury Club 229 en a un depuis le 2026-09-05** :
en-têtes de sécurité + cache d'**une heure** sur `/assets/*` — **pas `immutable`**, parce que ce site
ne versionne pas ses images. Gabarit : `clients/11-angy-art/_headers`, détail dans
`_memoire/RESTE-A-FAIRE.md`.

**Les robots des IA sont autorisés** sur les 4 domaines depuis le 2026-08-02. Cloudflare les
bloque **par défaut** ; le réglage `ai_bots_protection` n'existe nulle part dans le tableau de
bord, il faut `PUT /zones/{zone}/bot_management` avec un jeton portant `Zone · Bot Management`.
À vérifier sur **chaque nouveau domaine**.

## 🟢 OÙ ATTERRIT LE TRAVAIL — règle absolue, toutes machines

**Tout finit dans `main`, sur `github.com/allonebiao2/nebula-agency`. Il n'y a pas d'autre
endroit.** Que la session tourne dans le terminal de Cotonou, sur le téléphone de Mongazi ou
sur claude.ai/code, le travail n'existe que lorsqu'il est **dans `main`**.

⚠️ **Claude Code sur téléphone et sur le web travaille sur une branche `claude/…`.**
Cette branche **n'arrive jamais dans `main` toute seule**. Le 2026-08-02, neuf branches
s'étaient accumulées, dont une qui portait **toute la refonte des commissions** : sans un
coup d'œil au hasard, personne ne l'aurait su.

### Ce que fait CHAQUE session avant de se terminer

1. `git fetch origin && git merge origin/main` — **récupérer `main` AVANT de fusionner vers
   lui.** `main` bouge pendant qu'on travaille, c'est le piège n° 1 de ce dépôt.
2. `git diff --stat origin/main..HEAD` — rien d'étranger au chantier ?
3. **Fusionner dans `main` et pousser.** Si la session ne peut pas (sandbox), elle **le dit
   explicitement** à Mongazi, avec le nom de sa branche.
4. **Dispatcher la mémoire**, comme d'habitude : `_memoire/conversations/[date]-[sujet].md`,
   le journal, le `CONTEXT.md` du client, `_memoire/lecons.md` si on a appris quelque chose,
   et cette page si une règle change. Voir « RÈGLE AUTOMATIQUE — MÉMOIRE ET DISPATCH ».
5. **Redéployer** ce qui est concerné (voir « Infrastructure »). Un `git push` ne déploie
   **rien** tout seul, ni sur Cloudflare Pages ni sur Render.

### Au DÉBUT de chaque session, en une commande

```bash
python scripts/rapatrier.py
```

Il dit **d'abord si `main` local est en retard sur `origin/main`**, puis liste ce qui traîne
sur les autres branches, dit si la fusion passerait sans conflit, et signale celles qui
touchent du sensible (contrat, socle commercial, `server.py`, `_worker.js`, `secrets/`, ce
fichier). Avec `--fusionner`, il rapatrie.

⛔ **`git fetch` se fait AVANT de travailler, pas avant de pousser.** Le 2026-08-27, le PC de
Cotonou a refait de zéro les six photos de sauces d'Au Braisé d'Or — images, deux outils
neufs, correctif du QC — alors que le travail dormait dans `main` depuis la veille, poussé
en 7 commits depuis le téléphone, **à partir des mêmes photos sources au bit près**. Le
script excluait `origin/main` de son inventaire et répondait « ✅ Rien ne traîne ».
⚠️ **Une session du téléphone pousse DIRECTEMENT dans `main`** : « rien ne traîne sur les
branches » ne veut pas dire « je suis à jour ». Une branche oubliée coûte une fusion, un
`main` en retard coûte le travail refait deux fois.

⚠️ **Ne jamais fusionner en bloc sans regarder.** Certaines vieilles branches ressusciteraient
des fichiers obsolètes : celle de mai 2026 renommerait le site en `v7`, une autre rajouterait
une configuration Fly.io abandonnée. Le script montre, l'humain tranche.

## Bureau des partenaires — la bibliothèque de documents (2026-08-03)

**Les 10 PDF que tout partenaire doit avoir sont rangés DANS LA BASE, en base64**,
jamais sur le disque : celui de Render s'efface à chaque déploiement, et c'est ce
qui avait tué les deux anciens PDF (référencés en base, fichiers disparus).

Pour en publier un nouveau, ou une nouvelle version : poser le fichier dans
`nebula-affilies/assets/docs-partenaires/` et **changer sa version** dans
`DOCS_PARTENAIRES` (`server.py`). Sans changement de version, `publier_documents()`
ne rejoue rien. Il ne touche jamais un document ajouté à la main depuis le cockpit
(marqueur `url = 'nebula:socle'`).

⛔ **UN BUMP NE PUBLIE RIEN TANT QUE RENDER N'EST PAS REDÉPLOYÉ** (et Render ne se
redéploie pas au push). Mesuré le 2026-09-11 : la base portait encore les dix PDF
du 3 août alors que trois sessions de septembre avaient bumpé manuel, contrat et
guides, et le commit du contrat 1.5 avait remplacé son PDF **sans** bumper sa date.
Publier = bump + push + `POST /v1/services/srv-d9nni7e7bikc73c9oksg/deploys`, puis
**relire `naff.documents`** (colonne `filename` = la version) : c'est la base qui
prouve, pas le code. En une commande : **`python scripts/verif_documents.py`**
(version et MD5 de chaque document en base contre le dépôt, sortie 1 si l'un est
en retard). Pour décider d'un bump, comparer le **texte** des deux PDF, pas leurs
octets : `_memoire/apprentissages/2026-09-11-prouver-une-publication.md`.

⚠️ **`00-SOCLE-COMMERCIAL` et `01-AVIS-DE-RECRUTEMENT` restent INTERNES** : ils ne
vont jamais dans la bibliothèque des partenaires.

⚠️ **Supabase, dans tout code qui parle à la base** : `prepare_threshold = None`
est obligatoire avec le pooler (port 6543), y compris dans un script d'un soir.
Et **une connexion par requête HTTP**, jamais une par fonction : une connexion
coûte 1,3 s, contre une microseconde sur SQLite. C'est ce qui donnait l'écran noir.

## Quand un site s'affiche « tout cassé », sans style (2026-08-04)

**Cloudflare a mis une erreur en cache À LA PLACE d'un fichier.** C'est arrivé
à PISTE : la feuille de style répondait `200`, bon type, bonne taille, et son
contenu était `error code: 502`. Nos fichiers portent `Cache-Control: immutable`
pour un an, donc l'erreur était servie pour un an.

```bash
python scripts/purger.py --verifier     # regarde le CORPS des fichiers servis
python scripts/purger.py                # vide le cache des 5 hôtes
python scripts/purger.py piste          # un seul site
```

⚠️ **Un 200 ne prouve rien**, il faut lire le corps. ⚠️ **Comparer l'origine
`*.pages.dev` et le domaine** désigne le cache en trois secondes. ⚠️ Les
fichiers compilés de PISTE portent une **marque de déploiement** dans leur nom
pour qu'une erreur en cache ne survive jamais à une publication : à reprendre
sur les autres sites s'ils subissent la même panne.

## 🔴 REPRENDRE UNE SESSION
⚡ **DEPUIS LE 2026-11-20, LE CAP EST LE CHEMIN À SUIVRE** (Mongazi : « je veux que tu diriges tout, moi je serai celui qui appliquera et corrigera »). Il vit dans le **dépôt PRIVÉ `C:\Users\USER\nebula-cap`** (jamais recopié ici : il porte des données personnelles) : **lire son `REPRENDRE-ICI.md` EN PREMIER**, avant toute autre chose. Gelés par ce cap : Palabre, LE MONDE, LE MONTEUR ; le trading est mis de côté (pas enterré).

**Lire `_memoire/REPRENDRE-ICI.md` en premier.** Il dit où on en est, ce qui bloque,
et par quoi commencer. Mis à jour à chaque fin de session importante.

**Tout ce qui attend tient dans `_memoire/EN-INSTANCE.md`** (Mongazi, 2026-11-11) : points à
reprendre, améliorations possibles par outil, projets en instance, vagues futures. Une ligne par
point avec son renvoi. ⚡ Toute session qui laisse quelque chose en suspens **l'y ajoute avant de
finir**, et retire ce qu'elle a terminé.

**Ce qu'on fabrique pour un client vit dans `_memoire/TRAVAUX.md`**, en vagues de 3 au plus, une à la fois
(Mongazi, 2026-11-25). **Rien n'y est jamais bloqué** : on avance avec ce qu'on a. La page est construite par
`python scripts/travaux.py` (source `_memoire/travaux.json`, commandes `voir`, `ajouter`, `livrer`, `rang`) ; Mongazi
ajoute avec **`/vague <client> : <travail> ; …`** et change l'ordre avec **`/rang <travail> <position>`**. À lire en arrivant.

## Force de vente & partenaires (chantier 2026-07-30/31)
- **Source de vérité des prix et des règles : `_documents/nebula-agency/vente/00-SOCLE-COMMERCIAL.md`.**
  En cas de différence avec un autre fichier, c'est lui qui a raison.
- 13 documents + 2 outils HTML + 9 PDF dans `_documents/nebula-agency/vente/`
- **L'escalier** : on entre TOUJOURS par le Catalogue à 50 000 F, jamais par la Vitrine.
  Un commerçant méfiant dit oui à 50 k, pas à 150 k. Puis Vitrine, puis Outil métier.
- **Abonnement : 20 000 F / 6 mois, modifications comprises** (remplace les 15 000 F partout)
- **GRILLE UNIQUE ET DÉFINITIVE (2026-08-02)** : **30 %** sur chaque vente · **40 %** dès que
  ses ventes **+ celles de ses filleuls directs** atteignent **3** dans le mois. Rien au-dessus.
  Le taux s'applique à TOUT le mois et **repart à zéro le 1er** : les 40 % se regagnent
  chaque mois
- **Récurrent : 20 % de chaque abonnement**, soit 4 000 F par client et par semestre,
  **À VIE**, même après le départ du partenaire. Ne compte pas dans le palier. C'est la
  contrepartie de la non-sollicitation de 24 mois (contrat art. 11.2)
- **Sans paiement, le site du client est COUPÉ au 8e jour** (7 jours de courtoisie, puis
  hébergement + sécurité interrompus, données gardées 6 mois · contrat art. 6.2 bis).
  Frais de réactivation 5 000 F, sans commission. Le partenaire relance une semaine avant
  l'échéance : c'est un fait technique qu'on annonce, jamais une menace qu'on brandit
- **Contrat partenaire en version 1.5** (2026-09-11) : **NEBULA transmet au partenaire des
  contacts à appeler** (art. 3.5). ⚠️ **Obligation de MOYENS, écrite comme telle** : aucune
  quantité, aucune fréquence, aucune qualité promise, et un mois sans contact transmis
  **n'est pas un manquement** ; chercher ses propres prospects reste la mission du
  partenaire (art. 3.1). **La commission ne bouge pas** (art. 3.6, taux plein, NEBULA ne
  prélève rien). Un contact transmis est **à ce partenaire 60 jours** et à personne d'autre
  (art. 7.6) ; **un contact qui refuse n'est retransmis à personne** (art. 7.7). Ces listes
  sont des **données personnelles qui restent celles de NEBULA** : jamais communiquées, pas
  même à un filleul, jamais versées dans une application tierce, détruites à la fin du
  contrat, détournement = **faute grave** (art. 14.6). ⛔ **CÔTÉ NEBULA, LA RÈGLE QUI NE SE
  VOIT PAS : une fiche sous exclusivité PISTE (90 jours, payée) NE SE TRANSMET PAS** à un
  partenaire — ce serait reprendre d'une main ce que l'autre a vendu, et le client de PISTE
  ne s'en apercevrait qu'en apprenant qu'on a déjà appelé son prospect. Écarter avant
  d'envoyer. **La 1.5 n'enlève rien** : le préavis de l'art. 6.7 ne joue pas, un partenaire
  en 1.4 signe la 1.5 sans formalité
- **Version 1.4** (2026-09-03) : cosigné pour NEBULA par **Romaric DJANKAKI**, responsable du
  réseau partenaires, soit **trois signatures pour deux parties**. Un partenaire encore en 1.1 doit recevoir un préavis écrit de 30 jours
  avant toute baisse de barème (art. 6.7). ⚠️ **Aucun taux ne baisse de la 1.2 à la 1.4** : le
  préavis n'a pas lieu de jouer. ⚠️ **La signature de Romaric est FACULTATIVE** dans
  `_build_pdf.py` : son cadre reste vide tant que le fichier n'est pas là, et l'absence de
  l'une n'empêche jamais de produire l'exemplaire de l'autre
- ⛔ **Le contrat partenaire ne parle que de TROIS offres** : **Catalogue Digital**,
  **Vitrine**, **Outil métier**, plus le QR Code Google Review. L'article 4.4 dit « les
  offres du tableau de l'article 4.1, **et elles seules** », et l'Outil s'ouvre après
  **3 ventes et en binôme**. ⚠️ **Aucun logiciel édité par NEBULA n'est nommé dans le
  contrat** (Mongazi, 2026-09-02 : « dans le contrat ya rien qui concerne boussole et autre
  bordel ») : le « et elles seules » suffit, et nommer les produits obligerait à un avenant
  à chaque nouveau logiciel. Le socle §8 garde la seule exclusion que Mongazi avait posée
  lui-même, Boussole
- **Frais de réactivation : 5 000 F**, chiffrés au contrat (art. 4.1 et 6.2 bis). **Aucun
  frais si le client règle pendant les 7 jours de courtoisie.** Ils ne rapportent rien au
  partenaire : c'est ce qui lui ôte tout intérêt à laisser un client tomber
- ⚠️ **LA SIGNATURE DE MONGAZI NE VA JAMAIS SUR GITHUB.** Le dépôt est public et
  `pdf/*.pdf` y est versionné. L'image détourée vit dans **`secrets/signature-mongazi.png`**
  et le PDF signé dans **`pdf/signe/`**, tous deux ignorés par git. Le PDF **vierge** reste
  versionné, et les deux se superposent au millimètre (le marqueur est un commentaire HTML,
  donc le creux garde la même hauteur). Fabrication :
  `python _documents/nebula-agency/vente/_build_pdf.py`
- ⛔ **Détourer une signature ne se fait PAS au rembg** : rembg cherche une silhouette, or
  un trait d'encre sur du papier se sépare par sa **couleur**. Seuil sur la teinte bleue
  (`B - R`) = alpha continu, les traits gardent leur délié. ⚠️ **On ne cherche pas la
  feuille** (le carrelage est aussi clair qu'elle), on cherche l'encre. ⚠️ **Le sens se
  REGARDE** : les deux rotations se fabriquent, se posent sur un damier et se comparent à
  l'œil ; l'axe principal est dominé par l'envolée finale et ne dit pas la ligne de base
- ⛔ **AUCUNE COMMISSION DE RÉSEAU, à aucune profondeur.** Un parrain ne touche **rien** sur
  ses filleuls : leurs ventes comptent seulement dans son **seuil de 3**. « Personne ne gagne
  d'argent sur le dos de personne » est littéralement vrai
- ⛔ **QUATRE DOCUMENTS À L'ANCIENNE GRILLE SONT EN QUARANTAINE** dans
  `_documents/nebula-agency/_obsolete/` (2026-09-10) : brochure partenaire, guide de lancement,
  deck de 14 diapositives et son export PDF. Ils annoncent **STARTER 25 % · SILVER 30 % ·
  GOLD 35 %**, une **commission de réseau de 10 % (N1) et 5 % (N2)**, un abonnement à
  **15 000 F** et les **sept rangs cosmiques**. Une diapositive entière (« Le pouvoir de l'effet
  réseau ») promet « 90 000 F de plus sans effort supplémentaire ». ⛔ **Ne jamais les envoyer**,
  ils promettent un revenu qui n'existe pas et donnent au programme l'allure d'une pyramide.
  ⚠️ **Ils ne sont pas réparables** : leurs diapositives sont des images, sans source dans le
  dépôt. Les remplaçants à jour sont `01b-ANNONCE-PUBLIQUE`, `02-MANUEL-DU-PARTENAIRE` et le
  simulateur. Détail : `_obsolete/README.md`
- ⚠️ **Le partenaire ne vend QUE les offres du tableau 4.1** : Catalogue, QR Code Google Review,
  Vitrine, Outil sur mesure. **Fiche Google Maps et Avatar IA n'en sont pas** et traînaient
  encore dans le kit partenaire (retirées le 2026-09-10) et dans `SERVICES` du portail
- ⚠️ **La relance des renouvellements reste critique** : les clients d'un partenaire parti
  n'ont plus personne pour les relancer. C'est l'automatisation n8n qui porte cette collecte
- Le rôle **superviseur** ne commande plus de barème : la grille unique l'a remplacé, il ne
  reste qu'un insigne
- **Rangs renommés le 2026-08-02** (titres de vraie société, insignes inchangés) :
  Partenaire Junior · Conseiller · Conseiller Confirmé · Conseiller Senior · Chef de
  Secteur · Chef Régional · Directeur Commercial · Directeur Associé · Président Fondateur
- **Versement des commissions : 24 à 72h** après réclamation
- **Barème révisable** avec préavis de 30 jours, sur les ventes futures (art. 6.7) ·
  **le client appartient à NEBULA** (art. 7.4) · **indemnités forfaitaires** en cas
  d'encaissement direct ou de démarchage (art. 8.13)
- ⛔ **Aucun tiret cadratin dans les documents** : ça fait IA et ce n'est pas professionnel.
  Deux-points, virgule, point médian `·` dans les titres
- **Reprise de commission** si un encaissement est remboursé (contrat art. 6.7) —
  sauf si le remboursement vient d'une faute de NEBULA : le partenaire garde alors sa commission
- Vague 1 : **Cotonou, 8 places**, objectif 30 ventes / 90 jours
- Rubrique marketing **« LE SAVIEZ-VOUS ? »** : `_documents/nebula-agency/marketing/`

## 🎨 STANDARD OBLIGATOIRE — toute vitrine, tout client, à partir du 2026-08-01
**Avant d'écrire une ligne de CSS : lire `_memoire/procedure-vitrine/DIRECTION-ARTISTIQUE.md`.**

- ⛔ **DEPUIS LE 2026-11-19, TOUTE RÉALISATION EST UN VOYAGE EN 3D AU DÉFILEMENT** (vertical et horizontal, profondeur, plans Veo joués au doigt), faite pour passer à l'action, unique par client, qui ne fait jamais IA : § 0 bis du document ci-dessus.
- **Une vitrine n'est pas finie quand elle marche. Elle est finie quand elle impressionne.**
  Le QC vert et la beauté sont **deux** critères de sortie, pas un.
- **La phrase d'abord** : ce qu'est ce métier vu de l'intérieur, en une ligne, avec un
  **objet concret** dedans (« une maison de couture, c'est un *fil* qui va du mètre-ruban
  au vêtement »). Toutes les animations sortent de cet objet. Sans phrase, on décore.
- **Une animation signature DIFFÉRENTE par section, tirée du métier.** Si elle pourrait
  être copiée-collée chez un autre client, elle est à refaire.
- **Les 3 choses qui font 80 % de l'écart, et aucune n'est une animation** : la typo
  display à caractère et à gros corps (choisie **par registre de métier**), le **rythme
  alterné sombre/clair** des fonds, et le **vide** qu'on ose laisser. Jamais `#000`/`#fff`
  en fond : une encre, un papier.
- ⛔ **INTERDIT ABSOLU : une photo produit générée par IA présentée comme le catalogue du
  client.** Aucune exception. Ambiance/texture : autorisées. Sans photos → dessin au trait
  animé en SVG + cartes « photo à venir », et le héros prêt à recevoir la vraie photo.
- **Regarder les captures, section par section, en 390 ET 1440**, avant de dire « fini ».
  Six défauts sont passés au travers de 53 contrôles verts sur la vitrine Hillary.
- **Source / construction / livrable** : on édite `_vitrine_src.html`, `_build.py` génère
  `vitrine.html` (**jamais édité à la main**), `_qc.py` doit être vert avant déploiement.
  Gabarits : `_memoire/procedure-vitrine/templates/`.
- **Perf** : `prefers-reduced-motion` · grain figé et une nappe en moins sur téléphone ·
  **aucune animation infinie sous un `backdrop-filter`** · **jamais de `transform` sur un
  écran contenant un `position:fixed`** · **aucune bibliothèque**.

Référence d'exécution : `clients/10-hillary-m-styl/` (direction « LE FIL »).

## Mémoire générale
- Voir _memoire/cerveau.md pour contexte complet
- Voir _memoire/lecons.md avant de commencer un nouveau projet
- Voir _knowledge/ pour les compétences techniques

## Mémoire vivante — Règles importantes
- Après chaque session de travail : mettre à jour _memoire/conversations/ avec un log
- Quand on apprend une nouvelle technique : l'ajouter dans _memoire/apprentissages/
- Quand on change de méthode de travail : mettre à jour _memoire/evolution/methodes.md
- Cette mémoire sert à la fois dans GitHub ET Obsidian

## RÈGLE AUTOMATIQUE — MÉMOIRE ET DISPATCH
Après CHAQUE modification importante ou grande avancée :
1. Créer ou mettre à jour le fichier `_memoire/conversations/[date]-[sujet].md`
2. Dispatcher les infos aux bons fichiers :
   - Nouveau produit → CONTEXT.md du client concerné
   - Nouvelle technique → _memoire/apprentissages/
   - Décision prise → _memoire/decisions.md
   - Modification vitrine → CONTEXT.md du client
3. Commit + push **sans demander** (Mongazi, 2026-12-25), puis le dire en une ligne

Ne jamais terminer une session importante sans avoir sauvegardé.

### `CLAUDE.md` reste sous la limite de Claude Code (2026-09-16)
`CLAUDE.md` est chargé **en entier** au début de chaque session. Au-delà de **150 000
caractères**, Claude Code affiche « CLAUDE.md is over the 150.0k-char limit » et chaque session
démarre avec environ 40 000 tokens de moins. Le 2026-09-16 il en faisait 151 181, dont **73 819
dans trois lignes clients** (Angy Art, Hillary, Au Braisé d'Or) : chaque vague y avait ajouté son récit.
- **Ici, une ligne client ou un produit est un RÉSUMÉ** (2 000 caractères environ, 3 000 au plus) :
  l'adresse en ligne, l'état, la commande pour publier, les pièges qui cassent quelque chose, ce
  qui attend, et un renvoi au `CONTEXT.md`. **Le récit d'une vague va dans le `CONTEXT.md` et dans
  `_memoire/conversations/`**, jamais dans le tableau.
- ⚠️ **Mettre à jour une ligne, c'est la réécrire, pas l'allonger.**
- **Mesurer** : `python scripts/poids_claude_md.py` (il nomme les blocs les plus lourds, sortie 1
  au-dessus de 140 000).
- ⚡ **Au-delà de 140 000, ou dès que l'avertissement s'affiche, on allège SANS DEMANDER**
  (Mongazi, 2026-09-16) : recopier le bloc **intégralement** dans le `CONTEXT.md` concerné,
  **vérifier que chaque morceau d'origine s'y retrouve**, puis seulement le remplacer par un
  résumé. ⚠️ **Relire le résumé contre le dépôt** : la ligne d'Angy Art était en retard sur ses
  propres commits (musique donnée « à déployer », alors qu'elle était en ligne depuis six jours).

## Commandes rapides
- "nouveau client [nom]" → créer dossier + CONTEXT.md
- "checklist [client]" → vérifier avant livraison
- "bilan session" → mettre à jour _memoire/decisions.md
