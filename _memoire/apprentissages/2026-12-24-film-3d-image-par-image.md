# Un film 3D en 4K sur un vieux PC : le calculer image par image (2026-12-24)

Teaser PCS. : 19 s, 2160 × 3840, 60 images par seconde, three.js, sur un PC de 8 Go avec une Intel HD 5500.
Code : `clients/15-private-clothing-store/_teaser/`.

## Le principe
Le film n'est pas enregistré à l'écran : chaque image est **une fonction du temps** (`image(t)`), calculée tranquillement puis envoyée à ffmpeg.
La vitesse du PC ne compte plus, seule la durée du calcul change (environ 1,5 s par image en 4K). Rien ne saute jamais.

## Ce qui a marché
1. **Compter en temps de musique**, pas en secondes : chaque coupe tombe juste, et déplacer un plan ne casse pas le son.
2. **Le flou de mouvement** = plusieurs sous-images dans la même image (4, doublées dans les moments rapides). C'est lui qui fait « film » plutôt que « jeu ».
3. **Démonter la chaussure** : le modèle est déjà en pièces (tige, semelle, languette, lacets). Les écarter le long d'un axe donne l'éclatement,
   les ramener une par une donne la fabrication. Éclairer les faces intérieures, sinon elles sortent noires.
4. **Une seule matière, trois états** : invisible, argile, couleur, séparés par une ligne qui balaie la paire. C'est ce balayage qui fait « modélisation ».
5. **Regarder une planche dense** (8 images par seconde, tout le film sur une image) : les plans morts se voient d'un coup d'œil.
   Ici, l'éclatement figé pendant 1,4 s ne se voyait sur aucune image seule.
6. **Le halo garde une taille fixe** (270 × 480) quelle que soit la définition, sinon il rétrécit quand on passe en 4K.

## Les pièges
- ⛔ Charger tout le film d'un coup : le navigateur est mort au plan du téléphone. **Un navigateur neuf par plan**, qui ne charge que ce que le plan montre.
- ⛔ Lancer autre chose de lourd pendant le rendu : le son est passé de 40 s à plus de 110 s.
- Un morceau s'écrit sous un nom provisoire et n'est renommé qu'une fois fini : un arrêt ne laisse jamais un morceau abîmé qui passerait pour bon.
- Après avoir changé un plan, vider ses morceaux : la reprise garde ce qui existe.
