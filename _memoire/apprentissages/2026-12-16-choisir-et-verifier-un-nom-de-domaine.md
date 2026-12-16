# Choisir, vérifier et acheter un nom de domaine pour un client (Hostinger → Cloudflare Pages)

Né le 2026-12-16 avec Maryse (client 14) : [[2026-12-16-maryse-nom-de-domaine]].
Le branchement lui-même et ses pièges de zone : [[2026-09-10-angy-art-nom-de-domaine]].

## 1. Vérifier qu'un nom est libre, sans navigateur
Le registre répond en RDAP. Pour le `.com` :

```bash
curl -s -o /dev/null -w "%{http_code}" https://rdap.verisign.com/com/v1/domain/NOM.com
```

**404 = libre, 200 = pris.** Une boucle vérifie dix noms en deux secondes.
⚠️ **Chaque extension a son propre serveur RDAP** : le 16/12, `rdap.centralnic.com` interrogé pour `.shop` et `.store` a
rendu 404 et 403, ce qui ne prouve rien (`.shop` n'est pas chez CentralNic). Trouver le bon serveur dans la liste de l'IANA
(`https://data.iana.org/rdap/dns.json`) avant de conclure, ou laisser Hostinger le dire.
⚠️ Un nom libre aujourd'hui peut être pris demain : ne jamais promettre un nom au client avant l'achat.

## 2. Quel nom sert le mieux Google (SEO) et les IA (GEO)
- **Le nom de domaine pèse peu.** Google ne classe plus un site parce que son adresse contient le mot cherché. Mais un mot
  du métier dans l'adresse aide un peu : un lien collé nu porte ce mot, et l'adresse se clique plus.
- **Pour les IA, la règle est l'entité** : le même couple « nom + métier » (et la ville) partout, sur le site, l'adresse,
  les réseaux et la fiche Google. Une adresse « prénom + métier » (`marysebougies.com`) répète exactement ce couple.
- **Écarter** : une expression courante déjà prise par d'autres (confusion d'entité), un nom long, une apostrophe ou un
  accent qui disparaissent dans l'adresse (ce qu'on lit n'est plus ce qu'on tape).
- **Ce qui pèse vraiment** : la fiche Google Business Profile, les avis réels, un site ouvert aux moteurs (pas de
  `noindex`, robots d'IA laissés passer par Cloudflare), le même nom partout avec la ville, des liens depuis ses réseaux.

## 3. Acheter chez Hostinger (Mongazi, depuis son compte)
1. Chercher le nom, 1 an, renouvellement automatique activé.
2. Refuser hébergement, e-mail et créateur de site : on n'achète que le nom, le site reste chez Cloudflare Pages.
3. **Cliquer le lien du mail de vérification** : sans lui, le domaine est suspendu au bout de 15 jours.

## 4. Passer la zone chez Cloudflare
1. Cloudflare → « Ajouter un domaine » → plan Free.
2. ⚠️ **Supprimer les enregistrements importés qui visent la page d'attente de Hostinger** (un `A` et un `CNAME www`) :
   c'est ce qui faisait servir le parking à angyart.online alors que tout semblait branché.
3. Recopier les 2 serveurs de noms dans Hostinger (Domaines → le nom → Serveurs de noms). Quelques minutes à 24 h.
4. Puis les deux moitiés du branchement : *Custom domains* du projet Pages (racine + `www`) **et** l'enregistrement DNS vers
   `<projet>.pages.dev`. Couper le `robots.txt` géré (AI Crawl Control), poser SPF et DMARC si personne n'écrit depuis ce
   domaine. Nos jetons n'ont pas `Zone · DNS` : ces gestes se font dans le tableau de bord.

## 5. Le prix
**30 000 F l'achat et le branchement, puis 20 000 F par an**, jamais offert (Mongazi, 21/11), sauf exception décidée par lui.
