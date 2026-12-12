# 14 · MARYSE (Maryse Djikpeto)

## 🔴 REPRENDRE ICI (état du 12/12, soir)
- **APERÇU EN LIGNE : https://apercu.maryse.pages.dev** (Cloudflare Pages `maryse`, branche `apercu`, déploiement `b488cb62`,
  `noindex`), vérifié par le contenu servi. **La production `https://maryse.pages.dev` est volontairement VIDE** tant que les
  produits sont des exemples (rien de fictif à l'adresse définitive).
- **Les 9 produits sont des FORMES D'ATTENTE** (3 bougies, 3 savons, 3 parfums) modélisées en code, marquées « Exemple · photos
  à venir » sur la page. Noms, senteurs et notes d'exemple, **aucun prix** (« Prix sur demande »).
- **Prochaine action** : quand les photos de Maryse arrivent (6 par produit, en « Document »), remplir `site/assets/js/catalogue.js`
  (seule source), faire chaque modèle 3D (voir « Plan technique »), le faire VALIDER par Maryse, puis publier en `main`.
- **Argent** : 50 000 F (formulaire « Catalogue Digital + QR Code ») · **20 000 F déjà payés le 12/12** (notés dans l'appli du CAP)
  · **30 000 F à la livraison** · puis 20 000 F / 6 mois (hébergement et modifications).

## ✅ FAIT le 12/12 dans la nuit (après le plantage du PC) · déploiement `70d535ed` sur `apercu`, vérifié par le contenu
- **Son VRAI logo** (`_sources/logo/logo-maryse-original.jpg`, « Maryse · Les douceurs d'intérieur · Bougies bien-être »),
  détouré par la CHROMA `R - B` en or uni (`python _outils/logo.py`) : barre (flamme + nom ; flamme seule au téléphone),
  pied (logo complet), favicons PNG. ⚠️ `.marque img` l'emporte sur `.marque-mot` : le masquage du téléphone s'écrit
  `.marque .marque-mot` (sinon les deux logos s'affichent et le bouton panier tombe à 28 px).
- **Son vocal** (`_outils/transcrire.py`, texte hors git) : **OUI, des coffrets de 3 bougies**, une par humeur. Les 3 bougies
  d'exemple portent désormais SES senteurs : **Vanille** (« t'enveloppe, te réchauffe le cœur »), **Fruit de la passion**,
  **Lavande** (⚠️ entendue « la vente » : **à confirmer avec elle**). Notes, contenance, durée : encore des exemples.
- **« Le coffret des humeurs »** (nom provisoire, ⚠️ à valider par Maryse) : forme `coffret` dans `scene.js` (boîte crème
  cerclée d'or, couvercle derrière, les 3 bougies du catalogue dedans par `trio`, celle du milieu s'allume), dessin
  d'attente dans `dessins.js`, fiche détail qui liste les 3 bougies, libellé « Coffret ». Le héros ne montre que les pots.
- Coffrets de parfums et bougies « en forme » : plus tard (elle le dit). QC **40 verts**, version `?v=20261212e`.

## La cliente
- **Marque** : MARYSE · santé & bien-être · Cotonou · amie de Mongazi, **cliente payante** (pas un site offert).
- **WhatsApp** : +229 01 66 36 44 44 (`2290166364444`) · e-mail dans le formulaire (gardé hors du dépôt, qui est public)
- **Présence en ligne** : Facebook / Instagram, TikTok (liens à recevoir)
- **Ce qu'elle vend** : bougies parfumées de bien-être, savons décoratifs, parfums sélectionnés et conditionnés.
- **Ses mots** : « bien-être, senteurs, art de vivre », « élégance, douceur, plaisir des senteurs, soin apporté aux
  détails », « pour se faire plaisir ou pour offrir », « une marque moderne, accessible et reconnaissable ».
- **Commande (formulaire du 12/12)** : objectif vendre · délai le plus vite possible · style luxe & élégant · **blanc et or** ·
  français · options : boutons WhatsApp, galerie photos, musique d'ambiance, affiche PDF A4, Google Maps, section avis · logo à venir.

## La demande de Mongazi (12/12) et ses deux références
- Catalogue **en 3D au défilement**, axé **directement sur les produits**, accès rapide, « effet wow poussé au maximum mais
  ultra rapide pour l'achat, sans chichi », **un modèle 3D par produit** depuis ses vraies photos.
- **FOLIA** (TikTok « Client Paid 2000 $ », bières) : 3-4 bouteilles côte à côte, on glisse, le fond change d'un coup, chaque
  produit a sa couleur et son nom répété en motif, révélé par des bulles qui s'étendent. Logo en haut, rien d'autre.
- **KERNEL** (sac à dos, fait sur motionsites.ai) : le nom en lettres géantes DERRIÈRE le produit qui flotte en 3D, panneaux de
  verre (couleurs), vue éclatée, gros plan, configurateur « Build your Kernel » (360° au doigt, options, « Add to stack »).
- Vidéos copiées dans le scratchpad de la session (données externes, jamais dans git).

## Les 12 décisions de Mongazi (12/12, questionnaire)
1. **Prix** : 50 000 F du formulaire (20 000 payés, 30 000 à la fin). 2. **Structure** : les deux mariés (ouverture KERNEL,
vitrine FOLIA, commande). 3. **Démarrage** : tout de suite, avec des produits d'exemple. 4. **Adresse** : maryse.pages.dev
(gratuit). 5. **Décor** : marbre blanc et or. 6. **Couleurs** : chaque produit a la couleur de sa senteur. 7. **Typo** : Didone
de parfumerie. 8. **Effets** : les QUATRE (la bougie s'allume, 360° au doigt, les notes qui s'échappent, la fumée qui écrit
MARYSE). 9. **Accès** : onglets fixes + glisser. 10. **Commande** : fiche COMPLÈTE (prénom, téléphone, adresse, date, cadeau +
petit mot). 11. **Coffret** : ⏳ **produits seuls pour le moment**, Mongazi a posé la question à Maryse. 12. **Musique** : jazz lounge.

## Ce qui est construit (12/12)
- **La phrase** : une maison de senteurs, c'est une **flamme** qui réveille un parfum.
- **Palette et typo** : blanc de marbre `#f5f4f2` (jamais #fff), encre `#201913`, or uni `#a98138` ; Gloock (la voix) +
  **Albert Sans** (le texte). ⛔ Ni crème (`#f7f3ec`) ni Instrument Sans ni texte en dégradé ni halo coloré : le contrôle de
  design (`impeccable detect site/index.html`) les relève comme tics de sites faits par IA ; il est à 0 depuis le 12/12.
- **Chargement** : la fumée écrit MARYSE (SVG, turbulence qui s'apaise), une mèche avance. 1,7 s la première fois, 0,5 s ensuite.
- **Héros (KERNEL)** : MARYSE en Gloock géant, **or uni** `#a98138`, la bougie en 3D sur un socle de marbre cerclé d'or ; panneau
  « Bougies, savons et parfums de bien-être » + « Voir les produits » à gauche, **senteurs** (les 3 bougies) à droite. On glisse :
  la bougie s'**allume** (flamme en shader, halo, lumière, bruitage « feu »), les panneaux s'effacent, les **notes s'échappent**
  (tête, cœur, fond : dessins au trait doré + étiquettes). Au téléphone, le grand nom s'efface et les notes montent au-dessus.
- **Vitrine (FOLIA)** : les produits de la famille en arc, celui du centre en grand, les voisins qui dépassent ; **le fond prend
  la couleur de la senteur**, le nom répété en motif, révélé par **7 bulles** (`clipPath` SVG) ; étiquettes animées sur le produit
  (point d'or, trait, pastille sombre : senteur, contenance, durée) ; fiche (nom, senteur, prix, Détails, Ajouter, points).
  Glisser hors du produit = produit suivant ; **glisser SUR le produit = le faire tourner** (360°, élan, l'étiquette revient face
  à soi) ; toucher le produit = la fiche ; flèches et clavier.
- **Fiche détail** (`<dialog>`) : visuel, notes, contenance, durée, dimensions, quantité, « Ajouter à ma commande ».
- **Commande** (`commande.js`) : panier multiple + fiche complète (prénom, téléphone 01 XX XX XX XX, adresse, date, emballage
  cadeau, petit mot), refuse une fiche incomplète, puis **un seul message WhatsApp** ; un prix absent s'écrit « prix à confirmer ».
- **La maison** (sombre, ses mots, 3 piliers dont les dessins se tracent) · **Contact** (cachet « M » qui se pose, WhatsApp) ·
  **Avis** et **Google Maps** cachés tant que vides (jamais de faux avis).
- **Son** : socle `son.js` (au caractère près), « Jazz Lounge Restaurant Music » d'alex-morgan (Pixabay 563576, **pas de Content
  ID**), boucle sans couture de 2 min 15, -12,4 LUFS, crête -1,6 dBFS, 0,66 téléphone / 0,57 PC ; bouton du son en haut à droite
  sous la barre ; bruitages synthétisés (goutte au toucher, feu, page, cristal). **Le MP3 n'est pas dans git** (licence).
- **Marbre** cuit par calcul (`_outils/matieres.py`, aucune image générée) · **image de partage** = la vraie scène 3D (`image_partage.py`).
- **Fluidité mesurée** : 54 à 60 i/s (Playwright, GPU), finesse adaptative (1 à 2), aucun flou sous la scène au téléphone.

## Publier, contrôler (depuis `clients/14-maryse/`)
- Serveur : `python _outils/servir.py 8796` (tâche de fond) · planches : `python _outils/voir.py 390|1440 <dossier>` (à REGARDER)
- **QC** : `python _outils/qc.py` → **40 verts** attendus (fichiers, son au standard, version unique, WhatsApp, glissé, fiche
  complète, débordements, cibles tactiles, console, 404). Un navigateur à la fois (PC de 8 Go).
- **Musique** (si `site/assets/son/musique.mp3` manque) : `python _outils/musique.py` (depuis `_sources/son/`).
- **Publier** : `python _outils/distribuer.py` puis
  `set -a && . ../../secrets/cloudflare.env && set +a && wrangler pages deploy _dist --project-name maryse --branch apercu --commit-dirty=true`
  (**`--branch main` seulement quand les vrais produits sont là**). Vérifier par le CORPS avec un vrai `User-Agent` (l'alias met
  quelques secondes à basculer).
- ⚠️ **Bumper `?v=`** (aujourd'hui `20261212e`) dans `index.html`, `app.js` et `commande.js` à chaque modification d'un JS ou du
  CSS : `_headers` garde `/assets/*` une heure (jamais `immutable`, les images n'ont pas de `?v=`).
- ⚠️ **À la mise en production** : repasser `og:url` et `og:image` de `apercu.maryse.pages.dev` à `maryse.pages.dev` (le QC
  l'exige dès qu'il n'y a plus d'exemple), et retirer `noindex` quand Maryse a validé.

## Plan technique des vrais produits
- **Ronds** (bougies en pot, flacons cylindriques) → « le tour » : `python monde/_outils/tourner_produit.py photo-detouree.png brut.glb`.
- **Non ronds** (savons sculptés, flacons à facettes) → TRELLIS : `python monde/_outils/en_3d.py photo.png --sortie brut.glb
  --texture 2048 --faces 100000`, puis la vraie photo projetée de face (l'IA brouille tout texte d'étiquette).
- **Finir** : `python monde/_outils/finir_produit.py brut.glb fini.glb --hauteur-cm N` (taille réelle, 0,65 Mo par produit).
- **Brancher** : `scene.js` fabrique aujourd'hui les formes (`pot`, `savon`, `flacon`) ; ajouter un chargeur GLTF (copier
  `GLTFLoader` en local) qui remplace la forme quand `catalogue.js` donne `modele`. Garder les ancres des étiquettes et le
  sommet de la mèche par produit.
- ⛔ Chaque modèle 3D est **validé par Maryse** avant la production. ⛔ Aucun produit généré par IA. ⛔ Aucun prix inventé.

## Ce qu'il faut recevoir d'elle
1. **Photos** : 6 par produit (face, dos, côté, trois-quarts un peu au-dessus, dessus, étiquette de près), **en « Document »**.
   Message prêt envoyé par Mongazi le 12/12 (lien wa.me dans la conversation du jour).
2. **Par produit** : nom, prix, contenance, senteur (notes), durée de combustion (bougies), **dimensions en cm**, variantes, stock.
3. **Logo** haute définition · liens TikTok / Instagram / Facebook · adresse ou point de retrait (Google Maps) · livraison.
4. Avis réels (captures, avec accord) · **coffrets** : oui ou non (Mongazi lui a demandé le 12/12).
5. À la fin : **affiche A4 + QR** vers https://maryse.pages.dev (avec son vrai logo), QR décodé avant livraison.

## Pièges rencontrés ici (détail : `_memoire/apprentissages/2026-12-12-catalogue-3d-sticky-et-etiquettes.md`)
- Un titre DOM DERRIÈRE la 3D et des panneaux DEVANT : trois calques collants frères (fond, toile, contenu), parce qu'un
  `position: sticky` crée toujours son propre contexte d'empilement.
- Des étiquettes posées en coordonnées d'écran dans une section qui défile dérivent : soustraire le haut de leur conteneur
  (les notes remontaient de 211 px pendant le passage à la vitrine).
- Une étiquette enroulée sur un cylindre se dessine aux proportions du cylindre (circonférence / hauteur ≈ 7,8), sinon le
  texte s'étire et fait le tour du pot.
- Le contrôle du socle `verifier_son.py` cherche `son.js` à la racine du site : ici ses 4 règles sont reprises dans `qc.py`.
- Le jeton Workers AI (`image_cf.py`) a répondu 401 le 12/12 : le marbre a été calculé à la place (meilleur ainsi).
- Le détecteur de design ne lit pas `clamp()` : la section sombre passait pour « sans retrait » ; des paliers `@media`
  donnent le même rendu et le contentent (aucune exception ajoutée).
