# 2026-12-13 · Verre givré, étiquette qui s'écrit en 3D, shaders précompilés (catalogue MARYSE)

Trois techniques nées sur `clients/14-maryse/site/assets/js/scene.js` et `perso.js`, réutilisables sur toute boutique 3D.

## 1. Un objet derrière un verre dépoli, sans `transmission`
La toile est transparente (`alpha: true`, fond HTML derrière) : la `transmission` de three.js est exclue (elle ne voit pas
le HTML, et coûte une passe de rendu de plus). Pour qu'une rose derrière un verre givré ne soit qu'une **lueur floue** :
- dans le shader de la paroi de DEVANT (`onBeforeCompile`, juste avant `#include <opaque_fragment>`), suivre le regard :
  `dirO = normalize(vObjP - uCamO)` (caméra ramenée dans l'espace de l'objet à chaque image par `onBeforeRender` +
  `worldToLocal`), distance du rayon au centre de la rose, `k = exp(-d² / (1,3 r²))` (ellipsoïde : `q.y *= 1.45`) ;
- puis `outgoingLight = mix(outgoingLight, couleurRose * luminance, 0,62 k)` et l'opacité monte vers 0,94 : la forme nette
  disparaît, il reste la couleur diffuse. Parce qu'on part de la lumière du verre, la lueur **rougeoie quand la bougie
  brûle**, sans rien de plus ;
- la lueur ne joue que là où le verre est dépoli (`alphaMap` relu dans le shader) : sous une fenêtre claire, rien ne change.
- Coût : quelques opérations par pixel de la paroi, aucune passe de plus.

⚠️ **Un film transparent COLLÉ sur du verre dépoli le rend transparent** (la colle comble le grain). Sur les pots de Maryse,
la rose se voit NETTE sous le film du logo et floue partout ailleurs. Avant de « corriger » un rendu, le comparer aux photos
du produit, pas à l'idée qu'on se fait du matériau.

## 2. Une étiquette qui s'écrit en direct sur l'objet 3D
- Un seul canvas (1 536 × 384, aux proportions de la bande déroulée) sert à la fois d'aperçu 2D et de `CanvasTexture` de la
  bande 3D ; à chaque frappe, `texture.needsUpdate = true` (fonction `majEtiquette()` exposée par la scène).
- Le fond est une **étiquette vierge** tirée de la vraie photo (la cire vue par le film, sans le texte), pas un aplat : la
  bougie personnalisée a le grain et le modelé des vraies.
- Les polices du canvas ne sont pas prêtes au premier dessin : redessiner sur `document.fonts.load(...)`.

## 3. Le premier passage sur un objet figeait la page 3,5 s
three.js compile les shaders d'un objet **à son premier affichage**. Le coffret voisin de la bougie personnalisée apparaissait
sur le côté et compilait 7 programmes d'un coup (une image de 2 817 ms sur Direct3D). Diagnostic : comparer
`renderer.info.programs.map(p => p.cacheKey)` avant et après le passage. Remède, en tâche de fond après le premier écran :

```js
(window.requestIdleCallback || ((f) => setTimeout(f, 300)))(() => { renderer.compileAsync(scene, camera).catch(() => {}); }, { timeout: 1500 });
```

`compile` parcourt TOUS les objets (`scene.traverse`, cachés compris) depuis r151 ; `compileAsync` profite de
`KHR_parallel_shader_compile` et ne bloque pas. Résultat : 133 ms au lieu de 3,5 s.

## 4. Une dominante de couleur qui varie de haut en bas
Une correction de couleur unique laissait le haut de l'étiquette lilas (reflet du ciel). Ramener **chaque ligne** du fond
au blanc visé, à sa propre luminosité : `corr = blanc/mean(blanc) · lum(ligne) / fond(ligne)`, appliquée au texte aussi.
Le modelé reste, la teinte du lieu part.

## Au passage
- Un temps « 3D prête » de 12 s au contrôle venait du **navigateur de test démarré à froid** (compilation Direct3D sans
  cache) : 2,3 s aux essais suivants. Mesurer trois fois avant de chercher un coupable.
- `md5` d'un fichier copié du socle : retirer les `\r` avant de comparer (git sous Windows réécrit les fins de ligne).
