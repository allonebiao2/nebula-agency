# FORMULAIRE CLIENT & QUESTIONS DE CADRAGE

## 1. Le formulaire (entrée du skill)
Le formulaire `nebula-agency.online` fournit (exemple Saeir Thiam) :
- **Contact** : Nom, WhatsApp, Marque, Secteur, Ville
- **Projet** : Service demandé (souvent « Plusieurs services / besoin de conseils » → à clarifier), Couleurs, Logo (oui/à envoyer WA), Délai
- **Options cochées** : Boutons WhatsApp · Galerie photos · Musique d'ambiance · Affiche PDF A4 · Google Maps · Section avis
- **Description** : activité + slogan

> Le skill **parse** ces champs et en déduit un maximum **sans** reposer de questions inutiles.
> Un brief additionnel (vocal/texte) peut **redéfinir l'ampleur** (ex : groupe multi-pôles).

### 1 bis. Le nouveau questionnaire (vitrine v10, 2026-12-25)
Le message WhatsApp commence par **« NOUVELLE COMMANDE · NEBULA AGENCY »** (point médian, plus de tiret). Blocs, dans l'ordre :
présentation (nom, WhatsApp, commerce, ce qu'il vend, ville) · **JE COMMANDE** (services, prix, total) · **MON OBJECTIF** (ce qu'il
veut, ce qui le bloque, ce qui doit changer dans trois mois) · **MES CLIENTS** (qui, d'où ils viennent) · **CE QUE JE VOUDRAIS**
(ses mots, nombre de produits ou gestes, style, couleurs, plus, un modèle aimé) · **POUR DÉMARRER** (ce qu'il a déjà, ses pages,
pour quand, quand il règle la moitié, comment il nous a connus). Pour un événement ou un mariage : date, lieu, invités, entrée.
La phrase « Ce sera réussi si » et « Avec mes mots » sont à relire **avant** de choisir la direction. Source des questions :
`00-nebula-agency/v10/_outils/src/questions.js`.

## 2. Ce que SEUL le client peut fournir (à demander sur WhatsApp, en parallèle)
- Logo (idéalement 2 versions : claire/sombre, fond transparent)
- Photos produits/réalisations (par catégorie)
- **Adresse exacte + lien Google Maps**
- Avis clients réels + horaires
- Réseaux sociaux (Instagram / TikTok / Facebook…)
- **Confirmer le n° WhatsApp** avant câblage (règle absolue)
- Musique d'ambiance (piste libre de droits) — sinon pad synthétisé par défaut

## 3. Questions de cadrage au décideur (Mongazi) — AskUserQuestion
**Max 3-4 questions, recommandation en 1ʳᵉ position.** Modèles validés sur Djambar Team :

| Thème | Question | Options (déf. = 1ʳᵉ) |
|---|---|---|
| **Architecture** | Comment structurer le site ? | **Hub multi-pages (Recommandé)** / Page unique à ancres / Catalogue produits |
| **Périmètre** | Que faire des pôles/secteurs futurs ? | **Pages « Bientôt » élégantes (Recommandé)** / Juste mentionnés / Pages complètes maintenant |
| **Direction visuelle** | Quel style ? (dans la palette client) | **Luxe éditorial + verre léger (Recommandé)** / Effets intenses / Minimaliste |
| **Démarrage** | Démarrer maintenant ou attendre les assets ? | **Maintenant, placeholders pro (Recommandé)** / Attendre les vrais assets |
| **Mise en ligne** | Sous-domaine ? (si pas de domaine final) | proposer `marque.nebula-agency.online` ; sinon `*.pages.dev` provisoire |
| **Sauvegarde** | Commit + push ? | Oui commit+push / Oui commit seul / Pas encore |

## 4. Valeurs par défaut (si le client ne précise pas)
- **Service flou** → proposer le conseil (Vitrine vs Catalogue) et trancher avec le décideur.
- **Couleurs absentes** → palette grounded via `/ui-ux-pro-max`, cohérente avec le secteur.
- **Pas de logo** → wordmark typographique provisoire « à remplacer ».
- **Pas de photos** → motifs SVG / visuels libres de droits « à valider », remplacés ensuite.
- **Avis absents** → 3 exemples **marqués « à valider »** (jamais inventer de faux clients réels nommés sans le dire).
- **Délai « urgent »** → démarrage immédiat, placeholders pro, itération.

## 5. Détection d'ampleur (important)
Avant de coder, vérifier si le brief implique :
- une **marque ombrelle / groupe** (→ hub multi-pages, nom du groupe en tête) ;
- une **évolutivité** demandée (→ socle partagé, pages « Bientôt ») ;
- une **stratégie d'audience** (réseaux/événementiel qui ramènent au site).
