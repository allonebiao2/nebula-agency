# 14 · MARYSE (Maryse Djikpeto)

## 🔴 REPRENDRE ICI (état du 12/12)
- **Commande reçue le 2026-12-12** par le formulaire nebula-agency.online. Cliente amie de Mongazi.
- **Rien n'est construit.** On attend ses photos (au moins 4 par produit, 6 conseillées), son logo et les fiches produits.
- ⏳ **Prix à trancher par Mongazi** : le formulaire dit « Catalogue Digital 50 000 F + 20 000 F / 6 mois », mais la
  demande de Mongazi (3D au défilement + **un modèle 3D par produit**) est du niveau boutique 3D (250 000 à 300 000 F
  dans sa grille). Payant ou offert comme pour les proches (Kanel, Dylan, Max) ?

## La cliente
- **Marque** : MARYSE · santé & bien-être · Cotonou
- **WhatsApp** : +229 01 66 36 44 44 (`2290166364444`) · e-mail dans le formulaire (gardé hors du dépôt, qui est public)
- **Présence en ligne** : Facebook / Instagram, TikTok
- **Ce qu'elle vend** : bougies parfumées de bien-être, savons décoratifs, parfums sélectionnés et conditionnés.
- **Ses mots** : « bien-être, senteurs, art de vivre », « élégance, douceur, plaisir des senteurs, soin apporté aux
  détails », « pour se faire plaisir ou pour offrir », « une marque moderne, accessible et reconnaissable ».

## La commande (formulaire)
- Service : **Catalogue Digital + QR Code** · objectif : vendre ses produits · délai : le plus vite possible
- Style : **luxe & élégant**, couleurs **blanc et or**, français
- Options : boutons WhatsApp, galerie photos, musique d'ambiance, affiche PDF A4, Google Maps, section avis
- Logo : elle l'envoie sur WhatsApp

## La demande de Mongazi (12/12)
- Catalogue **en 3D au défilement**, axé **directement sur les produits** : qu'on y accède vite, de la plus belle façon.
- **Un modèle 3D pour chaque produit**, fait à partir de ses vraies photos.
- « Ultra stylé », adapté à son style et à ses recommandations.

## Plan technique (à confirmer quand les photos arrivent)
- **Produits ronds** (bougies en pot, flacons cylindriques) → « le tour » :
  `python monde/_outils/tourner_produit.py photo-detouree.png brut.glb` (forme exacte, étiquette déroulée nette).
- **Produits non ronds** (savons sculptés, flacons à facettes) → TRELLIS :
  `python monde/_outils/en_3d.py photo.png --sortie brut.glb --texture 2048 --faces 100000`, puis la vraie photo
  projetée de face (l'IA brouille tout texte d'étiquette).
- **Finir** : `python monde/_outils/finir_produit.py brut.glb fini.glb --hauteur-cm N` (taille réelle, or métallisé,
  0,65 Mo par produit). D'où le besoin des **dimensions** de chaque produit.
- Verre des parfums : `MeshPhysicalMaterial` en transmission.
- ⛔ Chaque modèle 3D est **validé par Maryse** avant la mise en ligne. ⛔ Aucun produit généré par IA.
- Coché d'office : infos du produit à leur place et animées, pleine définition, musique au 1er contact (-12 LUFS,
  `_socle/son.js`), bruitages, commande multiple → un seul message WhatsApp, affiche A4 + QR décodé.
- Méthode : `_knowledge/3d-immersif/MAITRISE.md` et `BOUTIQUE-3D-METHODE.md` · référence neuve décortiquée avant de
  construire (Pinterest d'abord).

## Ce qu'il faut recevoir d'elle
1. **Photos** : 6 par produit (face, dos, côté, trois-quarts vu d'un peu au-dessus, dessus à la verticale, gros plan
   de l'étiquette), **envoyées en « Document » sur WhatsApp** (en photo, WhatsApp les compresse).
2. **Par produit** : nom, prix, contenance (g ou ml), senteur (notes), durée de combustion pour les bougies,
   **dimensions en cm** (hauteur, diamètre ou largeur), variantes, en stock ou sur commande.
3. Logo en haute définition (PNG fond transparent, ou le fichier d'origine).
4. Adresse ou point de retrait (Google Maps), livraison (zones, frais), liens TikTok / Instagram / Facebook.
5. Avis réels de clientes (captures, avec leur accord), coffrets cadeaux s'il y en a.

## Direction artistique (proposition, à valider après la référence)
- **La phrase** : une maison de senteurs, c'est une **flamme** qui réveille un parfum : la cire fond, la goutte tombe,
  l'air change.
- Fonds : papier ivoire et encre chaude (jamais `#fff` ni `#000`), or vieilli, rythme alterné clair / sombre.
