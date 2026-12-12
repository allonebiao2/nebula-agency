# 2026-12-13 · MARYSE : ses vraies bougies et son coffret en 3D

Suite du chantier du 12/12 (catalogue 3D au défilement, client 14), repris après le plantage du PC. Mongazi a transmis
les photos et les textes de Maryse ; tout ce qui suit est dans `clients/14-maryse/CONTEXT.md` (« FAIT le 13/12 »).

## Ce qu'elle a envoyé (ses mots)
- **Douce Vanille** : vanille, verre givré avec couvercle en bois, 12 000 F, « Laisse la douceur t'envelopper et réchauffer
  ton cœur. »
- **Nuit Divine** : lavande, verre transparent, 7 000 F, « Que la nuit t'enveloppe de douceur et t'offre un sommeil
  paisible. » (son texte disait « PRODUIT : DOUCE VANILLE » par erreur ; l'étiquette dit NUIT DIVINE).
- **Évasion Passion** : fruits de passion, verre givré avec couvercle en bois, 12 000 F, « Évade-toi, respire et savoure
  l'instant présent. » (« J'espère que ça viendra en groupe »).
- **Coffret** : les trois en verre givré avec couvercle de bambou, boîte blanche aimantée, papier de soie rouge, une carte,
  **30 600 F**, sans nom.
- D'anciennes commandes (Sensualicia 3 000 F, boîte rose 7 000 F) et une bougie violette sans information : **rien publié**.

## Ce qui a été fait
- `catalogue.js` : les 4 produits réels, mot pour mot ; savons et parfums restent « Exemple ». Aucune contenance, durée
  ni dimension inventée. Le coffret s'appelle « Coffret 3 bougies » en attendant le nom qu'elle choisira.
- `_outils/produits.py` (nouveau) : galerie détourée, **cire déroulée** de chaque pot, en-tête d'étiquette tiré de son
  logo, bambou du couvercle, `medias.js`. Les sources restent dans `_sources/` (hors git).
- `scene.js` : pot réel (verre givré en deux faces ou gobelet clair, rose de cire, une ou deux mèches, couvercle de
  bambou qui se soulève quand la bougie s'allume), coffret réel (boîte blanche, papier rouge, carte).
- Fiche détail : sa phrase et une galerie à vignettes ; panier et message WhatsApp avec la photo.
- QC **42 verts** (2 contrôles nouveaux : médias de chaque vrai produit, fichiers présents). Aperçu redéployé
  (`56cd9f5d`, `?v=20261212f`), vérifié par le contenu servi.

## Corrigé en route
- Le couvercle sortait **blanc** : la vue du dessus était prise en lumière froide (183, 173, 175). Couleur reprise sur
  la vue de trois quarts (213, 193, 155), grain gardé. Il montait trop haut (sortait du cadre) : 0,3 au lieu de 0,5.
- Un pétale produisait des **NaN** (racine d'un -1e-17 né de l'arrondi) : `t` borné.

## Ce qui attend
- **Maryse** : valider les bougies 3D, nommer le coffret, dire si Nuit Divine existe en verre givré, les contenances,
  les photos des savons et des parfums (en « Document »).
- Puis production `main`, affiche A4 + QR, **30 000 F** à la livraison.
