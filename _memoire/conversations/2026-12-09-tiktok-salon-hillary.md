# 2026-12-09 · Étiquettes Au Braisé d'Or + TikTok du salon d'Hillary

## 1. Au Braisé d'Or (FAIT, poussé)
- Étiquettes 21 × 7 en SVG + affiche « Vous cassez, vous remboursez » en SVG (`_affiche_folk.py --svg`).
- Djibom : « on n'arrivait pas à lire les textes ». Les PDF étaient vectoriels : la faute venait des petits textes
  (4,5 à 7 pt, couleur claire sur crème) et du ruban crème sur jaune. Corrigé : aucun texte sous 8 pt, petits textes
  à l'encre foncée, ruban foncé (`_etiquettes_tour.py`). Envoyés à Mongazi : 9 PDF (un par jus), A4 maison, A3
  imprimeur, affiche, zip SVG (dans `Téléchargements/Au-Braise-dOr-*`). Commits `078b950`, `285deac`.
- ⏳ 10 000 F de Djibom à encaisser.

## 2. TikTok « La boutique d'Hillary, dans ton téléphone » (EN COURS)
- Demandé par Mongazi. Scénario validé (« c'est bon vas-y »), **compte = NEBULA (preuve)** par défaut : il n'a pas
  répondu à la question du compte, la fin se change facilement si c'est pour Hillary.
- Accord d'Hillary pour TikTok : « Oui, elle accepte » (Mongazi), noté dans `_partage/immersive  store 3D/hillary/ACCORD.md`.
  ⏳ capture de son message à déposer.

### Ce qui est fait
- **Tournage image par image sous horloge virtuelle** (nouveau, réutilisable pour tous les teasers de `monde/TEASERS.md`) :
  `monde/_outils/captures/horloge_film.js` (performance.now, Date.now, minuteries, rAF, animations CSS et VIDÉOS
  d'Hillary placées image par image) + `monde/_outils/captures/tourner_tiktok.py <prise> [--essai N]`.
  1080 × 1920, `?qualite=haute&dpr=2.5`, ~0,2 s par pas + capture. Interface cachée (bandeau MAQUETTE, boutons,
  sous-titres du salon, refaits en grand au montage). Les phrases d'Hillary sont notées avec leur instant (`phrases.json`).
- **Trois prises tournées** dans `monde/_vues/tiktok/` (ignoré par git) : `entree` (28 s : rue de nuit, portes,
  Hillary appelle, comptoir, elle salue), `robes` (21 s, garder 0,3 → 6,5 s seulement : Robe de cérémonie + sa fiche ;
  la suite erre), `mur` (15 s : Robe Soleil, Robe Sirène, mur des créations, fiche Robe Émeraude à 9 s).
- **Clips + sons copiés** dans `_studio-video/public/tiktok-hillary/` (ignoré par git, visage d'Hillary) :
  `entree.mp4`, `robes.mp4`, `mur.mp4`, `salon-lounge.mp3`, bruitages Kenney.
- **Montage écrit** : `_studio-video/src/tiktok-hillary/Film.tsx` (8 plans + fin NEBULA, ~30,7 s, textes Bodoni
  Moda + Manrope magenta, phrases d'Hillary en bulles, lounge + pas, porte, fiches, sac).

## 🔴 REPRENDRE ICI (dans l'ordre)
1. Copier une image de fond pour la fin : `cp monde/_vues/tiktok/mur/00210.jpg _studio-video/public/tiktok-hillary/fond-fin.jpg`.
2. Déclarer la composition dans `_studio-video/src/Root.tsx` :
   `import {Film as TiktokHillary, DUREE as TKH_DUREE, FPS as TKH_FPS, L as TKH_L, H as TKH_H} from './tiktok-hillary/Film';`
   puis `<Composition id="tiktok-hillary" component={TiktokHillary} durationInFrames={TKH_DUREE} fps={TKH_FPS} width={TKH_L} height={TKH_H} />`.
3. `npx tsc` dans `_studio-video/` (vérifier `trimBefore` + `playbackRate` sur OffthreadVideo en 4.0.512).
4. Regarder quelques images avant le rendu : `npx remotion still src/index.ts tiktok-hillary out/tkh-<n>.png --frame=<n>`
   (accroche ~10, bulle Hillary ~dans(2,16), fiche ~ plan 6, fin). Vérifier que les textes ne couvrent pas les fiches.
5. Rendu à UN onglet : `npx remotion render src/index.ts tiktok-hillary out/TikTok-Salon-Hillary.mp4 --concurrency=1`.
6. Polaris relit, puis livrer le MP4 à Mongazi (et le noter dans « Liens dans sa discussion »).
- ⚠️ PC à court de mémoire : le serveur du salon (`python monde/_servir.py --sans-construire`) a été coupé par Claude Code ;
  il ne sert plus qu'à retourner une prise. Ne pas le relancer pendant un rendu Remotion.
- Si une prise est à refaire : `python monde/_outils/captures/tourner_tiktok.py <prise>` (serveur lancé, rien d'autre de lourd).
