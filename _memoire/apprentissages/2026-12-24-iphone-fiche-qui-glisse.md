# Une fiche qui glisse par-dessus une scène 3D, sur iPhone · 2026-12-24

**Le symptôme** : sur l'iPhone de Mongazi, glisser sur la fiche faisait défiler la page cachée derrière. Tous les contrôles étaient verts dans Chrome.

**La cause (la plus probable, corrigée et validée sur son iPhone)** : la fiche vivait dans un conteneur `overflow:auto` + `pointer-events:none`, pour laisser la 3D recevoir le doigt. Chrome fait défiler ce conteneur depuis son enfant, Safari non. Et `overflow:hidden` sur `body` ne bloque pas toujours la page sur iPhone.

**La solution** : conteneur en `overflow:hidden`, et c'est nous qui suivons le doigt (`touchstart`, `touchmove` en `{ passive: false }` avec `preventDefault`, puis un élan). Un garde remet la page derrière à zéro tant que la fiche est ouverte. Code : `glisse` dans `clients/15-private-clothing-store/site/assets/js/main.js`.

**Contrôler** : Chrome en « format téléphone » ne prouve rien sur Safari. Playwright a WebKit : `python _outils/safari.py <dossier>` (sans la 3D, qui le fait planter sur ce PC). Le vrai juge reste l'iPhone.

**Aussi** :
- Un toucher et un double toucher se distinguent avec `event.timeStamp`, pas `performance.now()` : quand la page est chargée, l'heure de traitement ment.
- Un bouton écrit comme un lien souligné n'est pas vu comme un bouton : Tupac demandait des catégories déjà présentes.
- Un clignotement reste sous 3 éclats par seconde (ici moins d'un), s'arrête pendant l'usage et avec « Réduire les animations ».
- Deux navigateurs de test à la fois sur ce PC donnent parfois de faux rouges : rejouer le lot seul avant de conclure.
