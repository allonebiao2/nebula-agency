# 2026-11-29/30 · CarEasy 229 : détourage net, plaques floutées, prix de Kanel, fluidité

**Client** : Kanel KOTY, CarEasy 229 (`clients/12-careasy-229/`). Vague A en ligne depuis le 29/11
(https://careasy229.pages.dev). **Tout le détail opérationnel et la science : `clients/12-careasy-229/CONTEXT.md`,
sections « 🔴 REPRENDRE ICI » et « La passe du 29/11 : l'idée et la science ».**

## Ce que Mongazi a demandé (ses mots)
- « je constate que le detourage n'est pas bon du tout, c'est pas correcte, il faut que ce soit nette et parfait au
  pire aller telecharger pour la voiture mieux detourer et parfait sur chrome sur la toile et la vitrine doit etre
  encore plus fluide et en 4K »
- « FLOUTES LES PLAQUE AUSSI »
- Les captures WhatsApp de Kanel : prix valables à Cotonou et Calavi (ailleurs, tarif à la demande) ; caution
  seulement sans chauffeur ; 13 prix (tableau dans le CONTEXT) ; « Ok tu as pris quel véhicule ».
- « CONTINU », puis, après le deuxième arrêt du lot : « je respecte mais mets tout en mémoire avec l'idée, la science
  etc., sauvegarde et je reprends à la lettre près ».

## Ce qui a été fait
1. **Plaques** : 75 photos passées par Gemini (une à la fois, modèles en relais), 45 plaques floutées de façon
   irréversible dans une copie des sources, 6 corrections à la main après lecture des planches. Outils
   `plaques.py`, `verifier_plaques.py`, données `_donnees/plaques.json` + `plaques-corrections.json`.
2. **Détourage BiRefNet** (Hugging Face, sans quota) avec nettoyage du masque, bord fondu et décontamination par blur
   fusion : outils `detourer_hd.py` + `birefnet_hf.py`. **26 vues sur 33 faites** (Range Rover en 2x, le reste en
   1x). Le lot a été **coupé deux fois par Claude Code faute de mémoire** pendant que la session attendait : il reste
   7 vues (RAV4 arrière, Camry ×2, Yaris ×4).
3. **Prix et règles de Kanel branchés** : flotte, fiche, réservation, services ; voitures « avec chauffeur
   seulement » ; liste « Aussi disponibles » pour les 9 véhicules sans photo d'extérieur.
4. **Fluidité** mesurée dans le vrai Chrome (Long Animation Frames) : mises en page forcées supprimées partout,
   textures décodées hors du fil principal, qualité adaptative à hystérésis. 26 → 36 i/s, pire image 1 216 → 317 ms.
   L'outil de mesure est gardé : `_outils/mesure-fluidite.js`.
5. **Réponse à Kanel** rédigée et donnée à Mongazi en lien wa.me.

## Ce qui n'est PAS fait
- Les 7 vues, la planche à regarder, `construire.py`, `distribuer.py`, les contrôles, la nouvelle mesure, **la
  publication**. ⚠️ En ligne, ce sont encore les images de la vague A : **plaques lisibles**.
- Le vrai 2x (« 4K ») pour toutes les vues : attend du quota ZeroGPU ou l'abonnement PRO (décision de Mongazi).

## Leçons
- Une tâche lourde en fond sur ce PC se fait couper quand la session est inactive et que la mémoire baisse :
  **une vue par appel, au premier plan**, Chrome fermé (mémoire `project_disque-pc`).
- Gemini se trompe sur une photo sur six pour les plaques : **toujours regarder les planches**.
- La fluidité se mesure par fonction (Long Animation Frames), jamais au jugé : c'est ce qui a désigné
  `surDefilement` (1 568 ms d'images longues à lui seul).
- Apprentissage réutilisable : `_memoire/apprentissages/2026-11-29-detourage-plaques-fluidite-3d.md`.
