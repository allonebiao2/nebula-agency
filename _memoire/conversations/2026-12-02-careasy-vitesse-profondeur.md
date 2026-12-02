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
Version `20261202a`. Premier déploiement refusé au garde-fou ; publié ensuite sur la demande explicite de Mongazi (« déploie aussi careasy ») : `fb7d30c5`.

## Vu en passant
Luxury Club 229 (`salon3d/moteur.js`) avait la même boucle doublée au démarrage. Mongazi : « Déploie luxury et corrige donc après » → retours du 01/12 en production (`f6feb63d`), puis la boucle corrigée, mesurée (2 → 1 par image), QC vert, en production (`291183d0`).

## Dany Code
Le dossier `clients/13-dany-code/` n'a que sa fiche : activité de Dylan « à confirmer », aucun asset. Question posée
à Mongazi avant de construire (la phrase du métier et l'objet concret en dépendent).
