# NEBULA v10 · « Passer la porte » (24/12/2026)

La vitrine de NEBULA Agency. Demande de Mongazi : de la 3D immersive, chaque service dans son univers et visible tout de
suite, vendre directement, impressionner, faire comprendre chaque service.

## La phrase
**Un commerce, c'est une porte. NEBULA l'ouvre au milieu de l'espace, et on entre.** L'objet : **la porte**. On avance dans
l'espace profond, une porte s'ouvre, on la traverse, on est dans le monde du service. Tout va de devant vers derrière.

## Les sept mondes (chacun EXPLIQUE son service)
| Ordre | Service | Univers | Ce que le défilement montre |
|---|---|---|---|
| 1 | Catalogue 3D | le marché | les produits se rangent dans le téléphone, la commande part sur WhatsApp |
| 2 | Vitrine 3D | la rue | le rideau se lève, l'enseigne s'allume, les portes s'ouvrent |
| 3 | Boutique 3D | l'intérieur | on se déplace, on touche un produit, il tombe dans le panier |
| 4 | Événement | la fête | la scène monte, le compte à rebours tourne (vrai : le Nouvel An) |
| 5 | Faire-part | le jardin | l'enveloppe s'ouvre, la carte sort |
| 6 | Portfolio | la scène | le projecteur s'allume, les œuvres tournent |
| 7 | Avis Google | le comptoir | on scanne le chevalet, les cinq étoiles arrivent |

Prix, délais, textes : **`_outils/services.json`, seule source**. Rien n'est recopié ailleurs à la main.

## Ce que Mongazi a refusé (ne jamais y revenir)
- le claymorphisme et **les boules** (« trop gamin ») ; le clair et **le multicolore** ; le déplacement latéral ;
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
⚠️ Changer `version` dans `services.json` à chaque publication (les fichiers sont gardés un an par les téléphones).
Hors de git : `_brut/`, `node_modules/`, musique, bruitages et voix (`sons.py`, `voix.py`).

## Contrôler (un par un ; navigateur de test sur 9333, `servir.py` et `node api/ici.mjs 8812` ouverts)
`node conseil/banc.mjs` (222 questions) · `qc.py page liens telephone ordinateur sans3d conseil` (187) ·
`conseil/micro_qc.py android musique iphone muet refus libre` (34) · `conseil/voix_qc.py` · `conseil/bruits_qc.py` ·
`node api/essai.mjs` (questions sans rapport) · `fluidite.py 412x915 30` puis `1440x860 30`, seules, rien d'autre d'ouvert.
⚠️ Le navigateur de test gonfle jusqu'à 3 Go au fil des contrôles et fausse tout : le relancer.

## Budget
Premier écran sous 320 Ko (197 aujourd'hui), 60 images par seconde sur l'Intel HD 5500.
