# Une page 3D qui ne reste jamais figée (réseau faible, vieux iPhone)

Appris le 25/12/2026 sur l'expérience 3D du client américain, après une capture de Mongazi : « C'est figé là, ça ne bouge plus. »
Son iPhone avait une barre de Wi-Fi, la page montrait le titre, et rien d'autre ne venait. Le code de référence est dans le dépôt privé des
aperçus : `client-usa/experience/` (`assets/js/portier.js`, `_outils/distribuer.py`, `_outils/ranger.py`).

## La règle
**Une page n'est jamais muette.** À chaque seconde, le visiteur voit que ça avance, ou il sait quoi faire. Un écran d'attente immobile se lit
« c'est cassé », même quand tout va bien derrière.

## La méthode, dans l'ordre
1. **Le programme passe avant tout le reste.** Avant, treize gros fichiers partaient en même temps que lui et le retardaient : sans lui, rien ne
   bouge. Maintenant : le programme, puis ce qu'on voit en premier, puis la suite, dans l'ordre où on le verra.
2. **Un seul fichier de programme** (esbuild, déjà présent dans `_studio-video/node_modules`). Plus de carte d'import : Safari avant 16.4 ne la
   connaît pas et s'arrête net. Plus d'allers-retours en cascade.
3. **Le style, le portier et l'image d'attente sont DANS la page.** L'image est en fin de `body`, pour que les mots s'affichent d'abord.
4. **Le portier compte.** La page porte la liste des fichiers avec leur taille et leur empreinte. Il montre un pourcentage vrai, vérifie la taille reçue
   et redemande ce qui est coupé, remplacé par une page d'erreur, ou coincé.
5. **Coincé = rien n'arrive pour ce fichier ET rien pour les autres.** Sinon on relance des téléchargements qui avancent, et on aggrave tout.
6. **Il parle.** « Réseau faible : on continue », puis « Passez du Wi-Fi à la 4G » avec un bouton **Réessayer**, et une ligne de diagnostic en petit
   (version d'iOS, pourcentage, étape, fautes). Une capture d'écran suffit alors pour comprendre.
7. **L'adresse porte l'empreinte du contenu** (`fichier?ab12cd34`). Le cache d'un an devient sans danger, et on n'a plus de `?v=` à penser.
8. **Le débit se mesure sur la première moitié du programme.** Sous 1 300 kbit/s : petites sœurs des images et des sons (`-p`), trois fichiers à la fois.
9. **Une image arrivée trop tard ne prend jamais la place d'une autre.** Garder « ce qu'on attend en ce moment » et le vérifier à l'arrivée.
10. **Découper les sons par moment**, pas par famille : ce qu'on entend au début dans un fichier, le reste dans un autre. Le rugissement arrivait 32 s
    après l'entrée ; il arrive à 12 s.

## Alléger ce qui est lourd
- **Volumes 3D** : sommets rangés dans l'ordre où les triangles les demandent, écarts au lieu de valeurs, octets faibles et forts séparés, puis gzip. 40 %
  de moins, sans perdre un seul point (vérifié point par point).
- `createImageBitmap` + `flipY = false` + `close()` : l'image se décode à côté, pas en montant dans la carte. ⚠️ Une fois fermée, elle ne peut plus
  remonter : jamais réutiliser une texture après `dispose()`.
- `PMREMGenerator.fromScene` recompile tout : `CubeCamera` + `fromCubemap` avec une cible gardée.
- Le **nombre de lumières visibles** qui change fait tout recompiler. Ce qui est **derrière la caméra** n'est jamais préparé.
- Préparer sans figer : un lot visible à la fois, dans une cible de 16 × 16. Une image montée à la fois, 50 ms d'écart.
- `new AudioContext` coûte 200 à 350 ms : le créer avant le toucher, pas pendant.
- Le bouton s'affiche dès que **la première pièce** est prête ; le reste se prépare pendant qu'on la regarde.

## Ce qui trompe
| On croit | En vrai |
|---|---|
| `<link rel=preload as=image>` sert aussi à un `fetch` | non, il est téléchargé deux fois ; et Safari télécharge **deux fois** tout `preload as=fetch` |
| Le vieux Safari de test n'affiche pas les images : défaut de la page | le WebKit 16.4 pour Windows ne sait pas lire le WebP. Vérifier avec une simple balise `<img>` avant de conclure |
| Le PC est lent, donc la page est lente | **une autre session faisait tourner Blender.** Regarder qui occupe le processeur avant de croire une mesure |
| Un contrôle passe seul et rate à plusieurs | le temps accéléré rend trois secondes de lenteur énormes : le relancer seul avant de toucher au code |

## Essayer de vieux iPhone sans iPhone
Les anciennes versions de Playwright apportent d'anciens Safari : `1.22` = 15.4, `1.32.1` = 16.4, `1.40` = 17.4. À installer dans un dossier à part
(`pip install --target`, puis son propre `node.exe` et `PLAYWRIGHT_BROWSERS_PATH`). La version d'avant ne démarrait pas du tout sur Safari 15.4 ; la
nouvelle ouvre partout.

## Provoquer les pannes
Treize pannes jouées à chaque publication : rien n'arrive, un fichier coincé, coupé, remplacé par une page d'erreur, une connexion perdue, le programme
qui casse, un téléphone sans 3D, une page plus vieille que le site. Playwright intercepte les demandes, et un accélérateur de temps évite d'attendre vingt secondes.
Et une fois à la fin : **vivre le voyage entier à 600 kbit/s, en vrai temps**. C'est là qu'on a vu le lion muet et la photo du mauvais but.

## L'éclair noir quand la netteté se règle toute seule
Changer la taille d'une toile WebGL (`setPixelRatio`, `setSize`) **l'efface**. Notre réglage automatique jugeait la fluidité juste APRÈS le dessin, puis changeait
la taille : l'image partait à l'écran vide, donc noire, une fois à chaque cran (16 fois sur 16, mesuré). On ne le voit presque pas sur une capture, on le sent à l'usage.
- **La règle : on note la taille voulue, on l'applique au DÉBUT de l'image suivante, puis on dessine.** Jamais `setPixelRatio` ou `setSize` après `render()`.
- **Le contrôle** : pendant 90 images, changer la taille toutes les 12 et lire la toile à la fin de chaque image ; aucune ne doit être vide.
- **Filmer les images vraiment présentées** (`Page.startScreencast`) trouve ces éclairs mieux que des photos. ⚠️ Trier les images par leur heure : Chrome en envoie
  quelques-unes à l'envers, et on croit voir de faux éclairs.

## Petits pièges d'écran
- Une couche fixe d'iPhone peut tracer **un fil noir d'un pixel** sur ce qui est derrière : `clip-path: inset(-9px -9px 1px)` sur la couche (et vérifier que
  l'anneau de sélection au clavier n'est pas coupé).
- Un mot en 3D qui remplit l'écran doit **éclater** avant d'être coupé.
- Des lettres faites en contours : c'est **le sens** du contour qui dit « trou ». Contrôler chaque lettre contre la vraie, sinon le « 8 » se bouche.
