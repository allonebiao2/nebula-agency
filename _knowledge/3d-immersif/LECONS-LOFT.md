# Leçons d'une boutique 3D réaliste avec vrais vêtements, vraie météo et une personne qui parle (décembre 2026)

Appris en construisant un loft marchand en Three.js r180, sans moteur physique tout fait. À lire avant toute boutique 3D,
avec `MAITRISE.md` et `PROCEDURE-PRODUIT-3D-EN-PIECES.md`.

## Tester

- **Dans le vrai Chrome, pas seulement dans celui des tests** (`p.chromium.launch(channel="chrome")`). Sous Windows, `v[i]`
  avec un numéro variable sur une case de vecteur casse la nuance : écran blanc. Écrire de petites fonctions qui choisissent.
- **Un studio ouvert en permanence** (un navigateur sans fenêtre qu'on pilote, où le temps n'avance que sur demande) fait
  passer un essai de 80 s à 15 s. On y photographie n'importe quel instant, de près, avec ou sans tel élément.
- Une version fautive doit échouer au contrôle : un essai qui passe aussi sur le code cassé ne prouve rien.
- **Un commentaire `//` au milieu d'une ligne compacte avale le reste du code** : un contrôle le cherche avant de publier.
- Ne jamais écrire « tout est vert » quand un défaut est noté « à corriger ».
- Un seul navigateur à la fois sur un PC de 8 Go, et jamais pendant que Blender calcule.
- `page.evaluate` ne doit jamais renvoyer un objet Three.js : tout l'arbre est recopié, l'essai se bloque.
- Un essai « sans tel objet » se vérifie : le nombre de triangles doit baisser. Sinon on n'a rien retiré.

## La vitesse et la netteté

- « Je veux de la 4K et plus de 60 images par seconde » sur un vieux téléphone : dessiner à 45 % de la définition et
  **reconstruire l'image** avec les précédentes (chaque pixel sait comment bouge ce qu'il montre). Après un changement
  brusque, laisser passer 26 images avant de juger.
- La finesse se règle seule, sur les centiles de durée (la synchronisation de l'écran trompe une moyenne).
- ⚠️ Un iPhone en économie d'énergie (batterie jaune) bloque toute page à 30 images par seconde.
- Changer la taille du canevas AVANT de dessiner dans la même image, jamais après : sinon un éclair noir.
- Trois finesses par forme, choisies selon la taille à l'écran. L'allègement automatique peut relier deux morceaux séparés :
  retirer tout triangle dont les coins ne viennent pas du même morceau, et fermer les tubes.

## La lumière et les matières

- La lumière se cuit en plusieurs groupes (lampes, rubans, jour), la page les mélange selon l'heure : on allume pour de vrai.
- Un objet posé cache aussi ce qui se reflète derrière lui, sinon une lueur passe sous lui.
- Une chose cuite dans le décor que la page remplace doit être cachée tout entière.
- `smoothstep(grand, petit, x)` est interdit par la norme : `1. - smoothstep(petit, grand, x)`.
- Lire une image dans une boucle : `textureLod(…, 0.)`.
- Une nappe de fils vue de dos s'éclaire à l'envers : renvoyer la normale vers l'œil.
- Pour cacher un seul point, lui donner une largeur nulle, jamais l'envoyer hors de l'écran (triangle géant).
- Yeux sensibles : jamais plus de trois éclats par seconde, montée douce si l'appareil demande moins d'animations.

## Les vêtements

- Photo projetée = plat. Ce qui marche : **recoudre** la pièce. Patron en centimètres relevé sur les photos, tombé sur un
  mannequin par un simulateur, tissu tissé fil par fil, puis une étoffe légère (quelques centaines de points) calculée dans
  un fil à part que la page anime avec le vent, la marche et la main.
- Gonfler un coussin ou une manche : contrainte de volume. Deux tissus emmêlés se séparent à vitesse plafonnée.
- Détacher une broderie blanche d'un denim : canal rouge et minimum des trois canaux, image agrandie trois fois, seuil doux.

## La physique des objets

- Un corps réveillé au milieu d'un petit pas doit recevoir ses valeurs de début de pas, sinon tout devient impossible (NaN).
- Un objet presque arrêté doit « coller », puis s'endormir après quelques secondes de calme.
- Une corde posée : le frottement dépend de l'appui.

## Une personne qui parle

- Base : un personnage Humanoit (humanoit.dev), licence Epic à faire accepter par Mongazi et à citer en pied de page.
- **La peau** : trois couleurs diffusent différemment (le rouge loin, le bleu près), pores dans le relief, reflet rugueux au
  minimum à 0,46 pour le décor, sinon visage de cire. Sous le nez et le menton, le corps se cache à lui-même la lumière :
  assombrir quand la normale regarde le sol, sinon un liseré brillant dessine un faux anneau.
- **Les yeux** : ombre des deux paupières sur le blanc, blanc jamais blanc, iris sombre, reflet de la pièce.
- **Les cheveux crépus** : étages de tranches. L'opacité d'un étage se calcule depuis la couverture finale voulue
  (`1 - (1 - A)^(k/n)`), les boucles se rassemblent en touffes, chaque mèche ondule en montant, et les étages glissent d'une
  fraction d'étage à chaque image : la reconstruction en fait une matière continue. Sinon : casque, aiguilles ou peigne.
- **La bouche** : la poche intérieure des lèvres traverse les dents quand la mâchoire s'ouvre ; l'écarter de quelques
  millimètres, sauf au bord des lèvres.
- **Les mains** : chaque doigt cherche le bois et s'arrête dessus ; deux mains, deux poses ; une ombre sous elles.
- **La voix** : une prise de synthèse par phrase, réécoutée par un modèle de transcription (qui donne aussi l'heure de chaque
  mot), puis les sons calés au centième. Une forme de lèvres par famille de sons. Un modèle peut avaler le premier mot d'une
  phrase courte : reformuler. Aucun nom de client dans les textes envoyés à un service.
- La voix se mixe à ses vrais volumes et se vérifie en retranscrivant le mélange avec la musique (qui baisse de 74 %).
- Le texte s'affiche toujours : panneau au comptoir, bulle si on la voit, sous-titre sinon. Il marche son coupé.
- Pendant que la voix se charge, elle prend son souffle (trois secondes au plus), puis parle ; une voix en retard est jetée.

## Le son sur iPhone

- Un `<audio>` ne se lance hors d'un geste que s'il a déjà joué une fois dans un geste.
- `navigator.audioSession.type = 'playback'` pour passer malgré le bouton silencieux.

## Le réseau de Cotonou

- Tout ce qui se télécharge se redemande trois ou quatre fois, y compris un module (`import('./x.js?' + n)` : le navigateur
  garde l'échec en mémoire). Une pièce qui manque ne bloque jamais la page : le catalogue simple marche sans la 3D.
