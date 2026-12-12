# Une bougie en pot en 3D depuis UNE photo de face (MARYSE, 2026-12-13)

Outil : `clients/14-maryse/_outils/produits.py`, rendu : `potReel()` dans `clients/14-maryse/site/assets/js/scene.js`.

## L'étiquette est un film transparent : on ne la colle pas, on la déroule
- Sur un pot de verre, l'étiquette imprimée est un **film transparent** : on voit la cire et la rose au travers. La photo
  de face, sous la ligne de cire, EST donc la peau du pot. On la **déroule** : pour chaque angle θ visible (±74°),
  x = c + r·sin θ et y = ligne − b·(1 − cos θ), où b est la demi-hauteur de l'ellipse du bord (mesurée en haut et en bas,
  interpolée). Les bords du pot sont des droites ajustées (`polyfit`) sur le masque détouré, r × 0,985.
- Au-dessus de la cire, la photo montre ce qu'il y a DERRIÈRE le film (la rose, la flamme) : l'en-tête imprimé y est
  reconstruit depuis le **logo de la cliente**, coupé automatiquement dans le plus grand blanc sous le slogan.
- **Mesurer sur plusieurs photos avant de modéliser** : chez Maryse, le logo fait 0,30 de la hauteur du pot et la cire
  arrive au slogan sur les trois bougies, donc une seule mise en page sert aux trois.

## Les flancs et le dos
- Jamais la couleur du bord de la photo : le verre y est assombri par l'angle et teinté par ce qu'on voit au travers
  (une table verte). Prendre le **fond de la fenêtre de l'étiquette** (centile 70 de la luminance, |θ| ≤ 35°), ligne par
  ligne, lissé, et le blanchir pour un verre givré. Fondu à partir de 56°.

## Le verre givré et la flamme
- Une seule enveloppe transparente cache la flamme ou passe devant elle selon l'ordre de tri. **Deux maillages** :
  paroi du fond (`BackSide`, ordre 2), flamme (5) et halo (4), paroi de devant (`FrontSide`, ordre 6), décalque (7).
  Une `alphaMap` rend la fenêtre de l'étiquette plus claire : on y voit la flamme, comme sur les photos.

## Une couleur se prend où la lumière est juste
- Le bambou vu du dessus, en lumière froide, sortait GRIS (183, 173, 175). Grain et cercle pris sur cette photo, couleur
  transférée (moyenne et écart-type par canal) depuis une vue de trois quarts où il est blond (213, 193, 155).

## Piège
- `Math.sqrt(1 - x)` où x vaut 1 + 1e-17 par arrondi rend **NaN**, et Three.js le dit seulement par
  « computeBoundingSphere(): Computed radius is NaN ». Borner l'entrée (`Math.min(1, Math.max(0, t))`) de toute racine
  calculée sur une coordonnée de sommet.
