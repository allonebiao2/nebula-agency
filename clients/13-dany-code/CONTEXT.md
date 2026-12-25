# 13 · DANY CODE STUDIO (Dylan NGOMBE)

## 🔴 REPRENDRE ICI
### 25/12 : les corrections de Dylan (son récapitulatif WhatsApp)
- **DEUX cartes de visite** au lieu d'une (`python scripts/cartes_visite.py dany-code dany-code-dylan`, dans `assets/docs/`) :
  la **maison** (`Carte_Visite_DANY_CODE*`, numéro professionnel 01 96 74 34 61, « Films · Clips · Branding / Contents
  Production ») et la **sienne** (`Carte_Visite_DANY_CODE_Dylan_NGOMBE*`, « Filmmaker · PDG », son numéro personnel).
  Même recto : monogramme, DANY CODE, « Maison de production créative ». Le grand objectif est retiré, les logos remplacent
  les noms (WhatsApp, TikTok, e-mail, site), « Entrez dans l'objectif » devient « Scannez pour voir nos réalisations ».
- ⚠️ **Son numéro personnel n'est PAS dans git** (dépôt public) : il vit dans `_sources/carte-dylan.json`, et sa carte
  rendue est ignorée (`.gitignore` à la racine).
- **« Cotonou » retiré de tout le site** (« une production à l'international ») : titre « On tourne américain, **partout** »
  (EN « Shot like the States, anywhere »), surtitre « Maison de production créative », pied de page, gravure 3D, titres
  d'onglet, description Google, champ « Ville, pays », image de partage, affiche A4. Version `20261225a`.
- ✅ EN LIGNE le 25/12 (`54fb7490`, contenu servi vérifié, 154 verts) · ⏳ ses liens Instagram, YouTube, LinkedIn, pour leurs logos sur les cartes.

### État du 02/12
**EN LIGNE : https://danycode.pages.dev** (Cloudflare Pages `danycode`, déploiement `88b72551`, `noindex` tant que
Dylan n'a pas validé), vérifié par le contenu servi. Version `20261202b` partout. QC **154 verts**.
- **Publier** (depuis `clients/13-dany-code/`, en bash) :
  `python _outils/servir.py 8795 &` puis `python _outils/qc.py` (vert obligatoire) puis `python _outils/distribuer.py`
  puis `set -a; . ../../secrets/cloudflare.env; set +a; wrangler pages deploy _dist --project-name danycode --branch main --commit-dirty=true`
  ⚠️ bumper `20261202b` dans TOUS les fichiers de `site/` (pages, imports entre modules, `musique:` de `commun.js`) à
  chaque modification d'un JS ou du CSS ; `_headers` = une heure de cache sur `/assets/*`.
- **Refaire les médias** depuis ses originaux (`_sources/`, ignoré par git) : `python _outils/preparer.py logo|videos|photos|planche`,
  `python _outils/musique.py`, `python _outils/image_partage.py`, `python _outils/affiche.py` (QR décodé, affiche A4
  dans `assets/docs/`). ⚠️ Les vidéos `site/assets/videos/*.mp4` (32 Mo) ne sont PAS dans git : les refaire avec
  `preparer.py videos` avant de publier depuis un autre poste.
- **Diagnostic** : `?mesure` dans l'adresse affiche la définition rendue et les images par seconde ; `window.__objectif`
  (`forcer(1.5)`, `ratio`, `ips`). Mesuré dans le Chrome de Mongazi (Intel HD 5500, 1366 × 768) : prêt en 2,1 s,
  52 puis 55 i/s, pire image 167 ms au second passage.

- **Cartes de visite** (02/12) : `assets/docs/Carte_Visite_DANY_CODE.pdf` (imprimeur, 85 × 55 + 3 mm) et `_A4.pdf` (10 par feuille), QR décodé vers danycode.pages.dev ; refaites par `python scripts/cartes_visite.py dany-code`.
## Ce qui est construit (02/12)
- **Accueil = le voyage « Dans l'objectif »** (`site/assets/js/objectif.js`) : 6 anneaux d'objectif (fût moleté qui
  tourne avec le défilement, gravure « DANY CODE · 0X · GESTE · f/1.4 », diaphragme à 9 lamelles en spirale qui s'ouvre
  quand on approche, reflet anamorphique), la lentille frontale avec ses reflets traités et le monogramme DJ. Derrière
  chaque anneau, ses vraies images en profondeur : Cadrer (les mains qui cadrent), Éclairer (le TUBE LED de sa vidéo
  TikTok balaie la scène et allume les images), Tourner (timecode qui court), Monter (timeline qu'on longe de côté),
  Livrer (le mur, puis la sortie dans la lumière). Puis les trois portes (section claire, portes qui s'ouvrent en 3D CSS)
  et « Coupez ! » (le clap, la caméra rembobine jusqu'à l'objectif).
- Profondeur : brume d'encre, mise au point à 9 lectures (zone nette ±24 %), poussière en bokeh, premier plan flou qui
  passe, images qu'on traverse, caméra qui respire, roulis, champ qui s'élargit avec la vitesse.
- **Chargement = la mise au point** : monogramme flou qui devient net avec la vraie progression, bague 0,3 m → ∞, puis
  « ● REC » (entre avec le son) ou « Entrer sans le son ».
- **Moniteur** : coins de visée, REC, timecode du défilement, étape « 0X/05 · GESTE » (caché sur la section claire).
- **Réalisations** (`realisations`) : le mur vivant (3 colonnes à vitesses différentes, idée Mark Clennon), filtres,
  vidéos jouées quand on les voit, visionneuse en pleine définition.
- **Votre demande** (`devis?pour=artistes|marques|particuliers`) : on coche, le message WhatsApp s'écrit en direct dans la
  langue choisie ; le parcours choisi à l'accueil est pré-coché ; le bouton flottant envoie le même message.
- **Son (Mongazi, 02/12 : « une musique de studio, télécharge sur Pixabay, et des bruitages quand on glisse, touche,
  clique »)** : « Trap - Vintage Trap Beat » de vaitsez (Pixabay 619561, claviers nostalgiques sur batterie trap),
  bouclée sans couture, -12,7 LUFS, MP3 128 kb/s (`_outils/sons_pixabay.py`, originaux dans `_sources/son/`, hors git).
  ⚠️ Morceau « Content ID Registered » : sans effet sur le site, mais une vidéo YouTube qui le reprendrait serait réclamée.
  Bruitages Pixabay (`bruitages.js`) : GLISSER = la bobine d'un projecteur (« Small Film Projector », 26188) qui tourne
  au rythme du défilement ; TOUCHER = le déclic d'un déclencheur (« Camera Shutter Click », ZenoSounds 625311) ; CLIQUER
  un bouton = le bip REC (synthétisé) ; « Coupez ! » = un vrai clap (« JM_MOVIE_Clapperboard », 98185). Le son au toucher
  du socle est coupé (`sonsAuToucher: false`) pour ne pas doubler. Module `son.js` du socle au caractère près.
  L'ancienne nappe calculée (`_outils/musique.py`) n'écrit plus que dans `_sources/_travail/`.
  ⛔ **Les MP3 du site ne sont PAS dans git** (licence Pixabay, dépôt public) : `python _outils/sons_pixabay.py` les refait
  depuis `_sources/son/` avant de publier depuis un autre poste. Ils ont été poussés par erreur dans le commit `37e2d32`
  puis retirés : ils restent dans l'historique public (le réécrire = opération destructive, sur ordre de Mongazi seulement).
- **FR + EN** : langue du téléphone, bouton FR/EN, toutes les clés dans `TEXTES` de `commun.js` (le QC vérifie la parité).
- **Médias** : 9 photos agrandies 2x par Real-ESRGAN (Hugging Face) sauf `evenement-ong` (quota ZeroGPU épuisé : Lanczos,
  à refaire), planche des visages REGARDÉE (aucun détail inventé visible) ; 6 vidéos en H.264 (PC 1080p 60 i/s, téléphone
  720p 30 i/s), les deux extraits TikTok coupés avant leurs textes incrustés.
- Références décortiquées : ses 5 inspirations (menus courts, index typographique des travaux, preuves avant le contact),
  Mark Clennon (mur vivant photo/vidéo), Erin G. Wesley (directrice photo, galerie qu'on parcourt dans le temps, site
  non lisible le 02/12), Pinterest (tunnel d'anneaux, cylindre d'images), sa vidéo TikTok (nuit, tube violet, écran de
  contrôle, habitacle).

## Pièges qui ont mordu
- **Envoyer dix textures d'un bloc à une petite carte graphique fige le chargement** : une texture par image affichée
  (`monterUne()`), et le chargement n'attend que le premier anneau.
- **Une interligne serrée rogne les accents** : `overflow:hidden` (titre) et `clip-path` (verbes) coupaient le À et le É,
  et `background-clip:text` (Éclairer) ne peint que dans la boîte : les masques et le fond débordent vers le haut.
- **Trois vidéos ensemble font ramer** une petite carte (chaque image de vidéo est renvoyée à la carte graphique) : deux
  au plus, les plus proches.
- Le contrôle `_socle/verifier_son.py` cherche l'appel dans `app.js`/`index.html` : ici il vit dans `commun.js`, le QC
  applique les mêmes règles (même module, -12 LUFS, volume, `?v=`) avec la fonction `lufs()` du socle.
- Les textes « à valider » de la DIRECTION (formats proposés : clip, pub, film d'entreprise, événement, réseaux,
  portrait) viennent de sa fiche, pas de lui : à lui faire confirmer.

## Qui
- **Dylan NGOMBE**, fondateur de **DANY CODE STUDIO**, Cotonou : professionnel de l'audiovisuel, **cadrage, réalisation,
  montage, production de contenus vidéo**, pour marques, entreprises et particuliers. ⚠️ Pas un développeur : le nom
  « Code » trompait (fiche du 29/11 corrigée le 02/12).
- Sa phrase (fiche) : valoriser ses compétences, collaborer sur des projets innovants, **faire rayonner la création
  africaine à l'international**.
- WhatsApp **+229 01 96 74 34 61** (`wa.me/2290196743461`) · e-mail `danycode2000@gmail.com` · TikTok **@danycode1**
  (vidéo de coulisses du 02/12 : `https://www.tiktok.com/@danycode1/video/7713864914590387495`, avec @SHADO et
  @KM_Studio, `#realisateur #clips #coulissestournage`, sa signature 🟣🎬).
- Réseaux annoncés : Instagram, TikTok, YouTube, LinkedIn. ⏳ Seul TikTok est connu : demander les trois autres liens.

## La commande (formulaire nebula-agency.online, reçue par Mongazi le 02/12)
- **Catalogue Digital + QR Code** : 50 000 F + 20 000 F / 6 mois (hébergement et modifications).
- Plusieurs pages (catalogue / hub) · le plus vite possible · moderne et technologique · **FR + EN**.
- Couleurs : **indigo violet et blanc** (son logo : monogramme « DJ » blanc sur violet, le O de CODE est une ouverture
  de diaphragme).
- Inspirations données : jsmmusic.com, wearefilms.com, tigerhousefilms.com, company.paris, pelicanparis.com (sociétés
  de production : menu court, travaux présentés en index typographique avec crédits, preuves avant le contact).
- Options : galerie photos, musique d'ambiance. Contenus prêts : en partie.

## Les décisions de Mongazi (02/12, douze questions)
1. **Le voyage : « Dans l'objectif »**. On entre dans l'objectif de sa caméra et l'on traverse les lamelles du
   diaphragme comme un tunnel ; chaque anneau ouvre une étape, avec ses vraies images dedans.
2. **Le message** : « **On tourne américain, à Cotonou** » (repris de sa propre vidéo). ➡️ Devenu « On tourne américain,
   partout » le 25/12 : Dylan ne veut plus de « Cotonou » (production à l'international).
3. **Trois parcours séparés** : artistes et clips, marques et entreprises, particuliers ; chacun choisit sa porte.
4. **Prix : sur devis**. Le visiteur compose sa demande (prestations, format, date, prénom) et le site rédige UN message
   WhatsApp. Aucun prix inventé.
5. **Le son** : musique cinématique douce, libre de droits, au premier geste, et bruitages de plateau (clap,
   déclencheur, bip REC, bague de mise au point).
6. **La 4K** : ses photos agrandies par IA en attendant ses originaux, **regardées une par une** (l'IA invente sur les
   visages). La scène 3D est rendue à la finesse de l'écran jusqu'à 3x, 60 i/s et plus quand l'appareil le tient.
7. **Les anneaux = le métier en 5 gestes** : Cadrer → Éclairer → Tourner → Monter → Livrer.
8. **Le chargement = la mise au point** : le logo flou devient net avec la vraie progression, la bague tourne, le voyant
   REC s'allume.
9. **Les visages** : exposés tels quels, **Dylan garantit l'accord des personnes** (à lui faire confirmer par écrit).
10. **Les vidéos à texte TikTok incrusté** : on garde seulement les secondes sans texte ; la phrase devient le titre.
11. **Adresse** : `danycode.pages.dev` d'abord ; le nom de domaine se propose après (30 000 F, puis 20 000 F / an).
12. **Langues** : bouton FR/EN, langue du téléphone détectée, le message WhatsApp suit la langue.

## Ce qu'il a envoyé (02/12, par Mongazi) · originaux dans `_sources/` (ignoré par git, dépôt public)
- **Logo** `c24ba7a7-image.jpg` (1070², blanc sur violet).
- **9 photos** (1080 à 1920 px de large) : duo au bob violet (signature « DJ » sur la photo), lunettes rouges en
  contre-plongée, mains qui cadrent un visage masqué, homme à capuche avec premier plan flou, coulisses de clip de nuit
  (caméra cinéma, artistes), artiste devant l'écran de contrôle, caméra sur un événement (ONG Havre de Paix), son
  boîtier marqué DANY CODE, Dylan devant son écran de contrôle.
- **6 vidéos** : 4 d'iPhone (HEVC 1080p 60 i/s, verticales, 1,5 à 7,75 s : caméra sous lumière violette, tournage de
  nuit au tube LED, clip de nuit à la voiture), 2 extraits TikTok (576 × 1024, 22 et 23 s, textes incrustés au début).

## À demander à Dylan
- Ses **originaux en 4K** (photos et vidéos, en « Document » sur WhatsApp ou par lien), et ses **clips finis**.
- Les liens Instagram, YouTube, LinkedIn.
- La confirmation écrite qu'il a l'accord des personnes photographiées.
- Les noms des projets et des artistes à créditer (index des réalisations).
