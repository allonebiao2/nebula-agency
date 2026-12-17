# Des sons libres pour un client, et une écoute MESURÉE (2026-12-17, boutique 3D d'Olivia, vague V2)

## Où trouver des sons qu'on a le droit de livrer
- ⛔ **xeno-canto** (chants d'oiseaux) : tout ce qui concerne le Bénin, le Togo et le Ghana y est **« pas d'usage commercial »**
  (CC BY-NC-SA ou BY-NC-ND). Inutilisable pour un client, même offert.
- ✅ **Pixabay** (usage commercial, aucune mention) : il refuse les robots (403), mais **marche par le Chrome de Mongazi**.
  La page de recherche porte un JSON (`"results":[…]`) avec, pour chaque son, `sources.src` (le MP3 direct sur
  cdn.pixabay.com, que `curl` télécharge ensuite), `duration`, `isAiGenerated`, `isLowQuality`, l'auteur. Il n'a ni le
  bulbul des jardins ni la tourterelle maillée en bonne qualité ; il a de vrais tisserins, de petites motos qui passent,
  des pas sur terre, gravier et béton, des grincements de bois.
- 🟡 **VidoGrid** (studio vidéo, `vidogrid.ai`) : **Grok Imagine Video 1.5 est gratuit, 20 vidéos par jour**, jusqu'à
  1080p et 15 s, **avec le son** : une vidéo « cour de Cotonou au matin » donne une ambiance, dont on ne garde que la
  bande son. Conditions, art. 8.1 : on est propriétaire des résultats, usage commercial permis. Aussi 20 images gratuites
  par jour (Muse AI). ⚠️ **Une case Cloudflare « humain » à chaque vidéo**, que Claude n'a pas le droit de cocher : Mongazi
  la coche. ⚠️ **« Serveurs occupés » (503) aux heures de pointe** pour les comptes gratuits (17/12 au soir) : essayer le
  matin, entre 7 h et 11 h.
- WaveSpeed `mirelo-ai/sfx-1.6` (ambiances qui bouclent) : excellent, mais le solde était à 0,04 $.

## Fabriquer par le code ce qui manque
Le chant d'une espèce se fabrique d'après sa FORME (notes, hauteurs, rythme : le chevron du bulbul, le « ou-ou-OU-ou » de la
maillée, le trille descendant du milan), dans un travailleur pendant l'accueil, sans fichier. ⚠️ **Tout sec, il sonne
« dans la tête »** : un écho court (0,6 s, premiers rebonds des murs puis traîne qui s'assourdit) le pose dans la cour.

## Écouter en MESURANT
`nebula-apercus/we-are-everyone/boutique/enregistrer.py` enregistre ce qu'un visiteur ENTEND, le vrai moteur en temps réel :
un `add_init_script` double chaque branchement vers `AudioDestinationNode` vers un `MediaStreamDestination`, et un
`MediaRecorder` l'enregistre pendant une visite scriptée (`__aller`). On en tire : les compteurs (ce qui a sonné), la
crête, la sonie par seconde, l'équilibre des bandes, un spectrogramme, et un MP3 que Mongazi écoute au casque.
Mesuré ainsi : les oiseaux étaient au niveau du froissement des feuilles, 10 cris de martinets en 46 s un matin (trop),
6 motos (trop pour une ruelle de sable). Réglé, puis réenregistré.

## Découper des prises en un fichier par famille
Les morceaux (pas, passages, grincements) sont séparés par du **silence pur** dans un seul MP3 ; la page les retrouve en
lisant le silence (blocs de 10 ms sous 0,0012). Aucune table de positions, et le retard d'encodage du MP3 ne gêne pas.
