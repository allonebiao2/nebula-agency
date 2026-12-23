# Boutique 3D d'un produit : la procédure, du plus vite au plus beau (née le 2026-12-23, PCS., client 15)

Demandée par Mongazi : « garde en mémoire les procédures, comment tu fais, pour mieux le faire et plus vite ».
**Le gabarit vivant : `clients/15-private-clothing-store/`** (site + `_outils/`). On le copie, on ne repart jamais de zéro.
Première fois : 2 h 40, dont une demi-heure sur la mauvaise voie (l'IA, voir plus bas), puis la chaussure et la scène à refaire.
**Objectif la prochaine fois : 1 h 15.** ⚠️ On copie les outils et le moteur, **jamais le décor** : chaque client a son objet et son univers (règle « deux sites ne se ressemblent pas »).

## 1. Choisir la voie AVANT de modéliser (c'est là qu'on perd ou gagne des heures)

| Le produit | La voie | Pourquoi |
|---|---|---|
| Rond ou simple (pot, bougie, flacon) | « le tour » : un profil qu'on fait tourner + sa vraie étiquette projetée (`clients/14-maryse/_outils/produits.py`) | 20 min, parfait |
| **Complexe avec des pièces nettes** (chaussure, sac, montre, lunettes) | **construit en pièces, en Python** (`_outils/modele.py`) + matières calculées en GLSL (`paire.js`) | net à tout zoom, bords francs, aucune bavure |
| Mou et texturé (vêtement plié, fruit, peluche) | TRELLIS (IA) + photo projetée (`monde/_outils/finir_produit.py`) | l'IA donne le volume, la photo la vérité |

⛔ **Une chaussure par l'IA ne passe pas.** TRELLIS + photos projetées a donné une forme à 93-95 % de recouvrement,
et Mongazi a quand même vu tout de suite « des erreurs bizarres sur la partie noire, ça fait débrailler ». Les bords
(plastique contre maille, trous, lettres) sont fondus dans la forme : aucune texture ne les rattrape. Ne pas y repasser.

## 2. Le déroulé, dans l'ordre

1. **La référence** (10 min) : `ffmpeg -i ref.mp4 -vf "fps=1.5,scale=300:-1,tile=8x4" -frames:v 1 planche.jpg`, une planche à
   regarder. Noter : l'objet central, chaque geste, ce que l'écran répond. Puis **la phrase et l'objet du client**
   (ici « le vestiaire privé », le cordon rouge) : on garde la grammaire, on change tout le reste.
2. **Le logo d'abord**. Demander logo ET couleur exacte dès le premier message : ici ils sont arrivés à la fin, et il a
   fallu refaire mur, housse, pochon, sac, étiquettes, porte, en-tête, pied, icône, partage, affiche.
   Logo reçu en petite image : `logo.py` le redessine en droites et courbes, puis **règle chaque point jusqu'à retomber sur
   l'image d'origine** (écart 1,5 à 2,5 sur 255). Tracer un contour automatique (`find_contours`) donne des lettres
   ondulées : ne pas réessayer.
3. **Les photos du produit, dans tous les sens** (15 min) : les siennes, puis des photos du même modèle trouvées sur internet.
   ⛔ **Celles d'internet servent de modèles et de cotes, jamais de texture ni d'image publiée** (elles ont un auteur) :
   dossier `_sources/…/web/`, hors de git. ⛔ Site protégé par un anti-robot : on passe au suivant.
   Vues indispensables : profil pur des DEUX côtés, dessus, dessous, talon, pointe, intérieur, un gros plan par matière.
4. **Lire les cotes** : poser une **grille graduée** sur chaque photo (PIL, un trait tous les 20 px, agrandir 2 à 4 fois), puis
   écrire les points à la main dans `modele.py`. 1 unité = la longueur du produit. Rien à l'œil.
5. **Construire en pièces** : une fonction par pièce (semelle, chausson, col, coque percée, tube…). À copier tel quel :
   `coque()` (plaque épaisse, bords arrondis, trous réels), `tube()`, `lettres()`, `boucle_col()`, `ombrage()` (l'ombre de
   contact calculée une fois, par sommet), `compacter()` et `ecrire_bin()` (16 bits + gzip : **104 000 triangles en 390 Ko**).
6. **Les matières en GLSL, pas en images** (`paire.js`) : maille, mousse, tressage, broderie calculés par la carte graphique
   dans un tableau de textures au démarrage. **0 Ko à télécharger, net à tout zoom : c'est ça, le « 4K »**. Un seul dessin
   par chaussure. Seules les petites étiquettes imprimées sont des images (`etiquettes.py`).
7. **Regarder à l'atelier** (`atelier.py modele.glb planche.jpg az,el,zoom …`) AVANT le site : profil des deux côtés, dessus, talon,
   pointe, intérieur, gros plan de chaque raccord. **Chercher les jours blancs et ce qui dépasse.**
8. **La scène** (`scene.js`) : tout pend exactement sur le fil (z = 0), chaque pièce est un pendule, ressorts couplés entre voisins.
9. **⚡ Le contrôle des croisements** (`collisions.py 390|1440`) : il rejoue chaque mouvement et compte les points d'une pièce entrés
   dans une autre. **C'est LE contrôle qui manquait** : « les lacets rentrent dans le fil, les étiquettes dans le produit »
   ne se voit pas sur une capture au repos. Objectif 0 partout, y compris quand on lance très fort.
10. **La page et la vente** (`main.js`, `pieces.js` = le catalogue, un seul endroit) : tout voir et commander dès l'entrée, le produit entre
    dans le sac en 3D, message WhatsApp écrit d'avance.
11. **Les captures** : `voir.py 390|1440 sortie.jpg entree vet acc nuit fiche 1.2 …`, **et 1364 × 681** (le vrai Chrome de Mongazi), 1024, 844 × 390, 320.
12. **Les contrôles** : `qc.py` par lot, `fluidite.py`, puis le vrai Chrome.
13. **Les dérivées à la fin seulement** : `matieres.py` → `rayons.py` → `images.py` → `affiche.py`, `?v=` changé partout.

## 3. Les pièges qui ont coûté du temps

- **Commentaire `//` ajouté au milieu d'une longue ligne** : il avale la fin (accolade comprise). Toujours `/* */`, puis `node --check` et `python monde/_outils/code_avale.py` avant de regarder.
- **`<use href="#symbole">` dans un `<svg viewBox>` décalé** : le symbole se dessine à 0,0, donc hors cadre, invisible sans erreur.
  Pas de `viewBox` sur le svg qui appelle, la proportion va dans `aspect-ratio`.
- **Un texte peint au mur passe sous le texte de la page** sur ordinateur : le couper au mur (`uBas`) et l'écrire dans l'en-tête.
- **Une étiquette qui pend cache le logo imprimé derrière** : la décaler sur le côté dès le début.
- **Voile de lisibilité sur écran bas** : il mangeait la chaussure à 681 px de haut. Voile seulement sous le texte.
- **Deux rouges** : `#ff3131` (le sien) ne passe pas sous un texte blanc (3,66). Lignes et logo dans son rouge, boutons en `#db151b` (5,1).
- **La version suit toute seule** : `new URL(import.meta.url).search` recopie le `?v=` du fichier sur ses images et modèles.
- **Une recherche de fichiers dans tout le disque** (`find` sur Windows/Fonts et les dépôts) dépasse 2 min : passer par `git ls-files`.
- Un seul navigateur de test à la fois sur ce PC ; `add_style_tag` ne marche pas si JavaScript est coupé (bloquer `main.js` à la place).
- StockX et GOAT bloquent les robots : ne pas insister.

## 4. Pour aller deux fois plus vite

1. Copier `clients/15-private-clothing-store/{_outils,site}` et garder `scene.js`, `main.js`, `bruits.js`, `collisions.py`, `voir.py`, `qc.py`, `fluidite.py`, `servir.py`, `distribuer.py`.
2. Ne réécrire que : `modele.py` (les pièces), la table `MATIERES` de `paire.js`, `matieres.py` (logo, couleurs), `pieces.js`.
3. Demander le jour même au client : logo, couleur exacte, prix, tailles, 8 photos (les vues du point 3), en « Document ».
4. Une autre basket : `semelle()`, `chausson()`, `col()`, `lacets()` se règlent par leurs points, le reste ne bouge pas.
5. Regarder l'atelier et lancer `collisions.py` **avant** de montrer : c'est ce que l'œil de Mongazi voit en premier.
