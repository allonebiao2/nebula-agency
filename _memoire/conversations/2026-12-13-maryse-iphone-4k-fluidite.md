# 2026-12-13 · MARYSE : le gris de l'iPhone, la « 4K » et les 60 i/s

## La demande
Capture de l'iPhone de Mongazi à 11 h 13 sur https://apercu.maryse.pages.dev : un chargement gris uniforme, des fibres
sombres et claires, la petite goutte d'or de la mèche. Ses mots : « Le chargement est bizarre on voit rien. Les images
doivent être en 4k et le catalogue doit être ultra fluide et tourner à plus de 60 images par seconde. »

## Ce qui a été trouvé
1. **Le gris** : les matières (papier, lin, cire) étaient des textures grises NEUTRES faites pour être fondues par
   `background-blend-mode: hard-light`. Sur son iPhone, le mélange n'était pas appliqué : on voyait la texture brute, grise,
   au chargement et sans doute dans tout le catalogue. Chrome sur PC et le WebKit de Playwright, eux, l'appliquaient.
2. **Le mot « MARYSE » en fumée** (filtre SVG) du chargement, fragile sur Safari.
3. **Un gel de 4,4 s au premier affichage de la 3D**, trouvé en mesurant les tâches longues : la précompilation était
   lancée en tâche de fond APRÈS la première image, qui compilait tout d'un coup, le dessin 2D déjà caché.
4. **La 3D plafonnée à 2 pixels par point** (1,5 sur un appareil « modeste ») et un MSAA qui coûtait 35 % des images
   sur la carte Intel du PC (vitrine à 35-38 i/s au format PC).
5. **Les photos des fiches à 364×487** : ses photos WhatsApp font 810×1080 et la bougie n'en occupe qu'un tiers ; un
   iPhone en demande 1 260 de haut (420 points × 3).

## Ce qui a été fait
- **Matières cuites** (`_outils/matieres.py`) : `fondu()` calcule le `hard-light` en Python sur la couleur fixe
  (`papier-fond` #f5f4f2, `papier-carte` #fafaf8, `lin-sombre` #1d1712), `cire-voile` est un voile RGBA (couleur
  variable des produits). Les anciennes `papier.webp`, `lin.webp`, `cire.webp` sont retirées. **Plus aucun
  `background-blend-mode`**, et le QC le vérifie.
- **Chargement** : son logo (flamme + Maryse) monte en dorure (classe `.dorure` partagée avec le cachet de « Commander »),
  un reflet le traverse, la mèche reste.
- **3D** : définition native jusqu'à 3x, plafond = pixels d'un écran 4K, écrans à gros pixels suréchantillonnés jusqu'à
  2, MSAA coupé. Finesse adaptative visant 60 i/s (descente d'un coup, remontée par paliers de 4 s, attente doublée si une
  finesse rechute, baisse annulée si elle n'accélère rien). `compileAsync` ATTENDU + `initTexture` avant d'afficher.
  Premier plan de lumière allégé (8 → 6 points). Profondeur : toutes les lectures avant les écritures.
- **Photos HD** (`_outils/photos_hd.py`, nouveau) : la zone du produit agrandie ×2 (Lanczos) puis ×4 par Real-ESRGAN
  « general x4v3 », sur le PC (ONNX officiel de Qualcomm, licence BSD-3, onnxruntime, tuiles de 128 px recouvertes de 16),
  ramenée à ×4, même détourage que `produits.py`, 1 400 px au plus. `medias.js` porte `hd: [{src, x}]` (et
  `produits.py` le garde), la fiche sert la version HD par `srcset` aux écrans denses seulement.
- Version `?v=20261213d`, `e`, puis `f` (un `scene.js` avait changé sans bump entre deux publications : rattrapé).

## Les essais qui ont échoué, et pourquoi
- **Hugging Face ZeroGPU** : « You have exceeded your ZeroGPU runs limit ». D'où le modèle local, sans quota.
- **IA directe ×4** : « DOUCE VANILLE » net et juste, mais « BOUGIES BIEN-ÊTRE » réécrit en « BOUHIES » (puis
  « DOUNIIX » vu à 200 %), lettres nettes et FAUSSES.
- **Carte d'écart à la photo** comme masque de protection : elle s'allume sur TOUT le texte, juste ou faux.
- **Rétro-projection** (forcer l'image réduite à redonner la photo) : doubles contours, « BOUHIES » toujours là.
- **×2 Lanczos puis IA** : traits affinés sans lettres inventées lisibles. Retenu. La photo d'origine ne contient de
  toute façon pas assez de pixels pour lire cette ligne.

## Mesures
- WebKit (moteur de Safari), avant / après : chargement et sections lisibles, aucune erreur.
- 390 px : 54 à 58 i/s, finesse 2 (le téléphone de test). 1440 px sur ce PC (Intel HD 5500) : 55 à 60 i/s, 46 à 50 sur
  les transitions (contre 35 à 38 avant).
- Tâches longues au premier chargement : la tâche de 4,4 s a disparu.

## Ce qu'il faut dire à Mongazi (honnête)
- Sur iPhone, Safari plafonne à **60 i/s** : plus est impossible sur ce téléphone. Plus de 60 seulement sur les écrans
  à 120 Hz (Android, PC). En mode économie d'énergie, l'iPhone bride à 30 i/s.
- La vraie 4K des photos viendra de **ses originaux envoyés « en Document »** (pas en photo WhatsApp).
- Mesurer sur son téléphone : https://apercu.maryse.pages.dev/?mesure

## Fichiers
`clients/14-maryse/_outils/{matieres,photos_hd,produits,qc}.py`, `site/assets/css/app.css`,
`site/assets/js/{app,scene,catalogue,commande,medias}.js`, `site/index.html`, matières `site/assets/images/
{papier-fond,papier-carte,lin-sombre,cire-voile}.webp`, photos `site/assets/images/produits/*/*-hd.webp`,
`_memoire/lecons.md` (3 leçons), CONTEXT, journal.
