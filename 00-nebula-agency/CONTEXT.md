# CONTEXT — Nebula Agency (site de l'agence)

## 🔴 REPRENDRE ICI (25/12/2026) : la v10, « la vue éclatée »

La refonte est dans **`v10/`** et **EN LIGNE** sur www.nebula-agency.online (nouveau style et questionnaire : déploiement `550ff9a0` du 25/12, 427 fichiers
vérifiés) : lire `v10/BIBLE.md`. Retour en arrière (Cloudflare → Pages → Rollback) : `86baa717` (voyage aux sept portes, 24/12), `8f0ffa49` (v9).
⚠️ **La grille ci-dessous est celle de la v9 et elle est périmée** : pour la v10, la seule source est `v10/_outils/services.json`
(domaine jamais offert, événement, faire-part, portfolio et boutique 3D ajoutés, outil sur mesure retiré).

## Identité

- **Nom** : Nebula Agency
- **Type** : Agence web personnelle
- **Cible** : Artisans, créateurs, petites marques cherchant une vitrine soignée.

## Positionnement

Vitrines élégantes, modernes, rapides à livrer.
Esthétique premium accessible, pas de templates génériques.

**Positionnement 2026-07-03 (adopté par Mongazi)** : NEBULA se positionne en **studio de
solutions verticales / éditeur de logiciels métier** (*vertical SaaS*). Au-delà des
vitrines, l'agence propose désormais la **digitalisation sectorielle** : concevoir un
outil digital pensé pour le secteur du client (ex. Digital HSE pour l'industrie,
Vendora pour le commerce). Slogan : « Un outil pensé pour votre secteur, pas un site
générique. » Ce service phare est mis en avant sur le site (bloc `.vsaas` en bas de la
section Services). Voir mémoire `project_positionnement-vertical`.

## Grille tarifaire actuelle (2026-09-02)

> ⚠️ **La source de vérité est `_documents/nebula-agency/vente/00-SOCLE-COMMERCIAL.md`**, et
> l'article 4.1 du contrat partenaire en est la copie signée. Ce tableau ne fait que la refléter.

| Service | Setup | Récurrent |
|---|---|---|
| Catalogue Digital + QR Code (jusqu'à 20 produits) | **50 000 FCFA** | 20 000 F / 6 mois |
| Lot de 10 produits supplémentaires | **15 000 FCFA** | pas de récurrent propre |
| Vitrine Digitale + QR Code (une page) | **150 000 FCFA** | 20 000 F / 6 mois |
| Page supplémentaire | **30 000 FCFA** | pas de récurrent propre |
| QR Code Google Review | **30 000 FCFA** | aucun abonnement |
| Outil Digital sur mesure | **55 000 à 500 000 FCFA**, selon configurateur | selon dossier |
| Nom de domaine | offert la 1re année | puis 16 000 F par an |
| Réactivation d'un site coupé | **5 000 FCFA** | en sus du semestre dû |

⛔ **Fiche Google Maps et Avatar IA ne sont plus des offres** : elles ne figurent ni au socle,
ni au tableau 4.1 du contrat, et l'article 4.4 dit « les offres du tableau, **et elles
seules** ». Elles traînaient encore dans `SERVICES` du portail partenaires et dans le kit,
retirées du kit le 2026-09-10.

**Délai affiché** : **5 à 7 jours** partout (hero, métriques, why, étapes, CTAs).
Ancien « 48h / 48-72h » remplacé le 2026-05-30.

**Abonnement** : **20 000 FCFA tous les 6 mois** (par semestre) pour la Vitrine et le
Catalogue Digital. Il couvre l'hébergement, la sécurité **et les modifications de contenu**
(textes, prix, photos, ajout ou retrait de produits). Une refonte du design, de nouvelles
fonctionnalités ou de nouvelles pages font l'objet d'un devis à part.
*(Passé de 15 000 à 20 000 F le 2026-07-31, modifications comprises. Le site v9 l'affiche
correctement depuis ; c'est ce tableau qui était resté en retard, corrigé le 2026-09-10.
Corrigé le 2026-06-20 : était affiché par erreur « /mois ».)*

**Sans paiement, le site est coupé au 8e jour** : 7 jours de courtoisie, puis hébergement et
sécurité interrompus, données gardées 6 mois. Réactivation **5 000 F** (contrat art. 6.2 bis).

## État

- **Version actuelle** : **v9.9.5** (`nebula_agency_v9.html` = `index.html` en prod ; + facturation/factures normalisées + fourchette 55 000 – 500 000 F ; portfolio à 9 cartes ; débordement mobile corrigé)
- **Statut** : **LIVE** https://www.nebula-agency.online (Cloudflare Pages, projet `nebula-agency`, déployé 2026-07-02)
- **v8 conservé** (`nebula_agency_v8.html`) pour retour arrière.

### Historique des versions

#### v9.9.5 — 2026-08-16 (le débordement de 6 px sur téléphone)

Ce n'était pas une mise en page trop large : **c'était l'animation d'apparition**.

`.rv-right` part à `translateX(30px)` et revient à zéro quand la section se révèle.
Deux éléments la portent, `.stats-panel` (bloc « pourquoi ») et `.form` (bloc
« commander ») : **tant qu'ils n'ont pas été révélés, ils dépassent de 30 px à droite**,
ce qui donnait 6 px de trop sur un écran de 390.

⚠️ **C'est pour ça que la mesure était trompeuse** : au repos, 6 px ; après avoir fait
défiler toute la page, 0. Mesurer une seule fois, après défilement, ne montre rien.

Remède : `section{overflow-x:clip}`.
- **`clip` et pas `hidden`** : `hidden` créerait un conteneur de défilement et
  **casserait le `position:sticky`** du panneau de statistiques sur grand écran.
  Vérifié avant/après : comportement identique.
- `body{overflow-x:hidden}` existait déjà mais ne servait à rien ici : quand `html` est
  en `visible`, l'overflow du `body` **est propagé au viewport**, donc le `body` lui-même
  ne rogne plus rien.

Vérifié à 360, 390, 414, 768, 1024 et 1440 px, **au repos et après défilement** : 0 px
partout. Le formulaire de commande se révèle bien sur téléphone (page de 18 289 px de
haut à 390 px : il faut descendre pour le voir apparaître). Déployé et vérifié en ligne.

#### v9.9.4 — 2026-08-16 (portfolio remis à jour : 4 cartes → 9, dont une morte)

Signalé par Mongazi : « les liens dans le portfolio ne sont pas à jour ».

**Ce qui était en ligne, et faux :**
- ⛔ `luxuryskinclinic.netlify.app/ina-luxury.html` → **404, site entièrement disparu**
  (la racine aussi). Un prospect qui cliquait « voir nos réalisations » tombait sur une
  page d'erreur. Remplacé par **`luxuryclub229.com`**, qui est le même client (Gloria) à
  sa nouvelle adresse : INA Luxury et Skin Clinic y sont deux des trois univers.
- ⛔ **La page partenaires donnait 11 fois cette adresse morte** dans des messages prêts à
  envoyer aux prospects (« un exemple de ce qu'on fait : … »). Remplacée partout par
  `hillary-m-styl.pages.dev`.
- ⚠️ Grain d'Esthétique pointait encore sur l'ancien Netlify au lieu de
  **`graindesthetique.com`** (migration faite, portfolio pas suivi).
- ⚠️ Weinkeller pointait sur `/weinkeller.html`, qui redirige vers `/weinkeller`.

**Les 9 cartes, dans l'ordre** : Hillary M. Styl · ANGY ART · Djambar Team · Au Braisé d'Or ·
Miss cakes · HH Design · Weinkeller by CK · Luxury Club 229 · Grain d'Esthétique.
Les 5 nouveaux clients (Hillary, ANGY ART, Au Braisé d'Or, Miss cakes, HH Design) n'y
figuraient pas du tout alors qu'ils sont livrés et en ligne.

**Vignettes** : recapturées à 1280x820 (le ratio exact de la carte, 880/564), réduites à
720 px et encodées en WebP q62 → 12 à 29 Ko de base64 chacune. Le fichier passe de
**423 à 497 Ko**. ⚠️ Une vignette en base64 n'est **pas** différée par `loading="lazy"` :
tout est payé au premier chargement. Si le poids devient un souci, les sortir en fichiers
`.webp` dans `assets/` est le seul vrai remède.

`llms.txt` (qui, lui, était déjà à jour) complété avec **ANGY ART**.

Contrôlé avant déploiement : 9 vignettes chargées, 0 erreur JS, 0 débordement en plus.
⚠️ **Débordement horizontal de 6 px sur 390 px : il existait déjà avant** (mesuré sur la
version d'avant), il n'a pas été introduit ici et reste à corriger.

#### v9.9.3 — 2026-07-03 (facturation + fourchette recalibrée 55 000 – 500 000 F)
- **Facturation** : nouvelle option dans « 02 · Traitement » (question « Qu'attendez-vous de
  l'outil ? »), `id="q_a8"` « Factures normalisées & devis », `data-price="120000"`.
  ⚠️ « facture normalisée » au Bénin = facture conforme DGI (e-MECeF/MECeF) → la livraison réelle
  suppose l'intégration au système fiscal certifié (ou un partenaire agréé) ; sur le site c'est
  une capacité vendable, la conformité se traite au cas par cas côté projet.
- **Fourchette recalibrée** selon la demande (contexte éco/politique/culturel + SMIC) :
  - **Plancher 55 000 F conservé = SMIC Bénin** (reste accessible localement).
  - **Plafond relevé 300 000 → 500 000 F** (`DEVIS.plafond`) pour rester haut de gamme et
    absorber les projets plus lourds (cockpit 180k, app 300k, facturation 120k, IA… saturaient
    vite l'ancien plafond 300k → granularité retrouvée).
  - **Mention « tarif export sur mesure »** pour les projets international / Europe (le but est
    aussi de conquérir l'extérieur ; les vrais prix € se traitent séparément — piste : double
    marché FCFA/€ dans une évolution ultérieure).
- **NOVA en phase** (`server.py agency_brain`) : 55 000 (SMIC) → 500 000 FCFA + facturation +
  cockpit + tarif export Europe.
- Déployé Cloudflare + vérifié 200 (plafond 500000 / q_a8 / tarif export / max 500k OK).
  `py_compile server.py` OK (backend auto-déployé au push).

#### v9.9.2 — 2026-07-03 (option « Cockpit / poste de pilotage (tout-en-un) »)
- Mongazi demande le concept de **cockpit** (« qui regroupe absolument tout pour tout suivre,
  comme Digital HSE »). Distinction posée : **tableau de bord** = écran de suivi (souvent 1 sujet) ;
  **cockpit / poste de pilotage** = version **tout-en-un** qui centralise TOUT sur un écran
  (tous les indicateurs + alertes + actions rapides, domaines croisés).
- Ajout d'une **option distincte** dans le configurateur (question « Sortie ») :
  « **Cockpit (tout-en-un)** », `data-price="180000"` (entre tableau de bord 100 k et app mobile
  300 k) → **levier de prix** : la fourchette du devis monte automatiquement quand le client le choisit.
- Phrase d'aide `.q-hint` réécrite pour distinguer clairement les deux mots (réf. Cockpit Digital HSE).
- Déployé + vérifié 200 (COCKPIT LABEL/HINT + PRICE 180000 OK). Choisi par défaut (option premium)
  faute de réponse à la question ; réversible en un mot.

#### v9.9.1 — 2026-07-03 (intitulé « Tableau de bord » clarifié dans le configurateur)
- Mongazi ne comprenait pas le mot « tableau de bord » dans la question « Sous quelle forme
  voulez-vous le résultat ? » du configurateur de devis — donc ses clients non plus.
- Intitulé rendu **explicite** : « Tableau de bord (graphiques & suivi) » + **phrase d'aide**
  (`.q-hint` sous la question) : « écran en ligne vivant, graphiques (courbes, camemberts),
  carrousels et animations pour suivre et analyser en direct » (référence = Cockpit Digital HSE).
- Valeur envoyée au brief WhatsApp/email enrichie de même. **Aucun changement de prix**
  (data-price inchangé à 100 000 F). Déployé + vérifié 200 (HINT/LABEL OK).

#### v9.9 — 2026-07-03 (vrai logo PNG + écran de chargement cosmique)
- **Logo réel** : le logo NEBULA (`_partage/logo nebula agency.JPG`, galaxie violet/bleu +
  wordmark, sur fond noir) **détouré en PNG transparent** (alpha = luminance via Pillow, garde
  le halo). Enregistré dans `_partage/logo-nebula-transparent.png` (complet) et
  `_partage/logo-nebula-icon.png` (icône seule = tourbillon). Embarqué en **WebP base64**
  optimisé (full 83 Ko, icône 15 Ko) via classes CSS `.nb-logo` (complet) et `.nb-mark` (icône).
- **Nav + footer** : les anciens logos SVG orbitaux (`<svg class="brand-mark">`) remplacés par
  l'**icône PNG** (`.nb-mark`, 66×28), texte « NEBULA AGENCY » conservé à côté.
- **Écran de chargement cosmique** (`#preloader`) à l'entrée : logo complet centré + halo violet
  pulsant + **anneau orbital** (conic-gradient masqué qui tourne) + barre de chargement lumineuse,
  sur fond radial sombre. Se masque à `window.load` (min 1,1 s, filet JS 4 s + fallback CSS 5,5 s),
  `prefers-reduced-motion` respecté. Vérifié visuellement (capture headless) : rendu conforme.
- Process image = Pillow (`logo_assets.py`) : luminance→alpha + trim bbox + WebP q86. ⚠️ un logo
  glow sur fond noir se détoure mieux par **luminance-alpha** que par rembg (garde le halo).
- QC : `node --check` (3 scripts inline OK), déployé + vérifié 200 + capture nav/loader.

#### v9.8 — 2026-07-03 (configurateur « cadrage projet » à fourchette 55k–300k)
- Le configurateur de devis (modale `#devisModal`) est refondu sur le modèle du fichier
  `_partage/nebula-cadrage-projet-devis.html` fourni par Mongazi : **questionnaire en 3 temps
  Entrée → Traitement → Sortie** (+ identité + détails), en **pastilles d'options** (`.dm .opt`,
  cochables), chaque option portant un `data-price`. Habillé dans le thème cosmique du site.
- **Sortie = FOURCHETTE en direct** (`#dm-range`, ex. « 55 000 – 120 000 F »), **bornée par Mongazi :
  min 55 000 F, max 300 000 F** (`DEVIS={base:60000,factMin:.9,factMax:1.25,plancher:55000,plafond:300000,pas:5000}`).
  Base 60 000 + somme des `data-price`, min=clamp(round(total×.9)), max=clamp(round(total×1.25)).
- Envoi = WhatsApp + email auto + lead (`POST /api/site-lead`, `devis_email:true`). L'ancienne logique
  SaaS vertical (chiffre unique + abonnement /6 mois) est **remplacée**.
- **NOVA aligné** (`server.py` `agency_brain()`) : l'estimation en ligne va désormais de **55 000 à
  300 000 F** (fin du « à partir de 200 000 F »). ⚠️ règle : garder NOVA en phase avec le devis du site.
- QC : `node --check` (2 scripts OK), `py_compile` OK, fourchette simulée (vide 55k–75k, gros projet
  plafonné 300k). Déployé + vérifié 200. Backend auto-déployé (commit `8a068bd` RUNNING).

#### v9.7 — 2026-07-03 (NOVA remis sur le site + cerveau mis à jour)
- **Widget NOVA remis** (assistant IA) : bouton flottant « Discuter avec NOVA » + panneau
  de chat cosmique (bas-droite ; le bouton audio décalé à `bottom:86px` pour ne pas se
  chevaucher). Appelle `POST https://nebula-affilies-production.up.railway.app/api/agency-chat`
  (`{messages}` → `{reply}`, rate-limité) — endpoint public déjà existant. Script isolé
  (bloc `<script>` séparé), `node --check` OK. Greeting mentionne les logiciels métier.
- **Cerveau NOVA mis à jour** (`nebula-affilies/server.py` → `agency_brain()`) : NOVA connaît
  désormais l'offre **Digitalisation sectorielle / logiciel métier / SaaS vertical** (à partir
  de 200 000 F + abonnement /6 mois, configurateur de devis en ligne), au lieu de dire « on ne
  fait pas ça ». Avatar IA (retiré du site) enlevé du discours. ⚠️ **garder `agency_brain()` en
  phase avec les offres du site** à chaque évolution. Backend auto-déployé (commit `d590cc6`
  RUNNING), NOVA re-testé : répond correctement sur le SaaS vertical.

#### v9.6 — 2026-07-03 (configurateur de devis SaaS vertical + email auto)
- **Modale de devis** (`#devisModal`) ouverte par le bouton du service phare : le client
  choisit secteur, point de départ, 9 fonctionnalités, ampleur (utilisateurs/sites/
  contenus/délai), coordonnées → **estimation calculée EN DIRECT** (mise en service /
  abonnement / acompte) puis **envoi du devis chiffré sur WhatsApp**.
- **Grille de prix** isolée dans l'objet JS `DEVIS` (éditable par Mongazi). Décisions Mongazi :
  **plancher 300 000 F** (`DEVIS.min`, jamais en dessous) · affichage **« à partir de »** ·
  **abonnement /6 mois** (semestre, comme les vitrines) · le prix sort automatiquement selon
  ce que veut le client (pas de négociation).
- **Email automatique du devis au client** : `nebula-affilies/server.py` → nouvelle fonction
  `send_devis_email()` (Resend) ; `/api/site-lead` envoie l'email si `devis_email:true` + email.
  ✅ **ACTIF EN PROD** : Railway auto-déploie à chaque push (service `nebula-affilies`, projet
  `impartial-achievement`) — commit `6603dde` déployé RUNNING. ⚠️ Railway = **auto-deploy on
  push main** (pas besoin de `railway up`, juste pousser).
- QC : JS vérifié `node --check`, `server.py` `py_compile` OK, déployé + vérifié 200.

#### v9.5 — 2026-07-03 (service phare « Digitalisation sectorielle / SaaS vertical »)
- **Nouveau bloc `.vsaas`** ajouté en bas de la section Services (sous les 3 cartes) :
  offre phare **« Digitalisation sectorielle : votre logiciel métier »** (badge « Nouveau ·
  SaaS vertical », 3 atouts = Pensé pour votre secteur / Automatise votre métier / Évolue
  avec vous, chips secteurs HSE·Commerce·Immobilier·Santé·« Votre secteur ? », CTA « Parlons
  de votre secteur » → #order avec `setTier('Plusieurs services / besoin de conseils')`,
  mention « Sur devis »). Panneau cosmique (dégradé + bordure gradient masquée), responsive.
- **Chapeau Services** reformulé : « Du **site vitrine** au **logiciel métier** conçu pour
  votre secteur… » (introduit l'offre + retire un em-dash).
- **Vision/directive mises à jour** : `CLAUDE.md` (Mission + Positionnement) et ce CONTEXT
  (section Positionnement) → NEBULA = studio de solutions verticales / vertical SaaS.
- Déployé + vérifié 200 sur www.nebula-agency.online. Source + copie `_dist`.

#### v9.4 — 2026-07-03 (formulaire enrichi + email obligatoire)
Formulaire de commande étoffé pour capter un brief plus précis :
- **Email ajouté** (`f_email`, type email) : **obligatoire + validé** (regex), transmis
  dans le message WhatsApp ET dans le lead back-office (`email:email` dans le POST `/api/site-lead`).
- **8 nouvelles questions** dont **6 menus déroulants** (10 `<select>` au total, contre 4) :
  `f_objectif` (objectif principal du site, **obligatoire**), `f_pages` (ampleur),
  `f_style` (style visuel), `f_langue`, `f_existant` (présence en ligne actuelle),
  `f_contenu` (contenus prêts ?), + 2 champs texte `f_inspiration` (sites aimés) et
  `f_reseaux` (réseaux sociaux à afficher). Nouvelle section « Style & contenu ».
- `soumettreCommande()` : lit tous les champs, valide (nom/tel/email/marque/secteur/
  ville/service/objectif/desc requis + format email), message WhatsApp restructuré
  (blocs Contact / Projet / Style & contenu / Options / Description) avec `na()` =
  « Non précisé » pour les optionnels vides.
- ⚠️ n° WhatsApp **22996740732 inchangé** · options de service (setTier) **inchangées**.
- Déployé + vérifié 200 sur www.nebula-agency.online. Source + copie `_dist`.

#### v9.3 — 2026-07-03 (une animation signature DIFFÉRENTE par section)
Chaque section (hors héros, qui garde son shader WebGL) reçoit **sa propre animation, toutes distinctes**, calées sur l'univers cosmique (bleu/violet/cyan) et GPU-friendly (transform/opacity), **coupées sous `prefers-reduced-motion`** :
- **Trust** « Ils nous font confiance » → **comète filante** qui traverse le bandeau (`.sig-trust .comet`).
- **Services** → **anneau cosmique** (conic-gradient masqué) qui tourne autour de chaque icône + **soulignement aurora** qui se trace sous le titre (`.sig-services`).
- **Portfolio** → **éclat hypervitesse** (repeating-conic streaks) au 1er passage au scroll (`.sig-portfolio.go .warp`, one-shot via IntersectionObserver).
- **Tarifs** → **compteurs de prix qui montent** de 0 (JS `whenIn` + easing cubic) + **satellite doré en orbite** de l'offre recommandée (`.pcard-feat .psat`).
- **Pourquoi NEBULA** → **ligne d'énergie verticale** qui se trace + **point lumineux voyageur** le long des why-items (`.sig-why.go .why-line`).
- **Commander** → **impulsion séquentielle** qui parcourt les 3 étapes 1→2→3 en boucle (`.sig-steps .step-n`).
- **Contact** → **balayage radar** (conic sweep masqué en anneau) derrière les cartes (`.sig-contact .radar`).
- **Footer** → **nébuleuse violette à la dérive** (radial-gradient flou animé, `.sig-footer::before`).
Impl : bloc CSS `/* animations signatures par section */` + JS `whenIn()` (compteurs prix + `.go` one-shot portfolio/why). Aucune image, aucune dépendance. Déployé + vérifié 200 sur www.nebula-agency.online. Source `nebula_agency_v9.html` + copie `_dist`.

#### v9.2 — 2026-07-02 soir (nettoyage portfolio + section Tarifs)
- **Portfolio & bandeau « Ils nous font confiance »** : retrait des **3 sites non terminés**
  (Speed × Weinkeller, Miss Cakes, HH Design). Restent visibles = Djambar Team,
  Grain d'Esthétique, INA Luxury. Fichiers clients intacts (juste dé-mis-en-avant).
- **Nouvelle section `#pricing` « Tarifs »** insérée entre *Pourquoi NEBULA* et le
  formulaire *Commander* (position de conversion). Réutilise 100% de l'ADN v9
  (classes `.card/.pcard/.feats/.host-note/.pill-pop/.price`, reveals `.rv-scale`,
  spotlight). 3 offres = **Catalogue 50 000 F · Vitrine 150 000 F (plan Recommandé,
  anneau dégradé + halo doré) · QR Google Review 30 000 F**. Chaque carte : prix
  paiement unique, liste d'inclusions, encadré hébergement *15 000 F / 6 mois*
  (sauf QR = sans abo). Bandeau réassurance + appel au devis. Boutons `setTier`
  pré-remplissent le formulaire (chaînes = options exactes, vérifié). Lien **Tarifs**
  ajouté nav desktop + menu mobile. Prix **fidèles à la grille** (rien de réintroduit :
  ni Avatar IA, ni Google Maps). QC : balises équilibrées, 3 cartes/18 items,
  em-dash prose = 0, déployé + vérifié 200 sur www.nebula-agency.online.

#### v9 — 2026-07-02 (REFONTE cosmique haut de gamme + shader hero)
Refonte quasi totale, validée par Mongazi (direction « refonte cosmique haut de gamme »). Contenu réel préservé
(prix, forfaits, `soumettreCommande` → WhatsApp + lead back-office affiliés, `setTier`, liens partenaires).
- **Typo display Syne** (au lieu de Space Grotesk, jugé trop générique) ; Inter en corps ; JetBrains Mono en labels.
- **Fond nébuleuse animé WebGL** dans le hero (shader @atzedent porté en vanilla JS, **recoloré NEBULA** bleu/violet/cyan) :
  repli auto (dégradé + starfield) si pas de WebGL2, **pause hors-vue**, `prefers-reduced-motion`, demi-résolution mobile.
- **Portfolio RÉEL** (remplace les 3 vieux liens) : **6 vrais sites livrés** en cadres navigateur + captures webp base64 —
  Djambar Team (djambarteam.com), Speed×Weinkeller, Miss Cakes, HH Design, Grain d'Esthétique, INA Luxury.
- **Icônes SVG** partout (fini les emojis), nav en verre flottant, logo orbital SVG, image OG `assets/og-nebula.jpg` (1200×630).
- **Retraits demandés 2026-07-02** : forfait **Fiche Google Maps**, forfaits **Avatar IA Essentiel & Pro** (section entière),
  onglet nav **Tarifs**, **aperçus flottants** du hero. Services restants : Vitrine (150k) · Catalogue (50k) · QR Review (30k).
  (Case « Google Maps intégré » gardée = option d'intégration carte, ≠ forfait fiche.)
- **Bouton nav « WhatsApp » → « Commander »** (redirige vers le formulaire #order). WhatsApp reste en Contact/pied/formulaire.
- Scripts reproductibles : `_inject_v9.py`, `_add_shader.py`, `_trim_v9.py`, `_build_og.py`. Déploiement = `wrangler pages deploy _dist`.
- QC Playwright : 0 erreur, 0 404, formulaire OK (`setTier`), 6 sites portfolio, responsive. ⚠️ le shader ne se capture pas en
  WebGL logiciel (headless) mais valide/tourne sur GPU réel.

#### v8 — 2026-05-30 (grille tarifaire + délai + portfolio INA)
- **Vitrine Digitale** : 70 000 → **150 000 FCFA** setup
- **Mensuel** : 10 000 → **15 000 FCFA/mois** *(modèle initial v8)*.
  **Corrigé le 2026-06-20** → hébergement & sécurité = **15 000 F / 6 mois**
  (par semestre, voir la grille en tête).
- **Fiche Google Maps** : 15 550 → **20 000 FCFA**
- **QR Code Review** renommé **QR Code Google Review**, 20 550 → **30 000 FCFA**
- **Délai** : « 48h / 48 à 72h » → **« 5 à 7 jours »** partout
  (hero h1, métriques, stat-box, why-item, étape 3, CTAs, meta tags)
- **Stat « Vitrines déployées »** : 2 → **3**
- **Portfolio** : ajout d'une 3e carte **INA Luxury** pointant vers
  `https://luxuryskinclinic.netlify.app/ina-luxury.html` avec mock
  visuel dédié `.mock-ina` (palette or/noir, dégradé gold)

#### v7.2 — 2026-05-12 (polish pro + audio + mobile)
- **Audio jazz d'ambiance** : bouton flottant bas-droit, démarre au premier clic/scroll/touch, fade in/out, persistance localStorage. Fichier attendu : `audio/jazz-loop.mp3` (royalty-free, à déposer)
- **Film grain overlay** : texture SVG turbulence fixed, mix-blend-mode overlay, opacity .05 (.04 sur mobile)
- **Liquid glass inner borders** : `inset 0 1px 0 rgba(255,255,255,0.04)` sur nav/cards/btns pour effet de réfraction
- **Phone mockup décoratif** : 3 SVG mockups inline dans la section Avatar IA (animation hue-rotate)
- **Mobile pro polish** :
  - `font-size:16px` sur les inputs (élimine le zoom iOS)
  - Tap targets nav-links et CTA passés à 36-44px min
  - Padding ajusté < 420px
- **Audio README** dans `00-nebula-agency/audio/` avec sources royalty-free recommandées

#### v7.1 — 2026-05-12 (boost animations + déplacement)
- Reading progress bar (top, dégradé bleu/violet/cyan)
- Tilt 3D au hover sur cards (svc, port-card, why-item, ct) — desktop only
- Gradient border conique animé au hover des services
- Magnetic CTA sur btn-primary, btn-submit, nav-cta — desktop only
- Stagger reveal étendu (rv-d5 à rv-d8)
- Icônes bouncy avec spring easing `cubic-bezier(0.34,1.56,0.64,1)`
- Fichier déplacé de la racine vers `00-nebula-agency/`

#### v7 — 2026-05-12
- **Prix Service 01** : 35 550 → 50 550 FCFA (card + onclick + option du select)
- **Nouvelle section Forfaits Avatar IA** entre Services et Pourquoi NEBULA
  - Forfait ESSENTIEL : 30 000 FCFA/mois — 3 vidéos
  - Forfait PRO : 100 000 FCFA/mois — 10 vidéos + scripts + publication + rapport
  - 2 nouvelles options correspondantes ajoutées au formulaire
- **Performance / GPU** :
  - `will-change:transform` + `backface-visibility:hidden` sur les éléments animés
  - `translate3d` à la place de `translateY` sur tous les hovers de cards et boutons
  - Variable CSS unifiée `--ease-out-expo: cubic-bezier(0.16,1,0.3,1)` (remplace 9 cubic-bezier génériques)
  - `animation-fill-mode:both` sur les keyframes
  - `text-rendering:optimizeLegibility` + `-moz-osx-font-smoothing:grayscale` sur body
  - Canvas étoiles refactoré en delta-time pour 60fps stable
- **Bonus** :
  - Meta og: / twitter: ajoutées pour partage social
  - Preload de la feuille Google Fonts
  - `loading="lazy"` sur l'image du footer
  - Scrollbar enrichie (8px, dégradé 3 couleurs blue→violet→cyan, hover)
  - Box-shadow progressif sur hover des boutons primary/ghost/submit
  - Focus states accessibles (`outline:2px solid var(--blue2)`) sur CTAs et nav

### Contraintes respectées
- WhatsApp `+229 96 74 07 32` : intact
- Couleurs et variables CSS : intactes
- Fonts (Inter, Space Grotesk, JetBrains Mono) : intactes
- Structure des sections existantes : intacte (Avatar IA est une nouvelle section, pas une restructuration)

## Identité visuelle

- Style : moderne, sombre, accents lumineux (à confirmer dans `_memoire/decisions.md`)
- Ton : direct, premium, sans jargon

## Notes

- Le site sert aussi de démonstration des capacités de l'agence.
- Toute évolution doit refléter la qualité attendue côté clients.

## À faire

- [ ] Confirmer les couleurs/typographies de la charte
- [ ] Ajouter une section études de cas une fois 2-3 clients livrés
- [ ] Mettre en ligne (hébergement à choisir)

## AI SEO — être cité par ChatGPT, Claude, Perplexity (2026-08-02)

✅ **RÉSOLU le 2026-08-02.** Cloudflare bloquait les robots des IA **par défaut** depuis le
1er juillet 2025 : GPTBot, ClaudeBot et PerplexityBot recevaient un **403**, et le
`robots.txt` public était celui de Cloudflare. Deux verrous, levés l'un après l'autre :
1. `is_robots_txt_managed` → désactivé par Mongazi dans le dashboard. Notre `robots.txt`
   est désormais celui qui est servi.
2. **`ai_bots_protection = block`** → passé à `disabled` par l'API sur `nebula-agency.online`
   et `djambarteam.com`. ⚠️ **Ce réglage n'est ni dans les règles WAF ni dans les réglages de
   zone** (comparés un à un : identiques entre un domaine bloqué et un domaine ouvert). Il
   vit dans `PUT /zones/{zone}/bot_management {"ai_bots_protection":"disabled"}`, et le jeton
   doit porter le droit **`Zone · Bot Management`** pour seulement le lire.

Vérifié : les 4 domaines répondent **200** à GPTBot, ClaudeBot, PerplexityBot, OAI-SearchBot
et Google-Extended.

✅ **Apex réparé le 2026-08-02.** `https://nebula-agency.online` (sans `www`) renvoyait **525**
pour tout le monde : l'apex était resté en `A 2.57.91.91`, c'est-à-dire **la page de parking
Hostinger**, qui ne répond pas en HTTPS. Correction en **deux temps, le premier seul ne
suffit pas** :
1. DNS : `A` → `CNAME nebula-agency.online → nebula-agency.pages.dev`, proxifié → le 525
   devient **522**.
2. Pages : l'apex n'était pas déclaré comme domaine du projet (seul `www` l'était) →
   `POST /accounts/{acc}/pages/projects/nebula-agency/domains {"name":"nebula-agency.online"}`
   → **200**.

**Retenir : 525 puis 522 après correction du DNS = le nom d'hôte manque côté Pages.**
Vérifié : apex et `www` servent la même page, tous les fichiers (`/prix-site-web-benin`,
`llms.txt`, `pricing.md`, `sitemap.xml`, `robots.txt`) répondent 200 sur les deux.
⚠️ Deux md5 différents sur la même URL = script de mesure injecté par Cloudflare, pas une
divergence : comparer la taille et le titre, pas le md5.

Livré et en ligne le 2026-08-02 :
- `public/robots.txt` · `llms.txt` · `pricing.md` · `sitemap.xml` (avant : ces adresses
  renvoyaient 200 avec la page d'accueil, ce qui est pire qu'une absence)
- page d'accueil : `<meta keywords>` retirée (le bourrage fait **perdre 10 %** de
  visibilité IA), descriptions corrigées (elles vendaient encore les « avatars IA »
  retirés en v9), **JSON-LD refait en `@graph`** (Organization + OfferCatalog des 5 offres
  avec leurs prix + WebSite + FAQPage), **section FAQ de 10 questions** (il n'y en avait
  aucune), date de mise à jour visible. 411 → 423 Ko.
- **`/prix-site-web-benin`** — page pensée pour être citée : réponse dès la première
  phrase, tableau des prix, coût après livraison, 5 questions à poser avant de comparer
  deux devis. Ancrage vérifié : SMIG béninois **52 000 FCFA** depuis le 1er janvier 2023.

Régénération : `python 00-nebula-agency/_outils/_ai_seo.py` (idempotent, UTF-8).
Déploiement : `_tmp_pages` = `nebula_agency_v9.html` → `index.html` + `affiliation/` +
`audio/` + `assets/` + **tout `public/`**, puis
`wrangler pages deploy _tmp_pages --project-name nebula-agency --branch main`.

Méthode complète : `_memoire/apprentissages/2026-08-02-ai-seo-etre-cite-par-les-ia.md`.

## Brief « projet premium · international » (2026-12-23)
Formulaire à part, pour un client des États-Unis. **Aucun prix** : Mongazi le fixera.
- Dossier `00-nebula-agency/brief-international/` : on édite `_src.html`, puis `python _build.py`
  produit `_dist/` (logo en base64, `_headers` en `noindex`). Jamais éditer `_dist/index.html`.
- **Le client choisit d'abord son service** (plusieurs possibles) : Vitrine digitale, Catalogue digital,
  Site immersif 3D, Avatar IA, ou « Je ne sais pas encore ». Catalogue, 3D et avatar ont chacun leur étape,
  affichée seulement si le service est choisi. Un avatar seul saute pages, fonctionnalités et domaine.
  ⏳ **Avatar IA : étape courte exprès**, Mongazi doit revenir avec le détail de l'offre.
- FR + EN (bouton, ou `?lang=fr`), réponses gardées sur l'appareil, inspirations à décortiquer,
  consigne « photos et vidéos en Document » (iPhone et Android).
- Envoi : message WhatsApp TOUJOURS en français, vers `wa.me/22996740732` (comme le site), découpé par
  prudence en messages de 2 300 caractères environ, + Copier et Télécharger (.txt).
- ⛔ **Aucune copie vers `/api/site-lead`** : la première version en envoyait une, retirée le jour même
  (non demandée, coupée à 1 800 caractères). Ses tests ont pu créer de fausses fiches
  « Jessica Martin, +1 713 555 0182 » dans le bureau des partenaires : à supprimer si elles y sont.
- Contrôle : `python _qc.py _dist/index.html <dossier des captures>` (réseau extérieur bloqué exprès).
- 🟢 **EN LIGNE le 2026-12-23 : https://nebula-brief.pages.dev** (`?lang=fr` ou `?lang=en`). Publier : `wrangler pages deploy 00-nebula-agency/brief-international/_dist --project-name nebula-brief --branch main`.
