# PCS. · PRIVATE CLOTHING STORE (client 15)

**Qui** : Eliézer Avoce, que Mongazi appelle « Tupac », un ami. Vêtements, chaussures, accessoires, Cotonou.
**WhatsApp** : 01 66 02 53 12 (`2290166025312`, ⏳ à tester une fois). **Réseaux** : « @private Clothing store » (liens à recevoir).
**Commande** : Catalogue Digital + QR Code, 50 000 F + 20 000 F tous les 6 mois. Objectif : vendre, le plus vite possible.
**Marque** : logo « PCS. » (noir, rouge, ou rouge sur noir) et sa phrase « PRIVATE CLOTHING STORE ». Rouge `#ff3131`, noir, blanc.
Son e-mail est dans la fiche de commande, jamais ici (dépôt public).

## 🔴 REPRENDRE ICI (2026-12-23)
- 🟡 Tout marche en local, **rien n'est en ligne**. `python _outils/servir.py 8797` puis http://localhost:8797/
- 🙋 Attend Mongazi : l'accord pour publier l'aperçu (nouveau projet Cloudflare Pages `private-clothing-store`, branche `apercu`).
- 🙋 Attend Eliézer : valider la paire en 3D, prix, pointures disponibles, état et provenance de la paire, photos des autres pièces
  (en « Document »), adresse et Maps, liens des réseaux.

## Ce que c'est
« **Le vestiaire privé** » : un cordon rouge tressé traverse tout le site, les pièces y pendent et se balancent.
1. **La porte** : les lettres du logo pendent au cordon et se remplissent de rouge pendant le chargement.
2. **Le vestiaire** (entrée) : on glisse le cordon, trois rayons (housses, la paire, pochons), on commande tout de suite.
3. **La tirette** éteint la lumière : une vague monte, le mur devient noir et le logo rouge.
4. **La fiche** : la paire se dénoue du cordon, on la tourne au doigt, on choisit sa pointure.
5. **Le sac** : la paire plonge dans un sac en 3D à son logo, le compteur monte, le message WhatsApp est écrit.
6. **La visite** au défilement (maille, HUE / MAN, talons, semelle), le prisme des trois rayons, ses vraies photos sur le cordon, les étapes.
Musique au premier toucher et bruitages synthétisés. Référence : `nebula-apercus/_socle/references/HANGER-RAIL-zain_dev-PROMPT.md`.

## Où est quoi
- `site/assets/js/pieces.js` : **le catalogue, le seul endroit** où ajouter une pièce ou un prix (absent = « Prix sur WhatsApp »).
- `site/assets/js/scene.js` (la 3D), `paire.js` (la chaussure et ses matières GLSL), `main.js` (la page), `bruits.js`, `son.js`.
- `_outils/modele.py` construit la chaussure → `site/assets/3d/paire/*.bin` ; `etiquettes.py` ses languettes ; `logo.py` le logo.
- `_outils/matieres.py` (mur, housse, pochon, sac, étiquettes) → `rayons.py` → `images.py` → `affiche.py` (affiche A4 + 2 QR).
- Contrôles : `qc.py [statique secours achat ordinateur formats]` (103 verts), `collisions.py 390|1440` (0), `fluidite.py 390|1440`
  (52 à 60 i/s sur l'Intel HD 5500, l'écran plafonne à 60), `voir.py` (captures), `atelier.py` (la chaussure seule).
- ⚠️ `?v=` : une seule marque dans tout le site ; les images et modèles 3D la suivent seuls.

## Règles et choix
- ⛔ Les photos de la paire trouvées sur internet ont servi de **modèles et de cotes** (`_sources/nmd-hue-man/web/`, hors git) :
  jamais publiées, jamais projetées. Dans la galerie, seules les 7 photos d'Eliézer.
- ⛔ On n'écrit ni « neuve » ni « authentique » : rien ne le dit encore. Aucun prix, taille ou stock inventé.
- Sa phrase est posée dans la lettre la plus proche de la sienne (son image fait 15 px de haut) : s'il a le fichier d'origine, le mettre.
- Les housses et pochons sont des emballages dessinés, jamais présentés comme ses articles (« arrivent »).
- MP3 hors git (licence Pixabay). L'affiche mène à l'adresse publique : ne l'imprimer qu'une fois le site publié.
