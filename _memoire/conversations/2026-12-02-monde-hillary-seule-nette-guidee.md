# 2026-12-02 · LE MONDE : Hillary seule, des robes nettes, un accueil guidé

## La demande (Mongazi)
Améliorer « au maximum » l'expérience 3D d'Hillary en suivant la vidéo de référence (la supérette,
`monde/ANALYSE-VIDEO-REFERENCE.md`) :
- retirer les clientes (« bâclées ») et garder Hillary seule au comptoir ;
- bien exposer les robes, nettes même sans cliquer, avec les détails au clic ;
- viser le « 4K » et plus de 60 i/s, sans que ça rame ;
- recevoir le lien.

Puis, en cours de route : à l'entrée, Hillary dit « avancez, s'il vous plaît » et un point dit « venir au comptoir ». Au
comptoir, elle donne les consignes de visite. Ses mots exacts sont dans `monde/VAGUES.md`, « LA PASSE DU 2026-12-02 ».

## Ce qui a été fait
- **Hillary seule** : les visiteuses ne sont plus créées sans `?visiteuses` (rien n'est supprimé).
- **Netteté** :
  - les photos sont rendues sans brume ni tone mapping, avec le filtrage maximal ;
  - les affiches du mur passent de 0,9 × 1,25 m à 1,12 × 1,6 m, et les plaques à 1024 px ;
  - une version 2048 px se charge près du visiteur (huit au plus, une montée par image), et la fiche montre la HD.
- **Cadence** :
  - la finesse est adaptative : elle vise 2x l'écran et la définition native au téléphone, et descend sous 50 i/s ;
  - **le MSAA est coupé** : c'était lui qui coûtait (30 → 41 i/s). Lumières, brume et transparents ne coûtaient presque rien.
- **Accueil guidé** : `deplacement.appeler()` (cercle qui bat, étiquette magenta qui flotte), puis quatre phrases
  d'Hillary et un objectif.

## Mesures (Intel HD 5500, navigateur de test avec la vraie carte)
30 i/s avant → 55 i/s après, à la finesse 0,75 sur ce PC. Un appareil récent monte vers 2x ou la définition native.

## Pièges
- **Les photos de la vitrine sont détourées** : les agrandir en RGB donne un fond NOIR. L'alpha s'agrandit à part
  (`photos_hd.py`, `--recoller-alpha`).
- **Deux quotas Hugging Face** (compte et anonyme) : le premier a été épuisé le matin par Dany Code, le second après 1 photo.
  23 photos sont en Lanczos, à refaire avec `--refaire-lanczos`.
- **Un onglet Chrome ouvert sur le salon pendant une mesure fausse tout** (deux rendus sur la même carte graphique).
- **Une apostrophe droite dans une chaîne JS écrite par un heredoc Python** a cassé tout le module (« Unexpected identifier
  'il' »). `node --check fichier.js` ne l'a PAS vue : vérifier avec `node --input-type=module --check < fichier.js`.

## Ce qui attend
- La preuve écrite de l'accord d'Hillary avant toute mise en ligne (le lien est local pour l'instant).
- Refaire les 23 photos en IA quand le quota revient.
- G3 (robes en volume), G4 (Hillary plus animée), G5 (Hillary qui vend) : `monde/A-FAIRE.md` § G.

## La soirée : en ligne, puis validé (« J'adore, garde en mémoire »)
Publié pour être partagé à Hillary (salon-hillary.pages.dev), puis une série de retours de Mongazi sur son PC et son iPhone,
chacun corrigé, vérifié (QC, captures regardées, fichiers servis comparés au disque) et republié :
- escaliers sur les bords → MSAA partout, finesse minimale 1,5 au téléphone ;
- « ça bug une fois dedans » → le rideau attend tout et préchauffe la carte graphique ;
- icônes et bulles trop grosses → interface compacte ; dialogues plus rapides ; parole d'Hillary qui ne se coupe plus ;
- « la vendeuse » → accueil, visite des créations, relances, faire le point ; marcher jusqu'à la robe avant la fiche ;
- chargement long → téléchargements en parallèle, compilation et reflet en tâche de fond (55 → 38 s) ;
- « optimise pour la vente, l'effet waouh » → aperçu du lien, plaques prix + délai, affiche qui s'illumine, fiche qui vend ;
- « on doit voir Hillary depuis la rue » (6 questions, ses réponses) → allée dégagée, marche toujours visible, projecteur, salut.

**Validé à 23 h** : commit `31933bb`, déploiement `cf9b072e`. La méthode qui a marché : six questions en deux séries,
recommandation en premier, puis construire, vérifier en REGARDANT, publier.

Ce qui attend : les 4 vidéos d'Hillary (consignes dans `monde/lieux/hillary-m-styl/personnages/CONSIGNES.md`), la recuisson
de la lumière du décor (mur, podiums), les vrais avis de ses clientes, sa preuve écrite d'accord.

## Après minuit (03/12) : Hillary fluide, Semelle rouvert, la passerelle notée
- « Hillary se fige » : la vraie cause était la cadence de ses vidéos (16 i/s, celle de Wan 2.2), plus les retours à la
  première image à chaque changement et, en ligne, la lecture qui attendait le réseau. Corrigé (32 i/s, vidéos entières,
  chien de garde) : 0 gel mesuré en ligne. « L'ossature bizarre » = son mannequin 3D de secours, plus jamais montré.
  ⚠️ Leçon : toute vidéo Wan passe par `fluidifier_videos.py` avant d'être branchée ; une vidéo qu'on voit en permanence
  se télécharge en entier avant le rideau.
- Semelle d'Afrik rouvert (rollback `3469a22a`).
- Pour plus tard : la passerelle vitrine ↔ salon 3D (`monde/A-FAIRE.md` § H).
