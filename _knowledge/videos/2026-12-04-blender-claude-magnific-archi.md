# Magnific + Blender + Claude : le « starter pack 3D IA » du rendu architectural
Source : TikTok (snaptik 7701818356927565088), envoyée par Mongazi le 04/12, dossier `Videos/video booster de capacité`. 50 s, FR. Regardée image par image.

## Ce qui est dit
- Trois outils : **Magnific** (agrandissement et détail), **Blender**, **Claude**, reliés entre eux (« multiconnexions » : Magnific dans Blender, Magnific dans Claude, Claude dans Blender par MCP).
- « Dans Blender, il faut guider Claude pour qu'il travaille avec justesse, et éviter qu'il modifie des éléments 3D figés. »
- Méthodes pour le **rendu réaliste avec Nano Banana**, et pour **garder la cohérence entre les différentes vues** (multivues).
- « Avec l'IA rien n'est magique, ce qui compte ce sont les process. »

## Ce qui est montré
- 20-21 s : un immeuble parisien photoréaliste, puis un intérieur en **rendu brut de Blender** (volumes blancs, sol vert, murs bois, chaises Barcelona).
- 40-43 s : le MÊME intérieur, même caméra, devenu **photoréaliste** (vue sur New York), puis une 2e et une 3e vue cohérentes. C'est le cœur de la méthode : **la géométrie et la caméra viennent de Blender, la matière et la lumière viennent de Nano Banana**.

## Ce qu'on en fait chez NEBULA
1. **Boutique 3D photoréaliste sans moteur lourd** : poser le lieu (murs, comptoir, étagères, caméras) en 3D brute (Blender par MCP, ou notre Three.js), rendre 4 à 8 vues fixes, les passer dans Nano Banana Pro avec UNE même description du lieu et la vue précédente en référence, agrandir (Magnific ou un agrandisseur gratuit), puis relier les vues par des plans vidéo (Veo) joués au défilement.
2. **Verrouiller** ce qui est fini : dire à Claude quels objets ne doivent plus bouger (collection figée), travailler par étapes.
3. ⛔ Les **produits** restent les vraies photos du client, posées après (jamais générés). Le décor peut être généré, pas le catalogue.
4. ⚠️ Ce PC : Blender est lent (8 Go). Préférer peu de vues fixes, rendues en basse définition (le rendu brut suffit comme guide), et laisser Nano Banana faire la finesse.
