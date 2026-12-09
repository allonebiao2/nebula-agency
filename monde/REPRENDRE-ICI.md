# LE MONDE · reprendre ici, à la lettre près

> **Réécrit le 2026-11-13 (matin)**, à la demande de Mongazi : « mets tout en mémoire à la lettre
> près ainsi que tout ce qui reste à faire, comme ça quand je fais clear et je démarre une nouvelle
> discussion tu puisses te repérer à la lettre près ».
>
> **Ordre de lecture en arrivant** : cette page → **`REALISME.md`** (le mini-objectif « le plus
> réaliste possible » du 2026-11-13 : la grille R1 à R15, ce qu'il faut de chacun) → `AUDIT-JEU-VIDEO.md` (la feuille de route en
> vagues, et sa section « Avancement ») → `VAGUES.md` (toutes ses demandes, avec ses mots) →
> `DEROULEMENT.md` (le carnet du futur skill et tous les pièges) → `DESIGN.md` (les règles de
> l'interface en verre) → `lieux/hillary-m-styl/personnages/CONSIGNES.md` (âges, consignes d'image,
> de 3D et d'animation).
>
> Les états précédents (12 novembre) sont recopiés tels quels en **annexe**, en bas : ils sont
> **périmés** (Unreal, Mixamo à faire, etc.), on ne les exécute pas.

---

## 🌐 2026-12-09 · L'UNIVERS NEBULA (après la validation)
Demande de Mongazi : en ressortant sur le trottoir, on peut aller dans les autres espaces 3D faits par NEBULA (boutique INA,
hall, clinique, cabinet de Luxury Club 229). `socle/univers.js` (la liste, la question, le voile d'or) + 6 lignes dans
`lieu.js` (ouverture au retour sur `dehors`, repère « Autres boutiques NEBULA »). ⚠️ La même liste vit dans la boutique INA
(dépôt privé `nebula-apercus`). QC 78/78, déploiement `41315cf7`. Rien d'autre n'a changé.

## ✅✅ L'ÉTAT VALIDÉ PAR MONGAZI (2026-12-02, 23 h) : LA RÉFÉRENCE À NE PAS CASSER

> « J'adore, j'aime bien le résultat actuel, garde en mémoire. »

Commit **`31933bb`** sur `main`, déploiement Cloudflare **`cf9b072e`** (projet `salon-hillary`), **https://salon-hillary.pages.dev**,
QC 78/78. Tout ce que décrit la section ci-dessous (chargement, entrée en verre, Hillary seule et visible de la rue, vendeuse,
marche visible, affiches nettes et qui s'illuminent, fiche qui vend, interface compacte) est VALIDÉ : on n'en défait rien sans
qu'il le demande, et chaque changement futur se compare à cet état, captures regardées à l'appui. Revenir dessus : « Rollback »
vers `cf9b072e` dans Cloudflare Pages, ou redéployer ce commit (`python monde/_construire.py --partage` puis
`wrangler pages deploy monde/_dist --project-name salon-hillary --branch main --commit-dirty=true`).

> **Après la validation, 2026-12-02 vers minuit (« Hillary se fige », « une ossature bizarre », « l'ultime qualité et la
> fluidité maximale »)** :
> - ses 4 vidéos passées de **16 à 32 i/s** par interpolation de mouvement (`_outils/fluidifier_videos.py`, ffmpeg
>   `minterpolate`, images clés toutes les 0,5 s ; originales dans `personnages/hillary/_16ips/`, jamais publiées) ;
> - `perso-video.js` : plus de retour à la première image en changeant de vidéo (sauf le salut), le fondu attend que la
>   nouvelle JOUE, chien de garde (vidéo mise en pause ou calée : relancée), reprise au retour d'onglet et au premier toucher ;
> - `sansRepli3d` : le **mannequin 3D d'Hillary ne s'affiche plus jamais** (c'était « l'ossature »), sauf vidéos illisibles ;
> - ses vidéos en **pleine définition partout** et **téléchargées en entier** pendant le chargement (blob) : en ligne, la
>   lecture en continu faisait 6 gels jusqu'à 1,2 s ; le rideau les attend (40 s au plus, filet global 75 s).
> Mesuré en ligne (`ac01880b`) : **0 gel** sur 43 s de jeu, 4 vidéos prêtes avant le rideau, mannequin jamais visible.
> QC 78/78. ⚠️ Les versions `-tel` restent à 16 i/s : elles ne servent plus à Hillary.

## ⚡⚡⚡ ÉTAT DU 2026-12-02 · LE PLUS RÉCENT (la section du 2026-11-16 reste valable pour tout le reste)

> **2026-12-02, 18 h-20 h (retours de Mongazi sur son PC et son iPhone)** :
> - **MSAA revenu PARTOUT** (sans lui : escaliers énormes ; sur iPhone la finesse tombait à 1 point pour 3) ; finesse
>   minimale 1,5 au téléphone, 0,85 au PC, figée pendant le chargement (`moteur.attendre`).
> - **Le rideau attend TOUT** (photos 45 %, décor détaillé + lumière cuite + fusion 40 %, `prechauffer()` 15 % : chaque
>   texture montée, `compileAsync`), et les shaders se compilent en parallèle AVANT la première image (37 s de page figée sur
>   l'Intel HD 5500 sinon). Filet : 45 s. ⚠️ Sur ce PC, le rideau met ~50 s en ligne (dedans : 27 i/s, pire image 85 ms
>   au lieu de 692) ; non mesuré sur iPhone. Piste suivante : charger les objets du décor en parallèle (boucle d'`await`).
> - **Rue sans zems ni passants dessinés** (`vieRue`, `?rue-vivante` pour les revoir).
> - **Affiches des podiums à deux faces** (vu de la rue, le dos crème passait pour un panneau vide) → 155 maillages cuits.
> - **La vendeuse** (`vente`, `guide.dire`, textes `h_accueil`, `h_visite`, `h_regarde`, `h_point`) : à l'entrée elle
>   vouvoie et appelle ; au comptoir elle propose le « tu », explique, puis ouvre la conversation (montrer ses créations,
>   conseil, le point) ; « montre-moi » fait battre le cercle des créations ; 3 pièces vues sans achat ou une pièce au sac :
>   elle relance et appelle au comptoir (70 s entre deux) ; « faire le point » relit le sac (noms, prix, total, délai) puis
>   « On valide ? ». Menu à QUATRE choix (la croix n'en montre pas plus). **Toucher une robe : on marche jusqu'à elle, la
>   fiche s'ouvre ensuite.** QC 77/78 (le 78e : un raté du serveur local sur une texture de plante, servie en ligne).

> **2026-12-02, 23 h (6 questions, ses réponses)** : **l'allée dégagée** : le podium central (h1, h15, h18) coupé en deux
> (`heros_g` h1 seule, `heros_d` h15 + h18 côte à côte, `cote: true`), allée vide de la porte au comptoir, lien `avant → comptoir`
> (plan.json `_allee`) : on voit Hillary depuis la rue, dans l'axe de la porte. **Marche toujours visible** : plus de fondu
> (`LONG_TRAJET = Infinity`, `?fondu` ou `deplacement.fonduLong = 8` pour le revoir ; le QC § 10 l'active le temps de son test),
> entrée → comptoir en 5,4 s. **Projecteur sur Hillary** sans lampe de plus (sa vidéo plus lumineuse, halo additif dans l'arche,
> flaque chaude sur le comptoir) ; **elle salue** une fois, vue de la rue, 2,8 s après l'ouverture du rideau. **Son** : pas un peu
> plus présents (0,42), musique à moitié au comptoir (`son.attenuer`). Arrivée inchangée (on s'arrête à l'entrée, elle appelle).
> ⚠️ Les podiums ont bougé : leur lumière cuite est à refaire avec le reste. QC 78/78, en ligne `cf9b072e`, 21/21 vérifiés.

> **2026-12-02, 22 h (« optimise la boutique pour la vente, l'effet waouh »)** : leviers honnêtes seulement (compétence
> marketing-psychology : AIDA, pic, jobs-to-be-done, regret, boucle ouverte ; aucune fausse urgence, aucun faux avis) :
> **carte d'aperçu du lien** (`og.jpg` 1200 × 630, rendue d'une vraie capture + titre Bodoni, balises OG sur la page ET à la
> racine, ignorée par git) ; **plaques** « prix · sur mesure, N jours » ; **affiche qui s'illumine** sous le regard (< 3,4 m,
> halo chaud additif, photo 0,92 → 1) ; **fiche** : le mot d'Hillary (`motHillary`, faits seuls) et « Rien n'est payé ici :
> Hillary confirme sur WhatsApp, puis Mobile Money » (`creerBoutique({ mot, rassurer })`) ; **sac** plein qui ondule ;
> chargement fini sur « Hillary vous attend ». QC 78/78, en ligne `a104bcf8`, 20/20 fichiers vérifiés.

> **2026-12-02, 21 h-22 h (ses points 1, 8, 2, 3)** : **1 · chargement** 55 → 38 s en ligne sur ce PC : objets, éclairage,
> matières et lumière cuite téléchargés EN PARALLÈLE (`R.precharger`, `chargerCuisson`/`cuissonEnVol`), compilation des shaders
> en tâche de fond (`compilation.then(demarrer)`), variantes du reflet du sol précompilées (`poserRefletSol` async : 10 s de
> page figée sinon), préchauffage 8 textures/image ; journal `window.__chargement`. Restent sur ce PC ~10 s de module +
> compilation et ~6 s de fusion du décor. **8 · vidéos d'Hillary** : quota Hugging Face épuisé (compte + anonyme), le
> garde-fou a refusé l'envoi de sa photo à WaveSpeed : les 4 consignes (présenter, appeler, rire, réfléchir) sont dans
> `personnages/CONSIGNES.md`, pour Flow (Mongazi) ou pour `en_video.py` dès le quota revenu. **2 · enseigne** de la façade
> sur `img-hd/logo-mur.png` (plus d'ombre grise). **3 · étiquettes** : « Hillary » à +18 cm de sa tête et cachée au comptoir,
> « Parler à Hillary » posée sur le comptoir à 42 cm d'elle (à 78 cm elle sortait du cadre au téléphone) ; la conversation
> d'accueil ne s'impose plus si on lui a déjà parlé. QC 78/78, en ligne `6dc0f5b1`, 18/18 fichiers vérifiés.

> **2026-12-02, 20 h-21 h** : **passe compacte** (icônes du haut 30 px au lieu de 40, sous-titres, bulles, croix de
> choix, étiquettes, carte « Entrer » réduits d'un tiers ; la croix de choix descend à 66 % de l'écran, sous le visage
> d'Hillary) ; **dialogues plus rapides** (écriture +50 %, avance automatique et sous-titres ~25 % plus courts) ;
> **mouvements d'Hillary** : chaque prise de parole porte un numéro (la fin d'une réplique coupait la suivante, sa vidéo
> sautait de « parler » à « écouter »), le salut se joue AVANT de parler, plus de double salut à l'arrivée. QC 78/78,
> en ligne `f8cacdb0`, 17/17 fichiers vérifiés.

> 🟢 **EN LIGNE le 2026-12-02 au soir : https://salon-hillary.pages.dev** (Cloudflare Pages `salon-hillary`, `noindex` +
> robots), publié à la demande de Mongazi pour le PARTAGER À HILLARY (« déploie et envoie-moi le lien que je puisse le
> partager à Hillary »). Publier = `python monde/_construire.py --partage` puis
> `wrangler pages deploy monde/_dist --project-name salon-hillary --branch main --commit-dirty=true` (fichiers servis vérifiés
> au MD5). ⏳ **Sa preuve écrite d'accord reste à déposer** dans `_partage/immersive  store 3D/hillary/` (qu'elle réponde
> « d'accord » au lien suffit, en capture). Le soir même : **nouveau chargement** (buste dessiné puis enroulé d'un ruban
> magenta, mètre-ruban, rideau de cabine, ouvert à 60 % chargé : 22 s de rideau fermé en ligne sinon), **entrée en verre**
> (bouton magenta qui respire, ondes, éclat), **découpes** : le drapé du buste de l'atelier (cylindre ouvert à l'envers, deux
> « bâtons ») devenu un ruban de wax enroulé, le logo du mur nettoyé de son ombre grise (`photos_hd.py --logo`) et ramené à
> 1,6 m dans l'arche. Les 26 détourages de robes ont été vérifiés sur magenta : propres.

Mongazi a rouvert le salon (gelé depuis le 20/11) : ses mots exacts sont dans `VAGUES.md`, « LA PASSE DU 2026-12-02 ».
**Fait ce jour-là** (G1 et G2 du cap, plus un accueil guidé) :

- **G2 · Hillary SEULE** : `AVEC_VISITEUSES` (lieu.js). Sans `?visiteuses`, aucune visiteuse n'est créée (ni corps, ni vidéo, ni
  accroche, ni course d'Afi). Rien n'est supprimé. Le QC passe ses anciens contrôles avec `&visiteuses`.
- **G1 · la netteté** :
  - `socle/moteur.js` : la finesse vise **2x l'écran** (le « 4K » d'un écran 1080p), la définition native d'un téléphone
    (3 au plus). Elle part de `dpr` et monte de 0,25 toutes les 3 s si la médiane tient 58 i/s. Elle descend sous 50 i/s
    (médiane) ou sous 38 (90e centile) : d'abord les ombres de contact, puis la finesse jusqu'au `plancher`. Le plafond n'est
    pas abaissé pendant les 20 premières secondes (le chargement), et il retente un cran après 30 s sereines. `?dpr=` la fige.
  - **MSAA coupé par défaut** (`?msaa` le remet) : mesuré sur l'Intel HD 5500, 30 → 41 i/s à 0,85 et 37 → 53 à 0,7. Les autres
    suspects ne coûtaient rien : lumières, brume, transparents, look, relief. Seuls les pixels comptent (0,5 → 57 i/s).
  - `lieu.js` : les photos sont rendues **telles quelles** (`toneMapped: false`, `fog: false`, couleur 0,96) avec le filtrage
    maximal de la carte (`moteur.anisoMax`). Les plaques nom-prix passent à 1024 px. **Le mur des créations** est fait d'affiches
    de 1,12 × 1,6 m (avant 0,9 × 1,25), en deux rangs de 0,3 à 1,9 m et de 2 à 3,6 m. `t.userData.centre` donne le centre de
    la photo (repères, toucher).
  - **`HD`** (lieu.js) : les 8 pièces les plus proches devant le visiteur (5 au téléphone, 2 en « basse ») reçoivent
    `img-hd/<nom>` (2048 px de haut), décodé par `createImageBitmap` et monté une texture par image. La texture est rendue
    quand la pièce sort du lot. `?sans-hd` pour comparer. La fiche (`boutique.js`, `imgFiche`) montre aussi la HD, avec un
    repli sur `img/`. La carte levée par Hillary aussi.
  - **`_outils/photos_hd.py`** fabrique `img-hd/` (ignoré par git) : Real-ESRGAN x4 (Hugging Face, `--sans-jeton` = le quota
    anonyme), ramené à 2048 px. ⚠️ **Les pièces sont DÉTOURÉES** : l'alpha est agrandi à part (sans lui, le fond devenait
    NOIR, vu sur capture). ⏳ **23 des 26 sont en Lanczos** (les deux quotas étaient épuisés le 02/12) : relancer
    `python monde/_outils/photos_hd.py --sans-jeton --refaire-lanczos`.
- **L'accueil guidé** (`guide`, lieu.js ; `deplacement.appeler(id, texte)` et `finAppel()`, socle) : 1,5 s après l'entrée,
  Hillary salue (« Bonne arrivée chez HILLARY M. STYL ! Avancez, s'il vous plaît : venez jusqu'au comptoir. »). Le cercle du
  comptoir bat, et son étiquette magenta « Venir au comptoir » flotte à 2,9 m, seule à l'écran. L'objectif dit « Venir au
  comptoir ». Au comptoir, elle dit quatre phrases (les cercles pour se déplacer, les points roses sur les robes, la fiche,
  le sac puis WhatsApp), puis l'objectif devient « Visiter : touchez une robe ». Elle dit **« vous »** ici (les mots de
  Mongazi) ; ses dialogues d'avant tutoient encore.
- **Mesures** (Intel HD 5500, 1440 × 900, navigateur de test avec la vraie carte) : 30 i/s avant, **55 i/s** après (finesse
  0,75 sur ce PC). ⚠️ Un onglet Chrome ouvert sur le salon en même temps fausse TOUT (deux rendus sur la même carte) : 0,25 à
  18 i/s, des arrêts d'une minute.
- **Pas en ligne** : `ACCORD.md` ne porte toujours que la parole de Mongazi. Lien local et téléphone sur le même Wi-Fi.

## ⚡⚡ ÉTAT DU 2026-11-16, 7 h · LE PLUS RÉCENT : LIRE CECI D'ABORD (tout ce qui suit cette section est l'histoire)

> Mongazi, 2026-11-16 : « METS TOUT EN MEMOIRE A LA LETTRE PRES. VAIS METTRE EN MEMOIRE ET FAIT CLEAR ».
> Cette section est complète à elle seule. Les sections « ÉTAT DU 2026-11-14 », « ÉTAT DU 2026-11-13 » et suivantes
> racontent ce qui a mené ici ; on ne les exécute pas.

### A · En arrivant, dans cet ordre

1. `git fetch` puis `git status -sb`. ⚠️ `python scripts/rapatrier.py` REFUSE tant que `.codex/hooks.json` est modifié :
   c'est l'installation d'Impeccable (crochets Codex), PAS notre travail. Ne jamais le commiter, ne jamais le défaire.
2. Relancer le serveur du salon en tâche de fond : `python monde/_servir.py --sans-construire`
   → `http://localhost:8765/lieux/hillary-m-styl/` (téléphone, même Wi-Fi : `http://192.168.100.203:8765/lieux/hillary-m-styl/`,
   adresse relevée le 2026-11-15 par `ipconfig`, elle peut changer).
   ⚠️ **Claude Code TUE ce serveur dès que la session est en pause et que la mémoire manque** (cinq fois les 15 et 16 novembre,
   message « stopped because the system is running low on memory »). Le relancer à chaque reprise. Pour l'en empêcher, il
   faudrait lancer Claude Code avec la variable `CLAUDE_CODE_DISABLE_BG_SHELL_PRESSURE_REAP=1` : décision de Mongazi, pas faite.
3. Lire `monde/A-FAIRE.md` § G (le nouveau cap), puis la section B ci-dessous.

### B · LE NOUVEAU CAP (Mongazi, 2026-11-16, ses mots exacts, fautes comprises)

> « deja les correctiona a faire les expositions sont ulta flou on ne voit pas tres bien les images les expos transformes les
> robes en 3d  lesgens pourront toucher et avoir les details et son images etc.. finalememnt il y ,aura juste hillary dans le
> salon et je vexu qu"lle est plus d'animation plus relle que nature et etre plus optimiser a la vente de ces  produit »
> puis « vas y », « continu ».

Cinq chantiers, dans SON ordre (suivi : `monde/A-FAIRE.md` § G) :

| | Chantier | État |
|---|---|---|
| **G1** | **La netteté des expositions** (« ultra floues, on ne voit pas très bien les images ») | ⏭️ **LA PROCHAINE ACTION, pas commencée** |
| G2 | **Hillary SEULE dans le salon** : plus de visiteuses | ⏳ |
| G3 | **Les robes en volume, touchables** : les détails, la fiche, sa vraie photo | ⏳ |
| G4 | **Hillary plus animée**, « plus réelle que nature » | ⏳ |
| G5 | **Hillary qui VEND** ses produits | ⏳ |

⚠️ **Ce cap remplace l'ordre des vagues de `monde/PROMPT-FABLE.md`** (vagues 4 « décor en splats », 5 « Maman en 3D »,
6 « la 3G », 7 « l'interface »). La consigne de Fable reste la LOI pour la qualité (barre « 100 000 dollars », 7 critères
notés sur des captures, aucune question, rien d'acheté, un seul travail lourd à la fois). **Maman en 3D devient inutile**
(G2 : plus de visiteuses). Le décor photographique (Marble) et la 3G restent à faire APRÈS G1 à G5.

### C · LA PROCHAINE ACTION EXACTE : G1, la netteté des expositions

Rien n'est écrit. **MESURER d'abord, corriger ensuite**, dans cet ordre :

1. **La résolution de rendu** (le suspect n° 1) : `monde/socle/moteur.js`, `PRESETS` : basse `dpr: 0.8`, moyenne `dpr: 1.0`,
   haute `dpr: 1.6`, et `dpr = Math.min(window.devicePixelRatio || 1, qualite.dpr)`. Un iPhone a un `devicePixelRatio` de 3 :
   en « moyenne » (tous les téléphones, et le PC de Mongazi), le salon est rendu au TIERS de la résolution de l'écran, puis
   agrandi : tout est flou, d'abord les photos et le texte des panneaux. Mesurer `__monde.moteur.renderer.getPixelRatio()`
   au format téléphone. Piste : un `dpr` qui MONTE (1,5 à 2) tant que la cadence tient ; `surveiller()` (moteur.js) redescend
   déjà d'un cran quand les images/s tombent.
2. **Les photos des pièces** : `monde/lieux/hillary-m-styl/img/` (fabriquées par `monde/_construire.py` depuis la vitrine
   d'Hillary, dossier ignoré par git) : mesurer leurs pixels et leur poids ; et le filtrage des textures des panneaux
   (« totems », `lieu.js`) : `anisotropy`, mipmaps. Piste : une version plus fine chargée APRÈS le premier écran.
3. **Les voiles de la vague 2** : brume `FogExp2` (0,012 le jour, 0,018 le soir), halo `UnrealBloomPass` (qualité haute),
   profondeur de champ `BokehPass` (haute, conversations seulement), faisceaux (`socle/faisceaux.js`) : vérifier qu'aucun ne
   voile un panneau. L'étalonnage (`LOOK`) n'adoucit rien.
4. Captures « avant/après » des panneaux DE PRÈS, au téléphone ET à l'ordinateur : `GL=gpu python
   monde/_outils/captures/voir_salon.py g1avant creations expo_g expo_d` (puis `g1apres`), les REGARDER, QC, commit.

### D · Ce qu'on sait déjà de G2 à G5

- **G2, Hillary seule.** Les visiteuses passent par : `visiteuses` et `creerPnj` (lieu.js, `socle/pnj.js`), leurs
  conversations `conversations(D, F)` et `dialoguesVisiteuses` (`lieux/hillary-m-styl/textes.js`), l'accroche de la vague D
  (Sènami filme sa mère à l'entrée), Afi qui aborde le visiteur (`pnj.aborder('afi', 'afi_course')`, lieu.js vers la ligne
  1242), les réactions au tonnerre (`TONNERRE`), leurs vidéos (`VIDEOS` dans lieu.js). **Décision proposée : ne RIEN
  supprimer** (la marche et les vidéos resserviront au 2e lieu, Grain d'Esthétique) ; un paramètre `?visiteuses` pour les
  revoir. ⚠️ Le QC porte sur Afi aux §§ 10 (le fondu attend son abordage), 11 (sa marche) et 12 (ses vidéos) : à adapter.
- **G3, les robes en volume, touchables.** Il y a : les 19 pièces (`donnees.js`, construit depuis la vitrine), leurs photos
  face et dos (`lieux/hillary-m-styl/img/`), les planches h1 et h2 (`_partage/immersive  store 3D/robes/robe-h1-face.jpg`,
  `robe-h2-face.jpg`, bijoux de h1 effacés), les consignes des 18 planches (`monde/PROMPTS-ROBES-3D.md`), l'outil image
  vers 3D `monde/_outils/en_3d.py` (TRELLIS.2, MIT, ZeroGPU ; `--deja-detoure` évite rembg). « Toucher et avoir les détails et
  son image » : la fiche (`.fiche`) existe et garde la VRAIE photo ; il faut la robe en volume sur son podium, qu'on touche,
  et un mode « examiner » (tourner autour, s'approcher). ⛔ **Un modèle 3D généré d'une pièce est VALIDÉ PAR HILLARY pièce
  par pièce avant toute mise en ligne** ; la fiche garde la vraie photo ; aucune pièce absente du catalogue.
- **G4, Hillary plus animée.** Elle a quatre vidéos (section F) ; en fabriquer d'autres avec `monde/_outils/en_video.py`
  depuis `_partage/immersive  store 3D/hillary/hillary-buste-repos.png` (idées : rire, montrer une robe à sa gauche ou à sa
  droite, plier un tissu, écrire dans un carnet, regarder son téléphone, dérouler le mètre ruban, accueillir de nouveau).
  Quota : 3 à 4 vidéos par jour sur le compte, quelques-unes de plus en anonyme (`--sans-jeton`). Puis les brancher dans
  `VIDEOS.hillary.sources` (lieu.js) et dans `voulue()` (`socle/perso-video.js`).
- **G5, Hillary qui vend.** Existent : `dialoguesHillary` (textes.js), `presenterCarte` (lieu.js : elle lève la carte du
  lookbook), le conseil (« Conseille-moi » → cérémonie), le sac qui se remplit, le cadran de commande en trois étapes,
  WhatsApp. À faire : quand le visiteur regarde ou touche une pièce, elle la commente ; elle propose, rassure (délais,
  sur-mesure, express, Mobile Money), mène au sac puis à la commande. ⛔ **Rien d'inventé** : les seuls faits sont ceux du
  catalogue (nom, prix, délais, express, mesures) et de la maison (`faits.json`, vide tant qu'Hillary n'a rien dit).

### E · Ce qui a été fait du 2026-11-14 au 2026-11-16 (commits sur `main`, dans l'ordre)

| Commit | Quoi | QC |
|---|---|---|
| `a4a22cc` | `monde/A-FAIRE.md` (la liste complète, Mongazi / Claude), consignes vidéo des personnages, départ d'Hillary, décor pour Marble | |
| `4dd7b7f` | **Le monde photographique** (Gaussian splat, Spark 2.4, `?monde=`, `?calage`) ; le saut du fondu attend l'écran noir ; deux faux rouges du QC réparés | 58/58 |
| `4ee9453` | **La marche qui ne glisse plus** (patinage 34 → 9 cm/s) | 59/59 |
| `c9f3c02`, `3f96a89` | La consigne pour Fable (`monde/PROMPT-FABLE.md`) ; pistes GEM-X, Lyra, SHARP | |
| `9db7a3b`, `bd141a3` | **Vague 1 : les quatre personnages en vidéo** (Hillary en buste à son comptoir, en permanence) | 62/62 |
| `10c3abc`, `0a49568` | **Vague 2 : le rendu** (étalonnage de film pour toutes les qualités, vignettage, faisceaux et poussière, brume, soir plus tamisé, **le soleil qui entre par la vitrine**) | 66/66 |
| `5ea69a0` | **Vague 3 : les matières** (vrais imprimés wax sur les tissus du décor, velours, laiton, enduit ; seconde vidéo de parole d'Hillary) | 67/67 |
| `defc888` | **Vague 6, première partie : la 3G** (vidéos légères au téléphone, chargées à la demande) ; le nouveau cap inscrit | **68/68** |
| (ce commit) | La mémoire « à la lettre près » | |

Les notes honnêtes (sur 10, vague 2) : lumière 7 à 7,5 · étalonnage 7,5 à 8 · « waouh » 6,5 à 7. **Le seuil de 8 n'est pas
atteint partout** ; ce qui retient : le décor en boîtes, les robes en photos sur des panneaux, les expositions floues (G1).

### F · Les vidéos des personnages : elles ne sont PAS dans git, voici comment tout refaire

Elles vivent dans `monde/lieux/hillary-m-styl/personnages/<prénom>/video-<nom>.mp4` + `.json` + `-tel.mp4` (ignorés par
git : Hillary est une personne réelle, le dépôt est public). Les sources sont dans `_partage/immersive  store 3D/` (ignoré).
⚠️ Dans un dossier de travail passé à `monter_video.py`, écrire le chemin **`C:/Users/...`**, jamais `/c/Users/...` (il ne
le trouve pas).

```bash
P="_partage/immersive  store 3D/personnages"; O=monde/lieux/hillary-m-styl/personnages; V=monde/_outils/perso_video.py
# Afi (« écouter » = le passage de 3 s au visage le plus calme de « parler », rejoué à 0,85)
python $V "$P/afi/videos/afi-parler.mp4" $O/afi/video-parler --fin 7.6 --garder          # note le dossier de travail
python $V "$P/afi/videos/afi-parler.mp4" $O/afi/video-ecouter --fin 7.6 --calme 3 --vitesse 0.85 --reprendre <ce dossier>
# Sènami (coupure de sa vidéo « parler » à 7,6 s)
python $V "$P/senami/videos/senami-parler.mp4" $O/senami/video-parler --fin 7.5
python $V "$P/senami/videos/senami-ecouter.mp4" $O/senami/video-ecouter --fin 7.85 --pas 2
# Maman (« écouter » choisi À L'ŒIL : mains jointes, elle sourit)
python $V "$P/maman/videos/maman-parler.mp4" $O/maman/video-parler --fin 7.85 --garder
python $V "$P/maman/videos/maman-parler.mp4" $O/maman/video-ecouter --fin 7.85 --plage 4.8-7.4 --vitesse 0.85 --reprendre <ce dossier>
# Hillary (en buste, détourage par la couleur du fond)
H="_partage/immersive  store 3D/hillary/videos"; C="--fond-uni --buste 1.18 --tete-m 1.68 --hauteur 832"; T="C:/Users/USER/AppData/Local/Temp"
mkdir -p "$T/hms_calme" "$T/hms_vie" "$T/hms_salut"
python $V "$H/hillary-ecouter-boucle.mp4" $O/hillary/_calme $C --boucle directe --reprendre "$T/hms_calme"
python $V "$H/hillary-ecouter-2.mp4" $O/hillary/_vie $C --boucle directe --reprendre "$T/hms_vie"
python $V "$H/hillary-accueillir.mp4" $O/hillary/_salut $C --boucle directe --reprendre "$T/hms_salut"
python $V "$H/hillary-parler.mp4" $O/hillary/video-parler $C --fin 4.55 --boucle allerretour
python $V "$H/hillary-conseiller.mp4" $O/hillary/video-parler-2 $C --boucle allerretour
python monde/_outils/monter_video.py $O/hillary/video-ecouter --modele $O/hillary/_calme.json "$T/hms_calme:0-80" "$T/hms_calme:0-80" "$T/hms_vie:0-64" "$T/hms_vie:63-1" "$T/hms_calme:0-80"
python monde/_outils/monter_video.py $O/hillary/video-saluer --modele $O/hillary/_salut.json --une-fois "$T/hms_salut:0-64"
rm -f $O/hillary/_calme.* $O/hillary/_vie.* $O/hillary/_salut.*
# les versions légères pour le téléphone (11,6 → 4,7 Mo)
python monde/_outils/alleger_videos.py
```

**Comment les vidéos d'Hillary ont été fabriquées** (Wan 2.2, gratuit, `monde/_outils/en_video.py`), consignes exactes dans
`monde/lieux/hillary-m-styl/personnages/CONSIGNES.md`, section « HILLARY : SES VIDÉOS FAITES PAR WAN 2.2 ».

### G · La carte du code ajoutée les 14, 15 et 16 novembre

- `socle/monde-photo.js` (+ `socle/vendor/spark/`, Spark 2.4.0, MIT) : un monde en Gaussian splat (`?monde=<.spz>`,
  `?calage` = le pupitre, M = comparer) remplace le décor du dedans, en fondu, après le premier écran. Essayé avec un monde
  d'exemple (500 000 points, `monde/_cuisson/essai-monde.spz`, ignoré par git).
- `socle/perso-video.js` : le personnage-vidéo (couleur à gauche, opacité à droite, H.264 ; fondu entre vidéos ; salut joué
  une fois ; plusieurs vidéos « parler » qui alternent ; version légère `-tel.mp4` hors qualité haute ; la vidéo est LANCÉE,
  jamais attendue ; `etat.charge`).
- `socle/faisceaux.js` (cônes visibles + poussière, s'effacent près du visiteur) · `socle/soleil-vitrine.js` (le soleil
  projeté par chaque ouverture de la façade) · `socle/ressources/wax/` (8 imprimés originaux, 344 Ko, `LICENCE.md`).
- `socle/moteur.js` : `LOOK` (AgX + look dans `CustomToneMapping`, `?sans-look`), vignettage `.vignette-film`,
  `composition()`. `socle/ciel.js` : `capFacade` (degrés de boussole ; l'azimut de Meeus part du SUD). `socle/matieres.js` :
  `bruitDoux`, `relief()` (`?sans-relief`), `chargerWaxPhotos`, `etatWax`, velours à sheen. `socle/pnj.js` : `MARCHE`,
  `pasDeCote`, `pousser`, `envoyer()`. `socle/habiller.js` : `mesurerMarche`, `perso.modele3d`. `socle/deplacement.js` : le
  fondu attend `transitionend`.
- `lieux/hillary-m-styl/lieu.js` : `VIDEOS` + `creerVideo` (Hillary `toujours`, les visiteuses à la demande), brume,
  `faisceauxVus`, `soleilVitrine` (`capFacade: 215`, façade au sud-ouest), `TAMISE` 0,34, exposition du soir 0,92 et −10 %
  quand le soleil entre, `nuitCuite` déclaré AVANT la brume, `chargerWaxPhotos` dans `embellir()`.
- Outils : `_outils/perso_video.py` (`--fond-uni --buste --calme --plage --pas --reprendre --garder --vitesse`),
  `monter_video.py`, `en_video.py`, `alleger_videos.py`, `mesurer_marche.py`, `mesurer.py` (`CAS="tel:moyenne"`,
  `EXTRA="&sans-relief"`), `en_3d.py` (`--deja-detoure`) ; captures : `voir_perso_video.py` (`--nuit --tel --ordi`),
  `voir_soleil.py`, `voir_salon.py` (`GL=gpu`, `EXTRA`, capture de 2 min).
- `_qc.py` : **68 contrôles**. `toucher_dialogue()` (la fiche peut s'ouvrir par-dessus), le fondu jugé à l'opacité réelle,
  § 11 la marche, § 12 les vidéos (Sènami pas chargée avant qu'on lui parle ; Afi retenue = vidéo, relâchée = 3D), § 13 le
  rendu, § 14 le soleil à 16 h, § 15 les imprimés.
- Apprentissages : `_memoire/apprentissages/2026-11-14-marche-qui-ne-glisse-pas.md`, `2026-11-14-personnage-video.md`,
  `2026-11-15-rendu-film-sans-passe.md`.

### H · Les pièges de ces jours-ci (en plus des apprentissages)

- **Claude Code tue les tâches de fond** quand la session est en pause et que la mémoire manque : le serveur (5 fois), deux
  détourages. Un détourage long se lance en tâche de fond, mais il faut rester actif.
- **rembg prend 6 à 10 s par image** quand la mémoire manque (1,6 Go) : pour un buste de studio, `--fond-uni` (0,25 s).
- **Une capture en qualité haute, le soir, dépasse 30 s** sur ce PC (`timeout=120000`).
- **La cadence mesurée varie de 28 à 44 i/s** d'un essai à l'autre sur ce PC : `mesurer.py` ne distingue pas un écart de 20 %.
- **Le quota ZeroGPU** : le compte a quelques minutes de carte graphique par jour (« 180s requested vs. 109s left » ;
  le message dit que PRO en donne 40 min) ; une vidéo Wan de 5 s en réserve 100 à 180 s (moins avec `--etapes 4`) ; le
  quota anonyme (`--sans-jeton`) est compté à part. Le 2026-11-15 au soir, le quota anonyme restant ne suffisait plus pour
  TRELLIS (« 120s requested vs. 89s left »).
- **Le filtre de Cloudflare Workers AI** a refusé un prompt d'imprimé (« NSFW » sur des losanges bruns) : reformuler.
- **`.codex/hooks.json` modifié** par Impeccable : il bloque `rapatrier.py`, ne pas y toucher.

### I · Treg (Mongazi, 2026-11-15 : « utilise un agent qui va analyser Treg… qu'on l'intègre à nos travaux »)

Rapport complet : **`_knowledge/treg-decortique.md`** (lecture seule, dépôt lu au commit `6ffe8df712` du 15 novembre).
**Verdict : ne pas intégrer maintenant.** C'est un proxy à clés + un catalogue d'API payées à l'appel (licence « Apache 2.0
+ termes additionnels », PAS de l'AGPL : interdit de l'offrir en service à des tiers) ; **rien en image vers 3D ni en monde
en splats** (nos deux vrais manques) ; paiement par **Stripe (carte)**, 1 $ offert puis recharge de 10 $ minimum ; **le
service hébergé a été compromis le 23 octobre 2026** (post-mortem non publié). Essai possible, borné au dollar offert, si
Mongazi le décide (compte dédié, sans carte, serveur MCP seul, un clip comparé à Wan 2.2). L'agent a été coupé trois fois par
les limites d'utilisation ; son rapport est complet.

### J · Les modèles et la signature des commits

Le 2026-11-16, la limite de Fable était atteinte (jusqu'au 22 novembre à 12 h) : Mongazi a passé Claude Code sur
**Opus 5.5**, par défaut pour les nouvelles sessions. Les commits se signent `Co-Authored-By: Claude Opus 5.5
<noreply@anthropic.com>` (suivre le rappel de signature de la session).

### K · Ce qui attend Mongazi (rien ne bloque G1)

- Regarder et juger : la ressemblance d'Hillary dans ses vidéos (envoyée le 2026-11-15), les planches des vagues.
- Avant toute mise en ligne : **une preuve écrite de l'accord d'Hillary** dans `_partage/immersive  store 3D/hillary/`
  (`ACCORD.md` ne porte que sa parole à lui) ; **la validation de chaque robe 3D par Hillary**.
- À trancher : Marble (A1 à A3 de `A-FAIRE.md`), un essai Treg ou non, la variable qui empêche Claude Code de tuer le serveur.

---

# L'HISTOIRE (sections écrites avant le 2026-11-16)

## 0 · En arrivant, dans cet ordre

1. `python scripts/rapatrier.py` (règle du dépôt), puis `git pull` si `main` est en retard.
2. **Relancer le serveur du salon en tâche de fond** (Mongazi le voyait tourner « en bas ») :
   `python monde/_servir.py --sans-construire` → `http://localhost:8765/lieux/hillary-m-styl/`.
   Au téléphone, sur le même Wi-Fi : `http://192.168.100.203:8765/lieux/hillary-m-styl/` (adresse
   relevée le 2026-11-13, elle peut changer : `ipconfig`). Sans `--sans-construire` si `plan.json`
   ou le catalogue d'Hillary a changé (il reconstruit d'abord).
3. **Regarder ce que Mongazi a déposé** dans `_partage\immersive  store 3D\` (deux espaces entre
   « immersive » et « store ») et le **ranger** comme le 2026-11-13 : `personnages\<prénom>\` (image,
   `videos\`), `hillary\`, `robes\`, `salon\`. **Tout arrivage s'inscrit dans `monde/ARRIVEES.md`**
   (rangement + analyse). ⚡ **2026-11-13 après-midi : 24 fichiers reçus et analysés** (nouvelle Afi,
   Sènami, Maman, Hillary en pose A, 9 vidéos, planches h1 et h2 + une pièce inconnue, 8 vues du salon) ;
   ⏸️ **Mongazi : ne rien intégrer**, il finit les plans et dira « intègre ».
4. Puis **la prochaine action exacte** (section 4).

⚠️ **Plus aucune tâche Epic ou Unreal à relancer** : Epic et Unreal sont **désinstallés** le
2026-11-12 (19 h 59), dossiers supprimés, vérifié le 2026-11-13 (`C:\Program Files\Epic Games`
n'existe plus). `C:` a 43 Go libres, `D:` 59 Go.

## 1 · Où on en est, en une phrase

Le salon 3D d'HILLARY M. STYL **tourne en local et se joue de bout en bout** (on arrive DEHORS face
à son enseigne, « Entrer », visiteuses, Hillary au comptoir, conseil, fiche, sac, commande en trois
étapes, WhatsApp), avec une **interface en verre** relue par Impeccable (« ship », `DESIGN.md`), un
**salon tamisé** avec musique, une **ouverture cinéma**, **Afi en vraie 3D animée** et des
**conversations mises en scène** (cadrage, profondeur de champ, caméra qui suit). **Les trois autres
personnages sont encore des silhouettes de maquette.** **Rien n'est en ligne.** QC **52/52**.

## 2 · La méthode imposée par Mongazi (2026-11-12, nuit)

- On suit **`monde/AUDIT-JEU-VIDEO.md` vague par vague** : « fais-les par vagues, mets toute ton
  énergie et tes compétences dans une à la fois, et ne passe pas à une autre tant que celle sur
  laquelle tu es n'est pas à 100 % » ; « tu as champ libre, utilise tous les moyens possibles ».
- **Seule exception, donnée par lui** : quand une vague attend un apport de sa part, « en attendant
  tu peux enchaîner avec le prochain » (c'est ainsi que la vague 3 a été faite pendant que la vague 2
  attend la 3D de Sènami et de sa mère).
- **Une vague n'est finie que si** : QC `python monde/_qc.py` à **52/52** (ou plus, si on ajoute des
  contrôles) · captures **regardées** au téléphone (390) et à l'ordinateur (1440, `?qualite=haute`) ·
  section « Avancement » de `AUDIT-JEU-VIDEO.md`, `VAGUES.md` et cette page à jour · commit + push sur
  `main`.
- **L'objectif** : « ressembler à GTA 6 et Call of Duty à 200 % », une immersion « qui vaut 20 000 €
  minimum », et **faire ACHETER** (chaque choix se juge à « est-ce que ça donne envie d'acheter ? »).
  Le succès principal : un commerçant qui signe. Un enfant de 5 ans doit savoir s'en servir ; rien ne
  remplit l'écran.

## 3 · L'avancement des vagues de l'audit (état exact au 2026-11-13, matin)

| Vague | État | Commit | Fait | Reste |
|---|---|---|---|---|
| **1 · L'ouverture cinéma** | ✅ 100 % | `bcfc59e` | travelling de la rue au trottoir (7,5 s, attend que le salon soit chargé), immeuble au-dessus avec fenêtres aux rideaux éclairés le soir, ciel jour/nuit, façade anthracite, enseigne lumineuse (logo détouré), filet sous le linteau, portes vitrées qui coulissent, musique qui monte, projecteurs un à un, Afi qui attend 5 s puis s'arrête à 1,60 m | rien |
| **2 · Des personnages qui vivent** | 🟡 partielle | `b271315` | **Afi** : 13 FBX, variantes (`parler`/`parler-2`, `attendre`/`attendre-2`), `demarrer`/`arreter` joués une fois, pieds qui piétinent quand elle pivote, regard cou 35 % + tête 50 %, geste qui change toutes les 5 à 8 s en parlant, 9 à 14 s en attente | 🙋 **Sènami et Maman en 3D** (Mongazi les génère) · 🙋 **Hillary** (photos + accord) · ⛔ clignements impossibles sur un modèle TRELLIS (pas de visage riggé ; il faudrait un visage à blend shapes, MPFB2/MakeHuman) · non faits : IK des pieds, os ressorts (jupes, boubou, gele), peau délitée, gestes de métier · allègement d'Afi (88 000 sommets) → vague 4 |
| **3 · La mise en scène des conversations** | ✅ 100 % | `f7d60aa` | voir le détail juste en dessous | rien |
| **4 · La chaîne d'assets pour la 3G** | ⏭️ **LA PROCHAINE** | | | tout (section 4) |
| **5 · La lumière cuite dans Blender** | ⏳ | `8137808` (export) | le décor s'exporte : `python monde/_outils/exporter_decor.py` → `monde/_cuisson/salon-decor.glb` (116 objets nommés `decor-N`, 3 lampes ; dossier ignoré par git) | `cuire.py` à écrire, cartes de lumière à recharger |
| **6 · Les robes en 3D et le mode « examiner »** | ⏳ 🙋 | | | attend les 18 planches (`PROMPTS-ROBES-3D.md`) |
| **7 · La vraie rue et la voix d'Hillary** | ⏳ 🙋 | | | attend la vidéo d'une rue de Cotonou et l'accord d'Hillary |

### Le détail de la vague 3 (pour ne rien refaire)

- **Profondeur de champ** : `BokehPass` de three.js r180, copié dans `socle/vendor/three/addons/postprocessing/BokehPass.js`
  et `shaders/BokehShader.js` (source : `_studio-video/node_modules/three/examples/jsm/`). Monté dans
  `socle/moteur.js` en qualité « haute » seulement (`qualite.cinema`), **éteint hors dialogue**, API
  `moteur.flou(actif, distance)`. Réglage **`aperture: 0.0018, maxblur: 0.0055`**. ⚠️ À `0.009` le
  disque très clair d'un podium « bavait » sur les jambes d'Afi : ce flou ne gère pas l'occlusion.
- **Cadrage selon la distance et la largeur d'écran** (`socle/dialogue.js`, `montrer()`) :
  `enHauteur = 2·atan(0,6/d)` (de la taille à la tête), `enLargeur = 2·atan(tan(atan(0,55/d))/aspect)`
  (1,10 m de large, indispensable en portrait), `fov = min(base − 4, max(base × 0,55, max(enHauteur, enLargeur)))`,
  puis `deplacement.cadrer(fov, d)` (resserre le champ ET met au point à `d`).
- **La caméra SUIT la tête de celle qui parle à chaque image** : `deplacement.suivre(f)` (`socle/deplacement.js`),
  `f` = l'os de la tête moins 20 cm. ⚠️ La viser une seule fois ne suffisait pas : selon le trajet, une
  orientation arrivée après coup laissait la caméra sur les hanches d'Afi (tangage −0,47 au lieu de
  −0,20, tête coupée). `cinema(false)` remet à zéro le cadre, le suivi et le flou.
- **Le souffle de la caméra au repos** : 0,0016 / 0,0013 / 0,0008 rad sur tangage, lacet, roulis.
- **L'oratrice tenue à 1,30 m** du visiteur ; les autres visiteuses **écartées de la ligne de regard**
  (`socle/pnj.js` : si une autre est entre la caméra et l'oratrice, k ∈ ]0 ; 0,98[ et à moins de 0,9 m
  de la ligne, elle est poussée de côté de `min(0,9 − dd, dt × 0,9)`). Celle qui marche reste à 0,65 m
  des autres ; distance minimale au visiteur : 1,3 m (`joueur`), 0 (`retenue`), 0,85 sinon.
- **Une lumière de face** portée par la caméra (`lieu.js`) : `SpotLight(0xfff0dd, …, 6, 0.55, 1, 2)`,
  décalée de (0,35 ; 0,25 ; 0) dans le repère de la caméra, visant la tête de l'oratrice, **intensité
  2,4** (à 7 elle brûlait le manteau crème d'Afi), fondu en `exp(−dt × 3)`.
- **Preuves** : `monde/_vues/ordi-scene-afi.png`, `tel-scene-afi.png`, `ordi-scene-hillary.png`,
  `tel-scene-hillary.png` (filmées par `monde/_outils/captures/filmer_dialogue.py`, **par le vrai
  parcours** : toucher Afi, s'approcher, options, « Parler »).

## ⚡ ÉTAT DU 2026-11-14 (le plus récent : lire d'abord)

- ✅ **2026-11-15, 18 h 30 : VAGUE 3 FAITE (la vie et les matières), QC 67/67.** Vrais imprimés wax sur les rouleaux
  (`socle/ressources/wax/`, `chargerWaxPhotos` dans `socle/matieres.js`), velours, laiton, grain d'enduit ; Hillary a
  4 vidéos (écouter, parler, parler-2, saluer). **La suite, dans l'ordre : (4) le décor photographique sans payer (seule
  piste à licence commerciale : NVIDIA Lyra 1.0, lourd) ; (5) Maman en 3D dès que le quota ZeroGPU revient (vers minuit :
  `python monde/_outils/en_3d.py "<maman>/maman-face-47ans-detoure.png" --sortie "<maman>/maman-3d.glb" --faces 100000
  --deja-detoure`) ; (6) la 3G (33 Mo chargés, dont 11 Mo de vidéos : les charger à la demande) ; (7) l'interface.**

- ✅ **2026-11-15, 14 h : VAGUE 2 FAITE (le rendu), QC 66/66.** Étalonnage de film pour toutes les qualités (`LOOK` dans
  `socle/moteur.js`, `?sans-look` pour comparer), vignettage, faisceaux + poussière (`socle/faisceaux.js`), brume,
  soir plus tamisé, **soleil par la vitrine** (`socle/soleil-vitrine.js`, façade au sud-ouest : `capFacade: 215`).
  Notes honnêtes : 7 à 8 selon le critère, pas 8 partout. **La suite : vague 3 (la vie et les matières), brouillon
  `monde/_brouillons/vague3_matieres.py`.** ⚠️ Le serveur est coupé par Claude Code dès que la session est en pause
  (mémoire) : le relancer en arrivant.

- ✅ **2026-11-15, 9 h : VAGUE 1 FINIE (les personnages en vidéo), QC 62/62.** Hillary en vidéo permanente à son
  comptoir, Afi, Sènami et Maman en vidéo quand on leur parle ; regardé au téléphone (jour, nuit) et à l'ordinateur.
  Le défaut « Hillary pas prête » venait de l'attente de `loadeddata` : la vidéo est maintenant LANCÉE, jamais
  attendue. **La suite : vague 2 (le rendu), brouillon dans `monde/_brouillons/vague2_patch.py`.**

- 🔴 **2026-11-15, 1 h : ARRÊT SUR LIMITE D'UTILISATION, vague 1 presque finie.** Les vidéos des QUATRE personnages
  sont prêtes sur le disque (hors git) : Hillary (`personnages/hillary/` : écouter 23 s, parler, saluer ; Wan 2.2
  gratuit par `_outils/en_video.py`, détourage par la couleur `perso_video.py --fond-uni --buste 1.18`, montage
  `monter_video.py`), Afi, Sènami, Maman (parler + écouter). Hillary est branchée EN VIDÉO PERMANENTE à son comptoir
  (`VIDEOS.hillary.toujours`), fondu entre vidéos, salut joué une fois. Accord d'Hillary : `_partage/…/hillary/ACCORD.md`.
  ⛔ **PAS FAIT** : regarder les planches (`python monde/_outils/captures/voir_perso_video.py`, puis `--nuit`),
  **rejouer le QC** (`python monde/_qc.py`, le § 12 est neuf, jamais joué), vérifier la place d'Hillary derrière le
  comptoir. ⚠️ Deux captures sur trois ont vu la vidéo d'Hillary « pas prête » (intermittent, cause non trouvée).
  Quota ZeroGPU du compte épuisé jusqu'au 2026-11-15 vers minuit ; le quota anonyme (`--sans-jeton`) marchait encore.

- 🔴 **2026-11-14, 15 h : MONGAZI A COLLÉ LA CONSIGNE `PROMPT-FABLE.md` DANS CETTE SESSION** : elle fait loi (qualité
  « 100 000 dollars », vrai salon de couture, 7 critères notés sur des captures, vagues 1 à 7 dans l'ordre, aucune
  question, rien d'acheté, un seul travail lourd à la fois). Puis : « ne plafonne pas à GTA 2001, monte à GTA 2026 ».
- ✅ Faits et poussés : monde photographique (Spark), QC sans faux rouges, la marche (patinage 34 → 9 cm/s).
- 🔨 **Vague 1, les personnages-vidéo** : Afi FAITE (parler 1,3 Mo + écouter 0,4 Mo tiré du passage calme ; planches
  `_vues/video-contre-3d.jpg` et `-nuit.jpg`) ; **Sènami (parler, écouter) et Maman (parler) en détourage** (≈ 6 à
  10 s par image sur ce PC), Maman « écouter » à tirer ensuite de ses masques (`perso_video.py --calme 3 --vitesse 0.85
  --reprendre <dossier>`). Restent : captures des trois, QC avec le contrôle neuf (§ 12 de `_qc.py`), commit.
- 📝 **Brouillons prêts, PAS appliqués** : `monde/_brouillons/` (vague 2 : étalonnage dans le tone mapping, vignettage,
  faisceaux visibles + poussière ; vague 3 : matières vraies).

- 🔴 **2026-11-14, après-midi : LA LISTE COMPLÈTE, qui fait quoi, est dans `monde/A-FAIRE.md`** (Mongazi : « liste absolument tout »). Direction : décor en monde photographique (Spark, `socle/monde-photo.js`, non commité au moment de la coupure de courant), **personnages en conversation = ses vidéos détourées** (consignes neuves : `personnages/CONSIGNES.md`, « LES PERSONNAGES EN VIDÉO »), marche refaite dans le code. ⚠️ Le QC cale deux fois (la fiche recouvre un bouton) : à réparer avant de commiter le monde photographique.

- ✅ **R9, la densité** : 25 objets de vie dans l'atelier et au comptoir (détail : `REALISME.md`, ligne R9). Matières
  partagées, et `fusionnerDecor()` réunit aussi les objets marqués `fondre` (par matière ; les unis en UN maillage à
  couleurs par sommet) : **+13 appels de dessin** seulement. QC 53/53 (un contrôle rouge au 1er passage, non
  identifié, vert au 2e). Regardés : ordinateur de jour, téléphone de nuit. ⏳ pas encore dans la lumière cuite.
- ⛔ **Maman Sènami en 3D : quota ZeroGPU épuisé** le 2026-11-14 à 2 h (compte : « 0 s left » ; anonyme : « try again in
  14:08:40 », donc vers 16 h 20). Détourage déjà fait : `_partage/immersive  store 3D/personnages/maman/maman-face-47ans-detoure.png`.
  Relancer : `python monde/_outils/en_3d.py "<dossier maman>/maman-face-47ans.jpg" --sortie "<dossier maman>/maman-3d.glb" --faces 100000 --detourer-ici` (puis `--sans-jeton`).
- ✅ **Vagues A à E de la référence faites** (`ANALYSE-VIDEO-REFERENCE.md` § 12), QC 58/58, commits `7ee3d98` → `2f04a93`.
- 🔴 **LA PROCHAINE ACTION (Mongazi, 2026-11-14) : L'IMAGE, plus le comportement.** « c'est limite comme un GTA de 2001 ».
  Il a choisi la voie **« Monde 3D généré par IA »** : un monde en Gaussian splat (World Labs Marble ou équivalent) généré
  depuis ses vues du salon (`_partage/immersive  store 3D/salon/*.jpg`), affiché par **Spark** (MIT, three.js ≥ r180 ; le
  socle est en r180), personnages, pièces et commande PAR-DESSUS. 🙋 **Lui** : compte gratuit Marble (4 essais, sans droits
  commerciaux) pour JUGER la qualité ; si oui, Pro 35 $/mois (droits commerciaux, carte bancaire : sa décision). ⚠️ Le poids
  d'un monde (dizaines de Mo ?) contre la règle 3G : à MESURER sur le premier export.
- (fait) « REA ce qui est possible de prendre et d'ajouter à 100 % » (Mongazi, vidéo *Call of
  Duty*). REA refuse les vidéos ; on part de `ANALYSE-VIDEO-REFERENCE.md` § 9 : pour chaque procédé P1 à P52 marqué
  « oui » ou « à adapter », vérifier dans le code s'il existe, et construire ce qui manque, un à la fois.

## ⚡ ÉTAT DU 2026-11-13, 17 h 30

**L'INTÉGRATION de ses 24 assets** (`ARRIVEES.md`, `VAGUES.md` « L'INTÉGRATION ») · **objectif `/goal` de Mongazi :
« ne t'arrête pas tant que ça ne vaut pas 20 000 € et 100 % », « comme GTA 6 », « le maximum d'images/s ».**
- ✅ **I1 la pièce de ses images** (non commitée avant ce point, voir le commit du jour) : crème, coupole OVALE
  (`plan.json` dome rx 5,4 / rz 3,5 / creux 0,5) à gorge dorée + couronne de 14 spots, comptoir bois blond
  cannelé (`M.cannele`, carte de normales) au plateau de pierre, arche rétroéclairée au logo (`plan.logo` y 2,32
  largeur 1,9), portant doré à coupons de wax, sol crème poli ; jour clair / soir tamisé (`TAMISE` 0,45, halo
  `reglerHalo(force, seuil)` limité aux lampes) ; **cuisson refaite 2048** (39 lampes, 19 min, exportée à 14 h =
  lampes pleines) ; **R6 le sol qui reflète au téléphone** = miroir par l'œil reflété (`poserRefletSol`) ;
  visiteuses écartées de la ligne de regard vers Hillary au comptoir (`pnj.reglages.foyer`). QC **53/53**.
- 🔨 **I2 personnages** : **nouvelle Afi** (TRELLIS.2 → `alleger_perso.py` 40 000 tri, texture 2048 → Mixamo
  → `personnages/afi/afi29-attendre.fbx`) et **Sènami** (Mixamo ÉCHOUE sur ses tresses, 5 essais → **plan B
  `_outils/transferer_squelette.py`** : le squelette d'Afi, poids recopiés → `personnages/senami/senami-attendre.fbx`)
  **sont dans le salon, visibles et animées**, avec les 12 gestes d'Afi (`habiller({ gestes })`, échelle du
  bassin lue sur la 1re image d'« attendre », PAS sur la pose de repos : elle rendait le corps invisible, 1,76 m
  sous le sol). Vu dans Chrome. ⏳ **Maman et Hillary** : quota ZeroGPU épuisé (compte ET anonyme), retenter
  le 2026-11-14 (`en_3d.py … --faces 100000`, `--sans-jeton` en secours). ⛔ Hillary : **son accord écrit** d'abord.
- ⏳ **Ce qui reste, dans l'ordre** : regarder Afi/Sènami de près (visage d'Afi sombre et peu détaillé, talons
  inventés) · Maman (même chaîne que Sènami) · robes h1/h2 en 3D (`robes/robe-h1-face.jpg`, `robe-h2-face.jpg`,
  bijoux de h1 déjà effacés) · **R14 mesure** (`_outils/mesurer.py` écrit : tel 57 i/s immobile, **28 en
  marchant** à expliquer ; qualité haute 6-13 i/s ici ; **25 Mo** au téléphone, dont l'ancienne
  `afi-attendre.fbx` 5,8 Mo qui ne sert plus que de repli) · captures 390/1440 jour+nuit · commit.
- ✅ **R14, 1er gain (17 h 45)** : `fusionnerDecor()` fond le décor fixe cuit par matière (179 pièces → 11), originaux
  cachés mais touchables : **232 → 124 appels de dessin, 21 → 30 i/s dans Chrome** sur ce PC, image identique,
  QC 53/53. `?sans-fusion` pour comparer. Prochains leviers : les 28 i/s en marchant, les personnages (40 000
  triangles chacun) en basse qualité, les 44 matières « Basic + map + transparente » (affiches, étiquettes).
- ✅ **R14, 2e gain** : les étiquettes (`reperes.js`, `deplacement.js`) n'écrivent plus que ce qui change et ne
  mesurent plus leur largeur à chaque image (lectures forcées de mise en page) : **en marchant, 28 → 40 i/s**
  au téléphone (Playwright), immobile 60 (plafond de l'écran). QC 53/53. `mesure-apres.json` dans `_vues/`.
- ⛔ **MONGAZI (18 h) : « les visages sont catastrophiques », « qualité très basse », « chargement » aussi.**
  PROCHAINE ACTION : `_outils/projeter_visage.py` (Blender : projeter l'image d'origine de face sur la tête,
  cuire dans la texture du modèle allégé, puis refaire le FBX : Afi par Mixamo-déjà-fait → retransférer
  le squelette avec `transferer_squelette.py` en donneur = `afi29-attendre.fbx`). Puis chargement (GLB
  meshopt + KTX2), puis qualité d'image. Accord d'Hillary : donné (« elle m'a accordé son accord »).
- ✅ **LES VISAGES, 1re réponse (18 h 45)** : `_outils/projeter_visage.py` (Blender : correspondance texel ← pixel de
  la photo, de face, centrée sur la TÊTE) puis `_outils/appliquer_visage.py` (Python pur : mélange sur la texture
  d'origine extraite du .glb ; ⚠️ écrire l'image depuis Blender la rendait toute verte) → `afi29-peau.jpg`,
  `senami-peau.jpg`, posées par `habiller({ texture })`. Vu dans Chrome : yeux, nez, lèvres de la photo, nets.
  Reste une tache claire sur une joue de Sènami. **Le vrai saut = têtes MPFB2** (yeux, clignements, bouche) :
  demander l'accord de Mongazi pour télécharger le module (~100 Mo).
- Mongazi (18 h 30) : « pour ces 4 points, peux-tu les faire ? » → oui : têtes, densité, robes 3D, moins d'interface.
- Port USB de Mongazi : le contrôleur USB 3.0 Intel (PCI 9CB1) n'est plus vu du tout ; conseillé : vidange
  complète (15 s sans chargeur), puis BIOS (Échap, F10). Rien modifié.
- Outils neufs : `alleger_perso.py`, `transferer_squelette.py`, `mesurer.py`, `captures/voir_salon.py`,
  `captures/voir_personnages.py` ; `en_3d.py --sans-jeton`.

## 4 · LA PROCHAINE ACTION EXACTE : la vague 4, la chaîne d'assets pour la 3G

> ✅ **2026-11-13, 11 h : R1 (LA LUMIÈRE CUITE) FAITE** (QC 53/53, regardée dans Chrome ; détail dans
> `REALISME.md`). ✅ R2 (ombres de contact) fait aussi. **Prochaine action : R6, le sol qui reflète au
> téléphone aussi** (le miroir `Reflector` n'existe qu'en qualité haute), puis R5 (le plafond de l'étalon).
> **LE PLAN DE R6, décidé, rien d'écrit encore** (2026-11-13, 11 h 30) : aux qualités `moyenne` et `basse`,
> une **photo à 360° du salon prise UNE fois** au chargement (après `appliquerCuisson()` dans `embellir()`),
> avec `THREE.CubeCamera` + `WebGLCubeRenderTarget(256)` au centre de la pièce vers 1,5 m de haut, **sol,
> personnages et repères masqués pendant la prise**, posée en `M.sol.envMap` ; et une **correction de
> parallaxe en boîte** (le reflet projeté sur les vrais murs) par `onBeforeCompile` : un `varying` de
> position monde dans le vertex shader, et dans `getIBLRadiance` (three r180, chunk
> `envmap_physical_pars_fragment`) juste après la ligne
> `reflectVec = inverseTransformDirection( reflectVec, viewMatrix );` : intersection du rayon avec la boîte
> de la pièce (`uBoiteMin`/`uBoiteMax` = −LX, 0, −LZ / LX, H, fz) puis `reflectVec = pointSurBoite − uCentreCube`.
> ⚠️ Le sol a déjà une `customProgramCacheKey`/`onBeforeCompile` (lumière cuite, `eclairerCuit`) : les
> ENCHAÎNER, pas les écraser. ⚠️ L'`envMap` apporte aussi de la lumière diffuse au sol : régler
> `envMapIntensity` à l'œil (rapport de luminance avec `regler_cuisson.py`). Coût à chaque image : une
> lecture de texture. Vérifier au téléphone (`voir_cuisson.py`), dans Chrome, QC, puis commit. Ce qui suit
> est l'historique de la nuit.
>
> (historique) **ÉTAT DU 2026-11-13, 4 h 35 : R1 EN COURS.** La chaîne marche
> (`exporter_decor.py` → `cuire.py` → `appliquerCuisson()` dans `lieu.js`, détail dans `REALISME.md`
> et `_memoire/apprentissages/2026-11-13-cuisson-lumiere-blender-threejs.md`). La cuisson FINALE a été
> **tuée par Claude Code faute de mémoire** (8 Go) au milieu de la lumière des lampes : dans
> `lieux/hillary-m-styl/cuisson/`, `occlusion.png` est en 2048 (final), mais `lumiere.png` et
> `salon-cuit.glb` sont ceux d'un ESSAI en 1024, aux cônes des spots encastrés encore larges.
> **Prochaine action, avec l'accord de Mongazi** (fermer Chrome et Edge d'abord) : relancer la seule
> lumière, environ 30 min :
> `"D:/Blender/blender.exe" -b --factory-startup -P monde/_outils/cuire.py -- --taille 2048 --echantillons-lumiere 256 --lissage 3 --quoi lumiere`
> (si la mémoire manque encore : `--taille 1536`). ⚠️ `--quoi lumiere` refait le dépliage : il est
> déterministe, l'occlusion déjà cuite reste alignée (à vérifier sur les captures). Puis relancer le serveur
> (`python monde/_servir.py --sans-construire`, lui aussi tué), `python monde/_outils/captures/voir_cuisson.py`,
> régler la force avec `regler_cuisson.py` (la calibration physique, facteur 1, tombait juste à l'essai),
> regarder jour (`?heure=14`) et nuit, au téléphone et dans Chrome, convertir les cartes en WebP, QC 52/52,
> commit des fichiers de `cuisson/`. ⚠️ Le QC n'a PAS été rejoué depuis le début de R1.

> ⚡ **2026-11-13, plus tard dans la matinée** : Mongazi fixe un mini-objectif, « le salon doit être
> virtuel mais le plus réaliste possible ». Tout est dans **`monde/REALISME.md`**. J'y propose de
> **commencer par la lumière cuite** (vague 5) en y fondant la compression 3G, au lieu de la vague 4
> seule. ✅ **Il a tranché** : « concentre-toi sur ce que tu peux faire toi… un à la fois… à 200 %…
> regarde avec Chrome ». **La prochaine action est donc R1, la lumière cuite** : écrire
> `monde/_outils/cuire.py` (REALISME.md, « Ce que JE fais », point 1), puis R5/R6, R3/R4, R9, R10,
> R11/R12, R14, un à la fois. La vague 4 (3G) est fondue dans R14 ; le plan ci-dessous reste la
> référence pour la partie 3G.

> Les consignes « image → vidéo » pour animer les personnages ont été **données à Mongazi le
> 2026-11-13** (elles sont aussi dans `personnages/CONSIGNES.md`). Rien ne l'attend de ce côté.
> Quand il dépose Sènami ou Maman, on **interrompt** la vague en cours pour finir la vague 2 (section 5).

Le plan (à tenir dans cet ordre ; **mesurer avant d'optimiser**) :

1. **Mesurer l'état de départ** : écrire `monde/_outils/mesurer.py` (Playwright, un seul navigateur) qui
   relève, aux trois qualités (`?qualite=basse|moyenne|haute`) et au téléphone (390 × 844) : le poids de
   chaque fichier chargé (`page.on('response')`), le poids total, le temps jusqu'au bouton « Entrer »
   actif et jusqu'à `body.embelli`, `renderer.info.render.calls` et `.triangles`,
   `renderer.info.memory.textures` et `.geometries`, la cadence (images par seconde sur 10 s).
   Écrire le tableau « avant » dans `AUDIT-JEU-VIDEO.md`.
2. **Afi allégée** : 88 000 sommets, `afi-attendre.fbx` 6 Mo (le seul avec la peau). Dans Blender
   (`D:\Blender\blender.exe -b -P …`) : importer le FBX, *Decimate* vers ~30 000 triangles (et un
   niveau de détail à ~8 000 pour le loin), texture à 1024 px au téléphone, réexporter. ⚠️ Vérifier
   que le squelette et les poids survivent (les 12 autres FBX sont « sans peau » et se rejouent sur
   ce squelette). Contrôle visuel obligatoire (`monde/_vues/`).
3. **Compression** : géométrie en **meshopt** (`gltfpack`, ⚠️ à vérifier : présent ou non sur le PC,
   npm ou binaire GitHub ; GitHub et PyPI sont parfois injoignables depuis Cotonou), textures en
   **KTX2/Basis** (mémoire graphique divisée par 4 à 6). Côté three.js : copier `MeshoptDecoder`
   (`examples/jsm/libs/meshopt_decoder.module.js`) et `KTX2Loader` + le transcodeur
   (`examples/jsm/libs/basis/`) depuis `_studio-video/node_modules/three/examples/jsm/` vers
   `monde/socle/vendor/three/`.
4. **Moins d'appels de dessin** : fusionner la géométrie fixe par matière
   (`BufferGeometryUtils.mergeGeometries`), instancier les objets répétés (rouleaux de wax, cintres)
   en `InstancedMesh`.
5. **Zéro allocation par image** : chercher les `new THREE.Vector3` / `new THREE.Quaternion` dans
   les fonctions passées à `moteur.chaqueImage` (repères, points de passage, PNJ) et les sortir.
6. **Chargement par étapes** : la rue et la façade d'abord (ce qu'on voit dehors), l'intérieur et
   les objets Poly Haven ensuite (déjà en partie : `socle/ressources.js` après l'ouverture).
7. **Mesurer « après »** avec le même script, comparer, QC 52/52, captures 390 et 1440 regardées.
   Cible : 30 images/s au téléphone, 60 à l'ordinateur. 🙋 La vraie preuve : un Android d'entrée de
   gamme (Mongazi n'en a pas fourni) et **son iPhone** (point 1 de l'interface, ci-dessous).

## 5 · TOUT ce qui reste à faire (liste complète)

### 🤖 Moi, sans attendre personne
1. **Vague 4** (section 4), puis **vague 5** : écrire `monde/_outils/cuire.py` (Blender sans
   fenêtre : `D:\Blender\blender.exe -b -P monde/_outils/cuire.py`) : importer
   `monde/_cuisson/salon-decor.glb`, UV de cuisson (*Smart UV Project*, UV2), Cycles « Diffuse,
   Indirect + Color » ou AO, une carte de lumière par grand objet, export PNG ; côté three.js,
   `material.lightMap` sur l'UV2, retrouvé par le nom `decor-N`. ⚠️ Le jour et la nuit sont réels
   (MET Norway) : on ne cuit que l'**indirect** (rebonds, ombres douces), le direct reste dynamique.
   Ajouter alors une ombre douce sous les personnages (ombre de contact) et une légère brume dans
   les cônes des projecteurs (audit, section 3).
2. **Interface, ce qui restait de la liste « à 100 % »** : point 2, **une main animée la première
   fois** (montrer qu'on touche un point pour avancer et qu'on glisse pour regarder) ; point 4, **les
   animations soignées** des panneaux (entrée et sortie des fiches, du sac, du cadran). Toujours
   conformes à `DESIGN.md` (le détecteur Impeccable le fait respecter :
   `.claude/skills/impeccable/scripts/impeccable detect --json`, lancé depuis `monde/`).
3. **Afi** : `afi-tourner-gauche.fbx` et `afi-tourner-droite.fbx` sont téléchargés mais **pas
   branchés** (`ANIMATIONS` de `socle/habiller.js` ne les liste pas) ; les brancher sur un pivot de
   plus de 60° quand elle est à l'arrêt, au lieu de piétiner avec `marcher`.

### 🙋 Mongazi
4. **Sènami (21 ans, 1,64 m) et Maman Sènami (47 ans, 1,62 m) en 3D** : il les génère lui-même avec
   les consignes de `personnages/CONSIGNES.md` (image de face en pose A sur fond gris uni, 20 000 à
   40 000 triangles, texture de 2048 px au plus, GLB ou FBX), et les dépose dans
   `_partage\immersive  store 3D\personnages\senami\` et `...\maman\`. ⚠️ Les images
   `personnages/senami-face.png` et `maman-face.png` du dépôt sont les **anciennes, aux âges faux**
   (16-17 ans et 60-65 ans, faites le 2026-11-12 à 14 h 29) : **ne pas s'en servir**. Les images aux
   bons âges **n'ont jamais été générées** (quota Cloudflare épuisé le 2026-11-12 ; le dossier de
   sortie est resté vide) ; si besoin : `python monde/_outils/generer_visiteuses.py <dossier>`.
   **Quand un modèle arrive**, la suite est à moi : s'il n'a pas de squelette,
   `python monde/_outils/glb_vers_obj.py <modele>.glb` → `.zip` → Mixamo par Chrome (Mongazi relie
   Chrome par `/chrome` et se connecte LUI-MÊME à Mixamo ; ⛔ jamais taper son mot de passe ; demander
   l'accord avant chaque téléchargement) → les mêmes animations qu'Afi (voir section 7) → les ranger
   dans `monde/lieux/hillary-m-styl/personnages/senami/senami-<anim>.fbx` (et `maman/maman-<anim>.fbx`)
   → dans `lieu.js`, à côté de la ligne 951 :
   `habiller(personnes.senami.perso, { dossier: 'personnages/senami/', prefixe: 'senami', taille: 1.64 })`
   et `habiller(personnes.maman.perso, { dossier: 'personnages/maman/', prefixe: 'maman', taille: 1.62 })`
   → QC, captures, commit.
5. **Les vidéos d'animation** (consignes « image → vidéo » de `CONSIGNES.md`, déposées dans
   `…\personnages\<prénom>\videos\`). ⚠️ **Ce qu'on en fera n'est pas encore décidé ni vérifié** :
   les transformer en mouvement 3D demande un outil de capture de mouvement depuis une vidéo (à
   chercher, gratuit et à licence commerciale, le jour où elles arrivent). Les animations Mixamo
   restent la voie sûre.
6. **Essayer le salon sur son vrai téléphone** (point 1 de l'interface) :
   `http://192.168.100.203:8765/lieux/hillary-m-styl/` sur le même Wi-Fi, et **écouter la musique**
   (un navigateur de test ne prouve pas le son).
7. Recharger WaveSpeed (≈ 40 $) si on veut des images ou du son payants · un Android d'entrée de gamme
   pour mesurer · les 18 planches des robes (`PROMPTS-ROBES-3D.md`, vague 6) · la vidéo d'une rue de
   Cotonou filmée à l'iPhone (vague 7, Gaussian splat) · les 11 vues du salon et les panoramas
   (`PROMPTS-NANO-BANANA.md` D et P ; les panoramas figés sont écartés par lui : « je veux que ça vive »).

### 🙋 Hillary (par Mongazi)
8. **Ses photos + son accord écrit** (visage, voix) → `_partage\immersive  store 3D\hillary\` (dossier
   exclu de GitHub). Mongazi a écrit le 2026-11-13 : « OUI JE LES ENVOIE D'ici là ». Puis la même
   chaîne que les visiteuses, à 26 ans et 1,68 m.
9. Le questionnaire (`QUESTIONNAIRE-HILLARY.md`), son TikTok, les vidéos de ses vrais gestes, sa voix.
10. ✅ Le défaut de son site en ligne est **corrigé et publié le 2026-11-13** (section 11).

### Plus loin (vagues du registre `VAGUES.md`)
- 💤 **Le commercial NEBULA** dans chaque boutique (habillé en gris, logo NEBULA, il approche quand le client
  s'attarde, « Vous auriez quelques minutes que je vous parle ? » Oui/Non, puis un parcours de vente
  prédéfini ; une IA plus tard) : **`monde/COMMERCIAL.md`**, avec 5 questions ouvertes pour Mongazi.
- 💤 **Un teaser vidéo publicitaire par boutique**, ultra réaliste, des plans de caméra tournés dans le lieu :
  **`monde/TEASERS.md`** (filmer la page image par image, ou rendre le lieu dans Blender ; monter dans
  `_studio-video/`).
11. La mise en ligne du salon (rien n'est en ligne) · la ville (vague 6 du registre) · le back-office
    d'Hillary (vague 7 du registre) · le loyer (vague 8) · le futur skill tiré de `DEROULEMENT.md`.

## 6 · Ce qui a été fait les 12 et 13 novembre (dans l'ordre, avec les commits)

Le 2026-11-12 (détail dans l'annexe et dans `VAGUES.md`) : analyse avant construction (`40a9400`) ·
maquette jouable (`163bf53`) · TRELLIS.2 et Afi en 3D (`9335bd6`, `acea3c1`, `decfd71`) · décor
Poly Haven (`ee899d2`) · âges (Hillary 26, Afi 29, Sènami 21, Maman 47) et Afi riggée (`36737bf`) ·
Afi animée dans le salon (`5d44eae`) · interface « enseignes peintes » (`cc87378`) puis **rejetée**
par Mongazi (« ringard ») et remplacée par **le verre** + arrivée dehors + dialogues Call of Duty
(`3411a92`) · rendu cinéma (`158c755`) · décor exportable pour Blender (`8137808`) · salon tamisé
(`9843184`) · musique Pixabay (`f648bac`) · revue Impeccable « ship » et `DESIGN.md` (`69fb6f1`,
`84ca3df`, `894a11b`, `afcda49`) · commande en trois étapes (`694ab4c`) · audit d'expert jeu vidéo
(`25ef0cd`) · Epic et Unreal désinstallés (7,2 Go rendus à `C:`).

Le 2026-11-13 : vague 1 de l'audit, l'ouverture cinéma (`bcfc59e`) · vague 2 commencée, Afi qui vit
(`b271315`) · point de reprise (`cc015eb`) · consignes pour que Mongazi génère les personnages en 3D
(`6a07d12`) · consignes image → vidéo (`5e9a19d`) · **vague 3, la mise en scène des conversations
(`f7d60aa`)** · scripts de capture rangés dans `monde/_outils/captures/` et ce point de reprise.

## 7 · La carte du code (ce que fait chaque fichier)

- `monde/socle/` (commun à tous les lieux) :
  `moteur.js` (rendu, qualités `basse|moyenne|haute`, rendu cinéma GTAO + flou + halo + étalonnage +
  SMAA en « haute », descente automatique de qualité si < 30 i/s, `flou()`, `reglerHalo()`) ·
  `deplacement.js` (points de passage, regard au glisser façon Street View, `allerA`, `allerPres`,
  `tournerVers`, `cinema`, `cadrer`, `suivre`, souffle de caméra, étiquettes de sol) ·
  `dialogue.js` (sous-titres, réponses en croix, `montrer()` = la mise en scène) ·
  `pnj.js` (visiteuses : goûts, places, conversations entre elles, abordage du visiteur à 1,6 m,
  écartement, ligne de regard) · `personnages.js` (les silhouettes, `positionTete`, `corps`) ·
  `habiller.js` (habille une silhouette d'un personnage Mixamo : `habiller(perso, { dossier, prefixe,
  taille, vitesseMarche = 1.2, fondu = 0.35 })`, animations `['marcher','parler','saluer','hocher',
  'reflechir','regarder','parler-2','attendre-2','demarrer','arreter']` + `attendre` (le seul fichier
  avec la peau), `perso.animation()` pour les contrôles) · `boutique.js` (fiche, sac, commande en 3
  étapes, WhatsApp) · `reperes.js` (étiquettes au pouce) · `carnet.js` · `son.js` (bruitages placés,
  `musique(url, volume)`, `reglerMusique()` étouffée dehors : passe-bas 650 Hz, 35 %) ·
  `ressources.js` (Poly Haven) · `interface.css` · `vendor/` (three r180, `FBXLoader`, `BokehPass`…).
- `monde/lieux/hillary-m-styl/` : `index.html` · `lieu.js` (le lieu, construit depuis `plan.json` ;
  Afi habillée ligne 951, musique ligne 884, `window.__monde` ligne 984 pour les tests) · `plan.json`
  · `verre.css` (l'interface en verre) · `personnages/` (`CONSIGNES.md`, `afi/` = 13 FBX hors git,
  `afi.glb`, planches) · `musique/salon-lounge.mp3` (hors git, licence Pixabay).
- Les animations d'Afi (Mixamo, FBX binaire 30 i/s) : `attendre` (*Breathing Idle*, avec la peau) ·
  `marcher` (*Female Walk*, sur place) · `parler` (*Talking*) · `saluer` (*Waving*) · `hocher`
  (*Head Nod Yes*) · `reflechir` (*Thinking*) · `regarder` (*Looking Around*) · `attendre-2`
  (*Weight Shift Idle*) · `demarrer` (*Start Walking*) · `arreter` (*Stop Walking*) · `tourner-gauche`
  (*Standing Left Turn*) et `tourner-droite` · `parler-2` (une seconde animation de parole ; nom
  Mixamo exact non noté).
- `monde/_outils/` : `en_3d.py` (TRELLIS.2) · `glb_vers_obj.py` (pour Mixamo) · `polyhaven.py` ·
  `exporter_decor.py` · `voir_modele.html` · `generer_visiteuses.py` · `design_sidecar.py` ·
  `captures/` (voir son `LISEZMOI.md`).
- `monde/_qc.py` (52 contrôles, visite jouée jusqu'au WhatsApp, captures dans `monde/_vues/`).

## 8 · Les pièges appris pendant les vagues 1 à 3 (en plus de l'annexe)

> Le tableau des chemins pris et des impasses (Unreal, TRELLIS, Hugging Face, Mixamo, Kenney,
> `git push` en erreur 408…) **reste valable** : annexe, « 4 · Les chemins pris, et les impasses ».

- **Un abonné `moteur.chaqueImage` passe dans l'ordre d'inscription** : on peut reprendre la caméra
  après le module de déplacement.
- **Un modèle Mixamo issu d'un OBJ n'a pas de normales** : `mergeVertices` puis
  `computeVertexNormals`, sinon il est noir.
- **Mesurer la taille sur les OS, après `mixer.update(0)`** (sinon il flotte à un mètre).
- **Viser une fois ne tient pas** : en conversation, suivre la tête à chaque image (`suivre`).
- **Le flou de three.js ne gère pas l'occlusion** : un fond très clair bave sur la personne nette ;
  garder `maxblur` bas.
- **Une lumière de face trop forte brûle un vêtement clair** (7 → 2,4).
- **Tester par le VRAI parcours** : faire parler une visiteuse à distance (`pnj.parler` direct) la
  filmait derrière un panneau, ce qu'aucun visiteur ne peut faire.
- **Ce PC** : 8 Go, un seul navigateur Playwright à la fois ; Claude Code a déjà tué le serveur par
  manque de mémoire (le relancer seulement avec l'accord de Mongazi, qu'il a donné une fois :
  « Oui, relance-le »). `rm -f` sur des captures est bloqué par la sécurité : écraser par copie.
- **Sous Windows**, la console Python est en cp1252 : `sys.stdout.reconfigure(encoding="utf-8")`.

## 9 · Comment voir et tester

- **Voir** : section 0. Paramètres d'essai : `?direct=1` (on saute l'ouverture, on est dedans),
  `?qualite=basse|moyenne|haute` (ce PC est en « moyenne » ; le rendu cinéma se voit avec `haute`),
  `?heure=21` ou `?heure=14`, `?meteo=pluie|orage|clair|brume`.
- **Contrôler** : `python monde/_qc.py` (plusieurs minutes, 52 contrôles).
- **Filmer** : `monde/_outils/captures/` (ouverture de nuit et de jour, conversations, sonde du cadre).

## 10 · Les comptes et les clés (aucune valeur ici)

| Quoi | Où | État |
|---|---|---|
| Hugging Face | `secrets/huggingface.env` (`HF_TOKEN`, lecture seule, compte « mongazi ») | ✅ (limite de calculs par jour) |
| Mixamo (Adobe) | Chrome de Mongazi, relié par `/chrome` | ✅ il s'y est connecté lui-même le 2026-11-12 |
| Cloudflare Workers AI (images gratuites) | `secrets/cloudflare.env` | ✅ (quota quotidien) |
| WaveSpeed | `secrets/wavespeed.env` | solde 0,04 $ (relevé le 2026-11-12) |
| Higgsfield | MCP | 0 crédit (relevé en septembre, non revérifié) |
| Epic Games | | ⛔ désinstallé |

## 11 · Trouvé en route (hors salon)

✅ **CORRIGÉ ET EN LIGNE le 2026-11-13** : l'Ensemble Jean et la Robe Émeraude affichaient « Type de
vêtement introuvable » (jeu `haut_jupe` inexistant). Hillary a donné ses mesures de jupe (« tour de
taille ; tour de bassin ; hauteur de bassin ; longueur jupe courte ; longueur jupe longue ; longueur
genoux ») ; jeux `jupe` et `haut_jupe` ajoutés, contrôle neuf, QC 197. Détail :
`clients/10-hillary-m-styl/CONTEXT.md`, « 2026-11-13 · LA JUPE ».

---

## Annexe · les états précédents, recopiés tels quels (⚠️ PÉRIMÉS : ne rien exécuter d'ici)

### LE MONDE · reprendre ici, au poil près (version du 2026-11-12/13, nuit)

> Écrit le 2026-11-12 au soir, à la demande de Mongazi : « mets tout en mémoire, ce qu'on
> doit faire, tout ce qui a été fait, absolument tout, chemin pris pour être là, comme ça
> quand je démarre une autre discussion on puisse se retrouver au poil près ».
>
> **Ordre de lecture en arrivant** : cette page → `VAGUES.md` (toutes ses demandes, avec
> ses mots) → `DEROULEMENT.md` (le carnet du futur skill, avec tous les pièges).

---

#### 1 · Où on en est, en une phrase

Le salon 3D d'HILLARY M. STYL **tourne en local et se joue de bout en bout**
(entrée, visiteuses, Hillary, conseil, fiche, sac, cadran, WhatsApp), avec un **décor
réel** (marbre, plâtre, chêne, velours, plantes, fauteuils, suspensions scannés), mais
**ses personnages sont encore des silhouettes de maquette**. Le premier **vrai personnage
3D (Afi)** existe ; il doit recevoir **squelette et animations sur Mixamo** (Mongazi y est
connecté, l'extension Claude pour Chrome vient d'être installée). **Rien n'est en ligne.**

#### 2 · La prochaine action exacte

> **ÉTAT DU 2026-11-13, 0 h 30 : ON SUIT `monde/AUDIT-JEU-VIDEO.md` VAGUE PAR VAGUE** (Mongazi : « une à la
> fois, et ne passe pas à une autre tant que celle-ci n'est pas à 100 % »).
> - ✅ Vague 1, l'ouverture cinéma : faite et filmée de nuit et de jour.
> - 🔨 **Vague 2, des personnages qui vivent.** Afi est faite (13 animations, variantes, départ et arrêt, regard cou + tête ; `socle/habiller.js`, `perso.animation()` pour les contrôles). **Reste à faire** :
>   1. Sènami (21 ans) et Maman Sènami (47 ans) : images par `personnages/CONSIGNES.md` (Cloudflare, quota remis à 0 h UTC) → regarder l'âge → TRELLIS.2 (`_outils/en_3d.py … --detourer-ici`) → `glb_vers_obj.py` → Mixamo (repères, puis 8 animations : attendre AVEC la peau, puis marcher en Female Walk sur place, parler, parler-2, hocher, attendre-2, demarrer, arreter) → `habiller()` avec `prefixe: 'senami'` / `'maman'`, tailles 1,64 et 1,62.
>   2. 🙋 Hillary : il faut ses photos et son accord écrit. Bloqué sans Mongazi.
>   ⚠️ Pas de clignement possible sur un modèle TRELLIS : il n'a ni yeux séparés ni visage riggé. Il faudrait un visage à blend shapes (MPFB2/MakeHuman), noté pour plus tard.
> - Ensuite : la vague 3 (mise en scène des conversations), la 4 (compression pour la 3G), la 5 (lumière cuite dans Blender) ; la 6 et la 7 attendent les planches des robes, la vidéo de rue et l'accord d'Hillary.
>
> **ÉTAT DU 2026-11-12, 23 h** : interface en verre **relue par Impeccable (verdict « ship »)** et documentée
> (`monde/DESIGN.md` ; le détecteur Impeccable le fait respecter). Salon tamisé (murs expresso, coupole
> ambrée, un faisceau par création), musique Pixabay (hors dépôt, `lieux/hillary-m-styl/musique/`),
> Blender 5.3 installé (`D:\Blender\blender.exe`). Commande en 3 étapes faite (point 3, QC 52/52). **Restent de la liste « interface à 100 % » : l'essai sur le vrai téléphone de Mongazi (point 1), la main animée de la première fois (point 2), les animations soignées (point 4).**
>
> **ÉTAT DU 2026-11-12, 20 h** (le plus récent, à lire d'abord) :
> - ✅ Afi est en 3D et animée dans le salon (`socle/habiller.js`). Les FBX vivent dans `lieux/hillary-m-styl/personnages/afi/`, ignorés par git (licence Mixamo).
> - ✅ **L'interface est en verre** (`lieux/hillary-m-styl/verre.css`). Mongazi a rejeté les « enseignes peintes », trouvées **ringardes**, et veut des boutons plats, petits, translucides, et rien qui cache la scène.
> - ✅ **On arrive dehors**, face au caisson lumineux qui porte le logo d'Hillary, avec un petit bouton de verre « Entrer ».
> - ✅ Les conversations suivent la vidéo Call of Duty : sous-titres en boîtes translucides, réponses en croix au centre.
> - ✅ **Tout est REGARDÉ** (20 h 25). QC 48/48 au téléphone. Dialogue Call of Duty vérifié (`_vues/tel-03-dialogue.png`). Arrivée dehors vérifiée (`_vues/tel-00-arrivee.png`). Rendu cinéma vérifié (`_vues/ordi-00-cinema.png`). Script de capture : scratchpad `voir_dehors.py` ; à recopier dans `monde/_outils/` si on le garde.
> - ✅ **Le rendu cinéma est branché** en qualité « haute » (`socle/moteur.js` : GTAO, étalonnage, SMAA, halo adouci). ⚠️ Ce PC est en « moyenne » : on le voit avec `?qualite=haute`.
> - ⚠️ **Dehors reste pauvre** : on voit l'enseigne et l'intérieur par la vitrine, mais ni mur de façade ni trottoir crédibles. 🙋 Le vrai remède est **la capture d'une vraie rue** (vidéo iPhone, puis Gaussian splat).
> - **LA CUISSON DE LA LUMIÈRE (Blender, prochaine grande étape)** :
>   1. Ajouter `GLTFExporter` (`_studio-video/node_modules/three/examples/jsm/exporters/`) et un `__monde.exporterDecor()` qui exporte le décor fixe, sans personnages ni repères, avec un **nom stable par objet**.
>   2. Lancer `blender -b -P monde/_outils/cuire.py` : import, UV de cuisson (Smart UV Project, UV2), cuisson Cycles « Diffuse, Indirect + Color » ou AO, une carte de lumière par grand objet, puis export des PNG.
>   3. Côté three.js : `material.lightMap` sur l'UV2, objet par objet, retrouvé par son nom.
>   ⚠️ Le jour et la nuit sont réels (MET Norway) : on ne cuit que la lumière **indirecte** (rebonds, ombres douces), et la lumière directe reste dynamique.
> - ✅ **Epic et Unreal sont désinstallés**, à la demande de Mongazi. ⚠️ Le journal de la suppression des dossiers n'a pas été relu : vérifier que `C:\Program Files\Epic Games` a disparu.
> - 🔨 **Blender s'installe sur `D:\Blender`** (`winget`), pour le précalcul de la lumière.
>
> **L'OBJECTIF FIXÉ PAR MONGAZI** : « ressembler à GTA 6 et Call of Duty à 200 % », « ne t'arrête pas tant que tu ne l'auras pas atteint », « invoque tous tes meilleurs skills de design, utilise Blender ». Le plan, dans l'ordre de ce qui rapporte le plus :
> 1. **La lumière précalculée** : exporter le salon en glTF (`GLTFExporter`, depuis la page), le cuire dans Blender (Cycles, sans fenêtre : `blender -b -P cuire.py`, une nuit sur ce PC), puis recharger les cartes de lumière dans three.js. En secours : three-gpu-pathtracer (MIT).
> 2. **Le décor photoréel par Gaussian splats** (Spark, MIT, three r180 compatible, conçu pour mobile). 🙋 **Il faut une vidéo d'un VRAI lieu**, filmée à l'iPhone par Mongazi : un bel intérieur de boutique et la rue devant, à Cotonou. ⚠️ La lumière d'un splat est figée : pas de jour ni de nuit dedans.
> 3. **Un post-traitement cinéma sur ordinateur** : GTAO, SMAA, bloom et étalonnage par LUT. Les addons sont dans `_studio-video/node_modules/three/examples/jsm/`, à copier comme `FBXLoader`. Niveau de qualité « haute » seulement.
> 4. **Les personnages** : Sènami et sa mère (images avec l'âge, puis TRELLIS.2, puis Mixamo, comme Afi) ; Hillary avec ses photos et son accord ; alléger Afi (88 000 sommets).
> 5. **Les robes en 3D sur les mannequins** (`PROMPTS-ROBES-3D.md`).
> 6. **La finition de l'interface** par Impeccable (revue, puis `DESIGN.md`) et les autres skills de design.

> **MISE À JOUR du 2026-11-12, 18 h 30** (à lire avant le reste de cette section) :
> - ✅ Les **7 animations d'Afi** sont téléchargées : `_partage\immersive  store 3D\personnages\afi\afi-{attendre,marcher,parler,saluer,hocher,reflechir,regarder}.fbx`. Seule `attendre` porte le corps (6 Mo). `marcher` est *Female Walk* sur place. ⚠️ Sur Mixamo, **ne jamais changer de page pendant « Preparing download »** : la préparation reste bloquée (le serveur répond 202 en boucle).
> - ✅ **L'interface est refaite par Impeccable** : direction « Les enseignes peintes de Cotonou », choisie par Mongazi (`lieux/hillary-m-styl/enseignes.css`, `PRODUCT.md`). Le contrat de direction vit dans `.impeccable/` (ignoré par git) ; `impeccable surface-brief read lieux/hillary-m-styl/index.html`, à lancer depuis `monde/`.
> - ⛔ **Impeccable n'est PAS fini**, selon son contrat : il manque les captures 390 et 1440 de tous les états (dialogue, options, fiche, sac, cadran), `impeccable detect`, la revue finale (agent `impeccable-finish-reviewer`), puis `DESIGN.md` (agent `impeccable-documenter`). ⚠️ Le détecteur signale encore une lueur magenta sans décalage, qui vient de `socle/interface.css`.
> - **Prochaine action** : copier les 7 FBX dans `lieux/hillary-m-styl/personnages/afi/` et brancher Afi animée (étape 2 ci-dessous ; `FBXLoader` est déjà dans le vendor). C'est ce qui fera disparaître les « Lego ».
> - 🙋 **Unreal** : le lanceur Epic est ouvert sur la page d'Unreal. Mongazi installe dans **`D:\Epic Games`** (59,9 Go libres, contre 11,4 Go sur `C:`).
> - ⚠️ **Les visiteuses se collent au visiteur dès l'entrée** (Maman Sènami et Afi à moins d'un mètre, vu en capture). Elles ne s'évitent pas non plus entre elles.

0. **EN TOUT PREMIER, relancer les tâches de fond** que Mongazi voyait tourner « en bas »
   avant son `/clear` (il a demandé qu'on s'en souvienne) :
   - **le serveur du salon** (indispensable) : `python monde/_servir.py --sans-construire`
     en tâche de fond → `http://localhost:8765/` et, au téléphone, `http://192.168.100.203:8765/` ;
   - **le poids de ce qui remplit `C:`** (diagnostic) : `du -sh "/c/Program Files/Epic Games" /c/ProgramData/Epic /c/Users/USER/AppData/Local/Temp` (lent, en tâche de fond) ;
   - **le journal d'installation d'Epic** (diagnostic) : `grep -aiE "BuildPatch|LogInstall|UE_5\.8|Insufficient|Disk|Error" /c/Users/USER/AppData/Local/EpicGamesLauncher/Saved/Logs/EpicGamesLauncher.log | grep -viE "EOSAuth|Verify access" | tail -30`
     (on y avait vu l'alerte **DP-06** ; Unreal 5.8 est sur `C:\Program Files\Epic Games\UE_5.8`, `C:` à 12,8 Go libres).
1. ✅ **FAIT le 2026-11-12 après-midi** : Afi est envoyée sur Mixamo, ses 9 repères sont posés, le
   squelette standard fonctionne (marche vérifiée dans l'aperçu), *Breathing Idle* appliquée.
   `FBXLoader` (+ `fflate`, `NURBSCurve`, `NURBSUtils`) est copié dans `socle/vendor/three/addons/`.
   🙋 **Reste : l'accord de Mongazi pour les 7 téléchargements**, puis les ranger.
   (Rappel de la procédure, si tout est à refaire :)
   **Chrome** : il a été relié le 2026-11-12 par la commande **`/chrome`** (« Browser 1 »).
   Si `tabs_context_mcp` répond « not connected », demander à Mongazi de retaper `/chrome`.
   ⚠️ **Dans ce Chrome, Mongazi N'ÉTAIT PAS connecté à Mixamo** (la page affichait « Log in ») :
   lui demander de cliquer sur **Log in** et de se connecter lui-même (⛔ ne jamais taper son mot
   de passe). Ensuite, sur **mixamo.com**, *Upload Character* → `monde\lieux\hillary-m-styl\personnages\afi-mixamo.zip`
   (régénérable : `python monde/_outils/glb_vers_obj.py monde/lieux/hillary-m-styl/personnages/afi.glb`)
   → 5 repères (menton, poignets, coudes, genoux, aine) → *Skeleton LOD : Standard* →
   animations **Breathing Idle, Walking, Talking, Waving, Head Nod Yes, Thinking, Looking Around**
   → téléchargement **FBX Binary, 30 fps, With Skin pour la 1re, Without Skin pour les autres**
   → `_partage\immersive  store 3D\personnages\afi\`. ⚠️ **Demander l'accord de Mongazi avant
   chaque téléchargement** (nom, source, taille). ⛔ Ne jamais taper un mot de passe.
   Si Chrome n'est pas relié : lui faire redémarrer Chrome, sinon la voie B (il le fait lui-même).
   Alternative SANS compte : **Mesh2Motion** (mesh2motion.org, squelettes et animations CC0).
2. **Brancher Afi animée dans le salon** : copier `FBXLoader.js` (+ ses dépendances) depuis
   `_studio-video/node_modules/three/examples/jsm/loaders/` vers `monde/socle/vendor/three/addons/loaders/`,
   remplacer la silhouette d'Afi par le modèle, l'**échelle à 1,71 m** (le .glb fait 1 m),
   un `AnimationMixer` (attendre / marcher / parler / écouter) branché sur l'état du PNJ.
   ⚠️ **Alléger** : Afi fait 115 000 triangles (viser ~30 000 ; `trimesh` est installé).
3. **Sènami et Maman Sènami en 3D**, dès que le quota Hugging Face est revenu (il se
   remet chaque jour). ⚠️ **D'ABORD refaire leurs images avec leur âge** (Sènami 21 ans,
   Maman 47 ; les premières faisaient 16-17 et 60-65) : consignes mot pour mot dans
   `lieux/hillary-m-styl/personnages/CONSIGNES.md`, Cloudflare `flux-2-dev` (quota épuisé le
   2026-11-12, remis à 1 h), REGARDER l'âge sur l'image, puis seulement : `python monde/_outils/en_3d.py monde/lieux/hillary-m-styl/personnages/senami-face.png --sortie monde/lieux/hillary-m-styl/personnages/senami.glb --resolution 512 --faces 40000 --detourer-ici`
   (puis `maman`). ⚠️ Le compte gratuit limite **le nombre de calculs par jour** : on a épuisé
   la journée du 2026-11-12 avec Afi et les essais.
4. **Relancer le contrôle complet** (`python monde/_qc.py`) : ⚠️ **il n'a PAS été rejoué
   après l'embellissement** (Poly Haven, AgX, plafond) ; le dernier résultat (48/48) est
   d'avant. Puis commit + push.

#### 3 · Ce qui a été fait (le 2026-11-12, dans l'ordre)

1. **Analyse avant tout** (sa consigne) : références de `_partage\immersive  store 3D\` lues
   image par image et la vidéo *Call of Duty* transcrite ; PC mesuré (i5-5300U, 8 Go,
   Intel HD 5500) ; faits vérifiés en ligne → `VISION.md`, `A-APPORTER.md`.
2. **Un agent** a analysé la vidéo en profondeur → `ANALYSE-VIDEO-REFERENCE.md` (52 procédés,
   10 priorités) ; ses corrections sont appliquées (champ 75°, yeux 1,55 m, pas 0,68 m,
   dialogue qui avance seul, accueil sans bras croisés).
3. **La maquette jouable** : socle commun (`socle/`) + lieu d'Hillary (`lieux/hillary-m-styl/`,
   construit depuis `plan.json`). Catalogue **lu** dans sa vitrine (`_construire.py`).
4. **Ce que Mongazi a ajouté en route** (tout est dans `VAGUES.md`) : mobile d'abord et
   repères au pouce · tailles (Hillary 1,68 m ; Afi 1,71 ; Sènami 1,64 ; Maman 1,62) · les
   corps parlent (pas d'images) · question, écoute, réponse · tout choisir apprend tout (le
   **carnet**) · sons réalistes libres (19 bruitages Kenney CC0, placés dans l'espace) · on
   ne voit pas ses bras · s'approcher, puis **options**, puis discussion · back-office d'Hillary
   (vague 7) · Unreal pour la construction · PNJ noires, claires ou foncées · Hillary reconnaissable ·
   « pas de Lego, de vrais personnages 3D » · « voie gratuite » · « graphisme comme Call of Duty
   Korea, GTA 6, objectif principal ».
5. **Graphisme, piste 1** : lumière HDR photographiée, matières et objets **Poly Haven (CC0)**
   chargés après l'ouverture (`_outils/polyhaven.py`, `socle/ressources.js`), tons AgX.
6. **Personnages** : planches des 3 visiteuses générées gratuitement (Cloudflare Workers AI) ;
   **Afi convertie en vraie 3D** par **TRELLIS.2** (Microsoft, MIT) sur Hugging Face
   (`_outils/en_3d.py`) ; convertisseur `.glb` → OBJ pour Mixamo (`_outils/glb_vers_obj.py`) ;
   visionneuse `_outils/voir_modele.html`.
7. **Consignes** : `PROMPTS-NANO-BANANA.md` (Hillary B1-B4, visiteuses, salon D1-D11,
   **panoramas 360° P1-P4**, objets, voix), `PROMPTS-ROBES-3D.md` (18 robes), `QUESTIONNAIRE-HILLARY.md`.
8. **Unreal** : lanceur installé (`winget`), compte Epic de Mongazi ; script `unreal/construire_lieu.py`
   écrit (jamais lancé).

#### 4 · Les chemins pris, et les impasses (pour ne pas les refaire)

| Essayé | Résultat | Ce qu'on fait à la place |
|---|---|---|
| Faire tourner Unreal sur ce PC | 8 Go, Intel HD 5500 : l'éditeur risque de ne pas s'ouvrir | navigateur (Three.js) ; Unreal pour construire, éclairer, filmer |
| **Unreal 5.8 installé sur `C:`** | ⛔ **bloqué vers la fin, alerte DP-06** : `C:` n'a que **12,8 Go libres** | 🙋 Mongazi : **annuler** dans le lanceur, réinstaller dans **`D:\Epic Games`** (créé, NTFS, 64 Go libres ; le lanceur refuse la racine `D:\`) |
| Prendre le contrôle de l'écran | pas disponible dans le terminal (il faut l'app Claude pour ordinateur + « Computer use ») | lanceur ouvert par lien interne `com.epicgames.launcher://ue/library` ; navigateur par l'extension Chrome |
| WaveSpeed (3D payante) | solde 0,04 $ | **voie gratuite** choisie par Mongazi |
| Démo `microsoft/TRELLIS` | en panne (CONFIG_ERROR) | **`microsoft/TRELLIS.2`** (poids MIT), qui marche |
| `pip install gradio_client` | PyPI ne répondait pas | l'outil parle le protocole Gradio 6 à la main |
| Hugging Face sans compte | quota de carte graphique épuisé | **jeton « read »** de Mongazi dans `secrets/huggingface.env` (compte « mongazi ») |
| Hugging Face avec compte gratuit | **limite de NOMBRE de calculs par jour** | `--detourer-ici` (détourage sur le PC, `rembg`) : 2 calculs par personnage |
| Mixamo avec un `.glb` | Mixamo n'accepte que FBX, OBJ ou .zip | `_outils/glb_vers_obj.py` (sans bibliothèque) → `afi-mixamo.zip`, texture en PNG |
| Kenney : téléchargement direct | lien signé derrière la session de la page | récupérer d'abord les cookies de la page, puis `/download-link/<id hex>` |
| `potted_plant_01` (Poly Haven) | 5,8 Mo (géométrie) | écartée, `potted_plant_04` (0,6 Mo) |
| Un `heredoc` Python avec du JavaScript | le shell casse sur les apostrophes | écrire le script dans un fichier, puis le lancer |
| `git push` d'un gros commit | erreur 408 (connexion lente) | `git -c http.postBuffer=524288000 push` |

#### 5 · Comment voir et tester

- **Voir** : `python monde/_servir.py` (construit puis sert) → `http://localhost:8765/` ;
  au téléphone sur le même Wi-Fi : `http://192.168.100.203:8765/` (l'adresse peut changer).
  Essais : `?direct=1` (sans écran d'ouverture), `?qualite=basse|moyenne|haute`, `?heure=21`, `?meteo=pluie|orage|clair|brume`.
- **Contrôler** : `python monde/_qc.py` (visite jouée jusqu'au WhatsApp, captures dans
  `monde/_vues/`, **un seul navigateur à la fois sur ce PC**).
- ⚠️ **Mémoire du PC** : 8 Go, souvent 1,2 Go libres ; Claude Code a déjà tué le serveur
  local par manque de mémoire. Fermer Edge aide.

#### 6 · Les comptes et les clés (aucune valeur ici)

| Quoi | Où | État |
|---|---|---|
| Hugging Face | `secrets/huggingface.env` (`HF_TOKEN`, lecture seule, compte « mongazi ») | ✅ |
| Mixamo (Adobe) | navigateur de Mongazi | ✅ connecté (dit le 2026-11-12) |
| Epic Games | lanceur | ✅ compte créé |
| Extension Claude pour Chrome | Chrome | ✅ installée, **liaison à vérifier** |
| WaveSpeed | `secrets/wavespeed.env` | solde 0,04 $ (non utilisé) |
| Cloudflare Workers AI (images gratuites) | `secrets/cloudflare.env` | ✅ |

#### 7 · Ce qui attend Mongazi ou Hillary

Le tableau complet est en bas de `VAGUES.md`. L'essentiel : **annuler Unreal sur C: et le
réinstaller sur D:** · **les photos d'Hillary + son accord écrit** (dans
`_partage\immersive  store 3D\hillary\`, dossier exclu de GitHub) · le questionnaire · son
TikTok · **ses gestes filmés** · les **panoramas 360°** et les vues du salon · les planches
de ses robes.

#### 8 · Trouvé en route (hors salon)

⛔ **Sur le site EN LIGNE d'Hillary**, l'Ensemble Jean et la Robe Émeraude affichent « Type de
vêtement introuvable » à l'étape des mesures (jeu `haut_jupe` inexistant). Rien corrigé sans elle.
