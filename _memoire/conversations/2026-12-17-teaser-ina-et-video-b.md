# 2026-12-17 · Le teaser A « Le test de minuit » rendu, et la vidéo B « Le pot qui reste »

Suite du 16/12 (`2026-12-16-luxury-reparation-teaser.md`).

## La demande (mots de Mongazi, résumés)
- A : émotionnelle, accroche monumentale, chaque élément passé par l'entonnoir **20 → 10 → 5 → 1**, réglée sur
  TikTok et son algorithme, musique et images **Pixabay** (« tu as l'autorisation »), motion design « à 100 000 $ »,
  narrateur **Wiyao**, et **les boutiques sont reliées entre elles** dans ce monde virtuel (« on peut aller dans tout à
  partir de tout »).
- « Assure-toi que la vidéo soit différente de tout, et après ça, fais-en une autre, **totalement différente**, après
  analyse et avec notre méthode, qui ne ressemble à rien d'autre. »
- « **Hook ultra puissant** et chaque seconde qui empêche les gens de quitter la vidéo. »

## Vidéo A · RENDUE (`_studio-video/out/tiktok-ina-teaser.mp4`, hors git)
- Composition `tiktok-ina-teaser` (`src/tiktok-ina/Teaser.tsx`), son `public/tiktok-ina/mix-teaser.wav`
  (`python _outils/teaser_ina.py`), rendu à UN onglet : `node _outils/rendu_morceaux.mjs tiktok-ina-teaser 150 1 …`.
- Mesuré : 74,9 s, 1080 × 1920, 30 i/s, h264 + aac, 48 Mo · **-14,0 LUFS**, LRA 3,6, crête -1,5 dBFS.
- Planche à 1 image/s regardée en entier : aucun défaut bloquant.
- Musique « Urban Pulse » (NRA-LAB, Pixabay 213704, sans Content ID) ; bruitages Pixabay notés dans
  `public/tiktok-ina/CREDITS.txt` (rideaux 80374 et 75221, ticket 43872, marché 67442). ⚠️ « Time Trap » (373637)
  a un Content ID : en secours seulement.

## Vidéo B · « LE POT QUI RESTE » (en cours)
- **Pourquoi ce concept** : la v1 (« Ne me demande pas mon prix. Il est écrit. ») répétait un temps fort de A (le prix
  en inbox, 44 à 46 s). Nouvel angle : **la durée et la portée**. Un statut vit 24 h et ne sort pas des contacts, un
  rayon reste et se voit de partout. A parle à l'acheteur, **B parle au vendeur**.
- Accroche retenue (20 → 10 → 5 → 3 → 1) : **« Un statut, ça dure 24 heures. Moi, je reste. »**, sur un écran qui
  ressemble à un statut WhatsApp et **se brise à 2,8 s**.
- Le pot (le **modèle 3D de la boutique**, `baume.glb`, étiquette de la vraie photo) parle dans une **boîte de
  dialogue de jeu vidéo** (Lilita One, Fredoka, Lexend Zetta), voix Alimata. Ses cousins des statuts (dessins) font
  « pouf ». **Zoom continu** du rayon à la boutique, au téléphone, à Cotonou, au Bénin (vrai contour, drapeau), au
  globe, puis plongée retour dans la vraie prise iPhone (tourner, panier, message). Émotion : « Mes cousins ne sont pas
  moins beaux que moi. Il leur manque juste un rayon. » Appel : « Écris BOUTIQUE ». **La fin retombe sur l'image 1.**
- Fichiers : `src/tiktok-ina-b/SCRIPT.md` (tous les entonnoirs, le texte, la table seconde par seconde, les règles de
  vérité) · `Pot.tsx` (composition `tiktok-ina-pot`) · `benin.ts` · `_outils/pot_ina.py` (minutage estimé ou réel,
  bruitages synthétisés, mixage -14 LUFS).
- Médias dans `public/tiktok-ina-b/` (hors git) : `baume.glb`, `baume-map.jpg`, `baume-mr.jpg`, `fond-rayon.jpg`,
  `fond-statut.jpg`, `boutique.jpg`.
- **Reprise après la coupure du PC (17/12)** : planches de B regardées en entier. Corrigé dans `Pot.tsx` : Cotonou
  était un rectangle dur posé sur le rouge du drapeau et ne tenait qu'un dixième de seconde → **fondu ovale** pour la
  ville et le pays (`habit`, couches 3 et 4) et **une demi-seconde de pause** sur Cotonou (`uDuZoom`) ; les titres de
  carte passaient sur la carte → **voile sombre** derrière `EtiquetteCarte`. L'image de B est propre.
- **« Ultra dynamique » (Mongazi, 17/12 fin de matinée, accord pour tout, rien publié sans lui montrer)** :
  `cameraGlobale` (zoom-punch + secousse sur 12 impacts, souffle continu, flou de fouet aux 6 coupes), le pot fait des
  **tours complets en 3D** (saut, retour, rayon, appel, boucle) et bascule vers nous, mots forts et boîte qui entrent en
  3D (rotateX) avec aberration chromatique ; bruitages assortis dans `pot_ina.py` (fouets, coups sourds, swishs).
- **Voix** : ElevenLabs, Alimata v4 (s 0,5 · sim 0,75), 2 versions de 30 s, **v1 retenue** (Whisper large-v3-turbo :
  tous les mots). ⚠️ Deux Whisper à la suite = PC saturé (un `ls` ne répondait plus) : UN seul, puis arrêter.
- **Musique** : « Unlock Me » (kontraa, Pixabay 149058, Editor's Choice, **sans Content ID**), drop de basse à 17,52 s
  posé sur « Moi, je reste ». ⚠️ Sur Pixabay, vérifier « Content ID Registered » page par page (fetch du HTML depuis
  l'onglet : 3 sur 14 amapiano l'avaient).
- Mixage -13,9 LUFS, crête -1,4 dBFS, 30,9 s. Corrigé sur la vraie voix : ponctuation seule calée sur le bon voisin
  (un « ? » sortait à 0 s), plus de boîte vide entre deux pages, « TOURNE-MOI » remonté, panier plein cadre.
- ⏳ Reste : regarder le rendu, Polaris, montrer à Mongazi (rien n'est publié).
- (ancien) Reste : la musique Pixabay sans Content ID, **la voix ElevenLabs (accord de Mongazi avant de télécharger)**,
  Whisper, le vrai mixage, le rendu, Polaris. Publier **un autre jour que A**.

## Leçons
- **Comparer B à A avant de l'écrire** : un concept neuf peut répéter un temps fort de la vidéo d'à côté (le prix en
  inbox). Le tableau « A contre B » est dans chaque SCRIPT.md.
- **Le modèle 3D d'un produit de la boutique sert aussi au montage** (Three.js dans Remotion, `@remotion/three`) : le
  base64 du `.glb` se décode depuis `produits-hd/<produit>.js`, textures `flipY = false`, la carte en sRGB.
- **Un zoom infini se calcule dans un espace commun** : chaque étage est placé dans le suivant par une ancre et un
  rapport d'échelle, la caméra avance en `u = log(échelle)` (vitesse perçue constante) et on ne peint que l'étage qui
  couvre l'écran et ceux qu'il contient.

## Après-midi du 17/12 : la voix de B, l'algorithme, les réglages de publication
- **La voix de B ne s'entendait pas** (Mongazi : « j'arrive pas à entendre ce que dit la fille »). Cause : voix et
  musique normalisées en crête. Mixage refait « voix d'abord », réglé en sonie, ducking en deux bandes, bruitages
  aigus baissés sous la parole. Whisper : 80 % des mots retrouvés avant, **93 %** après (voix seule 94 %). Son remonté
  sur la vidéo sans nouveau rendu, `out/tiktok-ina-pot.mp4` renvoyé à Mongazi (l'ancienne :
  `out/tiktok-ina-pot-avant-voix.mp4`). Technique : `_memoire/apprentissages/2026-12-17-mixage-voix-devant.md`.
- **Recherche sur l'algorithme TikTok** dans son Chrome (Support, Newsroom, Règles de la communauté, aide TikTok Ads,
  Buffer, Hootsuite, fuite « Algo 101 ») : **`_knowledge/tiktok/ALGORITHME.md`**, avec la méthode NEBULA en 17 points.
- **Deux réglages exigés par TikTok** découverts en lisant ses règles, notés dans les deux `SCRIPT.md` : « Contenu
  généré par IA » (nos voix ElevenLabs) et « Divulgation du contenu commercial → Votre marque ». TikTok écrit que ni
  l'un ni l'autre ne réduit la diffusion ; sans eux, la vidéo peut être retirée ou sortie de « Pour toi ».
- ⚠️ **Conflit à trancher par Mongazi** : sa consigne « la pub ne dit pas qu'elle est faite avec l'IA » contre
  l'étiquette IA exigée par TikTok pour une voix ou une image IA réaliste.
- Question de Mongazi : la vidéo qui a pris (16 000 vues) était postée le **samedi 12/12 à 14 h 53**. B : ce soir
  **19 h 30** ; A : samedi vers 14 h.
- ⏳ Reste : il publie B ce soir (rien n'est publié par nous), relevé des chiffres à 24 h (vendredi 19 h 30).
