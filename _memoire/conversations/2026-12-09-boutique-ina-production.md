# 2026-12-09 · Boutique 3D INA (Luxury Club 229) : production, voix, vrais matériaux, lumière cuite, ligne de temps

Session terminal, nuit du 08 au 09/12, jusqu'au `clear` de Mongazi. Suite de `2026-12-08-boutique-ina-3d.md`.

## ⚠️ PÉRIMÉ : l'état à jour est dans `_memoire/conversations/2026-12-12-boutique-ina-REPRENDRE-ICI.md` (12/12)

## (ancien, 09/12) REPRENDRE ICI, À LA LETTRE PRÈS

**La dernière consigne de Mongazi (09/12)** : « continue, finis, fais tout, et gère la VOIX À LA TOUTE FIN, APRÈS
l'animation et la modélisation de la conseillère ». Donc, dans cet ordre :

1. **Modéliser et animer la conseillère** (boutique INA, `nebula-apercus/_socle/essais/boutique-ina/index.html`,
   blocs `const conseillere = (() => {` et `const persoVideo = (() => {`).
   - **D'abord regarder `perso/essai-attente.mp4`** : un clip d'attente déjà préparé au format du salon d'Hillary
     (couleur à GAUCHE, opacité à DROITE), lu aujourd'hui seulement avec `?essaivideo` (`GESTES` est vide sans ce
     paramètre). S'il est propre : le passer EN PRODUCTION (une ligne dans `GESTES`) et lui donner le RELIEF : le plan
     vidéo est `PlaneGeometry(lw, lh)` plat, à subdiviser et à creuser avec la même carte
     `perso/conseillere-profondeur.webp` (le code du relief est déjà écrit pour l'image fixe, `RELIEF = .16`).
   - Sinon (ou en plus) : de la vie sans vidéo (respiration, micro-mouvements de tête), sans jamais la styliser.
   - ⛔ Pas d'avatar 3D dessiné ou stylisé (feedback « personnes réalistes », 30/11) ; un humain sorti de TRELLIS
     ressemble à une statue : refusé. La méthode validée « J'adore » (salon d'Hillary) = vidéo détourée + relief.
   - ⛔ Elle est générée (ChatGPT), ce n'est pas une vraie employée : ne jamais la présenter comme telle.
2. **La voix, À LA FIN** : les 7 phrases existent déjà (ElevenLabs, voix « Alimata », `son/voix/*.mp3`, -18 LUFS,
   branchées par `parler()` : accueil, conseil-1, conseil-2, routine, sac, routine-sac, commande). Ce qu'il reste :
   **les lèvres qui bougent avec la voix**. Pistes : MuseTalk (code MIT ; VÉRIFIER la licence de chaque poids avant)
   sur Colab ou sur une démo Hugging Face quand le quota ZeroGPU revient (épuisé le 09/12 au matin), ou des clips
   Flow/Kling faits par Mongazi. ⚠️ Démo Depth Anything officielle = modèle Large, CC-BY-NC : interdit, même règle
   pour tout modèle de visage.
3. Ensuite seulement, le reste de la liste ci-dessous.

## Ce qui est EN PRODUCTION (https://luxuryclub229.com/boutique-3d/, dernier déploiement `d38661f2`)
- Accord de Sabrina (09/12), commandes sur SON WhatsApp `2290167975626` (confirmé par Mongazi), en-tête « LUXURY SKIN
  CLINIC », bouton « Visiter la boutique en 3D » sur `/ina-luxury`.
- **La conseillère PARLE** : 7 phrases ElevenLabs (voix Alimata, modèle v4), loudnorm -18 LUFS, musique baissée
  pendant qu'elle parle, pastille qui pulse. ⏳ question à Mongazi : son plan ElevenLabs couvre-t-il l'usage commercial ?
- **La conseillère en RELIEF** (2,5D) : `monde/_outils/profondeur.py` (Depth Anything V2 **Small**, ONNX,
  Apache-2.0 ; modèle 99 Mo dans `monde/_outils/modeles/`, hors git) → `perso/conseillere-profondeur.webp` ; plan
  72×120 creusé de 16 cm ; elle se tourne jusqu'à 0,6 rad vers le visiteur.
- **Chargement « le soin qui se dépose »** (flacon qui se remplit, vrais soins qui défilent, trois gestes).
- **Noms des îlots sur les tables** (ENFANT, LÈVRES, CHEVEUX), plus au plafond.
- **34 produits détaillés en main** (`produits-hd/`, étiquette 2048, 72 anneaux × 96 côtés), chargés au toucher.
- **Vrai canapé et vrais palmiers** reconstruits par TRELLIS depuis ses planches (`meubles/`), finis par
  `finir_produit.py` (⚠️ métal par défaut du format = 1 → tout brun ; `--sans-or` pour un velours), palmier allégé
  dans Blender (80 800 → 22 900 triangles, `monde/_outils/decimer_blender.py`). Chargés sans retarder l'entrée.
- **Vrais matériaux photographiés (ambientCG, CC0)** : sol Marble014 en dalles de 1,20 m (joints, brillance),
  comptoir Marble018, îlots Marble014, tapis Carpet016 (laine crème, épaisseur). `cuire_matieres.py`, sources dans
  `_brut/matieres/` (hors git).
- **Lumière cuite HYBRIDE** (Blender sur ce PC, 1536 px, surfaces planes, 57 min) : spots EN DIRECT avec leurs
  ombres, lampes ponctuelles + rebonds + LED cuits ; `cuisson_finir.py --calibrer 0.5 --saturation 0.55`. Comparé
  avec/sans en captures : couleurs d'avant, niches en arche éclairées de l'intérieur, îlots qui touchent le sol.
- Publier : `python clients/04-luxury-skin-clinic/_outils/_dist.py --boutique-3d` puis
  `wrangler pages deploy _dist --project-name luxury-club-229 --branch main --commit-dirty=true` (clés :
  `secrets/cloudflare.env`, retirer `CLOUDFLARE_AI_TOKEN` et `CLOUDFLARE_SUBDOMAIN`), puis vérifier par le contenu
  (curl avec un vrai User-Agent).

## La porte sur la page INA (soir du 09/12, déploiement `ceeb1d6f`)
Mongazi : « déployer sur INA Luxury l'immersion 3D, ça doit être bien visible ». La boutique n'était annoncée que par un
petit bouton sous toute la galerie. Désormais : « la porte » tout en haut de `/ina-luxury` (façade capturée dans la
boutique, rai de lumière, ouverture, passage au clic), bouton dans l'en-tête et la barre du bas, raccourci du Menu.
`_dist.py` inclut la boutique d'office. Défaut corrigé au passage : la page sautait au milieu de la galerie au
chargement. Détail : `clients/04-luxury-skin-clinic/CONTEXT.md`, section du 2026-12-09 (soir).

## La nuit du 09/12 : les retours de Mongazi, un par un
Treize corrections de la boutique (viewport, Panier, qualité adaptée sans chute, textes, porte, regard, marche à pas,
repères, rue de Cotonou, sortie vers les autres mondes, coffret redressé, vraie photo, étiquettes 2 048 px par zone) et le
site compact au téléphone. Dernier déploiement `24f702d0`. Liste complète : `clients/04-luxury-skin-clinic/CONTEXT.md`
(section « LA BOUTIQUE 3D, LES RETOURS DE MONGAZI UN PAR UN »). La conseillère animée puis la voix restent la suite.

## Ce qui attend
- **Mongazi lance la cuisson 4096 sur Colab** (gratuit, 8 cellules) :
  https://colab.research.google.com/github/allonebiao2/nebula-agency/blob/main/monde/_outils/cuisson_colab.ipynb
  avec `nebula-apercus/_socle/essais/boutique-ina/_cuisson/boutique-decor-tous.glb` (31 Mo, 116 récepteurs, courbes
  comprises ; meubles = occulteurs seulement). Il rend `cuisson.zip` → je calibre, compare avec/sans, publie si plus beau.
- **TRELLIS le 10/12** (quota gratuit épuisé le 09/12 vers 7 h 50) : table basse (vue découpée prête :
  `_brut/decor/planches/table-basse-trois-quarts.png`), hortensias, suspension, pouf. Une vue de trois quarts (le mode
  5 vues échoue), puis `finir_produit.py`, puis `decimer_blender.py` si lourd, puis comparer dans la page.
  ⛔ Jamais `--sans-jeton` (refusé : contournement de quota).
- Sabrina : photos HD, dimensions, affiches, accord pour les avant/après à l'écran.

## La fenêtre noire (réglé le 09/12)
Pas un virus : nos tâches de trading lançaient des `.cmd`. « NEBULA calcul 0036 » SUPPRIMÉE (méthode enterrée),
« NEBULA TES alertes » relancée par `pythonw.exe` directement (aucune fenêtre ; tour d'essai lancé et vérifié).

## Apprendre (objectif de Mongazi : expert boutiques 3D, sites au défilement, portfolios immersifs)
- **`nebula-apercus/_socle/coffre/ligne.js` : LA LIGNE DE TEMPS UNIQUE**. Le défilement pilote caméra, textes,
  lumière, son et voix par un seul t (ressort amorti critique) ; son jamais accéléré (plages + fondus en secondes) ;
  paroles une fois ; hystérésis ; **aimants** (la page se pose sur le point de repos le plus proche, jamais loin) ;
  **étouffer** (musique derrière une porte, passe-bas 520 Hz) ; panneau `?regler`. Démonstration
  `coffre/ligne-demo.html` (« le soin qui se dépose », Crème Ice HD). Test `python _socle/coffre/tester_ligne.py` :
  **18/18**, 60 i/s téléphone, 58 PC. ⏳ l'appliquer à un vrai voyage.
- Leçons : `_knowledge/3d-immersif/BOUTIQUE-3D-METHODE.md` § « Leçons du 09/12 », `MAITRISE.md` § 19 (grille),
  § 21 (ligne de temps), § 22 (deux portfolios lus en entier).
- Outils nés aujourd'hui : `monde/_outils/profondeur.py`, `decimer_blender.py`, `cuisson_finir.py --dossier
  --calibrer --saturation`, `cuire.py --gpu`, `cuisson_colab.ipynb`, `code_avale.py` renforcé (`if (`, `});`),
  `boutique-ina/voir_vues.py` (captures depuis des points précis, accroches `window.__vue` et `window.__scene` en
  `?capture`), `exporter_cuisson.py --tous`.

## Le point (CAP)
Encaissé 0 F ce jour. Attendus : Quesiah 20 000 F, Omani 80 000 F (09/12).
