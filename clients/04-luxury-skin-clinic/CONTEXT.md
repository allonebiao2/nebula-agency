# CONTEXT — LUXURY CLUB 229 (Ahouangnimon Gloria)

> Dossier client : `clients/04-luxury-skin-clinic/`
> Nom officiel du projet : **LUXURY CLUB 229** (anciennement « Luxury Skin Clinic »,
> qui est désormais le nom de l'une des 3 marques).

## Identité

- **Nom du projet** : LUXURY CLUB 229
- **Cliente** : Ahouangnimon Gloria
- **Secteur** : clinique esthétique de luxe, cosmétiques, bien-être
- **Ville** : Cotonou, Bénin
- **WhatsApp** : +229 0167975626 ⚠️ INTOUCHABLE (`2290167975626`)
- **Spécialiste institut** : Mme Sabrina, esthéticienne diplômée
- **Palette** : Blanc nacré · Or `#C9A84C` · Noir profond `#0a0a0a`

## Structure du projet — hub + 3 marques

| Fichier | Rôle | Design |
|---|---|---|
| `index.html` | Hub LUXURY CLUB 229 (+ bouton flottant **Biographie Mme Sabrina** → modal) | Noir & or, luxe |
| `ina-luxury.html` | Catalogue cosmétiques & capillaires | Noir & or |
| `luxury-skin-clinic.html` | Soins & prestations en institut | Blanc clinique + or + menthe |
| `cozy.html` | Hygiène intime & bien-être | Rose poudré + or + blanc |

## Architecture des 3 marques (brief v2 — 2026-05-18)

### INA Luxury — catalogue, navigation + routines préétablies
Catégorie → Sous-catégorie → Produits, **OU** Catégorie → Routine préétablie (clés en main).
Panier multi-produits. Le filtre par préoccupation a été remplacé par **4 routines Visage**
(Hydra · Acné · Éclat/Pigmentation · Boosters) et **2 routines Corps** (Luxury · Skin),
toutes structurées en tiers **Luxury (médicale) en haut + Skin (semi-médicale) en dessous**.
- **Visage** : Gel Nettoyants · Sérums · Crèmes · Masques
- **Corps** : Beauty Bar · Crème corps · Gommage · Huile corps
- **Capillaires** : Shampoing · Après-shampoing · Masque · Sérum · Huile / Beurre
- **Enfant (0-16 ans)** : Gel Lavant · Crème · Crème Lavante
- **39 produits** : 29 fiches complètes (desc, actifs, résultats, INCI, avertissements)
  + 10 nouveaux produits en fiches à compléter (prix « à définir » ou description
  « à venir »). Inclut **INA Luxury Body Butter Baiser Nocturne** (7 000 F / 100ml)
  migré depuis Cozy le 2026-05-24 (l'étiquette officielle est INA LUXURY BODY BUTTER).
- **Corps** entièrement peuplé : Beauty Bar 3 · Crème corps 2 · Gommage 1 · Huile corps 2.
- **Photos produits réelles** en base64 : 34 produits illustrés (Huile Clarté
  ré-ajoutée le 2026-05-24) ; 2 Beauty Bars (Kojic, Milk) sans photo encore (placeholder
  dégradé en attendant). Toutes les images normalisées en **600×800 (3:4), fond blanc,
  JPEG q78** — même canvas, produits centrés, échelle visuelle homogène dans la grille.

### Luxury Skin Clinic — 11 soins & prestations
Design clinique distinct. Soins groupés Visage / Corps / Capillaires / Soin complet.
- Consultation Peau gratuite + Suivi · Soin Oxygène · Soin Glass Skin · Luxury Peel ·
  Gommage Luxury · Luxury Massage · Diagnostic Capillaire · Hair Spa ·
  Soin Activateur de Pousse · Soin Complet VIP.
- Règlement clinique obligatoire (modal « J'AI COMPRIS ✓ ») avant toute réservation.
- Alerte RDV 24h sur chaque soin · acompte 5 000 F · badges « Réalisé par Mme Sabrina ».
- 1 questionnaire intégré (Consultation Peau gratuite) → envoi WhatsApp.
- **Diagnostic Capillaire** (5 000 F, payant) : description brève + bouton
  « Remplir le formulaire » → redirection WhatsApp avec message adapté
  (paiement-via-WhatsApp tant que FedaPay n'est pas branché). Le questionnaire
  capillaire complet (`HAIR_FORM`) reste dans le code, réactivable dès l'intégration
  paiement.

### Cozy — 6 produits
Design rose poudré sensuel. Filtres par catégorie (Intime / Corps / Bien-être).
Panier multi-produits. Avertissement spécifique sur la Maca Cream (résultats progressifs).
7 produits complets — dont **Le Boost Fermeté** (Booster Drink Sublimes, 15 000 F / 150g),
**Baume Pailleté Nuit Scintillante** (9 000 F), tous deux validés le 2026-05-24, et
**Body Butter Baiser Nocturne** (7 000 F / 100ml) — initialement migré vers INA Luxury
le 2026-05-24, **ré-intégré dans Cozy le 2026-05-26** sur décision Gloria (le produit
appartient à la marque Cozy, l'étiquette « INA LUXURY BODY BUTTER » sur le pot est un
ancien packaging).
Photos produits réelles intégrées en base64 (6/6), normalisées au même canvas que
INA Luxury (**600×800, 3:4, fond blanc, JPEG q78**).

## Fonctionnalités transverses

- **Panier multi-produits** sur INA Luxury et Cozy (persistant via localStorage,
  total auto, commande groupée WhatsApp).
- **Préoccupations** affichées en badges sur chaque carte (cliquables pour filtrer sur INA Luxury).
- **Guidance** : encarts « consultation gratuite », « contacter Mme Sabrina », badges Bestseller.
- **Gestion de stock** : code prêt (badges « Plus que X » / « Rupture ») — tout en stock pour l'instant.
- **Audio** : ambiance douce générée via Web Audio API (règle NEBULA zéro CDN externe).
- Écran d'accueil animé par marque (texte d'accueil typé) · curseur personnalisé · hub :
  3 cards sur la même ligne en mobile, son cristal + zoom à l'entrée.

## Détail des contenus

- Liste complète produits / soins / prix : voir `assets/docs/gloria-infos.md`.
- Données sources : tableaux `PRODUCTS` / `SERVICES` dans chaque fichier HTML.

## Contraintes

- **Budget** : 100 000 FCFA setup + 10 000 FCFA/mois.
- **Hébergement** : **Cloudflare Pages** (projet `luxury-club-229` → `luxury-club-229.pages.dev`) · **domaine LIVE `https://luxuryclub229.com`** (racine + `www`, SSL auto). Migré depuis Netlify le 2026-07-12 (ancien `luxuryskinclinic.netlify.app` à débrancher). Domaine acheté chez Hostinger → **nameservers basculés sur Cloudflare** (`paul`/`rosemary.ns.cloudflare.com`) → DNS = 2 CNAME proxifiés `@`+`www` → `luxury-club-229.pages.dev`. Déploiement : `wrangler pages deploy . --project-name luxury-club-229`.
  ⚠️ **Ce projet se déploie avec `.` (tout le dossier) : un déploiement Pages est un instantané
  complet, donc tout fichier manquant sur le disque disparaît aussi du site.** Vérifier
  `git status` avant. Le 2026-08-01, 7 fichiers effacés du disque (affiche A4, carte de visite,
  QR du hub) ont dû être récupérés par `git checkout -- assets/docs/` juste avant le déploiement.
- **Technique** : HTML pur, CSS inline, JS vanilla, zéro framework, zéro CDN externe.
- **Images** : fichiers JPG/PNG externes dans `assets/images/` (lazy-loadés
  sur les templates produits) — **plus de base64 dans les pages** depuis le
  2026-05-25 (gain cumulé −78 % de poids HTML). Les chemins restent 100 %
  relatifs/Netlify, conformes à la règle « zéro CDN externe ».
- WhatsApp de Gloria : ne jamais modifier sans confirmation.

## État d'avancement

> **01/12/2026** : production = `4f03f4f7` (30/11 au soir : hall 3D, Nos résultats en 4 onglets, une seule musique par page, Vitaminothérapie, Afro Head Spa). **02/12 : EN PRODUCTION** (Mongazi : « déploie luxury ») `f6feb63d` : raccourcis en haut du menu, Milk Beauty Bar 100 g 3 000 F / lot de 2 5 500 F, Bonbon Scrub 150 ml, vérifié sur le domaine par le contenu. Puis **`291183d0`** : `assets/js/salon3d/moteur.js` lançait sa boucle DEUX fois (au démarrage et au premier rappel de l'IntersectionObserver) ; mesuré dans le vrai Chrome, 2 boucles par image avant, 1 après, 0 hors de la scène et 1 au retour (trois allers-retours) ; QC vert (clinique 98, INA 18, harmonisation 18, hub 23). Tout le détail : `VAGUES-30-11.md` (§ 0 à I) et `_memoire/conversations/2026-12-01-luxury-sabrina-semelle-travaux.md`.

- [x] Brief v2 reçu et intégré
- [x] index.html — hub Luxury Club 229
- [x] ina-luxury.html — 37 produits, nav 4 niveaux, panier (incl. Savon Noir Papaya & Clarté Black Soap, 2026-05-27)
- [x] luxury-skin-clinic.html — 11 soins, design clinique, règlement, formulaires
- [x] cozy.html — 8 produits, design rose, panier
- [x] Logos intégrés : INA Luxury (logo CSS), Cozy, Luxury Skin Clinic, Luxury Club 229 (hub)
- [x] Photos produits réelles en `assets/images/` (INA Luxury 35/35 · Cozy 6/6),
  lazy-loadées
- [x] Audit complet vitrine + correctifs UX (validation ville livraison,
  null-checks, confirm vider panier, méta sociales complètes) — 2026-05-25
- [x] Métadonnées sociales (og:title/description/image/url + twitter:card +
  canonical) sur les 4 pages — 2026-05-25
- [x] 4 images Open Graph générées (1200×630, charte respectée, < 50 KB
  chacune) dans `assets/images/og-*.jpg` — 2026-05-25
- [x] Allègement HTML (extraction base64 → fichiers + lazy loading) :
  2547 KB → 548 KB cumulé sur les 4 pages (−78 %) — 2026-05-25
- [x] Lien Instagram réel intégré sur les 4 pages (`@luxuryclub229`, cross-marque)
- [ ] Lien TikTok réel à confirmer (actuellement `@inaluxury`)
- [ ] Validation des 4 contenus rédigés par défaut (voir ci-dessous)
- [ ] Compléter les 10 fiches « nouveaux produits » restantes (prix, description, INCI) —
  inclut les 3 produits cités dans les briefs routines (Crème Pré-Nettoyante,
  Rose Solution Micellaire, Concentré Fruité)
- [ ] Photos des 2 Beauty Bars (Kojic, Milk)
- [ ] Responsive testé sur appareils réels
- [ ] Livré

## À valider / remplacer avant livraison

- **Contenus rédigés par défaut** (le brief renvoyait à « le document » non fourni) :
  règlement clinique, questionnaire Consultation Peau, questionnaire Diagnostic
  Capillaire, 8 étapes du Soin Glass Skin. → à valider avec Gloria.
- Réseaux sociaux (Instagram / TikTok).
- **Nouveaux produits à compléter** (prix/desc « à définir ») — Rose Purifiant Sérum
  (visage/sérums, gamme Skin, ajout 2026-05-26) · Crème Pré-Nettoyante (visage/crèmes,
  Luxury) · Rose Solution Micellaire (visage/gel-nettoyants, Skin) · les 6 produits
  capillaires INA Luxury en rupture · Kojic & Milk Beauty Bars (corps, sans photo).
- ✅ **Concentré Fruité** complété le 2026-05-26 : 15 000 F · 100 ml · catégorie
  corrigée `huile-corps` → `gommage` · description complète Acide Lactique 5% +
  Willow Bark · photo intégrée (`assets/images/ina-luxury/corps/gommage/concentre-fruite.jpg`).
- Image `CONSULTATION PEAU` classée dans `assets/images/clinic/` — non intégrée :
  les fiches soin de la clinique ont désormais une bannière visuelle SVG (voir ci-dessous),
  mais pas d'emplacement photo réelle. Décision à prendre si on veut y mettre des photos.

## Visuels des soins (Luxury Skin Clinic)

Chaque fiche soin a une bannière illustrée : 4 visuels line-art dorés générés en SVG
(Visage · Corps · Capillaires · Soin complet/VIP), inline dans `luxury-skin-clinic.html`.
100 % libre de droit, zéro CDN, zéro fichier externe. Modifiables directement dans le
code (objet `SVC_ART`). Voie B (vraies photos via `_inbox/`) reste possible plus tard.

## Décisions importantes

- 2026-05-16 — Projet structuré en hub + 3 marques (4 pages HTML).
- 2026-05-17 — Architecture des sous-catégories des 3 marques confirmée et intégrée.
- 2026-05-18 — Brief v2 : projet renommé **LUXURY CLUB 229** ; « Luxury Skin Clinic »
  devient le nom de la marque institut.
- 2026-05-18 — INA Luxury passe à 4 catégories (ajout Enfant 0-16 ans) et 24 produits réels.
- 2026-05-18 — Ajout d'un système de panier multi-produits (INA Luxury + Cozy).
- 2026-05-18 — Luxury Skin Clinic : design clinique distinct (blanc dominant), règlement
  obligatoire avant réservation, questionnaires intégrés.
- 2026-05-18 — Musique : ambiance Web Audio API retenue (le jazz nécessiterait un MP3
  externe, contraire à la règle « zéro CDN »).
- 2026-05-18 — Contenus non fournis (« le document ») rédigés en versions pro par défaut,
  marqués « à valider ».
- 2026-05-18 — Capillaires : sous-catégories fixées à 5 (Shampoing · Après-shampoing ·
  Masque · Sérum · Huile / Beurre). Dossier assets `huile` renommé `huile-beurre`.
- 2026-05-18 — Dispatch des 45 images de `_inbox` : 41 photos produits + 3 logos
  intégrés en base64 (compressées ~640px, JPEG/PNG optimisés), 1 image classée.
  INA Luxury passe à 33 produits, Cozy à 8. Logo INA Luxury fait en CSS (texte noir
  sur blanc, serif espacé) ; logos Cozy / Clinic / Hub en images base64.
- 2026-05-18 — v3 vague 1 : module audio unifié `LCAudio` (Web Audio API, effets +
  musique jazz douce, déblocage au 1er clic) sur les 4 pages ; barre réseaux sociaux
  fixe (WhatsApp/Instagram/TikTok) ; textes d'accueil courts (36 ms/lettre).
  WhatsApp `2290167975626` conservé.
- 2026-05-18 — v3 vague 2 : fiches produits enrichies (résultats visibles, 2 accordéons
  En savoir plus / Ingrédients, actifs INCI surlignés) ; panneau catalogue 3 marques
  avec compteurs ; animations (hover 3D, ripple doré, rebond panier, pulse WhatsApp) ;
  polish clinique ; audit mobile (swipe catalogue). v3 complète sur les 4 pages.
- 2026-05-19 — Correction d'architecture par Gloria : Busserole Beauty Bar déplacée
  de Visage/Nettoyants vers Corps/Beauty Bar ; ajout de Kojic Beauty Bar et Milk
  Beauty Bar (Corps/Beauty Bar) ; Crème au Lait de Chèvre et Beurre Clarté déplacées
  vers Corps/Crème corps ; Huile à la Rose confirmée en Corps/Huile corps. INA Luxury
  passe à 35 produits, toutes les sous-catégories Corps sont peuplées. Prix de
  « Rose Hydra Crème » fixé à 7 000 FCFA. Cozy : Huile Clarté déjà en Corps
  (pas de rayon « huile » distinct dans Cozy) — inchangé.
- 2026-05-19 — Corrections critiques : splash screen sur les 4 pages (logo Luxury
  Group + bouton « Entrer dans l'univers » → déblocage audio mobile garanti par un
  geste explicite, flag `sessionStorage`) ; emblèmes du hub en texte stylisé CSS
  (les dossiers `assets/images/logo/<marque>/` sont vides) ; volume musique plus
  présent sur mobile que desktop ; accordéons « En savoir plus » garantis sans
  clipping (max-height:none une fois ouverts) ; préoccupations plafonnées à 2-3
  badges + « +X autres » cliquable. Qualité images : hints CSS ajoutés — les
  originaux ayant été compressés le 18/05 (640px), la résolution native n'est pas
  récupérable sans re-fourniture des photos dans `_inbox/`.
- 2026-05-19 — Capillaires : prix fixés (Shampoing · Après-Shampoing · Sérum
  Hydratant = 8 000 F · Masque K10 = 10 000 F · Sérum Anagen = 20 000 F · Huile
  Soin 2-en-1 = 9 000 F). Les 6 produits capillaires sont en **rupture de stock**
  (badge rouge « Rupture de stock », bouton « M'avertir du retour » via WhatsApp).
  Hub : ancienne barre réseaux statique supprimée, seule la barre animée
  `lc-social` est conservée.
- 2026-05-19 — Audit conversion : panier enrichi (vignette photo, boutons
  quantité tactiles, « Vider le panier », zone de livraison dans le message
  WhatsApp) ; questionnaires clinique refondus en parcours **multi-étapes**
  (barre de progression, validation inline, sauvegarde `localStorage`). La
  réduction du nombre de questions reste une décision de contenu pour Gloria.
- 2026-05-24 — Brief Gloria : remplacement du **filtre par préoccupation** par
  **« Routine préétablie »** sur INA Luxury. 4 routines Visage (Hydra · Acné ·
  Éclat/Pigmentation · Boosters) et 2 routines Corps (Luxury · Skin). Chaque
  routine est structurée en tiers : Luxury (gamme médicale) en haut, Skin
  (gamme semi-médicale, plus abordable) en dessous. La routine Éclat/Pigmentation
  est exceptionnellement à 3 tiers (Luxury Pigment + Luxury Éclat + Skin).
  Les Boosters ne sont pas tier-divisés : un seul bloc (nettoyants & masques)
  destiné aux clients ayant suivi une routine de base ~3 mois. Les badges de
  préoccupations restent affichés sur les fiches produit (informationnels) mais
  ne déclenchent plus de filtrage. Ajout de 2 nouveaux produits placeholder cités
  dans le brief : **Crème Pré-Nettoyante** (Visage/Crèmes, Luxury) et
  **Rose Solution Micellaire** (Visage/Gel Nettoyants, Skin) — fiches « à compléter ».
- 2026-05-25 — **Audit complet + correctifs + allègement** (5 sessions, 7 commits).
  Domaine Netlify confirmé : `luxuryskinclinic.netlify.app`.
  - **4 bugs UX/conversion corrigés** : validation ville si livraison
    (cozy + ina-luxury), null-checks sur `#helpWa`/`#finalWa`, confirmation
    avant « Vider le panier », méta sociales URL-free.
  - **Métadonnées sociales complètes** sur les 4 pages : og:title /
    description / type / site_name / locale / url / image / image:width /
    image:height / image:alt + twitter:card / title / description / image +
    `<link rel=canonical>`. Permet aperçu visuel des liens partagés sur
    WhatsApp/Facebook/Instagram.
  - **4 images OG générées** via pipeline HTML → PNG (Edge headless) → JPG
    qualité 88 (System.Drawing PowerShell). Toutes < 50 KB, charte respectée
    pixel-perfect (Cormorant Garamond + or dégradé / rose poudré selon page).
    Sources HTML versionnées dans `assets/og-source/` pour régénération future.
  - **Allègement HTML** (extraction base64 → fichiers + `loading="lazy"`) :
    stratégie hash-first (SHA-256 binaire) puis slug-first puis extract.
    Total : 2547 KB → 548 KB sur les 4 pages (−78 %), chargement 3G estimé
    27 s → 6 s. Aucune perte de qualité (les disk JPGs en `assets/images/`
    étaient déjà les versions canoniques, on les utilise enfin).
  - **Cleanup** : `huile-clarte.jpg` déplacé de `cozy/corps/` vers
    `ina-luxury/corps/huile-corps/` (cross-référence à l'origine d'une
    migration produit). Body Butter Baiser Nocturne extrait du base64 vers
    `ina-luxury/corps/creme-corps/body-butter-baiser-nocturne.jpg`.
  - **Scripts versionnés** dans `/scripts/` (og-audit, og-allegement,
    og-smoke) — réutilisables pour les vitrines des autres clients.
- 2026-05-26 — **4 ajustements demandés par Gloria** sur la vitrine.
  - **Disponibilité Mme Sabrina** restreinte à mercredi/samedi « pour le
    moment » : bandeau RDV haut de page, ligne RDV sous chaque fiche soin
    (9 soins), point 1 du règlement clinique, et messages WhatsApp
    (VIP + standard) adaptés. Récap modal aussi (« Mercredi ou samedi — à
    confirmer avec la clinique »). 5 occurrences groupées, prêtes à élargir
    le jour où Sabrina aura plus de jours dispos.
  - **Confirmation de réservation enrichie** : après validation d'une
    *prestation*, le modal de remerciement affiche une carte adresse luxe
    doré (Akpakpa Suru Lere — Von en face poissonnerie Saint-Paul, 2ᵉ rue
    à droite, 1ʳᵉ maison à étage carrelée marron, 1ᵉʳ étage porte à gauche)
    avec 2 CTA dorés : `tel:+22967975626` (Appeler · 67 97 56 26) et
    Google Maps (recherche « Luxury Skin Clinic Cotonou »). Affichage
    conditionnel via `opts.thanks={text,address}` sur `lcConfirmOrder` —
    pas affichée pour les questionnaires diagnostic (à distance).
    Constantes centralisées : `LC_BOOK_THANKS` (texte typewriter) + bloc
    HTML statique de la carte (1 endroit à éditer).
  - **INA Luxury — Routines simplifiées** (Gloria : « le français là est
    déjà compliqué pour eux ») : intro raccourcie selon ses mots exacts —
    « Deux gammes disponibles : Luxury (gamme médicale) et Skin (gamme
    semi-médicale). La différence se situe au niveau de la concentration
    des actifs. Choisissez selon vos besoins et votre budget. ».
    Sous-titres des tiers Skin allégés (« plus abordable » retiré, 4 occ.).
    Adapté pour Visage et Corps.
  - **Correction Routine Acné — tier Skin** : remplacement de Serum Azelaic
    + Reti Rose Crème par **Rose Purifiant Sérum + Acné Control Crème**
    (correction d'erreur Gloria). Rose Purifiant Sérum ajouté comme nouveau
    produit Visage/Sérums marqué `todo:1, isnew:1` — prix, taille, photo,
    description complète à valider (placeholder pro fourni en attendant).
  - **Instagram unifié** : 7 occurrences (4 barres flottantes + 3 modales
    de remerciement) basculées de `@inaluxury` vers le compte cross-marque
    `@luxuryclub229`. Aria-labels mis à jour. TikTok inchangé.
- 2026-05-26 (4e vague) — **Pédagogie commande & instructions photos**.
  - **Consultation Peau gratuite** : ajout d'une ligne pédagogique dans le
    récap de confirmation du questionnaire. Pour le formulaire Peau :
    « 📸 Photos requises — Veuillez joindre des photos nettes des différentes
    faces de votre visage **après avoir envoyé votre questionnaire**, pour
    une meilleure analyse de Mme Sabrina. » (variante hair pour le Diagnostic
    Capillaire conservée plus courte). `luxury-skin-clinic.html` ligne ~1322.
  - **Commande produits — bloc « Personnalisation de votre routine »** :
    après clic sur « Commander sur WhatsApp » dans le panier Cozy ou INA Luxury,
    le modal de confirmation affiche désormais un encart pédagogique (texte
    fourni par Gloria) + checkbox **« J'ai lu et compris, je valide ma
    commande »**. Le bouton « Valider ma commande → » est désactivé tant que
    la case n'est pas cochée. Pattern réutilisable via le nouveau paramètre
    `opts.acknowledge={text}` sur `lcConfirmOrder` — autres flux WhatsApp
    (Demande de prix, Alerte stock) restent inchangés. Charte : rose poudré
    pour Cozy, doré-cream pour INA Luxury.
- 2026-05-26 (3e vague) — **Simplifications Gloria** :
  - **Routine Savons supprimée** d'INA Luxury Corps : Gloria ne veut que 2 packs
    (Body Pack Luxury + Body Pack Skin). L'entrée `key:'savons'` retirée de
    `ROUTINES.corps`. Les 3 Beauty Bars (Kojic, Busserole, Milk) restent
    accessibles via Corps → Beauty Bar (catalogue normal). Intro routine corps
    reformulée : « Trois packs corps … » → « Deux packs corps disponibles … ».
  - **Option « Retrait sur place » supprimée** du panier (Cozy + INA Luxury) :
    seule la livraison est désormais proposée. Suppression du bloc HTML
    « Mode de réception », du helper JS `getRecv()`, du listener `syncDelivVisibility`,
    et des branches conditionnelles `(recv==='livraison')?...:...` dans les
    messages WhatsApp et le récap modal. Le bloc adresse de livraison est
    désormais toujours affiché et tous ses champs sont obligatoires. CSS orphan
    `.cart-recv*` et `.recv-pill*` également nettoyés (charte conservée pour
    `.cart-recv-lbl` qui reste utilisé par les autres labels du panier).
  - **Signature « Vitrine signée NEBULA Agency » retirée** des 4 pieds de page
    (Gloria : « pas trop professionnel »). Le `<div class="foot-sig">` supprimé
    sur `index.html`, `cozy.html`, `ina-luxury.html` et `luxury-skin-clinic.html`.
    Le `foot-meta` (Marque · Cotonou · Bénin) est conservé.
- 2026-05-26 (suite) — **Réorganisation catalogue corps + Concentré Fruité complété**.
  - **Body Butter Baiser Nocturne ré-intégré dans Cozy** : décision inverse du
    2026-05-24 (Gloria : « le produit appartient à Cozy, pas à INA Luxury »).
    Retiré de `ina-luxury.html` (PRODUCTS + IMG map). Ajouté dans `cozy.html`
    (`cat:'selfcare'`, 7 000 F / 100ml, fiche complète conservée). Image déplacée
    `ina-luxury/corps/creme-corps/body-butter-baiser-nocturne.jpg` →
    `cozy/corps/body-butter-baiser-nocturne.jpg`. Ancienne image obsolète
    `cozy/corps/creme-corps-parfumee.jpg` supprimée. Cohérence : hub `index.html`
    et clinique `luxury-skin-clinic.html` mis à jour
    (« Crème Corps Night Kiss » → « Body Butter Baiser Nocturne » dans le panneau
    Cozy SELFCARE).
  - **Concentré Fruité enrichi et reclassé** : sous-catégorie corrigée
    `huile-corps` → `gommage` (placement réel selon Gloria). Fiche complète
    fournie par Gloria : 15 000 F / 100 ml, description Acide Lactique 5% +
    Willow Bark Extract, résultats par phase (2-4 sem · 6-8 sem · 2-3 mois),
    conseils d'utilisation 1×/semaine, INCI complète. Photo PNG depuis
    `_inbox/` traitée via `scripts/og-defringe.ps1` → 600×800 JPEG q78
    (17 KB) dans `assets/images/ina-luxury/corps/gommage/`. PNG source
    archivé dans `_inbox/_processed/`. Le produit reste dans la routine
    Body Pack Luxury (`items:['Beurre Clarté','Huile Clarté','Concentré Fruité']`).

- 2026-05-27 — **INA Luxury : nouvelle sous-catégorie Corps / Savon Noir + 2 produits**.
  - `SUBCATS.corps` étendu : 5e entrée `{key:'savon-noir',label:'Savon Noir'}`
    après Huile corps. Emoji 🖤 ajouté à `EMO_BY_SUB`.
  - Description famille Corps mise à jour : ajout de « savons noirs ».
  - **Savon Noir Papaya** (17 500 F / 500g) — savon noir africain en pâte
    enrichi en papaye + réglisse, fiche complète (résultats 4 paliers,
    INCI, conseils, lecture experte).
  - **Clarté Black Soap** (15 000 F / 300g) — gel douche illuminateur
    inspiré du savon noir, panthénol + avoine + réglisse, fiche complète.
  - Images traitées via `og-defringe.ps1` (600×800 JPEG q78) dans
    `assets/images/ina-luxury/corps/savon-noir/`. Sources PNG/JPG archivées
    dans `_inbox/_processed/`. INA Luxury passe à **37 produits**.
  - Hub `index.html` : sous-cat « Savon Noir » ajoutée au panneau INA Corps.
- 2026-05-27 — **Consultation Peau gratuite enrichie** (demande Gloria).
  - **Routine actuelle** : sous chaque textarea (matin + soir), ajout d'un
    hint en gras *(mettre le nom exact du produit et la marque)* — point
    crucial pour l'analyse de Mme Sabrina.
  - **Mode de vie** : 8 nouvelles questions ajoutées après les 3 existantes
    (exposition soleil / stress / hydratation) — Poids (kg) · cases à cocher
    aliments à risque (produits laitiers, œufs, pâtisseries, fast food, soja,
    whey protéine, alcool, sucré, noix) · dégradation peau après un aliment
    (Oui/Non + précision) · diabète personnel/familial · SOPK · acné menstruel
    · cou/aisselles/visage plus foncés que le corps.
  - **Système `hint` ajouté à `renderField`** : nouvelle propriété optionnelle
    sur les champs de formulaire, affichée en gras `.fld-hint` sous le label.
    Réutilisable pour tous les champs où une consigne doit ressortir
    visuellement sans polluer le label ni le payload WhatsApp.
  - Les nouvelles réponses remontent automatiquement dans le message
    WhatsApp envoyé à Mme Sabrina (la boucle d'envoi parcourt déjà toutes
    les `sections.fields`).
- 2026-07-15 — **INA Luxury : « Beurre Clarté » renommé « Sérum Clarté »** (demande Gloria via Mongazi).
  - Produit `corps/creme-corps` : `n:'Beurre Clarté'` → `n:'Sérum Clarté'` (prix 18 000 F / 150 ml
    et sous-catégorie Crème corps inchangés).
  - Description (`det`) adaptée au format sérum : « SÉRUM CLARTÉ », « sérum concentré »,
    « texture fluide et fondante » (au lieu de « beurre-crème / texture riche »). Actifs,
    résultats par phase et INCI inchangés.
  - Répercuté partout : clé `IMG`, exemple `REVIEWS_INA`, routine **Body Pack Luxury**
    (`items:['Sérum Clarté',…]`). Les messages WhatsApp prédéfinis (prix / retour en stock /
    commande) reprennent le nom via `${p.n}`, donc à jour automatiquement.
  - **Nouvelle photo** : `assets/images/ina-luxury/corps/creme-corps/serum-clarte.jpg`
    (bouteille « LE SÉRUM CLARTÉ », PIL → 900×1200 JPEG q84, 3:4 fond blanc, 32 Ko).
    Ancienne `beurre-clarte.jpg` supprimée.
  - Déployé Cloudflare Pages (`wrangler pages deploy`), vérifié live sur
    https://luxuryclub229.com/ina-luxury (0× ancienne mention, image en 200).
  - ⏳ à valider par Gloria : formulation « texture fluide » (selon consistance réelle)
    et maintien en sous-catégorie Crème corps.
  - N.B. : les entrées datées 2026-05-19 et 2026-05-24 ci-dessus gardent l'ancien nom
    (historique, non réécrit).

## Paiement en ligne — FedaPay (en préparation)

Objectif : permettre le paiement direct (Mobile Money / carte) sur les vitrines,
en complément de la commande WhatsApp.

- **Statut** : en attente de la vérification du compte FedaPay de Mongazi.
- **Architecture retenue** (conforme `CLAUDE.md`) :
  vitrine → webhook n8n (envoi du panier + montant) → n8n crée la transaction
  FedaPay avec la clé secrète `sk_live_*` (serveur uniquement) → renvoie l'URL de
  paiement FedaPay → la vitrine redirige le client vers la page sécurisée FedaPay.
- La clé secrète ne touche jamais le HTML ; pas de SDK CDN dans la vitrine.
- **À faire dès la vérification du compte** :
  1. Créer un sous-compte FedaPay pour Gloria (dashboard FedaPay).
  2. Construire le workflow n8n (création transaction → retour URL → webhook
     de confirmation de paiement → notification WhatsApp).
  3. Ajouter le bouton « Payer en ligne » dans le panier d'INA Luxury & Cozy
     (à côté de « Commander sur WhatsApp »).
  4. Tester un paiement réel de bout en bout avant mise en ligne.

## Système d'avis clients (2026-05-26)

Mise en place demandée par Gloria pour favoriser l'interaction et la
crédibilité. Architecture sans backend, modération via WhatsApp.

- **Hub `index.html`** : page scrollable. Top fold = logo + 3 univers,
  scroll → bio (sortie du modal, désormais en section visible) → section
  Avis clients en bas.
- **Section avis** : titre « Cliquez ici pour laisser vos avis », filtres
  par catégorie (Tous / INA / Skin Clinic / Cozy), liste des témoignages
  avec moyenne + nombre, formulaire complet (nom, catégorie, précision,
  étoiles cliquables, texte 600 caractères).
- **Soumission** : ouvre WhatsApp avec message pré-rempli vers
  `+229 01 67 97 56 26`. Gloria valide puis ajoute l'avis approuvé au
  tableau `REVIEWS` de `index.html` (format documenté en commentaire).
- **Étoiles produits** : sous chaque carte de `ina-luxury.html`, widget
  mini (moyenne + count si données, sinon « Soyez la 1ʳᵉ ») + bouton
  WhatsApp pré-rempli avec le nom du produit. Tableau `REVIEWS_INA`
  mapping produit→avis.
- **Transparence affichée** : « Nous publions tous les retours
  authentiques — positifs comme constructifs. Aucun avis n'est filtré
  pour donner une fausse image. »
- **À demander à Gloria** : 3-4 avis authentiques d'amorçage, validation
  du wording de transparence.

## Recherche cross-marque (2026-05-30)

Demande Gloria : pouvoir rechercher produits & soins **depuis chacun
des 3 compartiments**, et voir les résultats des 3 marques.

- **Catalogue partagé** : `assets/js/global-catalog.js` (nouveau fichier).
  Au chargement de chaque page, fetch les 2 autres pages HTML et parse
  leurs `PRODUCTS` / `SERVICES` via `new Function`. Normalisation en
  format unifié `{brand,name,price,sub,tags,desc,url}`. **Zéro
  duplication de données** — la vérité reste dans chaque source.
- **Barre sticky** sur les 3 pages, chartée selon la palette :
  INA Luxury (or sur noir), Cozy (rose poudré), Skin Clinic (blanc +
  menthe). Placeholder « Rechercher un produit/soin (toutes marques) ».
- **Résultats groupés par marque** avec badge couleur + comptage par
  groupe. Tri : marque locale d'abord, puis les 2 autres.
- **Navigation cross-marque** : cliquer un résultat d'une autre marque
  → redirige vers `cible.html?q=<terme>` qui pré-remplit la barre à
  l'arrivée (transparent). Cliquer un résultat de la même marque →
  reset query + scroll vers la catégorie du produit.
- **Diacritiques insensible** : `norm()` retire les accents avant match.
  Recherche AND multi-mots sur `name + sub + desc + tags`.
- Indicateur « (chargement Cozy & Clinic…) » pendant le fetch initial.

## Modal « Faire ma consultation » sur INA Luxury (2026-05-30)

Demande Gloria : remplacer le bouton unique « Faire ma consultation
gratuite » par « Faire ma consultation » qui propose **les 3
consultations existantes** (pas de 4e à ajouter) :

1. **Consultation Peau** — Gratuite (questionnaire WhatsApp,
   `luxury-skin-clinic.html#consultation`)
2. **Consultation Peau — Suivi** — Premium 20 000 F (RDV institut,
   `luxury-skin-clinic.html#soins`)
3. **Diagnostic Capillaire** — 5 000 F (questionnaire WhatsApp,
   `luxury-skin-clinic.html#soins`)

Modal flottant centré (`#consultModal`), 3 cartes verticales avec icône
+ nom + tag tier + description courte. Échap / clic en dehors / bouton ✕
ferment. Position : bouton `#consultBtn` dans l'encart `.guide` en haut
de la zone catalogue INA Luxury.

## Évolutions demandées (à planifier)

- **Audit friction complet** (demandé le 2026-05-18, partiellement traité
  le 2026-05-25) : tunnel panier → WhatsApp validé et fluidifié, modal
  règlement obligatoire en place. Les 2 questionnaires clinique restent
  à auditer en profondeur (refonte multi-étapes déjà faite le 2026-05-19).
- Tester en prod sur mobile réel après le redeploy Netlify
  (https://luxuryskinclinic.netlify.app/).
- Valider les aperçus de partage social via
  https://developers.facebook.com/tools/debug/ (Scrape Again obligatoire).

## FAIT le 2026-07-13 (supports imprimés : carte de visite + affiche carrée)

- **Carte de visite** (`carte-visite-luxury-skin-clinic.html` → `assets/docs/Carte_Visite_Luxury_Skin_Clinic.pdf`, 91×61 mm recto/verso, 3 mm de fond perdu) : **QR régénéré vers `https://luxuryclub229.com`**. L'ancien QR pointait vers le site mort `luxuryskinclinic.netlify.app` (généré le 05/07, avant la bascule domaine du 12/07). Vérifié **par décodage du rendu PDF** (segno + cv2), pas seulement le texte affiché.
- **Affiche « à coller » passée en FORMAT CARRÉ** (demande cliente) : nouvelle `affiche-luxury-skin-clinic-carre.html` → `assets/docs/Affiche_Luxury_Skin_Clinic_Carre.pdf` (**210×210 mm**, 1 page), recomposée depuis l'A4 en gardant la même identité (cadre or, monogramme LSC, wordmark, tagline, QR central, bandeau contacts). Même QR `https://luxuryclub229.com`, vérifié.
- **Ancien `Affiche_Luxury_Skin_Clinic_A4.pdf` supprimé** (QR Netlify mort, remplacé par le carré). Source A4 (`affiche-luxury-skin-clinic.html`) conservée en archive **avec QR corrigé** (plus aucun lien mort).
- `assets/docs/qr-code-luxury-skin-clinic.png` (QR standalone) rafraîchi vers le bon lien.
- Rendu print via **msedge headless `--print-to-pdf`** (91×61 et 210×210) ; polices Cormorant Garamond + Jost.
- Commits poussés : carte `f10b91e`, affiche `9f362cb`.


## 2026-09-05 — LES QUATRE DEMANDES DE GLORIA, PUIS « LA LUMIÈRE »

> Journal complet : `_memoire/conversations/2026-09-05-luxury-skin-clinic-gloria-et-la-lumiere.md`

### Le contenu (demandes de Gloria par WhatsApp)

| Avant | Après |
|---|---|
| Consultation Peau **gratuite** (questionnaire 10 sections) | **supprimée** — plus aucune consultation non payante |
| Mme Sabrina reçoit **mercredi et samedi** | **du lundi au samedi, de 10h à 17h** (9 endroits mis d'accord) |
| — | **SOIN VISAGE CLASSIC — 15 000 F** (fiche complète, protocole en 8 étapes) |
| Diagnostic Capillaire **5 000 F** (questionnaire) | **CONSULTATION CAPILLAIRE PREMIUM — 30 000 F** (30 min, présentiel privilégié, suivi 3 mois) |

Le catalogue reste à **11 soins**. Les listes croisées des 4 pages (panneau
« Catalogue Luxury Club 229 », menu d'INA, modale « Faire ma consultation »)
suivent.

⚠️ **Supprimer la consultation gratuite, c'est supprimer un MOTEUR.** Les deux
questionnaires (`SKIN_FORM`, `HAIR_FORM`), leurs modales et le moteur
multi-étapes n'avaient plus aucune porte d'entrée : ils sont retirés (sinon un
`getElementById` sur un élément disparu **cassait tout le JS de la page**).
**Récupérables dans git**, état du 2026-09-04. Gain : −30 Ko.

⚠️ **Du lundi au samedi sur 8 semaines = 48 boutons de date** (16 avant) : le
calendrier n'en montre que **12**, puis « + N autres dates ». Le créneau de
**9h est passé à 10h** — il tombait avant l'ouverture.

⚠️ La Consultation Capillaire Premium est un **rendez-vous** (`kind:'book'`),
pas un formulaire : l'analyse se fait pendant la consultation.

### La direction artistique « LA LUMIÈRE »

**La phrase :** *une clinique esthétique, c'est **la lumière qu'on approche
d'une peau** : d'abord pour la lire, ensuite pour la révéler.*

**Une animation par zone**, toutes tirées de là : la lampe qui passe (héros) ·
le filet de lumière (bandeau) · les trois foyers (manifeste, section neuve) ·
le défilé (ruban) · l'examen (en-têtes de famille) · le trait qui se trace
(cartes) · les étapes qui s'allument (protocole) · le créneau qui s'illumine
(RDV) · le halo qui se referme (final).

**Rythme des fonds** : héros sombre → bandeau menthe → manifeste papier →
ruban encre → soins clair → RDV papier → final encre → pied encre.

**Onze croquis, un par soin** (il y en avait quatre, un par famille : les trois
soins du visage montraient la même goutte). Le trait **se trace** à
l'apparition, longueur mesurée au `getTotalLength()`. `SVC_ART` (par famille)
reste en secours.

### Les images

**19 ambiances générées** (WaveSpeed `nano-banana-pro`, **~2,66 $**) :
7 pour la clinique (`assets/images/clinic/`), 12 pour les 3 univers
(`assets/images/ambiances/`). Deux d'entre elles (`ina-levres`,
`cozy-fermete`) sont des **recadrages** faute de solde.

⛔ **Aucune ne montre un visage, une peau, un cheveu, une main, un produit ni
un intérieur** : ce sont des matières et de la lumière.

⏳ **Mongazi demande des images de SOINS** (gestes, massages, esthétique), pas
des matières. **Le script est prêt : `_outils/_gen_soins.py`.** Il ne peut pas
tourner : **WaveSpeed est à 0,03 $ et Higgsfield à 0 crédit.** Recharger, puis
`python _outils/_gen_soins.py`, regarder les cinq images, `--poser`.
⛔ La ligne écrite dans le script : aucun avant/après, aucun portrait « après
soin », aucune cabine présentée comme l'institut de Gloria, et **la peau est
ouest-africaine** (le modèle occidentalise par défaut).

### La visibilité, mesurée

`_outils/_qc.py` **mesure le contraste sur les PIXELS RENDUS** (le texte est
masqué, le fond photographié) : un contrôle qui lit `background-color` est
aveugle dès qu'un texte est posé sur une photo.

⛔ **Au survol, les boutons passaient en or et le texte restait crème :
3,29:1.** *Un aplat d'or porte du texte foncé, jamais du clair.*
Défauts antérieurs corrigés : lien « Accueil » 2,72 · « réalisé par » 2,49 ·
badges 3,84 · méta 3,00 · sur Cozy l'étiquette du héros 2,89 et la pastille de
filtre active **1,59** (blanc sur rose).
Trois valeurs nouvelles : `--or-texte:#7d5f18`, `--gris-f:#63605a`,
`--menthe-f:#42695b` (+ `--rose-texte:#9c5468` sur Cozy).

**Résultat : clinique 136 contrôles verts · hub 29 · INA 32 · Cozy 32.**

⚠️ **Quatre fois, c'est la SONDE qui mentait** (vérifier l'instrument avant
d'accuser la page) : elle lisait la couleur du texte **après** l'avoir rendue
transparente ; elle mesurait au bord de la fenêtre, sous la bande de bord ;
elle mesurait **pendant** la révélation d'une carte ; et elle accusait l'image
du héros de déborder alors qu'un `overflow:hidden` la rogne.

### Ce que les captures ont montré, et pas le code

- les pastilles sociales se posaient **sur « ENTRER »** (hub) et sur les titres
  de section (clinique) → **bande de bord opaque** sur les 4 pages, la pastille
  « Catalogue » passe en icône seule sous 700 px
- ma règle de bande d'image était posée **avant** `.brand` : à spécificité
  égale la dernière gagne, et la bande recouvrait le sous-titre des 3 univers
- le raccourci `padding` de deux requêtes média **remettait le haut à zéro**
- la matière des familles INA était **invisible** : `z-index:-1` la posait
  derrière la carte
- le bouton final portait une **icône WhatsApp**, le libellé « Voir les soins »
  et un lien vers `#soins` : trois promesses dans un seul bouton
- le pavé « 2. Choisissez un créneau » était **un grand vide** avant le choix
  d'un jour → les quatre horaires s'y affichent, éteints

### Ce qui a été retiré parce que ça coûtait cher pour rien

`.marble::before` (hub **et** INA) : calque plein écran `fixed` en
**`mix-blend-mode:screen`**, **animé en boucle** — la dépense mesurée sur Angy
Art le 2026-08-26. Remplacé par une vraie image. Idem `.lc-social a` qui
animait une ombre **en boucle sous un `backdrop-filter`** sur les 4 pages.

### Les outils (neufs)

| Outil | Rôle |
|---|---|
| `_outils/_qc.py` | la suite de contrôle, `--page` pour les 4 pages |
| `_outils/_vues.py` | photographie zone par zone en 390 et 1440 (**la fenêtre, pas l'élément**) |
| `_outils/_gen_ambiances.py` | les 7 matières de la clinique |
| `_outils/_gen_univers.py` | les 12 matières du hub, d'INA et de Cozy |
| `_outils/_gen_soins.py` | **les 5 gestes de soin — prêts, en attente du solde** |

### ✅ EN LIGNE le 2026-09-05, et le déploiement a changé de forme

**Publier ne se fait plus avec `.` mais avec `_dist` :**

```bash
python _outils/_dist.py
wrangler pages deploy _dist --project-name luxury-club-229 --branch main
```

⛔ **POURQUOI.** Le site se déployait avec `.` — tout le dossier client. Mesuré
en ligne avant correction :
`https://luxuryclub229.com/CONTEXT.md` → **200** (les notes internes, les prix,
les « à valider ») et `https://luxuryclub229.com/assets/_inbox/…` → **200**
(**7,2 Mo** de photos sources brutes de Gloria). Rien ne les référençait ; ils
étaient publics depuis des mois. `_dist.py` exclut `CONTEXT.md`, `_outils/`,
`_vues/`, `assets/_inbox/`, `assets/og-source/` — et **refuse d'écrire** si un
exclu a suivi. Le livrable passe de **36 Mo à 9,9 Mo, 147 fichiers**.

⛔ **`404.html` AJOUTÉE.** Sans elle, Cloudflare Pages servait **la page
d'accueil avec un code 200** pour toute adresse inconnue (leçon Hillary du
2026-08-06). Vérifié : un fichier absent répond maintenant **404**.

**`_headers` ajouté** : X-Frame-Options, nosniff, Referrer-Policy,
Permissions-Policy, HSTS — et un cache d'**une heure** sur `/assets/*`.
⚠️ **Surtout pas `immutable`** : les images de ce site ne portent pas de `?v=`,
un cache d'un an y créerait le piège du cache périmé.

**Vérifié en ligne** : les 4 pages en 200 · les 19 images en 200 · un fichier
absent en 404 · « mercredi » 0 fois, « Diagnostic Capillaire » 0 fois,
« du lundi au samedi » 6 fois.

⏳ **Une copie périmée subsiste** dans la couche de cache **de Pages** (pas
celle de la zone) : `CONTEXT.md` et une photo de `_inbox` y répondent encore
200 alors que l'URL du déploiement rend 404. Ni `purge_everything` ni la purge
par URL ne l'atteignent ; toute clé fraîche (`?x=…`) rend déjà 404. Ça expire
seul en **7 jours au maximum** — revérifier après le **2026-09-12**.

⚠️ **`scripts/purger.py` couvre maintenant les 4 zones** du parc
(`nebula-agency.online`, `luxuryclub229.com`, `djambarteam.com`,
`graindesthetique.com`) : il n'en connaissait qu'une, et ne savait donc pas
purger ce site.

### PASSE SEO du 2026-09-05 (mesurée sur le site en ligne, pas supposée)

⛔ **CLS 0,52 sur la clinique et 0,51 sur Cozy** (le seuil de Google est 0,1),
et **0,19 sur INA**. Trois causes, toutes trouvées en relevant les *sources*
du décalage et non en devinant :

1. **Mon rai de lumière s'animait en `left`** — donc chaque image comptait
   comme un décalage de mise en page, et l'élément fait 800 px de haut : à lui
   seul **0,49**. Passé en `transform: translateX()` : même mouvement, zéro
   décalage, et c'est le compositeur qui travaille. *Règle : on anime
   `transform` et `opacity`, jamais une propriété qui touche la mise en page.*
2. **Cozy : la rangée de filtres était construite en JavaScript** — elle
   passait de 0 à 58 px et poussait tout ce qui suit (**0,28**). Réserver une
   hauteur ne suffisait pas (il restait 14 px) : **les 4 catégories sont
   maintenant écrites dans la page**, et `buildFilters()` les remplace à
   l'identique. Bonus : leurs noms deviennent lisibles par un moteur.
3. **INA : le menu latéral et la grille sont construits en JavaScript** — le
   pied de page sautait de 600 px (**0,19**). `#accordion{min-height:640px}` et
   `#grid{min-height:70vh}`, hauteurs **mesurées** (663 px à 1440, 647 à 390).

**Mesuré après : 0,003 · 0,002 · 0,010 · 0,002.**

⛔ **La page INA pesait 1,5 Mo.** Vingt-six photos produits sortaient en
**1179 px** (l'export brut d'un téléphone) et pesaient jusqu'à 350 Ko, quand
les vingt-cinq autres — normalisées en mai — font 28 Ko. `_outils/_alleger.py`
les ramène à 700 px / q80 : **3 287 Ko → 725 Ko (−78 %)**, et l'avant/après
est **indiscernable à la taille réelle d'affichage** (la carte fait 330 px).
**INA : 1 508 Ko → 450 Ko.** ⚠️ Les originaux restent dans git.

**Le balisage de la clinique est LU dans la page** (`_outils/_jsonld.py`, à
relancer après toute modification des tarifs) : `HealthAndBeautyBusiness` +
**les horaires** (lundi→samedi 10h-17h, qui venaient de changer et
n'apparaissaient nulle part) + **les 11 soins en `Offer`** avec leur prix en
XOF + la fourchette réelle « 15 000 - 150 000 FCFA » + Mme Sabrina en
`employee`. ⛔ Aucune note, aucun avis, **aucune adresse de rue** : Gloria ne
l'a jamais donnée, et une adresse inventée dans un balisage local est pire
qu'une adresse absente.

**Aussi** : les 3 pages d'impression (2 affiches + carte de visite) étaient
**indexables** → `noindex,nofollow` (les 4 pages internes l'étaient déjà) ·
le `sitemap.xml` datait du **12 juillet** → 5 septembre · le saut de niveau
**H1→H3** d'INA et de Cozy est comblé par un titre de région réservé aux
lecteurs d'écran (`.sr-titre`).

**Ce qui était déjà bon** : un H1 par page · titres 49-57 caractères ·
descriptions 119-152 · canonical et `og:url` en URL propres sur les 4 pages ·
`og:image` partout · `lang="fr"` · robots.txt et sitemap servis · aucune image
sans attribut `alt` · HTTPS et HSTS.

⏳ **Ce qui ne se fait pas d'ici** : la **fiche Google Business Profile** (le
compte de Gloria), la vérification dans **Search Console** + l'envoi du
sitemap, et l'**adresse exacte de l'institut** — c'est elle qui débloque le
référencement local, et personne ne peut la donner à sa place.
⏳ **À confirmer avec Gloria** : « lundi→samedi 10h-17h » est-il l'horaire de
la maison entière, ou seulement celui des rendez-vous de Mme Sabrina ? Les
horaires ne sont pour l'instant balisés que sur la page de la clinique.

### Reste à faire

- ⏳ recharger WaveSpeed → `python _outils/_gen_soins.py` (≈ 0,70 $)
- ⏳ régénérer proprement `ina-levres` et `cozy-fermete` (recadrages)
- ⏳ **déployer** : `wrangler pages deploy . --project-name luxury-club-229`
  ⚠️ déploiement avec `.` : tout fichier manquant sur le disque disparaît du site
- ⏳ les vraies photos de l'institut et des soins de Mme Sabrina
- ⛔ `assets/images/clinic/consultation-peau.jpg` est un **avant/après** de
  provenance inconnue : toujours pas intégré, et il ne doit pas l'être


## Liens

- Pages : `index.html`, `ina-luxury.html`, `luxury-skin-clinic.html`, `cozy.html`
- Assets : `assets/` · Infos client : `assets/docs/gloria-infos.md`
- **URL en ligne** : https://luxuryclub229.com/ (Cloudflare Pages ; ancien Netlify obsolète)

## Performance (mesurée 2026-05-25)

| Page | Poids HTML | Chargement 3G estimé |
|---|---|---|
| index.html | 57 KB | < 1 s |
| luxury-skin-clinic.html | 152 KB | ~2 s |
| cozy.html | 108 KB | ~1 s |
| ina-luxury.html | 230 KB | ~2 s |

Images en lazy-loading : l'utilisateur ne télécharge que ce qu'il voit. Le
cache HTTP Netlify rend les re-visites quasi-instantanées.


## 2026-07-15 — 2 nouveaux QR distincts (détail : `_memoire/conversations/2026-07-15-luxury-qr-etiquette-et-affiche-soins.md`)
- **QR étiquette produits → INA Luxury** (`https://luxuryclub229.com/ina-luxury`) : à coller sur ses produits. Livrables `assets/docs/` : `qr-ina-luxury.svg`/`.png` (ECC H) + `Etiquette_QR_INA_Luxury.pdf`/`.png` (étiquette carrée ~60 mm, charte crème/or).
- **QR « menu des soins » → Luxury Skin Clinic** (`https://luxuryclub229.com/luxury-skin-clinic#soins`) : pour les **tables de la clinique**. **Affiche carrée modifiée** (`affiche-luxury-skin-clinic-carre.html`, QR remplacé + « Le menu de nos soins »), régénérée `Affiche_Luxury_Skin_Clinic_Carre.pdf`/`.png` ; QR nu `qr-luxury-skin-clinic-soins.png`/`.svg` (ECC M).
- **3 QR bien distincts** : carte de visite → hub (univers) · étiquette → produits INA · tables → menu des soins. Tous **vérifiés par décodage jsqr**. Rien à déployer.

## PASSE GEO du 2026-09-09 — se faire CITER par les IA

> Journal : `_memoire/conversations/2026-09-09-geo-clinique-et-angy.md`

**La porte d'abord.** Cloudflare bloque les robots d'IA par défaut et le
réglage est introuvable au tableau de bord. **Mesuré en se présentant comme
chacun d'eux : GPTBot, ClaudeBot, PerplexityBot et Googlebot répondent tous
200.** Le `robots.txt` les **nomme** désormais un par un.

**Une FAQ de 8 questions**, écrite pour être citée : une question posée comme
on la pose, une réponse de 40-60 mots qui tient debout toute seule (jours et
horaires · réserver · combien coûte un soin · qui les réalise · annuler ·
consultation avant un peeling · les deux consultations · venir accompagnée).
⛔ **Chaque réponse vient de la page.** ⚠️ **Une phrase inventée a été
attrapée avant publication** : « l'acompte se déduit du montant » n'est écrit
nulle part — le site dit qu'il *valide le créneau* et qu'il *n'est pas
remboursable*. Une FAQ qui invente est pire qu'une FAQ absente.

⚠️ **Le `FAQPage` est LU dans les questions visibles** (`_outils/_jsonld.py`),
jamais recopié — et **un contrôle compare les deux côtés** : 8 visibles,
8 balisées, aucune absente. Un `FAQPage` sans question à l'écran est un
balisage qui ment (défaut trouvé chez Hillary le 2026-08-16).

**Deux fichiers pour les machines**, produits par `_outils/_llms.py` et **lus
dans les pages** : **`/tarifs.md`** (les 11 soins, prix, descriptions et
conditions — un agent qui compare des prestations lit un fichier, il ne rend
pas une page) et **`/llms.txt`** (la maison en dix lignes, les 3 univers, les
8 questions, et une section « ce que ce site ne dit pas » : pas d'adresse de
rue, pas d'avis, pas de note). ⚠️ **À relancer après tout changement de tarif
ou de FAQ.** ⚠️ Piège de lecture : le champ `d:` d'une fiche est sur la
**ligne suivante** de `SERVICES` — une expression bornée à la ligne courante
perdait toutes les descriptions, or c'est la description qui rend une ligne
citable.

**QC : 136 → 147 contrôles.**

⏳ **Ce qui ne se fait pas d'ici, et qui pèse le plus** : une marque est citée
**6,5 fois plus via un tiers que via son propre domaine**. Fiche Google
Business, annuaires béninois, présence tierce : il faut les comptes de Gloria.
⏳ Le **suivi de citation** (est-ce qu'une IA nous cite ?) se fait à la main,
une vingtaine de requêtes une fois par mois.
⛔ **Aucune statistique inventée** : le skill donne +37 % aux contenus
chiffrés, la clinique n'a aucun chiffre vérifiable à publier, et en fabriquer
un serait pire que s'en passer.

## 2026-08-29 — DEVIS « vitrine virtuelle sur tablette » (nouveau projet, Outil métier)

Gloria veut **remplacer ses étagères par une tablette** posée entre deux sièges : la
cliente choisit assise, l'assistante encaisse et emballe, la maison suit son stock.
Livrable : `assets/docs/Devis_Vitrine_Tablette_LUXURY_CLUB_229.pdf` (4 pages), source
`devis-vitrine-tablette.html`, fabriqué par `_build_devis.py`.

⛔ **ENVOYÉ, PUIS REFUSÉ : Gloria ne le voulait plus** (Mongazi, 2026-11-18). Ne plus le proposer.

**PRIX PROPOSÉ : 420 000 F** (formule « Maison ») · fourchette **320 000 à 480 000 F**
· abonnement 20 000 F / 6 mois, 1er semestre offert · 70 % / 30 %.

⚠️ **Le devis est chiffré sur les MAQUETTES, pas sur les notes.** Ses notes décrivaient
une étagère numérique simple ; les 4 maquettes envoyées le 29/08 montrent un **logiciel
de boutique complet** : hero carrousel, recherche, filtres, favoris, back-office avec
CRUD produits, cycle de vie des commandes à 4 statuts, export, comptes utilisateurs,
tableau de bord. C'est ce qui fait passer le projet de ~280 000 à 420 000 F.

⛔ **CINQ CONTRADICTIONS relevées entre ses notes et ses maquettes** (écrites dans le
devis, à trancher avec elle) :
1. Les notes disent « **nom et prix uniquement, aucune description** » ; les maquettes
   portent des accroches partout et un paragraphe entier sur le produit vedette.
2. Les maquettes portent l'enseigne **Luxury Skin Clinic** et vendent des **produits** —
   or sur son site, Luxury Skin Clinic ce sont les **11 soins**, et les produits sont
   chez **INA Luxury**. Quel catalogue va sur la tablette ?
3. ⚠️ **Les prix des maquettes ne sont pas les siens** : elles affichent 15 000 à
   28 000 F ; ses prix réels vont de **4 000 à 40 000 F, médiane 10 000 F**, et
   **32 de ses 48 produits sont sous 15 000 F** (mesuré dans `ina-luxury.html`).
4. Le menu des maquettes annonce des rayons **vides** chez elle (Solaires, Coffrets,
   Accessoires) → règle posée : un rayon n'apparaît que s'il a des produits.
5. Le récapitulatif affiche une ligne « **Livraison** » alors que ses notes décrivent
   une vente en boutique.

⚠️ **L'argument qui porte le prix : il ne peut pas y avoir deux stocks.** Son site prend
déjà des commandes ; si la tablette tient son stock dans son coin, le site dira « en
stock » quand la boutique aura vendu la dernière pièce. D'où la base unique, le décompte
**au serveur** (deux tablettes ne vendent pas la même dernière pièce), le retrait du
stock **à la commande validée et jamais à l'ajout au panier**, et la résistance aux
coupures de réseau.

**Mesuré ce jour dans le catalogue en ligne** : 48 produits INA Luxury (46 chiffrés ;
sans prix : Rose Purifiant Sérum, Kojic Beauty Bar), 11 soins, 7 articles Cozy.

⚠️ **Piège de fabrication du PDF** : Chrome ne passe pas par le mandataire réseau et
n'avait **jamais reçu Google Fonts**, sans le dire — le devis sortait en Liberation/
DejaVu. Les polices sont désormais **embarquées** dans `assets/fonts/` : le PDF se
refabrique à l'identique, hors ligne, sur n'importe quelle machine.
⛔ **Défaut vu sur la CAPTURE, pas dans le code** : `strong` est déclaré en encre presque
noire pour tout le document ; dans le seul bloc à fond noir, les mots en gras étaient
**invisibles** (**1,27:1 mesuré**) — et c'étaient les trois noms de formules, dans la
phrase qui porte la recommandation. Corrigé en blanc (19,4:1).

## 2026-09-11 — le devis ne part pas en ligne

La fusion de la branche du 2026-08-29 a posé le devis « vitrine sur tablette »
dans le dossier du site (`devis-vitrine-tablette.html`, `assets/docs/Devis_*.pdf`,
`_build_devis.py`). `_outils/_dist.py` copiait tout sauf une liste fixe : le
prix négocié serait parti en ligne au déploiement suivant. Il l'exclut
désormais **par son nom, à tout niveau** (`devis-`, `Devis_`, `_build_devis.py`),
vérifié sur un `_dist` réel : 157 fichiers, aucun devis. Le site n'a pas été
redéployé : rien n'y a changé. Les polices `assets/fonts/` (celles du devis)
partiront au prochain déploiement, sans conséquence.

## ⏳ 26/11 : REFONTE EN 3D DEMANDÉE (zone travaux, rang 1)
- Mongazi : la vitrine de la clinique (Mme Sabrina) ENTIÈREMENT en 3D au défilement, dans un salon de beauté beau et lumineux, avec tout son contenu à l'intérieur. Sabrina a des ajouts (Mongazi les envoie). Règles du site inchangées : publier par `_dist`, aucun visage ni soin inventé, contraste mesuré sur les pixels.

## Archive · la ligne du CLAUDE.md avant son résumé (2026-11-26)
Recopiée telle quelle avant d'être remplacée par un résumé (règle « CLAUDE.md sous la limite »).

| 04 | Gloria (Ahouangnimon) | **LUXURY CLUB 229** — hub + 3 marques : **INA Luxury** (cosmétiques) · **Luxury Skin Clinic** (institut, Mme Sabrina) · **Cozy** (intime) | ⛔ **EN MAINTENANCE depuis le 26/11** (Mongazi : la cliente ne doit pas voir les modifications ; verrou `MAINTENANCE.md`, aperçu https://apercu.luxury-club-229.pages.dev) · domaine https://luxuryclub229.com (Cloudflare Pages `luxury-club-229`) · ⚠️ **déploiement avec `.`** : tout fichier manquant sur le disque disparaît du site · **VAGUE 2026-09-05 — LES 4 DEMANDES DE GLORIA + LA DIRECTION « LA LUMIÈRE »** (détail `_memoire/conversations/2026-09-05-luxury-skin-clinic-gloria-et-la-lumiere.md`) : ⛔ **la consultation gratuite est supprimée** — et c'était un MOTEUR, pas une ligne : les deux questionnaires (`SKIN_FORM`, `HAIR_FORM`), leurs modales et le moteur multi-étapes n'avaient plus de porte d'entrée, un `getElementById` sur un élément disparu **cassait tout le JS** (retirés, **récupérables dans git**, −30 Ko) · **du lundi au samedi, 10h-17h** (9 endroits) ⚠️ **48 boutons de date au lieu de 16** → 12 visibles + « autres dates », et le créneau de **9h tombait avant l'ouverture** · **SOIN VISAGE CLASSIC 15 000 F** ajouté · **Diagnostic Capillaire 5 000 F → CONSULTATION CAPILLAIRE PREMIUM 30 000 F** (⚠️ c'est un **rendez-vous**, pas un formulaire : l'analyse se fait pendant la consultation) · **DA « LA LUMIÈRE »** = *la lumière qu'on approche d'une peau, d'abord pour la lire, ensuite pour la révéler* → **une animation par zone** (la lampe qui passe · le filet · les trois foyers · le défilé · l'examen · le trait qui se trace · les étapes qui s'allument · le créneau qui s'illumine · le halo qui se referme) + **onze croquis, un par soin** (il y en avait quatre) · **19 ambiances générées ~2,66 $** ⛔ aucune ne montre visage/peau/cheveu/main/produit/intérieur · ⏳ **Mongazi veut des images de SOINS** (gestes, massages) : **`_outils/_gen_soins.py` est prêt**, mais **WaveSpeed est à 0,03 $ et Higgsfield à 0 crédit** — recharger, lancer, regarder, `--poser` · ⛔ **AU SURVOL LES BOUTONS PASSAIENT EN OR ET LE TEXTE RESTAIT CRÈME : 3,29:1** (*un aplat d'or porte du texte foncé*) ; défauts antérieurs : « Accueil » 2,72 · « réalisé par » 2,49 · pastille de filtre Cozy **1,59** · nouvelles valeurs `--or-texte:#7d5f18` `--gris-f:#63605a` `--menthe-f:#42695b` `--rose-texte:#9c5468` · **`_outils/_qc.py` MESURE LE CONTRASTE SUR LES PIXELS RENDUS** (136 verts clinique · 29 hub · 32 INA · 32 Cozy) ⚠️ **quatre fois c'est la SONDE qui mentait** (elle lisait la couleur après l'avoir rendue transparente · mesurait sous la bande de bord · mesurait pendant la révélation · accusait une image rognée par `overflow:hidden`) · ⛔ **les pastilles sociales se posaient SUR « ENTRER » et sur les titres** → **bande de bord opaque sur les 4 pages** · ⚠️ **une règle posée AVANT celle qu'elle corrige ne sert à rien** (bande d'image sur le sous-titre des 3 univers) · ⚠️ `.marble::before` **plein écran en `mix-blend-mode` animé en boucle** retiré du hub ET d'INA (dépense mesurée sur Angy Art) · ⛔ `consultation-peau.jpg` est un **avant/après de provenance inconnue** : jamais intégré, ne doit pas l'être · ✅ **EN LIGNE le 2026-09-05** ⚠️ **ON NE DÉPLOIE PLUS AVEC `.` MAIS AVEC `_dist`** (`python _outils/_dist.py` puis `wrangler pages deploy _dist --project-name luxury-club-229 --branch main` ; ⛔ depuis le 2026-09-11 il exclut aussi **le devis tablette à 420 000 F**, posé dans le dossier du site par une branche du 2026-08-29, qui serait parti en ligne) : ⛔ **`CONTEXT.md` (notes internes, prix) et 7,2 Mo de photos SOURCES de Gloria (`assets/_inbox/`) étaient publiquement téléchargeables** — mesuré en 200, référencés nulle part, depuis des mois ; le livrable passe de 36 Mo à **9,9 Mo** · ⛔ **`404.html` ajoutée** : sans elle Pages servait **l'accueil en 200** pour toute adresse inconnue · **`_headers`** = en-têtes de sécurité + cache **d'une heure** sur `/assets/*` ⚠️ **jamais `immutable`** ici (pas de `?v=` sur les images) · ⏳ **une copie périmée survit dans le cache DE PAGES** (pas celui de la zone : ni `purge_everything` ni la purge par URL ne l'atteignent, une clé fraîche rend déjà 404) — expire seule sous 7 jours, revérifier après le **2026-09-12** · 🤖 **PASSE GEO 2026-09-09** (skill `ai-seo`) : **la porte d'abord** — Cloudflare bloque les robots d'IA par défaut, **vérifié en se présentant comme chacun** (GPTBot, ClaudeBot, PerplexityBot, Googlebot : **200**), et le `robots.txt` les nomme · **une FAQ de 8 questions** écrite pour être citée (une question posée comme on la pose, 40-60 mots qui tiennent debout seuls) ⛔ **chaque réponse vient de la page** et ⚠️ **une phrase inventée a été attrapée avant publication** (« l'acompte se déduit du montant » : le site dit qu'il valide le créneau, jamais qu'il se déduit) · ⚠️ **le `FAQPage` est LU dans les questions visibles** et **un contrôle compare les deux côtés** · **`/llms.txt` et `/tarifs.md`** produits par `_outils/_llms.py` **en lisant les pages** (un agent qui compare des prestations lit un fichier, il ne rend pas une page) ⚠️ **à relancer après tout changement de tarif ou de FAQ** · **QC 136 → 147** · ⏳ **ce qui pèse le plus ne se fait pas d'ici** : une marque est citée **6,5× plus via un tiers** que via son domaine (fiche Google, annuaires) ⛔ **aucune statistique inventée** · 🔍 **PASSE SEO 2026-09-05, tout mesuré en ligne** : ⛔ **CLS 0,52 / 0,51 / 0,19** (seuil 0,1) — **mon rai de lumière s'animait en `left`** et pesait 0,49 à lui seul (→ `transform` ; *on anime `transform` et `opacity`, jamais une propriété de mise en page*), la **rangée de filtres de Cozy** était construite en JS (⚠️ **réserver la hauteur ne suffit pas** : une liste FIXE s'écrit dans la page), le **menu + la grille d'INA** poussaient le pied de 600 px → **après : 0,003 · 0,002 · 0,010** ⚠️ **alléger les images RÉVEILLE le décalage** (INA 0,013 → 0,193 juste après) · ⛔ **la page INA pesait 1,5 Mo** : 26 photos en 1179 px (export brut de téléphone, jusqu'à 350 Ko) quand les 25 autres font 28 Ko → `_outils/_alleger.py` **3 287 → 725 Ko**, avant/après indiscernable, **INA 1 508 → 450 Ko** · **balisage LU dans la page** (`_outils/_jsonld.py`) : horaires lundi→samedi + **11 soins en `Offer`** ⛔ aucune note, aucun avis, **aucune adresse inventée** · les **3 pages d'impression étaient indexables** → `noindex` · ⏳ **fiche Google, Search Console et l'ADRESSE EXACTE ne se font pas d'ici** | **0167975626** |

## 🟢 30/11 : SITE ROUVERT, refonte 3D en production
- Dernière passe au téléphone sur le cabinet (son en pastille, fiche compacte) : `REFONTE-26-11.md` vague 8.
- Mongazi : « Rouvrir maintenant ». Déploiement `d2feabc9`, vérifié par le corps. `MAINTENANCE.md` supprimé : publier =
  `python _outils/_dist.py` puis `wrangler pages deploy _dist --project-name luxury-club-229 --branch main`
  (essais : `--branch apercu`). Remettre la maintenance : `wrangler pages deploy _maintenance --project-name luxury-club-229 --branch main`.
- Attend encore : ses photos avant / après, nouveaux soins visage, routines INA ; le prix Mobile Money (Mongazi).


## 🟡 08/12 : LA BOUTIQUE 3D INA (visite à la première personne, en plus de la vitrine)
- En essai privé : https://claude.ai/artifact/QG69oURyDyyy8cCD7jxiLG (v5). Source dans le dépôt PRIVÉ `nebula-apercus`
  (`_socle/essais/boutique-ina/`). Dehors et porte, balade libre, 34 produits en 3D, sac, conseillère par questions,
  arches par sous-catégorie, comptoir arrondi, arche au logo, écran d'exposition et affiches, sons Pixabay.
- ⛔ Les modèles 3D des produits restent privés jusqu'à la validation de Sabrina, modèle par modèle.
- ⛔ Les avant/après ne passent jamais par git : l'écran les lira sur le site au déploiement (`window.INA_RESULTATS`).
- Logo INA LUXURY : `assets/images/logos/ina-luxury-{plaque,or-clair,or-sombre}.{svg,png}` (transcription du logo CSS ;
  le PNG est la version sûre hors navigateur).
- Récit : `_memoire/conversations/2026-12-08-boutique-ina-3d.md`.

- **09/12 : EN LIGNE EN APERÇU** : https://apercu.luxury-club-229.pages.dev/boutique-3d/ (bouton « Visiter la boutique en 3D »
  sur la page INA de l'aperçu). Publier = `python _outils/_dist.py --boutique-3d` puis `wrangler pages deploy _dist
  --project-name luxury-club-229 --branch apercu`. ⚠️ **Sans `--boutique-3d`, le déploiement efface la boutique** (instantané
  complet). ⏳ Production (luxuryclub229.com) : sur décision de Mongazi, après validation des modèles par Sabrina et le passage
  des commandes sur SON WhatsApp (aujourd'hui NEBULA, mention « démonstration »). Cache : `/boutique-3d/*` une heure, page et
  catalogue en `no-cache` (`_headers`). Vente : bulle de la conseillère, routine numérotée « Ajouter toute la routine »,
  étiquette par zone, produit qui se lève.
- ✅ **09/12 : ACCORD DE SABRINA** (transmis par Mongazi) : ses 34 produits modélisés en 3D peuvent aller en ligne.
  Restent : le passage des commandes sur SON WhatsApp, et la décision de production de Mongazi.

## 2026-12-09 (soir) · LA PORTE DE LA BOUTIQUE 3D SUR LA PAGE INA (déploiement `ceeb1d6f`)
Mongazi : « déployer sur INA Luxury l'immersion 3D, ça doit être bien visible ». Avant, la boutique n'était annoncée que
par un petit bouton posé par `_dist.py` à côté de « Faire ma consultation », SOUS toute la galerie 3D : invisible.
- **« La porte »**, tout en haut de `/ina-luxury` (section `#porte-3d`, avant la galerie des arches) : « Poussez la porte
  de la boutique INA », la vraie façade de la boutique (capture de la boutique 3D elle-même, `assets/images/ina-luxury/
  boutique-3d/`, 10 à 47 Ko, ordinateur et téléphone), bouton « Entrer dans la boutique ». Animation signature : un rai de
  lumière au milieu, l'image s'ouvre depuis le centre comme deux battants, lente avancée vers la porte ; au clic on
  FRANCHIT la porte (zoom dans l'embrasure, l'intérieur apparaît) puis la boutique s'ouvre. Elle attend la fin de l'écran
  d'accueil pour s'ouvrir. `prefers-reduced-motion` : rien ne bouge.
- **Partout ailleurs** : bouton or « Boutique 3D » dans l'en-tête (ordinateur, en-tête passé en grille 1fr/auto/1fr : le
  logo est enfin centré), pastille « 3D » à gauche de la barre du bas (toutes tailles), premier raccourci du Menu
  (`_menu_poser.py`), et le bouton près de la consultation (désormais dans la source).
- **Or plus clair** (`--b3d-or`) pour ces boutons : au téléphone le bouton fait toute la largeur et `--gold-grad`
  finissait à 4,21:1 sous le texte (mesuré par le QC).
- ⛔ **DÉFAUT TROUVÉ ET CORRIGÉ** : l'appel d'INIT de `render()` défilait jusqu'au catalogue AVANT que la galerie 3D ait
  pris sa hauteur : la visiteuse arrivait au milieu de la galerie (« 01 Visage »), jamais en haut. `render.dejaRendu`.
- **Publication** : la boutique part **d'office** (`python _outils/_dist.py`) ; si la source privée manque, le script
  s'arrête au lieu de publier une porte qui mène à une 404. `--sans-boutique-3d` retire les 5 blocs `<!--B3D-->` et le
  raccourci du Menu (vérifié : 0 lien restant). ⚠️ Ne jamais écrire les marqueurs eux-mêmes dans un commentaire
  (le premier essai du retrait s'arrêtait au milieu du CSS).
- **QC** INA : 28 verts en 390 et en 1440 (4 contrôles neufs : la page s'ouvre en haut, la porte s'ouvre, le bouton tient
  dans le premier écran au-dessus de la barre du bas, la boutique est annoncée partout ; contrastes de la porte mesurés).
- Vérifié en ligne par le corps (4 adresses, 297 292 octets) et dans un vrai navigateur : porte ouverte, défilement 0,
  le bouton mène à luxuryclub229.com/boutique-3d/.

## 2026-12-09 (nuit) · LA BOUTIQUE 3D, LES RETOURS DE MONGAZI UN PAR UN (dernier déploiement `24f702d0`)
Source privée `nebula-apercus/_socle/essais/boutique-ina/index.html` (commits e587676 → adde579). Chaque point vérifié en
local (Playwright, GPU) et dans la page servie ; plusieurs dans le Chrome de Mongazi.
1. **`<meta name="viewport">` manquait** : l'iPhone affichait 980 px réduits (boutons, chargement, textes à 40 %).
2. **Le Panier clignotait** : la classe `.rond` servait aussi au cercle animé du chargement (→ `.ronde`).
3. **Qualité adaptée sans chute** : MSAA sur téléphone ; carte intégrée Intel = FXAA dans une image intermédiaire marquée
   `isXRRenderTarget` (tons et sRGB dans les matières : mélanges identiques à l'écran ; en linéaire la lueur des niches
   disparaissait) ; jamais sous la définition de l'écran à l'arrêt ; définition dynamique (×0,85 seulement en mouvement) ;
   plafond 4K (3840 × 2160, ×3 au plus) ; Intel : vernis, ombres des projecteurs et lampes cuites coupés d'un coup (UNE
   compilation) ; `compileAsync` : chargement 38 → 14 s sur l'Intel HD 5500 ; visite à 43-60 i/s (16 avant).
4. **Plaques de texte** à 2 048 px/m qui tiennent en hauteur (« CRÈMES », « SÉRUMS » coupés).
5. **Rayures noires de la porte** : montants et linteau à 6 mm du mur (deux surfaces au même endroit).
6. **Regard** : glisser sur la largeur tourne de ce que l'écran montre (avant 100° pour 36° visibles) ; virages à 1,5 rad/s.
7. **La marche du salon d'Hillary** : 1,3 m/s, un pas tous les 0,68 m (tête 2,2 cm, son Kenney CC0), îlots contournés.
8. **Repères** dans la scène : zones (« Visage · 9 »), rayons (« Crèmes · 3 »), « Parler à la conseillère », « Sortir ».
9. **La rue** : la boutique au pied d'un immeuble de Cotonou (étages, voisins, chaussée, réverbères, ciel, vitrines aux
   VRAIS produits, palmiers, plaque « COTONOU · BÉNIN ») ; musique étouffée dehors (passe-bas 650 Hz, Web Audio).
10. **Sortir vers les autres mondes** : « Voulez-vous aller dans une autre boutique ? » → salon d'Hillary (il arrive sur SON
    trottoir), hall Luxury Club 229, clinique, cabinet ; voile d'or « Vers … » puis redirection ; retour arrière propre.
11. **Le site plus compact au téléphone** (`salon3d.css`, en fin de feuille) : 44 px sous le doigt, 34-36 à l'œil (bord
    transparent), deux boutons sur une ligne ; fiche de l'accueil 263 → 172 px, du cabinet 405 → 308 px ; QC 390 verts.
12. **Le coffret LIPIBOXE** : face avant redressée (4 coins relevés au pixel), motif de lèvres à l'échelle sur les autres
    faces (`fabriquer_produits.py`, `REDRESSES`).
13. **La vraie photo dans la fiche** (catalogue du site, 700 px, agrandie d'un toucher) ; **étiquettes 2 048 px** pour les
    produits de la zone où l'on s'arrête (seule l'image change, la zone quittée rend sa mémoire).
14. **Le produit pris en main finit ÉTIQUETTE FACE À SOI** (`7853f951`) : la levée tournait de 135° et ce tour était GARDÉ
    comme orientation (le Savon Noir Papaya se présentait de dos) ; la levée fait un tour complet et se pose face à soi.
    Vérifié sur les 34 produits (planche). La version détaillée d'un produit reposé rend la mémoire de la carte graphique.
⏳ **Limite honnête** : les photos détourées qui font les modèles sont minuscules (Rose Hydra Sérum 211 px de large une fois
agrandi, Nettoyant Ice 246, Sérum Ice 315…) : une étiquette 4K sur le modèle exige de NOUVELLES photos (face, dos, bien
éclairées). Étape intermédiaire possible : redétourer depuis les photos du catalogue (700 px). ⏳ Le Lip Jelly (verre) se
« tourne » mal (bandes). ⏳ Lien vers le salon d'Hillary : son accord écrit est toujours à déposer.

### 2026-12-09 (nuit, suite) · L'UNIVERS NEBULA
Mongazi : à la sortie, seuls des espaces 3D faits par NEBULA (« il s'agit là de l'univers virtuel »), puis « les trois univers
[hall, clinique, cabinet], garde-les ». Liste commune : salon d'Hillary, boutique INA, hall Luxury Club 229, Luxury Skin Clinic,
cabinet d'harmonisation ; chaque lieu ne se propose pas lui-même. ⚠️ **DEUX copies de la liste** : `monde/socle/univers.js`
(salon d'Hillary) et `UNIVERS` dans la boutique INA (dépôt privé) : un lieu de plus = les deux à mettre à jour. Le salon
d'Hillary propose désormais l'univers quand on ressort sur son trottoir (+ repère « Autres boutiques NEBULA ») : QC 78/78,
déploiement salon `41315cf7`, boutique `a731356e`.

## 2026-12-16 · LA BOUTIQUE 3D RÉPARÉE AU TÉLÉPHONE (déploiement `f7522211`)
Mongazi, sur iPhone ET Android : « bloquée au chargement », « écran noir après Entrer », « saccades très fortes ».
Causes trouvées dans la boutique (`nebula-apercus/_socle/essais/boutique-ina/index.html`, commit `8740960`) :
- **aucune reprise après perte de la carte graphique** (pas de `webglcontextlost`) → écran noir pour toujours ;
- **trois attentes sans fin** au chargement (34 produits en `Promise.all` sans `catch`, `gestion.onLoad`, la cuisson) :
  un seul fichier qui cale en 3G et le flacon restait figé ;
- **téléphone rendu trop lourd** : plancher densité × 0,67 (2x forcé sur iPhone), jusqu'à 3x, allègement des matières
  réservé aux cartes Intel ; et à chaque rayon, **toutes** les étiquettes 2 048 px de la zone chargées dans la même seconde ;
- **les textures n'allaient à la carte graphique qu'à leur première apparition** : « Entrer » gelait l'onglet.
Corrigé : produits à 2 essais de 25 s, attente tant que ça avance (20 s sans progrès = on ouvre), cuisson 20 s,
compilation 30 s · filet visible après 45 s figées (« Ouvrir la version légère » / « Voir les produits ») · perte de
contexte → la page se rallume en **version légère** (`?leger=1`, gardée pour la session) · téléphone : plancher 1,5
(1,25 en mouvement), 2x au plus, sans vernis ni ombres douces d'emblée, tout l'allègement derrière le flacon s'il dépasse
20 ms · étiquettes de zone une par une, aucune à 4 Go ou moins ni en léger · textures envoyées pendant le chargement.
Mesuré (banc 390 × 844 densité 3 et 1440, Intel HD 5500) : **gel après Entrer 4,9 s → 0,66 s**, prête 26 → 18 s (PC) ;
produit coupé + image bloquée : **s'ouvre en 43 s** (avant : jamais) ; perte forcée : **rallumée en léger en 8 s, 60 i/s**.
Site (`salon3d/moteur.js`, commit `63e2911`) : perte de contexte → la 3D se retire, la page normale reste. QC verts :
hall 23 + 24, INA 28, clinique 98, cabinet 18. ⚠️ Modules 3D en `no-cache` : `moteur.js` part sans bump de version.
⏳ **Mongazi teste sur SON iPhone et un Android** : `luxuryclub229.com/boutique-3d/?mesure` (le compteur dit téléphone,
LÉGER, mémoire, contexte perdu) et le hall. Détail : `_memoire/conversations/2026-12-16-luxury-reparation-teaser.md`.

## 2026-12-17 · LA BOUTIQUE 3D INA DANS NOS VIDÉOS TIKTOK
- Deux vidéos du compte **@nebula__agency** montrent la boutique 3D INA (luxuryclub229.com) : A « Le test de minuit »
  (75 s) et B « Le pot qui reste » (31 s, un pot de baume qui parle). Ce sont des vidéos de NEBULA, pas des livrables du
  client. Aucune image générée d'un produit INA, aucune vraie personne à l'image.
- B est prévue le 17/12 à 19 h 30, A le samedi 19/12 vers 14 h (Mongazi les publie lui-même).
- La première vidéo brute de la boutique (12/12, 16 000 vues, +82 abonnés) a montré que la boutique attire : si la
  boutique change de façon visible, prévenir avant de refaire une vidéo. Sources :
  `_studio-video/src/tiktok-ina/SCRIPT.md`, `_studio-video/src/tiktok-ina-b/SCRIPT.md`,
  `_memoire/conversations/2026-12-17-teaser-ina-et-video-b.md`.
