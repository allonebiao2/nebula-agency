# 2026-12-25 · Vitrine NEBULA : « la vue éclatée » et le questionnaire

## Ce que Mongazi a demandé
1. « La qualité est basse, il faut de la 4K et plus de 60 images par seconde. »
2. « La présentation est trop enfantine. Enlève le claymorphisme, rends ça professionnel avec de la profondeur, mais une profondeur
   différente. Les gens doivent comprendre les avantages, apprendre chacun des services. Change le style. »
3. Le questionnaire de commande : une quinzaine de questions ou plus, avec l'objectif du client et ce qu'il voudrait, vers WhatsApp comme avant.

## Ce qui est fait et EN LIGNE (`550ff9a0`, version `20261225a`)
- **Nouveau style** : l'écran d'un vrai client s'ouvre en quatre couches dans la profondeur, une couche = un avantage. « Tout savoir » explique chaque
  service en entier. Une seule police (Onest), nuit et bleu glace, pictos au trait. Les anciens mondes en 3D sont retirés (ils restent dans git, `d590aa8a`).
- **Moteur d'image** : la finesse monte jusqu'à la 4K et la cadence jusqu'à 120 images par seconde, là où l'écran le permet.
- **Questionnaire** : sept écrans, une vingtaine de questions qui changent selon le service, brouillon gardé une semaine, message WhatsApp déjà écrit.
- Karaba suit : elle remplit le métier entendu et ouvre la commande.

## Contrôlé
Page 69, liens et sans 3D 45, conversation au micro 15, questions 222, tous verts. En ligne : 427 fichiers identiques, visite complète au téléphone
jusqu'au message WhatsApp (rien d'envoyé), aucune erreur.

## Appris
- **`img.decode()` passe après l'animation dans Chrome** : jusqu'à 12 secondes pour une image. `fetch` puis `createImageBitmap` : un service prêt en 2,7 s au lieu de 7,6 s,
  un autre en 8,5 s au lieu de 12,6 s, mesuré avec un film qui jouait sur le PC (à refaire au repos).
- **Une vidéo qui joue sur le PC prend jusqu'à 84 % du processeur** : toute mesure de fluidité est alors fausse. Regarder le processeur avant de mesurer.

## Ce qui reste
- Remesurer la fluidité sur ordinateur, PC au repos (la dernière mesure fiable : 52 images par seconde sur ce PC, 52 à 59 en format téléphone).
- 🙋 Mongazi : le micro sur un vrai iPhone et un vrai Android, le choix de la voix, son avis sur le nouveau style.
