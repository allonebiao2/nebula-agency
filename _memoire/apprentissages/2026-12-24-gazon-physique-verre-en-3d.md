# Gazon vivant, physique et verre dans une page au défilement (2026-12-24)

Né de la demande de Mongazi : « on doit entendre les bruitages, le gazon doit bouger, on doit sentir la physique, pas juste une simple animation ».
Résultat mesuré sur le PC de Cotonou (Intel HD 5500) : 60 images par seconde dans le voyage, brins, ballon et verre compris.

## Planter de vrais brins dans une photo
- Le sol se déduit de l'image : `v = horizon + F (1 - y) / Z`, `u = 0,5 + F X / (Z proportion)`, F = 1,866 pour une caméra de 30°, unité = hauteur de la caméra. Deux mesures suffisent : la ligne d'horizon et le pied de l'objet.
- Chaque brin prend sa couleur DANS la photo à son pied (la même fonction GLSL que le fond) : il est à la bonne lumière partout, et blanc sur la ligne blanche. Moyenner trois points, sinon les reflets de la photo font des brins blancs géants.
- ⚠️ Brins trop larges = feuilles de plante. La bonne demi-largeur est 0,0135 rayon de ballon, la hauteur 0,1 à 0,3 rayon. Fins et nombreux (12 000 sur une petite carte), jamais larges et peu nombreux.
- Les brins se répètent (`mod`) autour de l'écran, sinon le bord reste nu quand le décor se décale.
- Une nappe de ressorts 64 x 32, envoyée en texture, garde la mémoire du doigt, du ballon et des chocs.

## Le filet d'une photo qui bouge
Déplacer l'image entière entraîne les arbres derrière. On garde le flou local en place et on ne déplace que le détail fin (image moins son flou sur 6 points), avec un effacement près des poteaux.

## Du verre sans perdre la fluidité
- Pendant la 3D : le verre se calcule dans la même image (rendu dans une texture, copie 16 fois plus petite pour le flou, réfraction sur la tranche). Jamais `backdrop-filter` au-dessus d'une 3D qui tourne.
- Sous la 3D : une copie de 2 Ko déjà floue, posée exactement derrière chaque plaque. ⚠️ La tranche se fait avec une bordure transparente et `background-clip`, pas avec un masque : 35 images lentes avant, 8 après.
- Grandes images : `<img decoding="async">`, pas un fond CSS.

## Ce que seul un vrai essai a montré
- Toucher une zone `cursor:pointer` au téléphone peint tout l'écran en bleu : `-webkit-tap-highlight-color:transparent`.
- Un ballon à 100 unités de la caméra disparaît si la caméra s'arrête à 60.
- Un tir « juste » qui frôle la barre est vécu comme un bug : dans le cadre, ça rentre.
- Les bruits se règlent en mesurant ce qui sort (`AnalyserNode` après le compresseur) : la mer était plus forte que le filet et la musique.

Voir aussi `2026-12-24-film-au-defilement-en-vraie-video.md`.
