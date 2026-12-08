# Ce que font les praticiens (TikTok, recherche du 08/12/2026)
30 vidéos relevées (recherches « claude higgsfield 3d scroll website », « site web 3d scroll claude code », « 3d scroll
website tutorial awwwards »), 18 téléchargées, sous-titres + descriptions lus, 4 regardées image par image.
Complète `MAITRISE.md` (technique) et `../videos/` (les vidéos de Mongazi).

## Qui, combien, quoi
| Compte | Vues | Ce qu'il montre | La leçon |
|---|---|---|---|
| @webloved | 3,8 M · 1 M · 963 k · 883 k | sites « award » avec Claude ; une tour où l'on **choisit son étage sur la photo** | les étapes en légende (voir plus bas) ; il vend une « Academy » et des sites par e-mail |
| @nomadatoast | 630 k | Emergent (agent E1, Claude dedans) : une **vidéo d'asset** + un site d'inspiration → site « 3D » | « tu peux le vendre comme un service » |
| @webforge6 | 268 k · 106 k · 12 k | le flux gratuit : **image produit → Google Flow (image de début et de fin) → JPG à 30 i/s → canvas au défilement** ; le site de **Pear** décortiqué ; une visite multi-étages en **vraie 3D** (Three.js, drag-to-look, changement d'étage) | Pear : « ce n'est pas une vidéo, c'est une séquence d'images reliée au défilement : le ressenti 3D sans scène 3D » |
| @docmo.agency | 162 k · 64 k | **un restaurant de burgers** : 10 photos IA Higgsfield, moteur de défilement 700 lignes Claude Code, **burger éclaté en couches nommées**, configurateur « Build your prime » avec prix, **bruitages de grésillement** ; une villa en 200 images | « un restaurant a payé 8 000 $ un site comme ça l'an dernier » ; « les agences immobilières facturent 10 000 € » |
| @emilyvisualiser | 5 k | une tour sur plan : **choisir l'étage**, passer le balcon, **360° dans l'appartement**, **curseur heure dorée → nuit** | ⭐ « Ce qui fait le réel vient AVANT : décider **la pierre, le verre et le soir exact** avant de générer, pour que chaque vue appartienne au même immeuble. Laissée seule, l'IA donne la même tour de verre que tout le monde. **L'essentiel du travail, c'est de lui dire ce qu'il ne faut pas faire.** » |
| @janm_ux | 38 k | Claude (Opus 5.5, effort Extra) + connecteur Higgsfield ; « **la clé : convertir la vidéo en séquence d'images** » | |
| @correeyyyyyy | 32 k | connecteur Higgsfield (`higgsfield.ai/mcp`) ; d'une annonce d'hôtel → vidéos de visite par pièce → les vendre au propriétaire | prospection : on fabrique AVANT d'appeler |
| @sebintel, @theaiscaler, @madebyeveren | 243 k · 197 k · 348 k | outils « un prompt = site 3D » ; bibliothèques de prompts d'animation (« motion sites ») | c'est la **commodité** : tout le monde l'aura |
| @maxencetison.fr (18 min, FR) | 92 k | Claude **écrit directement dans les fichiers d'un projet CapCut** (pas de pilotage de l'écran : lent, cher en jetons, médiocre) ; Higgsfield sert au **motion design en code (sans crédits)** et aux images/vidéos (avec crédits, Seedance 2.5 pour un plan de coupe) ; références de style prises sur Pinterest | pour LA BOBINE et les pubs : générer des fichiers de projet modifiables, pas des vidéos figées |

## Les recettes, telles qu'ils les donnent
- **@webloved, « site 3D fou »** : 1. Claude planifie la structure · 2. textes premium + sections · 3. idées d'animations, particules, effets · 4. scènes 3D dans **Spline** · 5. CSS + interactions **Three.js** · 6. lancer.
- **@webloved, « cinématique au défilement »** : plan d'animation cinématique → prompts de profondeur, parallaxe, caméra → **Three.js + GSAP + ScrollTrigger** → le défilement pilote zoom, échelle, transitions → **images en couches pour l'illusion de profondeur** → easing, lumière, ombres → « affiner jusqu'à ce que ce soit **une seule scène continue** ».
- **@webloved, « award »** : concept cinématique + direction visuelle forte · plein écran, défilement immersif · couches, particules, profondeur · **typo grasse, minimale, intentionnelle** · révélations, fondus, image qui s'agrandit · curseur et survols discrets · **affiner l'espacement, le timing, le rythme** · « **l'expérience d'abord, pas les animations** ».
- **@webloved, Claude + Higgsfield** : scènes générées en MP4 → Claude les pose en **textures vidéo sur des plans WebGL**, déclenchées à 25 / 50 / 75 % du défilement ; un 2e plan en fond de héros (autoplay, muet, en boucle) ; GSAP pour les fondus avec poussière de particules.
- **@webloved, l'étage sur la photo de la tour** : mesurer en px le toit et le sol, compter les étages (26) ; hauteur d'étage = (sol − toit) / 26 ; au survol, niveau = 26 − floor((y − toit) / hauteur), borné 1-26 ; **une bande lumineuse** d'un étage (dégradé transparent → bleu 0,6 → transparent) ; une ligne SVG vers un panneau au chiffre géant (`tabular-nums`) ; **un tableau de 26 objets** (logements, surface, prix, dispo) ; clic = la photo zoome ×6 sur l'étage en 1,2 s puis fondu vers l'intérieur.
- **@webforge6, gratuit** : une bonne image produit → Flow (image de début + image de fin, transition douce) → convertir en JPG à 30 i/s → donner les images + les assets + le prompt à l'outil de code.

## Ce qui sépare les bons des autres (ce que montrent leurs résultats)
1. **Un univers, pas des effets** : Pear tient une seule direction (peinture classique, ciel bleu, or) et **une métaphore** (on plante, l'arbre pousse, la poire paraît) du début à la fin. Le burger est **éclaté en couches nommées** : l'animation explique le produit.
2. **La bible avant la génération** (@emilyvisualiser) : matières, lumière, heure, ce qu'on ne veut PAS. Sans elle, des vues qui ne vont pas ensemble.
3. **L'interaction sert l'achat** : choisir son étage, composer son burger avec le prix, glisser l'heure du jour. Pas de 3D gratuite.
4. **Le son** (grésillement du grill) et **le rythme** (« affiner l'espacement, le timing »).
5. **La séquence d'images reste la technique n° 1** ; la vraie 3D sert quand on doit marcher librement ou toucher.
6. Le format qui vend sur TikTok : le site filmé sur un vrai écran, la chute « un restaurant a payé 8 000 $ », « commente MOT et je t'envoie le guide ».

## Pour NEBULA
- Tout projet commence par une **bible d'une page** : métaphore du métier, matières, lumière et heure, palette, typo, **liste de ce qu'on refuse**. Puis le storyboard en battements (vh), puis seulement la génération.
- Le configurateur qui montre le prix (burger, tenue, coffret) est l'interaction qui vend le mieux pour nos commerçants.
- ⚠️ Higgsfield à 0 crédit : le flux gratuit reste **Flow (image de début et de fin) → images → canvas**, Flow piloté par Mongazi.
