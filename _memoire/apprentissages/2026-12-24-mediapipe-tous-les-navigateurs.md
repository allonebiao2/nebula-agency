# Suivre une main dans tous les navigateurs (MediaPipe) · 2026-12-24

La panne : sur l'iPhone d'une amie de Mongazi, le bouton « Main » de PCS. répondait « Votre téléphone n'arrive pas à
suivre la main », écrit par-dessus le prix et le bouton.

## Ce qui cassait
1. **Dans un ouvrier, MediaPipe choisit sa toile d'après le NOM du navigateur.** Safari avant la version 17, et Chrome sur
   iPhone à toutes les versions, tombent sur `document.createElement("canvas")`. Dans un ouvrier, `document` n'existe pas :
   échec à chaque fois. **Toujours donner la toile soi-même** (`canvas:` dans `createFromOptions`).
2. **Avant iOS 17, un ouvrier n'a pas WebGL.** On le teste AVANT de télécharger, puis la page prend le relais. L'ancienne
   page téléchargeait 22 Mo, échouait, et retéléchargeait 22 Mo.
3. **Aucun nouvel essai** : une seule coupure de réseau donnait ce message. Cloudflare Pages ne sait pas reprendre un
   fichier coupé (il répond 200 à un `Range`). D'où des morceaux de 2 Mo, cinq essais chacun, gardés en mémoire.
4. **Le message n'avait pas de fond** : prévu pour l'écran vide du suivi, il s'affichait au retour de la fiche.

## À reprendre partout
- ⛔ **MediaPipe envoie un relevé d'usage à Google** (`odml.pa.googleapis.com/v1/log`, toutes les 60 s et à la fermeture ;
  des durées, aucune image). Une page qui promet « rien n'est envoyé » doit le couper : `flush()` neutralisé dans
  `vision_bundle.mjs` par `essai_main.py`. Un contrôle court ne le voit pas : il faut rester plus d'une minute.
- **Le processeur ou la carte graphique, on mesure et on choisit.** Trois tours sur une main témoin (`_main/temoin.jpg`, photo
  CC0 « Left Hand of a Female Human », Wikimedia Commons) ; au-dessus de 160 ms, on passe à la
  carte graphique par `setOptions({ baseOptions: { delegate: 'GPU' } })` (même instance, le modèle reste chargé). Mesuré sur
  ce PC : Safari sans SIMD 593 ms contre 27 à 71, Firefox 1 500 contre 36. On ne la garde que si elle voit la même main au
  même endroit ; sinon retour au processeur. ⛔ Ne pas juger sur « elle n'a rien vu en 9 s » : la personne met du temps à
  montrer sa main. Une main dessinée n'est pas reconnue, il faut une vraie photo.
- **Le téléphone peut reprendre la carte graphique** (on part sur WhatsApp, on revient) : écouter `webglcontextlost` sur la
  toile du détecteur et rouvrir, sinon il ne verra plus jamais rien.
- **Une connexion lente n'est pas une coupure** : trois morceaux de front, et on ne coupe que si rien n'arrive nulle part en 20 s.
- **Les navigateurs d'Instagram, TikTok ou Facebook** bloquent souvent la caméra. On propose d'en sortir :
  `intent://…;package=com.android.chrome` sur Android, `x-safari-https://` sur iPhone (iOS 17 et après), et toujours « Copier le lien ».
- **Un échec donne un code** (`iOS 16.6 · page · …`) : une capture suffit alors pour savoir.

## Les pièges du banc
- Le WebKit de Playwright sous Windows n'a pas `OffscreenCanvas` : il passe toujours par la page.
- `timeout` de Git Bash reste parfois bloqué après la fin du programme : mettre un minuteur dans le script.
- Un seul navigateur de test à la fois : à deux, la 3D met plus de 40 s à s'ouvrir et donne de faux échecs.
- ⚠️ Aucun de ces bancs n'est un vrai iPhone : ils prouvent le chemin, pas la vitesse ni la mémoire du téléphone.

Code : `clients/15-private-clothing-store/_main/`. Contrôles : `_outils/qc_main_vieux.py`, `_outils/qc_main_moteurs.py`.
