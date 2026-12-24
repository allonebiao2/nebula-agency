# PCS. (client 15) : étiquettes nettes et teaser TikTok · 2026-12-24

## Ce que Mongazi a demandé
1. « au niveau des étiquettes et derrière, ne sont pas en qualité 4K. Donc faire en sorte qu'on puisse mieux les voir et en 4K. »
2. « une vidéo teaser de PCS. […] à poster sur TikTok avec un hook de fou et une rétention, un watch time très élevé. »
3. « Dans le teaser que tu feras, je veux de la modélisation 3D à fond. »

## Fait
- **Étiquettes et talons** : images fines par étiquette, vues rapprochées et zoom dans la fiche, publiés sur l'aperçu (version `20261224b`).
- **Teaser** : 19 s, 9:16, 4K, 60 images par seconde, entièrement calculé en 3D à partir de nos modèles. Sources dans `clients/15-private-clothing-store/_teaser/`.

## Le scénario, en une ligne par moment
- 0 s : la paire éclate en morceaux, « DEVINE SON PRIX ». La réponse n'arrive qu'à 16 s : c'est ce qui fait rester.
- 1,8 s : points, fils de fer, argile, pièces qui se clipsent, couleur. La fabrication est le spectacle.
- 4,7 s : la musique tombe, « RIEN N'EST FILMÉ », « TOUT EST EN 3D ».
- 5,9 s : la toile, l'effet liège, le daim, le cuir. Puis la plongée le long du cordon et « 16 PAIRES ».
- 11,3 s : le vrai catalogue dans un téléphone, la paire traverse l'écran et tombe dans le sac PCS.
- 15,4 s : l'étiquette tourne, « LA PAIRE À 6 000 F CFA », « COMMENTE « PCS » ET REÇOIS LE CATALOGUE », et la paire se ramasse : la vidéo recommence sans couture.

## À savoir pour la publication
- L'adresse d'aperçu n'est pas l'adresse finale : elle n'est pas dans la vidéo. **Il faut être prêt à envoyer le lien à ceux qui commentent « PCS ».**
- À ces prix, des gens demanderont si c'est du vrai : la réponse est à préparer **avec Tupac**, rien n'est écrit à sa place.
- Réglage TikTok : « Divulgation du contenu commercial », « Votre marque ». C'est Mongazi qui publie.

## Appris
`_memoire/apprentissages/2026-12-24-film-3d-image-par-image.md` · référence : `_studio-video/references/CHAUSSURE-3D-DEVOILEE.md`.

## Terminé après la coupure du PC (24/12, vers 15 h)
- Les 16 morceaux 4K étaient déjà complets (1 140 images sur 1 140), seul l'assemblage manquait : `python _teaser/assembler.py`.
- Livrés, hors git : `_teaser/PCS-teaser-TikTok.mp4` (1080 × 1920, 52 Mo) et `_teaser/PCS-teaser-4K.mp4` (2160 × 3840, 142 Mo). 19 s, 60 i/s, son à -13,3 LUFS, aucune image noire ni figée.
- ⏳ Mongazi le regarde puis le publie.

## Voix off et appel à l'action (24/12, demandés par Mongazi)
- La vidéo fait maintenant **23,75 s**. Un plan 3D de 285 images s'ajoute au temps 31 : le téléphone éteint « TU VENDS AUSSI ? » s'allume, « TON MAGASIN EN 3D », « COMMENTE « MAGASIN » », « PAR NEBULA AGENCY ». La boucle reste sans couture.
- Deux appels : **« PCS »** pour la paire (reçoit le catalogue), **« MAGASIN »** pour les vendeurs (prospects NEBULA).
- Voix définitive : **Alimata, ElevenLabs v4** (féminine, demandée par Mongazi), version 2 sur 2, prise sur son compte dans Chrome. `decouper.py v2` la coupe aux silences, `son.py` la cale. Avant elle, les voix Deepgram avalaient des mots (Agathe) ou étaient masculines (Hector).
- `son.py` baisse musique et bruitages sous la voix. `assembler.py [TikTok|4K]` colle le tout.
- ⚠️ Assembler et transcrire en même temps a vidé la mémoire du PC : une tâche lourde à la fois.
- TikTok : cocher aussi « Contenu généré par IA » (voix de synthèse).
