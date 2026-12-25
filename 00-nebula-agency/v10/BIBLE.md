# NEBULA v10 · « La vue éclatée » (25/12/2026)

La vitrine de NEBULA Agency. Demande de Mongazi (24 et 25/12) : « enlève le claymorphisme, rends ça professionnel, avec de la
profondeur, mais une profondeur différente ; les gens doivent comprendre les avantages et apprendre chacun des services ».

## La phrase
**Un site, ce sont des couches bien rangées. On les écarte, et on comprend pourquoi ça vend.** L'objet : **l'écran d'un vrai
client**, qui s'ouvre en quatre couches dans la profondeur. Une couche = un avantage expliqué. Pour passer au service suivant,
on **traverse l'écran**, qui se coupe en deux : tout va de devant vers derrière.

## Les sept services
Catalogue (Hillary) · Vitrine (Luxury Club) · Boutique 3D (INA) · Événement et Faire-part (modèles d'exemple) · Portfolio
(Angy Art) · Avis Google. Chacun : quatre onglets (`AVANTAGES`), « Je veux… », et **« Tout savoir »** (c'est quoi, ce que ça
change, ce qui est compris, pour qui, comment ça se passe, prix, vrai exemple).

Prix, délais, textes : **`_outils/services.json`, seule source**. Les couches sont photographiées depuis
`_outils/planches/ecrans.html` (`planches.py`) ; leurs places dans l'espace sont dans `src/mondes.js`.

## Le style
Nuit `#05070d`, encre `#eef1f8`, glace `#8fb4ff`, bleu `#4d7dff`. **Onest seule**. Pictos au trait (`pictos.py`), filets fins,
arrondis de 10 à 18 px, bouton principal ivoire, WhatsApp vert plat. Rien de bombé, pas d'or, pas de multicolore.

## Le questionnaire de commande (demande du 25/12)
Sept petits écrans, une vingtaine de questions, presque toutes à toucher : le choix, qui vous êtes, **votre objectif**, vos
clients, **ce que vous voulez**, le départ, l'envoi. Elles **changent selon le service**. Tout part sur WhatsApp, déjà écrit, sous
le titre « NOUVELLE COMMANDE · NEBULA AGENCY », et en double au Bureau. Le brouillon reste une semaine sur l'appareil du client.
**Changer une question : `_outils/src/questions.js`**, et rien d'autre. Le moteur : `src/commande.js`.
⚠️ Le Bureau garde les 1 800 premiers caractères (`server.py`, `create_site_lead`) ; WhatsApp reçoit tout.

## Ce que Mongazi a refusé (ne jamais y revenir)
- **le claymorphisme** (« trop enfantin », refusé deux fois) et **les boules** (« trop gamin ») ; le clair et **le multicolore** ; le déplacement latéral ;
- une page interminable au téléphone (32,7 écrans au départ, 14,2 aujourd'hui) ; les bruits de déplacement trop forts ;
- un site sans **écran de chargement** NEBULA dès le clic sur le lien ;
- « la conseillère » : elle s'appelle **Karaba**, « l'assistante de NEBULA Agency ».
- Refus de la maison : un humain en 3D stylisée, un faux client, un faux chiffre, le crème et la terre cuite.

## Karaba, l'assistante
Elle vient d'elle-même, elle parle, elle **écoute** et elle répond à tout.
1. **Ses fiches** (`_outils/conseil/savoir.py`, choisies par `src/cerveau.js`) : tout de suite, sans réseau, prix exacts.
2. **Le serveur** (`_outils/api/karaba.js`, chez Cloudflare sous `/api/*`) pour tout le reste, quand sa certitude est sous 0,5 :
   Gemma 4, puis Mistral s'il traîne, puis Gemini. Notes Wikipédia, météo de Cotonou, calculs faits par la machine.
3. **Le garde-fou `relire()`** : phrase par phrase, avant d'être dite. Un prix hors grille, un numéro, un lien, un cadeau,
   une promesse ou un déplacement ne sortent pas.
4. **L'oreille** (`src/oreille.js`) : la reconnaissance du navigateur ; sinon (iPhone, applis TikTok et Facebook) le micro
   enregistré puis transcrit. Elle réécoute seule ; un silence, « c'est tout » ou la croix l'arrêtent.
5. **La voix** : Deepgram « Agathe » partout, fiches et réponses libres (`python voix.py agathe --poser`). Le serveur ne dit
   que ses propres phrases (signées).

## Fabriquer (depuis `_outils/`)
`python page.py` · `python page_prix.py` · `python conseil/savoir.py` · `python api/faits.py` · `node construire.mjs` ·
`python distribuer.py`, puis, **depuis `v10/`** : `wrangler pages deploy _dist --project-name nebula-agency --branch apercu`
(`main` = production). ⚠️ C'est dans `v10/` qu'est `wrangler.toml` : lancé d'ailleurs, Karaba n'a plus d'intelligence.
🟢 En ligne depuis le 24/12/2026, nouveau style le 25/12, les deux clés sont posées. Après chaque publication : comparer les fichiers servis à ceux du PC, puis `python scripts/purger.py agence` si l'un diffère.
⚠️ L'IA gratuite de Cloudflare s'arrête à 10 000 unités par jour (nos essais la vident) : les secours sont Deepgram pour l'oreille, deux Gemini pour les réponses.
⚠️ Changer `version` dans `services.json` à chaque publication (les fichiers sont gardés un an par les téléphones).
Hors de git : `_brut/`, `node_modules/`, musique, bruitages et voix (`sons.py`, `voix.py`).

## Contrôler (un par un ; navigateur de test sur 9333, `servir.py` et `node api/ici.mjs 8812` ouverts)
`node conseil/banc.mjs` (222 questions) · `qc.py page liens telephone ordinateur sans3d conseil` (plus de 200) · `qc.py commande reprise` (le questionnaire, service par service) ·
`conseil/micro_qc.py android musique iphone muet refus libre` (34) · `conseil/voix_qc.py` · `conseil/bruits_qc.py` ·
`node api/essai.mjs` (questions sans rapport) · `fluidite.py 412x915 30` puis `1440x860 30`, seules, rien d'autre d'ouvert.
⚠️ Une vidéo qui joue sur le PC prend tout le processeur : les mesures sont alors fausses (`cpu` d'abord).
⚠️ **Jamais `img.decode()` pour une texture dans Chrome** : il passe après l'animation (jusqu'à 12 s pour une image). `fetch` puis `createImageBitmap` (`src/feuilles.js`).
⚠️ Le navigateur de test gonfle jusqu'à 3 Go au fil des contrôles et fausse tout : le relancer.

## Budget
Premier écran sous 320 Ko (197 aujourd'hui), 60 images par seconde sur l'Intel HD 5500.
