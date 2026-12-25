# Une expérience 3D jouable (ni site, ni défilement, ni vidéo générée)

Appris le 25/12/2026 sur le client américain. Le code de référence est dans le dépôt privé des aperçus : `client-usa/experience/`
(lire d'abord le `CONTEXT.md` de `client-usa/`).

## D'où ça vient
La version du 24/12 (films Veo joués au défilement) a été jugée « bizarre » par Mongazi et par deux de ses amis. **Les vidéos générées
se voient, et les faire avancer au doigt les rend encore plus étranges.** La réponse : tout calculer en direct, et **faire faire un geste**
au visiteur au lieu de lui montrer un texte.

## Les idées qui ont porté
1. **Le lieu EST le logo.** Le toit du stade a exactement les tracés de l'emblème ; on ne le découvre que vu du ciel, à la fin.
   À chercher chez tout client dont le logo a une forme qui peut devenir une architecture.
2. **Une valeur = un geste.** Six valeurs, six gestes différents (attendre, passer, viser, contourner, respirer, frapper des mains).
   On ne lit pas « discipline », on la fait.
3. **Le visiteur change** : la caméra monte de la taille d'un enfant de 5 ans à celle d'un adulte. Personne ne le lit, tout le monde le sent.
4. **La demande arrive au plus fort** : le prénom s'écrit en géant dans le stade, et c'est ce même prénom qui part sur WhatsApp.
5. **Un souvenir à partager** : une image 1080 × 1920 au prénom de l'enfant, faite par la même scène 3D (`navigator.share({files})`,
   sinon l'image s'ouvre et on appuie longtemps).
6. **Personne n'est obligé de jouer.** Sans rien toucher, chaque geste se fait seul ; dès le deuxième, l'attente est divisée par deux
   (le temps de lire, lui, ne bouge pas). Toujours un bouton « Passer » et un accès direct à l'inscription.

## Les pièges techniques, et la parade
| Piège | Parade |
|---|---|
| iPhone en économie de batterie = 30 images par seconde imposées. Une finesse adaptative croit la carte trop faible et rend tout flou | si quatre baisses de finesse ne changent rien au rythme, on rend toute la finesse et on n'y touche plus |
| `renderer.compileAsync` prépare les mauvais programmes si la cible de rendu n'est pas posée avant (65 programmes au lieu de 35, page gelée) | poser la même cible de rendu qu'en vrai AVANT `compileAsync`, avec un délai maximal |
| Une police variable sans graisse appliquée devient filiforme | la réinstancier avec `fontTools` pour que son repli soit déjà gras (et plus légère) |
| Le clavier du téléphone cache la scène | `visualViewport` : la fiche se réduit au prénom et à l'âge, posée sur le clavier ; ignorer `resize` pendant ce temps |
| L'écran s'éteint quand on regarde sans toucher | `navigator.wakeLock` pendant le voyage, rendu à la fin |
| `decodeURIComponent` sur un lien mal recopié (`#100%`) arrête toute la page | toujours dans un `try` |
| `robots.txt` avec `Disallow: /` : Instagram et Messenger ne montrent plus l'aperçu du lien | laisser passer les robots, et servir `X-Robots-Tag: noindex` |
| Un `setTimeout` dans l'histoire ne suit ni la pause ni le temps simulé des contrôles | attendre avec l'horloge de l'histoire |

## Lien personnel et moniteur
- `adresse/#Prénom` : le lieu salue la personne. Ce qui suit `#` ne part jamais au serveur, donc rien de personnel ne circule.
- `adresse/#moniteur`, ouvert une fois sur le téléphone de Mongazi : la page se recharge seule à chaque nouvelle version
  (`version.txt` lu toutes les 15 s ; on n'accepte qu'une vraie version, jamais une page d'erreur).

## Contrôler une expérience de trois minutes en trente secondes
- La boucle réelle est arrêtée (un interrupteur exposé dans la console) et l'outil avance le temps lui-même (`pasDeTemps(1/60)`) ; les gestes, eux, sont de
  vrais gestes de doigt envoyés par Playwright, **ratés compris** (tir trop tôt, à côté, dans le mur, souffle relâché).
- Une part par minute au plus, sans lien entre elles, trois lancées ensemble.
- ⚠️ **Relire ses propres contrôles** : l'un d'eux finissait par `or True` et ne pouvait jamais échouer. Un contrôle qui ne peut pas être
  rouge ne vaut rien.
- ⚠️ Un essai sur une fiche « tout est visible » doit regarder **le centre du bouton** (`elementFromPoint`), dans les trois langues et sur
  huit tailles d'écran, téléphone couché compris.
