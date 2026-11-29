# 12 · CAREASY 229 · location de voitures (Kanel)

- **Qui** : Kanel, un proche de Mongazi. CarEasy 229, agence de location de voitures, Cotonou.
- **Demande** (Mongazi, 2026-11-29) : une vitrine 3D au défilement, « ultra immersive, encore plus que tout ce qui a
  été réalisé jusqu'à présent », qui montre totalement ce qu'il fait et pousse l'exposition et la vente. Chargement
  adapté au métier. Vague 1 (Dany Code, de Dylan, suit en vague 2).
- **Grille appliquée en entier** : `_memoire/procedure-vitrine/GRILLE-100-10K-100K.md`.
- **Présence en ligne** : Instagram `careasy229`, TikTok `careasy229` (« location voiture »). Rien sur Google.
- **Statut** : 🟢 **vague A EN LIGNE le 29/11 : https://careasy229.pages.dev** (Pages `careasy229`, `noindex` tant
  que c'est l'adresse d'essai). 🟡 **La passe « net, 4K, plaques floutées, prix, fluidité » est faite en local et
  ENREGISTRÉE dans git, mais PAS publiée** : 26 vues détourées sur 33, voir « REPRENDRE ICI » juste dessous.
  Vague B (l'espace de Kanel) à faire. Rien n'est bloqué : on construit avec ce qu'on a.

## 🔴 REPRENDRE ICI (sauvegarde du 29-30/11, Mongazi : « mets tout en mémoire… je reprends à la lettre près »)

**Où on s'est arrêté.** Le lot de détourage `detourer_hd.py --tout --sans-agrandir` a été **tué deux fois par Claude
Code** (« system running low on memory ») pendant que la session attendait : ce n'est pas le script, c'est la
mémoire du PC (8 Go) quand la tâche tourne en fond et que la session est inactive. **26 vues sur 33 sont faites**
(contrôle présent dans `_sources/_travail/controle-hd/`). **Il reste 7 vues** :
`toyota-rav4/arriere` · `toyota-camry/face` · `toyota-camry/arriere-34` · `toyota-yaris/avant-34` ·
`toyota-yaris/profil` · `toyota-yaris/arriere-34` · `toyota-yaris/arriere`.

⚠️ **EN LIGNE AUJOURD'HUI, CE SONT ENCORE LES IMAGES DE LA VAGUE A** : détourées par isnet **à partir des photos
d'origine**, donc **plaques lisibles** sur le site en ligne (vues 3D et photos de la galerie) **et dans l'historique
git public** (commit `15431b5`). La publication ci-dessous corrige le site. L'historique, lui, garde les anciens
fichiers : le réécrire est une opération destructive, **Mongazi tranche** (le dire, ne pas le faire seul).

⚠️ **NE PAS PUBLIER AVANT L'ÉTAPE 3** : `monde.js` demande désormais les fichiers `-t` (1 200 px), qui n'existent
qu'après `construire.py`. Publier avant = des voitures qui ne s'affichent pas au téléphone.

**Les étapes, dans l'ordre exact** (depuis `clients/12-careasy-229/`, en bash) :

0. **Mémoire d'abord** : Chrome FERMÉ, et mesurer
   `powershell -c "(Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory/1KB"` (il faut ≥ 2 000 Mo).
   **Une vue par appel, au PREMIER PLAN** (jamais `run_in_background` : c'est la tâche de fond laissée seule que
   Claude Code coupe). Environ 1 min par vue.
1. Les 7 vues :
   ```bash
   set -a; . ../../secrets/huggingface.env; set +a
   export BIREFNET_ESPACE=BrianCassidy/birefnet-background-removal PYTHONIOENCODING=utf-8
   python _outils/detourer_hd.py toyota-rav4/arriere --sans-agrandir --refaire   # --refaire : coupée en plein travail
   python _outils/detourer_hd.py toyota-camry/face --sans-agrandir
   # … puis camry/arriere-34, yaris/avant-34, yaris/profil, yaris/arriere-34, yaris/arriere
   ```
   (ou `python _outils/detourer_hd.py --tout --sans-agrandir`, qui saute ce qui a déjà son contrôle, **au premier
   plan** avec un délai de 10 min.) Chaque vue imprime `<vue> : LxH (avant N px de large)` ; un `⛔` = à refaire.
2. **REGARDER** : `python _outils/detourer_hd.py --planche` → `_sources/_travail/qc/planche-hd.jpg`, puis chaque
   `_sources/_travail/controle-hd/<voiture>--<vue>.jpg` (gauche magenta, droite nuit). On cherche : un liseré de
   décor sur le bord, un morceau de sol ou de mur collé, un rétroviseur ou une antenne coupé, une vitre trouée,
   une plaque lisible. Une vue ratée se refait avec `--refaire`.
3. `python _outils/construire.py` → doit finir par `FINI : 12 véhicules` ; vérifier qu'il existe un `-t.webp` et un
   `-m.webp` à côté de chaque vue dans `site/assets/images/flotte/` et que `site/data/flotte.json` porte les prix
   (`prix_jour`, `chauffeur`) et la liste `autres` (9 véhicules).
4. `python _outils/distribuer.py` (sortie 0 obligatoire).
5. **Contrôle local** : `python -m http.server 8792 --directory site` (au premier plan, ou en fond le temps du
   contrôle), puis `python _outils/regarder.py index.html --largeur 390` et `--largeur 1440`, idem `flotte.html`,
   `vehicule.html?v=toyota-camry`, `reserver.html` : **0 erreur, 0 débordement**, et REGARDER les planches
   (`_sources/_travail/captures/`). Vérifier à l'œil : prix sur la carte de la flotte, « Avec chauffeur » sur
   l'Uni-Z et le T90, bouton « Sans chauffeur : non » grisé sur leur fiche, liste « Aussi disponibles ».
6. **Fluidité** : rouvrir Chrome (le vrai, carte graphique), `http://localhost:8792/`, coller
   `_outils/mesure-fluidite.js` par l'outil javascript, lire `window.__mesure` 14 s plus tard. Référence du 29/11
   sur ce PC (Intel HD 5500) : **36 i/s, pire image 317 ms**, il restait ~1 750 ms d'images longues dans la boucle
   3D. Une régression = ips plus bas ou `surDefilement` qui revient en tête de `parScript`.
7. **Publier** : `set -a; . ../../secrets/cloudflare.env; set +a` puis
   `wrangler pages deploy _dist --project-name careasy229 --branch main --commit-dirty=true`.
   Vérifier en ligne PAR LE CORPS (DNS de la box en retard) :
   `curl -s --resolve careasy229.pages.dev:443:172.66.44.1 -A "Mozilla/5.0" https://careasy229.pages.dev/data/flotte.json | head -c 300`
   (les prix doivent y être), un `-t.webp` en 200, et les 6 pages en 200.
8. **git** : stage sélectif `clients/12-careasy-229/` (jamais `-A` : d'autres chantiers traînent dans l'arbre),
   commit, push. Mettre à jour la ligne 12 de `CLAUDE.md` (la RÉÉCRIRE, pas l'allonger) et le journal.
9. **Ensuite** : les réponses de Kanel (prix des 8, caution, 24 h ?, photos) → `_donnees/flotte-source.json`
   (`prix_jour`, `chauffeur` = `au-choix` | `avec`, `prix_source`) → étapes 3, 4, 7. Puis **vague B** (son espace
   d'administration, Supabase `careasy`), vague C, puis Dany Code (Dylan).

**Plus tard (quand il y aura du quota)** : refaire les vues en **2x** (vrai « 4K ») sans `--sans-agrandir` :
Real-ESRGAN x4 puis BiRefNet General-HR en 2048, sur ZeroGPU. Le gratuit tient environ 4 vues par jour ; l'abonnement
Hugging Face PRO (9 $ par mois, 40 min par jour) est un **achat que Mongazi décide et fait lui-même**. Le Range Rover
est déjà en 2x.

**Le message à Kanel** (réponse à « tu as pris quel véhicule ») a été donné à Mongazi le 29/11 en lien wa.me
(`wa.me/2290167211132?text=…`, texte encodé par `urllib.parse.quote`). ⏳ Envoyé ou non : à demander à Mongazi.
Texte exact :
> Bonjour Kanel 🙂 Merci pour les prix, je les mets en ligne aujourd'hui.
> Sur le site avec photos : Velar, Mercedes Classe C, GMC Yukon, Classe V, bus 45 places, Highlander, RAV4, Yaris,
> Changan Uni-Z, Changan X5 Plus, Bestune T90, Camry.
> Les autres de ta liste sont dans « Aussi disponibles », en attendant leurs photos.
> Il me manque 3 choses :
> 1. Les prix des 8 premiers (Velar à Yaris).
> 2. Le montant de la caution. Et tes prix sont bien pour 24 h ?
> 3. Des photos des autres voitures (de face, de côté, de dos), envoyées en « Document ».

Restent à lui demander ensuite (pas dans ce message, pour le garder court) : le nom exact du « CS i5 », si la
Mercedes GLC est bien une autre voiture que la Classe C des photos, les options (livraison, aéroport, hors-ville).

**Détails à ne pas perdre** :
- **Versions** : tout `site/` est en `?v=20261129e` ; en ligne c'est encore `20261129b`. Toute nouvelle modification
  d'un JS ou du CSS = un nouveau suffixe partout (pages ET imports entre modules).
- ⚠️ La ligne `export const prix = …` de `commun.js` contient des **espaces insécables** (`/ | /g`) : un Edit qui la
  recopie avec des espaces ordinaires casse le formatage des prix. Ajouter du code APRÈS elle, sans la toucher.
- Le serveur local du contrôle : `python -m http.server 8792 --directory site` ; `regarder.py` lit
  `http://localhost:8792/<page>`.
- `toyota-rav4/arriere.webp` est modifié dans git alors que sa vue n'a pas de contrôle : elle a été coupée en plein
  travail, d'où `--refaire` pour elle.
- La conversation complète du 29-30/11, pour retrouver un mot exact :
  `~/.claude/projects/C--Users-USER-nebula-agency/669f4332-89b9-47c8-b823-3064393d8c8c.jsonl`.

## La commande (formulaire nebula-agency.online, 29/11)

- **Kanel KOTY** · marque Careasy229 · Calavi, agence à **Bidossèsi** · WhatsApp **+229 01 67 21 11 32**
  (`2290167211132`) · e-mail : dans le formulaire (hors dépôt public).
- **Offre** : Vitrine Digitale + QR Code, **150 000 F** de mise en place + **20 000 F / 6 mois**. Plusieurs pages
  (catalogue / hub). Objectif : recevoir des demandes et des réservations. Délai : le plus vite possible.
- **Style** : il fait confiance à NEBULA. Couleur : bleu clair, « attirante, qui respire le luxe ». Français, plus
  une version anglaise pour les touristes. Options cochées : boutons WhatsApp, galerie, musique, avis.
- **Pages et contenus demandés** : accueil (« Location de véhicules avec ou sans chauffeur au Bénin », bouton
  Réserver, WhatsApp) · catalogue de toute la flotte, filtres catégorie, prix, places, boîte · fiche véhicule
  (vraies photos, prix par jour, caractéristiques, disponibilité, avis) · services (avec ou sans chauffeur,
  livraison à domicile, accueil à l'aéroport) · tarifs sans frais cachés, chaque option avec son prix · conditions
  (documents, âge minimum, caution, carburant, retards) et **le contrat de location en aperçu** · à propos, FAQ ·
  contact (Bidossèsi, Google Maps, téléphone, WhatsApp, formulaire) · pages par type de client (particuliers,
  entreprises, séjours touristiques) · témoignages particuliers et entreprises · badges (assurance incluse,
  paiement sécurisé, 7j/7) · WhatsApp flottant partout.
- **Fonctions demandées** : réservation en moins de 2 minutes (identité, dates, lieu de prise en charge, pièces) ·
  **devis instantané** avec récapitulatif par WhatsApp · **téléversement du permis et de la pièce d'identité** ·
  **acompte par MTN MoMo et Moov Money** · confirmation automatique par e-mail et WhatsApp · avis vérifiés avec
  photos · **un espace où il ajoute lui-même ses véhicules** (nom, description, avec ou sans chauffeur, prix).
- **Exigences** : mobile d'abord, rapide sur réseau faible, SEO local (« location voiture Cotonou », « location
  avec chauffeur Bénin »), fiche Google Business Profile.

## La flotte (au 29/11)

Photos dans `_sources/flotte/<voiture>/` (hors GitHub), arrivées par WhatsApp donc compressées à 1280 px :
demander les **originaux envoyés en « Document »** pour la pleine définition.

| Voiture | Photos | Notes |
|---|---|---|
| Toyota Yaris (bleue, 5 portes, automatique) | 5 | plaque lisible sur 3 photos |
| Mercedes « C330 2026 » (blanche, face style AMG) | 7 | ⚠️ intérieur de la Classe C précédente (2015-2021) : l'année et le nom exact sont à confirmer avant affichage · tapis papier « GMC Lavage » sur 2 photos, à recadrer |
| Changan Uni-Z Max (noir, intérieur cuir cognac, toit panoramique, grand écran) | 7 | plaques déjà floutées par Kanel |
| Toyota Highlander Limited, 7 places (champagne, toit ouvrant, cuir) | 4 | |
| GMC Yukon XL SLE (noir, cuir noir, 3 rangs) | 6 (12 envoyées, 6 en double) | nom lu sur les badges, Kanel a écrit « GMC » · nombre de places à confirmer |
| Toyota RAV4 (gris, plaques floutées) | 5 | envoyé sous le nom « Toyota cross » : les 5 vues extérieures portent le badge **RAV4** |
| Toyota Corolla Cross | 1 (intérieur) | ⚠️ seule photo : un intérieur de Corolla Cross, avec une personne dehors et les jambes du photographe : inutilisable tel quel, extérieurs à demander |
| Toyota Hiace (minibus blanc) | 0 | 3 photos visibles sur la capture, pas encore téléchargées sur son téléphone |
| Mercedes « Viano » (van noir, portes coulissantes, sièges capitaine) | 5 (10 envoyées) | c'est la **Classe V** actuelle (le Viano est l'ancien nom) : nom à confirmer · ⚠️ un homme assis dedans sur 3 photos : accord écrit avant de le montrer, sinon recadrer · photos devant un grand hôtel |
| Bestune T90 (FAW, blanc, intérieur cuir bordeaux, grand écran vertical) | 4 | une personne derrière la voiture sur 1 photo (l'autre vue identique est propre) |
| Toyota Camry LE (blanche, housses de sièges cuir) | 7 | ⚠️ deux jeunes hommes en arrière-plan sur 2 photos et un reflet sur la photo du siège : recadrer ou flouter · face, arrière, intérieurs propres |
| Changan X5 Plus (gris anthracite, liserés rouges, cuir terracotta, 5 places) | 6 | les plus belles photos de la flotte : ciel gris uniforme, cadrage vertical propre, aucune personne |
| Range Rover Velar R-Dynamic D180 SE (noir, cuir noir surpiqué, toit panoramique) | 11 | photos devant un grand hôtel en bord de mer, ciel gris · plaque lisible · un passant au loin sur 1 photo, une jambe sur 1 photo du volant |
| Toyota Land Cruiser Prado TXL 2023 (gris) | 0 | vu sur la capture, photos pas encore reçues |
| Bus Scania Marcopolo, 45 places (vert et blanc) | 7 | climatisé, **toilettes à bord**, écrans, rideaux, plancher bois, sièges inclinables · ⚠️ la photo des toilettes montre le reflet de la personne qui photographie : à recadrer ou écarter |

Vues sur son Instagram, photos pas encore reçues : **Lexus RX330** (35 000 F/jour, SUV 5 places, automatique,
avec ou sans chauffeur, réduction à partir de 3 jours), Lexus RX350, Toyota RAV4, Toyota Land Cruiser,
Mercedes-Maybach GLS 600 (« livraison pour notre client VVIP »), Hyundai Tucson, Changan X5 Plus.
Sur ses visuels : « Confort. Sécurité. Liberté. », accueil à l'aéroport 7j/7, e-mail pro `careasy229@gmail.com`,
bio « Vente & Location de véhicules » (⚠️ il vend aussi : à confirmer si la vente entre dans le site).

## Ce qui dépend d'autre chose que du code (à dire avant de promettre)

- **Acompte Mobile Money** : l'argent doit arriver chez Kanel, donc il faut **son** compte marchand (FedaPay ou
  SasPay, vérification d'identité de son côté). En attendant : paiement sur son numéro marchand MoMo/Moov avec
  référence, confirmé par lui dans son espace.
- **WhatsApp automatique** : envoyer un message depuis son numéro sans qu'il touche son téléphone exige l'API
  WhatsApp Business (vérification Meta). Ce qui marche dès le premier jour : e-mail automatique au client et à
  Kanel, récapitulatif WhatsApp prérempli en un geste, réservation visible dans son espace.
- **Pièces d'identité** : données sensibles. Coffre privé (lecture par Kanel seul), suppression après la location,
  mention claire au client. Loi béninoise sur les données personnelles (APDP) à respecter.
- **Fiche Google Business Profile** et **nom de domaine** (30 000 F puis 20 000 F/an, jamais offert) : hors code.
- ⚠️ Le périmètre demandé (espace d'administration, acompte, documents, devis) relève de l'**Outil métier** du
  socle plus que de la Vitrine à 150 000 F. Mongazi tranche (c'est un proche).

## La phrase

« Louer chez CarEasy, c'est **une clé** qu'on vous tend : le contact, et la route s'ouvre. »
Objet concret : la clé et la route. Toutes les animations en sortent.

## Le parcours (trois mouvements : descendre, longer, remonter)

0. **Chargement « le contact »** : écran noir, une clé tourne, le compte-tours monte avec la VRAIE progression ; à
   100 %, démarreur puis ralenti du moteur, les phares s'allument et éclairent le nom.
1. **Les phares** : la voiture sort de l'ombre dans un garage de nuit au sol mouillé ; au doigt, on la fait tourner.
2. **Le garage** (défilement horizontal) : on longe la flotte, chaque voiture sur son socle de lumière ; fiche
   vivante (places, boîte, clim, carburant, prix par jour, caution) ; « Réserver celle-ci ».
3. **Le compteur** : les jours se règlent comme un odomètre qui roule, options (chauffeur, livraison aéroport ou
   hôtel, hors Cotonou) ; le prix se calcule en direct, lu dans les tarifs de Kanel.
4. **La route** : comment ça marche en 3 bornes kilométriques (je réserve, on me livre, je roule).
5. **Tous les voyants au vert** : les garanties (assurance, assistance, entretien) s'allument comme un tableau de bord.
6. **Où vous allez** : aéroport, mariage et cortège, affaires, week-end à la mer, longue durée.
7. **Ce qu'en disent les clients** : vrais avis seulement.
8. **L'arrivée** : la route mène à la réservation ; message WhatsApp prérempli (voiture, dates, options, prix).
- **Assistant vendeur** qui prend le relais (ligne droite, objections prix, caution, « je réfléchis »).
- **Son** : musique de conduite douce, son au toucher = **le tic-tac du clignotant**, bip de verrouillage à la
  réservation, portière qui claque à la confirmation.
- **Le site sait l'heure** : de jour à Cotonou, garage baigné de lumière ; la nuit, phares et lampadaires.

## Assets à générer ou télécharger (en plus des siens)

- **Flow, par Mongazi** (Nano Banana Pro puis Veo 3.1, en 9:16 ET 16:9) : garage de nuit vide au sol mouillé ;
  route de nuit aux lampadaires orangés, sans voiture ; route côtière bordée de palmiers au coucher du soleil ;
  balayage de phares dans la fumée ; pluie sur un pare-brise en flou. ⛔ Aucune voiture générée présentée comme la flotte.
- **Téléchargés par moi** : HDRI Poly Haven (CC0) pour les reflets de carrosserie ; sons Pixabay (démarreur,
  ralenti, clignotant, verrouillage, portière) ; musique Pixabay (hors dépôt public).
- **3D** : idéalement SES voitures capturées au téléphone (Scaniverse, gratuit, Gaussian splat). Sinon un modèle
  sous licence libre du même modèle, marqué « modèle de présentation », la fiche montrant sa vraie photo.

## Ce qu'il faut de Kanel

Logo · liste des voitures (modèle, année, places, boîte, clim, carburant) · prix par jour avec et sans chauffeur ·
caution · kilométrage compris · conditions (âge, permis, pièces) · zones et prix de livraison · horaires · numéro
WhatsApp · adresse et lien Maps · vrais avis · réseaux · ce qui le distingue des autres loueurs.
Photos de chaque voiture : 8 angles (avant 3/4, profil, arrière 3/4, tableau de bord, sièges avant, banquette,
coffre, jante), de jour, à l'ombre, fond dégagé, téléphone à hauteur de phare. Bonus : une vidéo d'un tour lent
autour de chaque voiture.

## Vague A construite et mise en ligne le 29/11

- **Référence** : Forge Automotive (SOTD Awwwards) + « Cybertruck au défilement », décortiquées dans
  `nebula-apercus/_socle/references/FORGE-AUTOMOTIVE-careasy229-PROMPT.md` (vidéos et planches dans
  `nebula-apercus/pinterest/careasy229/`, privé). Ton : silverdrive.nl.
- **Direction** : « la porte du garage se lève sur votre route ». Chargement de nuit (compte-tours = vrai chargement,
  bouton START qui débloque le son), puis une salle d'exposition claire au sol miroir (ses photos sont toutes de jour).
  Anybody (largeur variable, s'étire avec la vitesse du défilement) + Figtree. Bleu CarEasy `#0569a8`, glacier
  `#78d4ff`, nuit `#050b16`, brume `#f2f7fb`.
- **Pages** : `index.html` (le voyage : trio, la voiture qui tourne, Confort Sécurité Liberté, 6 chapitres de
  services, la flotte qu'on longe, les bornes, les voyants, la nuit et les phares) · `flotte.html` (plaque tournante +
  filtres catégorie, places, boîte + grille) · `vehicule.html?v=<slug>` (la voiture seule qui tourne, photos,
  équipements, devis, JSON-LD `Car`) · `reserver.html` (formulaire 2 min → message WhatsApp complet) ·
  `services.html` · `contact.html`. Tout en 3D (une seule toile `monde.js`, Three.js r180 local).
- **Fluidité** : aucune limite d'images par seconde (fréquence de l'écran), netteté jusqu'à 3x, pause du rendu quand
  un chapitre opaque couvre l'écran. ⚠️ Depuis le 29/11 (local, pas encore en ligne), le plancher n'est plus 2x mais
  `max(1, min(dpr, 1.5))` : à 2x fixe, la HD 5500 tombait à 26 i/s (voir « La passe du 29/11 », § 4).
- **Outils** : `_outils/detourer.py` (isnet, un processus par photo, nettoyage des poteaux) · `detourer_tout.py` ·
  `construire.py` (images WebP pleine définition + `-m` 720 px, `site/data/flotte.json`, logo détouré) ·
  `regarder.py <page>` (captures 390 et 1440, débordement, erreurs). Sources dans `_sources/` (hors GitHub), sons
  Pixabay dans `site/assets/sons/` (hors GitHub).
- **Images, chaîne du 29/11** (Mongazi : « le détourage n'est pas bon du tout », « floute les plaques », « en 4K ») :
  1. `python _outils/plaques.py` : Gemini trouve les plaques, et la copie floutée va dans `_sources/flotte-floutee/`.
     Puis **`python _outils/verifier_plaques.py`, et REGARDER les planches** : Gemini se trompe sur environ 1 photo
     sur 6. Les corrections à la main vont dans `_donnees/plaques-corrections.json`, puis `plaques.py --copies` ;
  2. `python _outils/detourer_hd.py --tout --sans-agrandir`, avec `BIREFNET_ESPACE=BrianCassidy/birefnet-background-removal` :
     BiRefNet sur Hugging Face, photo entière, bords décontaminés, contrôle sur magenta et nuit dans
     `_sources/_travail/controle-hd/`. **Sans `--sans-agrandir`**, la chaîne passe en 2x (Real-ESRGAN + BiRefNet-HR),
     mais seulement avec du quota ZeroGPU : quelques minutes par jour en gratuit, 40 min avec PRO à 9 $ par mois.
     Le Range Rover est en 2x, le reste en 1x pour l'instant ;
  3. `python _outils/construire.py` fabrique, pour chaque vue, la pleine définition (PC), `-t` en 1 200 px
     (téléphone et 3D) et `-m` en 720 px (vignettes).
- **Publier** : `python _outils/construire.py` (si la flotte a changé), puis **`python _outils/distribuer.py`** (jamais
  `cp -r site _dist` : il réécrit les liens en adresses propres, `flotte` au lieu de `flotte.html`, sinon chaque clic
  coûte une redirection 308 en 3G et le menu ne reconnaît pas la page), puis
  `wrangler pages deploy _dist --project-name careasy229 --branch main --commit-dirty=true`. Le projet existe depuis
  le 29/11. `_headers` porte `X-Robots-Tag: noindex` tant que c'est l'adresse d'essai. ⚠️ **Bumper `?v=`** (toutes
  les pages et tous les imports) à chaque modification d'un JS ou du CSS : `/assets/*` est en cache une heure.
- ⚠️ **Le DNS de la box ne connaît pas une adresse `pages.dev` neuve** (réponse « Non-existent domain » pendant des
  heures) : vérifier par `curl --resolve careasy229.pages.dev:443:172.66.44.1 -A "Mozilla/5.0 …"`, et dans Playwright
  `--host-resolver-rules=MAP careasy229.pages.dev 172.66.44.1`.
- **Contrôles du 29/11 en ligne** : 6 pages + 404 en 200, en-têtes servis, 0 erreur et 0 débordement en 390 et 1440.
  Corrigé au passage :
  - les **bulles d'aide** au téléphone recouvraient le titre, les filtres ou le nom de la voiture. Elles se posent
    désormais par mesure (`indice(..., { y })`, 36 % de l'écran par défaut, juste sous les filtres sur la flotte et
    le rail). Vérifié en 390 × 844 **et 375 × 667**, listes déroulantes comprises (la première sonde ne les voyait
    pas) ;
  - la **barre « Réserver » du bas cachait** les flèches de la flotte et les boutons de la carte du rail (écrans
    collants) : variable `--action` (71 px au téléphone, 0 sur PC) réservée en bas ;
  - sur un **petit téléphone, la carte de la flotte cachait toute la voiture** : carte compacte (flèches à côté du
    compteur, puces sur une ligne, nom resserré à 112 %), et la **caméra se cale par le calcul** (`cadrer()` dans
    `flotte.js`) au milieu de l'espace libre entre filtres et carte, en reculant si la voiture est trop haute. Sur PC,
    la voiture se centre à droite de la carte ;
  - filtres raccourcis (« Places », « Boîte », « 7 places + ») et côte à côte au téléphone.
- ⚠️ **Captures PC en 1440 : le navigateur de test dessine la 3D sans carte graphique en 2880 × 1800** ; une capture
  peut dépasser 30 s (« waiting for fonts »). Ce n'est pas le site : mesurer sans capture, ou peu de positions.

## La passe du 29/11 : l'idée et la science (pour refaire à l'identique)

Demandes de Mongazi, dans ses mots : « le détourage n'est pas bon du tout, il faut que ce soit net et parfait, au
pire aller télécharger pour la voiture mieux détourer », « la vitrine doit être encore plus fluide et en 4K »,
« FLOUTE LES PLAQUES AUSSI », puis les règles et les prix de Kanel.

### 1. Les plaques (`_outils/plaques.py`, `verifier_plaques.py`)
- **L'idée** : flouter UNE fois, dans une **copie** des sources (`_sources/flotte-floutee/`), et faire partir toute la
  suite (détourage, galerie) de cette copie. La même plaque est floutée pareil partout, et les originaux restent
  intacts au cas où Kanel veuille autre chose.
- **Trouver** : Gemini, une photo à la fois (à quatre en parallèle : 429), consigne « toute plaque, de face, de biais,
  petite, à moitié cachée, déjà pixelisée », réponse `{"box_2d": [ymin, xmin, ymax, xmax]}` normalisée sur 0-1000.
  Cadres gardés dans `_donnees/plaques.json` (on ne redemande jamais une photo déjà vue). Modèles en relais :
  `gemini-3-flash-preview` → `gemini-3.5-flash-lite` → `gemini-2.5-flash` (quotas gratuits séparés ; 2.5, 3.5,
  3.6, 3.7 et 3.8 épuisés le 29/11).
- **Vérifier, toujours** : Gemini rate environ **1 photo sur 6**, et `3-flash-preview` **inverse parfois x et y**.
  `verifier_plaques.py` dessine le cadre tel que rendu (rouge) ET le cadre aux axes inversés (bleu) : on voit tout
  de suite lequel tombe sur la plaque. Les corrections à la main vont dans `_donnees/plaques-corrections.json` (elles
  l'emportent sur Gemini), puis `plaques.py --copies`. Bilan : **45 plaques floutées**, vérifiées à l'œil sur les
  39 photos extérieures publiées.
- **Le flou est irréversible, pas seulement flou** : la zone (cadre + 10 % en largeur, 18 % en hauteur) est
  **réduite à 1/14** de sa taille (l'information des chiffres est détruite, aucun « défloutage » ne la retrouve),
  ré-agrandie, puis flou gaussien de rayon h/6, posée par un masque à coins arrondis adouci. La plaque reste une
  plaque blanche, elle ne fait pas de trou.

### 2. Le détourage net (`_outils/detourer_hd.py` + `birefnet_hf.py`)
- **Pourquoi isnet ne suffisait pas** : il travaille en basse définition, rend des bords en escalier, accroche le sol
  sous les bas de caisse et laisse un liseré de la couleur du décor. **BiRefNet** (segmentation dichotomique à haute
  définition, référence bilatérale) suit les contours fins : rétroviseurs, antennes, jantes.
- **Où il tourne** : pas sur ce PC (8 Go, il gèle). Sur Hugging Face par `gradio_client` (jeton
  `secrets/huggingface.env`, paramètre `token=`). Espace par défaut **`BrianCassidy/birefnet-background-removal`**
  (rembg + `birefnet-general`, processeur, **sans quota**, ~2,5 s, vraie transparence). Le meilleur,
  `ZhengPeng7/BiRefNet_demo` (General-HR en 2048), est sur ZeroGPU : quelques minutes par jour.
- **Les étapes et leur raison** :
  1. source = la photo **aux plaques floutées**, **entière** (recadrer d'après l'ancien masque isnet coupait ce qu'isnet
     avait raté, un pare-brise par exemple) ;
  2. BiRefNet rend un alpha doux ;
  3. **nettoyage** : ouverture morphologique par un noyau **horizontal** (1 × W/90) qui efface les objets fins et
     verticaux (poteaux, antennes de la rue) sans toucher la carrosserie ; on garde la plus grande composante et ses
     voisines proches de plus de 0,2 % de sa surface (les rétroviseurs) ; on **bouche l'intérieur du contour** (BiRefNet
     voit à travers les vitres teintées) ; alpha final = max(alpha doux du modèle, cœur érodé), coupé sous 0,04 : le
     bord garde la douceur du modèle, l'intérieur est plein ;
  4. si la voiture **touche le cadre** de la photo (elle y est coupée), ce côté est **fondu sur 4 %** (rampe en
     puissance 1,5) au lieu d'un trait net qui trahirait la coupe ;
  5. **décontamination des bords** par « blur fusion » (estimation rapide du premier plan, Forte & Pitié, reprise par le
     dépôt BiRefNet) : on cherche la couleur F de la voiture telle que photo = α·F + (1−α)·décor, en deux passes (flou
     de 90 px puis de 6 px). Résultat : plus aucun halo gris ou vert de la rue sur le contour quand la voiture est
     posée sur la nuit ou sur le bleu ;
  6. WebP `quality=92, alpha_quality=100, exact=True` (garde les vraies couleurs sous l'alpha faible), recadré au plus
     juste ; contrôle `magenta | nuit` dans `_sources/_travail/controle-hd/`.
- **Le « 4K »** : sans `--sans-agrandir`, la photo passe d'abord par **Real-ESRGAN x4** (`Nick088/Real-ESRGAN_Pytorch`,
  facteur passé en NOMBRE, sinon plantage) puis est **réduite de moitié** (plus net qu'un 2x direct, comparé sur la
  calandre du Range Rover), et BiRefNet tourne en General-HR 2048. Le modèle affine la vraie photo, il n'invente pas de
  voiture. En local (ONNX), 15 min par vue : inutilisable.
- **Pourquoi le PC sature** : la blur fusion travaille en flottants sur la photo entière (une photo de 4 000 × 3 000
  = 144 Mo par tableau RVB, et il en faut une demi-douzaine). D'où **un processus par vue** (la mémoire est rendue à
  chaque vue). Piste si ça recommence : recadrer sur le cadre de l'alpha (+ 100 px) AVANT `premier_plan`, ce qui
  divise le pic par 2 à 4.

### 3. Trois tailles par vue (`construire.py`)
Pleine définition pour le PC, **`-t` en 1 200 px pour le téléphone ET la 3D** (une texture de 4 000 px en RVBA coûte
64 Mo de mémoire graphique, de quoi faire tomber un téléphone d'entrée de gamme), **`-m` en 720 px** pour les vignettes
(`srcset`). `monde.js` choisit `-t` quand le plus petit côté de l'écran est sous 980 px.

### 4. La fluidité (mesurée dans le Chrome de Mongazi, Intel HD 5500)
- **La méthode** : jamais au jugé. `_outils/mesure-fluidite.js` défile la page seul et relève les **Long Animation
  Frames** (images de plus de 50 ms) avec **le script et la fonction** responsables. Le navigateur de test sans carte
  graphique ne sert à rien pour ça.
- **Le coupable n° 1 : les mises en page forcées.** Lire `getBoundingClientRect`, `clientWidth`, `scrollY` ou
  `innerHeight` juste après avoir écrit un style oblige le navigateur à recalculer toute la page, **à chaque
  événement de défilement**. Remède partout (`accueil.js`, `vehicule.js`, `page.js`, `monde.js`) : la géométrie est
  **mesurée une fois** et tenue à jour par un `ResizeObserver` ; l'événement de défilement ne fait que noter `scrollY`
  et demander **un seul calcul par image** (`requestAnimationFrame`) ; une variable CSS n'est réécrite **que si sa
  valeur change** (arrondie au demi-pour-cent pour `--etire`, et seulement près du haut de page) ; les mots du
  manifeste ne sont réécrits que s'ils changent.
- **La 3D** : textures décodées **hors du fil principal** (`ImageBitmapLoader`, `imageOrientation: "flipY"`,
  `premultiplyAlpha: "none"`, `colorSpaceConversion: "none"` ; chargeur classique sur Safari < 17 et Firefox < 98),
  envoyées à la carte graphique **avant** d'être vues (`renderer.initTexture`) ; couleurs jour et nuit précalculées ;
  un objet transparent n'est plus dessiné (`visible = o > .003`).
- **Qualité adaptative avec hystérésis** : elle **baisse vite** (−0,5 de définition sous 30 i/s), mais **ne remonte
  qu'après 3 mesures fluides d'affilée et jamais moins de 10 s après une baisse** (sinon elle oscille et chaque
  changement coûte une image). Plafond `min(3, max(2, dpr))`, plancher `max(1, min(dpr, 1.5))`. **Pas de MSAA**
  quand on dessine plus fin que l'écran (le suréchantillonnage lisse déjà) ni au téléphone.
- **Résultat du 29/11** : `surDefilement` **1 568 → 47 ms** d'images longues, pire image **1 216 → 317 ms**,
  **26 → 36 i/s**. Il reste ~1 750 ms d'images longues dans la boucle 3D elle-même sur cette carte graphique.
- Diagnostic en console : `__monde.ips`, `__monde.ratio`, `__monde.forcer(1.5)` (définition fixe),
  `__monde.forcer(null)` (retour à l'adaptatif), `__monde.pause(true)`.

### 5. Les prix et les règles de Kanel (dans le code)
- `construire.py` → `tarif(v)` : `chauffeur: "avec"` devient `prix_jour_chauffeur` + `chauffeur: "obligatoire"`
  (pas de location sans chauffeur) ; `"au-choix"` = le même prix avec ou sans.
- `commun.js` : `tarif(v)`, `chauffeurSeul(v)`, `pucePrix(v)` (« **X F / jour** » ou « Prix sur demande », plus
  « Avec chauffeur » quand c'est obligatoire). Utilisés par la flotte, la fiche (JSON-LD `Offer` compris) et la
  réservation, qui **grise « Sans chauffeur »** et coche « Avec » pour ces voitures.
- Zone : « Prix valables à Cotonou et Abomey-Calavi », la case « Je sors de Cotonou et Calavi » passe en tarif à la
  demande. Caution : **seulement sans chauffeur** (`services.html`, `reserver.html`).
- `flotte.json` porte `autres` : les véhicules cités par Kanel sans photo d'extérieur, en liste « Aussi
  disponibles » avec leur prix et un message WhatsApp « Voir des photos ». **Jamais de 3D ni d'image inventée**
  pour eux. La Corolla Cross est `visible: false` dans la flotte (sa seule photo est un intérieur avec une personne
  dehors) et figure dans `autres`.

## Vague B (à faire) : l'espace de Kanel
Supabase (schéma `careasy`) : véhicules (ajouter, modifier, retirer, photos, prix avec et sans chauffeur,
disponibilité), options et horaires, réservations, coffre privé des pièces (permis, identité), acompte MoMo/Moov
(son compte marchand). Le site lit la base, `data/flotte.json` reste le secours.

## Reçu de Kanel le 29/11 (captures WhatsApp transmises par Mongazi)

- **Les prix affichés valent pour Cotonou et Abomey-Calavi** ; pour une autre région, il fait le tarif à la demande.
- **La caution, c'est pour la location sans chauffeur** ; avec chauffeur, pas de caution.
- **Les prix** (en FCFA, compris comme PAR JOUR : ⏳ à confirmer, 24 h ou journée ?). « Avec ou sans chauffeur » = le
  même prix pour les deux ; « avec chauffeur » = pas de location sans chauffeur :

| Véhicule | Prix | Formule | Sur le site |
|---|---|---|---|
| Changan X5 Plus | 85 000 | avec ou sans | ✅ 3D |
| Changan Uni-Z | 80 000 | avec chauffeur | ✅ 3D |
| Bestune T90 | 90 000 | avec chauffeur | ✅ 3D |
| Toyota Camry | 35 000 | avec ou sans | ✅ 3D |
| Toyota Corolla Cross (« Toyota cross ») | 50 000 | avec ou sans | liste « Aussi disponibles » (pas d'extérieur) |
| Lexus 350 | 45 000 | avec ou sans | liste |
| Bus 15 places | 55 000 | avec chauffeur | liste |
| Kaiyi X3 Pro | 50 000 | avec ou sans | liste |
| Toyota Prado TXL 2023 | 65 000 | avec chauffeur | liste |
| Mercedes GLC | 90 000 | avec ou sans | liste (⚠️ n'est PAS la Classe C berline des photos) |
| Lexus RX330 | 35 000 | avec chauffeur | liste |
| Peugeot 3008 | 50 000 | avec ou sans | liste |
| Changan « CS i5 » | 50 000 | avec ou sans | liste (⏳ nom exact : CS15 ? CS55 ?) |

- **Sans prix** : Range Rover Velar, Mercedes Classe C, GMC Yukon XL, Mercedes Classe V, bus Scania 45 places, Toyota
  Highlander, Toyota RAV4, Toyota Yaris (« Prix sur demande » tant qu'il ne les donne pas).
- **Plaques** : Mongazi, 29/11 : « floute les plaques aussi » → toutes floutées (`_outils/plaques.py`, Gemini trouve
  les cadres, gardés dans `_donnees/plaques.json`, copie dans `_sources/flotte-floutee/`, jamais les originaux).

## À REMPLACER / À DEMANDER
Prix des 8 voitures sans prix et des options (livraison, aéroport, hors-ville) · montant de la caution · prix par jour = 24 h ? · photos des 9 véhicules de la liste · carburant, retards, âge, documents ·
contrat de location · adresse exacte et lien Maps · vrais avis · photos du Prado, du Hiace, extérieurs du Corolla
Cross · originaux en « Document » · nom exact de la Mercedes (« C330 2026 ») et de la Classe V (« Viano ») · places du
Yukon et de la Classe V · la vente de voitures entre-t-elle dans le site.
⏳ **Mongazi** : le message à Kanel est-il parti · réécrire ou non l'historique git public, qui garde les photos de la
vague A aux plaques lisibles (commit `15431b5`) · l'abonnement Hugging Face PRO pour le vrai 2x, s'il le veut.
