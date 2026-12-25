# Décisions — Nebula Agency

> Journal des décisions structurantes prises sur le projet.
> Chaque décision : date, contexte, choix, raison.

---


## 2026-08-01 — INA LUXURY : « Huile Éclat Suprême » devient « Huile Clarté »

- **Décidé par** : Gloria (cliente), transmis par Mongazi
- **Portée** : nom du produit et photo du flacon, catégorie Corps / Huile corps
- **Appliqué** : `ina-luxury.html` (carte, description, Body Pack Luxury, image),
  `CONTEXT.md` du client, `gloria-infos.md`
- **Non appliqué, volontairement** : les journaux de mai et la ligne « Conséquences »
  du 2026-05-xx ci-dessous. Ce sont des enregistrements datés — à cette date, le produit
  portait bien l'ancien nom.
- **En attente** : la contenance. La fiche dit 100 ml / 10 500 F, la nouvelle photo montre
  un petit flacon à pompe. À confirmer avec Gloria avant redéploiement.

## Format

```
## YYYY-MM-DD — Titre court de la décision

- **Contexte** : pourquoi la question s'est posée
- **Décision** : ce qui a été choisi
- **Raison** : pourquoi ce choix
- **Alternatives écartées** : ce qu'on n'a pas pris, et pourquoi
- **Conséquences** : ce que ça implique pour la suite
```

---

## 2026-05-11 — Mise en place de la structure du repo

- **Contexte** : Plusieurs clients en parallèle, besoin d'organisation claire.
- **Décision** : Structure `clients/0X-nom/` + `_memoire/` + `_templates/`.
- **Raison** : Permettre à Claude de retrouver le contexte d'un client en un coup d'œil et capitaliser les apprentissages.
- **Alternatives écartées** : Un repo par client (trop dispersé pour un solo).
- **Conséquences** : Chaque nouveau client suit le même schéma, mémoire transverse centralisée.

---

## 2026-05-14 — Versioning fichiers vitrine : un seul fichier actif

- **Contexte** : Accumulation de fichiers `nebula_agency_vX.html` dans le repo crée de la confusion sur quel fichier est la version active.
- **Décision** : À chaque mise à jour d'un fichier versionné, supprimer l'ancien (`git rm`) avant de créer le nouveau. L'historique git suffit pour retrouver les versions antérieures.
- **Raison** : Repo propre, pas d'ambiguïté sur la version live, clients ne risquent pas d'être servis sur une ancienne version.
- **Alternatives écartées** : Garder tous les vX en parallèle (poubelle qui grossit), branches git par version (overkill pour un solo).
- **Conséquences** : Workflow appliqué aux vitrines `00-nebula-agency/` et `/clients/`. v7 supprimé, v8 devient version active.

---

## 2026-05-14 — Pricing récurrent : setup + 10k FCFA/mois

- **Contexte** : Maintenance, hébergement, modifications répétées des vitrines clients étaient inclus dans un prix one-shot — modèle non soutenable.
- **Décision** : Introduire un abonnement mensuel **10 000 FCFA/mois** en plus du setup pour les services Vitrine Digitale (70k setup) et Catalogue Digital (50k setup). Inclut : hébergement + sécurité + modifications illimitées 24h/24.
- **Raison** : Revenu récurrent prévisible, justifie le support continu, aligné sur la norme SaaS, retient les clients dans l'écosystème NEBULA.
- **Alternatives écartées** : Prix forfaitaire one-shot (épuisant à maintenir), facturation horaire pour chaque modification (friction).
- **Conséquences** : Argumentaire de vente axé sur "24h/24" et "modifications illimitées". Les vitrines déjà livrées (Jocelyne, Cédène, Abakar) restent sur l'ancien modèle ; nouveau modèle pour les prochains clients.

---

## 2026-05-14 — FedaPay devient le provider de paiement standard

- **Contexte** : Besoin d'un moyen de paiement intégré dans les vitrines pour transformer "vitrine de présentation" en "vitrine qui vend".
- **Décision** : Adopter FedaPay comme provider de paiement Mobile Money (Moov, MTN, Wave) + cartes pour toutes les vitrines NEBULA. Compte principal + sous-comptes par client.
- **Raison** : Provider local Afrique de l'Ouest, supporte tous les Mobile Money utilisés au Bénin, dashboard MyFeda, notifications natives, sous-comptes natifs pour facturation par client.
- **Alternatives écartées** : Stripe (pas adapté au Mobile Money local), CinetPay (pas testé), intégration manuelle Moov/MTN (trop de friction).
- **Conséquences** : Clé secrète `sk_live_*` jamais dans le HTML (uniquement `.env` local + n8n côté serveur). Clé publique `pk_live_*` utilisable dans les vitrines. Triple confirmation paiement : WhatsApp + MyFeda + Email.

---

## 2026-05-18 — Numéro WhatsApp : format Bénin 10 chiffres conservé

- **Contexte** : un brief demandait de passer le numéro à `wa.me/22967975626`.
- **Décision** : conserver `2290167975626` (229 + 01 67 97 56 26) sur toutes les pages.
- **Raison** : `22967975626` est l'ancien format béninois à 8 chiffres, abandonné
  depuis le passage du Bénin à la numérotation 10 chiffres (préfixe `01`) en 2023 ;
  il risque de ne plus router vers WhatsApp. Confirmé avec Mongazi.
- **Alternatives écartées** : appliquer le numéro du brief tel quel (risque de casser
  tout le tunnel de contact client).
- **Conséquences** : règle « lien WhatsApp = confirmation obligatoire » respectée ;
  toujours vérifier le format 10 chiffres pour les futurs clients.

---

## 2026-05-18 — Architecture audio des vitrines (Web Audio API + délégation)

- **Contexte** : l'ancien audio par page ne fonctionnait pas de façon fiable.
- **Décision** : module unifié `LCAudio` (Web Audio API pure, zéro fichier externe) :
  sons générés par oscillateurs, musique d'ambiance jazz générative, déblocage de
  l'`AudioContext` au 1er geste utilisateur, câblage des effets par **délégation
  d'événements** sur `document`.
- **Raison** : zéro CDN (règle NEBULA), un seul bloc réutilisable sur les 4 pages,
  la délégation évite de modifier chaque écouteur existant.
- **Alternatives écartées** : MP3 base64 (lourd), librairie audio externe (CDN interdit),
  brancher l'audio écouteur par écouteur (fragile, verbeux).
- **Conséquences** : pour ajouter un son, étendre l'objet `SFX` ; l'ancien bouton
  audio est masqué en CSS (code inerte conservé pour robustesse).

---

## 2026-05-18 — Catalogue 3 marques : enrichir le menu existant

- **Contexte** : un brief demandait un panneau catalogue latéral montrant
  l'architecture des 3 marques sur `ina-luxury.html`.
- **Décision** : enrichir le menu accordéon **déjà en place** (compteurs de produits +
  sections Luxury Skin Clinic et Cozy en liens sortants) plutôt que créer un 2ᵉ
  panneau slide-over indépendant.
- **Raison** : éviter un refactor risqué du layout ; le menu existant remplit déjà
  le rôle ; pas de redondance avec le bouton « Catalogue » existant.
- **Alternatives écartées** : panneau slide-over séparé (refactor du layout `.layout`).
- **Conséquences** : navigation INA Luxury dans la page, marques Clinic/Cozy en liens
  vers leurs pages.

---

## 2026-05-18 — Intégration FedaPay sur les vitrines : via n8n, pas de SDK client

- **Contexte** : ajouter le paiement direct (Mobile Money / carte) sur les vitrines
  clients, en complément de la commande WhatsApp. Compte FedaPay en cours de
  vérification.
- **Décision** : la vitrine n'intègre **aucun SDK FedaPay ni script CDN**. Flux :
  vitrine → webhook n8n → n8n crée la transaction FedaPay avec `sk_live_*`
  (serveur) → renvoie l'URL de paiement → la vitrine redirige vers la page
  sécurisée FedaPay.
- **Raison** : la clé secrète `sk_live_*` ne doit jamais être côté client
  (règle `CLAUDE.md`) ; éviter une dépendance CDN ; n8n est déjà le backend NEBULA.
- **Alternatives écartées** : `checkout.js` de FedaPay (charge un script CDN +
  expose la logique côté client) ; liens de paiement statiques (montant du panier
  dynamique, incompatible).
- **Conséquences** : intégration réelle bloquée jusqu'à la vérification du compte
  (sous-compte client + workflow n8n + test d'un paiement réel). Préparation
  documentée dans `clients/04-luxury-skin-clinic/CONTEXT.md`.

---

## 2026-05-19 — Corrections critiques v3 (logo, audio mobile, stock, réseaux)

- **Contexte** : série de corrections critiques sur Luxury Club 229 (logo de
  chargement, audio mobile bloqué, doublons réseaux, stock capillaires).
- **Décisions** :
  - Splash screen sur les 4 pages : logo Luxury Group + bouton « Entrer dans
    l'univers » qui débloque l'audio (geste explicite obligatoire sur mobile),
    flag `sessionStorage`. Le splash ne se ferme plus automatiquement.
  - Emblèmes du hub (I/L/C) → texte stylisé CSS par marque (les dossiers
    `assets/images/logo/<marque>/` sont vides).
  - Capillaires : prix fixés, 6 produits mis en rupture de stock (badge rouge +
    bouton « M'avertir du retour » WhatsApp).
  - Une seule barre réseaux : la barre animée `lc-social` ; l'ancienne barre
    statique du hub est supprimée.
- **Raison** : sur mobile l'audio exige un geste utilisateur explicite ; éviter
  les doublons d'UI ; refléter l'état réel du stock.
- **Conséquences** : audio à tester sur un vrai téléphone. Qualité des images
  produits non récupérable (originaux compressés le 18/05) sans re-fourniture.

---

## 2026-05-19 — Audit conversion : panier + questionnaires multi-étapes

- **Contexte** : le site n'a pas d'inscription ; audit des vrais parcours de
  conversion (panier→WhatsApp, questionnaires clinique, modal règlement).
- **Décisions** :
  - Panier : vignette photo produit, boutons quantité agrandis (tactile mobile),
    bouton « Vider le panier », ligne zone de livraison dans le message WhatsApp.
  - Questionnaires clinique : refonte en **multi-étapes** (1 section/écran,
    barre de progression, Précédent/Suivant), validation **inline**, radios
    requis vérifiés, sauvegarde des réponses en `localStorage`.
  - Règlement clinique : déjà affiché 1×/session — inchangé.
- **Raison** : un questionnaire de 25 champs en une seule page provoque l'abandon ;
  le multi-étapes réduit la friction sans rien supprimer.
- **Alternatives écartées** : supprimer des questions (décision de contenu qui
  revient à Gloria, pas un choix technique).
- **Conséquences** : la réduction du nombre de questions reste à valider avec
  Gloria si elle souhaite un questionnaire plus court.

---

## 2026-05-19 — Navigation automatique + logos + fix empilement catalogue

- **Contexte** : navigation jugée trop lente (bouton « Entrer » obligatoire,
  texte d'accueil lent) ; logos à intégrer ; panneau catalogue invisible sur mobile.
- **Décisions** :
  - Suppression du bouton « Entrer dans l'univers » : l'entrée dans chaque
    compartiment est **automatique** à la fin du texte d'accueil (un clic le saute).
    Le son se débloque désormais au premier tap réel sur la page.
  - Nouveau logo Luxury Club 229 (« LC » or sur noir, contient déjà le nom)
    affiché en plein sur l'accueil et les welcome-gates ; logos Cozy et Clinique
    dans les emblèmes du hub ; INA Luxury reste en logo CSS (aucune image fournie).
  - Particules en `z-index:-1` et `.layout` sans `z-index` : corrige le bug où le
    panneau catalogue (menu `position:fixed`) restait sous le scrim sur mobile.
- **Raison** : un client part si l'entrée prend trop de temps ; un panneau
  catalogue invisible sur mobile = fonctionnalité cassée.
- **Conséquences** : l'audio mobile démarre à la 1ʳᵉ interaction réelle (plus
  d'écran dédié au déblocage du son) — compromis vitesse assumé.

---

## 2026-05-19 — Catalogue global omniprésent

- **Contexte** : le catalogue n'existait que sur `ina-luxury` ; besoin d'y accéder
  depuis n'importe quelle page.
- **Décision** : composant « Catalogue global » autonome (bouton fixe bas-gauche
  + panneau coulissant + scrim) montrant l'architecture des 3 marques, injecté
  sur `index`, `cozy` et `luxury-skin-clinic`. `ina-luxury` garde son panneau
  latéral intégré (filtrage en direct) — pas de double catalogue.
- **Raison** : navigation cohérente et omniprésente sans casser la fonctionnalité
  de filtrage propre à `ina-luxury`.
- **Conséquences** : les éléments du panneau global sont des liens vers les pages
  marques (pas de filtrage en direct hors `ina-luxury`).

---

## 2026-05-20 — Enrichissement contenu fiches : champ `det` unifié

- **Contexte** : les fiches produits / services affichaient une description
  courte (`d`) et un INCI brut, sans hiérarchie ni progression dans le contenu
  de l'accordéon. Le client (Gloria) a fourni un dossier complet de descriptions
  longues structurées pour les 30+ produits et 11 services.
- **Décision** : ajouter un champ optionnel `det` (string HTML) à chaque
  produit / service. Quand `det` est présent, le rendu de l'accordéon
  « En savoir plus » l'utilise prioritairement ; sinon fallback sur l'ancienne
  construction (`plus + use + warn` pour `ina-luxury`, `plus` pour `cozy`).
  Pour le clinic, le `det` est injecté en tête du contenu de l'accordéon
  « Le protocole en détail », avant le protocole structuré et le post-soin.
- **Raison** : un champ optionnel n'impose pas d'enrichir toutes les fiches en
  une seule passe (idéal pour livrer par vagues), garde les fiches non
  enrichies fonctionnelles, et concentre la richesse éditoriale au même
  endroit que les actifs déjà existants. Classes CSS partagées (`det-h`,
  `det-p`, `det-ul`, `det-phase`, `det-warn`) → cohérence visuelle.
- **Alternatives écartées** : remplacer entièrement le champ `d` par un objet
  riche (casserait les cartes et la liste catalogue) ; créer un fichier
  externe par fiche (incompatible avec la règle « tout en HTML pur sans CDN »).
- **Conséquences** : 43 fiches enrichies sur 54 (24/35 INA Luxury, 8/8 Cozy,
  11/11 Clinic). Les 11 fiches restantes (Beauty Bars sans photo et capillaires
  en rupture) gardent l'ancien rendu jusqu'au retour du stock / des photos.

---

## 2026-05-20 — Cozy : refonte catégories Hygiène intime / SELFCARE / Raffermissants

- **Contexte** : architecture Cozy initiale (Hygiène intime, Soin du corps,
  Bien-être) jugée peu lisible par Gloria. Mauvaise classification du Gel
  Nettoyant Intime mélangé à l'Huile Intime (qui est en fait un produit SELFCARE
  sensoriel, pas un produit d'hygiène).
- **Décision** :
  - `intime` (Hygiène intime) : 1 seul produit — Gel Nettoyant Intime.
  - `selfcare` (SELFCARE) : 4 produits — Huile Intime, Crème Corps Parfumée,
    Crème Mains, Baume Pailleté.
  - `raffermissant` (Produits raffermissants) : 2 produits — Maca Cream,
    Le Boost Fermeté.
  - Synchronisé dans les ARCH catalogue des 4 pages (cozy, ina-luxury,
    luxury-skin-clinic, index).
- **Raison** : « Hygiène intime » au sens strict = soin lavant intime. Les autres
  produits sont du soin-plaisir (selfcare). La fermeté mérite sa propre catégorie
  parce que c'est l'argument commercial premium de Cozy.
- **Conséquences** : Huile Éclat Suprême, initialement classée Cozy, transférée
  à INA Luxury Corps/Huile (elle n'appartenait pas à la gamme Cozy).

---

## 2026-05-20 — INA Luxury Enfant : fusion Crème Hydratante + Crème Apaisante

- **Contexte** : sous-catégories enfant initialement séparées en
  « Crème Hydratante » et « Crème Apaisante ». Or Crème Douceur d'Aloe ET
  Crème Dermo-Apaisante sont chacune **à la fois** hydratantes et apaisantes —
  la distinction n'apporte rien à l'utilisateur.
- **Décision** : fusionner en une seule sous-catégorie `creme` (label « Crème »).
  Les 2 produits s'affichent ensemble dans cette catégorie unique.
- **Raison** : un menu plus court (3 sous-catégories au lieu de 4) est plus
  lisible. La granularité fine est de toute façon expliquée dans la description
  de chaque produit.
- **Conséquences** : ARCH catalogue synchronisé dans les 4 pages + docs
  internes (`CONTEXT.md`, `gloria-infos.md`).

---

## 2026-05-20 — Services Clinic : champ `by` pour surcharger le praticien

- **Contexte** : tous les soins Luxury Skin Clinic affichaient « Réalisé par
  Mme Sabrina — Diplômée » en bas de carte. Le Luxury Massage n'est pas réalisé
  par Mme Sabrina mais par l'esthéticienne.
- **Décision** : ajouter un champ optionnel `by` sur les services. Le rendu
  utilise `s.by` s'il existe, sinon fallback sur « Mme Sabrina — Diplômée ».
- **Raison** : pattern propre et extensible (massothérapeute, coiffeur, etc.)
  sans casser les 10 soins par défaut.
- **Conséquences** : Luxury Massage seul soin avec override pour l'instant
  (`by:"l'esthéticienne"`). Réutilisable pour futurs soins.

---

## 2026-05-20 — Audio mobile : démarrage au 1er geste (et pas au 1er click)

- **Contexte** : sur mobile, la musique d'ambiance ne démarrait qu'au premier
  `click`. Un utilisateur qui scrollait ou tappait sans relâcher n'entendait
  jamais rien. Plainte directe de Mongazi : « On n'étend absolument rien sur
  la version mobile ».
- **Décision** : refonte du hook de déblocage `_kick()` qui écoute désormais
  `touchstart`, `touchend`, `pointerdown`, `click`, `keydown`, `scroll`. Au
  premier événement quel qu'il soit, il fait ensure + resume + musicStart +
  marque le bouton mute en playing. Volumes mobile augmentés
  (master 0.9 → 1.0, musique 0.16 → 0.24, ramp 4 s → 2.2 s).
- **Raison** : iOS Safari bloque l'autoplay sans interaction utilisateur,
  c'est une règle système non contournable. La meilleure réponse possible est
  donc de **rendre le déblocage le plus sensible possible** au moindre geste,
  pas d'essayer de le bypasser.
- **Alternatives écartées** : bouton « Activer le son » dédié au splash
  (lent, friction supplémentaire, déjà supprimé en session précédente) ;
  Howler/Tone.js (interdit par règle NEBULA « pas de CDN »).
- **Conséquences** : appliqué aux 4 pages. Test mobile recommandé sur un
  vrai téléphone pour vérifier que le mode silencieux iOS n'empêche pas
  Web Audio (rien à faire côté code dans ce cas).

---

## 2026-05-20 — Cosmétique : descriptions EXACTES + photos uniformes

- **Contexte** : Gloria a indiqué (via Mongazi) qu'en cosmétique, la précision
  des termes est critique pour la conformité réglementaire et la promesse au
  client. Les descriptions doivent être **exactement** celles qu'elle a fournies,
  pas reformulées. En parallèle, certaines photos étaient rognées par
  `object-fit:cover` — il fallait que **tout** le produit soit visible.
- **Décision** :
  - **Descriptions** : conserver le texte source mot pour mot, avec les listes
    à puces préservées (jamais convertir une liste à puces en phrase
    combinée pour les produits cosmétiques). Sections dans l'ordre exact du
    brief : Description produit → Résultats attendus → Caractéristiques produit
    → Conseils d'utilisation → Actifs clés.
  - **Photos** : `object-fit:contain` + `padding:8px` + fond dégradé thématique
    sur `.card-photo` (noir/anthracite pour ina-luxury, rose pâle pour cozy).
    `aspect-ratio:4/3` conservé pour garder la même hauteur partout. Grille
    et disposition générale strictement inchangées.
- **Raison** : la cosmétique a un vocabulaire réglementé (« aide à »,
  « visiblement », pas de promesses thérapeutiques). Reformuler =
  risque de mal traduire. Photos rognées = client ne voit pas le packaging
  complet, frein à l'achat.
- **Alternatives écartées** : laisser cover et redimensionner les sources
  (lourd et non scalable) ; convertir tous les sources en format 4:3 normalisé
  (perte de qualité, impossible sans accès aux originaux non compressés).
- **Conséquences** : les 36 fiches enrichies pré-restauration (vagues 1-9)
  ont du texte reformulé. Si Gloria veut la même fidélité absolue dessus,
  elle doit re-poster les textes source un par un.

---

## 2026-05-20 — INA Luxury : détourage fonds blancs (produits sur fond noir luxe)

- **Contexte** : Gloria voulait que les produits INA Luxury fondent dans le
  fond noir doré de la marque. Or 33 des 34 images base64 étaient en JPEG
  avec fond blanc → impossible à effacer en CSS seul (aucun `mix-blend-mode`
  ne supprime un fond blanc d'un JPEG sur un fond noir).
- **Décision** : détourage automatique des fonds blancs via script Python
  Pillow (`_detoure.py` — script transient, supprimé après exécution).
  Pour chaque image : flood-fill depuis les 4 coins avec seuil de tolérance
  pour ne supprimer QUE le fond connecté (pas les zones blanches internes
  au produit). Léger feathering Gaussien (0.6px) pour adoucir les bords.
  Conversion JPEG → PNG avec alpha transparent. 31 images traitées, 3 skip
  (déjà sans fond blanc, conservées telles quelles).
- **Raison** : seul moyen propre d'avoir des produits réellement détourés
  sur fond noir. Les alternatives CSS (mix-blend-mode multiply/screen/lighten
  + fond noir) sont toutes mathématiquement inadaptées à ce cas. Demander
  à Gloria de re-fournir des PNG transparents = friction inutile alors
  qu'on a déjà ses images de bonne qualité.
- **Alternatives écartées** :
  - `mix-blend-mode: multiply` sur fond noir → tout devient noir (le multiply
    avec 0 = 0)
  - `mix-blend-mode: screen` ou `lighten` → le blanc reste blanc, n'efface
    rien (visible sur fond noir)
  - Demander à Gloria des PNG transparents → friction supplémentaire
- **Conséquences** :
  - Poids du fichier ina-luxury.html passe de ~3 Mo à ~9 Mo (PNG transparent
    > JPEG compressé).
  - CSS `.card-photo` : background gradient radial noir profond + pseudo
    `::after` vignette + filter `drop-shadow` noir + halo or léger.
  - Si chargement mobile devient trop lent, re-optimiser via pngquant
    (palette 256 couleurs) ou re-réduire les dimensions de 900 px à 700 px.
  - Pour les futurs ajouts d'images : refournir détourées en PNG si possible,
    sinon relancer le script de détourage automatique.

---

## 2026-05-21 — Restauration massive des textes EXACTS (briefs Gloria)

- **Contexte** : Gloria, exigeante sur la précision réglementaire du vocabulaire
  cosmétique, a re-posté en clair les briefs sources de quasiment toutes les
  fiches. Les versions paraphrasées des vagues 1-9 ne lui convenaient pas.
- **Décision** : restaurer **mot pour mot** le texte source dans le champ `det`
  de chaque fiche, en respectant strictement :
  - les sections dans l'ordre exact du brief (Description → Résultats par
    phases → Caractéristiques → Conseils → Avertissements / Actifs clés) ;
  - les listes à puces telles quelles (jamais converties en phrases) ;
  - les emojis de titres de section du brief (✨ 💎 🌿 🧖🏽‍♀️ 📅 🧴 🌫️…) ;
  - les listes ordonnées `<ol class="det-ul">` pour les étapes numérotées
    (protocoles de soin, questionnaires).
- **Raison** : en cosmétique, la formulation est réglementée (« aide à »,
  « contribue à », « visiblement » — jamais de promesse thérapeutique).
  Reparaphraser = risque de mal traduire une allégation. Le texte de Gloria
  fait foi.
- **Conséquences** :
  - 50/54 fiches en texte EXACT (INA Luxury 32/36, Cozy 7/7, Clinic 11/11).
  - Règlement intérieur clinique étendu de 6 à 7 sections (modal `reglScrim`).
  - Restent 4 fiches sans brief : Crème Lait de Chèvre + 6 capillaires en
    rupture (à restaurer dès réception des briefs).
  - **Process pour la suite** : toute nouvelle fiche ou correction de fiche
    cosmétique doit partir du texte source fourni par Gloria, jamais d'une
    reformulation. Voir [[feedback_contenu-manquant]].

---

## 2026-05-25 — Audio mobile : silent buffer unlock + compresseur + gain boosté

- **Contexte** : Gloria signale que la musique et les bruitages ne fonctionnent pas / ne s'entendent pas sur mobile (iOS Safari + Android). La logique `ctx.resume()` au premier geste suffisait sur desktop mais pas sur iOS où l'AudioContext reste en `suspended`.
- **Décision** : Patch en 4 points sur LCAudio (les 4 pages Luxury Club 229) :
  1. **Silent buffer unlock** : jouer un buffer audio d'1 sample silencieux pendant `ensure()` — pattern canonique recommandé par Apple pour débloquer iOS Safari.
  2. **DynamicsCompressor** entre master et destination (`threshold=-10`, `ratio=8`) pour gérer le clipping quand on boost le gain.
  3. **Master gain mobile** : `1.0` → `1.45` (+45 %). Le compresseur absorbe les pics.
  4. **Détection mobile élargie** : `matchMedia('(max-width:760px)')` ∨ `matchMedia('(pointer:coarse)')` pour couvrir tablettes + phones en paysage.
- **Raison** : Les 3 changements sont nécessaires conjointement. Le silent buffer débloque iOS sans demander de permission. Le compresseur permet de monter le gain sans saturation. La détection élargie évite de rater des cas mobile en landscape.
- **Alternatives écartées** :
  - HTMLAudioElement + MediaStream pour bypasser le mode silencieux iOS → demanderait la permission Microphone, hors scope pour une vitrine commerciale.
  - Howler.js → externe au repo, viole la règle « zéro CDN » de NEBULA.
  - User-agent sniffing → fragile et déprécié.
- **Conséquences** :
  - Audio fonctionnel sur Chrome Android, Safari iOS (hors mode silencieux), Firefox mobile.
  - Limitation iOS mode silencieux documentée dans `apprentissages/techniques-html.md` — à mentionner aux clientes pour les tests.
  - Pattern réutilisable pour les futurs projets NEBULA → archivé comme technique standard.

---

## 2026-06-11 — Vendora : honnêteté marketing (langues masquées), employé numérique, conformité, glisser-déposer photos

- **Contexte** : grosse session UX/produit sur Vendora. Plusieurs arbitrages importants pris avec Mongazi.
- **Décisions** :
  1. **Cacher les langues du marketing** (fon/yoruba/hausa/mina codés et fonctionnels en interne, mais retirés de la page de vente). **Raison** : sur-promesse — au Bénin le fon s'écrit peu (surtout à l'oral), et **Whisper ne transcrit pas le fon vocal** (le vrai usage). Mieux vaut ne PAS promettre que baragouiner. Le backend reste (repli français, jamais de charabia), on n'en fait juste plus la pub.
  2. **Recadrer le marketing sur le RÉEL = « employé numérique »** : section « Il vend ET gère toute votre boutique » (caisse/stock/ardoise/papiers/RDV/assistant). Différenciateur unique, vrai, plus fort que les langues.
  3. **Conformité + confiance** : page **/confidentialite** (honnête : données + prestataires nommés, jamais vendues + Conditions), **écran « à savoir avant de payer » + consentement OBLIGATOIRE**, footer **support + email pro + réseaux** (IG @vendora_bj, FB, support@/contact@nebula-agency.online vérifiés). Exigé par Meta pour les apps + rassure le client.
  4. **Glisser-déposer des photos** (inscription + back-office) à la place du champ URL inutilisable, **pleine qualité**. À l'inscription, la création **ouvre une session** → upload dans la foulée + commerçant déjà connecté.
- **Alternatives écartées** : garder la pub langues (malhonnête vu le vocal fon) ; uploader les images en base64 dans le payload d'inscription (payload trop lourd) → préféré le cookie de session + upload après création.
- **Conséquences** : page de vente honnête et plus vendeuse ; tunnel d'inscription avec consentement ; piège déploiement noté (reference_railway-cli) : `railway up` depuis `boutique-ia/` + relancer si « Deploy failed » transitoire. **Priorité maintenant = acquisition des 1ers clients payants.**

---

## 2026-06-20 — Hébergement vitrine/catalogue : 15 000 F / 6 mois (et non /mois)

- **Contexte** : le site agence affichait « 15 000 FCFA/mois » pour l'hébergement de la Vitrine et du Catalogue. Mongazi précise que c'est tous les 6 mois.
- **Décision** : hébergement & sécurité = **15 000 F / 6 mois** (par semestre), frais récurrent indépendant des modifications. Corrigé partout (site v8, CONTEXT, kit de vente, présentation ROI).
- **Conséquences** : les forfaits Avatar IA restent mensuels ; seul l'hébergement vitrine/catalogue est semestriel.

---

## 2026-06-21 — NOVA = agent officiel unique de NEBULA Agency

- **Contexte** : doublon d'assistants (« Discuter avec NEBULA Agency » + NOVA) sur les dashboards ; incohérence de marque.
- **Décision** : **NOVA partout**. Un seul assistant par surface. Dashboard partenaire = NOVA seul (retiré l'autre). Assistant public (affiliés + site agence) rebrandé « NOVA ». Le Studio Quotidien ne fait plus de pub « NOVA » comme produit — NOVA est l'**agent**, la **marque** est NEBULA Agency.
- **Raison** : clarté de marque, un agent identifiable.

---

## 2026-06-21 — Alertes Telegram partenaires : réutiliser le bot existant

- **Contexte** : pour alerter les partenaires sur Telegram (même app fermée), il faut un bot avec webhook. Le bot @Nova_de_nebula_bot a déjà un webhook (Vendora/boutique-ia).
- **Décision** : **réutiliser @Nova_de_nebula_bot** (Vendora est coupé) ; le webhook est repris vers les affiliés. Choix validé par Mongazi.
- **Alternatives écartées** : bot dédié (plus propre mais demande une création BotFather) — recommandé si réactivation de Vendora.
- **Conséquences** : un seul webhook par bot → si Vendora redémarre, lui rebrancher son webhook. **Anti-bruit** : Telegram uniquement sur événements importants (client, vente, commission, paiement, recrue), opt-in, jamais en boucle.

---

## 2026-06-21 — Resend : envoyer depuis le domaine .online

- **Contexte** : email d'accès auto via Resend. La config historique pointait `contact@nebula-agency.com` → 403 (domaine non vérifié).
- **Décision** : expéditeur = **`contact@nebula-agency.online`** (seul domaine vérifié DKIM+SPF sur le compte Resend). Variables posées sur Railway affiliés.
- **Conséquences** : `.com` n'est pas vérifié sur Resend ; toujours envoyer depuis `.online`.

---

## 2026-06-23 — Skill `nebula-site` (formulaire client → site déployé)
- **Contexte** : la procédure vitrine était documentée (branche `_memoire/procedure-vitrine/`) mais pas exécutable en 1 invocation.
- **Décision** : construire le skill **`nebula-site`** (run-to-completion, PHASE 0→9), nom choisi par Mongazi (ex-`vitrine-express`).
- **Conséquences** : installé `.claude/skills/nebula-site/` (gitignoré) ; source versionnée = la branche cerveau + `SKILL.md` mirroré. À tester sur un nouveau client. Voir [[project_procedure-vitrine]].

## 2026-06-23 — Domaine `djambarteam.com` : DNS confié à Cloudflare
- **Contexte** : domaine acheté chez Hostinger, site sur Cloudflare Pages ; HTTPS voulu sur apex + www.
- **Décision** : déplacer les **nameservers** vers Cloudflare (nouvelle zone, distincte de nebula-agency.online), 2 CNAME proxied → `djambar-team.pages.dev`. PAS de DNS géré chez Hostinger.
- **Conséquences** : HTTPS auto valide. Token `cloudflare.env` Pages-only ⇒ add-site/DNS à la main au dashboard. URLs du site migrées `pages.dev`→`djambarteam.com`. Voir [[reference_domaines]].

## 2026-06-23 — Pas de scaffold framework pour un composant fourni
- **Contexte** : composant React/shadcn fourni (« Beams Background ») ; installer React+Tailwind+TS casserait le modèle statique (perf 4G).
- **Décision** : **porter l'effet en natif** (canvas/CSS/vanilla), expliquer pourquoi, livrer le même rendu. Idem futurs snippets 21st.dev/shadcn.
- **Conséquences** : règle dans le skill `nebula-site` ; le site reste HTML/JS pur.

## 2026-06-23 — Vidéo web = H.264 obligatoire (jamais HEVC)
- **Contexte** : vidéos client (iPhone) en H.265/HEVC illisibles Chrome/Firefox (« la vidéo ne marche pas »).
- **Décision** : **transcoder toute vidéo en H.264** avant le web (ffmpeg via `pip install imageio-ffmpeg`) ; vérifier le codec (`grep avc1/hvc1`) ; cache-buster l'URL vidéo si on remplace le contenu (cache immuable).
- **Conséquences** : lecture universelle. Règle ajoutée au skill. Voir [[feedback_cache-bust-assets]].

## 2026-07-25 — Boussole : jamais de données de démo imposées
- **Contexte** : le proto chargeait d'office un faux commerce (ventes, clients, factures). Un vrai commerçant démarrait avec des chiffres qui n'étaient pas les siens et devait les supprimer un par un.
- **Décision** : l'**onboarding** propose explicitement « **mes vraies données** » (démarrage à zéro) ou « **explorer la démo** ». Le mode démo est marqué (`SM.meta.demo`, chip visible) et se quitte depuis Réglages. Tous les jeux d'exemple sont conditionnés à ce drapeau.
- **Conséquences** : règle valable pour **tout futur SaaS vertical** NEBULA — un logiciel qu'on confie à un commerce ne doit jamais mélanger vraies et fausses données. Voir [[project_boussole]].

## 2026-07-25 — Charte des couleurs d'action (Boussole, puis tous les outils)
- **Contexte** : le bouton « Enregistrer » et le bouton « Supprimer » partageaient le même rouge dans les feuilles → risque réel de suppression accidentelle.
- **Décision** : **or ambre = action primaire** (valider, enregistrer) · **rouge = destructif uniquement** · **vert = encaissement**. Aucune action de validation ne peut être rouge.
- **Conséquences** : appliqué à `.sheet__add` ; à reprendre dans les vitrines clients (formulaires de commande) et dans le skill `nebula-site`.

## 2026-07-25 — Animations : plein format 1× par session, puis vitesse
- **Contexte** : les transitions de lieux (coffre, ticket, portefeuille, flèche, calibration) rendent l'outil attachant, mais rejouées 30 fois par jour elles deviennent une taxe sur la vitesse d'usage.
- **Décision** : chaque écran joue sa mise en scène **en entier à la 1re visite de la session**, puis s'affiche instantanément ; la caisse conserve son rituel en **mode éclair** (durées ÷ 2). Les re-rendus internes (filtre, suppression) ne rejouent **jamais** la transition.
- **Conséquences** : plaisir conservé, fluidité préservée. Modèle à réutiliser pour toute animation « signature » d'un outil qu'on utilise tous les jours.

## 2026-07-25 — Boussole : synchronisation cloud par état complet (jsonb)
- **Contexte** : les données ne vivaient que dans le navigateur (téléphone perdu = commerce perdu). Il fallait le mobile ↔ PC sans réécrire l'app en base relationnelle.
- **Décision** : **une seule table** `boussole_proto_etat` (`user_id` PK, `etat` **jsonb**, `updated_at`) + **RLS** stricte ; l'appareil dont l'`updatedAt` est le plus récent gagne ; push debounce à 1,8 s. Script fourni : `boussole/_proto/etat.sql`.
- **Conséquences** : synchro en quelques lignes, sans schéma à maintenir. Limite acceptée : pas de fusion fine entre deux appareils modifiés hors-ligne simultanément. ⚠️ **`etat.sql` doit être exécuté une fois dans Supabase** pour activer la synchro (sinon mode local).

## 2026-07-25 — Le code PIN de l'équipe est dissuasif, pas cryptographique (assumé en proto)
- **Contexte** : les codes vendeurs étaient stockés **en clair** dans le navigateur ; l'app affiche pourtant un discours « anti-vol ».
- **Décision** : hachage **v2** (FNV-1a double passe salée, préfixe `v2`) + `pinOk()` rétro-compatible avec l'ancien hachage. **Assumé comme dissuasif** (un code n'est plus lisible dans le stockage) — à remplacer par **WebCrypto/PBKDF2** avant la mise en production réelle.
- **Conséquences** : à traiter dans la vague « migration proto → app live ». Ne jamais promettre au client une sécurité forte sur cette base.

## 2026-07-25 — Aucune vague Boussole ne part sans sweep automatisé mobile + PC
- **Contexte** : deux bugs sérieux (bouton flottant hors écran, débordement horizontal) étaient invisibles en relecture de code et sur les captures d'un seul écran.
- **Décision** : avant tout déploiement, exécuter le **sweep Playwright** (tous les écrans × 390 px et 1280 px : débordement, boutons flottants dans le viewport, feuilles cadrées et boutons atteignables) **plus toutes les suites QC précédentes** (non-régression).
- **Conséquences** : méthode inscrite dans `_memoire/evolution/methodes.md` ; à généraliser aux vitrines clients (le CTA sticky est exactement le même cas de figure).

<!-- Ajouter les nouvelles décisions au-dessus -->

## 2026-07-30 — Force de vente : programme de partenaires commissionnés

- **Contexte** : Mongazi se juge « piètre vendeur ». Les 3 services phares (Catalogue,
  Vitrine, Outil métier) ne se vendent pas à leur potentiel faute de méthode et de bras.
- **Décision** : recruter des **partenaires commissionnés** sur le programme existant
  (`nebula-affilies`), et les outiller complètement. **32 décisions structurantes** prises
  en une session, toutes consignées dans `_documents/nebula-agency/vente/00-SOCLE-COMMERCIAL.md`,
  qui devient **la source de vérité** en cas de contradiction avec un autre fichier.
- **Les quatre décisions les plus structurantes :**
  1. **L'escalier** : on entre par le Catalogue à 50 000 F, jamais par la Vitrine. Un
     commerçant méfiant dit oui à 50 k, pas à 150 k, et le partenaire d'origine garde son
     client sur les ventes suivantes.
  2. **Abonnement unique 20 000 F / 6 mois, modifications comprises** (remplace 15 000 F).
  3. **Récurrent 25 % ACQUIS À VIE**, même après le départ du partenaire, et ne comptant
     pas dans le palier mensuel.
  4. **Commissions versées en 24 à 72h.** C'est le meilleur argument de recrutement :
     la plainte n°1 des commerciaux commissionnés partout est d'attendre leur argent.
- **Raison** : un vendeur ne vend bien que ce qu'il comprend, et ne reste que s'il est payé
  vite et s'il construit quelque chose qui lui appartient.
- **Alternatives écartées** : salariat avec fixe (coût fixe, requalification) · taux réduit
  sur l'Outil métier (Mongazi a tranché pour le taux plein) · Boussole vendable par les
  partenaires (gardée hors programme).
- **Conséquences** :
  - Le récurrent à vie **oblige** à construire la relance automatique : les clients d'un
    partenaire parti n'ont plus personne pour les relancer.
  - La garantie « on corrige jusqu'à satisfaction » ne tient que si les partenaires ne
    survendent pas : d'où les **12 interdits** du socle.
  - Sans prime de première vente ni offre de lancement, **le point hebdomadaire de 30 min
    est le seul mécanisme de rétention**. Il ne se saute jamais.

## 2026-07-31 — Le récurrent passe par la table `commissions` existante

- **Contexte** : la promesse de récurrent à vie n'était traçable nulle part. Aucune table
  de l'app partenaires ne portait de date d'échéance d'abonnement.
- **Décision** : créer la table `subscriptions`, et faire passer la commission d'abonnement
  par la **table `commissions` existante** avec `level='abonnement'`, plutôt que par un
  circuit dédié.
- **Raison** : trois propriétés obtenues gratuitement. Le partenaire réclame et se fait payer
  par le circuit qu'il connaît déjà, sans une ligne d'interface à changer. Le palier se
  calculant sur les **leads** payés et non sur les commissions, la règle « le récurrent ne
  compte pas dans le palier » est respectée sans code supplémentaire. Et tout reste visible
  dans le registre tracé existant.
- **Conséquences** : `void_commissions()` a dû être corrigée pour ne jamais annuler une
  commission d'abonnement. Reste à poser `NAFF_CRON_KEY` sur Railway et à construire le
  workflow n8n `nebula-affilies-renouvellements`.

## 2026-08-02

- **Railway est abandonné.** Il exige une carte bancaire, que Mongazi n'a pas, et il a fait
  disparaître l'application sans préavis. Le bureau des partenaires vit désormais sur
  **Render** (code) + **Supabase** (données). Le découpage est imposé par le disque éphémère
  de Render.
- **Les tables des partenaires vont dans le projet Supabase de Boussole**, sous le schéma
  `naff`, parce que le plan gratuit n'autorise que 2 projets actifs. Le schéma n'est **pas**
  exposé à l'API REST : les commissions et les numéros Mobile Money ne sont atteignables par
  aucune clé publique.
- **Les robots des IA sont autorisés** sur les 4 domaines. CCBot et Bytespider restent
  refusés : ils aspirent sans rien rendre.
- **Le numéro d'Hillary n'a pas de `01`** (confirmé par Mongazi), contrairement à tous les
  autres numéros du dépôt et au plan de numérotation en vigueur.
- **Un partenaire perdu se restaure, il ne se recrée pas** : lui rendre son code d'origine
  préserve sa carte de visite et les liens qu'il a déjà distribués.


## 2026-08-10 — MON BÉNIN : les treize décisions de Mongazi

- **Décidé par** : Mongazi, en répondant à trois séries de questions
- **Portée** : l'objet éditorial `benin-mon-pays/`, en ligne sur
  https://dev.mon-benin.pages.dev

1. **Nom : « Mon Bénin »**, avec « sept cents kilomètres » en signature.
   Écarté : Bénin mon pays (sonne officiel, or on est indépendant), Sept Cents
   (froid), Remonter (ne se comprend qu'après l'expérience).
2. **Le voyage part de la Porte du Non-Retour** et remonte la Route des
   Esclaves à l'envers. C'est une décision sur son pays et son histoire, pas une
   décision de mise en page : elle lui revenait.
3. **Cible n° 1 : la diaspora afro-descendante.** Conséquence directe : l'anglais
   n'est plus une deuxième vague.
4. **Bilingue français / anglais dès la mise en ligne.**
5. **Onze lieux** : les huit construits, plus Porto-Novo, Grand-Popo et Dassa.
   Verbes proposés : Porto-Novo « retourner » (l'église baroque brésilienne
   devenue mosquée, l'histoire des affranchis revenus du Brésil), Grand-Popo
   « mêler » (l'eau douce du Mono et la mer à la Bouche du Roi), Dassa
   « compter » (les 41 collines).
6. **Photos sous licence, à chercher.** Mongazi en enverra d'autres.
7. **Sons générés avec WaveSpeed**, courts et adaptés à chaque lieu.
8. **Voix des habitants : plus tard.** Les emplacements sont prévus.
9. **Haltes d'artisans : oui**, Mongazi demande leur accord aux cinq clients.
10. **L'annuaire d'entreprises est un SECOND objet**, même identité visuelle,
    pas une couche du voyage.
11. **PISTE : une note avant de trancher** sur la réutilisation des 7 817 fiches.
12. **Mise en ligne en dev maintenant**, vrai domaine acheté plus tard.
13. **Cap sur les Vodun Days de janvier**, à Ouidah.

- **Décision antérieure INVERSÉE** : le bouton « au hasard ». Il avait été
  écarté parce qu'il est la signature d'un catalogue et qu'ici « l'ordre des
  lieux est le sens ». Mongazi l'a **redemandé explicitement** en demandant que
  le héros soit « exactement comme » la référence. Fait, et signalé une fois.

- **En attente** : les 3 lieux et leurs verbes, l'anglais, les photos, les voix,
  l'annuaire, la note sur PISTE.

---

## 2026-08-20 · Les photos IA d'Au Braisé d'Or : ON LES GARDE

**Décision de Mongazi, mot pour mot : « les photos IA de Braisé d'Or on les
garde, oublie ça ».**

Les **48 photos de plats** du client 09 ont été générées par IA (z_image, le
2026-07-20), donc **avant** la règle du 2026-08-01. Elles restent en ligne.

⚠️ **Ce qui ne change PAS** : la règle du cerveau reste entière et absolue.

> ⛔ **INTERDIT ABSOLU : une photo produit générée par IA présentée comme le
> catalogue du client.** Aucune exception.

Au Braisé d'Or est un **héritage assumé**, pas une exception à la règle. Angy
Art a été purgée de ses 13 visuels le 2026-08-08, Hillary affiche « Photo sur
WhatsApp » sur 11 modèles : rien de tout ça n'est remis en cause, et **aucun
nouveau visuel généré n'entre dans un catalogue**, ici comme ailleurs.

⛔ **Le sujet est clos : ne plus le remonter.** Il figurait dans le « reste à
faire » de trois fichiers, il en sort.

## 2026-08-20 · Le disque du PC : noté, pas traité

Mongazi : « le disque, garde en mémoire ». Rien n'est supprimé sans son accord.

**0,6 Go libres sur 270 Go** au moment de la mesure. Le 19/08, le disque était
tombé à **zéro octet** en pleine fusion git (`unable to write file`,
`index.lock write error`) : ce n'est pas un inconfort, ça casse une opération
en plein vol.

| Ce qui pèse | Poids |
|---|---|
| **Image de machine virtuelle de Claude** (`AppData\Local\Packages\Claude_pzs8sxrjxfjjc\...\rootfs.vhdx`) | **11,93 Go** (9 Go le 19/08 : elle grossit) |
| `cercle/node_modules` | 0,33 Go |
| `clients/09-au-braise-dor/experience/node_modules` | 0,30 Go |
| Cache npm | 0,59 Go |
| Navigateurs Playwright | 0,43 Go |
| `piste/node_modules` | 0,05 Go |

- **Le seul geste sans conséquence** : `npm cache clean --force` (0,59 Go, un
  cache se refabrique). Déjà fait une fois le 19/08, il s'est reconstitué.
- **Les `node_modules` se réinstallent** mais coûtent du temps : 6 minutes pour
  celui du Braisé, sur ce poste.
- ⚠️ **L'image de machine virtuelle n'est pas à moi.** C'est l'environnement de
  Claude sur ce PC : la supprimer se décide, ne se déduit pas.

## 2026-09-04 · HILLARY : le numéro de téléphone devient obligatoire

- **Décidé par** : Hillary (cliente), transmis par Mongazi
- **Portée** : le tunnel de commande de `hillary-m-styl.pages.dev`

**Sa demande, mot pour mot** :

> Les informations dont j'ai besoin… Lieu de résidence · Nom · Prénom · Numéro
> de téléphone · Lieu d'expédition ou de livraison… Ou la cliente passera à
> l'atelier récupérer. De toute façon quand la tenue de la cliente sera prête on
> lui enverra un message ou on l'appellera en direct… De même qu'un message lui
> sera envoyé dès que sa commande est validée.

**Ce qui change** : quatre champs deviennent obligatoires — **prénom, nom,
numéro de téléphone, lieu de résidence** — et la **ville de livraison** est
exigée en expédition.

**⚠️ Ce qui est revenu sur une décision antérieure** : le 2026-07-31, le moteur
avait été posé avec la règle **« WhatsApp OU email, un des deux suffit »**, pour
ne pas exclure qui n'a pas WhatsApp. Cette règle est **annulée**.

**Raison** : Hillary annonce qu'elle **appellera** ou enverra un message. Sans
numéro, elle ne peut faire ni l'un ni l'autre — une commande arrivait à
l'atelier sans aucun moyen de joindre la cliente.

**Ce qui ne change pas** : l'intention d'origine tient. Qui n'a pas WhatsApp a
un téléphone, et c'est justement celui-là qu'on appelle. **L'email reste offert
en plus, jamais à la place**, et le repli « Je n'ai pas WhatsApp » mène toujours
quelque part de réel.

**Deux promesses écrites sur le site**, parce qu'elles justifient le champ
obligatoire au lieu de le faire deviner : un message dès que la commande est
validée, puis un message ou un appel dès que la tenue est prête.

⚠️ **Le lieu de résidence n'est pas le lieu de livraison**, et elle demande les
deux : une cliente de Cotonou peut faire livrer sa sœur à Abidjan. On ne le
suppose donc pas, une puce le recopie en un geste.

⏳ **Reste à confirmer par Hillary** (inchangé) : les 11 mesures de la robe
ovale, la matière de chaque pièce, le libellé « Robe de ville », et l'adresse
pour la fiche Google.

## 2026-09-04 · ANGY ART : la barre garde ses liens, le bouton flottant s'ajoute

- **Décidé par** : Mongazi, après avoir vu la version du matin en ligne
- **Portée** : la navigation de `angy-art.pages.dev`

**Mot pour mot** : « il y avait directement tout qui était visible, remets ça ».

**Contexte** : le matin même, la demande d'Angélique (« voir d'un coup d'œil ce
que le site contient ») avait été traduite par **un bouton unique qui REMPLACE
les liens de la barre**, à toutes les largeurs.

**Ce qui change** : la barre retrouve ses six entrées plus WhatsApp, le burger
reste sur téléphone, le sommaire du héros revient, et le **bouton flottant
s'ajoute au lieu de remplacer** — trois portes, un seul mécanisme.

**Raison** : la demande d'Angélique venait de son usage **téléphone**.
L'appliquer à l'ordinateur, où la place ne manque pas, revenait à retirer une
navigation qu'on VOIT pour une navigation qu'on OUVRE.

⚠️ **La règle des instruments flottants tient** : les deux (bouton et son)
partagent **un seul couloir réservé**, pas deux, et aucun ne recouvre du texte.

---

## 2026-09-06 · MINUIT : l'idée est arrêtée, les douze questions sont fermées

- **Décidé par** : moi, sur demande de Mongazi (« finalise-moi l'idée de la
  lettre digitale »), sauf les six lignes marquées ⏳ qui lui reviennent.
- **Portée** : le produit MINUIT en entier. Document : `_plans/2026-09-06-minuit-arrete.html`.
- **Ce qui a changé depuis le dossier du 27 août** : SasPay est en ligne
  (03/09) et livre tout seul chez PISTE ; **n8n tournait sur un VPS qui
  n'appartient plus à Mongazi**, donc la machine à livrer du dossier n'existe
  pas ; la lettre, le constructeur et la vidéo existent.

| № | Question ouverte | Décision |
|---|---|---|
| 01 | Le nom (« proposition, pas décision ») | **MINUIT**, arrêté |
| 02 | Où vit l'heure de remise | **Dans la lettre**, plus dans une machine |
| 03 | Qui envoie le lien | **L'acheteur.** NEBULA n'écrit jamais à la destinataire |
| 04 | Minuit, mais minuit où | **Heure de calendrier**, sur le téléphone de qui reçoit |
| 05 | FedaPay, ou la référence collée à la main | **SasPay**, comme PISTE |
| 06 | Render + le SQLite de `vitrina/` | **Non.** Cloudflare Pages + Supabase |
| 07 | Le prix suit l'occasion ou le palier | **Le palier.** L'occasion décide du ton |
| 08 | La grille, francs et euros | 4 paliers, **un seul règlement en francs** |
| 09 | Le détournement | **Écrit** : `minuit/CONDITIONS.md` |
| 10 | Combien d'occasions d'un coup | **Trois lignes** : lettre, faire-part, deuil |
| 11 | Quand | **Le faire-part vise novembre**, pas février |
| 12 | Quand arrête-t-on | **Le 1er décembre 2026**, critères du dossier inchangés |

- **Les trois décisions qui portent tout le reste** :
  1. **L'heure vit dans la lettre.** C'est la seule place qui ne dépend de rien.
     Elle tient même si l'acheteur envoie son lien trois jours trop tôt.
  2. **On n'écrit jamais à quelqu'un qui n'a rien demandé.** Ça supprime le
     modèle Meta, le coût d'envoi, et le pire risque du produit d'un seul coup.
  3. **Pas de validation manuelle sous 10 000 F**, règle du manuel appliquée
     jusqu'au bout : soit l'encaissement est automatique, soit le palier
     d'entrée n'ouvre pas.
- **Ce que je n'ai pas tranché, et qui bloque la vente** : le compte qui
  encaisse · le sous-domaine · **un n8n tourne-t-il ailleurs** · la commission
  SasPay · qui relit le deuil · le premier franc encaissé pour de vrai.

---

## 2026-09-09 · LE NOM DU PRODUIT : **LE PLI**, et MINUIT disparaît

- **Décidé par** : Mongazi, mot pour mot : « Je préfère le pli ».
- **Portée** : tout le produit. Il annule la décision 01 de l'arrêté du
  2026-09-06 (« MINUIT est arrêté »), qui n'a tenu que trois jours.
- **Ce qui a fait tomber MINUIT**, et ce n'est pas une question de goût : le nom
  désigne **une heure**. Passé aux trois registres qu'on veut vendre, il donne
  ceci :

| | Lettre d'amour | Faire-part de mariage | Annonce de décès |
|---|---|---|---|
| MINUIT | va | passe | ⛔ **ne va pas** |
| **LE PLI** | va | va | **va** |
| LE CACHET | va | va | passe |
| MISSIVE | passe | va | va |

  « MINUIT · Famille Dossou » ne se vend pas, et c'est la ligne à 15 000-50 000 F.
  **LE PLI est le seul des quatre à passer les trois**, parce qu'il nomme
  **l'objet et pas l'occasion** : « un pli », c'est littéralement une lettre
  qu'on fait parvenir.

- **Une seule enseigne, pas deux.** MINUIT ne survit pas comme nom de palier ni
  comme sous-marque : garder les deux ferait deux vérités. Le mot « minuit »
  reste partout où c'est le **mot français** (« elle s'ouvre à minuit pile »).
- **Ce qui n'a PAS pesé** : la disponibilité des domaines. Mongazi ayant tranché
  le sous-domaine (`lepli.nebula-agency.online`), il n'y avait rien à acheter.
- **Fait le jour même, avant la première vente** — c'était la seule décision de
  la semaine à avoir une date limite : après une vente, renommer laisse un lien
  mort dans le téléphone de quelqu'un. `minuit/` → `lepli/`, schéma Supabase,
  trois fonctions de bord, marqueur du gabarit, rangement du navigateur, la
  vidéo et ses compositions, l'enseigne sur les quatre pages. **333
  remplacements dans 28 fichiers, QC 145 + 118 toujours verts.**
- ⛔ **Non appliqué, volontairement** : `_plans/2026-08-27-minuit-dossier.html`,
  `_plans/2026-08-28-minuit-manuel.html`, `_plans/2026-09-06-minuit-arrete.html`,
  les journaux, les conversations et `lecons.md`. Ce sont des **enregistrements
  datés** : à cette date, le produit portait bien l'autre nom. L'arrêté porte un
  bandeau qui renvoie ici, les deux autres non.

## 2026-09-11 · Contrat partenaire 1.5 : NEBULA transmet des contacts à appeler

**Demande de Mongazi** (session du téléphone) : « j'apporte des prospects au
partenaire, je leur enverrai des numéros à appeler pour proposer nos services ».

- **Obligation de moyens** (art. 3.5) : selon ce dont NEBULA dispose, sans
  quantité, fréquence ni qualité promises ; un mois sans contact n'est pas un
  manquement. Chercher ses prospects reste la mission du partenaire (art. 3.1).
- **La commission ne bouge pas** (art. 3.6) : taux plein, rien n'est prélevé
  pour le contact fourni.
- **Un contact transmis est à ce partenaire 60 jours** (art. 7.6) ; un contact
  qui refuse d'être rappelé n'est retransmis à personne (art. 7.7).
- **Ces listes restent des données de NEBULA** (art. 14.6) : usage réservé,
  jamais communiquées, pas même à un filleul, détruites à la fin.
- **Règle interne, au socle et pas au contrat** : une fiche sous exclusivité
  PISTE (90 jours, payée par son client) ne se transmet jamais à un partenaire.
- Aucun taux ne baisse de la 1.4 à la 1.5 : le préavis de l'art. 6.7 ne joue pas.

✅ **Publié chez les partenaires le 2026-09-11** (Render `9e28b91`, vérifié en base).

---

## 2026-09-15 · Au Braisé d'Or : l'attiéké, et comment on le vend

**Demande de Mongazi** : « ajoute le plat d'attiéké, avec son image, dans le
même style que les autres ».

- **L'attiéké devient un plat**, à **2 000 F**, dans la rubrique **Grillades**.
  ⚠️ Il n'existait jusque-là **que comme accompagnement**, deux fois sur la
  carte. Ni prix ni photo dans la maison : **les deux ont été demandés avant
  d'écrire une ligne** (règle née le 19/08, quand la propriétaire a corrigé la
  carte : on n'invente pas un prix).
- **Poisson ou viande est un CHOIX, pas une taille.** Mongazi : « y'a poisson
  à part et viande à part ». Même prix des deux côtés, **obligatoire**, un
  seul. Le bouton reste gris tant qu'on n'a pas répondu, parce qu'une commande
  qui ne dit pas ce qu'il y a dans l'assiette arrive incomplète en cuisine.
- **La photo sera une VRAIE photo**, que Mongazi envoie. ⛔ Rien de généré :
  l'exception nommée sur ce client le 2026-08-26 couvrait des **produits de
  commodité** (un café serré, une boule de glace), pas un plat de la maison.
  WaveSpeed était de toute façon à **0,03 $** et Higgsfield à **0 crédit**.
- **Le plat part en ligne sans attendre la photo**, avec l'ardoise. Même
  raisonnement que chez Hillary le 18/08 : un plat listé se vend, un plat
  absent ne se vend pas.
- **Posé dans Grillades faute d'une meilleure rubrique** : à confirmer par la
  maison, le déplacer est une ligne de `index.html`.

✅ **En ligne et vérifié le 2026-09-15** (page servie identique au disque en
MD5, 53 plats balisés, fichier absent → 404).

## 2026-09-16 · NEBULA TRADER : les décisions de la nuit

- **Contexte** : livraison de l'agent live, de l'interface et du produit installable ; puis
  cahier des charges de Mongazi analysé au Monte Carlo avant intégration.
- **Décisions** :
  - **Positions gardées le week-end par défaut** : mesuré en walk-forward, fermer le vendredi
    fait passer la cassure de +0,040 R à −0,007 R (197 sorties forcées) ; 2 gaps en 15 ans.
  - **Assistant de conversation : `claude-sonnet-5`** (règle maison « Sonnet pour le texte
    client »), Opus 5 sélectionnable dans l'interface.
  - **Capital en trois temps** : compte cent détecté · lot minimum toléré jusqu'à 2 % · attente.
  - **Évaluation sans licence = observation + démo** ; le réel exige licence, compte réel et
    plafond de capital.
  - **Mode BOOST jusqu'à 10 % de risque par trade**, n'importe quel capital (décision de
    Mongazi). Mesuré et affiché au moment du choix : à la stratégie actuelle, 46 % de chances de
    perdre la moitié du capital en un an. BOOST réel verrouillé derrière 60 jours de PRO rentable
    (règle de son propre cahier).
  - **Seuils de drawdown calibrés au Monte Carlo** de chaque stratégie, pas −10 % / −20 % en dur.
  - **Marchés : EUR/USD et NAS100 uniquement** (ni Binance, ni yfinance).
- **Alternatives écartées** : BOOST refondu à 2 % (recommandé, refusé par Mongazi) · crypto via
  ccxt · objectifs en % par mois (impossibles, retirés du code et de la vente) · backtrader et
  Streamlit (notre moteur appelle les mêmes verrous que le live).
- **Conséquences** : intégration en 4 vagues (profils, Monte Carlo, auto-surveillance et porte
  démo, NAS100), puis la recherche d'avantage (filtre D1, nouvelles stratégies).

## 2026-09-17 · NEBULA Trader : la définition de la rentabilité selon Mongazi

- **Décision** : une stratégie n'est retenue que si son backtest (coûts réels, EUR/USD et NAS100) montre
  **plus de 50 % de réussite, idéalement 60 à 70 %**, avec un **R:R d'au moins 1:2**, et un risque
  **extrêmement bas de 5 ou 6 pertes d'affilée**.
- **Contexte** : 124 tests le 2026-09-17 (5 stratégies publiées, 2 vidéos, M1 à H4, jusqu'à 21 ans) :
  aucun n'approche ce seuil (meilleure espérance +0,094 R sur au moins 100 trades ; aucun test où plus de
  la moitié des trades atteignent 2 R). Mongazi les juge « nulles ».
- **Conséquences** : tout verdict s'ouvre par le taux d'objectifs réellement atteints, le R:R réalisé et
  la probabilité de 5-6 pertes d'affilée. La prochaine méthode analysée vient d'une nouvelle vidéo.

## 2026-10-16 · LE PLI devient MA LETTRE À…

- **Décision** (Mongazi) : le produit s'appelle **MA LETTRE À…**, un nom qui se termine par le prénom
  de la personne (« Ma lettre à Afi »). Code `malettre/`, schéma `malettre`, fonctions `malettre-*`.
- **Contexte** : « LE PLI c'est un peu bizarre, on doit pouvoir comprendre dès qu'on le lit ou qu'on le
  dit ». Le nom tient sur les trois registres (amour, fêtes, deuil plus tard).
- **Conséquences** : adresse prévue `malettre.nebula-agency.online` ; `malettre.app` à acheter ou non par
  Mongazi. Le retrait d'une lettre se demande au WhatsApp de NEBULA (`wa.me/22996740732`, le numéro de
  `merci.html`), lien posé au pied de la page d'accueil. Le Coffret ne promet plus de livraison WhatsApp.
  Rien n'est mis en ligne avant le branchement de la caisse et le feu vert de Mongazi.

## 2026-10-16 (soir) · MA LETTRE À… : le dossier de références, les deux langues, le faire-part

- **Décision** (Mongazi, douze réponses) : le dossier `_partage/ma lettre` sert de **références
  uniquement** (faire-part concurrents, vrais couples, clips IA d'auteur inconnu) · la voix off est
  enregistrée par Mongazi sur ElevenLabs · l'ouverture spectaculaire (3D, vibration, son discret) est
  pour tous, l'habillage (cire, sceau, papier, pluie, phrase à gratter) pour les offres payantes, **sans
  changer les prix** · « Lui répondre sur WhatsApp » si l'acheteur coche la case · **aucun avis
  d'ouverture** · **faire-part de mariage sur demande tout de suite, 25 000 F**, réponses des invités
  par WhatsApp aux mariés, libre-service ensuite · pub sur TikTok, Facebook/Instagram, statuts
  WhatsApp (2 × 15 s), YouTube Shorts · **français ET anglais sur tout le parcours** · vendre dès que
  possible.
- **Contexte** : « des gens peuvent se marier à tout moment et venir demander nos services » ;
  WaveSpeed à 0,04 $ et Higgsfield à 0 crédit, donc rien n'est généré.
- **Conséquences** : six vagues (0 les deux langues, faite le soir même · 1 le rendu · 2 l'habillage ·
  3 la vitrine · 4 le faire-part · 5 la pub). Détail : `malettre/CONTEXT.md`.

## 2026-10-16 · MA LETTRE À… : la vitrine de la vague 3 (choix de Claude, à valider par Mongazi)
- **Pas de barre d'action en bas au téléphone** : la barre du haut porte déjà « Écrire ma lettre »
  en permanence ; un second fixe aurait pris 60 px de l'écran pour un bouton déjà visible.
- **Le prix du faire-part vit dans `malettre/faire-part/offre.json`** et nulle part ailleurs (bloc,
  FAQ, `llms.txt` le lisent ; le générateur de la vague 4 le lira aussi).
- **Les pastilles de la vitrine : cire, papier, pluie** (le sceau reste au constructeur : une 4e
  rangée ne tenait plus sous le téléphone en 390).
- **Exemple de faire-part** : Kossi & Afiwa, couple inventé et dit tel, samedi 12 décembre 2026 à
  Cotonou (date à changer après ce jour).

## 2026-10-17 · MA LETTRE À… : le faire-part sur demande (choix de Claude, à valider)
- **Les fiches et pages des vrais couples ne vont jamais dans git** (`malettre/faire-part/_couples/`,
  ignoré) : le dépôt est public, et le jeton est l'adresse. Seule l'empreinte sha256 du jeton est
  versionnée (`faire-part/publies.txt`), et `_dist.py` refuse de publier si une page manque.
- **Le compte du faire-part vise l'heure du lieu** (date + heure + fuseau), pas celle du téléphone.
- **Les invités répondent au WhatsApp des mariés** (prénom, nombre, date pré-écrits), jamais à NEBULA.

## 2026-10-22 · MA LETTRE À… : une ouverture en 3D par occasion, et son prix (Mongazi)

- **Chaque occasion a SON ouverture**, en vraie 3D, inspirée des onze vidéos de `_partage/ma lettre/` (Mongazi :
  « chaque événement doit avoir son animation spéciale », « immersives et en 3D », « qualité PS5, fluide »). Le plan
  des 28 : `malettre/RITES.md`.
- **Le prix : « Incluse + grandes à +1 000 F »**. L'ouverture de l'occasion est incluse dans TOUTES les offres, même
  La Carte. On peut en choisir une autre : les simples sont incluses, les « grandes » (perles, portes, bougie…) coûtent
  +1 000 F. Le prix se calcule au serveur, jamais dans le navigateur.
- **À traiter plus tard** : la capture d'écran de l'aperçu dans le constructeur (on peut photographier la lettre et
  l'envoyer sans payer). Rien de tranché.

## 2026-11-16 · PUBS VIDÉO IA : une nouvelle offre, et qui fait quoi (Mongazi)

- **L'offre** : des pubs vidéo générées par IA pour les commerçants. Branche du cerveau : `_memoire/videos-pub/`.
- **Qui fait quoi** : le scénario se construit ensemble, en conversation, court ; Mongazi génère les images (Nano Banana
  Pro) et les anime (Veo 3.1) dans Google Flow ; Claude écrit le dossier de production et fait le montage, ultra
  dynamique (texte, dessins, bruitages).
- **La pub ne dit pas qu'elle est faite avec l'IA** (Mongazi : « j'ai pas envie qu'on leur dise que ça a été créé avec
  l'IA »). Le client qui achète, lui, le sait toujours.
- **Le français reste très simple** (Mongazi : « quand le français est trop soutenu, ils ne comprennent pas »).
- **Pas encore tranché** : les prix (grille proposée dans `_memoire/videos-pub/tarifs.md`) et l'étiquette IA des
  réseaux (conseillée par Claude).
- **Les prix, plus tard le même jour** : Mongazi rejette la grille de 40 000 à 250 000 F (« trop cher pour le
  Bénin ») et vise environ 10 000 F pour une vidéo de 30 s à 1 min. Piste « pub modèle » proposée, pas encore validée.
- **Les partenaires** : sujet laissé de côté (Mongazi : « on zappe les partenaires »).
- **Le client qui achète sait que c'est de l'IA** (Mongazi : « oui ils doivent savoir, c'est clair »), mais la vidéo ne
  le dit pas.
- **Le style de « L'AUTRE »** : dessin animé 2D, celui d'« Aya de Yopougon » (Mongazi : « je veux exactement ce style »).
  Les prompts le décrivent par ses ingrédients, sans jamais nommer l'œuvre.
- **Le nom du film dans les prompts** (Mongazi : « mentionner exactement l'animation d'Aya de Yopougon ») : fait, avec
  la consigne « personnages originaux, pas ceux du film ».
- **Une seule voix par clip** (Mongazi : « pour éviter que Veo ne se perde dans la voix »).
- **Motion design au montage** (Mongazi) : la fin de « L'AUTRE » doit faire comprendre que le spectateur peut avoir des
  vidéos de cette qualité. Le prix affiché proposé : « Dès 10 000 F ».
- **Les prix sont validés** (Mongazi : « oui oui ») : pub modèle 10 000 F, affichée « dès 10 000 F » ; sur mesure
  25 000 F (30 s), 35 000 F (1 min). Inscrits au socle commercial, § 1.4, hors contrat partenaire.
- **Le plus petit prix passe à 20 000 F** (Mongazi : « non, 20 000 F le plus petit ») : pub modèle 20 000 F, la pub
  annonce « dès 20 000 F ». Socle § 1.4 mis à jour.

## 2026-11-19 · Vendre seulement ce qui se livre en 48 h, et un nouveau standard de réalisation

Décisions de Mongazi pendant le sprint des fêtes : ne vendre que ce que Claude produit seul en 48 h au plus, en superbe
qualité ; obtenir l'action sans forcer ; rebondir sur « trop cher » (`_memoire/prospection/VENDEUR.md`). Prix délégués :
Catalogue immersif 3D 100 000 F, Catalogue payé moitié au démarrage, moitié à la validation. Toute réalisation devient un voyage
en 3D au défilement, unique par client (`_memoire/procedure-vitrine/DIRECTION-ARTISTIQUE.md` § 0 bis).

## 2026-12-25 · Un travail fini se publie directement (Mongazi)

« J'ai déjà dit de ne plus me demander après, quand tu termines un travail. Publie directement. » Dès qu'un travail est fini et
contrôlé : sauvegarde, envoi sur GitHub **et mise en ligne sur Cloudflare**, sur le projet du client concerné, puis vérification de
ce qui est vraiment servi. On ne demande avant que si c'est risqué. Si Claude Code bloque la mise en ligne, le dire en une ligne.

**DANY CODE, le même jour** : Dylan se présente comme une maison de production créative, à l'international. Plus de « Cotonou »
sur son site ni sur ses supports ; « On tourne américain, à Cotonou » devient « On tourne américain, partout » (mot choisi par
Claude, à valider par Dylan). Deux cartes de visite : la maison et la sienne.
