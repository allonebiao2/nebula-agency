# 2026-12-24 · PCS. (Private Clothing Store), les 16 paires dans le vestiaire

- **Demandes de Mongazi (23 et 24/12)** : les 15 nouvelles paires de Tupac modélisées, avec leurs vrais noms et les prix en F CFA ; plus de
  photos prises à la main ; des catégories immersives ; corriger la mise au sac et lui donner des sons ; « garde les lacets, même s'ils n'en
  ont pas » ; « plus de 60 images par seconde, disons 100, sans bug. Et corrige absolument tous les bugs ».
- **Fait** : 16 paires pendues au cordon par des lacets, quatre salles (Running, Montantes, Damiers, Basses) avec enseigne, mot peint au mur
  et porte qui liste modèles et prix ; filtres par catégorie, marque et pointure ; total du sac et message WhatsApp en F CFA.
- **Mise au sac** : chorégraphie refaite et regardée image par image sur les 16 paires, papier, carton et souffle au son.
- **Croisements** : le contrôle étendu à toutes les paires en a trouvé quatre familles (les deux pieds entre eux, l'étiquette, le lacet du bas,
  la paire voisine), corrigées dans la physique. Zéro croisement sur les 16 paires, téléphone et ordinateur.
- **Salle vide au changement de catégorie** : l'image de la paire pend tout de suite, la 3D la remplace en une seconde environ.
- **Fluidité** : l'arrêt de 1,4 s au premier glissé venait de l'image d'attente, préparée trop tard ; celui du premier toucher, du son. Corrigés.
  Un autre, en bas de page, n'existait que dans le navigateur de test sans fenêtre.
- **Fausse piste utile** : une paire « bloquée 9 secondes » venait du serveur local, pas du site (file de 5 connexions).
- **Décision** : les photos de marques trouvées en ligne ne sont pas publiées ; nos vues de studio 3D les remplacent, et le site le dit.
- **En attente** : accord pour publier l'aperçu, prix de la Style 36, pointures des deux Sk8-Hi, validation d'Eliézer.
- Leçons : `_knowledge/3d-immersif/PROCEDURE-PRODUIT-3D-EN-PIECES.md`, section 5.

## Mise en ligne de l'aperçu (24/12, « Oui mets en ligne »)
- Projet Cloudflare `private-clothing-store` créé, branche `apercu` : https://apercu.private-clothing-store.pages.dev (`noindex`, `775d59f5`). La production reste vide.
- Quatre envois ratés : connexion à 27 Ko/s et gros paquets de wrangler. `scripts/envoi_pages_lent.mjs` écrit pour ça, réutilisable partout.
- La vraie adresse a montré une attente que le local cachait : sept fichiers demandés l'un après l'autre. Tous demandés d'un coup : 4 à 5 s gagnées.
- Contrôles refaits en ligne : 258 verts, 0 rouge (un tri vu en retard une fois dans le navigateur sans fenêtre, 13 à 39 ms dans une vraie fenêtre).
- Leçon : `_memoire/apprentissages/2026-12-24-publier-connexion-lente.md`.
