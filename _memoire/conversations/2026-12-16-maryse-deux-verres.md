# 2026-12-16 · MARYSE : les deux verres, la règle de la conseillère

## La demande
Maryse (cliente n° 14, bougies « Les douceurs d'intérieur ») écrit à Mongazi sur WhatsApp : quand une cliente dit qu'elle a
passé une journée fatigante et veut une bougie pour une soirée relaxante, la conseillère doit recommander la Douce Vanille
en présentant **directement les deux formats** : verre givré avec couvercle en bois à **12 000 F**, verre transparent à
**7 000 F**, en précisant que **le parfum, l'expérience et les effets sont les mêmes**, seuls le contenant et la présentation
changent. Elle veut que **chaque produit recommandé** arrive avec ses options et leurs prix, pour que la cliente choisisse
selon son budget, **avant** de lui proposer d'autres parfums.

Mongazi : « je veux que tu te poses 5 min à analyser en profondeur et appliquer cela parfaitement ».

## L'analyse
- Jusqu'ici le catalogue donnait UN prix par bougie, celui du verre photographié (Douce Vanille et Évasion Passion 12 000 F
  givrées, Nuit Divine 7 000 F transparente). Son message dit qu'un parfum a deux prix : ce n'est pas une phrase à ajouter à
  la conseillère, c'est une **variante dans le catalogue**. Corriger seulement la conseillère aurait laissé la vitrine, la
  fiche, le panier et le message WhatsApp à un seul prix (règle de propagation).
- Elle n'a nommé que la Douce Vanille, mais « chaque cliente découvre directement les deux possibilités lorsqu'un produit lui
  est recommandé » vaut pour tous les parfums, et la Nuit Divine givrée existe déjà dans son coffret. Appliqué aux trois,
  **à lui faire confirmer** (Évasion Passion transparente 7 000 F, Nuit Divine givrée 12 000 F).

## Ce qui est fait (détail : `clients/14-maryse/CONTEXT.md`, « FAIT le 16/12 »)
- Catalogue : `formats` (givré 12 000 / transparent 7 000), `verre` = celui de la photo, phrase `MEME_PARFUM`.
- Vitrine « Dès 7 000 F » + « Choisir » ; fiche détail avec le choix du verre ; panier et message WhatsApp avec le verre.
- Conseillère : deux verres + prix + « même parfum » à chaque conseil, puis « D'autres parfums » ; « trop cher » → même
  parfum en verre transparent ; totaux par verre (deux boutons quand le verre n'est pas dit) ; consigne de l'IA, garde-fou
  qui attache chaque prix à son verre, `completer()` qui rajoute un verre tu par l'IA.
- QC 157 verts, banc de la conseillère 32, détecteur à 0, captures 390 et 1440 regardées, aperçu `9a60802f` en ligne,
  épreuve en ligne de son exemple exact : Douce Vanille, 12 000 F et 7 000 F, même parfum.

## Pièges rencontrés
- L'IA (Mistral) conseillait **Nuit Divine** pour « soirée relaxante » : il a fallu écrire dans la consigne « quel parfum pour
  quoi » (détente → Douce Vanille, sommeil → Nuit Divine, fruité → Évasion Passion).
- `completer()` rajoutait le prix de 12 000 F à une réponse « trop cher » qui proposait justement le verre à 7 000 F, et ne
  reconnaissait pas « le parfum est le même » comme « même parfum ». Corrigé, contrôlé.
- Au téléphone, « 36 000 F » se coupait en « 36 / 000 F » : espaces insécables à l'affichage de la conseillère.
- Un clic Playwright sur la page de Maryse attend « la fin des navigations » et se bloque pendant la 3D : les captures
  passent les gestes par JavaScript.
