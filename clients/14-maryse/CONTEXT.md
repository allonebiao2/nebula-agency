# 14 · MARYSE (Maryse Djikpeto)

## 🔴 REPRENDRE ICI (état du 13/12, soir)
- **APERÇU EN LIGNE : https://apercu.maryse.pages.dev** (Cloudflare Pages `maryse`, branche `apercu`, déploiement `d3c1a2ae`,
  `noindex`, `?v=20261213i`), vérifié par le contenu servi, dans Chrome et dans le moteur de Safari. QC **77 verts**,
  détecteur de design à **0**.
- **SECONDE PASSE DU 13/12 AU SOIR** (Mongazi : « applique à 100 % ce qu'elle a dit ») : son message décomposé en 16
  demandes, toutes appliquées. Voir « FAIT le 13/12, seconde passe » juste dessous : caramel, taupe, crème, arrivée qui
  allume la bougie seule, ses photos dans des niches.
- **NOUVELLE IDENTITÉ « LUXE CHALEUREUX »** (13/12 au soir, retour écrit de la cliente) et **sa vraie signature « Les
  douceurs d'intérieur »** (plus jamais « Maison de senteurs ») : voir la section « FAIT le 13/12 au soir » juste dessous. **La production `https://maryse.pages.dev`
  reste VIDE** : les savons et les parfums sont encore des exemples, et les modèles 3D doivent être validés par Maryse.
- **SES VRAIES BOUGIES** : **Douce Vanille 12 000 F**, **Évasion Passion 12 000 F**, **Nuit Divine 7 000 F**, **Coffret 3 bougies
  30 600 F**, en 3D photoréaliste depuis le 13/12 au matin. **+ LA BOUGIE PERSONNALISÉE** (son vocal du 12/12), **sur devis** :
  le visiteur écrit son texte, l'étiquette s'écrit sur la bougie 3D, la demande part sur son WhatsApp. **Aucun prix affiché**.
- **Prochaine action** : lui montrer la seconde passe (lien de l'aperçu, en lui disant de laisser la page s'ouvrir : la
  bougie s'allume seule) et lui demander si l'effet est celui qu'elle voulait ; puis le message du dimanche 13/12 à 9 h (NEBULA Suivi, `nebula-apercus/prospects-jour/envois-2026-12-13-maryse.json`) :
  lui faire VALIDER les bougies 3D et la bougie personnalisée, obtenir ses prix par quantité, son minimum et son délai, puis
  les réponses de « Ce qu'il faut recevoir d'elle ». `main` seulement quand tout est réel et validé.
- **SON LOGO à la place du « M »** dans « Commander » (13/12, Mongazi : « Le M n'est plus censé être là mais plutôt le logo
  de Maryse ») : la flamme et « Maryse » (`logo-barre.webp`) en dorure (masque CSS, or brossé, un reflet qui passe une fois).
- **PROFONDEUR ET MATIÈRES dans tout le catalogue** (13/12 après-midi, demande de Mongazi) : voir la section du même nom
  plus bas. Cinq matières procédurales (`python _outils/matieres.py matieres`), trois voiles de lumière et une brume en 3D.
- **Affiche A4 + QR prête, AUX NOUVELLES COULEURS** (13/12 au soir : crème, lin chocolat, son nom en or net) :
  `assets/docs/Affiche_MARYSE_A4.pdf`, à n'envoyer qu'après la mise en production (le QR mène à `maryse.pages.dev`).
- **Argent** : 50 000 F (formulaire « Catalogue Digital + QR Code ») · **20 000 F déjà payés le 12/12** (notés dans l'appli du CAP)
  · **30 000 F à la livraison** · puis 20 000 F / 6 mois (hébergement et modifications).

## ✅ FAIT le 13/12, seconde passe : son message appliqué point par point · déploiement `d3c1a2ae`, `?v=20261213i`
Récit et tableau R1 à R16 : `_memoire/conversations/2026-12-13-maryse-identite-luxe-chaleureux.md` (« SECONDE PASSE »).
- **Jetons (remplacent ceux de la section suivante)** : crème `--papier #ebdec5` (barre, fenêtres, panier) · ivoire chaud
  `--carte #f2e7d3` (cartes) · `--ivoire #f4ead9` (texte sur caramel) · beige `#e2cdae` · champagne `#d9be97` · **caramel
  `#6e4524`** · **taupe `#cfbea9`** · chocolat `#2b1c14` · nuit `#1f140d` · or-nuit `#5e3d1e` (petits textes sur le taupe) ·
  `--verre rgba(241,229,207,.76)`. ⛔ `--creme`, `--papier-2` et `papier-creme.webp` n'existent plus.
- **Rythme des sections** : mur beige (héros) · couleur du produit (vitrine) · **lin CARAMEL** (maison,
  `lin-caramel.webp`) · **enduit TAUPE** (sur-mesure, `stuc-taupe.webp`) · champagne (contact) · lin chocolat (pied).
  Le chocolat reste en touches : écrin des senteurs, étiquettes et notes, invitation à glisser, pied, chargement.
- **L'arrivée** (« effet waouh ») : `body.arrive` + `etat.allumee` posés 0,48 s après l'ouverture du chargement (app.js) ;
  la bougie du héros s'allume seule (scene.js, `p > 0.1 || etat.allumee`), `.fond-lumiere::before` réchauffe la pièce
  (2,8 s) et `.geant .reflet` passe UNE fois sur MARYSE (calque plein + masque qui glisse, jamais de dégradé de texte).
- **Les niches de la maison** : `figure.arche` + SES photos (`douce-vanille-07`, `evasion-passion-04`, `coffret-02`,
  `srcset` HD) ; la lueur s'allume et la photo s'éclaire (luminosité 0,62 → 1) quand `.vu` est posé ; au téléphone, une
  rangée qu'on fait glisser (`scroll-snap-type: x`). ⛔ Les photos d'Évasion Passion de face : verre bleuté, écartées.
- **Fiche de la vitrine** : la phrase de SON étiquette (`p.phrase`) sous le nom ; les exemples gardent `ligneDe`.
- **Vitrine** : PC `vH 2,4 · vW 3,8 · cy 0,495`, téléphone `vW 2,2` ; couvercle moins haut et moins penché dans la vitrine.
- **Ornement** `.orne` : le filet et le petit cœur de son logo, sous « La maison » et « Sur mesure ».
- **Contrastes** : ivoire sur caramel 6,9 · or clair 5,4 · `#e3d2b9` 5,6 · encre chaude `#46331f` et or-nuit sur le taupe
  ≥ 4,5 jusque dans les ombres de l'enduit · encre-3 et or-texte sur la crème 5,2 et 4,8.
- **`og.jpg` et l'affiche** : photographiées EN HAUT (nom net), après l'arrivée, sans les cartes ; aimantation coupée.

## ✅ FAIT le 13/12 au soir : identité « luxe chaleureux », arrêt sur chaque étape, chargement · déploiement `a2d53bc5`, `?v=20261213h`
Récit complet : `_memoire/conversations/2026-12-13-maryse-identite-luxe-chaleureux.md`.
- **Son retour** (relayé par Mongazi) : trop de blanc, pas assez de relief ; un « effet waouh » ; crème, ivoire, beige chaud,
  caramel, taupe, touches de brun chocolat et de champagne doré ; écritures derrière les bocaux plus discrètes ; des
  contrastes, pas un site sombre ; **« Les douceurs d'intérieur » remplace « Maison de senteurs »**.
- **Sections** : mur du héros en **enduit poli** (`stuc.webp`) · socle en **marbre chocolat** (`marbre-chocolat.webp`) · vitrine
  à la teinte du produit · « La maison » en lin chocolat · sur-mesure crème (`papier-creme.webp`) · contact champagne
  (`stuc-champagne.webp`, cachet bronze) · pied chocolat nuit. Tout est fait par le code : `python _outils/matieres.py`
  (le marbre) et `python _outils/matieres.py matieres` (les autres).
- **Jetons** : papier `#f3eadc` · carte `#f8f1e6` · crème `#eadac0` · beige `#e2cdae` · champagne `#d9be97` · chocolat
  `#2b1c14` · nuit `#1f140d` · encre `#2b1d14` / `#57432f` / `#6a5644` · or `#b98d4a`, or vif `#d6b06a`, or texte `#7d5726`,
  or foncé `#6b4520`, or clair `#e8cd96`.
- **Contrastes mesurés** (texte fin) : encre-3 sur papier 5,8 · sur crème 5,0 · sur beige 4,5 · ⛔ sur champagne 3,9 ;
  or-texte sur papier 5,4 · crème 4,7 · ⛔ beige 4,2 · ⛔ champagne 3,6 ; or-foncé sur beige 5,4, sur champagne 4,7 ; encre-2
  sur champagne 5,2. Sur le chocolat : or clair 10,6, `#dccdb8` 10,5, `#cdbca6` 8,9. **Sur le champagne : or foncé et
  encre-2 seulement.**
- **MARYSE** au héros : **or PLEIN** `#b4853f` + le brossé de `or.webp` (⛔ jamais de dégradé dans les lettres : le
  détecteur le relève comme un tic d'IA), relief sur un calque à part (`.relief`), mise au point qui le floute.
- **Écritures derrière les bocaux** : 3 rangées (au lieu de 11), opacité 0,06 et 0,1, floues : une empreinte, pas un titre.
- **Arrêt sur chaque étape** (Mongazi : « chaque scroll tombe sur la fin d'une animation ») : `scroll-snap-type: y
  mandatory`, crans `scroll-snap-stop: always` sur le héros, la vitrine et `.cran-notes` (88vh = la bougie allumée, ses
  notes sorties). La suite se lit librement. ⚠️ `scrollTo()` est aimanté lui aussi : les outils de capture coupent
  l'aimantation (`voir.py`), et le QC s'en sert pour prouver les arrêts.
- **Chargement** : son style et son script sont DANS `index.html` (en-tête) ; `app.css` est appelé après lui, dans le corps.
  Fond chocolat, son logo COMPLET en dorure (`logo-complet-masque.webp`, préchargé en `crossorigin`), un reflet, la
  mèche, sortie en éclosion de lumière. Mesuré dans la page en ligne : **logo lancé à 0,7 s (Safari), 1,0 s (Chrome)**.
  La 3D attend ses images (6 s au plus) : plus de rose noire.
- **Notes du héros au téléphone** : rapproché ramené à 4 % (10 % sur PC), notes redescendues : les trois sont lisibles.
- **Photos HD** : 13 sur 14 gardées, **Nuit Divine 03 retirée** (« BOUGIES » réécrit « HOUGIES »).
- **Contrôles ajoutés** : arrêts sur étape, photo HD d'une bougie en vrais pixels, **la vitrine DESSINE le produit** (écart
  de détail du cœur contre le mur nu), le chargement démarre son logo et se retire. ⚠️ Le détecteur porte deux exceptions
  écrites dans `index.html` (le crème voulu par elle, `.fond` sans texte).
- ⏳ L'affiche A4 et `og.jpg` gardent l'ancien blanc : à refaire aux nouvelles couleurs avant la mise en production.

## ✅ FAIT le 13/12 : SON logo à la place du « M » · déploiement `97aff36e`, `?v=20261213c`
- Le cachet doré « M » (une lettre inventée en attendant son logo) devient **son logo** : la flamme et « Maryse »
  (`logo-barre.webp`) posés en **masque CSS** sur de l'or brossé (`or.webp` + dégradé), relief par l'ombre du parent, un
  reflet qui le traverse une fois à l'apparition. Jamais tourné. Le pied garde le logo complet.
- **`_outils/logo.py` : `sans_debris()`** retire ce qu'une coupe attrape d'une autre ligne : l'accent du « É »
  d'INTÉRIEUR montait dans la bande du nom et faisait un petit trait doré sous le « e » (`logo-barre`, `logo-ligne`).
- ⛔ **PIÈGE, et il était en ligne une heure** (`907eeefa`) : pour satisfaire le détecteur, le cachet se dévoilait par un
  `clip-path: circle(0%)` posé sur l'élément OBSERVÉ. Chrome compte ce clip-path dans IntersectionObserver : intersection
  nulle, `.vu` jamais posé, **le cachet ne s'affichait plus**. Mesuré : 0,00 avec, 1,00 sans. Le cercle est maintenant sur
  le `span`, et **le QC le vérifie** (« Commander montre SON logo et il se dévoile »). La retouche avait été faite APRÈS
  le QC et les photos : après toute retouche, relancer le QC et regarder la section.
- Contrôles : QC **61 verts** · détecteur à **0** · vérifié en ligne dans un vrai navigateur (logo dévoilé, aucune erreur).

## ✅ FAIT le 13/12 après-midi : profondeur et matières dans tout le catalogue · déploiement `907eeefa`
Mongazi : « Ajoutes plus de profondeur et de textures dans le catalogue entier ».
- **Cinq matières, faites par le code, aucune image générée** (`_outils/matieres.py`, `python _outils/matieres.py matieres`
  pour les recuire seules) : `papier.webp` (papier de coton, fibres), `cire.webp` (marbrures et givre), `lin.webp` (toile
  de lin), `or.webp` (or brossé, stries et paillettes), `grain.webp`. ⚠️ **Papier, cire et lin sont des GRIS NEUTRES** (128
  = rien) fondus en CSS par `background-blend-mode: hard-light` : en RGBA, la couche alpha (compressée sans perte) pesait 10
  fois plus (871 Ko → 6 Ko). L'or et le grain restent des voiles RGBA en mélange normal.
- **Où** : la vitrine (le monde de couleur est une cire, le nom y est GRAVÉ : arête claire dessous, ombre dessus ; lumière de
  studio : flaque derrière le produit, sol plus sombre, bords dans l'ombre), les cartes (papier de coton, avec épaisseur :
  arête claire, ombre de contact, ombre portée), « La maison » et le pied (toile de lin, lumière d'une bougie hors champ),
  boutons et cachet (or brossé, relief), fiche détail (alcôve de cire à la couleur du produit, **`--teinte` posée par
  app.js**, plus `style.background` qui écrasait la matière), panier, sur-mesure, champs (creux).
- **Profondeur au défilement** (`data-profondeur` dans la page, `profondeurDom()` dans app.js) : la lumière de la maison, le
  pot du sur-mesure et le cachet glissent moins vite que le texte. On mesure le CONTENEUR, jamais l'objet déplacé. Le mur du
  nom glisse de 3,2 % par produit (`--mur`) : il est loin derrière.
- **3D** (scene.js) : trois voiles de lumière accrochés à la caméra (grains d'or derrière le produit, taches tendres entre
  les deux, gros flous devant, gardés sur les bords), décalés comme des objets réels au glissé et quand la caméra tourne ;
  **brume** (`THREE.Fog`) à la couleur du monde (`etat.teinte`) : les produits voisins s'y fondent. Posée avant la
  compilation des shaders. Figés si mouvement réduit.
- ⚠️ **Le cachet** n'apparaît plus en fondu (le détecteur de design le relevait : de l'or sous une opacité nulle) : il se
  dévoile en cercle (`clip-path`).
- Contrôles : QC **59 verts** · détecteur `impeccable detect site/index.html` à **0** (ℹ️ sur la page servie, il relève 4
  petits sur-titres au-dessus des titres, déjà là avant, non touchés) · 390 : 52 à 57 i/s · 1440 : 43 à 60 i/s · aucune erreur.

## ✅ FAIT le 13/12 au matin : bougie personnalisée, 3D photoréaliste · déploiement `4afeccef` sur `apercu`, QC 59 verts, `?v=20261213a`
- **La bougie personnalisée** (son vocal du 12/12 : des clientes lui demandent des bougies personnalisées pour une soutenance,
  un mariage…, et le prix « dépend de la quantité ») :
  - un produit du catalogue (`bougie-personnalisee` : `perso: true`, `surDevis: true`, `prix: null`), le pot de Douce Vanille
    sur son **étiquette vierge** (`cire-vierge.webp`, fabriquée par `produits.py` : la cire vue par le film, sans le texte) ;
  - **`site/assets/js/perso.js`** : l'étiquette dessinée dans un canvas (occasion, texte, date, petit mot, parfum, « Made in
    Bénin »), qui est **aussi la texture de la bougie 3D** (`corps.toile`, rafraîchie à chaque lettre par `majEtiquette()`) ;
    un aperçu 2D du pot ; la fenêtre `dialog#perso` (occasion, texte obligatoire, petit mot, date, **nombre de bougies
    obligatoire**, parfum, prénom, téléphone, précisions) ; un message WhatsApp à Maryse qui demande son devis ;
  - la section **`#evenements`** « Votre événement, sur l'étiquette. » : trois étapes, « Le prix dépend du nombre de bougies »,
    l'étiquette d'exemple (« Awa & Koffi ») s'écrit à l'or quand on arrive dessus (dessinée d'un coup si mouvement réduit) ;
  - exclue des pastilles du héros et de la vedette ; « Personnaliser » remplace « Ajouter » dans la fiche.
  - ⛔ **Aucun prix, minimum ni délai inventé** : la page dit « Prix selon la quantité », Maryse répond avec son devis.
- **La 3D photoréaliste** (Mongazi : « de la super 3D avec de la vraie texture, carrément photoréaliste ») :
  - **les roses** : un relief tiré de SA photo du dessus (`relief.png` : dôme par distance au bord, détail de la photo), sa
    photo projetée dessus ; la rose de Nuit Divine en beige sable, mesuré sur sa photo ;
  - **le dessus de cire** photographié (`dessus.webp`), **mèches de coton blanc**, flaque de cire et braise quand elle brûle ;
  - **les étiquettes** : chaque ligne du fond ramenée au blanc crème à sa propre luminosité (le haut de la bande reflétait le
    ciel, bleu 251 contre rouge 222) ;
  - **le verre givré** : de face, la rose reste NETTE sous le film du logo (un film collé rend le dépoli transparent : ses
    photos de face le montrent) ; de dos, elle n'est plus qu'une **lueur rose floue** (`lueurRose`, calculée dans le shader le
    long du regard), qui rougeoie quand la bougie brûle ;
  - **le coffret** : incliné vers le visiteur, son intérieur d'après ses trois photos : carte « MERCI » derrière Douce Vanille
    (ses petites lignes restent illisibles, comme sur la photo), papier de soie rouge en touffes, ruban doré frisé, sachet de
    cellophane plein de grains sombres ; ombres le long des parois.
- **Galerie** : seulement les détourages parfaits. Retirées : nuit-divine-01 (le livre se voit au travers du verre clair),
  coffret 01 et 03 (tenus à la main sur fond blanc, la main reste collée à la boîte).
- **Fluidité** : tous les shaders sont compilés d'avance, en tâche de fond (`renderer.compileAsync`) : le premier passage sur
  la bougie personnalisée figeait la page **3,5 s** (le coffret voisin compilait ses matériaux), il fait **133 ms**. 60 i/s au
  format téléphone sur ce PC.
- **QC 59 verts** : la bougie personnalisée de bout en bout (section, fenêtre, étiquette 3D qui change, refus d'une demande
  incomplète, message sans aucun prix), les fichiers 3D de chaque bougie, `son.js` comparé au socle sans les fins de ligne.

## ✅ FAIT le 13/12 dans la nuit : ses vrais produits · déploiement `56cd9f5d` sur `apercu`, QC 42 verts, `?v=20261212f`
- **Ses données, mot pour mot** (ses messages du 12/12) dans `catalogue.js` : nom, parfum, couleur (« Blanc crème »), contenant,
  la phrase de chaque étiquette, le prix. Nuit Divine : son texte disait « PRODUIT : DOUCE VANILLE » par erreur, l'étiquette
  dit NUIT DIVINE, parfum **Lavande** (la question du vocal est tranchée). Aucune contenance, durée ni dimension inventée : la
  fiche dit « Contenant » et « Fabrication : Au Bénin » (écrit « Made in Bénin » sur ses étiquettes).
- **Le coffret** : ses trois bougies, **toutes en verre givré avec couvercle de bambou** (Nuit Divine aussi, dans le coffret),
  boîte blanche aimantée, papier de soie rouge, une carte. **Prix 30 600 F** (le sien). ⚠️ **Elle ne lui a pas donné de nom** :
  « Coffret 3 bougies » en attendant ; « Le coffret des humeurs » est une proposition à lui faire, pas un fait.
- **`python _outils/produits.py`** fabrique tout depuis `_sources/photos/` (hors git) : galerie détourée (masques BiRefNet de
  `_sources/_travail/masques/`), **la cire déroulée** de chaque bougie, l'en-tête d'étiquette, le bambou, `site/assets/js/medias.js`.
  - **L'étiquette est un FILM TRANSPARENT** imprimé, collé sur le verre : on y voit la cire et la rose. Sous la ligne « LES
    DOUCEURS D'INTÉRIEUR », la photo de face est donc **déroulée** autour du pot (x = c + r·sin θ, y = ligne − b·(1 − cos θ)) :
    c'est elle qui habille le pot. Au-dessus, la photo montre la rose à travers le film : l'en-tête (flamme, « Maryse », la
    ligne) vient de **son logo**, coupé dans le blanc sous « LES DOUCEURS D'INTÉRIEUR ». Le raccord ne se voit pas.
  - **Mesuré sur les trois photos** : le logo imprimé fait 0,30 de la hauteur du pot, et la cire arrive à la ligne du slogan.
    Les trois pots ont donc la même hauteur, et une seule mise en page sert aux trois (`MISE`). Le haut du logo tombe à 0,869,
    mesuré 0,86 à 0,87 sur les photos.
  - Flancs et dos : **pas** la couleur du bord de la photo (le verre y est assombri par l'angle, teinté par la table verte vue
    au travers) mais le fond de la fenêtre de l'étiquette, ligne par ligne, blanchi pour le verre givré.
  - **Bambou** : grain et cercle de la vue du dessus (DV-04), couleur de la vue de trois quarts (DV-01), parce que la première,
    en lumière froide, rendait le bambou gris (183, 173, 175 au lieu de 213, 193, 155).
  - Galerie : **nuit-divine-01 exclue** (son masque emporte le livre posé derrière) ; un couvercle posé à côté est retiré
    (plus grande composante gardée) ; le coffret garde ses photos entières, recadrées sur la boîte (sans la main ni le sol).
- **La 3D** (`scene.js`, `potReel`, `coffret`) : verre **givré** (droit, couvercle de bambou) ou **clair** (gobelet évasé, fond
  épais) ; **rose de cire** en dôme (pétales en spirale, couleur par bougie) ; **une ou deux mèches**, autant de flammes ; le
  **couvercle se soulève** et flotte quand la bougie s'allume ; la cire, la rose et le verre givré prennent la lueur de la flamme.
  ⚠️ Le verre givré est en **deux faces** : la paroi du fond, PUIS la flamme, PUIS celle de devant. La fenêtre du film y est plus
  claire (on voit la flamme et la rose au travers, comme sur ses photos).
- Icônes des notes du héros par bougie (gousse, fruit de la passion, lavande ; goutte ; pot). Panier, message WhatsApp et secours
  sans 3D montrent la **photo** du produit. Fiche détail : sa phrase, une **galerie** avec vignettes.
- ⚠️ **Détourage** : le quota gratuit ZeroGPU s'épuise vite (8 photos le 12/12). Repli **sans quota** :
  `BIREFNET_ESPACE=BrianCassidy/birefnet-background-removal`. Le serveur ZhengPeng7 a **renommé ses poids** (« General »
  refusé ; `BiRefNet`, `BiRefNet_HR`…) : `birefnet_hf.py` est à jour.

## ✅ FAIT le 12/12 dans la nuit (après le plantage du PC) · déploiement `70d535ed` sur `apercu`, vérifié par le contenu
- **Son VRAI logo** (`_sources/logo/logo-maryse-original.jpg`, « Maryse · Les douceurs d'intérieur · Bougies bien-être »),
  détouré par la CHROMA `R - B` en or uni (`python _outils/logo.py`) : barre (flamme + nom ; flamme seule au téléphone),
  pied (logo complet), favicons PNG. ⚠️ `.marque img` l'emporte sur `.marque-mot` : le masquage du téléphone s'écrit
  `.marque .marque-mot` (sinon les deux logos s'affichent et le bouton panier tombe à 28 px).
- **Son vocal** (`_outils/transcrire.py`, texte hors git) : **OUI, des coffrets de 3 bougies**, une par humeur. Les 3 bougies
  d'exemple portent désormais SES senteurs : **Vanille** (« t'enveloppe, te réchauffe le cœur »), **Fruit de la passion**,
  **Lavande** (⚠️ entendue « la vente » : **à confirmer avec elle**). Notes, contenance, durée : encore des exemples.
- **« Le coffret des humeurs »** (nom provisoire, ⚠️ à valider par Maryse) : forme `coffret` dans `scene.js` (boîte crème
  cerclée d'or, couvercle derrière, les 3 bougies du catalogue dedans par `trio`, celle du milieu s'allume), dessin
  d'attente dans `dessins.js`, fiche détail qui liste les 3 bougies, libellé « Coffret ». Le héros ne montre que les pots.
- Coffrets de parfums et bougies « en forme » : plus tard (elle le dit). QC **40 verts**, version `?v=20261212e`.

## La cliente
- **Marque** : MARYSE · santé & bien-être · Cotonou · amie de Mongazi, **cliente payante** (pas un site offert).
- **WhatsApp** : +229 01 66 36 44 44 (`2290166364444`) · e-mail dans le formulaire (gardé hors du dépôt, qui est public)
- **Présence en ligne** : Facebook / Instagram, TikTok (liens à recevoir)
- **Ce qu'elle vend** : bougies parfumées de bien-être, savons décoratifs, parfums sélectionnés et conditionnés.
- **Ses mots** : « bien-être, senteurs, art de vivre », « élégance, douceur, plaisir des senteurs, soin apporté aux
  détails », « pour se faire plaisir ou pour offrir », « une marque moderne, accessible et reconnaissable ».
- **Commande (formulaire du 12/12)** : objectif vendre · délai le plus vite possible · style luxe & élégant · **blanc et or** ·
  français · options : boutons WhatsApp, galerie photos, musique d'ambiance, affiche PDF A4, Google Maps, section avis · logo à venir.

## La demande de Mongazi (12/12) et ses deux références
- Catalogue **en 3D au défilement**, axé **directement sur les produits**, accès rapide, « effet wow poussé au maximum mais
  ultra rapide pour l'achat, sans chichi », **un modèle 3D par produit** depuis ses vraies photos.
- **FOLIA** (TikTok « Client Paid 2000 $ », bières) : 3-4 bouteilles côte à côte, on glisse, le fond change d'un coup, chaque
  produit a sa couleur et son nom répété en motif, révélé par des bulles qui s'étendent. Logo en haut, rien d'autre.
- **KERNEL** (sac à dos, fait sur motionsites.ai) : le nom en lettres géantes DERRIÈRE le produit qui flotte en 3D, panneaux de
  verre (couleurs), vue éclatée, gros plan, configurateur « Build your Kernel » (360° au doigt, options, « Add to stack »).
- Vidéos copiées dans le scratchpad de la session (données externes, jamais dans git).

## Les 12 décisions de Mongazi (12/12, questionnaire)
1. **Prix** : 50 000 F du formulaire (20 000 payés, 30 000 à la fin). 2. **Structure** : les deux mariés (ouverture KERNEL,
vitrine FOLIA, commande). 3. **Démarrage** : tout de suite, avec des produits d'exemple. 4. **Adresse** : maryse.pages.dev
(gratuit). 5. **Décor** : marbre blanc et or. 6. **Couleurs** : chaque produit a la couleur de sa senteur. 7. **Typo** : Didone
de parfumerie. 8. **Effets** : les QUATRE (la bougie s'allume, 360° au doigt, les notes qui s'échappent, la fumée qui écrit
MARYSE). 9. **Accès** : onglets fixes + glisser. 10. **Commande** : fiche COMPLÈTE (prénom, téléphone, adresse, date, cadeau +
petit mot). 11. **Coffret** : ⏳ **produits seuls pour le moment**, Mongazi a posé la question à Maryse. 12. **Musique** : jazz lounge.

## Ce qui est construit (12/12)
- **La phrase** : une maison de senteurs, c'est une **flamme** qui réveille un parfum.
- ⚠️ **Palette remplacée le 13/12 au soir** par le « luxe chaleureux » qu'elle a demandé (voir plus haut) ; la typo reste.
- **Palette et typo (12/12)** : blanc de marbre `#f5f4f2` (jamais #fff), encre `#201913`, or uni `#a98138` ; Gloock (la voix) +
  **Albert Sans** (le texte). ⛔ Ni crème (`#f7f3ec`) ni Instrument Sans ni texte en dégradé ni halo coloré : le contrôle de
  design (`impeccable detect site/index.html`) les relève comme tics de sites faits par IA ; il est à 0 depuis le 12/12.
- **Chargement** : la fumée écrit MARYSE (SVG, turbulence qui s'apaise), une mèche avance. 1,7 s la première fois, 0,5 s ensuite.
- **Héros (KERNEL)** : MARYSE en Gloock géant, **or uni** `#a98138`, la bougie en 3D sur un socle de marbre cerclé d'or ; panneau
  « Bougies, savons et parfums de bien-être » + « Voir les produits » à gauche, **senteurs** (les 3 bougies) à droite. On glisse :
  la bougie s'**allume** (flamme en shader, halo, lumière, bruitage « feu »), les panneaux s'effacent, les **notes s'échappent**
  (tête, cœur, fond : dessins au trait doré + étiquettes). Au téléphone, le grand nom s'efface et les notes montent au-dessus.
- **Vitrine (FOLIA)** : les produits de la famille en arc, celui du centre en grand, les voisins qui dépassent ; **le fond prend
  la couleur de la senteur**, le nom répété en motif, révélé par **7 bulles** (`clipPath` SVG) ; étiquettes animées sur le produit
  (point d'or, trait, pastille sombre : senteur, contenance, durée) ; fiche (nom, senteur, prix, Détails, Ajouter, points).
  Glisser hors du produit = produit suivant ; **glisser SUR le produit = le faire tourner** (360°, élan, l'étiquette revient face
  à soi) ; toucher le produit = la fiche ; flèches et clavier.
- **Fiche détail** (`<dialog>`) : visuel, notes, contenance, durée, dimensions, quantité, « Ajouter à ma commande ».
- **Commande** (`commande.js`) : panier multiple + fiche complète (prénom, téléphone 01 XX XX XX XX, adresse, date, emballage
  cadeau, petit mot), refuse une fiche incomplète, puis **un seul message WhatsApp** ; un prix absent s'écrit « prix à confirmer ».
- **La maison** (sombre, ses mots, 3 piliers dont les dessins se tracent) · **Contact** (cachet « M » qui se pose, WhatsApp) ·
  **Avis** et **Google Maps** cachés tant que vides (jamais de faux avis).
- **Son** : socle `son.js` (au caractère près), « Jazz Lounge Restaurant Music » d'alex-morgan (Pixabay 563576, **pas de Content
  ID**), boucle sans couture de 2 min 15, -12,4 LUFS, crête -1,6 dBFS, 0,66 téléphone / 0,57 PC ; bouton du son en haut à droite
  sous la barre ; bruitages synthétisés (goutte au toucher, feu, page, cristal). **Le MP3 n'est pas dans git** (licence).
- **Marbre** cuit par calcul (`_outils/matieres.py`, aucune image générée) · **image de partage** = la vraie scène 3D (`image_partage.py`).
- **Fluidité mesurée** : 54 à 60 i/s (Playwright, GPU), finesse adaptative (1 à 2), aucun flou sous la scène au téléphone.

## Publier, contrôler (depuis `clients/14-maryse/`)
- Serveur : `python _outils/servir.py 8796` (tâche de fond) · planches : `python _outils/voir.py 390|1440 <dossier>` (à REGARDER)
- **QC** : `python _outils/qc.py` → **77 verts** attendus (13/12 au soir ; détecteur :
  `sh ../../.claude/skills/impeccable/scripts/impeccable detect site/index.html` → 0) (fichiers, son au standard, version unique, WhatsApp, glissé, fiche
  complète, débordements, cibles tactiles, console, 404). Un navigateur à la fois (PC de 8 Go).
- **Musique** (si `site/assets/son/musique.mp3` manque) : `python _outils/musique.py` (depuis `_sources/son/`).
- **Publier** : `python _outils/distribuer.py` puis
  `set -a && . ../../secrets/cloudflare.env && set +a && wrangler pages deploy _dist --project-name maryse --branch apercu --commit-dirty=true`
  (**`--branch main` seulement quand les vrais produits sont là**). Vérifier par le CORPS avec un vrai `User-Agent` (l'alias met
  quelques secondes à basculer).
- ⚠️ **Bumper `?v=`** (aujourd'hui `20261212f`) dans `index.html`, `app.js` et `commande.js` à chaque modification d'un JS ou du
  CSS : `_headers` garde `/assets/*` une heure (jamais `immutable`, les images n'ont pas de `?v=`).
- ⚠️ **À la mise en production** : repasser `og:url` et `og:image` de `apercu.maryse.pages.dev` à `maryse.pages.dev` (le QC
  l'exige dès qu'il n'y a plus d'exemple), et retirer `noindex` quand Maryse a validé.

## Plan technique des vrais produits
- ✅ **Les bougies en pot sont faites ainsi** (13/12) : `_outils/produits.py` (photo déroulée + verre, rose, mèches modélisés) ;
  pour une nouvelle bougie, ajouter sa photo de face et ses lignes (haut de bande, bas, fond, b) dans `BOUGIES`, la détourer,
  relancer. Les lignes se lisent sur une planche quadrillée de la photo (voir la conversation du 13/12).
- **Ronds** (flacons cylindriques) → « le tour » : `python monde/_outils/tourner_produit.py photo-detouree.png brut.glb`.
- **Non ronds** (savons sculptés, flacons à facettes) → TRELLIS : `python monde/_outils/en_3d.py photo.png --sortie brut.glb
  --texture 2048 --faces 100000`, puis la vraie photo projetée de face (l'IA brouille tout texte d'étiquette).
- **Finir** : `python monde/_outils/finir_produit.py brut.glb fini.glb --hauteur-cm N` (taille réelle, 0,65 Mo par produit).
- **Brancher** : `scene.js` fabrique aujourd'hui les formes (`pot`, `savon`, `flacon`) ; ajouter un chargeur GLTF (copier
  `GLTFLoader` en local) qui remplace la forme quand `catalogue.js` donne `modele`. Garder les ancres des étiquettes et le
  sommet de la mèche par produit.
- ⛔ Chaque modèle 3D est **validé par Maryse** avant la production. ⛔ Aucun produit généré par IA. ⛔ Aucun prix inventé.

## Ce qu'il faut recevoir d'elle
0. **REÇU le 12/12** : photos des 3 bougies et du coffret, nom, parfum, couleur, contenant, phrase, prix de chacun. Aussi
   d'anciennes commandes (Sensualicia, étiquette personnalisée, 3 000 F ; une boîte rose, bougie en forme de rose + petite
   Évasion Passion, 7 000 F ; une petite bougie à fleur violette sans aucune information) : **rien n'en est publié**.
   À lui demander : le **nom du coffret** ; **Nuit Divine existe-t-elle aussi en verre givré** (c'est le cas dans le coffret) ;
   contenance, durée de flamme, dimensions ; si les commandes personnalisées (étiquette à son nom, boîte rose) deviennent une
   offre « sur commande » (et l'accord de la cliente Sensualicia avant de montrer son étiquette) ; la bougie violette.
   **Le coffret** : une photo posé sur une table, sans la main, sur un fond uni (les 01 et 03 sont inutilisables).
0 bis. **Bougies personnalisées** (la page les vend SUR DEVIS) : ses prix selon la quantité (par palier ?), son minimum de
   commande, son délai de fabrication, si le parfum et la couleur se choisissent, qui fait l'étiquette (elle ou NEBULA), une
   photo d'une bougie personnalisée déjà faite (avec l'accord de la cliente) pour remplacer l'exemple « Awa & Koffi ».
1. **Photos des savons et des parfums** : 6 par produit (face, dos, côté, trois-quarts un peu au-dessus, dessus, étiquette de
   près), **en « Document »** (les photos des bougies sont arrivées compressées par WhatsApp, 810 × 1080).
2. **Par produit** : nom, prix, contenance, senteur (notes), durée de combustion (bougies), **dimensions en cm**, variantes, stock.
3. **Logo** haute définition · liens TikTok / Instagram / Facebook · adresse ou point de retrait (Google Maps) · livraison.
4. Avis réels (captures, avec accord) · **coffrets** : oui ou non (Mongazi lui a demandé le 12/12).
5. ✅ **Affiche A4 + QR FAITE le 13/12** (`python _outils/affiche.py`, serveur 8796 lancé ; `--sans-3d` réutilise la scène
   déjà rendue) : `assets/docs/Affiche_MARYSE_A4.pdf` (+ `.png`, `qr-maryse.png/.svg`). Le haut est la VRAIE scène 3D du héros
   (Douce Vanille allumée, MARYSE en or), le bas son logo, ses 3 senteurs + le coffret, la bougie personnalisée sur devis,
   son WhatsApp. QR vers **https://maryse.pages.dev**, décodé sur le fichier ET sur l'affiche. ⛔ **Ne l'imprimer et ne
   l'envoyer qu'une fois la production en ligne** (aujourd'hui l'adresse est vide). À refaire si le coffret reçoit son nom.

## Pièges rencontrés ici (détail : `_memoire/apprentissages/2026-12-12-catalogue-3d-sticky-et-etiquettes.md`)
- Un titre DOM DERRIÈRE la 3D et des panneaux DEVANT : trois calques collants frères (fond, toile, contenu), parce qu'un
  `position: sticky` crée toujours son propre contexte d'empilement.
- Des étiquettes posées en coordonnées d'écran dans une section qui défile dérivent : soustraire le haut de leur conteneur
  (les notes remontaient de 211 px pendant le passage à la vitrine).
- Une étiquette enroulée sur un cylindre se dessine aux proportions du cylindre (circonférence / hauteur ≈ 7,8), sinon le
  texte s'étire et fait le tour du pot.
- Le contrôle du socle `verifier_son.py` cherche `son.js` à la racine du site : ici ses 4 règles sont reprises dans `qc.py`.
- Le jeton Workers AI (`image_cf.py`) a répondu 401 le 12/12 : le marbre a été calculé à la place (meilleur ainsi).
- Le détecteur de design ne lit pas `clamp()` : la section sombre passait pour « sans retrait » ; des paliers `@media`
  donnent le même rendu et le contentent (aucune exception ajoutée).
