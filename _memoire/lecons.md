# Leçons — Nebula Agency

> Ce qui a marché, ce qui n'a pas marché, ce qu'on refera ou évitera.
> Une leçon = un constat appuyé par une expérience concrète.

---

## Format

```
## YYYY-MM-DD — Titre court

- **Contexte** : sur quel projet / quelle tâche
- **Ce qui s'est passé** : observation factuelle
- **Leçon** : ce qu'on en retient
- **À appliquer** : comment ça change la pratique future
```

---

## Ce qui marche bien

> À compléter au fil des projets.

## Ce qui a posé problème

> À compléter au fil des projets.

---

## 2026-05-25 — Tester l'audio sur un vrai mobile, pas en émulation desktop

- **Contexte** : Luxury Club 229 — système audio Web Audio API (musique d'ambiance + SFX) testé sur desktop pendant le développement, validé OK. Gloria signale en production que ça ne fonctionne pas sur mobile.
- **Ce qui s'est passé** : Le pattern `ctx.resume()` au premier geste fonctionnait sur Chrome desktop mais pas sur iOS Safari (AudioContext reste en `suspended`). De plus, le gain master à 1.0 était audible sur laptop mais inaudible sur haut-parleur téléphone.
- **Leçon** : **L'émulation mobile dans les DevTools desktop ne reproduit pas le comportement audio réel d'iOS/Android.** Web Audio API a des quirks par plateforme (silent buffer unlock iOS, gain plus élevé pour les haut-parleurs téléphone, mode silencieux iOS qui bloque tout, sample rate mismatch).
- **À appliquer** :
  - Toujours tester l'audio sur un vrai téléphone (idéalement iPhone ET Android) avant de livrer.
  - Sur tout projet incluant Web Audio API : appliquer d'office le pattern silent buffer unlock + DynamicsCompressor + gain mobile boosté. C'est la baseline minimale viable mobile.
  - Documenter pour la cliente que le mode silencieux iOS bloque l'audio (limitation matérielle non-résoluble).
- Voir [[techniques-html#audio-mobile-fixes-spécifiques-ios-android-2026-05-25]] pour le code prêt à réutiliser.

---

## 2026-05-24 — Les images PNG « background removed » alourdissent et dégradent les vitrines

- **Contexte** : Luxury Club 229 — 33 photos produits INA Luxury embarquées en base64. Gloria n'aime pas le rendu : « les fonds blancs ont été très mal enlevés ».
- **Ce qui s'est passé** : Une étape précédente avait converti les JPEG originaux (fonds blancs propres, studio) en PNG transparents avec détourage automatique raté (halos, crops trop serrés). Résultat : `ina-luxury.html` faisait 12 Mo, les produits paraissaient minuscules dans des cartes pleines de vide, avec des artefacts de détourage visibles.
- **Leçon** : Sur une vitrine commerciale, **les fonds blancs studio sont un atout, pas un défaut**. Le détourage automatique (suppression de fond) génère des artefacts qui font perdre le côté pro des photos. Mieux vaut normaliser les images sur un canvas blanc commun (même dimensions) pour la cohérence visuelle.
- **À appliquer** :
  - Garder les JPEG originaux comme source de vérité dans `assets/images/`.
  - Pour normaliser visuellement la grille : pipeline canvas blanc + redimensionnement (script PowerShell GDI+ ou Python Pillow), aucun détourage. Le CSS card-photo passe en fond blanc + aspect ratio 3:4.
  - Si Gloria veut vraiment du PNG transparent, exiger une livraison de fichiers déjà détourés par elle (ou un pro) — pas d'auto-détourage.

## Un outil se teste sur DEUX écrans, sinon on livre des boutons inatteignables (2026-07-25)

- **Ce qui s'est passé** : après 89 vérifications vertes et plusieurs relectures, un **sweep
  automatisé mobile + PC** a révélé que le bouton « Nouvel article » du Catalogue était
  **hors de l'écran** (donc impossible d'ajouter un produit) et que l'Accueil débordait de 15 px.
- **Pourquoi on ne l'avait pas vu** : les captures d'écran étaient prises sur un seul format, et
  le bouton *existait* dans le DOM — les tests fonctionnels passaient donc parfaitement.
- **Leçon** : tester qu'un élément **existe** ne dit rien sur le fait qu'il soit **atteignable**.
  Mesurer les **positions réelles** (`getBoundingClientRect`) sur **chaque** écran et **chaque**
  format avant de crier victoire.
- **Application immédiate** : vaut aussi pour les **vitrines clients** (CTA WhatsApp sticky,
  bandeaux, pop-ups) — même cause, même effet.

---

<!-- Ajouter les nouvelles leçons au-dessus -->

## 2026-08-01 — Trois leçons de la direction artistique (HILLARY M. STYL v3)

**« Ça fait site à 100 $ » ne se répare pas en ajoutant des animations.**
Ça se répare en trouvant **une idée** dont tout découle. Ici : une maison de couture,
c'est un fil qui va du mètre-ruban au vêtement. À partir de là, chaque animation raconte
le métier — la piqûre, le patron à la craie, la coupe aux ciseaux — au lieu de décorer.
Et avant le mouvement viennent trois choses moins spectaculaires qui font 80 % de l'écart :
**la typographie** (un didone de mode à gros corps), **le rythme des fonds** (sombre,
clair, sombre — sans alternance tout se vaut), et **le vide** qu'on ose laisser.

**Un effet qui suppose une seule ligne de titre cassera sur mobile.**
La « coupe » découpait le titre à 50 % de sa hauteur et écartait les deux moitiés :
impeccable sur une ligne, bouillie sur deux. Refait en balayage horizontal, robuste
quel que soit le nombre de lignes. Règle générale : **tout procédé qui dépend d'une
hauteur de bloc connue est un bug qui attend un écran plus étroit.**

**Le `:hover` reste collé après un appui sur téléphone.**
Tout état de survol qui recouvre un contenu doit vivre dans
`@media (hover:hover) and (pointer:fine)`. Sinon la dernière carte touchée garde son
voile noir, et le client croit l'interface cassée.

**Corollaire de méthode :** ces trois défauts, plus trois autres, étaient invisibles à la
lecture du code. Ils se voient **en regardant les captures, écran par écran**. Le QC
automatique protège la logique ; il ne protège pas le goût.

## 2026-07-31 — Quatre leçons du moteur de commande couture (HILLARY M. STYL)

**Modéliser le métier du client, pas la catégorie qui nous vient à l'esprit.**
La v1 demandait « 8 mesures femme » ou « 8 mesures homme ». C'est un raisonnement de
développeur. Un couturier ne raisonne pas comme ça : **le genre du client ne détermine
rien, le vêtement détermine tout.** Une robe droite demande 15 mesures, un pantalon 6.
Avant de coder un formulaire métier, demander au client la liste exacte, par cas.
Et quand elle manque — la robe ovale — **ne pas l'inventer en silence** : proposer,
marquer « à valider » dans le code ET dans l'interface que le client final verra.

**Une promesse de délai s'annonce sur la borne haute, jamais sur la basse.**
Afficher le jour 8 d'un « 8 à 14 jours » fabrique un client déçu le jour 9. On promet 14,
on livre 10, le client est content. Même logique pour l'express : la vitrine dit que
l'atelier confirme, et que si la charge ne le permet pas, le supplément n'est pas dû.
Une vitrine qui ment sur un délai coûte plus cher qu'une vitrine sans délai.

**Un lien de texte est une cible ratée au pouce.**
Le QC a rejeté six éléments à 15, 23 et 41 px de haut : le logo de la barre, les liens de
navigation, le lien du pied. Tous parfaitement cliquables à la souris. `display:inline-flex`
+ `min-height:44px` règle le cas sans changer l'apparence. À vérifier sur **tous** les
`a`, pas seulement sur les boutons.

**Séparer la source du livrable dès qu'une image en base64 entre dans un fichier.**
75 Ko de logo en base64 rendent un HTML illisible et invitent à dupliquer l'image
(une première version pesait 681 Ko pour cette raison). Méthode : `_vitrine_src.html`
avec des marqueurs → `_build.py` qui injecte → `vitrine.html` généré, **jamais édité à la
main**. Plus `_qc.py` à côté, pour que le contrôle soit rejouable par n'importe qui.

## 2026-07-31 — Cinq leçons du chantier force de vente

**`main` bouge pendant qu'on travaille sur une branche.**
Avant de fusionner vers `main`, toujours `git merge origin/main` dans sa branche, puis
vérifier avec `git diff --stat origin/main..HEAD` que rien d'étranger au chantier
n'apparaît. Un merge naïf a failli annuler 2 621 lignes du module Boussole externalisé
entre-temps. Ce genre de dégât ne se voit qu'une semaine plus tard.

**Un seed n'est pas une migration.**
`seed_content()` ne s'exécute que sur une base vide. Modifier le code ne corrige jamais
la production. Il faut une fonction de migration idempotente, avec **un marqueur par
document**, sinon un élément reste en arrière et contredit les autres.

**Un catalogue commercial ne se dérive jamais d'une structure technique.**
`agency_brain()` construisait la liste des offres de NOVA à partir du dictionnaire
`SERVICES`, qui contenait encore la Fiche Google Maps et les Avatar IA, retirés du site
depuis la v9. NOVA récitait donc au public des offres qui n'existaient plus. Les offres
commerciales se figent explicitement là où on les annonce.

**Vérifier les chaînes couplées avant de toucher un prix.**
Sur `nebula_agency_v9.html`, les valeurs de `setTier('...')` doivent correspondre **au
caractère près** aux `<option>` du formulaire de commande. Un script qui compare les deux
ensembles évite une régression silencieuse du tunnel de commande.

**Tester avant de déployer attrape ce que la relecture ne voit pas.**
Trois bugs seraient partis en production : une colonne `a.numero` qui n'existe pas dans
`affiliates` (c'est `momo_number`) et qui aurait fait planter le cron à sa première
exécution six mois plus tard · `void_commissions()` qui annulait le récurrent acquis à
vie · un marqueur de migration manquant. Aucun n'était visible à la lecture du code.

## 2026-08-02 — hébergement, DNS et robots

- **Un déploiement Cloudflare Pages est un instantané complet.** Ce qui manque sur le disque
  disparaît du site. Lire `git status` avant tout `pages deploy .`, et se méfier des ` D `
  non stagés.
- **Déployer `.` publie aussi les notes internes.** Un `_dist` explicite est la seule façon
  de savoir ce qui part en ligne.
- **`REAL` en PostgreSQL fait 4 octets** et arrondit un horodatage Unix. En SQLite il en fait
  8. Toute date migrée doit passer en `double precision`.
- **Un point de contrôle d'hébergeur ne doit jamais dépendre de la base.** Sinon une base
  lente fait déclarer l'application morte et l'hébergeur cesse de lui envoyer des visiteurs.
  Il doit aussi répondre en **HEAD** : un 405 est lu comme une panne.
- **Toujours interroger l'origine avant d'accuser le proxy.** Un 404 sur un domaine relayé
  peut venir de l'origine, pas du relais.
- **525 puis 522 après correction du DNS** = le nom d'hôte manque côté Cloudflare Pages.
- **Cloudflare bloque les robots des IA par défaut** depuis le 1er juillet 2025, et le
  réglage `ai_bots_protection` n'apparaît nulle part dans le tableau de bord.
- **Cloudflare renvoie 403 aux clients d'API sans en-tête de navigateur.**
- **Sur une page à images base64, tout `grep` ment** tant qu'on n'a pas neutralisé les
  données : c'est ainsi qu'on croit à tort qu'une section existe.
- **Ne pas conclure sur une seule mesure** : un timeout curl, une propagation en cours ou un
  308 non suivi fabriquent de faux diagnostics.
- **Une apostrophe française non échappée casse tout un bloc `<script>`.** `text: '… et
  l'alerte.'` ferme la chaîne et rend muettes toutes les lignes qui suivent. `node --check`
  sur le FICHIER ne la voit pas : il faut vérifier **chaque bloc inline séparément**. Le
  remède est aussi le plus juste typographiquement : l'apostrophe courbe.
- **Corriger la mesure avant de corriger le design.** Une sonde de contraste qui lit
  `rgba(255,255,255,.04)` comme du blanc, au lieu de le fondre sur le fond, invente des
  « textes pâles » qui n'existent pas. Composer les fonds translucides, et ignorer les
  textes en dégradé où il n'y a rien à mesurer.
- **Isoler avant d'optimiser.** Retirer une chose à la fois et remesurer désigne le vrai
  coupable : sur les back-offices, les flous d'arrière-plan et 2 animations coûtaient 25
  images sur 60, et les ombres **rien du tout**.
- **Un banc de mesure chargé ment.** La même page mesurait 60 images/s puis 14 selon ce qui
  tournait à côté. Comparer seulement des mesures prises **d'une traite**, et se méfier des
  chiffres absolus.

## 2026-08-03 — Quatre leçons des back-offices sur Postgres

### 1. Ce qui était gratuit sur SQLite coûte 1,3 s sur Supabase

Ouvrir une connexion coûtait une microseconde en local ; le code appelait donc
`db()` librement, y compris dans des fonctions imbriquées. Après la migration,
un écran ouvrait **neuf connexions** et mettait douze secondes : l'écran restait
noir. **Après un changement de base, il ne faut pas relire les requêtes, il faut
compter les CONNEXIONS.**

Le remède qui répare tout d'un coup : **une connexion par requête HTTP**, tenue
dans un `ContextVar` (pas un thread-local : Starlette exécute le synchrone dans
un autre fil, mais il recopie le contexte). Corriger les douze appels un par un
aurait été long et risqué.

### 2. Réparer la performance peut réveiller un bug endormi

Aussitôt la connexion réutilisée : `DuplicatePreparedStatement "_pg3_0"`.
psycopg3 prépare une requête après 5 exécutions ; le pooler Supabase multiplexe
et la requête préparée n'existe plus sur le serveur suivant.
**`prepare_threshold = None` est obligatoire avec le pooler**, y compris dans le
moindre script d'administration.

Le bug était invisible tant qu'on ouvrait une connexion par appel. **Un correctif
de performance change les conditions d'exécution : il faut retester ce qui
marchait, pas seulement ce qu'on répare.**

### 3. Sur un hébergement sans disque, ce qui n'est pas en base n'existe pas

Render efface le disque à chaque déploiement. Trois choses écrivaient dessus sans
qu'on s'en rende compte : les photos de profil, les PDF envoyés depuis le
cockpit, et les PDF publiés automatiquement. Tout était référencé en base et
introuvable à l'ouverture. **Tout ce qui doit survivre va en base, en base64.**

### 4. Vider une table ne suffit pas quand le code la resème

La zone Documents avait **trois** mécanismes qui recréaient les mêmes entrées à
chaque démarrage, dont un qui les réécrivait systématiquement. Supprimer les
lignes n'aurait rien changé : elles seraient revenues au redémarrage suivant.

**Avant de supprimer des données, chercher qui les fabrique.** Et remplacer les
mécanismes concurrents par **un seul**, idempotent, qui sait distinguer ce qu'il
a posé lui-même de ce qu'un humain a ajouté.

### Bonus, sur l'outillage

- Une expression régulière avec `re.S` et `(?:#.*
)*` part en boucle : le `.`
  mange les retours à la ligne. Sur un fichier de 2 500 lignes, ça bloque la
  session. **Découper un fichier se fait par LIGNES, pas par regex gloutonne.**
- Une marche arrière « tant que la ligne est indentée » avale la fonction du
  dessus. Elle a failli supprimer `seed_content()` en silence ; seule une
  assertion posée **avant** l'écriture l'a évité. **Toujours vérifier avant
  d'écrire, jamais après.**
- Un chemin d'exécutable écrit en dur (`/opt/pw-browsers/…`) rend un script
  inutilisable dès qu'on change de machine. **On cherche l'outil, on ne le
  suppose pas.**

## 2026-08-04 — Cloudflare peut mettre une ERREUR en cache pour un an

PISTE est apparu entièrement sans style : texte noir sur blanc, police par
défaut, un aplat noir géant à la place du décor. La feuille de style répondait
pourtant **200, avec le bon type et la bonne taille**. Son contenu, lui, était
`error code: 502`.

Pendant un déploiement, Cloudflare a reçu un 502 passager de l'origine et l'a
mis en cache **à la place du fichier**. Or les fichiers compilés portent
`Cache-Control: immutable, max-age=31536000` — parfaitement correct pour un nom
qui contient une empreinte de contenu, mais fatal ici : l'erreur restait servie
pendant un an.

**Le piège qui empêchait de réparer.** Vite nomme les fichiers d'après leur
CONTENU. Reconstruire à l'identique redonnait exactement les mêmes noms, donc
les mêmes adresses empoisonnées. Le site ne pouvait pas se réparer tout seul,
et redéployer ne changeait rien.

**Ce qu'il faut retenir.**

1. **Un 200 ne prouve rien.** Il faut regarder le CORPS. `curl -sI` disait
   `Content-Type: text/css`, taille correcte, `cf-cache-status: HIT`. Seul
   `curl -s ... | head -c 200` a montré l'erreur.
2. **Comparer l'origine et le domaine.** `piste-uex.pages.dev` servait le bon
   fichier pendant que `piste.nebula-agency.online` servait l'erreur : ça
   désigne le cache en trois secondes.
3. **Le remède permanent** : une marque de déploiement dans le nom des fichiers
   (`index-2608041417-D5MeerQ9.css`). Chaque publication produit des adresses
   neuves, et une erreur en cache ne survit plus à un déploiement. Le coût est
   un chargement de plus pour un visiteur déjà venu.
4. ✅ **Le bouton de secours existe depuis le 2026-08-04** :
   `python scripts/purger.py` vide le cache des cinq hôtes du parc, et
   `--verifier` regarde le CORPS des fichiers servis sans rien purger.
   Il s'appuie sur `CLOUDFLARE_PURGE_TOKEN` dans `secrets/cloudflare-zone.env`.
   ⚠️ Le jeton de zone qui existait avant ne suffisait pas : il sait LIRE la
   zone, pas la purger. Il faut la permission `Zone · Cache Purge · Purge`.
5. ⚠️ **Cloudflare renvoie 403 à un script qui ne se présente pas comme un
   navigateur.** Un contrôle automatique doit envoyer un vrai `User-Agent`,
   sinon il croit le site cassé alors que le visiteur, lui, le voit bien.

Vaut pour **tous les sites du parc** : les douze vitrines sont sur Cloudflare
Pages et peuvent subir exactement la même panne.

### La même panne, une deuxième fois le même jour — et cette fois c'est l'outil de contrôle qui l'a causée

Quelques heures plus tard, PISTE est réapparu sans style. Même symptôme, cause
différente, et bien plus instructive.

**Deux défauts se combinaient.**

1. **Un fichier absent répondait `200` avec du HTML.** Cloudflare Pages sert la
   page d'accueil pour toute adresse inconnue dès qu'il n'y a pas de
   `404.html` : c'est la bascule « application d'une seule page », activée
   toute seule.
2. **`/assets/*` porte `Cache-Control: immutable, max-age=31536000`.** Cette
   règle s'applique à ce qui est SERVI sous ce chemin, pas au fichier qu'on
   croyait y mettre. Le HTML de repli héritait donc d'un an de cache.

**Et le déclencheur, c'est `purger.py --verifier`, lancé dans la seconde qui
suivait le déploiement.** La propagation n'était pas finie, le fichier
n'existait pas encore partout, la vérification a reçu la page de repli, et
Cloudflare l'a écrite dans le cache **à la place du CSS**.

> **Vérifier à travers un cache n'est pas un geste neutre : la réponse obtenue
> est écrite dans le cache. Une vérification trop tôt fabrique la panne qu'elle
> cherche.**

**Les deux remèdes, tous deux posés.**

- **Un `404.html` dans `public/`.** Une adresse inconnue répond enfin un vrai
  404, et un 404 ne se fait pas mettre en cache comme une ressource permanente.
  ⚠️ **À poser sur chaque nouveau site du parc.** PISTE n'avait de toute façon
  aucun besoin de la bascule SPA : ses routes sont toutes après un dièse
  (`#/carnet`, `#/cockpit`), elles ne touchent jamais le serveur.
- **L'ordre de vérification, écrit en tête de `purger.py`** : déployer →
  vérifier **l'URL du déploiement** (`xxxx.piste-uex.pages.dev`, qui ne passe
  par aucun cache) → purger → attendre ~45 s → vérifier le domaine.

`--verifier` lit désormais `cf-cache-status` et tranche tout seul : `HIT` sur
du HTML = le cache tient une mauvaise copie, une purge suffit. `MISS` = c'est
l'origine qui est cassée, purger n'y changera rien.

## 2026-08-04 — Le « 01 » béninois n'est pas un préfixe à retirer

Une candidature arrive avec le numéro `0162178411`. Le bouton WhatsApp du
cockpit ouvre `+229162178411`. WhatsApp répond : **« ce numéro n'est pas sur
WhatsApp »**, devant le candidat.

**La cause.** `waLink()` faisait `replace(/^0+/, '')`. C'est le réflexe correct
dans la plupart des pays, où le zéro de tête est un préfixe national. **Au
Bénin, depuis la réforme ARCEP du 30 novembre 2024, le `01` fait partie du
numéro.** La forme internationale est `229` + le numéro entier, zéro compris.

**Le vrai problème, plus profond.** Deux formes coexistent : 8 chiffres
(l'ancienne) et 10 chiffres avec le `01`. Un compte WhatsApp peut être resté
sur l'ancienne. Et **les gens donnent souvent celle que leur compte ne porte
pas, sans le savoir** : ils ne mentent pas, ils l'ignorent.

**On ne peut donc pas deviner.** Toute interface qui ouvre une conversation
WhatsApp doit proposer **l'autre forme** en second bouton, dans les deux sens.

**Ce qu'il faut retenir.**

1. **Un réflexe universel n'est pas une règle locale.** Retirer le zéro de tête
   est juste presque partout, et faux ici.
2. **Accepter 8 OU 10, refuser 9.** Un numéro à 9 chiffres est une faute de
   frappe. Et le message d'erreur doit dire **combien de chiffres ont été
   tapés**, jamais « numéro invalide ».
3. ⚠️ **Le Mobile Money fait toujours 10 chiffres**, mais on ne le complète
   JAMAIS en silence : on compte, on dit ce qui manque, on laisse corriger.
4. `phone_key()` de `server.py` a le droit de retirer les zéros : elle
   **compare** des numéros, elle n'en compose pas.

Détail complet : mémoire Claude `reference_numeros-benin`.


---

## Une image générée ne devient jamais le catalogue d'un client

*2026-08-05, en illustrant le portfolio d'Angy Art.*

On sait générer des visuels superbes pour 0,14 $ pièce. C'est une tentation nouvelle,
et elle a un bord tranchant.

**Ce qui est autorisé** : l'ambiance, la matière, le lieu, la texture, le geste. Un
atelier, des mains dans le pigment, un mur en fin de journée. Personne ne peut écrire
« je veux acheter celle-là ».

**Ce qui ne l'est jamais** : une pièce présentée comme vendable. Un collectionneur qui
écrit pour acquérir une toile qui n'existe pas, ce n'est pas nous qui répondons, c'est
l'artiste. Et elle perd le client, et sa parole avec.

**Entre les deux, une zone qu'il faut baliser explicitement.** Chez Angy Art, huit
visuels occupent le carrousel en attendant les vraies photos. Ce qui les rend tenables :

1. **Aucun prix, aucune dimension, aucune mention « disponible ».** Un titre et une
   technique décrivent ; un prix engage.
2. **Le `CONTEXT.md` le dit noir sur blanc**, et le commentaire est en tête du tableau
   dans le code, là où quelqu'un le lira forcément.
3. **Le message pour obtenir les vraies photos est déjà écrit** et prêt à envoyer.
   Une préfiguration n'est acceptable que si le chemin pour en sortir est posé.

Le test : *si le client recevait un message d'achat demain, pourrait-il répondre sans
mentir ?* Si non, l'image n'a rien à faire là.

---

## Un rectangle blanc n'est pas une photo détourée, et un contrôle vert ne le sait pas

*2026-08-06, sur la vitrine d'Hillary M. Styl.*

Le héros de la V4 est bâti sur un effet précis : un chiffre géant passe **derrière**
la silhouette, et le nom de la maison la chevauche. Les photos étaient des rectangles
de studio, fond blanc compris. Le chiffre était donc entièrement couvert : l'effet
n'existait pas, et 74 contrôles étaient verts pendant ce temps.

**Ce que le contrôle ne pouvait pas voir**, il faut le lui apprendre. Trois contrôles
ajoutés, et la même famille de défaut ne peut plus revenir :

1. les images concernées **portent un canal alpha réellement transparent** — lu au
   pixel, jamais déduit du nom du fichier ;
2. **aucun fond opaque ni bordure** sur les conteneurs qui les portent ;
3. **prix et délais tiennent sur une seule ligne** — un `Range` DOM qui renvoie
   plusieurs rectangles trahit un retour à la ligne, et « 100 000 » / « F » sur deux
   lignes fait une carte cassée.

### La transparence n'oblige pas au PNG

Demandé en PNG, livré en WebP, et c'est mieux :

| PNG | WebP sans perte | **WebP `quality=94, alpha_quality=100, exact=True`** |
|---|---|---|
| 3 560 Ko | 2 426 Ko | **761 Ko, écart alpha maximum 0** |

Le canal alpha est **bit pour bit celui du PNG**, pour 4,7 fois moins lourd. À
Cotonou, en 4G, ces 2,8 Mo décident si la page s'affiche. Garder les PNG sources
pour pouvoir revenir en arrière, et le dire au client plutôt que de livrer en
silence autre chose que ce qu'il a demandé.

### Un poids annoncé ne prouve rien, seule l'empreinte prouve

`curl -w "%{size_download}"` a annoncé 124 Ko pour un fichier de 194 Ko et fait croire
à un cache empoisonné. Le fichier servi, téléchargé et comparé en **MD5**, était
identique à celui du disque. **Comparer les octets, pas les compteurs.**

### Une page 404 sur chaque site, sans exception

Sans `404.html`, Cloudflare Pages répond `200` avec le HTML d'accueil pour un fichier
absent — et ce `200` hérite du cache `immutable` d'un an. C'est la panne de PISTE du
2026-08-04. `_predeploy.py` l'écrit désormais tout seul. À reprendre sur le parc.

---

## Une courbe qui part à plat se lit comme un bug

*2026-08-06, sur le héros d'Hillary. Mongazi : « ça bugue un peu, surtout sur les
chiffres, ça doit suivre ».*

`cubic-bezier(.45,.02,.2,1)` a l'air d'un beau easing sur le papier. Avec un point
de contrôle à `y = .02`, **il ne se passe presque rien pendant le premier tiers** :
mesuré, la pièce restait immobile **580 ms après le clic**, puis se précipitait.
Personne ne dit « ton easing est mal choisi » : on dit « ça bugue ».

Un ease-out qui bouge dès la première image (`cubic-bezier(.25,1,.5,1)`) règle
tout. **Vérifier le début de la courbe, pas seulement sa fin.**

### Ce qui accompagne un mouvement ne doit pas le porter

Fabriquer un glyphe de 30 rem coûte un calcul de mise en page. Poser une variable
CSS sur `:root` coûte un recalcul de tout le document. Faire ces deux choses
**avant** de changer les classes qui lancent la transition, c'est retarder le
départ de ce qu'on veut voir bouger.

L'ordre qui marche : préparer hors du chemin critique → **lancer le mouvement et
tout ce qui doit être en phase dans la MÊME image** → la couleur et les textes à
l'image suivante.

### Deux horloges pour un seul geste, c'est une horloge de trop

Le chiffre géant roulait 240 ms puis se remplaçait d'un coup, pendant que la pièce
glissait 1,15 s. Deux éléments d'un même geste doivent partager **la durée ET la
courbe**, sinon l'œil voit un raté même sans savoir le nommer.

### Deux minuteurs qui tombent à la même milliseconde, c'est une course

Le verrou de la transition et le retrait de l'ancien chiffre étaient tous deux à
1050 ms. Selon lequel gagnait, un chiffre restait empilé (« 0302 ») quand on
cliquait vite. Règle : **seule l'opération la plus récente fait le ménage**, et
elle le fait complètement (`if (conteneur.lastElementChild !== moi) return;`).

### Un contrôle ne doit pas regarder à un instant fixe

La première version du contrôle échantillonnait à 420 ms et tombait pendant un
défilement automatique qui avait avalé le clic : elle criait au bug sur du code
juste. Elle échantillonne maintenant **tout le mouvement**, et reclique si rien
n'a bougé. Et elle n'exige pas de voir une valeur précise : une courbe rapide
peut passer entre deux images d'un rendu lent sans que rien ne cloche.

### Un aplat de couleur à faible opacité doit se mélanger en oklab

`color-mix(in srgb, <bleu> 22%, transparent)` sur du papier crème donne un **voile
gris sale**. `in oklab` garde la teinte. Quand une couleur doit se *voir* comme
une couleur, ne pas la mélanger en srgb.

---

## Une page dont TOUT est construit par le script ne marche pas pour tout le monde

*2026-08-06, Mongazi : « la page ne marche pas sur mon téléphone ».*

Le héros et le catalogue d'Hillary étaient entièrement injectés par le
JavaScript. Sans lui : une page rose, un chiffre géant, le nom de la maison, et
**aucun vêtement**. Le visiteur ne dit pas « le script n'a pas tourné », il dit
« ça ne marche pas ».

Ça arrive pour de vrai chez nous : **Opera Mini en mode économie** (rendu côté
serveur, script fortement limité), les modes « Lite » d'Android, un réseau qui
coupe pendant le chargement du script.

**Règle : ce qui prouve que le site existe doit être dans le HTML.** Une vraie
photo, un vrai nom, un vrai texte, un vrai numéro de téléphone. Le script
enrichit, il ne fonde pas. Bénéfice en prime : le navigateur découvre l'image en
lisant la page, au lieu d'attendre que le script tourne.

**Contrôle à ajouter partout** : un contexte Playwright avec
`java_script_enabled=False`, et on vérifie qu'il reste une photo et un texte.

### Charger quatre images d'un coup, c'est quatre images lentes

Sur une 4G à 1,6 Mb/s, lancer les quatre mannequins du héros ensemble donne
quatre pièces lentes au lieu d'une rapide. La première part **seule** (avec un
`<link rel="preload" as="image">` dans le `<head>`, parce qu'une image injectée
par le script est invisible au préchargeur du navigateur), les autres suivent
**une par une** quand elle est peinte, et un clic anticipé les réclame.

### ⚠️ Ne jamais mesurer une performance avec sa propre boucle

`page.wait_for_function` de Playwright sonde en `requestAnimationFrame`. Sous
4× de ralentissement processeur, les rAF sont affamés : il a annoncé « première
pièce à 9,3 s » alors que la chronologie réseau montrait l'image **reçue à
2,6 s**. J'ai optimisé pendant une heure d'après un chiffre faux.

Lire les **vraies métriques du navigateur** : `performance.getEntriesByType`
(`navigation`, `resource`) et un `PerformanceObserver` sur
`largest-contentful-paint`. Et ne jamais comparer un `file://` (sans
compression) à une URL en ligne.

### Compresser une image détourée : l'alpha reste sans perte, le RVB non

`quality=84, alpha_quality=100, exact=True` : **écart alpha 0** (bit pour bit,
donc aucun halo au contour) et écart RVB moyen de 3 sur 255, invisible sur une
photo, pour **moitié moins d'octets**. Script réutilisable :
`clients/10-hillary-m-styl/_alleger.py`.

---

## Un contact faux est pire que pas de contact

*2026-08-06, audit de la vitrine d'Hillary.*

Une adresse email inventée, `contact@hillarymstyl.com`, était **affichée sur le
site en ligne** et servait de destination réelle au lien « je n'ai pas WhatsApp »
de la dernière étape du tunnel de commande. Une cliente sans WhatsApp envoyait sa
commande **dans le vide**, et ni elle ni la maison ne pouvaient le savoir.

Le code portait `/* ⚠ À REMPLACER */` depuis le premier jour. **Un avertissement
dans le code n'a jamais empêché un déploiement.**

**La règle** : une coordonnée qu'on n'a pas ne s'invente pas, elle **disparaît**.
Le champ reste vide, la ligne se retire toute seule, et le repli bascule sur un
canal réel (ici un `tel:` vers son vrai numéro). Le jour où le client donne la
vraie valeur, on l'écrit à un seul endroit et tout revient.

**Le contrôle qui va avec** : aucune adresse email affichée sur la page qui ne
soit celle configurée, et le lien de repli doit mener quelque part de réel —
sans jamais recopier « mailto: » dans le contrôle, sinon il empêche la
correction.

### Deux chiffres différents sur la même page, c'est le client qui choisit

Le bloc contact annonçait « 7 à 14 jours · 1 à 3 jours en express » quand chaque
carte du catalogue disait « 14 jours » et « 2 à 5 jours ». Un délai vit à
**plusieurs endroits** : la carte, la fiche, le bloc contact, le badge du héros,
et les valeurs de secours du moteur. Un contrôle doit **comparer les endroits
entre eux**, pas vérifier un chiffre écrit à la main.

### Un sélecteur de type attrape le voisin, et la spécificité ne prévient pas

`.et span{grid-column:2}` frappait aussi le numéro, un `<span class="n">` : le
titre passait dans la colonne de 86 px du numéro et « L'essayage » chevauchait le
« 04 ». `.et .n` (0-2-0) l'emporte pourtant sur `.et span` (0-1-1) — mais
seulement pour ce qu'il **déclare**, et `grid-column` n'y était pas.
Écrire `.et>span:not(.n)`.

### Un fondu de navigation peut rendre le menu invisible

La barre croisait sa couleur de texte (0,4 s) et son fond (0,5 s) : à mi-chemin
les deux valaient le même gris, **1,01:1 mesuré**. Quand deux propriétés
opposées se croisent, les faire **courtes et ensemble** (0,22 s) : la zone
trouble dure 100 ms au lieu d'un demi-tour d'horloge.

### La marque WhatsApp n'est pas faite pour du texte blanc

`#25D366` et `#1EA855` portent du texte **foncé**. En blanc dessus on tombe à
**3,09:1**. Pour un bouton vert à texte blanc : `#128040` (5,0:1).


## 2026-08-10 — Un son généré se MESURE, il ne s'écoute pas de confiance

- **Contexte** : les huit ambiances de Mon Bénin, générées avec WaveSpeed.
- **Ce qui s'est passé** : les huit fichiers pesaient **exactement 64 592
  octets**. C'est normal en MP3 à débit constant et durée égale, mais ça ne
  prouve rien : on aurait pu me renvoyer huit fois le même son. Comparés par
  **MD5 et profil spectral par bandes**, ils étaient bien différents, et leurs
  profils correspondaient aux textes. En revanche leurs **niveaux** avaient un
  **facteur 15** d'écart : le voyage serait passé du quasi-silence au fort.
- **Leçon** : trois contrôles obligatoires sur tout son généré, dans cet ordre :
  **différence réelle** (MD5 + spectre), **raccord de boucle** (moyenne des 40
  premières ms contre les 40 dernières), **niveaux** (`loudnorm=I=-20`).
- **À appliquer** : ne jamais livrer un son généré sans ces trois mesures. Et
  garder les originaux : régénérer coûte de l'argent.

## 2026-08-10 — Un élément fixe finit toujours par recouvrir du contenu

- **Contexte** : l'anneau des kilomètres de Mon Bénin.
- **Ce qui s'est passé** : réserver une marge en bas de section ne suffisait
  pas. Un `position: fixed` est ancré au **viewport**, pas à la section : dès
  qu'une section dépasse la hauteur d'écran, du contenu passe dessous. L'anneau
  s'est posé sur l'avertissement de la Pendjari, sur le curseur de Ganvié, sur
  « Les greniers » et sur le bouton WhatsApp.
- **Leçon** : **un instrument flottant ne recouvre jamais du texte. Seules les
  bandes de bord en ont le droit, et alors elles doivent être vraiment
  opaques.**
- **À appliquer** : décaler l'instrument du côté opposé au contenu, ou le
  transformer en bande de bord au téléphone. Et vérifier l'opacité en
  **photographiant**, jamais en lisant une chaîne CSS : `getComputedStyle` d'un
  dégradé renvoie une forme imprévisible et le contrôle passe pour de mauvaises
  raisons.

## 2026-08-10 — Une police distante casse la promesse de vitesse

- **Contexte** : Mon Bénin chargeait Fraunces depuis Google Fonts.
- **Ce qui s'est passé** : le test s'est **bloqué** dessus, et le réseau a mis
  plus de deux minutes à répondre. Le site promettait « 3 secondes en 3G ».
- **Leçon** : une dépendance à un tiers dans le chemin critique annule la
  promesse de performance, quelle que soit la qualité du reste.
- **À appliquer** : polices servies depuis notre domaine, `font-display: swap`,
  et **un contrôle automatique qui échoue si une requête sort du site**. Le
  dépôt contient déjà Bodoni Moda, Archivo, Manrope, Bricolage Grotesque et
  Plex Mono en woff2 : les reprendre plutôt que d'en charger de nouvelles.

## 2026-08-10 — L'alias d'un déploiement Cloudflare Pages a du retard

- **Contexte** : trois publications successives de Mon Bénin.
- **Ce qui s'est passé** : `dev.<projet>.pages.dev` servait encore l'ancienne
  version quelques secondes après la fin du déploiement, alors que l'URL
  immuable (`<hash>.<projet>.pages.dev`) servait déjà la nouvelle. Ça a fait
  conclure deux fois à une publication ratée, dont un faux 404 sur les sons.
- **Leçon** : après un déploiement, **vérifier sur l'URL immuable**, ou attendre.
  Comparer les deux désigne le problème en trois secondes.
- **À appliquer** : dans tout script de vérification, interroger l'URL immuable
  renvoyée par wrangler, pas seulement l'alias.

## 2026-08-10 — Le disque plein se déguise en panne de réseau

- **Contexte** : l'installation de wrangler puis le démarrage du navigateur de
  test échouaient, avec des délais dépassés.
- **Ce qui s'est passé** : le disque était à **0 octet libre sur 271 Go**.
  L'erreur visible était `ENOSPC` noyée dans des avertissements npm, puis un
  simple délai dépassé au lancement du navigateur.
- **Leçon** : devant une lenteur ou un délai dépassé inexplicable sur cette
  machine, **regarder l'espace disque avant le réseau**.
- **À appliquer** : `df -h /c`. Récupérable sans risque : le cache npm, les
  profils Playwright abandonnés dans `%TEMP%`, les paquets d'une installation
  ratée. ⚠️ **Ne pas vider `%TEMP%` en entier** : Claude Code y écrit ses
  propres fichiers de travail et supprime sa sortie en cours.

## 2026-08-16 — Le voile qui avale les clics après sa fermeture

- **Contexte** : le tiroir du panier d'Hillary se fermait, et pendant un instant
  la fiche ouverte derrière ne répondait plus.
- **Ce qui s'est passé** : le voile portait
  `transition: opacity .35s, visibility .35s`. **`visibility` ne se dégrade pas
  en douceur : elle bascule à la FIN de la transition.** Le voile était donc
  invisible mais toujours là, et il interceptait tout pendant 350 ms.
- **Leçon** : sur tout voile, tiroir ou modale qu'on fait disparaître,
  **`pointer-events` est ce qui décide**, pas `opacity` ni `visibility`.
- **À appliquer** : `pointer-events:none` à l'état fermé, `auto` à l'état
  ouvert. Et le contrôle qui le trouve n'est pas un contrôle de style : c'est un
  clic qui échoue, avec « intercepts pointer events » dans le journal.

## 2026-08-16 — Le défaut le plus cher est invisible depuis le site

- **Contexte** : audit de la vitrine Hillary avant de « rendre tout parfait ».
- **Ce qui s'est passé** : le site n'avait **aucune `og:image`**. Au Bénin, un
  lien se partage sur WhatsApp : la maison apparaissait comme une ligne de texte
  grise, à côté de liens qui montrent une photo. Personne ne pouvait le voir en
  regardant le site, et ça durait depuis la mise en ligne.
- **Leçon** : une vitrine ne se juge pas seulement à l'écran. **Elle se juge
  aussi dans une conversation WhatsApp, dans un résultat Google et dans un
  aperçu de partage.** Ce sont trois surfaces qu'aucune capture ne montre.
- **À appliquer** : à chaque livraison, vérifier `og:image` (**en JPEG**,
  l'aperçu WhatsApp ne lit pas toujours le WebP), `twitter:card`, `robots.txt`,
  `sitemap.xml`, et une page `404`. ⚠️ Vérifier aussi que le script de
  déploiement **copie vraiment** ces fichiers : celui d'Hillary ne copiait que
  les `.webp`, et l'image de partage restait sur le disque.

## 2026-08-16 — Des données structurées qui promettent ce que la page ne montre pas

- **Contexte** : la page déclarait un `FAQPage` à Google.
- **Ce qui s'est passé** : **aucune question n'était visible sur la page.**
  C'est contraire aux règles de Google (le contenu balisé doit être visible), et
  surtout les objections des clientes n'étaient répondues nulle part. Les
  réponses cachées annonçaient même un délai que le catalogue contredisait.
- **Leçon** : un balisage n'est pas une déclaration d'intention. **Ce qu'il
  annonce doit exister à l'écran, mot pour mot.**
- **À appliquer** : quand on balise une FAQ, un produit ou un prix, **le lire
  dans les données du site** au lieu de le recopier, et poser un contrôle qui
  compare le balisage et la page. Chez Hillary, les fiches produit sont
  extraites du catalogue par l'assembleur, et un contrôle compare les questions
  une par une.

## 2026-08-17 — Quand la porte échoue, ce qu'on publie est l'ancienne version

- **Contexte** : le pré-déploiement d'Hillary a signalé un contrôle rouge, et
  le déploiement est parti quand même (des commandes enchaînées par `&&`).
- **Ce qui s'est passé** : `_predeploy.py` s'arrête **avant** de préparer
  `_dist/`. Le dossier contenait donc encore la version précédente, et
  `wrangler` l'a publiée **sans le moindre message d'erreur**. Le site est parti
  avec la nouvelle FAQ mais sans le nouveau héros. Vu en vérifiant en ligne.
- **Leçon** : un contrôle qui échoue ne laisse pas le livrable en l'état, il le
  laisse **périmé**. Et un déploiement réussi ne prouve rien sur ce qui a été
  déployé.
- **À appliquer** : ne jamais enchaîner « contrôle && déploiement » sans lire la
  sortie du contrôle, et **vérifier en ligne un élément que la nouvelle version
  est seule à porter** (ici : le nombre de diapositives du héros).

## 2026-08-17 — Un contrôle qui échoue au hasard accuse le site à tort

- **Contexte** : la suite d'Hillary tombait une fois sur deux sur
  « Page.goto: Timeout », ce qui ressemble à une panne du site.
- **Ce qui s'est passé** : le petit serveur HTTP du contrôle était
  **`socketserver.TCPServer`, mono-tâche**. Le navigateur ouvre plusieurs
  connexions et les garde ouvertes : l'une bloquait toutes les autres. Tant que
  la page ne demandait qu'une poignée de fichiers ça passait ; avec **28
  images**, elle a commencé à ne plus se charger dans le temps imparti.
  ⚠️ J'ai d'abord soupçonné Google Fonts et corrigé à côté : la panne est
  revenue au passage suivant.
- **Leçon** : devant un contrôle intermittent, **regarder d'abord l'instrument**,
  pas le site. Un contrôle qui échoue au hasard est pire qu'un contrôle absent :
  on finit par le croire, ou pire, par ne plus le croire du tout.
- **À appliquer** : `ThreadingTCPServer` (avec `daemon_threads`) dans toute
  suite qui sert un site à un vrai navigateur. Et confirmer une correction
  d'intermittence par **plusieurs passages d'affilée**, jamais un seul.


## 2026-08-18 — Une image dans une conversation n'est pas un fichier, et ça dépend d'OÙ tourne la session

- **Contexte** : Mongazi envoie onze modèles en photo depuis son téléphone et
  demande quatre fois de les mettre en ligne. Il est certain que ça marchait
  avant, « au même endroit ».
- **Ce qui s'est passé** : il avait raison, et la vérification l'a prouvé. Les
  photos des lots précédents sont **sur le disque** alors que git ne les suit
  pas (`_sources/` est ignoré), et le lot du 10 août a livré **les images
  finies sans aucune source** — or l'outil de détourage ne sait lire que des
  fichiers. Donc cette session-là **avait les fichiers**.
  **Une session lancée depuis le téléphone tourne dans le nuage : les pièces
  jointes y arrivent comme de vrais fichiers.** Une session qui tourne sur le PC
  voit l'image sans pouvoir l'écrire nulle part.
- **Leçon** : ne jamais dire « c'est impossible » quand l'utilisateur affirme
  que ça marchait. **Aller chercher la trace** (git, dates, ce qu'un outil exige
  pour fonctionner) : elle dit ce qui s'est réellement passé, et souvent il a
  raison sur le fait, pas sur la cause.
- **À appliquer** : quand des photos manquent, deux voies au lieu d'une :
  refaire la manipulation **depuis le téléphone** (la session du nuage sait
  écrire les fichiers), ou un **lien** que je télécharge. ⚠️ Une session du
  téléphone travaille sur une branche `claude/…` qui ne rejoint jamais `main`
  toute seule.

## 2026-08-18 — Un catalogue peut vivre sans photos, à condition de ne pas mentir

- **Contexte** : onze pièces réelles, prix réels, aucune photo. Mongazi tranche :
  « mets-les déjà sur la vitrine ».
- **Ce qui a été fait** : les fiches sont complètes (nom, description, prix en
  trois monnaies, délai, mesures) et **commandables de bout en bout**. À la
  place de l'image : le monogramme et **« Photo sur WhatsApp »**.
- **Leçon** : entre un placeholder qui s'excuse (« photo à venir », qui dit que
  la maison n'est pas prête) et une absence, il existe une troisième voie :
  **une phrase vraie et actionnable**, qui envoie le client là où il achète.
- **À appliquer** : ⚠️ ces pièces n'entrent **ni au héros ni au carrousel** —
  ces surfaces vivent de la photo. Et ce n'est pas un état final : un drapeau
  (`photoWa`) marque les fiches, et l'outil qui posera les images le retirera.

## 2026-08-19 — Un contrôle faux coûte plus cher qu'un contrôle absent

- **Contexte** : mesure du contraste de la pastille de prix d'Au Braisé d'Or,
  posée sur les photos de plats. La méthode d'Angy Art dit, à juste titre, que
  lire `background-color` est aveugle au-dessus d'une photo : il faut
  photographier et **prendre le décile le plus clair** pour le texte.
- **Ce qui s'est passé** : la mesure annonçait **2,15:1** sur une pastille
  **parfaitement nette**, vérifiée ensuite à l'œil sur une capture agrandie de
  la seule pastille. Corriger l'animation, le serveur, le recadrage : les
  chiffres ne bougeaient pas d'un centième.
- **La cause** : le décile ne marche que si le texte couvre une bonne part de
  la boîte. Les chiffres d'une pastille en couvrent **un dixième** : le seuil du
  décile tombe alors **en plein anticrénelage**, et on mesure du gris de bord.
- **Leçon** : **la couleur du texte est DÉCLARÉE, donc connue et solide ; seul
  le fond dépend de ce qu'il y a dessous. On déclare l'une, on mesure l'autre.**
  Et on neutralise l'animation d'apparition avant de photographier, sinon on
  mesure le contraste d'un fondu.
- **À appliquer** : quand l'instrument et l'œil se contredisent, **on regarde**
  — on agrandit l'élément seul, on le met sous les yeux. Deux autres faux
  rouges de la même soirée : `querySelector('[role=dialog]')` qui mesurait le
  tiroir toujours monté au lieu de la modale, et un recadrage calculé sur des
  boîtes lues **avant** la capture, entre lesquelles les images différées
  avaient déplacé la mise en page.

## 2026-08-19 — On ne corrige pas une donnée contre un résumé

- **Contexte** : le `MENU.md` d'Au Braisé d'Or (transcription des photos du menu
  papier) donnait « pizza pêcheur 4 000 / (à confirmer) », le site affichait
  « 4 000 / 6 000 ». Conclusion apparente : un prix inventé, à retirer — et
  cette pizza est un des 4 plats du héros, le chiffre s'affiche en grand.
- **Ce qui s'est passé** : en recadrant la photo d'origine au bord coupé, **le
  6 est lisible**. Le site avait raison, le résumé était trop prudent. Retirer
  le prix aurait fait perdre la grande taille à la vente.
- **Leçon** : un fichier de transcription n'est pas la source, c'est une
  lecture de la source. **Avant de corriger une donnée, remonter à la photo, au
  scan, au message d'origine.** Le même détour a montré que 4 lignes du
  petit-déjeuner n'étaient jamais arrivées jusqu'au site.
- **À appliquer** : marquer dans le fichier de transcription **ce qui est lu**
  et **ce qui est déduit**, et garder les originaux (`_partage/`) à portée.
  Une carte à laquelle il manque une ligne a l'air d'une carte complète : elle
  ne se vérifie qu'en la comparant à autre chose qu'elle-même.

## 2026-08-19 — Retirer un plat n'est pas supprimer une ligne

- **Contexte** : la propriétaire d'Au Braisé d'Or fait retirer 13 plats de sa
  carte (6 pizzas sur 10, 2 grillades, 2 burgers, 3 cocktails alcoolisés).
- **Ce qui cassait en silence** : (1) la **pizza pêcheur était un des 4 plats
  signature du héros** — le visiteur serait arrivé sur un plein écran vantant
  un plat introuvable trois écrans plus bas ; (2) **deux notes de catégorie
  devenaient fausses** : « servis avec Coca-Cola sauf végétarien, crispy,
  nugget » sans plus de crispy ni de nugget, et « avec ou sans alcool » sans
  plus une goutte d'alcool.
- **Leçon** : un retrait modifie **tout ce que la page raconte**, pas seulement
  la liste. Les données se régénèrent ; les **phrases**, elles, ne sont
  vérifiées par rien.
- **À appliquer** : après un retrait, chercher le nom du plat **partout**
  (héros, carrousel, notes de catégorie, pied de page, affiche imprimée) et
  relire ce que les textes voisins affirment encore. Puis poser **un contrôle
  par élément retiré**, sur le texte rendu de la page : un plat retiré mais
  laissé affiché se commande quand même, et c'est le restaurant qui gère la
  déception du client.
- ⚠️ **SUITE, le soir même** : la note disait « Lapin », la ligne du menu dit
  « lapin **ou mouton** frit ». Retirer la ligne entière a **supprimé un plat
  que la maison vend toujours** — Mongazi l'a corrigé dans l'heure. **Une ligne
  de menu qui contient un « ou » est deux produits** : quand le client n'en
  nomme qu'un, on retire ce qu'il nomme, pas la ligne. Et poser la question
  reste ce qui rattrape le coup : elle était dans ma liste, elle a été lue.

## 2026-08-19 — Quand une information manque, on donne le chemin, pas une valeur

- **Contexte** : la propriétaire ajoute une catégorie « Desserts » (yaourt,
  glace, cocktail) **sans donner un seul prix**.
- **Ce qui a été fait** : convention `p:0` = prix pas encore donné. La carte
  affiche **« Prix sur demande »**, et la fiche remplace le panier par
  **« Demander le prix sur WhatsApp »**, question déjà rédigée.
- ⚠️ **Un article sans prix ne doit jamais entrer au panier** : le total
  mentirait et le message de commande partirait avec un « 0 F ». Un contrôle
  vérifie qu'aucun « 0 F » n'apparaît nulle part.
- **Leçon** : c'est la même famille que « Prix sur demande » chez Weinkeller et
  « Photo sur WhatsApp » chez Hillary. **Ni inventer, ni cacher, ni s'excuser :
  donner au client le chemin pour obtenir ce qui manque.** Cacher la catégorie
  aurait privé la maison d'une vente qu'elle vient de demander.

## 2026-08-19 — La source vaut mieux qu'un résumé, le client vaut mieux que la source

- **Contexte** : une heure passée à recadrer les photos du menu papier pour
  lever deux prix coupés (napolitaine, oriental) et confirmer celui de la
  pêcheur. Le soir même, la propriétaire **retire ces trois pizzas**.
- **Leçon** : remonter à la source reste juste — la même lecture a trouvé 4
  lignes de petit-déjeuner absentes du site, qui, elles, restent. Mais quand
  une question porte sur **ce que le client veut vendre**, et pas sur ce qu'un
  document dit, **il faut la lui poser d'abord**. Aucune lecture, si rigoureuse
  soit-elle, ne devine une décision commerciale.
- **À appliquer** : trier les questions en deux tas avant d'enquêter — celles
  qu'un document peut trancher (on lit), celles que seul le client tranche (on
  demande, et on avance ailleurs pendant ce temps).

## 2026-08-19 — Le même modèle de détourage gagne ici et perd là

- **Contexte** : détourer des plats pour le héros d'Au Braisé d'Or. Deux lots de
  photos, deux verdicts opposés sur planche comparative.
- **Les bols de sauce sur fond gris** : `isnet-general-use` garde le bol entier
  ET la vapeur ; `u2net` ne garde que la viande et jette le bol ;
  `birefnet-general` déchiquette le bol.
- **Les assiettes NOIRES sur fond NOIR** : c'est l'inverse. isnet garde une
  tache de vapeur pleine, une encoche dans l'assiette et un bout d'ardoise ;
  **birefnet découpe la masse du plat proprement**.
- **Leçon** : il n'y a pas de « bon modèle » de détourage, il y a un bon modèle
  **pour ce lot de photos**. Le facteur décisif ici est le contraste entre le
  sujet et le fond, pas la qualité du modèle.
- **À appliquer** : **faire la planche comparative à chaque nouveau lot**, la
  REGARDER sur le fond où l'image sera posée (un halo ne se voit pas sur du
  blanc), et écrire dans l'outil ce qui a perdu et pourquoi — sinon le suivant
  refait les essais. ⚠️ Corollaire déjà payé : « nettoyer » un défaut par
  ouverture morphologique mord dans le sujet. Changer de modèle plutôt que
  réparer un mauvais masque.

## 2026-08-19 — Un prix qui dépend du choix du client n'est pas deux tailles

- **Contexte** : la carte des sauces annonce « 1 500 F à 3 000 F ». Lu comme
  Normal/Grand, ça donnait deux boutons de taille et un total exact au panier.
  Mongazi corrige : « le prix varie en fonction des éléments entre parenthèses ;
  en fonction de ce que le client veut dedans, le prix augmente. »
- **Ce que ça change** : ce n'est pas un choix entre deux prix, c'est une
  **fourchette** dont la valeur exacte se fixe à la commande. Le panier ne peut
  donc pas afficher un total : il affiche **une fourchette**, et le message
  WhatsApp dit « merci de me le confirmer ».
- ⛔ **Et on n'invente pas le prix de chaque ingrédient** pour reconstituer un
  total : la maison n'a donné qu'une borne basse et une borne haute. Mettre un
  chiffre en face de « crabe » serait le fabriquer.
- **Leçon** : avant de modéliser un prix, demander **de quoi il dépend**. Deux
  tailles, une fourchette et un supplément se ressemblent sur le papier et ne
  produisent pas le même panier. Même famille que « `p:0` = prix pas encore
  donné » : quand le total ne peut pas être connu, on le dit, on ne l'invente pas.

## 2026-08-19 — Un damier « transparent » peut être peint dans les pixels

- **Contexte** : le client renvoie ses plats **déjà détourés**. Les fichiers
  arrivent en **RGB sans canal alpha** : le damier gris de son éditeur est
  aplati dans l'image. Vu à l'écran, ça ressemble à de la transparence ; posé
  sur une page, c'est un rectangle à carreaux.
- **Ce qui a coûté quatre tours** : vouloir retirer le damier « proprement » en
  le reconnaissant à ses deux gris — apprendre les gris sur les coins, remplir
  depuis les bords, ponter les pixels de transition, rembourrer avant la
  fermeture, reconstruire la grille. Échec de fond : **sur une des photos les
  gris du damier étaient 77 et 124, et le bord noir de l'assiette a des reflets
  dans cette plage.** Aucun seuil ne les sépare.
- **Ce qui a marché du premier coup** : **rembg sur le fichier à damier.** Un
  modèle de saillance ne se demande pas de quelle couleur est le fond.
- **Leçon** : quand un outil générique existe pour « séparer le sujet du fond »,
  l'essayer AVANT d'écrire un masque sur mesure pour un fond particulier. Le
  sur-mesure ne bat le général que si le général a échoué.
- ⚠️ **Et vérifier le canal alpha à la réception** : `im.mode` et
  `getchannel('A').getextrema()`. Une image « détourée » sans alpha est un
  piège silencieux.
- ⚠️ **Archiver la SOURCE REÇUE, jamais un intermédiaire** : j'avais copié mon
  masque raté dans le dossier d'archive, et l'outil a ensuite travaillé
  dessus — l'assiette avait disparu et le défaut semblait venir de rembg.

## 2026-08-18 — Un contrôle de mise en pause a besoin d'un témoin

- **Contexte** : les pièces à deux photos basculent toutes seules, et doivent
  s'arrêter hors de l'écran. J'écris le contrôle : état, on attend, état, « ils
  doivent être identiques ». Vert du premier coup.
- **Le piège** : ce contrôle serait **vert aussi si le mécanisme était mort**.
  Deux états identiques prouvent l'immobilité, jamais la mise en pause.
- **Leçon générale** : tout contrôle qui vérifie que **quelque chose ne se
  produit pas** doit être précédé d'un contrôle qui prouve que **ça se produit**
  dans les conditions normales. Sans le témoin, on ne teste rien.
- **À appliquer** : partout où on vérifie une absence — pas d'animation en
  mouvement réduit, pas de requête réseau, pas de son, pas de bascule hors
  écran.

## 2026-08-18 — On échantillonne, on ne compare pas deux instantanés

- **Contexte** : « le catalogue tourne » vérifié par un état, 5,2 s d'attente,
  un second état, « ils doivent différer ». Échec apparent, site intact.
- **La cause** : la bascule a une période de **7,2 s**. Deux relevés espacés de
  5,2 s retombent sur la **même phase une fois sur cinq**. Le contrôle échouait
  au hasard de la seconde où il tombait.
- **Leçon générale** : pour observer un phénomène **périodique**, on relève à
  intervalle court sur une fenêtre qui couvre au moins un cycle entier, et on
  compte les états **distincts**. Deux points sur une sinusoïde ne disent rien.
- **Même famille** que le contrôle qui échouait au hasard le 2026-08-17 (serveur
  de test mono-tâche). Un contrôle intermittent finit toujours par être ignoré,
  et c'est là qu'il laisse passer un vrai défaut.

## 2026-08-18 — Un contrôle qui dit « il manque quelque chose » doit dire QUOI

- **Contexte** : « aucune ressource locale manquante » échouait. Rien d'autre.
  Une demi-heure pour découvrir qu'il s'agissait des six `.mp3`, et qu'ils
  étaient bien sur le disque : la page est ouverte en `file://`, où Chromium
  **interdit `fetch()`** par principe.
- **Leçon** : un message d'échec qui ne nomme pas l'objet fautif coûte plus cher
  que le défaut qu'il signale. Il nomme maintenant les fichiers.
- **Et une leçon de méthode** : avant de corriger, j'ai rejoué le même relevé
  sur la version de `main`. Identique. **On ne répare pas ce qu'on n'a pas
  cassé** — et on ne s'attribue pas un défaut antérieur.

## 2026-08-19 — Un masque ne rend pas des pixels qui n'existent pas

- **Contexte** : Mongazi voit le site en ligne : « la sauce krinkrin a été mal
  détourée sur le côté droit, c'est coupé, ça doit être bien circulaire comme
  pour les autres ».
- **Le réflexe qui a coûté du temps** : chercher un meilleur masque. Cercle
  ajusté, octogone tracé à l'œil, contour mesuré sur 360 rayons en suivant le
  liseré brillant du bord de l'assiette — trois tentatives, trois échecs, dont
  un contour en dents de scie franchement pire que le défaut d'origine.
- **La vraie cause** : la photo source était **recadrée trop serré**. Le disque
  d'ardoise sortait du cadre à gauche, à droite et en bas, et l'assiette
  elle-même touchait les bords. Il n'y avait rien à détourer : l'information
  manquait.
- **La solution** : une **autre source**. Le premier envoi de la même sauce,
  sur fond noir, était bien cadré — l'assiette y tient entière avec de la
  marge. Trente secondes de traitement au lieu d'une heure de masquage.
- **Leçon** : devant un sujet coupé, **mesurer d'abord si le sujet touche le
  bord de l'image** (`getbbox()` contre les dimensions). Si oui, aucun
  traitement ne le réparera : il faut une autre source, ou la redemander.
- **À appliquer** : un contrôle à la réception d'une photo destinée à être
  détourée — le sujet touche-t-il un bord ? Si oui, le dire tout de suite,
  avant de commencer.
## 2026-08-20 — Un écart de teinte n'est pas un écart perçu

- **Contexte** : le héros d'Hillary peint son fond avec la couleur de la pièce.
  Pour éviter deux transitions invisibles, je compare les couleurs voisines.
  Première version : la distance entre leurs **angles de teinte**, seuil 28°.
- **Le faux défaut** : la règle accusait `hero-3 → hero-4`, 19° d'écart. Leur
  distance perçue est de **33 ΔE** — un bleu profond et un cyan clair, que
  personne ne confondrait. Je l'avais signalé à Mongazi comme un défaut à
  corriger. C'était faux.
- **La cause** : l'angle de teinte ignore la **clarté** et la **saturation**,
  c'est-à-dire l'essentiel de ce qui distingue deux couleurs à l'œil. Deux
  rouges à 25° peuvent être indiscernables si leur clarté est la même ; un bleu
  et un cyan à 19° sautent aux yeux.
- **Leçon générale** : dès qu'on mesure « est-ce que ces deux couleurs se
  ressemblent ? », on mesure en **L\*a\*b\***, jamais en degrés de teinte. La
  conversion tient en dix lignes et ne dépend d'aucune bibliothèque.
- **Et une leçon plus large** : une mesure commode n'est pas une mesure juste.
  Avant de faire d'un nombre un critère de qualité, vérifier qu'il dit bien ce
  qu'on croit — sur un cas où l'on connaît déjà la réponse.

## 2026-08-20 — La couleur dominante d'une photo de mode, c'est souvent la peau

- **Contexte** : le fond du héros est relevé sur la photo de la pièce (teinte
  dominante des pixels saturés). La robe verte et jaune est ressortie en
  **brun**.
- **La cause** : ce n'était pas un bug. Bras et jambes nus couvraient **23 %**
  de la photo contre **17 %** pour le tissu. La peau gagnait, honnêtement.
- **Le correctif** : parmi les teintes qui occupent au moins 15 % de la pièce,
  prendre **la plus saturée**. Un vêtement est presque toujours plus vif qu'une
  peau. Vérifié sur huit pièces : la verte redevient verte, l'ensemble en jean
  gagne son vrai rouge, les six autres ne bougent pas.
- ⚠️ **Ce qui ne marche pas** : un détecteur de peau par bande de teinte. La
  peau occupe 10-40°, exactement là où vivent les tissus orange et terracotta —
  et Hillary en a. On aurait réparé une pièce en en cassant une autre.

## 2026-08-20 — Vérifier ce qui est gratuit avant de lancer ce qui est cher

- **Contexte** : le script de pose détoure les photos (45 s chacune) puis les
  injecte. Une restructuration avait effacé sept fonctions au passage.
- **Ce qui s'est passé** : il a détouré **douze photos pendant dix minutes**,
  puis est mort sur `NameError` à la seconde d'après, au moment précis où il
  allait enfin écrire quelque chose.
- **Leçon** : le coût d'une bourde ne doit pas dépendre de l'endroit où elle
  explose. Une étape coûteuse commence par vérifier ses préconditions gratuites
  — ici, que les fonctions qu'elle appellera existent.
- **Corollaire, appris le même jour** : un outil qui réécrit du code par
  découpe de texte passe sa sortie à `node --check` **avant** de l'écrire. Deux
  bourdes de découpe (une virgule après un commentaire, puis tout l'en-tête du
  fichier effacé) rendaient le site entièrement muet.

## 2026-08-20 — `npx playwright install` n'installe PAS les navigateurs de Python

- **Contexte** : les navigateurs avaient été supprimés pour libérer le disque.
  Pour republier la vitrine d'Hillary il fallait ses 138 contrôles, donc les
  réinstaller. J'ai lancé `npx playwright install chromium webkit`.
- **Ce qui s'est passé** : 430 Mo téléchargés, installés, et le contrôle
  s'arrête quand même :
  `Executable doesn't exist at ...\chromium_headless_shell-1223\...`
- **La cause** : le paquet **Node** et la bibliothèque **Python** épinglent des
  **numéros de version différents**. `npx` a posé `chromium-1234` et
  `webkit-2336` ; la bibliothèque Python réclame `1223` et `2287`. Ils vivent
  dans le même dossier, portent les mêmes noms à un chiffre près, et **ne se
  remplacent pas**.
- **La bonne commande**, quand le contrôle est écrit en Python :
  `python -m playwright install chromium webkit`.
- ⚠️ **Le coût réel** : 430 Mo pour rien sur une connexion de Cotonou, et le
  disque qui retombe à **0,08 Go libres** pendant que les deux jeux coexistent.
- **Leçon** : la commande d'installation doit venir du **même écosystème que le
  code qui l'utilise**. `npx` pour un `_qc.js`, `python -m` pour un `_qc.py`.

## 2026-08-21 — Un enfant ne passe jamais au-dessus du plafond de son parent

- **Contexte** : le bouton du son recouvrait du texte partout. Je l'ai déplacé
  dans la barre du haut, une bande de bord opaque, où il ne gêne plus rien.
- **Ce qui a cassé** : il devait rester atteignable pendant une commande, en
  flottant au-dessus de la fiche. Je lui ai écrit `z-index:130` contre le
  `z-index:120` de la fiche. Ça n'a pas marché, et c'était normal.
- **La cause** : la barre porte `z-index:50` et crée donc un **contexte
  d'empilement**. À l'intérieur, tous les `z-index` sont relatifs à ce 50. Un
  enfant à 130 vaut 50 vu de l'extérieur. Aucune valeur n'y change quoi que ce
  soit.
- **Le correctif** : changer de **parent**, pas de style. Le bouton sort de la
  barre le temps de la commande (`document.body.appendChild`) et y revient en
  refermant. Déplacer un nœud ne perd pas ses écouteurs.
- **À retenir** : quand un `z-index` « ne marche pas », ce n'est presque jamais
  la valeur. C'est un ancêtre qui a créé un contexte — `z-index`, `transform`,
  `filter`, `opacity < 1`, `backdrop-filter` en créent tous un.

## 2026-08-21 — Un détecteur qui s'exclut lui-même annonce zéro défaut

- **Contexte** : détecteur de texte recouvert. Pour ne pas accuser l'en-tête
  fixe, qui a le droit de passer devant, j'exclus « tout élément fixe au fond
  opaque ».
- **Le piège** : le bouton du son est fixe **et** opaque à 92 %. Il satisfaisait
  ma propre exclusion. Le détecteur l'a rangé parmi les meubles légitimes et a
  annoncé **zéro défaut** alors qu'il en couvrait onze.
- **Le correctif** : une **bande** de bord traverse l'écran (≥ 85 % d'une
  dimension) et touche un bord. Une pastille de 46 px qui flotte n'en est pas
  une, même opaque : c'est un **instrument**, et un instrument ne recouvre
  jamais du texte.
- **Leçon générale** : une exclusion écrite pour épargner un cas légitime doit
  être **serrée sur ce cas**. Trop large, elle épargne le coupable — et un
  contrôle qui dit « rien à signaler » est pire que pas de contrôle.

## 2026-08-21 — La bonne définition d'un chevauchement

- Ce qui est un défaut : **du texte dans le flux** recouvert par un élément
  positionné.
- Ce qui n'en est pas : un texte **posé exprès** sur une photo — le chiffre
  géant d'un héros, une légende, un badge, un « Commander » au survol. Ils sont
  en `position:absolute` : c'est la signature de l'intention.
- Sans cette distinction, un premier jet annonçait **105 défauts** sur la
  vitrine Hillary, presque tous voulus. Avec elle : **14**, tous réels.
- **À retenir** : avant de compter des défauts, écrire ce qui en est un. Un
  détecteur qui ne sait pas distinguer l'intention de l'accident noie le vrai
  défaut dans le bruit, et on cesse de le lire.

## 2026-08-21 — Un garde-fou qui protège d'un cas déjà couvert devient une panne

- **Contexte** : la scène des plats du Braisé avance toute seule. Une règle
  écrite plus tôt l'arrêtait **définitivement** au dernier plat, pour ne pas
  faire remonter la page en travers de quelqu'un qui descend vers le menu.
- **Le raisonnement était juste, la conclusion trop large.** Le cas redouté
  était déjà couvert **deux fois** : rien ne bouge quand la scène n'est pas à
  l'écran, et un geste repousse tout de 12 s. Il ne restait donc que le
  visiteur **immobile, qui regarde** — et pour lui une scène figée n'est pas
  une protection, c'est une panne. Au bout de 22 s, le site avait l'air mort.
- **Leçon** : avant d'ajouter un garde-fou, énumérer qui reste concerné une
  fois les autres garde-fous appliqués. Si la réponse est « personne qu'on
  voulait protéger », le garde-fou ne protège plus rien : il casse.
- **Corollaire** : une boucle qui se referme doit **respirer**. Le dernier
  élément se laisse regarder un tour de plus avant le retour, sinon le retour
  ressemble à un bug.

## 2026-08-21 — La cadence d'un carrousel doit compter avec les autres mécanismes

- **Contexte** : le carrousel d'Hillary devait avancer tout seul. Chaque pièce
  photographiée des deux côtés se retourne 3,6 s après son arrivée.
- **Le piège évité** : une cadence ordinaire (4 s) aurait fait passer à la
  pièce suivante **avant** que le dos ait eu le temps de se montrer. On aurait
  posé un mécanisme par-dessus l'autre et perdu le second, sans que rien ne le
  signale.
- **Le correctif** : la durée **suit la pièce**. Deux vues → 7,4 s (face, dos,
  puis on avance). Une seule vue → 5,5 s.
- **Leçon** : avant de choisir un intervalle, lister ce qui se passe déjà dans
  cet intervalle. Un nombre rond choisi seul écrase souvent quelque chose.

## 2026-08-21 — `hidden` ne cache rien quand un `display` est déclaré

- **Contexte** : un formulaire en trois étapes, chaque étape `hidden` sauf une,
  deux champs conditionnels `hidden` eux aussi.
- **Ce qui s'est passé** : tout était visible. Les trois étapes empilées, les
  champs conditionnels ouverts, un bouton caché qui débordait de la modale.
- **La cause** : l'attribut `hidden` ne vaut qu'un `display:none` de la
  **feuille par défaut du navigateur**. Dès qu'on écrit `.ch{display:grid}` ou
  `.pill{display:inline-flex}`, on l'écrase — une règle d'auteur passe toujours
  devant la feuille par défaut, quelle que soit sa spécificité.
- **Le correctif** : un sélecteur d'attribut, qui est une règle d'auteur lui
  aussi et gagne par spécificité : `.ch[hidden]{display:none}`. Pas besoin
  d'`!important`.
- **À retenir** : dès qu'une classe déclare un `display`, prévoir sa variante
  `[hidden]` dans la foulée. C'est le même geste, deux lignes plus bas.

## 2026-08-21 — Un enfant de grille a `min-width:auto`, pas zéro

- **Contexte** : des champs à `width:100%` dans une grille, qui débordaient de
  leur modale sur téléphone.
- **La cause** : ce n'était pas le champ qui débordait, c'était **la piste qui
  avait grandi**. Un enfant de grille (comme de flex) a `min-width:auto` : la
  piste s'élargit jusqu'à la largeur **intrinsèque** de son contenu — ici un
  long texte d'invite dans un `textarea`. `width:100%` de 800 px reste 800 px.
- **Le correctif** : `grid-template-columns:minmax(0,1fr)` sur le conteneur, ou
  `min-width:0` sur les enfants.
- **À retenir** : quand un enfant à `width:100%` déborde, ce n'est jamais lui
  qu'il faut regarder. C'est son parent qui a cédé.

## 2026-08-21 — Un contrôle qui a besoin du réseau doit le dire

- **Contexte** : deux contrôles rouges sur une vitrine parfaite. L'un ouvrait
  **vraiment** `wa.me` pour vérifier qu'un message part ; l'autre attendait que
  Google Fonts réponde.
- **Le vrai sujet** : le premier prétendait vérifier **le message**, il
  vérifiait surtout la connexion. On intercepte `window.open` et on lit l'URL :
  le contrôle teste enfin ce qu'il annonce, et il devient déterministe.
- **Pour le second**, la dépendance est irréductible : il se **saute en le
  disant** quand aucune police ne répond, et reste strict dès qu'il y a du
  réseau. Les contrôles voisins, qui lisent la police *demandée*, ne dépendent
  de rien et restent durs.
- **Leçon** : un contrôle qui rougit pour une raison extérieure au produit
  apprend à ignorer le rouge. Soit on le rend indépendant, soit il annonce
  lui-même qu'il ne peut pas juger.

## 2026-08-21 — Un défilement lissé maison doit CÉDER aux autres

- **Contexte** : le moteur de défilement d'Angy Art (l'équivalent maison de
  Lenis) ne relisait sa cible que `if (!anime)`, c'est-à-dire **seulement à
  l'arrêt**. Pendant qu'il glissait, il réécrivait `scrollY` à chaque image et
  écrasait tout déplacement venu d'ailleurs.
- **Qui en souffre** : la recherche du navigateur, un lecteur d'écran, la
  touche Fin, le passage au clavier sur un bouton hors écran, un
  `scrollIntoView` d'outil de contrôle. Le saut est annulé **sans un mot**.
  Mesuré : un saut à 200 px ramené à **5 992 px**.
- ⚠️ **Le correctif naïf est pire que le défaut.** Adopter *tout* écart casse
  le glissement : une image perdue laisse la page **sur le chemin** du moteur,
  et l'adopter arrête net le défilement au milieu — une régression visible par
  tout le monde, pour réparer un cas étroit.
- **Le bon critère, c'est OÙ** : entre `courant` et `cible` (à 12 px près),
  c'est nous ; ailleurs, c'est quelqu'un d'autre, et c'est lui qui a raison.

  ```js
  var bas = Math.min(courant, cible) - 12, haut = Math.max(courant, cible) + 12;
  if (y < bas || y > haut) { cible = borne(y); courant = y; }
  ```
- **À retenir** : c'est la **troisième** apparition de cette famille (Lenis sur
  Au Braisé d'Or, saut arrêté à 7 382 px de sa cible). Tout défilement lissé,
  bibliothèque ou maison, prend la main sur `scrollY` : il doit prévoir
  explicitement ce qui se passe quand un autre y écrit aussi.

## 2026-08-21 — Une liste recopiée finit toujours par mentir sur ce qu'elle décrit

Quatre contrôles, le même jour, sur la même vitrine, pour la même raison :

| Ce qui était recopié | Ce que ça a coûté |
|---|---|
| trois ancres de menu | le menu a changé → `null.click()`, le contrôle **plantait** au lieu de tester |
| les étiquettes de sections | le contrôle a **accusé le site** d'avoir perdu des textes qu'il avait seulement renommés |
| les sélecteurs de sections des captures | les **deux sections neuves n'ont jamais été photographiées**, et personne ne l'a vu |

- **Le pire des trois est le troisième** : les deux autres crient. Une liste de
  captures, elle, **ne se plaint pas de ce qu'elle ne montre pas**. Elle a
  produit huit images vertes pendant que deux sections entières n'étaient
  jamais regardées.
- **À retenir** : un contrôle **lit** ce qu'il décrit (`document.querySelectorAll`),
  il ne le recopie pas. Ce qu'on garde écrit en dur, ce sont les choses qui ne
  doivent **jamais** changer : les phrases du client, pas le vocabulaire du menu.

## 2026-08-21 — Attendre n'est pas se placer

- **Contexte** : un contrôle de contraste coupait le lissage, appelait
  `scrollIntoView`, attendait 500 ms, puis mesurait. Il passait tout seul et
  échouait **juste après les captures** — qui laissent le moteur en pleine
  course.
- **Le diagnostic à ne pas rater** : le contrôle criait au *défaut de
  contraste* alors que l'élément **n'était pas à l'écran**. Un contrôle qui se
  trompe de coupable envoie chercher une heure au mauvais endroit.
- **Le correctif** : `placer()` — on se place, **puis on vérifie qu'on y est**,
  et on recommence jusqu'à six fois. Si on n'y arrive pas, on le dit **avec le
  chiffre** (« impossible d'amener `.visite-sm` à l'écran : haut −1 240 px »).
- **À retenir** : face à un moteur qui réécrit `scrollY`, **aucune durée
  d'attente n'est une preuve**. Il faut regarder où on a atterri. Même famille
  que « ne jamais mesurer une animation d'ouverture avec des `wait_for_timeout`
  empilés » (2026-08-08).

## 2026-08-21 — Quand on tranche à la place du client, la raison s'écrit à côté

- **Contexte** : six questions posées au client, aucune réponse, et l'ordre de
  « faire ce qui est meilleur pour le moment ».
- **Le piège** : une décision prise à la place de quelqu'un ressemble, trois
  semaines plus tard, à un oubli. La prochaine session ne peut plus savoir si
  « les six œuvres » est un choix assumé ou une liste qu'on a mal recopiée.
- **La règle** : la raison s'écrit **dans le code, à côté de la décision**, pas
  seulement dans un journal. Le commentaire dit ce qu'on a mesuré (« 31 px de
  marge à 1024 px »), ce qu'on a refusé (« annoncer disponible sur les six
  serait une affirmation qu'on ne peut pas tenir ») et ce que coûterait le
  retour en arrière (« un attribut à poser, pas une refonte »).
- **Le principe qui a guidé les six** : entre deux inconnues, choisir celle qui
  **n'affirme rien**. On ne sait pas quelles cinq œuvres composent la
  collection → on montre les six et on n'annonce aucun nombre. On ne connaît
  pas le statut des pièces → on n'en invente aucun et on invite à demander.
  Cacher ou affirmer coûte cher ; se taire proprement ne coûte rien.

## 2026-08-21 — Une session à distance ne peut pas publier, et doit le dire tôt

- **Contexte** : tout était prêt à mettre en ligne — contrôles verts, `_dist`
  composé, 36 fichiers. Aucun jeton Cloudflare dans le conteneur.
- **La cause, et c'est la bonne règle** : `secrets/` est ignoré par git parce
  que le dépôt est **public**. Un conteneur cloné à neuf n'a donc jamais les
  clés, et aucune variable d'environnement ne les remplace.
- **À retenir** : une session à distance **écrit, contrôle et pousse** ; elle
  **ne déploie pas**. Le dire dès qu'on sait, pas à la fin — sinon on laisse
  croire qu'un travail est en ligne alors qu'il attend une commande sur le PC.
  C'est le pendant de « un `git push` ne déploie rien tout seul ».

## 2026-08-22 — Une animation qui avance PAR IMAGE punit les machines lentes

- **Contexte** : sur la vitrine d'Angy Art, cliquer « accueil » depuis le bas de
  la page ramenait bien en haut sur téléphone et sur tablette, mais laissait la
  page à **284 px** sur ordinateur (puis 467 px à l'essai suivant : la valeur
  changeait à chaque fois).
- **La fausse piste** : une position qui varie fait penser à une course entre
  deux mécanismes, ou à une force extérieure qui interrompt le glissement. Le
  code contenait justement une logique d'adoption des sauts venus d'ailleurs.
- **La vraie cause** : la boucle interpolait **d'un cran fixe par image** :
  ```js
  courant += (cible - courant) * 0.095;
  ```
  À 60 images par seconde, le trajet de 10 318 px est fini en 1,1 s. À 30
  images par seconde, il en faut **plus du double**. Le glissement n'était pas
  cassé : **il n'était pas fini**. Et la page d'ordinateur, plus chargée en
  effets, tombe justement sous les 60.
- **Le correctif** : interpoler **au temps écoulé**, pas à l'image.
  ```js
  var dt = Math.min(64, ts - dernier);
  var k  = 1 - Math.pow(1 - 0.095, dt / 16.7);
  courant += (cible - courant) * k;
  ```
  Le `Math.min(64, …)` évite qu'un gel d'une seconde produise un saut brutal.
- ⚠️ **Qui payait vraiment** : le moteur maison ne tourne que sur pointeur fin,
  donc le contrôle ne pouvait le voir que sur ordinateur. Mais **tout ce qui est
  écrit ainsi ailleurs** (compteurs, révélations, glissements) ralentit sur les
  téléphones bas de gamme de Cotonou, qui sont nos vrais visiteurs.
- **À appliquer** : chercher `* 0.0` et `+=` dans les boucles `requestAnimationFrame`
  du parc. Une interpolation sans `dt` est un défaut qui ne se voit que sur les
  machines qu'on n'a pas sous la main.

## 2026-08-25 — Un défilement lissé maison doit céder aux autres (3e fois)

Troisième apparition, sur le troisième site : Au Braisé d'Or (Lenis, saut
arrêté à 7 382 px), Angy Art (200 → 5 992 px), Hillary M. Styl (200 → 5 996 px).
La leçon du 2026-08-21 est confirmée, et elle se généralise :

- **Tout moteur qui écrit dans `scrollY` doit prévoir ce qui arrive quand un
  autre y écrit aussi.** Bibliothèque ou maison, c'est la même dette.
- Le critère est **où**, pas **combien** : entre `courant` et `cible` c'est le
  moteur, ailleurs c'est quelqu'un d'autre, et c'est lui qui a raison.
- **À faire sur tout nouveau site qui lisse son défilement**, sans attendre que
  quelqu'un s'en plaigne : les victimes (recherche du navigateur, lecteur
  d'écran, touche Fin, focus clavier) ne laissent pas de trace.

## 2026-08-25 — `role="dialog"` sur un `<div>` n'apporte que l'étiquette

- **Contexte** : la fiche de commande de Hillary, un `<div role="dialog"
  aria-modal="true">`. Tout le monde la croyait accessible parce qu'elle
  portait les bons attributs.
- **Ce qu'un vrai `<dialog>` fait et qu'un div ne fait PAS** : la couche
  supérieure, le piège à focus, la mise à l'écart du reste de la page. Mesuré :
  le focus restait sur `<body>`, **une seule** tabulation sortait vers le
  catalogue caché, rien n'était `inert`, et en refermant le focus retombait sur
  `<body>`.
- **Ce que ça coûtait** : cette fiche **est** le bon de commande. Quelqu'un au
  clavier ou au lecteur d'écran ne pouvait pas commander.
- **Les quatre gestes** : donner le focus à l'ouverture, l'enfermer, rendre le
  fond `inert` **et** `aria-hidden` (pour qui ignore `inert`), le rendre en
  refermant.
- ⚠️ **`focus({preventScroll:true})`** : donner le focus fait défiler la page,
  et un moteur de défilement maison se bat avec.
- ⚠️ **Une exception voulue doit être écrite à côté du contrôle**, sinon elle
  ressemble à un défaut : ici le bouton du son est dans la boucle des
  tabulations parce que la maison exige qu'on puisse couper le son en donnant
  ses mesures.

## 2026-08-25 — Une correction faite à un endroit n'est pas faite partout

- **Contexte** : le 2026-08-06, la courbe du héros a été réparée (elle partait
  à plat, la pièce restait figée ~580 ms après le clic). Deux mois plus tard,
  **le second carrousel du même site portait encore la courbe fautive**.
- **À retenir** : quand on répare un défaut de sensation, chercher tout de
  suite **qui d'autre porte le même code**. `grep` sur la valeur (ici
  `cubic-bezier(.4,0,.2,1)`) coûte dix secondes.
- Même famille que la leçon du défilement ci-dessus, à l'échelle d'un fichier
  au lieu d'un dépôt.

## 2026-08-25 — Vérifier sa sonde avant d'accuser le produit

Quatre « défauts » d'affilée pendant un audit, tous dus à la sonde :

| Ce que la sonde disait | Ce que c'était vraiment |
|---|---|
| `NaN` dans le message WhatsApp | j'avais injecté un panier au mauvais format (`{id,q,exp}` au lieu de `{id,qte,express}`) |
| « la fiche ne s'ouvre pas » | le rideau d'ouverture dure **4 800 ms**, j'attendais 4 200 |
| « la fiche ne s'ouvre pas » (bis) | ce n'est pas un `<dialog>` mais un `div#ov.on` |
| « le focus sort de la fiche » | c'était le bouton du son, qui y est **par décision** |
| « le fond reste inerte après fermeture » | le tiroir du panier porte `aria-hidden="true"` **par construction** |

- **La règle** : avant d'annoncer un défaut, se demander *« et si c'était ma
  mesure ? »*. Un audit qui crie au loup cinq fois n'est plus lu.
- **Le signe qui ne trompe pas** : la suite de contrôle officielle passe au
  vert sur le même chemin. Quand elle et la sonde divergent, c'est presque
  toujours la sonde.

## 2026-08-26 — `clearProps: "all"` VIDE l'attribut `style`

- **Ce que tout le monde croit** : il retire ce que GSAP a posé.
  **Ce qu'il fait** : il vide l'attribut `style` de l'élément, y compris ce
  que le composant y avait écrit lui-même.
- **Ce que ça a coûté, sur Au Braisé d'Or** : le bouton « Ajouter au panier »
  du héros portait sa couleur en style en ligne. Après l'animation :
  `background-color: rgba(0,0,0,0)`, texte crème, sur une carte de verre
  claire. **1,1:1 mesuré, invisible.** ⚠️ Et le défaut était **antérieur** :
  l'ancien bouton vert « Commander sur WhatsApp » avait le même sort, **en
  ligne**, depuis le 12/08. C'est la **deuxième fois** que GSAP fait
  disparaître le seul bouton qui rapporte de l'argent sur cette carte.
- Deuxième dégât le même jour : le corps du titre, calculé par plat (donc en
  ligne), était effacé — la **deuxième ligne**, la très grasse, la signature du
  héros, ressortait **plus petite que la première**.
- **La règle** : `clearProps: "opacity,visibility,transform"`, jamais
  `"all"`. Et ce qui est fixe et décoratif (une couleur de bouton) va dans
  une **classe**, qu'aucun `clearProps` ne peut atteindre.
- ⚠️ **Aucun des deux ne fait d'erreur en console, et les deux passaient un QC
  vert à 90 contrôles.** Ils ont été vus **sur des captures**, en regardant les
  quatorze sauces une par une. *Une vitrine n'est pas finie quand elle marche.*

## 2026-08-26 — Un instrument qui mesure une animation accuse un site sain

Trois contrôles ont accusé un site parfaitement juste, le même jour :

| Ce que le contrôle disait | Ce que c'était |
|---|---|
| « KRINKRIN dépasse de 36 px » | il lisait le `x` d'un `fromTo({x:50})` en cours. ⚠️ **GSAP ignore `prefers-reduced-motion`**, seul votre code le lit → `scrollWidth - clientWidth`, insensible aux transformations |
| « l'ardoise déborde de 170 px » | il comparait à la boîte **commune**, alors que les 14 assiettes sont **déplacées** par GSAP : il avait attrapé la voisine, garée hors champ → comparer l'enfant à **son propre conteneur**, qui subit la même transformation |
| « la pile de points est visible » | `display: none` laisse les éléments dans le DOM → tester aussi que la boîte a une taille |

- **La règle** : mesurer une **mise en page**, jamais un instant d'animation.
  Et quand plusieurs copies d'un élément coexistent, viser **la relation** (un
  enfant contre son parent), pas une position absolue.

## 2026-08-26 — Réparer un script qui échouait tôt réveille tout ce qu'il ne faisait plus

- **Contexte** : `_photos_sauces.py` mourait en **code 137 (tué faute de
  mémoire)** à la deuxième photo — une seule session rembg pour tout le lot,
  la fuite d'onnxruntime déjà vue chez Hillary. Réparé en donnant **un
  processus par photo**.
- **Ce qui a suivi, et que je n'attendais pas** : le script, enfin capable
  d'aller au bout, a atteint deux fichiers qu'il ne touchait plus depuis des
  semaines — et les a **écrasés**. Sur l'un, le carré automatique coupait tout
  le bord du bol : il ne restait qu'une texture jaune sans vaisselle.
- **La règle** : après avoir réparé un script qui s'arrêtait en chemin,
  **regarder ce qu'il touche pour la première fois depuis longtemps**. Un
  `git status` suffit, et il faut le lire ligne par ligne au lieu de committer.
- **Le correctif durable** : un drapeau qui **gèle** les sorties déjà bonnes,
  avec la raison écrite à côté. Sans ça, la prochaine exécution refait le même
  dégât en silence.
- ⚠️ **Le gel suit le FICHIER, pas le nom.** Quand la photo gelée a été
  réattribuée à un autre plat, le drapeau devait partir avec elle.

## 2026-08-26 — Un contrôle qui perd son sujet doit le dire, pas planter

- **Contexte** : le jour où le dernier plat a reçu sa photo, la suite de
  contrôle d'Au Braisé d'Or s'est **arrêtée en plein milieu** sur un
  `null.click()`. Elle cherchait « un plat sans image » pour ouvrir sa fiche.
  Il n'y en avait plus aucun.
- **Le vrai danger n'était pas le plantage** : c'est que **deux contrôles sans
  rapport étaient accrochés au même clic**. L'ardoise est un cas particulier
  qui peut disparaître ; l'**accompagnement obligatoire** est une règle métier
  permanente, et une commande qui part sans lui arrive incomplète en cuisine.
  En laissant les deux ensemble, la seconde serait morte avec la première,
  sans un mot.
- **Ce qu'on fait** : on sépare. Le contrôle spécifique **annonce** qu'il n'a
  plus de sujet ; le contrôle général se donne une autre cible (ici une sauce,
  catégorie qui exige toujours un accompagnement) et reste vert.
- **À retenir** : quand un succès du produit rend un contrôle sans objet,
  vérifier **ce qui voyageait avec lui**. C'est là que se perdent les contrôles
  qui comptaient.

## 2026-08-26 — Une assiette n'a ni trou ni fente, mais le seuil se mesure

- **Contexte** : sur une sauce, le masque avait taillé un **couloir vertical**
  dans le rebord du plat — 158 lignes percées, 52 px au pire. Invisible sur
  blanc, très visible sur le crème du héros.
- **Deux passes, deux raisons** : les **cavités** (transparent qu'on ne peut
  pas atteindre depuis le bord de l'image) et les **fentes** (un couloir qui
  débouche, et qui échappe donc à la première passe). Un remplissage de cavités
  seul n'a **rien trouvé**.
- ⚠️ **Ligne par ligne, jamais colonne par colonne** : en colonnes, l'espace
  entre le panache de vapeur et l'assiette serait « pris entre deux morceaux »
  lui aussi, et on souderait la vapeur au plat.
- ⚠️ **Le seuil ne se devine pas, il se mesure sur tout le parc.** Les dix
  assiettes ont été mesurées d'abord : six sans aucune fente, une à 0,4 %, la
  fautive à 5,8 % — **et deux à 12,7 % et 18,2 %**, dont la « fente » est
  l'espace entre la vapeur et le bol. Un seuil à 8 % ferme les vraies et laisse
  les fausses.
- ⚠️ **J'ai failli écrire que ces deux-là étaient « des plats à deux bols ».**
  Il a suffi de les REGARDER pour voir que non. Une explication plausible qu'on
  n'a pas vérifiée est une erreur qui attend son tour dans un commentaire.

## 2026-08-27 — Un fichier livré n'est pas un fichier affiché

- **Contexte** : Au Braisé d'Or. Six découpes de sauce étaient dans `main`,
  propres, pesées, poussées, en 200. **Et le héros posait quand même son
  ardoise** sur les six, en plein premier écran.
- **Ce qui s'est passé** : le héros ne lit pas le dossier `/plats`, il lit le
  `DECO` de `dishes.ts` (`img: d?.img` — absent = ardoise). Les sept commits
  qui ont posé les images n'ont jamais touché `dishes.ts`.
- ⚠️ **Rien ne pouvait le signaler.** Le contrôle « 0 image cassée » ne voit
  que les images **demandées** ; une image qu'on ne réclame jamais ne peut pas
  être cassée. Elle est parfaite, et invisible. Le manque est silencieux par
  construction : il n'y a ni erreur, ni 404, ni ligne rouge.
- **Leçon** : vérifier qu'un asset existe, pèse, répond 200 et n'est pas cassé
  ne prouve **rien**. Il faut vérifier qu'il est **demandé**.
- **À appliquer** : un contrôle qui lit **les deux côtés dans les fichiers** —
  ce qui est sur le disque contre ce que le code référence — et qui nomme les
  orphelins. Posé sur le client 09 (« aucune découpe inutilisée dans /plats »).
  **À reprendre partout où des médias sont posés à la main** : Hillary
  (`piece-*.webp`), Angy Art (`oeuvre-*`), Weinkeller (les bouteilles).

## 2026-08-27 — `git fetch` se fait AVANT de travailler, pas avant de pousser

- **Contexte** : le PC de Cotonou a refait de zéro les six photos de sauces
  d'Au Braisé d'Or — images, deux outils neufs, correctif du QC — alors que le
  travail dormait dans `origin/main` depuis la veille, poussé en 7 commits par
  une session lancée depuis le téléphone. **Mêmes photos sources, au bit près.**
- **Pourquoi personne n'a rien vu** : `scripts/rapatrier.py`, le script de
  début de session qui existe précisément pour ça, **excluait `origin/main`**
  de son inventaire (`if b == "origin/main": continue`). Il ne surveillait que
  les branches `claude/…`. Or une session du téléphone pousse **directement
  dans `main`**. Le script répondait « ✅ Rien ne traîne ».
- **Leçon** : « rien ne traîne sur les branches » ne veut pas dire « je suis à
  jour ». Une branche oubliée coûte une fusion ; **un `main` en retard coûte le
  travail refait deux fois**.
- **À appliquer** : `main_en_retard()` tourne désormais **avant** l'inventaire
  des branches et refuse de dire que tout va bien.

## 2026-08-27 — Deux versions du même travail : on compare, on ne fusionne pas

- **Contexte** : deux chaînes d'outils, écrites le même jour par deux machines,
  produisaient les mêmes six images de sauces.
- **Ce qui départage** : les **mesures déjà écrites dans les fichiers**. La
  version locale reconstruisait l'alpha en reconnaissant le damier et en se
  propageant depuis les bords — approche que l'autre session avait déjà
  **essayée, mesurée et rejetée** : *« sur le gombo, les deux gris du damier
  sont 77 et 124, et le bord noir de l'assiette a des reflets dans cette plage.
  Aucun seuil de luminance ne les sépare. »* Elle était écrite en tête de
  `_damier.py`, dans `main`, depuis huit jours.
- ⚠️ **Garder les deux aurait été le pire choix** : le script local aurait
  **réécrit en silence** les cadrages que l'autre gèle exprès, photo par photo.
  Deux outils qui écrivent le même fichier finissent toujours par s'écraser.
- **À appliquer** : lire ce que l'autre version a écrit **avant** de défendre
  la sienne, et ne garder de la sienne que ce que l'autre n'a pas — ici, le
  câblage du héros, que personne n'avait fait.

## 2026-08-27 — Une description inventée coûte plus cher qu'une case vide

- **Ce que j'ai fait** : le 16 août, Hillary a montré ses modèles **en
  conversation**, sans envoyer de fichiers. J'ai noté leurs prix et leurs
  délais — exacts — et j'ai **rédigé une description pour chacun d'après ce que
  je croyais voir**. L'un d'eux est devenu « Ensemble Volants : haut court noué
  devant, manches à trois volants étagés, pantalon très évasé en jean ».
- **Ce que c'était vraiment** : la **robe de ville organza**, déjà au
  catalogue, décrite deux fois. Un vêtement que la maison ne coud pas a occupé
  une carte pendant **onze jours**, avec « Photo sur WhatsApp », et un client
  aurait pu le commander.
- **Ce qui l'a révélé, et qu'il fallait regarder plus tôt** : les **six prix
  étaient identiques** à ceux d'une fiche existante, au franc et au centime
  près. Deux vêtements différents qui coûtent exactement pareil en normal, en
  express, en francs, en euros et en dollars, ça n'arrive pas.
- ⚠️ **La règle** : on peut noter un prix entendu, un délai entendu, un nom
  entendu. **On ne rédige pas la description d'un vêtement qu'on n'a pas vu en
  fichier.** Une fiche sans description attend ; une fiche mal décrite ment, et
  elle ment avec l'autorité du catalogue.
- ⚠️ **Le garde-fou qui manquait** : à la création d'une fiche, comparer ses
  prix à ceux des fiches existantes. Un jeu de six valeurs qui se répète est un
  doublon jusqu'à preuve du contraire.
- **Ce qui a permis de trancher** : l'**empreinte au pixel** de la photo,
  mesurée les deux fois où elle est arrivée (25 et 27 août) — identique au dos
  d'une pièce déjà en ligne. Mesurer une image au lieu de la reconnaître à
  l'œil, c'est ce qui transforme un soupçon en preuve.

## 2026-08-28 — Une consigne dans un prompt n'est pas un contrôle

- **Le cas** : l'agent WhatsApp doit ne jamais inventer un prix. Le prompt le dit
  en majuscules, trois fois, avec la raison. Ça ne suffit pas : un modèle qui
  parle argent finit par arrondir, et il le fait avec le même aplomb que quand
  il a raison.
- ⚠️ **La règle** : tout ce qui coûte de l'argent au client se vérifie **en
  code, après la génération, avant l'envoi**. Le prompt oriente, il ne garantit
  pas. Un garde-fou qui relit la réponse et bloque l'envoi est la seule chose
  qui transforme une démonstration en produit livrable.
- **Ce que ça change en pratique** : quand le garde-fou bloque, le client reçoit
  une phrase honnête (« je préfère vous confirmer ce point exactement ») et le
  patron reçoit **le message que l'agent allait envoyer, en entier**. On ne perd
  pas la vente, on la passe à un humain.

## 2026-08-28 — Un contrôle de prix doit ATTACHER le montant à l'article

- **Le premier jet** vérifiait qu'un montant était atteignable en additionnant
  des articles de la carte. Il acceptait « le tilapia braisé est à 4 500 F »,
  parce que 4 500 = 3 000 + 1 500 : une addition possible, pour un prix faux.
- ⛔ **Mesuré, et c'est le chiffre qui a tout décidé** : sur la carte d'Au
  Braisé d'Or, **90 % des montants ronds** entre 100 et 18 000 F sont
  atteignables en six articles ou moins. Chez Hillary, dont les prix sont gros
  et espacés, **2 %**. Un contrôle qui accepte 90 % des valeurs ne contrôle rien
  — et il paraissait excellent tant qu'on ne le mesurait que chez Hillary.
- ⚠️ **La correction** : chaque montant est **attaché au nom d'article le plus
  proche dans sa phrase**, et vérifié contre CET article. Un total n'est admis
  que s'il combine **au moins deux** articles nommés — sinon « le cappuccino est
  à 600 F » passerait, 600 F étant le prix du yaourt cité juste après.
- ⚠️ **Les mots qui reconnaissent un article sont CALCULÉS depuis les données** :
  un mot ne désigne un plat que s'il n'appartient qu'à lui dans toute la carte
  (« tilapia », « gombo » oui ; « sauce », « poulet » non). Le jour où la maison
  ajoute un second plat au tilapia, le mot cesse tout seul d'être distinctif.

## 2026-08-28 — Un nombre qui SUIT un nom n'est pas une quantité

- « Trois yaourts, ça fait 1 800 F » est vrai (3 × 600). Pour l'accepter, le
  garde-fou lit la quantité écrite devant le nom.
- ⛔ **Le piège** : « la glace **4 boules** est à 3 000 F ». Le 4 compte des
  boules, pas des glaces. Lu comme une quantité, il valide 3 × 1 000 = 3 000 F
  pour un barème qui s'arrête à 2 500 F — exactement l'erreur d'encaissement
  que les paliers avaient été créés pour empêcher le 26 août.
- ⚠️ **La règle** : une quantité se lit **avant** le nom, dans les quelques
  caractères qui le précèdent. Un nombre placé après compte autre chose.

## 2026-08-28 — Un chemin de sortie oublié ne se voit que si un contrôle l'emprunte

- **Le défaut** : le service ne prévenait la maison que lorsqu'il y avait une
  **escalade**. Une commande confirmée était donc enregistrée, récapitulée au
  client… et **personne au restaurant ne l'apprenait**. Un client serait venu
  chercher un plat que personne n'avait mis sur le feu.
- **Comment il est sorti** : un contrôle qui disait « la maison reçoit la
  commande », écrit parce que la liste des contrôles suivait les chemins et non
  le code. Aucune relecture ne l'avait vu — les deux branches (`escalades`,
  `commandes`) sont voisines de trois lignes et l'une avait l'air de couvrir
  l'autre.
- ⚠️ **La règle** : lister les SORTIES d'un service (répondre, prévenir,
  enregistrer, se taire) et écrire un contrôle par sortie, avant de lire le
  code. Un contrôle par fonction rate ce qu'un contrôle par chemin trouve.

## 2026-08-28 — Lire le fichier qui fait autorité, la preuve est venue le jour même

- Le kit WhatsApp ne recopie aucun catalogue : il **lit** `carte.ts` et le
  tableau `PIECES` de la vitrine d'Hillary.
- **La démonstration, non provoquée** : pendant la session, `main` a avancé de
  deux commits, dont un qui **retirait « Ensemble Volants »** du fichier
  d'Hillary. Après la fusion, l'agent est passé de 20 à 19 pièces **sans une
  ligne modifiée**, et les 146 contrôles sont restés verts.
- ⚠️ **Pourquoi les contrôles ont tenu** : aucun ne dit « 20 pièces ». Ils
  **lisent les deux côtés** (le fichier et le catalogue) et les comparent. Un
  contrôle qui recopie un chiffre de la donnée devient faux le jour où la donnée
  change — c'est-à-dire précisément le jour où il devrait servir.

## 2026-08-28 — `git merge-tree` imprime le CONTENU : on lit son code de sortie

- **Le défaut** : `scripts/rapatrier.py` jugeait qu'une branche était en conflit
  en cherchant « CONFLICT » ou « <<<<<<< » dans la sortie de la forme ancienne
  de `git merge-tree`. Or cette forme **imprime le contenu fusionné des
  fichiers**. Toute branche portant ces mots quelque part était accusée.
- **Le cas réel** : la branche du Standard WhatsApp sortait `[conflits]` à cause
  d'un `ON CONFLICT(...) DO UPDATE` — l'**upsert SQLite** de `memoire.py` —
  alors que `main` en était l'**ancêtre direct** : la fusion était une simple
  avance rapide.
- ⚠️ **Le défaut vise précisément ce qu'il ne faut pas rater** : les seules
  branches qu'il accuse à tort sont celles qui parlent de git ou de SQLite,
  c'est-à-dire de l'outillage. Une branche saine écartée par le script chargé de
  ne rien perdre, c'est le pire endroit où mettre un faux positif.
- **Ce qui l'a borné** : avoir comparé l'ancien et le nouveau verdict **sur les
  21 branches** avant de corriger. Une seule était mal jugée. Mesurer l'ampleur
  d'un défaut avant de le réparer évite d'en faire un drame ou de le sous-estimer.
- ⚠️ **La règle** : quand un outil rend un **code de sortie**, on lit le code de
  sortie. `git merge-tree --write-tree` (git ≥ 2.38) rend 0 pour propre et 1 pour
  conflit : c'est un verdict. Chercher un mot dans un texte, c'est une lecture,
  et une lecture se trompe. Sur un git trop ancien, le script dit désormais
  « indécidable » au lieu d'inventer un verdict.

## 2026-08-29 — Un contrôle dans le mauvais contexte ne mesure pas ce qu'il croit

- **Contexte** : le QC d'Hillary refusait le déploiement sur un seul rouge —
  *« témoin muet : la page n'a pas glissé (3003 → 3000) »*. Le contrôle est
  celui du **défilement lissé** (est-ce qu'un saut extérieur, recherche du
  navigateur ou lecteur d'écran, survit au glissement).
- ⚠️ **Le site allait très bien.** Mesuré à côté, en contexte PC : la page
  passe de **3 000 à 4 032 px en 120 ms**, document de 12 369 px, moteur
  présent, `pointer:fine` vrai. Rien de cassé.
- ⛔ **Le contrôle tournait dans le contexte du TOUCHER** : `390 × 844`,
  `is_mobile`, `has_touch` — alors que son propre commentaire disait *« le
  moteur n'existe que sur pointeur fin : ici, en contexte PC »*. Deux
  conséquences, toutes deux silencieuses :
  1. le moteur maison ne s'allume que sur `pointer:fine`, **il n'était pas là** ;
  2. `mouse.move(700, 400)` vise x = 700 sur une page large de **390** : la
     molette tombait **hors de l'écran**.
- **Ce qui a sauvé la mise** : le **témoin**, ajouté le 25/08 pour une tout
  autre raison (« sans lui, il passerait aussi le jour où le moteur serait
  mort »). Il n'a pas dit « le site est cassé », il a dit **« je ne prouve
  rien »**. C'est exactement son travail, et c'est la différence entre un
  contrôle rouge et un contrôle inutile.
- **Leçon** : un contrôle hérite du contexte où il est **écrit**, pas de celui
  qu'il **décrit**. Tant qu'il est vert, personne ne vérifie qu'il regarde au
  bon endroit — et il peut être vert pour la mauvaise raison pendant des
  semaines.
- **À appliquer** : quand un contrôle dépend d'une condition d'environnement
  (pointeur fin, mouvement réduit, largeur), **il la vérifie et le dit** :
  `ok(fin, "le contrôle tourne bien sur pointeur fin")` est posé juste avant.
  Et un contrôle déplacé prend **son propre contexte**, il n'emprunte pas
  celui du bloc voisin.

## 2026-08-29 — Une date de déploiement ne prouve rien, les octets servis oui

- **Contexte** : vérifier le parc entier revenait à comparer, pour chaque
  site, la date du dernier déploiement Cloudflare à celle du dernier commit
  touchant son dossier. **Sept sites sur quinze ressortaient « en retard ».**
- **Faux dans les deux sens** : un commit peut ne toucher que le `CONTEXT.md`
  ou un outil, et un déploiement du même jour peut être antérieur au commit.
  Sur PISTE, la date disait « en retard » ; le site sert `plexmono` et ne sert
  plus `orbitron` : **il était à jour**.
- **Ce qui tranche** : télécharger la page et comparer son **corps** au fichier
  du dépôt. Un seul site était réellement en retard.
- ⚠️ **Cloudflare INJECTE une ligne dans le HTML servi** (Web Analytics,
  `challenge-platform`) sur les domaines qui ont l'analytique : la comparaison
  au MD5 échoue alors que les pages sont identiques. Retirer ces lignes avant
  de comparer — et **dire combien on en a retiré**, sinon on masque une vraie
  différence sous prétexte de nettoyage.
- **À appliquer** : `_outils/_verif_parc.py` (à poser dans les scripts) compare
  chaque site à sa source, pas à sa date.

## 2026-08-27 — Mesurer avant d'appliquer une règle de style énoncée par le client

- **Ce qu'elle a dit** : « le texte qui suit immédiatement les titres de section
  est plus grand que les titres eux-mêmes, ce qui détourne l'attention ».
- **Pris au pied de la lettre**, ça vise les `h2` — et j'aurais rétréci les
  paragraphes ou grossi des titres qui n'en avaient pas besoin. **Mesuré, c'était
  faux** : les `h2` font déjà 80 px contre 14 à 19 px, cinq fois plus.
- **Le vrai coupable était ailleurs** : l'**étiquette** de section (« 04 — LA
  COLLECTION ») faisait 10,5 px, et la phrase en dessous 80 px. **Sept fois et
  demie.** Et une mesure sur *tous* les titres du site a montré que c'était le
  **seul endroit** où la suite dépassait son titre : les six étiquettes, nulle
  part ailleurs.
- **La règle** : un client décrit ce qu'il *ressent*, pas ce que le code fait.
  Sa gêne est toujours réelle ; son diagnostic ne l'est pas forcément. **On
  mesure d'abord, sur tout le parc, et on corrige ce que la mesure désigne.**
- **Ce que ça a évité** : toucher à une hiérarchie déjà juste, et laisser en
  place le seul endroit qui la gênait vraiment.

## 2026-08-27 — Réordonner un fichier : découper en tranches qui se touchent

- **Contexte** : intervertir deux sections d'un `index.html` de 59 000
  caractères.
- **Première version** : j'extrayais chaque `<section>` et je recollais les
  morceaux dans le nouvel ordre. **Les commentaires d'en-tête restaient
  dehors** — et un commentaire perdu, c'est la raison d'être d'une section qui
  disparaît.
- **Ce qui l'a attrapé** : `assert len(neuf) > len(s) * 0.98`. Le garde-fou a
  refusé d'écrire. Sans lui, la perte passait inaperçue.
- **La bonne méthode** : découper le document en **tranches qui se touchent**
  (chaque tranche = ce qui sépare la section précédente + la section), puis
  permuter les tranches. Rien ne peut tomber entre deux, et l'assertion devient
  **`len(neuf) == len(s)`**, à l'octet près.
- **À retenir** : quand on réorganise, ne jamais reconstruire à partir de
  morceaux *choisis*. Paver, puis permuter. Et mesurer l'égalité, pas la
  ressemblance.

## 2026-08-27 — À spécificité égale, la dernière règle gagne

- Une requête média écrite **avant** la règle qu'elle corrige ne sert à rien :
  `@media (max-width:560px){ .lab b{max-width:none} }` puis `.lab b{max-width:
  min(340px,26vw)}` — la seconde gagne, à spécificité égale.
- **Le symptôme trompe** : la règle *existe*, le sélecteur est *juste*, la
  requête média *s'applique*. On cherche une erreur de sélecteur pendant que
  c'est une question d'ordre.
- **Le réflexe** : une correction responsive se place **après** ce qu'elle
  corrige, ou porte une spécificité supérieure. Et on **regarde le rendu** —
  ici, c'est la capture qui a montré que le filet était toujours orphelin.

## Écrire le document ne le publie pas : compter les copies

**2026-09-02, contrat partenaire.** Le contrat 1.3 était dans le dépôt depuis le matin, à
jour, relu. Un partenaire qui téléchargeait « son contrat » depuis son espace recevait
quand même celui du 3 août.

Trois copies vivent dans ce dépôt et **elles ne bougent pas ensemble** : le Markdown, le PDF
de `vente/pdf/`, et celui de `nebula-affilies/assets/docs-partenaires/`, **le seul que le
partenaire voit**. Et pour cette dernière, changer l'octet ne suffit pas : sans changement
de la VERSION dans `DOCS_PARTENAIRES`, `publier_documents()` ne rejoue rien.

⚠️ Avant de dire qu'un document est à jour, **demander où le lecteur le prend**, pas où on
l'a écrit. Même famille que « un `git push` ne déploie rien » : le travail existe là où
quelqu'un le reçoit.

## Un document daté plus vieux que son propre texte se fait écarter

Le socle et le manuel avaient été modifiés le matin en gardant leur ligne « Version ·
2026-07-30 ». Le socle est la **source de vérité des prix**, et l'article 15 du contrat en
fait une **pièce contractuelle** : celui qui compare les deux écarte le plus ancien.

⚠️ Une modification de contenu **oblige** à toucher la ligne de version. Et la couverture ne
doit jamais tirer sa date du **mtime du fichier** : un `git clone` la remet au jour du clone,
donc la couverture et le texte finissent par se contredire. La version se lit **dans le
document**, qui la porte déjà.

⚠️ Et c'est le mtime qui **masquait** l'incohérence : il affichait la date du jour, la
couverture semblait juste. Corriger une lecture approximative fait apparaître les défauts
qu'elle cachait ; c'est le signe qu'on a corrigé la bonne chose, pas qu'on a cassé quelque
chose.

## Une leçon écrite ne protège pas le code écrit après elle

Le matin, leçon posée noir sur blanc : le point d'entrée d'un fichier sensible n'est pas là
où on le range, c'est **là où on le dépose** (`_partage/` a failli publier une signature
manuscrite sur un dépôt public).

Douze heures plus tard, dans le script que j'écrivais **pour cette signature-là**, mon mode
`--voir` écrivait la planche à la racine du dépôt, où rien ne l'ignorait. Même faute, même
journée, même fichier.

⚠️ Le garde-fou utile n'est pas la note : c'est le **contrôle exécuté**. Ici `git status`
relu avant le commit, qui a vu le `?? _planche-signature.png`. Écrire la règle et vérifier
la règle sont deux gestes différents, et seul le second attrape quelque chose.

## Ce qui protège un secret du dépôt est ce qui le fait disparaître du conteneur

La photo de la signature vivait dans `secrets/` et `_partage/signature.JPG`, **ignorés par
git** : c'est exactement ce qu'il faut sur un dépôt PUBLIC. Mais ignoré par git veut dire
**absent du clone qui reconstruit la machine** : à la réinitialisation du conteneur, elle
n'existe plus.

⚠️ Il n'y a rien à corriger : c'est le prix du dépôt public, et il est juste. La conséquence
est opérationnelle, et il faut la dire au lieu de la découvrir : une session dans le nuage ne
peut produire un document signé **que dans la séance où la photo est envoyée**. Sur le PC de
Mongazi, `secrets/` survit et le document se refait quand il veut.

## Une constante mesurée sur un échantillon est un réglage, pas une loi

**2026-09-03, détourage de la signature.** La 2e photo sortait à 0,3 % de pixels opaques :
une signature fantôme. J'ai soupçonné le repérage. Faux : regardée, la planche des masques
montrait un détourage impeccable.

C'était la **rampe d'alpha**, fixe à 60 niveaux au-dessus du seuil, calibrée sur une 1re
photo dont l'encre montait à B-R = 90. La 2e, prise dans une pièce plus sombre, plafonne à
42 : la même formule rendait l'encre à 0,20 d'opacité.

⚠️ Le **seuil de détection** (B-R > 30) a très bien tenu d'une photo à l'autre. C'est la
**normalisation** qui ne pouvait pas tenir, parce qu'elle encodait la luminosité d'une pièce.
Un seuil qui sépare deux matières se transporte ; une échelle qui suppose une intensité, non.
Elle se recalcule sur l'échantillon traité, ici au 85e centile de l'encre trouvée.

⚠️ Et le corollaire de diagnostic : **quand la sortie est mauvaise, séparer « ai-je trouvé la
bonne chose » de « l'ai-je bien rendue »**. Les deux se corrigent à des endroits opposés du
code, et regarder le masque tranche en une image.

## Une valeur par défaut qui se trompe une fois sur deux ne doit pas exister

La rotation du détourage valait « quart de tour horaire », constatée sur la 1re photo. La 2e,
prise au même endroit sur le même carrelage, sortait **déjà droite** d'`exif_transpose` : le
même quart de tour la remettait sur le flanc.

⚠️ Un défaut n'est légitime que s'il est **bon la plupart du temps**. À 50 %, il ne fait
qu'imposer une erreur silencieuse à qui ne vérifie pas. Mieux vaut **pas de valeur**, un
paramètre explicite, et un avertissement quand la mesure est suspecte (ici : boîte plus haute
que large = signature couchée).

## Trois signatures ne font pas trois parties

Le contrat gagne un cosignataire : le responsable du réseau partenaires, qui signe **pour
NEBULA**. Deux pièges, tous deux de sens et non de code.

⚠️ **Trois cadres alignés se lisent comme trois parties.** Les cadres d'une même partie se
groupent sous un intitulé commun, et le cadre isolé garde la largeur des autres au lieu de
s'étaler.

⚠️ **Un troisième nom au bas d'un contrat se lit comme un troisième engagé.** Il faut écrire
en toutes lettres que la cosignature engage la société et non la personne, sinon on crée une
obligation solidaire sans l'avoir voulu. Une mise en page qui change qui doit quoi n'est plus
une mise en page.

## Commiter après chaque étape quand la machine peut disparaître

Le conteneur s'est réinitialisé **deux fois dans un seul échange**, dont une au milieu d'un
détourage : les corrections d'un script, qui attendaient un commit groupé de fin de tâche,
ont été perdues et refaites.

⚠️ Un commit groupé suppose que la machine survit jusqu'au groupe. Quand ce n'est pas acquis,
**l'unité de sauvegarde est l'étape**, pas la tâche.
⚠️ Et `git merge --ff-only` **échoue en silence** sur une branche divergente : on croit
travailler sur `main` à jour en étant quatre commits en arrière. Vérifier
`git log origin/main`, pas seulement le code de retour.

## Regarder sert à repérer, mesurer sert à conclure

**2026-09-03, signature du contrat.** Sur l'aperçu de la page, la signature paraissait grise
et faible. J'allais renforcer son alpha. Mesurée sur les pixels réellement rendus à 300 dpi :
trait le plus foncé à **19,25:1** sur la case, trait courant à **12:1**. De l'encre franche.

Le « pâle » venait de l'aperçu **réduit** : un trait d'un pixel moyenné avec du blanc devient
gris. J'aurais **dénaturé une signature** pour corriger un défaut de ma visionneuse.

⚠️ Le même jour, la faute inverse : une sortie qui avait l'air fausse (0,3 % d'opaques) et
dont j'ai d'abord soupçonné le mauvais étage. Les deux se règlent pareil : **l'œil désigne
l'endroit où chercher, la mesure dit ce qui s'y passe**. Conclure depuis l'un ou l'autre seul
donne une erreur dans un sens ou dans l'autre.

⛔ Et le cas particulier qui rend ça grave ici : **on ne retouche ni la couleur ni l'opacité
d'une signature**. La rendre « plus belle », c'est la falsifier. Recadrer, oui, ça ne change
pas le tracé.

## 2026-09-03 · Deux erreurs symétriques s'annulent et se cachent

Le brouillon du générateur de PISTE était rangé sous la clé littérale
`"undefined"` : l'écriture et la lecture passaient toutes deux la VALEUR là où
la fonction attend le nom court. **Fausses de la même façon, elles marchaient
ensemble**, et rien ne se voyait. C'est la troisième ligne — celle qui efface,
et qui était correcte — qui a trahi les deux autres : elle visait la vraie clé,
jamais écrite, donc le brouillon ne partait jamais et ressuscitait à la visite
suivante avec une configuration périmée.

⚠️ **Chercher les erreurs symétriques quand un mécanisme « marche » sans qu'on
sache pourquoi.** Et se méfier du membre correct d'un trio : c'est lui qui
révèle les deux autres.

## 2026-09-03 · Un moyen de paiement n'est pas un bouton

Ajouter le paiement en ligne à PISTE a montré que **tout l'entonnoir portait une
hypothèse** : le client paiera à la main, et il faudra reconnaître son versement
parmi ceux du jour. Le numéro Mobile Money était obligatoire pour tout le monde,
les consignes parlaient de capture d'écran, et **la page où le fournisseur
ramène le client n'existait pas** — le routeur retombait sur l'accueil.

⚠️ **Quand on ajoute un moyen de paiement, la question n'est pas « où mettre le
bouton » mais « qu'est-ce qui, dans ce parcours, n'existait que pour l'ancien
moyen ». Et surtout : que voit le client APRÈS le bouton.**

## 2026-09-03 · Quand un outil échoue et qu'un autre réussit sur la même donnée

Six routes d'API répondaient « Clé API invalide » sur une clé parfaitement
valable. La même clé envoyée par `curl` répondait 200. Le coupable était un
`
` : le fichier `.env` avait été réécrit par un outil Windows, donc en CRLF,
et la regex du lecteur JS n'accrochait plus rien.

⚠️ **Le message d'erreur accusait la donnée, le défaut était dans l'outil.**
Avant de soupçonner un fournisseur, refaire le même appel avec un autre outil.

## 2026-09-04 · Un recouvrement se calcule, il ne s'échantillonne pas

Angy Art. Contrôle « le bouton flottant ne vole aucun clic » : premier jet, on
faisait défiler la page par paliers de 400 px et on comparait les boîtes à
chaque arrêt. Il a trouvé trois cibles, on les a réservées, **il est passé au
vert — et il en restait une** : « ÉQUIPER UN LIEU », 54 px de recouvrement à
390 px. Sa fenêtre de croisement fait **102 px** : un pas de 400 la manque
quatre fois sur cinq.

Le bouton est **fixe**, la cible **défile** : on résout donc l'intervalle de
défilement où les deux se croisent, et on le compare à ce que la page permet.
Exact, instantané, sans faire bouger la page. ⚠️ En écartant ce qui ne défile
pas — un ancêtre en `position:fixed` ne passera jamais sous le bouton.

⚠️ **Un contrôle qui dépend de l'endroit où l'on regarde n'est pas un
contrôle**, et celui-là mentait dans le sens le plus cher : il rassurait.

⚠️ La règle inverse vaut quand la grandeur est **animée** et non géométrique :
là on échantillonne plusieurs fois au lieu de comparer deux instantanés (leçon
du 20/08 sur les pastilles mesurées en pleine transition). **Calculer ce qui se
calcule, échantillonner ce qui bouge tout seul.**

## 2026-09-04 · Une contrainte de téléphone ne se généralise pas à l'ordinateur

Angélique demandait à voir d'un coup d'œil ce que le site contient — depuis son
**téléphone**, où le burger anonyme ne le lui dit pas. La réponse du matin a
appliqué sa demande **à toutes les largeurs** : sur ordinateur, où la place ne
manque pas, on a retiré une navigation qu'on VOIT pour une navigation qu'on
OUVRE. Un geste de plus pour tout le monde, pour résoudre un problème qui
n'existait que sur petit écran. Mongazi, en voyant le résultat : « il y avait
directement tout qui était visible, remets ça ».

⚠️ **La place disponible fait partie du problème.** Avant de généraliser une
demande, demander sur quel écran elle a été formulée.

## 2026-09-04 · Une liste de champs est une règle métier

Hillary a donné « les informations dont j'ai besoin » : lieu de résidence, nom,
prénom, numéro de téléphone, lieu de livraison ou retrait. Cinq lignes qui
décrivent son travail — appeler, livrer, situer une cliente.

**Trois n'étaient pas tenues** : le lieu de résidence n'existait pas (seule la
ville de LIVRAISON était demandée, et seulement en expédition), le nom était
facultatif, le numéro était remplaçable par un email. ⛔ Une commande pouvait
arriver à l'atelier **sans aucun moyen d'appeler la cliente**, alors que sa
phrase disait précisément « on lui enverra un message ou on l'appellera ».

⚠️ **Ajouter les champs manquants ne suffit pas : il faut relire ce qui est
EXIGÉ, champ par champ.** Un champ présent mais facultatif est un champ absent
une fois sur deux, et le QC reste vert.

⚠️ **Rendre un champ obligatoire n'exclut personne quand on vérifie POURQUOI
l'alternative existait.** Le repli « email au lieu du téléphone » protégeait qui
n'a pas WhatsApp — or cette personne a un téléphone, et c'est justement celui
qu'on appelle. L'alternative devient un **plus**, jamais un **à la place**.

⚠️ Et chaque champ rendu obligatoire doit dire **quelle promesse il sert**, à
l'endroit où on le réclame : « Vous serez prévenue deux fois… c'est ce numéro
que l'atelier utilisera ». C'est ce qui transforme une contrainte en raison.

## 2026-09-04 · Un contrôle qui devient faux se retourne, il ne se supprime pas

Le contrôle d'Hillary disait « email seul (sans WhatsApp) suffit pour valider ».
En rendant le téléphone obligatoire, il devenait rouge. La tentation est de le
retirer : il gênait.

Il protégeait pourtant une vraie décision — **ne pas exclure qui n'a pas
WhatsApp** — et cette décision tient toujours, elle passe simplement par le
téléphone. Le contrôle a donc été **retourné** : on vérifie qu'un email seul NE
suffit PLUS, et que le repli sans WhatsApp mène toujours quelque part de réel.

⚠️ **Avant de supprimer un contrôle devenu rouge, retrouver ce qu'il
protégeait.** Souvent la protection reste valable et c'est seulement le chemin
qui a changé.

## 2026-09-04 · Une sonde peut mesurer une page qui se souvient

Le contrôle « email seul ne suffit plus » échouait sur un site parfaitement
sain. Cause : entre deux commandes, `cmd` et `memoire()` reportent les
coordonnées de la précédente — une cliente qui repasse commande ne retape pas
son numéro, c'est voulu. Le contrôle ouvrait donc la deuxième commande avec le
numéro **déjà rempli par la première** et concluait « le numéro n'est pas
exigé », l'inverse de la vérité.

⚠️ **Un parcours de contrôle laisse un état derrière lui.** Vider explicitement
ce qu'on va mesurer — et en profiter pour vérifier que le souvenir fonctionne,
ce que personne ne contrôlait.

## 2026-09-04 · `innerText` d'un élément caché renvoie quand même son texte

La ligne « Encore : … » est masquée par `display:none` tant qu'elle n'a rien à
dire. Le contrôle lisait `inner_text("#err")`, y trouvait « Encore : votre
pays… », et accusait le site d'afficher un reproche prématuré. **Personne ne
voyait cette ligne.**

Plutôt que de corriger la seule sonde, texte et visibilité ont été rendus
**solidaires** : la ligne n'écrit que ce qu'elle montre. Un seul état, plus rien
à désynchroniser.

⚠️ **Mesurer ce que le client VOIT, pas ce que le DOM CONTIENT.** Et quand une
sonde révèle deux vérités possibles pour le même élément, c'est souvent le
produit qu'il faut simplifier, pas la sonde qu'il faut ruser.

## 2026-09-04 · Un outil de capture peut cacher exactement ce qu'on vient vérifier

Pour relire le tunnel de commande d'Hillary, deux tentatives ont donné des
images fausses **sans le moindre signal** :

- `full_page=True` photographie les **28 000 px du catalogue** qui dort derrière
  la modale, où la modale est un timbre-poste ;
- l'élément `.sheet` a l'air d'être la bonne réponse, mais sa barre et son pied
  sont `sticky` : ils se repeignent au bord de la **fenêtre** et **cachent tout
  ce qui suit**. Les deux messages promis et le récapitulatif étaient absents de
  l'image — c'est-à-dire précisément ce que j'étais en train de vérifier.

Remède : une **fenêtre assez haute** pour que toute la modale y tienne
(390×2600), et une capture de fenêtre ordinaire.

⚠️ **Vérifier que l'instrument montre bien ce qu'on lui demande avant de
conclure de ce qu'il montre.** Famille des sondes qui mentent : celle du 20/08
(poids mesuré sur localhost), celle du 08/08 (animation mesurée avec des
attentes empilées autour de captures).

## 2026-09-04 · Une chaîne de construction en deux temps se lance en deux temps

Le site d'Hillary se monte ainsi : `_v4/_assembler.py` recompose
`_vitrine_src.html` à partir des morceaux de `_v4/`, puis `_build.py` en tire
`vitrine.html`. **`_predeploy.py` ne faisait que le second.**

Qui modifiait un morceau de `_v4/` puis lançait le script de déploiement
publiait un livrable bâti sur une source **périmée** : QC vert, déploiement
réussi, et le changement absent du site — **sans un mot**. Le défaut était noté
dans CLAUDE.md depuis le 2026-08-16 et n'avait jamais été refermé.

⚠️ **Un script de déploiement doit partir de la SOURCE la plus amont, pas du
milieu de la chaîne.** Et un défaut noté dans la documentation n'est pas un
défaut corrigé : tant qu'il vit dans une phrase, il attend son tour.

## 2026-09-04 · Le `?v=` non bumpé se voit chez le client, jamais chez soi

Angy Art : la feuille et le script avaient changé de 307 et 107 lignes, et
gardaient `?v=20260904a` — la marque **déjà servie le matin avec l'ancien
contenu**. Nos assets portent `immutable` pour un an : tous ceux qui avaient
ouvert le site dans la matinée, **Mongazi le premier**, seraient restés sur
l'ancienne version.

C'est le défaut du 2026-08-08 à l'identique (« Mongazi voyait encore l'ancienne
image alors que le serveur envoyait la vraie »).

⚠️ **Le cache du navigateur ne se voit ni depuis le serveur, ni dans un QC, ni
dans une vérification MD5 de la page servie.** Bumper la marque fait partie du
changement, pas du déploiement.

---

## 2026-09-10 · Un commentaire de code n'est pas une mesure, même chez nous

- **Contexte** : Angy Art, poser une musique qui démarre au premier contact.
  Deux sites de la maison le font déjà — Djambar et Au Braisé d'Or — et leur
  code porte ce commentaire : « démarre TOUT DE SUITE en sourdine (autorisé
  partout) => la piste tourne, bufferisée, prête à être révélée sans délai ».
- **Ce qui s'est passé** : repris tel quel, puis mesuré. Chromium le refuse :
  `NotAllowedError: play() failed because the user didn't interact with the
  document first`. **La lecture muette n'est pas « autorisée partout ».** Ces
  deux sites croient bufferiser et ne bufferisent rien : chez eux, le premier
  contact déclenche le téléchargement (3,75 Mo chez Djambar) avant le son.
- **Leçon** : un précédent maison se vérifie comme n'importe quelle source. Un
  commentaire décrit ce que son auteur croyait, pas ce que fait le navigateur.
  Ce qui marche pour précharger sans jouer ne dépend d'aucune politique de
  lecture automatique : `preload = 'auto'` puis `load()`.
- **⏳ Dette ouverte** : le même défaut dort chez les clients 05 et 09.

---

## 2026-09-10 · On mesure ce qu'on entend, pas ce qui code

- **Contexte** : savoir si un morceau de deux minutes peut tourner en boucle.
- **Le réflexe qui a trompé** : comparer la **taille des trames MP3** au début et
  à la fin. Verdict : « débit stable à 125-135 kb/s aux deux extrémités, aucun
  fondu, le morceau est fait pour boucler ». Faux. Mesuré au **niveau sonore**,
  le morceau s'éteint sur ses quatre dernières secondes : −10 dB à 116 s, −26,6
  à 118 s, −41,7 à 119,5. En boucle, le site se serait tu quatre secondes puis
  rallumé d'un coup, toutes les deux minutes.
- **Pourquoi** : le débit d'un encodeur suit la **complexité** du signal, pas son
  amplitude. Un fondu de sortie reste complexe jusqu'au bout.
- **Leçon** : pour une question d'oreille, prendre une mesure d'oreille (RMS,
  LUFS). Le poids et le débit répondent à d'autres questions.
- **Et le remède est dans le fichier, pas dans le navigateur** : rogner le fondu,
  puis refermer le morceau sur lui-même par un fondu croisé. La page n'a alors
  besoin que d'un `<audio loop>`. ⚠️ `amix` **divise** par le nombre d'entrées
  (`normalize=0`), et les fondus croisés se font en **`qsin`** — deux rampes
  linéaires laissent un trou de 3 dB, c'est la puissance qui s'additionne.

---

## 2026-09-10 · Le Resource Timing n'expose pas les requêtes média

- **Contexte** : un contrôle devait vérifier que la musique n'est téléchargée
  qu'après le premier écran. Écrit avec
  `performance.getEntriesByType('resource')`, il ne trouvait **aucune** entrée
  pour le `.mp3` et annonçait « rien n'est préchargé ».
- **La vérité** : `readyState` valait **4** et 59 secondes étaient en tampon. Le
  fichier était là. C'est la sonde qui ne voyait rien.
- **Leçon** : troisième fois cette année qu'une sonde accuse le produit. Avant
  de corriger un défaut signalé par un instrument, **prouver l'instrument sur un
  cas connu**. Ici, les jalons se datent côté Python, avec l'espion de requêtes.
- **Corollaire trouvé au passage** : depuis qu'on précharge, fermer un onglet
  pendant le téléchargement produit un `net::ERR_ABORTED` que le contrôle des
  ressources comptait comme une panne. **Une requête annulée n'est pas une
  ressource manquante** : garder le motif de l'échec, pas seulement l'URL.

---

## 2026-09-10 · Un contrôle écrit le matin peut devenir faux l'après-midi

- **Contexte** : le même jour, deux contrôles du QC d'Angy Art sont devenus faux
  — « le son est éteint par défaut » (Mongazi veut qu'il parte au contact) et
  « le lecteur ne précharge rien », que **j'avais écrit quelques heures plus
  tôt**, avant que le préchargement devienne justement le produit.
- **Leçon** : un contrôle qui devient faux ne se supprime pas, il se **retourne**
  vers l'exigence réelle qu'il servait. « Éteint par défaut » devient « le bouton
  dit l'état réel du lecteur ». « Ne précharge rien » devient « le son ne part
  qu'après le premier écran » — ce qui était l'exigence depuis le début : la
  valeur de l'attribut `preload` n'a jamais été le sujet.
- **Et un contrôle lit ce qui se passe, pas ce qui est écrit** : le contrôle du
  `?v=` lisait le **code source** (`... + VER`) — il aurait dit oui à une
  constante vide. Il lit maintenant l'URL réellement demandée.

---

## 2026-09-10 · Le tamisé se fait au volume de lecture, jamais dans le fichier

- **Contexte** : Angy Art, une musique demandée « bien tamisée ». Livrée avec un
  fichier normalisé à −17 LUFS **et** un volume de lecture à 0,34. Mongazi :
  « j'entends un bruit tout bas ».
- **La faute** : deux atténuations l'une sur l'autre, soit **−26,8 LUFS
  entendus**, quand le site de l'agence — la référence qu'il avait lui-même
  donnée — sort à **−18,0**. Son fichier à lui n'est pas normalisé : il est
  brut à −8,9, et **seul le volume le tamise**.
- **Leçon** : le volume de lecture est une ligne de code, il s'entend tout de
  suite et se corrige en une seconde. Un fichier encodé trop bas se ré-encode,
  et surtout **il n'a pas l'air fautif** : il est « normalisé », donc propre,
  donc on ne le soupçonne pas. Normaliser reste utile pour la prévisibilité,
  mais à un niveau franc (−11 LUFS), pas à un niveau d'atténuation.
- **Corollaire, et il vaut pour tout réglage de confort** : le contrôle du
  volume acceptait `0,05 < v ≤ 0,55`. Il bornait « trop fort » et laissait
  « inaudible » grand ouvert — **il validait le défaut**. Un contrôle qui borne
  un confort doit border **les deux côtés** ; celui qu'on ne surveille pas est
  précisément celui qui passe.
- **Et la mesure a fait le travail** : comparer chiffre contre chiffre au site
  que le client cite en référence transforme « ça doit sortir mieux » en un
  écart de 8,8 dB et une cible. Sans ça, on monte le volume au jugé.

---

## 2026-09-10 · Quand un client ne peut pas essayer, lui donner un moyen d'essayer

- **Contexte** : la musique d'Angy Art était finie, mesurée, 241 contrôles verts.
  Mongazi testait **angyart.online**, qui n'était pas déployé. Il entendait donc
  l'ANCIENNE ambiance synthétisée (un bourdon de trois oscillateurs graves qui ne
  partait qu'au clic sur le bouton) **en croyant écouter son morceau**.
- **Ce que j'ai mal fait** : répété trois fois « ce n'est pas déployé, voici les
  commandes ». C'était exact et parfaitement inutile — il était sur son téléphone,
  il ne pouvait pas lancer wrangler, et chaque essai le confirmait dans l'idée
  que le travail était raté. J'ai même corrigé un niveau sonore en croyant qu'il
  écoutait le fichier que je lui avais envoyé, alors qu'il décrivait le site.
- **Ce qui a débloqué en un coup** : un **banc d'essai publié en artefact** — le
  morceau embarqué en base64, le mécanisme exact du site, ouvert sur son
  téléphone en un lien. Réponse : « c'est parfait ».
- **Leçon** : quand le livrable ne peut pas être vu là où le client le cherche,
  la bonne réponse n'est pas d'expliquer pourquoi, c'est de **fabriquer le
  chemin le plus court vers l'essai**. Un rapport de mesures ne remplace jamais
  l'objet : il n'avait pas besoin de savoir que le son sortait à −16,7 LUFS, il
  avait besoin de l'entendre.
- **Signal à reconnaître** : un client qui décrit un symptôme *précis et
  cohérent* qui ne correspond à rien de ce qu'on a écrit (« un bruit hyper bas
  et étrange, qui ne part qu'au clic ») **ne se trompe pas** — il regarde autre
  chose que nous. Ici, sa description était le portrait exact du code d'avant :
  trois oscillateurs à 55/82/110 Hz sous un filtre à 420 Hz, démarrés par un
  `click`. C'est ça qui a identifié le vrai problème, pas mes explications.

---

## 2026-09-10 · Tester la connectivité AVANT de demander un secret

- **Contexte** : le déploiement d'Angy Art ne pouvait pas se faire depuis une
  session en conteneur. J'ai constaté l'absence de `secrets/`, installé wrangler,
  préparé `_dist`, et annoncé « dès que tu m'envoies le jeton, ça prend moins
  d'une minute ». Mongazi a créé un jeton, l'a configuré, me l'a transmis.
- **Ce qui s'est passé** : `api.cloudflare.com` est **bloqué par le proxy**
  (code 000, `CONNECT tunnel failed, response 403`). Le réseau sortant est sur
  liste blanche. **Aucun jeton, si valide soit-il, n'y change quoi que ce soit.**
  Le secret a été créé, transmis et révoqué pour rien.
- **L'indice était là** : une heure plus tôt, mon `curl` sur `angyart.online`
  renvoyait déjà 403 du proxy, et je l'avais attribué au site. Le même symptôme,
  sur un autre hôte, disait déjà que la sortie réseau était filtrée.
- **Leçon** : avant de demander à quelqu'un de fabriquer et de transmettre un
  secret, **prouver que le chemin fonctionne sans lui** — un appel non
  authentifié sur l'hôte visé suffit (il doit répondre 401, pas 000). Un secret
  demandé à tort ne coûte pas qu'un aller-retour : il circule dans un
  historique, il faut le révoquer, et il use la confiance.
- **Le vrai constat, plus large** : « je n'ai pas les identifiants » et « je n'ai
  pas la route » sont deux empêchements différents. J'ai diagnostiqué le premier
  et supposé que c'était le seul.

## 2026-09-10 · « le document n'est pas à jour » désigne rarement le document qu'on croit

- **Contexte** : Mongazi signale que son contrat porte encore l'ancienne grille (25 / 35 %)
  au lieu de 30 / 40 %. Le réflexe est d'ouvrir le contrat.
- **Ce qui s'est passé** : le contrat était **juste**, en version 1.4, dans le Markdown
  **et** dans le PDF (vérifié en extrayant le texte des octets, pas en lisant la date du
  fichier). Les 22 PDF de vente, le moteur du portail, le site et le cerveau de NOVA étaient
  justes aussi. Les documents fautifs étaient **quatre autres**, rangés à la racine de
  `_documents/nebula-agency/`, hors du dossier `vente/` que la vague du 2026-08-02 avait
  relu avec soin.
- **Leçon** : quand un chiffre change, la question n'est pas « quels documents **de vente**
  je dois corriger », c'est **« quels documents, où qu'ils soient »**. Un inventaire par
  dossier laisse toujours dehors ce qui est rangé ailleurs, et ce sont ces documents-là qui
  finissent entre les mains d'un candidat.
- **Corollaire** : ne pas croire la personne sur le fichier, la croire sur le **symptôme**.
  Elle a bien vu 25 % quelque part. Chercher **où**, au lieu de vérifier ce qu'elle nomme.

## 2026-09-10 · un document en images n'a pas de chiffre à changer, il a un chiffre peint

- **Contexte** : le deck du programme partenaires (14 diapositives) annonce 25 % / 10 % / 5 %
  et un abonnement à 15 000 F.
- **Ce qui s'est passé** : impossible de le corriger. Les diapositives du `.pptx` sont des
  **PNG plein écran** : 14 images, aucune police dans le fichier, **13 caractères de texte**
  extraits sur tout le document. Son export PDF pareil : 15 pages, 14 images, 0 police.
- **Pourquoi c'est grave au-delà de ce deck** : **aucune recherche de texte ne peut le
  trouver**. Il survit à toutes les vagues de correction, silencieusement, et rien ne peut
  le signaler. Il a menti pendant cinq semaines sans qu'un seul `grep` puisse le savoir.
- **Leçon** : **ce qui n'a pas de source ne se maintient pas.** Un document destiné à durer
  se fabrique depuis un fichier texte versionné (le `_build_pdf.py` de `vente/` le fait :
  Markdown → HTML → Chrome). Un livrable dont on ne garde que l'export est un livrable qu'on
  ne pourra que jeter. Et quand on hérite d'un tel document, on ne le rafistole pas : on le
  **range**, et on nomme son remplaçant.

## 2026-09-10 · un outil à moitié mort a l'air vivant

- **Contexte** : le simulateur de commissions cherchait des paliers `t-25` et `t-35`
  supprimés avec l'ancienne grille. `el("t-25")` rend `null`, `null.classList` lève une
  TypeError **au milieu** de la fonction de rendu.
- **Ce qui trompe** : tout ce qui est écrit **avant** la ligne fautive continuait de
  s'afficher (le gain, le nombre de ventes, le chiffre d'affaires, le badge). Tout ce qui
  venait **après** ne s'exécutait plus jamais : le palier ne s'allumait plus et le message
  « il te manque 2 ventes pour passer à 40 % » avait disparu, c'est-à-dire **les deux seules
  raisons d'être de l'outil**. Un partenaire qui l'ouvre voit des chiffres bouger et conclut
  qu'il marche.
- **Leçon** : une exception au milieu d'un rendu ne casse pas la page, elle la **tronque**.
  Chercher le défaut à ce qui **manque**, pas à ce qui est cassé. Et quand une grille change,
  balayer le code qui **nomme** ses anciennes valeurs en dur, pas seulement les textes.
- **Méthode qui a servi** : rejouer le script dans node avec un faux DOM bâti sur les
  identifiants **réellement présents** dans la page, puis relancer **l'ancienne version dans
  le même harnais** pour prouver qu'elle casse. Un défaut prouvé vaut mieux qu'un défaut
  supposé, et le harnais reste pour la prochaine fois.

## 2026-09-10 · retirer une offre d'un document de vente n'est pas retirer une ligne

- **Contexte** : le kit partenaire vendait la Fiche Google Maps et l'Avatar IA, deux offres
  absentes du tableau 4.1 du contrat, qui dit « et elles seules » (art. 4.4).
- **Ce qui s'est passé** : la Fiche Google Maps n'était pas une ligne d'un tableau, c'était
  **un fil dans six endroits du document** : un argument de combo, deux scripts de dialogue
  complets, une objection avec sa réponse, un choix entre deux oui, et la fiche de rappel des
  prix. Supprimer la ligne du tableau aurait laissé cinq endroits qui vendent une offre qui
  n'existe pas.
- **Même famille** que le plat retiré chez Au Braisé d'Or (2026-08-19), qui était aussi au
  héros et rendait fausses deux notes de catégorie. **Les données se régénèrent, les phrases
  ne sont vérifiées par rien.**
- **Leçon** : avant de retirer une offre, **chercher son nom dans tout le document**, pas
  seulement là où elle est chiffrée. Et lui trouver un remplaçant qui sert le même besoin
  (ici le QR avis Google, qui est au contrat), sinon le script perd son argument.

## 2026-09-11 · un taux corrigé n'est pas une grille corrigée : le reste vit en francs

- **Contexte** : la grille est passée à 30 % / 40 % le 2026-08-02, et tous les
  **pourcentages** ont été répercutés avec soin sur les 13 documents de vente.
- **Ce qui restait** : trois montants à **25 %, écrits en FRANCS** — « 1 catalogue =
  12 500 F », « 1 vitrine = 37 500 F », « QR Google Review → 7 500 F ». **Aucune recherche
  de « 25 % » ne pouvait les trouver.** Cinq semaines, plusieurs relectures, et le pire des
  trois vivait **sous un titre « palier 30 % »**.
- **Plus large** : la grille survit aussi dans les **exemples** (« un mois à 6 ventes →
  150 000 F » alors que 6 ventes dépassent le seuil de 3, donc 200 000 F), dans les
  **totaux** (un tableau qui ne tombait même pas juste sur ses propres lignes), et dans la
  **mécanique racontée** (« à 4 ventes, la 5e fait changer de palier » : le seuil est 3).
- **Leçon** : la seule vérification qui tient est **arithmétique**, pas textuelle.
  Recalculer chaque montant à partir du prix et du taux, par un script, et **le brancher sur
  la fabrication** pour qu'un chiffre faux empêche de publier. Un document de vente faux
  part chez un partenaire et n'en revient pas.

## 2026-09-11 · un contrôle qui filtre sur le vocabulaire ne lit plus, il suppose

- **Contexte** : le script écrit pour attraper les montants à l'ancienne grille ne signalait
  un montant que si le mot « commission », « palier » ou « vous gagnez » se trouvait à moins
  de 240 caractères. Sans ce filtre il criait au loup dix fois (les 5 000 F de réactivation,
  les 25 000 F du diagnostic).
- **Ce qui s'est passé** : il est sorti **VERT sur la ligne même pour laquelle il avait été
  écrit** — « montants recalculés à la main… (1 catalogue = 12 500 F) », où aucun de ces
  mots n'apparaît. Une commission n'est pas toujours annoncée par le mot commission.
- **Leçon** : un filtre de vocabulaire est une **supposition sur la façon d'écrire**. On ne
  filtre pas le bruit en devinant : on **nomme les exceptions une par une, avec leur
  raison** (`PAS_UNE_COMMISSION`, où chaque montant dit pourquoi il n'en est pas une). Le
  bruit devient alors une liste qu'on relit, pas une règle qui aveugle.
- **Et toujours le témoin** : réintroduire les trois défauts d'origine, vérifier que le
  contrôle vire au rouge, les retirer, vérifier qu'il revient au vert. Sans ça, « vert » ne
  veut rien dire. C'est exactement ce témoin qui a démasqué le filtre.

## 2026-09-11 · une vérification écrite dans un document n'est pas une vérification faite

- `07-MISE-EN-LIGNE.md` affirmait noir sur blanc : « montants recalculés à la main sur 7 cas
  de figure, **tous conformes au socle commercial** », et donnait trois montants **à 25 %**.
- La phrase a survécu au changement de grille précisément **parce qu'elle dit que c'est déjà
  vérifié** : personne ne relit une affirmation de conformité.
- **Leçon** : une phrase qui se porte garante d'un chiffre est le premier endroit à relire
  quand le chiffre change, pas le dernier. Et ce qui doit garantir un chiffre est un
  **script qu'on relance**, jamais une phrase qu'on écrit.

## 2026-09-11 · « le document ne contient pas X » est une affirmation sur la SONDE

- **Contexte** : vérifier qu'une clause neuve était bien dans le PDF servi. Le contrôle
  « pas même à un filleul » est sorti à **zéro** sur un contrat qui parle huit fois de
  filleuls.
- **Ce qui se passait** : les PDF portent des **ligatures typographiques**. « filleul » y
  est écrit **ﬁlleul**, un seul glyphe pour « fi » ; « offre » devient **oﬀre**. 44 ﬁ et
  24 ﬀ dans un seul contrat. Toute recherche contenant « fi », « ff » ou « ffi » renvoyait
  zéro, sur des documents qui les contenaient.
- **Le coût réel** : toutes les vérifications de PDF de la veille étaient partiellement
  aveugles. Une fois la sonde réparée (`unicodedata.normalize("NFKC", …)`), la relecture a
  sorti **deux défauts que je croyais traités** — « 48 plats » vivait encore dans le Guide
  Catalogue et dans le socle, alors que je n'avais corrigé que les trois avis.
- **Leçon** : une absence n'est une preuve que si la sonde sait prouver une présence.
  **Avant de conclure « X n'y est pas », chercher un mot dont on SAIT qu'il y est.** Dix
  secondes, et ça démasque l'instrument au lieu d'accuser le produit.
- **Même famille** : les 5 sondes qui ont menti sur Angy Art (26/08), le Resource Timing
  qui n'expose pas les médias (10/09), le contraste lu sur `background-color` au-dessus
  d'une photo. **La sonde se vérifie avant le produit**, et c'est la leçon la plus souvent
  réapprise de ce dépôt.

## 2026-09-11 · une phrase de cinq mots dans un contrat cache quatre décisions

- **Contexte** : « ajoute que je m'engage à apporter des prospects au partenaire ».
- **Ce qu'il fallait trancher avant d'écrire une ligne** : (1) moyens ou résultat, car sans
  réserve NEBULA est **en faute** le mois où elle n'apporte rien ; (2) la commission
  change-t-elle, le silence se lisant dans les deux sens ; (3) à qui appartient un numéro
  transmis, faute de quoi trois partenaires s'appellent dessus en course ; (4) ce sont des
  **données personnelles**, et l'article qui les encadrait ne couvrait que celles
  « recueillies par le Partenaire auprès des prospects », **pas une liste reçue de NEBULA**.
- **Leçon** : dans un contrat, une faveur mal bornée devient une dette. Écrire l'avantage
  **et sa limite dans la même clause** protège les deux parties, et se dit sans honte au
  partenaire : « c'est un coup de main, pas votre gagne-pain » vaut mieux qu'une promesse
  large qu'on ne tiendra pas tous les mois.
- **Et regarder les produits voisins** : PISTE vend une **exclusivité de 90 jours**.
  Transmettre gratuitement une fiche déjà vendue sous exclusivité, c'est **reprendre d'une
  main ce que l'autre a vendu**. La règle va au socle, côté interne, pas dans le contrat du
  partenaire qui n'a pas à connaître l'existence de ce stock.

## 2026-09-06 · On ne peut pas mesurer l'absence d'une chose que personne n'a demandée

- **Contexte** : MINUIT, 82 contrôles verts, quatre passages d'affilée.
- **Ce qui s'est passé** : le produit s'appelle MINUIT parce qu'il remet une
  lettre **à l'heure dite**. Le constructeur demandait la date et l'heure, les
  gardait dans son état, et l'écran final annonçait « elle la recevra le
  14 février à 00:00 ». Ces deux valeurs n'entraient dans aucune lettre livrée,
  et aucune machine ne les lisait ailleurs. La fonction qui donne son nom au
  produit n'était écrite à aucun endroit, et **les 82 contrôles étaient verts**.
- **Leçon** : un contrôle ne peut pas voir un manque dont personne n'a écrit
  qu'il devait exister. C'est la même famille que la photo livrée et jamais
  affichée chez Au Braisé d'Or (27/08) : le QC ne voit que ce qu'on lui a
  appris à regarder.
- **À appliquer** : quand un produit porte le nom d'une fonction, écrire
  d'abord le contrôle qui prouve que cette fonction existe. Et relire le code
  **en face du document qui l'a commandé** : c'est ce qui a trouvé les trois
  défauts du jour, pas la relecture du code seul.

---

## 2026-09-06 · Une décision d'infrastructure périmée survit dans les plans

- **Contexte** : le dossier (27/08) et le manuel (28/08) de MINUIT confient tous
  les deux « la livraison à l'heure choisie » à n8n.
- **Ce qui s'est passé** : n8n était auto-hébergé sur le VPS Hostinger
  `72.61.103.56`, et la section infrastructure du cerveau dit depuis des
  semaines que **cette machine n'appartient plus à Mongazi**. Les deux
  informations vivaient dans le même fichier, à cinq cents lignes d'écart, sans
  jamais se rencontrer. La fonction la plus vendeuse du produit reposait donc
  sur un serveur perdu, et le tableau « ce qui reste » disait tranquillement
  « à faire, avec n8n ».
- **Leçon** : un plan cite des briques d'infrastructure par leur nom, et
  personne ne repasse dans les plans quand une brique disparaît. La ligne de
  stack « n8n self-hosted (VPS …) » n'a jamais été corrigée non plus.
- **À appliquer** : quand une brique d'infrastructure change de main ou meurt,
  **chercher son nom dans tout le dépôt le jour même**, pas seulement dans la
  section infrastructure. Et quand un plan s'appuie sur une brique, vérifier
  qu'elle existe **avant** de l'inscrire dans « ce qui reste ».

---

## 2026-09-06 · Une promesse tenue par un fichier ne tombe jamais en panne

- **Contexte** : il fallait remettre une lettre à une heure choisie, sans n8n,
  sans serveur, et sans le modèle WhatsApp que Meta doit approuver.
- **Ce qui s'est passé** : au lieu de chercher une autre machine à envoyer, on a
  mis l'heure **dans la lettre** : avant l'heure, le cachet ne se brise pas. La
  promesse tient hors connexion, tient si l'acheteur envoie son lien trois jours
  trop tôt, et supprime d'un coup trois dépendances (le modèle Meta, le coût
  d'envoi, et le risque d'écrire à quelqu'un qui n'a jamais donné son numéro).
- **Leçon** : avant de chercher où héberger une promesse, se demander si
  l'objet livré peut la tenir tout seul. Un fichier autonome n'a pas de panne,
  pas de facture, et pas de compte tiers.
- **À appliquer** : et dire exactement ce qu'il tient. Le texte d'une lettre est
  dans la page : **le cachet tient l'heure, il ne chiffre rien**. On ne promet
  jamais le secret quand on ne vend qu'un emballage.

---

## 2026-09-06 · Deux échelles de prix dans un fichier sont deux vérités

- **Contexte** : le constructeur de MINUIT.
- **Ce qui s'est passé** : chaque occasion portait un prix affiché en « dès
  10 000 F », et chaque palier portait le vrai prix. Rien ne reliait les deux :
  on choisissait « Demande en mariage · dès 10 000 F », puis le palier gratuit,
  et on partait avec la lettre **sans payer un franc**. Le manuel prix par
  occasion et le constructeur prix par palier avaient tous les deux raison, dans
  leur fichier.
- **Leçon** : quand deux documents fixent le même prix par deux chemins
  différents, le code finit par porter les deux, et l'un des deux ment.
- **À appliquer** : une seule échelle par produit, et la structure l'impose (le
  champ `prix` a été **retiré** des occasions, pas seulement caché à l'écran).
  Un contrôle lit les deux tableaux dans le fichier et refuse la deuxième.

---

## 2026-09-06 · Un ternaire à deux branches identiques est une intention perdue

- **Contexte** : `aller(p.prix === 0 ? "e-paiement" : "e-paiement")`.
- **Ce qui s'est passé** : quelqu'un avait vu qu'une lettre offerte ne devait pas
  passer par la caisse, avait écrit le test, et n'avait jamais écrit la
  destination. Résultat : le palier gratuit, celui qui porte toute la boucle
  virale et qui doit être le plus fluide du site, affichait « Envoie exactement
  cette somme, au franc près » au-dessus d'un numéro Mobile Money, **pour zéro
  franc**. Aucun contrôle ne regardait cet écran-là.
- **Leçon** : un ternaire dont les deux branches sont identiques n'est pas du
  code mort, c'est une décision à moitié écrite, et elle reste invisible parce
  que tout continue de marcher.
- **À appliquer** : les chercher (`? "x" : "x"`), et traiter chacun comme une
  fonctionnalité manquante, pas comme une coquille.

---

## 2026-09-06 · Le même gris ne va pas sur les deux fonds

- **Contexte** : le seuil de MINUIT, fond nuit ; la lettre, fond papier.
- **Ce qui s'est passé** : `#6d6478` tient **4,8:1** sur le papier de la lettre et
  tombe à **3,09:1** sur la nuit du seuil, mesuré sur les pixels rendus. Le
  contrôle de contraste ne regardait que le corps de la lettre. Or une lettre
  programmée ne montre **que son seuil**, parfois pendant des heures, et c'est là
  que vit le compte à rebours.
- **Leçon** : c'est l'inverse exact de l'or d'Angy Art (il fallait une variante
  **foncée** pour le crème) ; ici il fallait une variante **claire** pour la
  nuit. Un jeton de couleur unique ne survit pas à un site à deux fonds.
- **À appliquer** : `--gris` pour le papier, `--gris-nuit` pour la nuit, et un
  contrôle qui mesure **l'écran le plus regardé**, pas seulement le plus riche.

---

## 2026-09-06 · Un compte à rebours ne se mesure pas avec deux instantanés

- **Contexte** : le contrôle « avant l'heure, le compte descend ».
- **Ce qui s'est passé** : le texte ne change qu'une fois par seconde. Deux
  lectures rapprochées tombent dans la même seconde et le contrôle échoue sur un
  produit sain, au hasard.
- **Leçon** : même famille que les pastilles animées d'Hillary (20/08) et que la
  bascule face/dos (18/08) : **on échantillonne, on ne compare pas deux
  instants**.
- **À appliquer** : quatre lectures espacées, et on exige seulement que deux
  valeurs diffèrent. Et un **témoin** à côté de chaque verrou (une heure déjà
  passée, un palier payé) : sans lui, un verrou resté fermé pour toujours
  passerait tous les contrôles avec les honneurs.

---

## 2026-09-06 · Une porte qui accepte du HTML est un hébergeur, pas une API

- **Contexte** : la caisse de MINUIT. Le constructeur bâtissait la lettre dans
  le navigateur et l'envoyait toute faite, comme le fait `vitrina/`.
- **Ce qui s'est passé** : en écrivant la fonction qui la reçoit, la question
  s'est posée : que se passe-t-il si quelqu'un poste **autre chose** ? Réponse :
  on lui sert sa page sur `minuit.nebula-agency.online`, gratuitement,
  anonymement, avec notre nom de domaine et notre certificat. C'est le
  nécessaire pour une page qui imite une banque.
- **Leçon** : accepter du HTML d'un inconnu et le servir sur son propre domaine,
  ce n'est pas une API, c'est un hébergement gratuit pour n'importe qui.
- **À appliquer** : **on stocke les DONNÉES, on rebâtit la page côté serveur**
  à partir d'un gabarit qui, lui, est à nous. Conséquence heureuse : une
  correction dans le gabarit profite à toutes les lettres déjà vendues.

---

## 2026-09-06 · Un fichier qui documente un piège le contient, presque toujours

- **Contexte** : la fonction qui neutralise U+2028 / U+2029 avant d'écrire des
  données dans un bloc `<script>`.
- **Ce qui s'est passé** : **quatre fois** maintenant. Deux fois le 2026-09-02
  (le commentaire qui expliquait `</script>` le contenait ; la fonction qui
  neutralise U+2028 les portait en clair dans ses regex), et **deux fois de plus
  le 2026-09-06** : dans le jumeau TypeScript de cette fonction, puis dans le
  contrôle écrit pour l'essayer. À chaque fois, le fichier refuse de se charger.
- **Leçon** : écrire un caractère invisible « pour l'exemple » revient à le
  poser dans son propre code. Les regex ne s'échappent pas toutes seules.
- **À appliquer** : **` ` en échappement, jamais le caractère**, et
  **charger le module une fois** juste après l'avoir écrit. C'est le chargement
  qui a parlé les deux fois, immédiatement, avant tout contrôle.

---

## 2026-09-06 · On n'attend pas une navigation en interrogeant l'URL

- **Contexte** : le contrôle « une lettre payée s'en va vers la page de
  paiement ».
- **Ce qui s'est passé** : la sonde lisait `page.url` toutes les 100 ms. Elle a
  annoncé que la page n'avait pas bougé, alors qu'elle bougeait ; en
  l'instrumentant, Playwright a répondu « Execution context was destroyed, most
  likely because of a navigation ». **Le produit était sain**, la sonde
  regardait un contexte en train d'être détruit. En isolation, la même séquence
  passait : le défaut ne se voyait que sous la charge de la suite complète.
- **Leçon** : une navigation n'est pas un état qu'on échantillonne, c'est un
  événement. Et `localStorage` **appartient à l'origine** : lu après la
  navigation, il rend le rangement d'un autre site.
- **À appliquer** : `wait_for_url()` pour attendre, et **revenir sur la bonne
  origine** avant de lire un rangement local. Cinquième sonde menteuse de la
  semaine : vérifier sa sonde avant d'accuser le produit.

---

## 2026-09-06 · Une boucle de tirage au sort doit être bornée

- **Contexte** : `jeton()`, qui fabrique l'adresse indevinable d'une lettre.
- **Ce qui s'est passé** : elle tirait des octets et rejetait ceux qui
  fausseraient la répartition, dans un `while` sans borne. Le contrôle écrit
  pour prouver le rejet lui a donné une source qui ne rend **que** des octets
  rejetés : la suite de tests s'est arrêtée de tourner, sans un mot.
- **Leçon** : dans une fonction de bord, une boucle qui peut ne pas se terminer
  ne rend pas une erreur, elle **cesse de répondre** — et un serveur qui ne
  répond plus ne dit rien à personne.
- **À appliquer** : borner, et lever une erreur nommée. Et se rappeler que
  c'est le contrôle qui l'a trouvé, en donnant à la fonction exactement
  l'entrée qu'elle ne savait pas refuser.

---

## 2026-09-06 · Trois sérialiseurs pour une règle, trois octets différents

- **Contexte** : les données d'une lettre s'écrivent dans le gabarit depuis
  Python (`_injecter.py`), depuis le navigateur (`creer.html`) et désormais
  depuis Deno (`_shared/lettre.ts`).
- **Ce qui s'est passé** : Python écrivait `"a": 1` là où `JSON.stringify`
  écrit `"a":1`. Même règle d'échappement, sortie différente : impossible de
  comparer les trois, donc impossible de prouver qu'ils protègent pareil.
- **Leçon** : deux implémentations d'une même règle ne se valident que si elles
  rendent **le même octet**. Sinon on compare des intentions.
- **À appliquer** : `separators=(",", ":")` côté Python, et un contrôle qui
  passe la **même batterie hostile** aux deux et exige l'égalité stricte.

## 2026-09-11 · Un bump dans le code n'est pas une publication

`DOCS_PARTENAIRES` avait été bumpé trois fois en septembre (manuel, contrat
1.3 puis 1.4, trois guides), et un commit disait « arrive vraiment jusqu'aux
partenaires ». La base portait encore les dix PDF du 3 août : le service
Render n'avait pas été redéployé depuis le 4. Un changement qui passe par une
fonction de démarrage n'existe qu'une fois le service redémarré, et ne se
prouve **qu'en relisant la base**, jamais le code.

## 2026-09-11 · Une sonde qui retire des lignes emporte ce qui partage la ligne

Le script du défi de Cloudflare se pose tantôt seul sur sa ligne, tantôt
collé à `</body>`. Retirer la ligne entière emportait `</body>` avec lui, et
un site identique sortait « EN RETARD », quatre fois de suite, alors que la
même sonde disait « égal » une heure plus tôt. On retire **le morceau**, pas
la ligne.

## 2026-09-11 · En PowerShell, un `;` n'arrête pas la chaîne

Une résolution de conflit a échoué sur une assertion, et le `git commit` qui
suivait dans la même commande a commité les marqueurs. Chaque étape native
d'une chaîne qui écrit dans git est suivie de
`if ($LASTEXITCODE -ne 0) { throw }`, et un `git grep` des marqueurs précède
tout `push`. Et le dernier marqueur d'un fichier sans saut de ligne final
échappe à une expression qui exige `\n`.

## 2026-09-11 · Comparer contre un commit nommé, pas contre une branche qui bouge

Deux comparaisons lancées en parallèle d'une fusion ont lu `main`… après la
fusion : « identique » partout, contrat compris. Quand une autre opération
peut déplacer la référence, on compare contre l'empreinte (`caa0748`).

## 2026-09-11 · Sous Windows, `text=True` peut rendre `stdout = None`

`subprocess.run(capture_output=True, text=True)` décode en cp1252 dans un fil
de lecture ; un octet UTF-8 inconnu tue le fil sans lever d'exception, et
`stdout` revient à `None`. Toujours `encoding="utf-8", errors="replace"` et
`PYTHONIOENCODING=utf-8` pour l'enfant.

## 2026-09-15 · Un choix obligatoire à prix égal n'est aucune des formes connues

Au Braisé d'Or, l'attiéké se commande au poisson ou à la viande, **2 000 F des
deux côtés**. Le modèle avait quatre façons d'avoir un prix (simple, deux
tailles, fourchette, barème à N crans) et une façon de choisir : les
garnitures, **facultatives et qui font MONTER le prix**. Aucune ne convient.
Tordre ça dans « deux tailles » aurait affiché « 2 000 F / 2 000 F » sur la
pastille et appelé taille ce qui n'en est pas une.

Quand une notion nouvelle ne rentre dans aucune case, **c'est une case
nouvelle**, avec son verrou : ici le bouton reste gris tant que le client n'a
pas répondu, parce qu'une commande qui n'indique pas ce qu'il y a dans
l'assiette arrive incomplète en cuisine.

## 2026-09-15 · Deux contrôles sur un même clic : le cas particulier éteint la règle

Le QC ouvrait « un plat sans image » et vérifiait sur cette même fiche
l'ardoise **et** l'accompagnement obligatoire. Le 26/08 il avait planté quand
les ardoises ont disparu. Le 15/09 l'attiéké est devenu **le seul plat sans
photo** : le clic tombait sur lui, et comme il ne demande pas
d'accompagnement, **le second contrôle s'est éteint sans un mot, tout vert**.

Un cas particulier (qui apparaît et disparaît) et une règle métier (toujours
vraie) ne partagent jamais le même clic. **Une règle, une fiche** — et on
ouvre pour la règle un sujet qui la satisfait *toujours* (ici une sauce, dont
la catégorie exige un accompagnement quoi qu'il arrive).

## 2026-09-15 · Une classe utilitaire n'est pas une prise

Le QC visait le bouton d'ajout par `button.flex-1`. **Les boutons de taille
portent `flex-1` eux aussi** : sur la seule sauce à deux tailles, il cliquait
« Quart de poulet » au lieu de « Ajouter ». Le héros montrant une sauce au
hasard, ça ne ratait **qu'une fois sur quatorze** — défaut antérieur, presque
toujours invisible.

Une classe Tailwind décrit une mise en page, elle ne désigne pas un rôle. Ce
qu'un contrôle doit viser porte une **prise explicite** (`data-ajouter`,
`data-plat`, `data-choix`) : elle survit à un changement de style, et elle dit
ce qu'elle désigne.

## 2026-09-16 · Une clé de configuration se lit dans l'interface qui l'écrit

Le pont MT5 refusait de s'ouvrir. En fouillant `common.ini`, `[Experts] Api=0`
a été lu « accès API désactivé » et passé à 1. **C'était l'inverse** : la clé
est la case « **désactiver** le trading algorithmique via l'API Python
externe », de la même famille que `Account=1` (« désactiver quand le compte
change »). La connexion en lecture marchait, donc rien ne signalait l'erreur :
**tout ordre aurait été refusé**, et ça se serait vu le jour du premier trade.

Prouvé en faisant cocher et décocher la case par l'interface et en relisant le
fichier et `terminal_info().tradeapi_disabled` à chaque fois. Un nom de clé est
un indice, **l'interface qui l'écrit est la preuve**. Et un correctif appliqué
« à tout hasard » à deux endroits se défait aux deux endroits.

## 2026-09-16 · Un antislash dans Git Bash publie un secret

`notepad secrets\mt5.env` tapé dans Git Bash : l'antislash est un caractère
d'échappement, la commande ouvre `secretsmt5.env` **à la racine du dépôt**.
Le mot de passe y a été tapé, hors de `secrets/`, **visible par git dans un
dépôt public**. Rien n'a fui parce que `git status` a été lu avant de committer.
Sous Git Bash, des barres obliques. Et `.gitignore` refuse désormais `*.env` et
`secrets*` : la règle protège aussi de la faute de frappe.

## 2026-09-16 · Un contrôle qui ne peut pas échouer n'est pas un contrôle

En écrivant la suite QC de NEBULA Trader, deux contrôles sont sortis de ma main truqués :
`verifier(... or True, "drawdown mesuré")` et un calendrier « indisponible » testé par
`... if False else (True, "indisponible")`. Tous deux étaient verts quoi qu'il arrive. Repérés
en relisant, pas par un échec. C'est au moins la troisième fois dans le dépôt (un `or True`
retiré sur Au Braisé d'Or le 2026-09-15).

Règle : **avant de déclarer une suite verte, chercher `or True`, `if False`, `except: pass` et
toute condition qui ne dépend pas de la mesure**. Et un verrou a toujours son TÉMOIN (prouver
qu'il laisse passer avant de prouver qu'il refuse).

## 2026-09-16 · Une règle horaire comparée à l'OUVERTURE d'une barre ne voit pas sa fin

Deux défauts du moteur de backtest, de la même famille. La fermeture du vendredi comparait
l'ouverture de la barre (20 h 00, dernière barre H4) au seuil de 20 h 30 : **elle ne s'est
jamais déclenchée**, et les positions traversaient le week-end que la règle devait leur éviter.
Les verrous d'horaire recevaient l'ouverture de la barre du SIGNAL au lieu de l'heure d'ENTRÉE,
quatre heures plus tard : une entrée à 00 h passait le filtre « heures creuses d'Asie ».

Une barre est un intervalle. Une règle d'heure dit si elle vise le début, la fin, ou l'instant où
l'ordre part, et le contrôle vérifie le cas limite (la dernière barre du vendredi, l'entrée de
minuit). Corrigée, la fermeture du vendredi est devenue le premier motif de sortie : elle tuait
la stratégie de tendance.

## 2026-09-16 · Le témoin a trouvé un réglage de test faux

Le contrôle « le moteur trade sur données synthétiques » est sorti rouge : 0 trade. Le moteur
n'avait rien : les barres synthétiques déclaraient 15 points de spread, le test en facturait 3,
et le verrou « marché négociable » voyait un spread cinq fois supérieur à la normale, donc
refusait tout. **Exactement son rôle.** Sans témoin, les contrôles de refus seraient restés verts
sur un moteur qui ne tradait plus. Quand un témoin rougit, lire d'abord le réglage du test.

## 2026-09-16 · Un seuil de risque se calibre au Monte Carlo, pas en chiffre rond

Le cahier des charges de Mongazi fixait « arrêt total à −10 % » avec 1 % de risque par trade, et
« pause après 5 pertes d'affilée ». Rejoués sur les 436 vrais trades hors échantillon (bootstrap,
20 000 tirages) : −10 % est touché **99 %** du temps sur 15 ans, 5 pertes d'affilée arrivent **97 %**
du temps sur 100 trades. Des seuils ronds qui se déclenchent sur du bruit arrêtent un système sain,
et apprennent à l'opérateur à les désactiver.

Un seuil d'arrêt se tire de la distribution des trades de LA stratégie (p95, p99 du drawdown), et
une pause se décide sur un écart statistique à cette distribution (CUSUM), pas sur un compte rond.
Même méthode pour un objectif : « 3 %/mois » exige 1,30 R par trade à 1 % de risque et 2,3 trades
par mois, soit six fois ce que le meilleur système connu du dépôt produit.

## 2026-09-16 · `[hidden]` perd contre `display`, et `DENY` bloque aussi ton propre cadre

La barre « Enregistrer » des réglages était visible sans aucun changement : `.barre { display:
flex }` l'emporte sur l'attribut `hidden`. Règle globale posée : `[hidden] { display: none
!important; }` (déjà vu sur Angy Art, à mettre dans tout gabarit). Et pour contrôler le rendu
téléphone dans un cadre de 390 px, `X-Frame-Options: DENY` refusait l'iframe de la MÊME origine :
`SAMEORIGIN` + `frame-ancestors 'self'` protège autant du vol de clic (qui vient d'un site tiers).

## 2026-09-16 · Un QC vert après une refonte ne prouve pas le chemin neuf

NEBULA Trader, vague 3 : l'agent a planté en direct (`'Agent' object has no attribute
'porte_boost_franchie'`) alors que le QC affichait tout vert. L'instantané publié à chaque cycle
(`_publier`) lisait un attribut renommé, et **aucun contrôle n'appelait `_publier`**. Un QC vert
dit que ce qu'il exerce n'est pas cassé ; il ne dit rien du code qu'il ne touche pas.
**Règle** : après une refonte, lister les chemins neufs ou modifiés et vérifier qu'un contrôle
passe par chacun ; le nouveau contrôle doit être **prouvé rouge sur l'ancien code**. Même
famille : la vague 4 (multi-instruments) est restée à 134 verts sans qu'un seul contrôle
n'exerce la boucle par marché.

## 2026-09-16 · Un nouvel instrument apporte son propre capital minimum

Ajouter le NAS100 à côté de l'EUR/USD semblait une ligne de configuration. Mesuré chez Deriv :
lot minimum **0,1**, stop médian H4 de **33 721 points**, soit **33,72 $** de risque au plus petit
lot, donc **3 372 $ minimum à 1 %** (EUR/USD : 440 $), et pas de compte cent. Et l'historique ne
remonte qu'à **janvier 2024** : un walk-forward en années n'a même pas une fenêtre.
**Règle** : avant d'ajouter un instrument, mesurer le **capital minimum** (stop médian × lot
minimum × valeur du point) et la **profondeur d'historique** ; ce sont eux qui disent s'il sera
tradé, pas la configuration.

## 2026-09-16 · Un fichier chargé à chaque session grossit tant qu'on l'allonge

`CLAUDE.md` a dépassé la limite de 150 000 caractères de Claude Code. Trois lignes du tableau
des clients en pesaient **73 819** : chaque vague ajoutait son récit au bout de la ligne au lieu
de la réécrire. Et l'une d'elles (Angy Art) était **en retard sur ses propres commits** : un
résumé qu'on allonge finit par contredire le dépôt, parce que personne ne relit le début.
**Règle** : dans `CLAUDE.md`, une ligne est un résumé qu'on **réécrit** ; le récit va dans le
`CONTEXT.md`. Mesurer avec `python scripts/poids_claude_md.py`, et au-delà de 140 000 alléger
sans demander : recopier intégralement, vérifier chaque morceau, puis seulement résumer.

## 2026-09-17 · Un plafond en POINTS n'appartient qu'à un instrument

NEBULA Trader est passé de l'EUR/USD seul à EUR/USD + NAS100. Le plafond de spread de 20 points,
calibré sur l'EUR/USD (spread médian 2 à 3 points), est resté commun. Mesuré : il refusait
**92,8 % des bougies du NAS100**, dont le spread est fixe à 70 points chez Deriv. Le walk-forward
de l'indice annonçait « 2 trades en 12 mois, rien de prouvé » : il mesurait le plafond, pas
l'indice. Corrigé (plafond propre à l'instrument, exprimé en prix) : **49 trades, -0,095 R**.
**Règle** : quand on ajoute un instrument, relire chaque nombre de la configuration exprimé en
points, en lots ou en pips ; un seuil « raisonnable » pour le premier est souvent absurde pour
le second, et le résultat faux a l'air d'un résultat honnête (« échantillon trop court »).

## 2026-09-17 · Un rapport de mesure vieillit quand une règle change

Les rapports de walk-forward EUR/USD affichaient **+0,040 R sur 436 trades**, chiffre cité partout.
Ils dataient d'avant la règle « R:R minimum 1:2 » du cahier des charges. Sous les règles que
l'agent applique vraiment, le même walk-forward donne **-0,045 R sur 372 trades**. Trouvé en
voulant prouver qu'une AUTRE modification était neutre : le code d'avant et le code d'après
étaient identiques entre eux, et tous deux loin du rapport affiché. Cause isolée en rejouant un
réglage à la fois (seul le R:R ramène les 436 trades). L'agent prenait ses réglages et le Monte
Carlo ses seuils dans ces rapports, et rien ne le signalait.
**Règle** : un résultat mesuré porte l'**empreinte des règles** sous lesquelles il a été mesuré,
et tout ce qui le lit la compare aux règles du moment (`empreinte_regles`, interface + agent).

## 2026-09-17 · Un outil qui n'impose qu'une variante hérite de l'autre

L'outil de walk-forward forçait `--sans-weekend` et, sans le drapeau, prenait la valeur du
`config.toml`. Le jour où le fichier est passé à « positions gardées le week-end », la variante
« fermeture du vendredi » a cessé de fermer quoi que ce soit, tout en écrivant « fermeture du
vendredi : oui » en tête du rapport. Les deux rapports étaient identiques au trade près.
**Règle** : une variante nommée est IMPOSÉE par l'outil, jamais héritée ; et deux mesures qui
devraient différer et sortent identiques sont un signal, pas une coïncidence.

## 2026-09-17 · Un « 80 % de réussite » se lit avec son nombre de trades

La vidéo MambaFx, rejouée à la règle près, sort **83 % de réussite** sur NAS100 M1. Sur **6 trades** :
l'intervalle de confiance va de 44 % à 97 %. Les « 80 % » trouvés en ligne étaient payants,
invérifiables, ou obtenus avec un objectif plus petit que le stop. Sur 50 tests honnêtes (coûts,
entrée à l'ouverture suivante, stop avant objectif, objectif ≥ 2 R), **aucun ne survit à la
correction pour tests multiples**, et plusieurs font moins bien qu'une entrée au hasard.
**Règle** : un taux de réussite ne s'annonce jamais sans le nombre de trades, l'intervalle de
confiance et l'espérance en R après coûts ; et toute recherche garde un registre de TOUS les essais.

## 2026-09-17 · Un risque presque nul fabrique un résultat infini

Le banc a affiché **+8 879 358 R** pour une variante d'Hugo FX : un stop posé plus près de l'entrée
que le spread donnait un risque proche de zéro, et le résultat divisé par ce risque explosait.
Aucun courtier n'accepte ce stop. **Règle** : toute simulation porte le plancher du courtier
(« stops level ») et refuse un risque inférieur à quelques allers-retours de coûts ; un chiffre
aberrant est un défaut de l'instrument avant d'être une découverte.

## 2026-09-17 · MT5 ne rend que ce que ses graphiques peuvent contenir

`MaxBars=100000` dans `common.ini` limite TOUT ce que l'API Python rend : 3 mois de M1, 16 mois de
M5. Une lecture par année qui dépasse la limite rend **0 barre**, sans erreur ; demander exactement
la limite rend `None`. **Règle** : mesurer la profondeur réelle de chaque unité de temps avant de
promettre « plusieurs années », et lire aussi les N dernières barres d'un bloc.

## 2026-09-17 · « Trades gagnants » n'est pas « objectif atteint »

Mongazi vise un R:R de 1:2 et plus de 50 % de réussite. Un seul test sur 124 dépassait 50 % de
trades gagnants avec une espérance positive : 300 de ses 320 trades sortaient **par le temps**, avec
+0,4 R en moyenne, et **un seul** atteignait l'objectif de 2 R. Le taux de réussite affiché était vrai
et ne disait rien de ce qui était demandé.
**Règle** : quand on annonce un taux de réussite à côté d'un R:R, afficher aussi **la part des trades
qui atteignent vraiment l'objectif** et la répartition des sorties (stop, objectif, temps).

## 2026-09-17 · Une source de données « illimitée » peut ramener de l'histoire inventée

Réglé sur « Unlimited », MT5 a renvoyé en EUR/USD M15 et H1 **156 000 bougies depuis 1971**, une par
jour à 22 h, à 0,54 : un historique reconstitué d'avant l'euro, glissé dans des fichiers intraday.
Rien ne plantait. **Règle** : après tout export, contrôler la date de début, l'écart entre bougies et
le nombre de bougies par jour, et filtrer la plage demandée à la lecture.

## 2026-09-17 · Un calendrier économique qui écrit son fuseau peut avoir perdu l'heure

Le jeu de données « Forex Factory 2007-2025 » (Hugging Face) écrit chaque heure avec son décalage
(`+03:30`), ce qui inspire confiance. Mesuré sur les annonces qu'on connaît par cœur : **40 à 50 % des
annonces fortes USD/EUR y sont à 00:00**, le NFP de 2019 à 2025 compris. Une fenêtre « 30 min avant
l'annonce » posée dessus bloque la nuit et laisse passer le NFP.
**Règle** : avant d'utiliser un historique d'annonces, vérifier que le NFP et l'IPC tombent à 08:30
New York et le FOMC à 14:00 ; préférer une source à horodatage Unix (les pages Forex Factory en portent un).

## 2026-09-17 · Retrouver les exemples d'une vidéo dans ses propres bougies

Avant tout backtest d'une méthode montrée en vidéo, lire sur l'image l'instrument, la date et les prix
d'un exemple, et les chercher dans nos bougies. La vidéo « Sniper Entry » : prix Tickmill retrouvés au
dixième de pip chez Deriv, à condition de lire son graphique en **heure de New York** (l'horloge affichait
« UTC-5 » le jour de l'enregistrement, mais les exemples dataient de l'heure d'été). Cela a prouvé le
fuseau du serveur, et fixé le seul réglage discrétionnaire (la « structure majeure ») sur ses exemples,
avant tout résultat.
**Règle** : un exemple retrouvé est un test de fidélité ; un exemple qu'on ne retrouve pas se dit, on ne
tord pas la règle pour lui.

## 2026-09-17 · Un contrôle rouge sur le code sain, et une faute qui ne rougit rien

Un contrôle « couper les données à la minute d'entrée, la même entrée doit exister » était **rouge sur
le code sain** : un trade n'est enregistré qu'à sa sortie, et la position ouverte sur la dernière bougie ne
sortait jamais. À l'inverse, une faute injectée (pivot confirmé avec la bougie suivante) ne faisait rougir
aucun contrôle parce qu'elle ne changeait aucun résultat : un sommet confirmé par la bougie suivante ne
peut pas être balayé par elle. **Règle** : un contrôle rouge se diagnostique avant d'accuser le code, et
une mutation qui ne rougit rien se démontre équivalente avant d'accuser le contrôle ; ne garder comme
preuve que des fautes qui changent un résultat.

## 2026-09-17 · Le profil d'un marché se range à l'heure de ce marché

Le spread de l'EUR/USD explose au rollover, à **17:00 New York** toute l'année, soit 21:00 UTC l'été et
22:00 UTC l'hiver. Un premier profil par minute en UTC plaçait le pic à 21:00 seulement : faux six mois
sur douze. **Règle** : un profil horaire (spread, volatilité, séances) se calcule dans le fuseau du
marché qui le cause, avec ses changements d'heure.

## 2026-09-17 · Deux variantes identiques sont un test compté deux fois

Pour les biseaux, le stop « proche » (plus haut depuis le dernier sommet) et le stop « loin » (plus haut
du biseau) tombaient toujours au même prix : dans un biseau ascendant, le dernier sommet EST le plus haut.
Deux lignes au registre pour un seul test, qui gonflent la correction statistique sans rien apprendre.
Vu sur les planches, pas dans le code. **Règle** : avant de lancer une grille, vérifier sur quelques cas
que chaque variante produit réellement un chiffre différent de sa voisine.

## 2026-09-17 · Un contrôle qui tire ses cas parmi les changements ne voit pas une disparition

Le contrôle « les pivots connus à une bougie ne changent pas si les données s'arrêtent là » tirait ses
bougies parmi celles où l'état des pivots change. Une fuite injectée (une bougie de trop lue à droite)
ne CRÉE pas de changement : elle en SUPPRIME un, quand le futur dément le pivot. Rien à tirer, contrôle
vert. **Règle** : un contrôle de causalité échantillonne toutes les positions, pas seulement celles où
quelque chose arrive ; et une fuite injectée qui ne rougit rien se démontre avant de déclarer le code sain.

## 2026-09-18 · Un simulateur d'ordres limites qui suit l'ordre de POSE lit l'avenir

`banc._simuler_ordres` parcourait les ordres dans l'ordre où ils avaient été posés et donnait le trade
au plus ancien qui finissait par être servi. Quand le prix plonge à travers plusieurs ordres d'achat,
c'est le plus bas : le simulateur savait jusqu'où le prix irait, et évitait l'ordre du haut, servi le
premier, qui perd. Le filtre a ensuite appris sur ces trades-là. Résultat : 67 % de 2 R et +0,99 R au
banc, **31 % et −0,10 R** avec le moteur de l'agent sur la même année. Les données scellées ne
protégeaient de rien : elles protègent du surapprentissage, pas d'un simulateur qui triche.
**Règle** : aucun résultat n'est un résultat tant qu'il n'a pas été rejoué par **le code qui
tradera**, minute par minute ; et ce moteur se contrôle contre le simulateur dans le cas où ils doivent
être d'accord (un seul ordre en attente), chaque divergence expliquée.
Suite du même jour : la leçon est devenue un **verrou**. `banc.simuler_ordres` lève
`SimulationNonCausale` dès que des ordres limites se chevauchent ; `non_causal_accepte=True` ne sert
qu'à reproduire l'ancien calcul pour le comparer (`rejeu.py`, `_qc_moteur.py`). Une règle écrite
s'oublie, un code qui refuse ne s'oublie pas.

## 2026-09-29 · Un worktree « propre » peut porter des originaux qui n'existent nulle part ailleurs

Le worktree `.claude/worktrees/angy-photos` avait un `git status` vide et aucun commit hors de
`main` : il avait l'air jetable. Il contenait pourtant **130 fichiers ignorés par git** (`_sources/`
de Hillary, photos candidates et ambiances de Mon Bénin) absents du dossier principal. Un
`git worktree remove --force` les aurait effacés sans un mot, et comme le dépôt est public, ces
originaux ne sont sauvegardés **nulle part**.
**Règle** : avant de supprimer un worktree, lister `git status --short --ignored`, comparer chaque
fichier ignoré au dossier principal, recopier ce qui manque et vérifier octet par octet (`cmp`).
Seulement ensuite, supprimer.

## 2026-10-16 · `hidden` perd contre `display` : un contrôle doit regarder ce qui est PEINT

Dans le constructeur de LE PLI, `.repris{display:flex}` l'emportait sur l'attribut `hidden` : le
bandeau « On a retrouvé ta lettre en cours » s'affichait **à tout le monde, dès la première visite**,
et le « + » des photos (`display:grid`) ne disparaissait jamais. Le contrôle vérifiait
`e.hidden === false` et passait au vert. Trouvé en **regardant une capture**, comme le veut la règle
des vitrines.
**Règle** : toute page qui cache par `hidden` porte `[hidden]{display:none!important}` ; un contrôle
de visibilité demande `is_visible` (ce qui est peint), jamais la valeur d'un attribut, et il a un
**témoin** dans l'autre sens (première visite : rien n'est montré).

## 2026-10-16 · Un échappement TAPÉ peut arriver en caractère réel

Cinquième et sixième fois dans LE PLI : des `\u2028` et `\u2014` écrits comme échappements dans
`plume.ts`, dans `_qc_caisse.mjs`, puis dans la phrase du README qui racontait l'incident, sont arrivés
dans les fichiers **en caractères réels**. U+2028 est une fin de ligne pour JavaScript : la syntaxe
cassait. `node --check` l'a vu à chaque fois.
**Règle** : un échappement qui doit survivre se **fabrique** (`chr(92) + "u2028"`), il ne se tape
pas ; après toute écriture qui en contient, compter les caractères réels dans le fichier, et
`node --check` sur tout script. ⚠️ La leçon du 2026-09 sur ce même piège porte elle-même le caractère réel entre ses accents graves (là où il fallait lire l’échappement) : elle est laissée telle quelle, la preuve est dedans.


## 2026-10-16 · Au téléphone, un débordement DÉZOOME, et le contrôle le croit

Page d'accueil de MA LETTRE À… : l'`input` du prénom poussait la page à 597 px au téléphone, le
navigateur la dézoomait, et le contrôle « rien ne déborde » passait au vert parce qu'il comparait
`scrollWidth` à `innerWidth`, qui grandit avec le défaut. Le défaut se voyait sur une capture (le champ
coupé à droite) que personne n'avait regardée de près.
**Règle** : comparer à la largeur DEMANDÉE (390), jamais à `innerWidth`. Et toute sonde a un témoin :
la sonde de contraste, elle, mesurait le fond une section à côté (la capture d'élément refait défiler),
et `clock.install()` laissait couler le temps sous une capture « avant ». Détail :
`_memoire/apprentissages/2026-10-16-qc-telephone-dezoom.md`.


## 2026-10-16 · Un bloc sombre dans une section claire hérite des couleurs claires

Vitrine de MA LETTRE À… : le bloc du faire-part (fond nuit) vit dans la section des occasions (fond
papier). Son surtitre a pris la couleur des surtitres des sections CLAIRES (`.papier-2 .sur`,
bordeaux) : 2,3:1 sur la nuit. Le CSS se lisait juste, seule la sonde sur les pixels l'a vu.
**Règle** : un bloc qui inverse le fond de sa section redéclare ses couleurs de texte ET de bouton
(`.fp .sur`, `.fp .pri`) ; le contrôle de contraste doit lister ses textes.
Même jour, même famille : en `display:grid`, « K<span>&</span>A » fait **trois cases empilées** (chaque
morceau de texte devient un élément de grille) : une rangée se pose en `flex`.

## 2026-10-17 · Une donnée qui ne vit que sur un disque, et un déploiement qui est un instantané

Faire-part de MA LETTRE À… : les pages des couples ne peuvent pas aller dans le dépôt (public), donc
elles ne vivent que sur le PC de Cotonou. Or un déploiement Cloudflare Pages publie EXACTEMENT le dossier :
déployer depuis le téléphone ou une autre machine les aurait effacées du site sans un mot.
**Règle** : quand une partie du livrable vit hors de git, versionner son EMPREINTE (pas son contenu, pas
son adresse) et faire refuser la construction du livrable s'il en manque une, avec un témoin dans le
contrôle. Et la sonde de texte lit `textContent`, jamais `innerText` (deuxième fois le même jour).

## 2026-10-21 · Une fausse dépendance doit répondre comme la vraie

Mise en ligne de MA LETTRE À… : la caisse vérifiait le relais `/l/*` avec une fausse fonction qui répondait
en `text/html`, c'est-à-dire ce que NOTRE code envoie. Or Supabase réécrit tout HTML en `text/plain` et
ajoute `Content-Security-Policy: default-src 'none'; sandbox` (sa défense anti-hameçonnage) : en ligne, la
lettre se serait affichée en code source, scripts bloqués, avec 373 contrôles verts.
**Règle** : une imitation reproduit ce que la dépendance RENVOIE (mesuré sur la vraie, tous les en-têtes
lus), pas ce qu'on lui envoie. Et un secret de webhook appartient à un POINT DE RÉCEPTION, pas à un compte :
deux webhooks SasPay = deux secrets, alors que les secrets Supabase valent pour tout le projet.
## 2026-10-22 · Un défilement ne débloque pas le son, et Playwright ment sur l'autoplay (MA LETTRE À…)
- Au téléphone, le premier contact est un défilement : la lecture est refusée (`NotAllowedError`). Le code de la
  vitrine retirait son écoute au premier geste : la musique ne partait JAMAIS (« j'entends pas la musique »).
  Seuls une touche relâchée, un clic ou une touche du clavier débloquent le son. Réessayer jusqu'à une lecture réussie.
- Les contrôles ne l'avaient pas vu : Playwright lance Chromium SANS la règle de lecture et ses `evaluate` comptent
  comme un geste. Tester par le protocole (CDP), `userGesture: false`, après avoir vérifié que la page n'est pas activée.
- Même jour : un décor 3D invisible (les timbres) prenait le doigt sur toute la page ; sonder une page NEUVE.
## 2026-10-22 · Un décor qui est son propre déclencheur se mesure penché (MA LETTRE À…)
- La feuille de timbres était À LA FOIS l'objet animé et le déclencheur ScrollTrigger : GSAP mesurait sa boîte
  TRANSFORMÉE (couchée à 58°, descendue de 110 px) et la croyait 389 px plus bas. Au téléphone, on arrivait sur un
  grand vide à la place des prix. Compter depuis la place dans la page (`offsetTop` ignore les transformations),
  ou déclencher par un parent qui ne bouge pas. Et relancer `refresh()` quand la page change de hauteur.
- `gsap.to()` enregistre son départ à sa première image : partir de « la pose déjà peinte » fige l'animation si
  GSAP arrive tard (de 1 à 1). Un mouvement lié au défilement part toujours d'une valeur fixe (`fromTo`).
- Trouvé par une sonde de contraste qui « mentait » un coup sur deux : quand une sonde se trompe au hasard,
  photographier la mesure fautive avant d'accuser la sonde. Ici, la photo montrait le vrai défaut.
- Un contrôle qui échoue faute de mémoire ressemble à un défaut (Chrome ouvert, 1,5 Go libres : quatre faux échecs).
  Suites UNE PAR UNE, navigateur fermé.
- Un son de synthèse se MESURE avant d'être écouté : la première version du clic de verre était coupée à −35 dB.
## 2026-10-22 · Un film calé sur une voix compte en temps ABSOLU, et la 3D de ce PC passe par Three.js (MA LETTRE À…)
- Dans Remotion, `useCurrentFrame()` compte depuis le début de la `<Sequence>`, pas du film. Les plans lisaient les
  instants de la voix (`minutage.json`, temps du film) : « Elle a 60 ans ce soir » arrivait 3 s trop tard. Chaque
  plan déclare sa seconde de départ (un contexte), et un seul crochet rend le temps du film partout (`useT()`).
- Découper une voix à ses silences se fait sur l'ORIGINAL, puis on convertit les temps : accélérée de 7 %, une pause
  de 0,26 s passait sous le seuil et deux phrases se collaient. Et le n-ième morceau n'est la n-ième phrase que si
  on l'a ÉCOUTÉ (Whisper, sans indice) : un compte juste ne prouve pas un ordre juste.
- La 3D d'une vidéo sur ce PC : Three.js dans Remotion (`@remotion/three`), environ 0,4 s par image. Blender ne
  passe pas : EEVEE plante sur l'Intel HD 5500, Cycles sur le processeur met 417 s par image (16 jours pour 56 s).
  Mesurer une image AVANT de bâtir une chaîne autour d'un outil.
- Une durée demandée (« 40 à 45 s ») se vérifie contre la parole : les voix seules faisaient 41 s. Le dire, et
  proposer de couper le script, plutôt que d'accélérer une voix jusqu'à la rendre pressée.
- Une décision de prix se propage jusqu'aux scripts de voix pas encore enregistrés : la pub du 21 finissait sur
  « Gratuite pour commencer », faux depuis le matin du 22. Chercher la phrase dans TOUT ce qui sera dit ou affiché.
- Regarder le MP4 LIVRÉ, image par image au moment fort, pas seulement les planches de la composition : la teinte du
  `lightLeak` inversée (minuit vert-jaune), les éclats creux en dents de peigne et les 4 images perdues par
  `-shortest` ne se voyaient que dans le fichier. Et une teinte se CALCULE avant d'être choisie.
## 2026-10-22 · Une 3D de navigateur se juge à sa FINITION, pas à sa géométrie (MA LETTRE À…, les ouvertures)
- Premier essai des ouvertures en WebGL : Mongazi, « pixelisé », « pas fluide », « Sega au lieu de PS5 ». La scène
  était juste ; manquaient la finition d'une console : rendu hors écran sur-échantillonné puis lissé (FXAA), halo,
  profondeur de champ, vignetage, grain, textures à la taille où on les VOIT (la carte finit plein écran : 1024 px), et
  60 images par seconde (un repos bridé à 30 se voit). Montrer la finition, pas seulement le mouvement.
- La lumière d'une matière se calcule UNE fois dans Blender (une sphère, une « matcap ») et se lit en temps réel : la
  cire, l'or, la perle ont un vrai rendu pour le prix d'une texture. Sur un PC où EEVEE plante et où Cycles met des
  minutes par image, Blender sert à ça, pas à l'animation.
- Un minifieur efface une expression seule (code mort) : l'affecter, puis retirer l'affectation. Et `node -e` avec
  50 Ko de script dépasse la longueur d'une commande sous Windows : passer par un fichier.
- Hors écran en WebGL 1, la profondeur simple est à 16 bits : deux feuilles à 2 mm s'y battent. `DEPTH_STENCIL` et un
  plan proche reculé.
## 2026-10-22 · Un contrôle d'ouverture doit prouver le GESTE, pas l'ouverture (MA LETTRE À…, les ouvertures à geste)
- Le contrôle disait « ouverte, portes devant la lettre » : les portes s'étaient ouvertes TOUTES SEULES (le repli
  automatique), le navigateur de contrôle (SwiftShader) mettant une demi-seconde par image, le geste arrivait trop tard.
  Une fonctionnalité qui a un repli automatique se teste repli COUPÉ : si ça s'ouvre, c'est le doigt.
- Sur SwiftShader, une mesure de temps « après le clic » est fausse de plusieurs secondes : le clic lui-même attend la
  fin d'images très lentes. Ne jamais conclure d'un horodatage pris par le contrôle ; lire l'état de la page.
- Un glissé n'est pas un clic : quelqu'un qui veut « écarter les portes » pose le doigt et glisse tout de suite, et rien
  ne s'ouvrait. Le premier geste naturel doit marcher, pas seulement le geste prévu.
- Une courbe de couleur en S écrite pour [0, 1] REPLIE ce qui dépasse 1 : avec le halo, le rouge d'une lanterne
  allumée retombait et la teinte glissait vers le vert. Borner avant toute courbe.
- La lumière se MULTIPLIE : papier chaud × lumière chaude × ambiance chaude = brun. Un papier clair veut une lumière
  presque blanche ; mesurer le pixel, refaire le calcul à la main, il tombe juste.
- Un tirage au hasard conditionnel dans une boucle de particules décale toutes les suivantes d'une image à l'autre (elles
  sautent) : tout ce qui varie dans le temps se calcule sur le temps, jamais sur un tirage de plus.
- Une grandeur intégrée image par image avec un pas borné ralentit sur un appareil lent : la calculer sur le temps réel
  (instant où le doigt se pose, instant où il se lève).
- Un reflet est sous la surface : une eau opaque le cache par la profondeur ; le peindre par-dessus.

## 2026-11-26 · Un remplacement de texte peut écrire DANS une chaîne JavaScript (Luxury Club 229)
« (chargement d'INA…) », posé à la place de « (chargement INA & Cozy…) », vivait entre apostrophes dans un script :
**tout le script de la clinique est tombé** (soins, réservation, visite 3D). Le QC a alors accusé 60 contrastes faux,
puisque plus rien ne s'animait. Un texte remplacé dans une page se vérifie en COMPILANT chaque script, pas en le
relisant : `python clients/04-luxury-skin-clinic/_outils/_syntaxe.py` (node --check sur chaque script de chaque
page). Même famille : Chrome refuse les modules JavaScript en `file://`, et un QC qui ouvre la page en `file://`
accuse à tort une page faite de modules. Il faut la servir en HTTP.

## 2026-12-02 · Une boucle de rendu relancée à chaque reprise se dédouble (CarEasy 229)
`pause(false)` faisait `requestAnimationFrame(image)` pendant que l'ancienne boucle n'avait pas encore vu
`actif = false` : après chaque pause courte (une section opaque qui couvre l'écran), une boucle de plus. Mesuré dans le
Chrome de Mongazi : **trois** appels à `image` dans la même Long Animation Frame, la scène dessinée trois fois par image.
Remède : une seule demande d'image vivante (`raf`), `lancer()` ne fait rien si elle existe, `arreter()` l'annule. Même
piège avec un IntersectionObserver : son PREMIER rappel arrive toujours après `observe()`, donc « lancer la boucle + la
relancer quand c'est visible » en fait deux dès le départ (Luxury Club 229, `moteur.js` : corrigé et publié le 02/12).
Comment le voir : `PerformanceObserver` sur `long-animation-frame`, et regarder si la même fonction apparaît plusieurs
fois dans `scripts` d'une seule image.

## 2026-12-02 · Une photo de face montre la LARGEUR d'une voiture, pas sa longueur
Poser chaque vue détourée à la longueur du véhicule affichait une Velar de face 2,5 fois trop large et un bus de 10,7 m
de haut. Ce que toutes les photos d'un même objet partagent, c'est la **hauteur** : caler chaque vue sur la hauteur
réelle (un peu plus en trois-quarts, prise d'en haut) garde la même taille quand l'objet tourne. Se vérifie sur une
planche de toutes les vues côte à côte, à l'échelle calculée, pas au jugé dans la 3D.

## 2026-12-02 · Une petite carte graphique ne reçoit pas dix textures d'un coup (Dany Code)
Décoder hors du fil principal (ImageBitmap) ne suffit pas : l'ENVOI à la carte graphique (`initTexture`, mipmaps
compris) reste sur le fil principal. Dix photos envoyées d'un bloc figeaient l'aiguille du chargement. Remède : une file,
UNE texture envoyée par image affichée, et le chargement n'attend que ce qu'on voit en premier. Même famille : chaque
vidéo posée en texture renvoie une image entière à chaque image affichée, donc deux vidéos jouées au plus.

## 2026-12-02 · Une interligne serrée rogne les accents majuscules
Un titre géant en `line-height: .8` dans un masque (`overflow: hidden`, `clip-path: inset(0 …)`) ou peint par son fond
(`background-clip: text`) perd ses accents : À, É, Ê dépassent de la boîte et sont coupés (« A COTONOU » au lieu de
« À COTONOU »). Le masque doit déborder vers le haut (`inset(-.3em …)`, `padding-top` compensé par une marge négative),
et cela se voit seulement en REGARDANT la capture, jamais dans le code.


### 2026-12-02 · Une scène 3D qui rame sur une petite carte : mesurer en RETIRANT, et soupçonner le MSAA
Le salon d'Hillary tenait 30 i/s sur l'Intel HD 5500. Retirer un à un lumières, brume, transparents, environnement,
étalonnage et relief n'a presque rien changé ; seule la finesse comptait. Le coupable était `antialias: true` (MSAA) :
30 → 41 i/s à la même finesse, puis 55 avec la finesse adaptative. Quand on vise 2x l'écran, le MSAA ne sert presque à
rien, et un composeur d'effets le contourne de toute façon. ⚠️ Ne jamais mesurer avec un autre onglet qui rend la même
scène : deux rendus sur la même carte donnent n'importe quoi (0,25 à 18 i/s, des arrêts d'une minute).

### 2026-12-02 · Agrandir une image détourée : l'alpha s'agrandit À PART
Real-ESRGAN (et tout agrandisseur) travaille en RVB : une photo détourée en ressort avec un fond NOIR. Agrandir le RVB, agrandir
l'alpha d'origine en Lanczos à la même taille, et les recoller (`monde/_outils/photos_hd.py`). Vu seulement en regardant la
capture.

### 2026-12-03 · Un personnage en vidéo qui « se fige » : mesurer la cadence d'abord
Les vidéos de Wan 2.2 sortent à 16 images/s : un visage à 16 i/s paraît figé par instants. Les passer à 32 i/s par
interpolation de mouvement (`monde/_outils/fluidifier_videos.py`). Puis trois pièges de lecture : ne pas ramener une vidéo
en boucle à sa première image en la reprenant (le décodeur cherche l'image clé), relancer une vidéo que le navigateur met en
pause, et télécharger EN ENTIER (blob) une vidéo qu'on voit en permanence : en ligne, la lecture en continu attendait le
réseau (6 gels jusqu'à 1,2 s, aucun en local). Mesurer en suivant `currentTime` toutes les 100 ms, en ligne ET en local.

### 2026-12-13 · Le premier passage sur un objet 3D figeait la page (MARYSE)
three.js compile les shaders d'un objet à son PREMIER affichage : le coffret voisin de la bougie personnalisée gelait la page
3,5 s au premier glissé. Toute scène à plusieurs produits précompile en tâche de fond (`renderer.compileAsync(scene, camera)`
dans `requestIdleCallback`), et une mesure de fluidité regarde la PLUS LONGUE image, pas seulement la moyenne.

### 2026-12-13 · Comparer le rendu à la photo du produit, pas à l'idée du matériau (MARYSE)
J'allais flouter la rose derrière le logo d'un pot en verre givré. Ses photos de face la montrent nette : un film collé rend
le dépoli transparent. Seul le dos, sans film, la floute. Avant de « corriger » un rendu, le poser à côté de la vraie photo.


### 2026-12-13 · L'élément observé ne porte jamais le clip-path qui le cache (MARYSE)
Pour satisfaire le détecteur de design, le cachet s'est dévoilé par un `clip-path: circle(0%)` posé sur l'élément que
surveille IntersectionObserver. Chrome compte ce clip-path : intersection nulle, l'élément ne se dévoile jamais. La
retouche était faite APRÈS le QC et les photos, elle est partie en ligne sans avoir été ni contrôlée ni regardée. Le
masquage va sur un enfant, et toute retouche, même « pour le détecteur », repasse le QC et se regarde.

### 2026-12-13 · Une matière faite pour un mélange CSS est grise sur iPhone (MARYSE)
Les matières (papier, lin, cire) étaient des textures grises neutres posées par `background-blend-mode: hard-light`. Sur
l'iPhone de Mongazi le mélange n'était pas appliqué : chargement et catalogue gris, « on voit rien ». Chrome sur PC et
même le WebKit de Playwright l'appliquaient : aucun contrôle ne l'aurait vu. Une matière qui doit se voir ne dépend jamais
d'un mode de mélange : on la CUIT (opaque sur sa couleur fixe, voile RGBA sur une couleur variable), et le QC refuse tout
`background-blend-mode`. Une capture du téléphone du client vaut plus que tous les navigateurs du PC.

### 2026-12-13 · Précompiler « en tâche de fond » ne suffit pas : ATTENDRE avant de montrer la 3D (MARYSE)
Correction de la leçon du matin : `compileAsync` lancé dans `requestIdleCallback` arrivait APRÈS la première image, qui
compilait tout d'un coup (4,4 s de page figée au chargement, le dessin 2D déjà caché). On attend `compileAsync` et on envoie
les textures (`initTexture`) AVANT de remplacer le dessin par la 3D. Safari sur iPhone compile en parallèle
(`KHR_parallel_shader_compile`) : l'attente ne bloque rien. Mesurer les tâches longues (`PerformanceObserver` « longtask »).

### 2026-12-13 · Une IA d'agrandissement RÉÉCRIT les petites lettres d'une étiquette (MARYSE)
Real-ESRGAN ×4 sur ses photos : « DOUCE VANILLE » net et juste, mais « BOUGIES BIEN-ÊTRE » devenu « BOUHIES », en
lettres nettes et fausses. La rétro-projection (forcer l'image réduite à redonner la photo) fait des doubles contours sans
rien corriger. Ce qui marche : agrandir ×2 (Lanczos) AVANT l'IA, qui voit alors des lettres assez grosses pour les affiner
sans les inventer (`clients/14-maryse/_outils/photos_hd.py`). Toute photo produit agrandie se regarde à 200 % sur la plus
petite ligne de texte, contre la version fidèle. Modèle local, sans quota : `general x4v3`, ONNX officiel de Qualcomm.
⚠️ Même avec le ×2 préalable, 1 photo sur 14 est sortie réécrite (« HOUGIES » sur Nuit Divine 03, le soir) : retirée.
Le ×2 réduit le risque, il ne le supprime pas : le regard à 200 % reste obligatoire, photo par photo.

### 2026-12-13 · Un chargement se voit TOUT DE SUITE ou il ne sert à rien (MARYSE)
Vidéo du chargement : écran blanc puis logo qui attendait `app.js`. Trois causes, trois règles. (1) Le style et le script
du chargement vivent DANS la page (en-tête) ; la feuille principale est appelée APRÈS lui, dans le corps : une feuille du
corps ne retient que ce qui la suit. (2) Un masque CSS (`mask-image`) se charge en mode CORS : son préchargement porte
`crossorigin`, et on le décode avec `new Image()` + `crossOrigin = "anonymous"`, sinon il est téléchargé deux fois.
(3) On anime transform et opacity seulement (le compositeur les joue même si la 3D occupe le processeur). Et on MESURE
dans la page (MutationObserver + `performance.now()`) : un script de test qui attend `goto` ne voit le logo qu'à la fin
de l'analyse de la page et croit qu'il démarre à 6,6 s quand il démarre à 1,0 s.

### 2026-12-13 · Une texture three.js pas encore arrivée se peint NOIRE (MARYSE)
La rose de la bougie s'affichait noire une seconde après le chargement : la 3D se déclarait prête avant ses images.
On attend leurs promesses (plafond de 6 s, sinon un réseau lent bloque tout) AVANT `compileAsync` et le remplacement du
dessin 2D.

### 2026-12-13 · Teinter une matière chaude : jamais par `hard-light` (MARYSE)
Un enduit beige fait d'une texture grise fondue en `hard-light` sortait taché de vert-de-gris et répétitif. On calcule
la matière directement dans sa couleur (lerp vers une teinte claire ou une ombre selon le relief) : `matieres.py stuc()`.

### 2026-12-13 · Contrôles qui mentent, et comment les rendre vrais (MARYSE)
- `node --check fichier.js` sur un MODULE n'a pas vu un `const r` déclaré deux fois (la 3D ne se chargeait plus) :
  vérifier une copie en `.mjs`.
- Avec un `srcset` en densité (« 2.8x »), `naturalWidth` rend la largeur DIVISÉE par la densité : pour prouver la HD,
  relire `currentSrc` dans une `new Image()`.
- Un contrôle de photo de fiche ouvrait un SAVON, qui n'a pas de photo : un contrôle se place sur un cas qui a la donnée.
- Une capture a montré les étiquettes de la vitrine SANS la bougie. Contrôle ajouté : l'écart de détail (écart-type des
  gris) du cœur du produit contre un mur nu (17,5 contre 5,3, seuil 10). « Rien d'erreur » ne prouve pas qu'on dessine.
- `scroll-snap-type: y mandatory` aimante aussi `scrollTo()` (Chrome et WebKit) : les outils de capture coupent
  l'aimantation, et le QC s'en sert pour prouver que chaque défilement retombe sur la fin d'une animation.

### 2026-12-13 · Nettoyer un masque de logo efface ses petites lettres (MARYSE)
`sans_debris(aire_min=400)` retirait les « I » de « BOUGIES BIEN-ÊTRE » et l'apostrophe de « D'INTÉRIEUR » : un trait
fin est une petite tache. Seuil bas (20) et regarder le masque rendu, lettre par lettre.

### 2026-12-13 · Une lumière qui « réchauffe la pièce » doit déborder de l'objet (MARYSE)
La lueur de l'arrivée, centrée sur la bougie et serrée autour d'elle, était **entièrement cachée par la scène 3D** posée
devant : les pixels du mur étaient identiques avant et après. Une lumière d'ambiance se règle là où on la VOIT (le mur
autour), et se vérifie en mesurant des pixels du fond, pas en lisant le CSS. Ce qui a marché : une nappe large (88 % × 64 %)
qui ambre tout le mur, plus des coins qui rentrent dans l'ombre.

### 2026-12-13 · `scroll-snap` aimante aussi les scripts de capture (MARYSE)
Après l'arrêt sur étape, `window.scrollTo()` revient sur le cran le plus proche : `og.jpg` et l'affiche A4 photographiaient
la page revenue en haut, avec la carte du site et son bouton « Voir les produits » imprimés sur l'affiche. Tout script qui
défile (captures, QC, images de partage) injecte `html{scroll-snap-type:none!important}` avant de défiler.

### 2026-12-13 · Le détecteur de design : trois façons de se tromper de diagnostic (MARYSE)
- Un texte sans fond propre est jugé contre le **fond du `body`** : l'invitation à glisser, posée sur le socle 3D, valait
  « 1,2:1 ». Un petit texte posé sur la 3D prend sa propre pastille (c'est aussi plus sûr pour l'œil).
- Une image qui **part d'une opacité nulle** est relevée comme « buried-raster ». Faire apparaître par la lumière
  (`brightness(.62)` → `1`) plutôt que par l'opacité : jamais invisible, et plus parlant (la niche s'éclaire).
- Ses relevés sortent sur **stderr** : un script qui ne lit que stdout conclut que tout va bien.

### 2026-12-13 · Des photos de produit au verre froid jurent dans une palette chaude (MARYSE)
Avant de poser ses photos dans un décor, les regarder ENSEMBLE sur la couleur du décor (planche) : les vues de face
d'Évasion Passion avaient un verre givré bleuté, celles de Douce Vanille un verre crème. Le même produit peut avoir des
photos chaudes et froides selon la lumière de la prise de vue.

### 2026-12-17 · Une voix mixée en crête disparaît sous une musique compressée (TikTok INA, vidéo B)
Voix et musique normalisées à -1 dBFS chacune : l'amapiano, très compressée, sonnait aussi fort que la voix, et Mongazi
n'entendait pas la fille. Régler en sonie (voix -16 LUFS, musique -22), baisser la musique sous la parole en deux bandes
(graves -6 dB, reste -14 dB), et **mesurer par transcription** (Whisper : 80 % puis 93 % des mots). À l'oreille on se
trompe : quand on connaît le texte, on l'entend toujours. Détail : `_memoire/apprentissages/2026-12-17-mixage-voix-devant.md`.

### 2026-12-17 · TikTok exige deux réglages qu'on ne cochait pas
Lu dans ses règles : « Contenu généré par IA » dès qu'une voix ou une image IA a l'air vraie (nos voix ElevenLabs en
sont), et « Divulgation du contenu commercial → Votre marque » dès qu'on vend. TikTok écrit que ni l'un ni l'autre ne
réduit la diffusion ; sans eux, retrait possible ou sortie de « Pour toi ». Détail : `_knowledge/tiktok/ALGORITHME.md`.

### 2026-12-25 · Un nom et sa devise sont UN objet, pas deux textes (OVRSZ)
La devise était décalée de 82 px à l'accueil et de 638 px dans le lookbook, parce que le nom et la phrase étaient placés
chacun de leur côté. Un seul bloc, centré, réutilisé partout. ⚠️ L'interlettrage (`letter-spacing`) laisse un blanc après la
dernière lettre : l'annuler par une marge négative de la même valeur, et mesurer sur l'encre, pas sur la boîte du texte.

### 2026-12-25 · Une enseigne 3D posée au ras du mur est mangée par le mur (OVRSZ)
L'enseigne était à -2,3 et les lattes montaient à -2,295 : elles la hachaient. Toujours l'avancer nettement devant le décor.

### 2026-12-25 · Le numéro personnel d'un client ne va pas dans ce dépôt (DANY CODE)
Ce dépôt est public. Une carte de visite personnelle porte un numéro privé : il se range dans `_sources/` (ignoré par git), le
script le lit là, et la carte fabriquée est ignorée aussi. Avant l'envoi, chercher le numéro dans ce qui part.

### 2026-12-25 · Une page qui attend sans rien dire se lit « c'est cassé » (client américain)
« C'est figé là, ça ne bouge plus » : une barre de Wi-Fi, treize gros fichiers partis avant le programme, et un écran muet. Une page montre qu'elle avance, redemande
ce qui se coince, et dit quoi faire. **Le programme passe avant les images.** Avant d'envoyer un lien, vivre le voyage entier à 600 kbit/s.
Méthode : `_memoire/apprentissages/2026-12-25-une-page-3d-qui-ne-fige-jamais.md`.

### 2026-12-25 · Le client n'est pas celui qui l'a présenté
Le premier essai saluait les amis de Mongazi par leur prénom : il a cru que je me trompais de client. Dans un travail pour quelqu'un, on ne met que **son** nom
et ce qu'il a écrit dans **son** formulaire.
