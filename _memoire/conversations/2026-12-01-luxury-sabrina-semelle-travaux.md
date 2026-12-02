# 2026-11-30 → 01/12 · Luxury Club 229 (fin de la grande session) et Semelle d'Afrik en travaux

Suite de `2026-11-30-luxury-finition-reouverture.md`. Détail technique de Luxury : `clients/04-luxury-skin-clinic/VAGUES-30-11.md`
(sections 0 à I).

## Ce qui est EN PRODUCTION sur luxuryclub229.com (dernier : `4f03f4f7`, 30/11 au soir)
- Hall 3D d'entrée (verrière qui suit l'heure : aube, jour, doré, nuit ; trois arches), 417 Hz à l'entrée seulement.
- Quatre musiques choisies par Mongazi (menu, clinique, INA, cabinet), UNE seule musique par page (l'ancienne synthèse
  et le bol à chaque étape ne jouent plus : espion `play()` + `OscillatorNode.start`, voir la fiche mémoire).
- Vitaminothérapie (3 niveaux), L'Afro Head Spa (5 formules, remplace le Hair Spa), catégories Visage / Corps / Cheveux /
  Rajeunissement.
- « Nos résultats » en simple (vocaux de Sabrina) : 4 onglets, ses fiches l'une sous l'autre, rien à faire glisser.
  ⛔ Photos de patientes JAMAIS dans git (`.gitignore`), refaites par `_outils/_resultats.py` depuis `_sources/`.
- Étapes du hall lisibles au téléphone (pastilles sombres, texte crème : retour de Sabrina « fond blanc écrit doré »).
- Les personnes au comptoir ont été essayées puis RETIRÉES (Mongazi : « Je pensais il pouvait être réaliste »).

## EN APERÇU seulement (01/12, `f4de5d90`, commit `4ddafb9`) : « publie » attendu
- Raccourcis « Tous les produits / Mon panier / Faire ma consultation » en haut du menu.
- Milk Beauty Bar 100 g 3 000 F, lot de 2 5 500 F, nouvelle image ; Bonbon Scrub nouvelle image, 150 ml.

## Questions pour Sabrina (par Mongazi)
Originaux des photos du Milk et du Bonbon · « Rajeunissement » ou « Harmonisation faciale » comme 4e onglet ·
garder l'ancien Hair Spa ? · AYÓ est-elle sa marque ? · accord écrit des patientes aux visages non floutés ·
d'autres résultats de rajeunissement · rappels clientes tous les 30 jours (à trancher) · confirmer Bonbon 150 ml.

## Autres travaux de la session
- **4K / 60 i/s** : le moteur vise 4K (plancher 2x, budget 3840 × 2160) et 60 i/s ; 40 i/s mesurés sur le PC faible.
  `luxuryclub229.com/?mesure` affiche définition et i/s : ⏳ capture de l'iPhone de Mongazi.
- **LEKOWA (TikTok de Karl)** décortiquée pour les personnages des boutiques 3D :
  `nebula-apercus/_socle/references/LEKOWA-karl-personnages-boutiques-3D-PROMPT.md`.
- **Au Braisé d'Or** : composition des jus sur les étiquettes 21 × 7 cm (gingembre, bissap, ananas), sans date de
  péremption ; zip des 18 SVG refait ; affiche « interdiction » envoyée. ⏳ Mongazi les donne à Maman Djibom.
- **Semelle d'Afrik EN TRAVAUX** (01/12, paiement attendu) : 503 « Site en travaux », Omani laissé ouvert. Rouvrir =
  rollback vers `3469a22a`. Détail : `nebula-cap/REPRENDRE-ICI.md` (section du 01/12).

## Appris
- Un `\n` ou un `\b` écrit par heredoc devient un vrai caractère de contrôle : la 3D est tombée (« Invalid or
  unexpected token »). Vérifier un module par `vm.SourceTextModule` (`node --check` ne l'a pas vu).
- `_dist.py` publiait `_sources/` (photos de patientes sur l'aperçu `a35a7187`) : exclu ; ⏳ Mongazi supprime ce
  déploiement lui-même (refusé à Claude).
- Le classifieur refuse les déploiements de production tant que Mongazi ne les demande pas en clair ; sa commande `!`
  passe en bash.
