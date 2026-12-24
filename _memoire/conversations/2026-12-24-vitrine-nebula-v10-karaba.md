# 24/12/2026 · La vitrine NEBULA v10 et Karaba

**Où** : `00-nebula-agency/v10/` (tout est expliqué dans son `BIBLE.md`). **État : fini en local, PAS en ligne.** Le site
actuel (v9) reste servi sur www.nebula-agency.online.

## Ce que Mongazi a demandé, dans l'ordre
1. De la 3D immersive, chaque service dans son univers, vendre directement, impressionner.
2. Plus de claymorphisme (« enfantin »), du verre et de la profondeur.
3. Une assistante qui parle, voix de femme, qui vient d'elle-même. De vrais bruitages. Le côté spatial.
4. Plus de boules (« trop gamin »), on avance de devant vers derrière, on passe une porte ; sombre, l'espace profond, pas
   multicolore ; un formulaire plus beau ; moins long au téléphone.
5. Remettre l'écran de chargement NEBULA dès le clic sur le lien.
6. Elle doit **entendre**, répondre à **toutes** les questions, vendre par écrit et à voix haute. Elle s'appelle **Karaba**,
   « l'assistante de NEBULA Agency », pas « la conseillère ».

## Ce qui est fait
- Voyage 3D : sept mondes derrière sept portes, verre, espace profond, écran de chargement avec une vraie progression.
- Karaba : 73 sujets et 28 métiers dits tout de suite ; le reste par une IA gratuite chez Cloudflare (Gemma 4, Mistral en
  second, Gemini en secours) avec un garde-fou qui bloque tout prix hors grille ; conversation à voix haute.
- Contrôles : 187 sur la page, 34 sur la conversation, 222 questions, tous verts. Premier écran 197 Ko. Fluidité : 58 images
  par seconde au téléphone, 55 à 58 sur ordinateur.

## Décisions
- **Hybride** : les fiches d'abord (instantanées, prix exacts), le serveur seulement quand elles ne savent pas.
- **Une seule voix partout** : Agathe (Deepgram, sur le crédit offert). Alimata (ElevenLabs) demanderait d'environ 2 $ de recharge,
  à Mongazi de choisir.
- Gemma 4 choisi après un duel : il vend le mieux en français. Mistral inventait des démarches, Gemini gratuit est souvent saturé.

## Ce qui attend Mongazi
- Son accord pour publier l'aperçu (et poser les deux clés chez Cloudflare), puis pour la mise en ligne.
- Essayer le micro sur un vrai iPhone et un vrai Android : ici, il a été essayé avec un faux micro et une vraie voix.
- Savoir que « Karaba » est aussi la sorcière de *Kirikou*, et proche de sa marque KARABA Finance.
