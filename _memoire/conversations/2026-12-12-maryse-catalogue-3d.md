# 2026-12-12 · MARYSE : nouvelle cliente, catalogue 3D au défilement (aperçu en ligne)

## Ce qui s'est passé
- Mongazi : « j'ai une nouvelle cliente, c'est une amie, elle s'appelle Maryse, elle veut un catalogue digital » + son
  formulaire (MARYSE, bougies parfumées, savons décoratifs, parfums, Cotonou, luxe & élégant, blanc et or). Demande : 3D au
  défilement, axé produits, accès rapide, « ultra stylé », **un modèle 3D par produit** d'après ses photos.
- Dossier créé : `clients/14-maryse/` (client n° 14), ligne au tableau de `CLAUDE.md`, zone travaux (rang 13, vague 5).
- Photos demandées : **6 par produit** (face, dos, côté, trois-quarts, dessus, étiquette) **en « Document »** + dimensions,
  nom, prix, contenance, senteur. Message prêt donné en lien wa.me.
- **Argent** : Maryse a **payé 20 000 F** (noté dans l'appli du CAP : `cap.py encaisse 20000 "Maryse"`), **30 000 F à la fin**.
  Mongazi a utilisé les 20 000 F (abonnement Claude Code, 4 000 F rendus à une amie, le reste pour lui).
- Deux vidéos de référence : **FOLIA** (bières, « Client Paid 2000 $ ») et **KERNEL** (sac à dos, motionsites.ai), décortiquées
  (planches 2 i/s et 1/2 i/s, images clés agrandies). Mongazi : « pratique et rapide pour toute personne… effet wow poussé au
  maximum mais ultra rapide pour l'achat, sans chichi ».
- **12 questions posées, 12 réponses** (détail dans le CONTEXT) : les deux références mariées, démarrage immédiat avec des
  exemples, maryse.pages.dev, marbre blanc et or, couleur de la senteur, Didone, les 4 effets, onglets + glisser, fiche de
  commande complète, coffret en attente de la réponse de Maryse, jazz lounge.
- **Construit et publié en aperçu** : https://apercu.maryse.pages.dev (`b488cb62`, `noindex`). Production vide exprès.
  Héros KERNEL (bougie 3D sur socle de marbre, flamme, notes qui s'échappent), vitrine FOLIA (fond couleur de la senteur, bulles,
  360° au doigt, étiquettes animées), fiche détail, commande WhatsApp à fiche complète, la maison, contact, jazz lounge.
- **Musique** : « Jazz Lounge Restaurant Music » (alex-morgan, Pixabay 563576), téléchargé avec l'accord de Mongazi (fichier de
  4,6 Mo en 256 kb/s, plus que les 2 à 3,5 Mo annoncés), pas de Content ID ; ramené à 2,1 Mo, -12,4 LUFS, boucle sans couture.
  ⚠️ Je ne l'ai pas écouté : le choix vient de sa page (titre, étiquettes) ; **à valider à l'oreille par Mongazi**.
- **QC** : 40 contrôles verts au téléphone et au PC ; planches regardées en 390 et 1440, trois passes de corrections
  (étiquette du pot étirée, notes sur le titre, étiquettes qui dérivent pendant le passage, flèches, bouton du son, dégradé
  doré et halos remplacés par l'or uni et des épingles ivoire).

- **Contrôle de design** (`impeccable detect`, relancé par un crochet) : texte en dégradé, halos colorés, police trop vue
  (Instrument Sans), fond crème, retrait « invisible » (le détecteur ne lit pas `clamp()`) et rebond du cachet. **Tout corrigé,
  aucune exception** : or uni, ombres neutres, **Albert Sans**, **blanc de marbre `#f5f4f2`** (plus fidèle au « blanc et or »
  de Maryse et au « marbre blanc » choisi par Mongazi), paliers `@media`, décélération douce. Détection à 0, QC 40 verts.

## Fichiers touchés
- `clients/14-maryse/` : `CONTEXT.md`, `site/` (index, CSS, `catalogue.js`, `app.js`, `scene.js`, `commande.js`, `dessins.js`,
  `son.js` du socle, three r180 en local, polices Gloock + Albert Sans, marbre, favicon, image de partage), `_outils/`
  (`servir.py`, `voir.py`, `qc.py`, `distribuer.py`, `matieres.py`, `musique.py`, `image_partage.py`).
- `CLAUDE.md` (ligne 14), `_memoire/TRAVAUX.md` + `travaux.json`, `_memoire/EN-INSTANCE.md`, `_memoire/journal/2026-12-12-journal.md`,
  `_memoire/apprentissages/2026-12-12-catalogue-3d-sticky-et-etiquettes.md`, `.gitignore` (MP3 de Maryse hors dépôt).

## Ce qui attend
- 🙋 Maryse : photos (6 par produit, en Document), fiches produits, logo, réseaux, adresse, avis, réponse sur les coffrets.
- 🙋 Mongazi : écouter la musique ; montrer l'aperçu à Maryse ; le jeton Workers AI (`image_cf.py`) répond 401.
- 🤖 Ensuite : modèles 3D (le tour / TRELLIS), validation de Maryse, production `main`, affiche A4 + QR, 30 000 F.
