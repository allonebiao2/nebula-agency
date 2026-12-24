# Un film tenu par le doigt : la vraie vidéo bat la suite d'images (2026-12-24)

Jusqu'ici, un film piloté au défilement était une suite de 96 images webp. Désormais : **H.264 brut décodé par la puce vidéo
(WebCodecs)**, 192 images au lieu de 96 pour un poids proche, avec un fondu entre deux images voisines.

- **Encodage** : `libx264 -g 6 -bf 0 -refs 1 -f h264` (Annex B). Une image clé toutes les 6 : on peut reculer. On garde le poids de
  chaque image dans un petit fichier JS : aucun conteneur, aucune bibliothèque.
- **Lecture** : `VideoDecoder` + `optimizeForLatency` ; chaque image est posée dans une réserve de 13 à 14 textures, puis
  `close()` tout de suite (garder les images bloque le décodeur). **Une seule réserve pour tous les films.**
- **À l'arrêt, se poser sur une image entière** : un fondu figé se voit double.
- **Toujours un repli** en images légères : elles arrivent d'abord, et restent si le réseau ou l'appareil ne suit pas.
- **720p pour les puces modestes** (Intel HD) : 1080p y coûte 10 images par seconde ; 720p, presque rien.
- ⛔ **Cacher un objet qui porte une lumière fait recompiler toutes les matières** (three.js) : 2 secondes d'arrêt. Cacher les maillages, jamais la lumière.
- ⛔ **Pas de miroir au bord d'un film décalé** : l'eau et l'écume deviennent un kaléidoscope. On étire le bord depuis le sujet.
- ⛔ **Dire « soccer ball » à Veo**, jamais « football » : il dessine un ballon de football américain.
- ⚠️ **Mesurer la fluidité seulement quand rien d'autre ne tourne** sur le PC, et comparer à une page vide : son écran plafonne à 56 images par seconde.
- ⚠️ `navigator.connection` se trompe souvent : essayer la vidéo et abandonner si elle est lente vaut mieux que la refuser d'avance.

Le code de référence est dans le dépôt privé des aperçus : `client-usa/site/assets/js/film.js`, `client-usa/_outils/films_hd.py`.
