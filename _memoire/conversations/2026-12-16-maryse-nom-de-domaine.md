# 2026-12-16 · MARYSE : son nom de domaine (Hostinger), le nom qui sert le mieux Google et les IA

Liens : [[clients/14-maryse/CONTEXT|dossier de Maryse]] · récit du matin : [[2026-12-16-maryse-deux-verres]] ·
technique : [[2026-12-16-choisir-et-verifier-un-nom-de-domaine]]

## La demande
Mongazi : « je veux pouvoir prendre un nom de domaine pour maryse avec hostinger », puis « lequel est plus puissant en terme
de référencement SEO et GEO ? ».

**Rien n'est acheté.** On attend le choix de Maryse et son accord sur le prix.

## Les noms vérifiés au registre (16/12, RDAP de Verisign : 404 = libre, 200 = pris)

| Nom | État |
|---|---|
| `marysebougies.com` | ✅ libre · **le conseil** |
| `lesdouceursdinterieur.com` | ✅ libre · l'autre choix proposé |
| `maryse-bougies.com` | ✅ libre |
| `bougiesmaryse.com` | ✅ libre |
| `lesdouceursdemaryse.com` | ✅ libre |
| `marysecotonou.com` | ✅ libre |
| `maryse.com` | ⛔ pris |
| `douceursdinterieur.com` | ⛔ pris |

⚠️ Les `.shop` et `.store` interrogés au même moment n'ont rien prouvé : la réponse venait d'un serveur RDAP qui n'est pas
celui de leur registre (404 et 403 sans valeur). Seul le `.com` a été mesuré pour de vrai.
⚠️ Un nom libre le 16/12 peut être pris le jour de l'achat : Hostinger le redit au moment de payer.

## Le conseil : `marysebougies.com`, et pourquoi
- **SEO** : le mot que les gens tapent (« bougies ») est dans l'adresse. Google ne classe plus un site sur son nom de
  domaine, mais ce mot aide un peu : un lien collé nu sur Facebook porte « bougies », et une adresse qui dit ce qu'on
  cherche se clique plus.
- **GEO** (réponses des IA) : une IA relie un nom à un métier. La même paire « Maryse + bougies » partout (site, adresse,
  Instagram, fiche Google) l'aide à comprendre qui elle est et à la citer.
- **Contre `lesdouceursdinterieur.com`** : expression courante de la déco, **déjà prise par quelqu'un d'autre en
  `douceursdinterieur.com`** (risque de confusion pour Google et les IA), longue, et l'apostrophe disparaît dans l'adresse.
- **Ce qui pèse bien plus que le nom**, dit à Mongazi : la fiche Google (Google Business Profile, il faut son adresse ou sa
  zone de livraison), les avis de vraies clientes, le `noindex` de l'aperçu à retirer à la mise en ligne (et vérifier que
  Cloudflare laisse passer Google et les robots d'IA), le même nom partout avec « Cotonou », des liens depuis ses réseaux.

## Le prix pour elle
Règle de Mongazi (21/11, jamais offert) : **30 000 F l'achat et le branchement, puis 20 000 F par an**. Le prix d'achat
chez Hostinger n'a pas été relevé : il s'affiche au panier.

## Le message à Maryse
Dans « À envoyer » de NEBULA Suivi (`nebula-apercus/prospects-jour/envois-2026-12-16-maryse-domaine.json`, poussé dans le
dépôt privé) : les deux noms, le prix, « Lequel vous plaît ? ».

## La marche à suivre donnée à Mongazi
Sur Hostinger : chercher le nom, 1 an, renouvellement automatique ; refuser hébergement, e-mail, créateur de site ; payer
depuis son compte (celui de graindesthetique.com et angyart.online) ; **cliquer le lien du mail de vérification** (sinon le
domaine est suspendu au bout de 15 jours).
Sur Cloudflare : « Ajouter un domaine », plan Free ; **supprimer les lignes importées qui visent la page d'attente de
Hostinger** (le piège d'angyart.online) ; recopier les 2 serveurs de noms dans Hostinger (Domaines → le nom → Serveurs de
noms) ; quelques minutes à 24 h. Puis « c'est fait » : je vérifie la délégation, et je le guide pour *Custom domains* du
projet `maryse` (racine + `www`), le `robots.txt` géré par Cloudflare à couper (AI Crawl Control), SPF et DMARC. Nos jetons
Cloudflare n'ont pas `Zone · DNS` : ces clics sont pour lui.

## Ce qui change le jour de la mise en ligne
La production `maryse.pages.dev` reste vide exprès (savons et parfums encore en exemple). Le nom n'affichera le site que le
jour où Maryse valide. Ce jour-là : déploiement sur `main`, retrait du `noindex`, nouvelle adresse dans `canonical` (dit
aujourd'hui `maryse.pages.dev`), `og:url` (dit aujourd'hui `apercu.maryse.pages.dev`), `og:image`, le JSON-LD, le sitemap,
`robots.txt`, `llms.txt` s'il existe, **l'affiche A4 et son QR** (qui mène aujourd'hui à `maryse.pages.dev`). On peut
acheter le nom et changer les serveurs de noms dès maintenant : la délégation prend du temps.

## Argent
Maryse : 50 000 F, 20 000 F payés le 12/12, 30 000 F à la livraison. Le domaine ferait 30 000 F de plus, puis 20 000 F par
an. Rien d'encaissé le 16/12.
