# 2026-12-18 · MARYSE : ses nouvelles photos, plus de 3D au défilement, la conseillère qui vient à vous

## Ce que Mongazi a demandé
1. « Des photos qui ne sont pas belles du tout, celle en bas complètement que je trouve très vilaine ainsi que le texte »,
   avec 8 nouvelles photos de Maryse (meilleure qualité) : remplacer partout où c'est possible, retirer les mauvaises,
   « sans faire d'erreur ». « Commence par les images. »
2. Puis : « on va juste enlever le 3D scrolling pour cette fois car c'est ça qui rend ce catalogue bizarre. Donc on
   n'enlève plus rien », une navigation plus fluide, et « la conseillère doit pouvoir, au bout de quelques secondes après
   être venu sur le catalogue, vendre et convertir ces passagers en clients qui achètent, aider les gens à savoir quoi
   choisir ». (Une demande antérieure de retirer le premier écran a été annulée par lui : le héros et le grand MARYSE
   restent.)

## Ce qui a été fait
- **Photos** : galeries refaites avec ses photos de studio (DV 08/05/09/10, EP 08/09/04, ND 05/06), 11 photos de
  téléphone mal détourées retirées, l'étiquette 3D refaite depuis le studio (nette), le noir vu à travers le verre
  transparent remplacé par un fond clair (`verre_sur_fond`), la fiche montre la photo du verre coché, « La maison »
  refaite (photos et textes tirés de ses mots).
- **Plus de 3D au défilement** : héros et vitrine à la hauteur de l'écran, plus de `scroll-snap` ; une seule scène 3D
  déplacée dans l'écran regardé, l'écran quitté garde la photo de sa dernière image ; les notes sortent seules (le
  souffle) et, au PC, au-dessus des panneaux.
- **La conseillère qui vient à vous** : quatre bulles au plus (accueil à 5 s, produit regardé 8 s, après un ajout, bas de
  page), chacune avec des choix qui ouvrent sa réponse ou ajoutent directement ; « × » la fait taire, elle se tait aussi
  quand on lui parle et quand la commande part.
- QC **169 verts** (157 avant ; contrôles neufs : bulle, page sans arrêts, notes sorties seules, photo de l'écran quitté,
  notes qui ne recouvrent rien), détecteur de design à 0, `og.jpg` et affiche A4 refaits, déployé sur `apercu`
  (`cc1c5a2b`, `?v=20261218a`), vérifié en ligne dans un navigateur.

## Ce qui attend
- Demander à Maryse : la Nuit Divine a-t-elle une rose et deux mèches (la 3D) ou ni l'une ni l'autre (ses photos du 18/12) ?
  Évasion Passion en transparent à 7 000 F, Nuit Divine en givré à 12 000 F ?
- Son avis sur l'aperçu, puis la suite habituelle (domaine, production, 30 000 F). Renvoi : `clients/14-maryse/CONTEXT.md`.

## Leçons
- **Une scène WebGL partagée entre deux écrans** : le tampon n'est valable que juste après le rendu de l'image ; la photo
  de l'écran quitté se prend donc APRÈS `rendre()`, dans la même image, et la bascule se décide après. Un saut direct
  (l'écran quitté n'est pas dessiné à cette image) : le dessiner une fois exprès.
- **Verre transparent photographié sur fond noir** : le noir se voit à travers le verre et fait « sale » une fois détouré.
  Le remplacer par un fond clair dans la zone sombre, neutre et large, pixel gardé opaque ; jamais sur du verre givré.
- **Une bulle sous l'en-tête et un bouton fixe à plan plus haut** : le bouton passe devant la bulle et cache son « × ».
  Monter le plan de l'en-tête pendant que la bulle est là.
