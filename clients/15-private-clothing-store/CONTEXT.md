# PCS. · PRIVATE CLOTHING STORE (client 15)

**Qui** : Eliézer Avoce, que Mongazi appelle « Tupac », un ami. Vêtements, chaussures, accessoires, Cotonou.
**WhatsApp** : 01 66 02 53 12 (`2290166025312`, ⏳ à tester une fois). **Réseaux** : « @private Clothing store » (liens à recevoir).
**Commande** : Catalogue Digital + QR Code, 50 000 F + 20 000 F tous les 6 mois. Objectif : vendre, le plus vite possible.
**Marque** : logo « PCS. » (noir, rouge, ou rouge sur noir) et sa phrase « PRIVATE CLOTHING STORE ». Rouge `#ff3131`, noir, blanc.
Son e-mail est dans la fiche de commande, jamais ici (dépôt public).

## 🔴 REPRENDRE ICI (23/12, 19 h 45)
**Demandes de Mongazi** : modéliser parfaitement les 15 nouvelles paires de Tupac, mettre leurs **vrais noms**, et **les prix en F CFA**.
- **Noms, pointures, prix** : `_outils/catalogue.json`, seule source. ⏳ Il manque le prix de la Vans Style 36 et la pointure des deux Vans Sk8-Hi. « P.43-44 » est gardé tel quel.
- **Les 15 modèles 3D existent tous** : `_outils/modeles/<id>.py`, moteur commun `_outils/chaussure.py <id> [--vite]`, sortie `site/assets/3d/<id>/`.
- **Fabrication finale (HD, 3072 px) lancée le 23/12 à 19 h 33**, environ 4 minutes pour deux paires. Finies à 19 h 38 : classic-noire et legacy. Une paire est en HD si son dossier contient `couleur-hd.webp` ; relancer les autres, deux à la fois.
- **À regarder contre la vraie photo après la HD** : classic-noire et legacy (retouchées après leur dernière photo : étiquettes, gris du talon, nervures), aj1-aurora, son-of-mars (imprimé éléphant), sk8-cap-noire, sk8-cap-rose, chuck-play, chuck-70, era-turquoise.
- **PAS COMMENCÉ : le site.** Il ne montre encore que la HUE MAN, avec « Prix sur WhatsApp ». Plan :
  1. `scene.js` : un arrêt du rail par paire (housses à gauche, pochons à droite), `chargerSoulier` à l'approche (voisines en `leger`), libérer les paires éloignées, `soulier()` généralisé (attache et longueur de lacet par modèle).
  2. `python _outils/mesurer.py` donne l'attache (haut du laçage) et l'encombrement de chaque paire pendue. ⚠️ faux pour son-of-mars (0,129 : la première position d'œillet n'est pas sous un lacet), à corriger. Les montantes (chuck, sk8, squad) descendent plus bas : les décaler en profondeur ou les réduire.
  3. `pieces.js` à produire depuis `catalogue.json` ; textes de la visite par paire ; pointure unique choisie d'office ; total du sac ; message WhatsApp avec nom, pointure et prix en F CFA.
  4. Section « Toutes les paires » (images rendues depuis nos modèles, filtres, bouton « Mettre dans le sac »).
  5. `qc.py`, `collisions.py`, `fluidite.py` sont écrits pour une seule paire : les étendre, puis tout relancer (rien n'a été relancé depuis les 15 paires).
- ⛔ Les 15 photos envoyées sont des photos de boutiques en ligne : jamais publiées.
- ⏳ Accord de Mongazi pour publier l'aperçu, et validation de la 3D par Eliézer.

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
