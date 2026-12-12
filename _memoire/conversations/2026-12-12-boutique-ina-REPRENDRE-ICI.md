# BOUTIQUE 3D INA · REPRENDRE ICI, À LA LETTRE PRÈS (état au 12/12)

> **Consigne de Mongazi (12/12)** : « mets tout en mémoire, il y a des corrections encore à apporter ».
> ➜ **Au retour, lui demander D'ABORD ses corrections** (il en a en tête, pas encore dites), puis reprendre la liste
> « Corrections encore à apporter » ci-dessous. Il veut qu'on les fasse **une par une**, chacune vérifiée, et que ce
> qui est fait soit **publié au fur et à mesure** (« déploie déjà ce qui est fait »).

## Où sont les choses
- **En ligne** : https://luxuryclub229.com/boutique-3d/ (dernier déploiement Luxury `a731356e`), annoncée par « la porte »
  en haut de https://luxuryclub229.com/ina-luxury. Salon d'Hillary : https://salon-hillary.pages.dev (`41315cf7`).
- **Source de la boutique** (dépôt PRIVÉ `nebula-apercus`) : `C:\Users\USER\nebula-apercus\_socle\essais\boutique-ina\index.html`
  (un seul fichier, three r180 en local). Fabrication des produits : `fabriquer_produits.py` (même dossier). Derniers commits :
  `e587676` → `d7f1d76`.
- **Publier** (depuis `clients/04-luxury-skin-clinic/`) : `python _outils/_dist.py` (la boutique part D'OFFICE ; elle
  s'arrête si la source privée manque ; `--sans-boutique-3d` la retire) puis
  `set -a && . /c/Users/USER/nebula-agency/secrets/cloudflare.env && set +a && wrangler pages deploy _dist --project-name luxury-club-229 --branch main --commit-dirty=true`.
  **Vérifier par le CORPS** : `curl -A "Mozilla/5.0 … Chrome/131" "https://luxuryclub229.com/boutique-3d/?x=<aléa>"` et
  chercher une chaîne propre au changement (un 200 ne prouve rien ; attendre ~5 s après le déploiement).
- **Salon d'Hillary** : `python monde/_servir.py --sans-construire` (port 8765, en tâche de fond) → `python monde/_qc.py`
  (**78/78** attendu) → `python monde/_construire.py --partage` → `wrangler pages deploy monde/_dist --project-name salon-hillary --branch main --commit-dirty=true`.
- **Syntaxe** avant toute publication : extraire le `<script type="module">…</script>` de la boutique dans un `.mjs`, puis
  `node --check` (un `const` en double casse tout sans erreur visible au chargement).
- **Tests locaux** (Playwright, `--enable-gpu --use-angle=d3d11 --ignore-gpu-blocklist`, UN navigateur à la fois : PC 8 Go) :
  `python -m http.server 8821` dans le dossier de la boutique.
  - `?mesure` : compteur à l'écran, `window.__qualite()` (qualité, finesse fixe/mouvement, FXAA/MSAA, coût),
    `window.__dbg` = `{ r, scene, cam, THREE, lumieres, degrader(), montrer(cle) }` (`montrer` prend un produit en main).
  - `?capture` : téléportation, `window.__vue([x,y,z],[x,y,z])`, `window.__entrer()` ; `voir_vues.py`.
  - ⚠️ Les images `/assets/…` (photos du catalogue, vignettes des univers) ne s'affichent qu'en ligne (même domaine).
  - ⚠️ **Un onglet Chrome en arrière-plan tourne à 1 image/s** : toute mesure faite ainsi est fausse.
- Le détail de chaque correction : `clients/04-luxury-skin-clinic/CONTEXT.md`, sections du 2026-12-09 (nuit) et « L'UNIVERS
  NEBULA ». Les leçons : `_knowledge/3d-immersif/BOUTIQUE-3D-METHODE.md` § « Leçons de la nuit du 09/12 ».

## Ce qui est fait et en ligne (09 → 12/12)
1. `<meta name="viewport">` (l'iPhone affichait 980 px réduits). 2. Le Panier ne clignote plus (classe `.rond` partagée).
3. Qualité adaptée sans chute : MSAA sur téléphone ; carte Intel = FXAA dans une cible `isXRRenderTarget` (mélanges
   identiques à l'écran), jamais sous la définition de l'écran à l'arrêt, ×0,85 seulement en mouvement, plafond 4K,
   `compileAsync` (chargement 14 s sur l'Intel HD 5500). 4. Plaques de texte 2 048 px/m entières. 5. Porte sans rayures.
6. Regard au doigt (champ de vue / largeur). 7. Marche du salon d'Hillary (pas, tête, son Kenney). 8. Repères (zones,
   rayons, conseillère, sortie). 9. La rue de Cotonou + musique étouffée dehors. 10. Sortie vers l'univers.
11. Site compact au téléphone (`salon3d.css`). 12. Coffret LIPIBOXE redressé. 13. Vraie photo dans la fiche + étiquettes
    2 048 px devant la zone où l'on s'arrête. 14. Le produit pris en main finit **étiquette face à soi** (vérifié sur les 34).
15. **L'univers NEBULA** : salon d'Hillary ↔ boutique INA ↔ hall, clinique, cabinet (seuls des espaces 3D NEBULA).

## Corrections ENCORE À APPORTER (connues au 12/12)
1. **Étiquettes 4K** : impossibles honnêtement avec les photos actuelles (sources de 200 à 500 px). ⏳ **Sabrina : nouvelles
   photos** (face et dos, droites, bien éclairées) ; les plus urgentes : Rose Hydra Sérum, Nettoyant Ice, Sérum Ice, Crème
   Pré-Nettoyante, Huile Intime, Rose Solution Micellaire, Rose Hydra Crème, Gel Lavant Skin, Gel Nettoyant Intime, Lip Jelly,
   Baume Douceur. **En attendant** (proposé à Mongazi, pas encore lancé) : redétourer depuis les photos du CATALOGUE du site
   (700 px, champ `image` de `catalogue.js`, ex. `assets/images/ina-luxury/soin-levres/gloss/lip-jelly.jpg` = 700 × 1244)
   avec BiRefNet, remplacer `assets/images/ina-luxury/_detoures/2x/<cle>.webp`, puis
   `python -X utf8 fabriquer_produits.py --seulement <cle>` ET `… --sortie produits-hd --texture 2048 --anneaux 72 --cotes 96`.
   **Un produit à la fois.** ⛔ Jamais d'agrandissement par IA sur une étiquette (il invente des lettres).
2. **Lip Jelly** (tube transparent) : bandes horizontales sur le modèle (le « tour » lit mal le verre). Piste : composer la
   photo sur un fond clair pour la TEXTURE, garder l'alpha pour le PROFIL.
3. **Cadrage des stations murales** : à « Visage », les plaques des rayons passent sous la barre du bas ; reculer ou baisser
   la visée (`Z.station`), ou monter les plaques.
4. **Repères sans occultation** : un repère d'îlot peut se poser devant un mur (« Soin Lèvres » sur l'étagère Visage).
5. **PC Intel** : 43 à 60 i/s avec effets réduits (sans vernis, sans ombres des projecteurs, lampes cuites éteintes) ; le
   FXAA adoucit un peu les petits textes. « Tout + 60 i/s » sur une carte faible = la **cuisson complète** (Colab 4096, à lancer
   par Mongazi) puis des matières légères (Basic + carte de lumière).
6. **Jamais mesuré sur l'iPhone de Mongazi** : `luxuryclub229.com/boutique-3d/?mesure`, fenêtre au premier plan.
7. **Accord écrit d'Hillary** : son salon est proposé depuis le site de Sabrina (univers) sans preuve d'accord déposée.
8. **Univers** : DEUX copies de la liste (`monde/socle/univers.js` et `UNIVERS` dans la boutique) à garder identiques ; les
   pages du hall, de la clinique et du cabinet n'ont pas encore de sortie vers l'univers ; on y arrive sur la page, pas
   « devant une porte ».
9. **La conseillère** (consigne du 09/12 : la VOIX À LA TOUTE FIN) : regarder `perso/essai-attente.mp4`, la passer en
   production avec le relief (`perso/conseillere-profondeur.webp`), puis la vie, puis les lèvres sur les 7 voix (MuseTalk :
   vérifier la licence des poids).
10. TRELLIS du reste du décor (table basse, hortensias, suspension, pouf) ; cuisson 4096 sur Colab (Mongazi).

## Le point (CAP)
Pas relu pendant ces sessions : ne pas annoncer de montant encaissé sans vérifier `nebula-cap`.
