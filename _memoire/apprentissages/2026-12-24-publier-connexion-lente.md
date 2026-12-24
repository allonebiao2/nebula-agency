# Publier sur Cloudflare Pages avec une connexion lente

- **Le signe** : `wrangler pages deploy` reste à « Uploading... (0/153) » puis « fetch failed », « ENOTFOUND » ou « Connect Timeout ». Quatre essais de suite le 24/12.
- **La cause** : wrangler 3 fait trois gros paquets envoyés ensemble (9 Mo chacun ici). À 27 Ko/s ils expirent tous, et rien n'est gardé. Aucun réglage ne change ça.
- **Le remède** : `node scripts/envoi_pages_lent.mjs <dossier _dist> <projet>` envoie par petits lots, confirme chacun, reprend où il s'est arrêté
  (sortie 2 = relancer). Il ne publie rien : `wrangler pages deploy` finit ensuite en quelques secondes.
- ⚠️ Cloudflare n'oublie pas un fichier reçu **seulement si on le confirme** (`upsert-hashes`) : sans cela, il redemande tout.
- ⚠️ En tâche de fond, Claude Code peut couper l'envoi quand la mémoire manque : le lancer au premier plan, par tranches de 7 minutes.

## Ce que la mise en ligne montre et que le serveur local cache
- En local, un fichier qui en appelle un autre coûte 2 ms ; en ligne, chaque maillon coûte un aller-retour (0,1 à plus de 5 s). PCS avait sept maillons :
  page, `main.js`, `pieces.js`, `paires.js`, `scene.js`, `three`, `three.core`. **Remède : un `modulepreload` par script dans `index.html`**, adresses identiques au `?v=` près.
  Gain mesuré : 4 à 5 s à la première visite.
- Mesurer l'ouverture **en ligne**, dans un navigateur neuf, et comparer avec l'ancien déploiement (son adresse à 8 caractères reste ouverte) en alternant.
- Prouver la publication en comparant **chaque fichier servi** à l'original, pas en regardant un 200.
