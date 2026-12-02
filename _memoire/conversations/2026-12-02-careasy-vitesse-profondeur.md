# 02/12/2026 · CarEasy 229 : vitesse, découpage, colonnes, profondeur

**Demande de Mongazi** : « corriges les erreurs de vitesse et de découpage et corriges les colonnes qui rentrent pour
certaines dans quelques voitures, corrige-les mieux les voitures et ajoute plus de profondeur, on doit sentir la
profondeur au maximum possible […] et après tout ça va commencer pour Dany Code ».

## Ce qui a été trouvé (en regardant et en mesurant, pas au jugé)
- Planche des 33 vues servies, captures 3D (navigateur de test, 390 et 1440), mesure dans le VRAI Chrome (extension
  connectée cette fois, Intel HD 5500) : 45 i/s, pire image 417 ms, 22 images longues.
- La boucle 3D se dédoublait à chaque pause (trois rendus par image après les chapitres).
- Les vues étaient posées à la longueur du véhicule, même de face : tailles fausses, bus géant.
- Fantômes : deux photos à moitié transparentes entre deux vues ; voitures du fond de la plaque à 25 %.
- Lames de la salle fixes à x = ±15, en plein sur le rang de l'accueil et sur la plaque (rayon 16).
- Page Flotte : voitures chargées l'une après l'autre.

## Ce qui a été fait
Tout le détail et la raison de chaque point : `clients/12-careasy-229/CONTEXT.md`, « La passe du 02/12 ».
Résultat mesuré : **54 i/s, pire image 133-200 ms, 8 images longues (0,75 s)**, stable au second passage.
Version `20261202a`, `_dist` prêt. **Déploiement refusé au garde-fou** : commande donnée à Mongazi.

## Vu en passant
Luxury Club 229 (`salon3d/moteur.js`) a la même boucle doublée au démarrage : noté dans `EN-INSTANCE.md`, rien touché.

## Dany Code
Le dossier `clients/13-dany-code/` n'a que sa fiche : activité de Dylan « à confirmer », aucun asset. Question posée
à Mongazi avant de construire (la phrase du métier et l'objet concret en dépendent).
