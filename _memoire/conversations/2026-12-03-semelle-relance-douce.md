# 2026-12-03 · Semelle Dafrik : la relance du paiement, en douceur

## La situation
- Aperçu livré le 25/11 (https://semelle-dafrik.pages.dev), 40 000 F promis (2 × 20 000 F), offre -20 % jusqu'au 28/11.
- 01/12 : il devait payer, il a répondu qu'il allait revenir, qu'il n'avait pas oublié. Site mis en travaux le 01/12,
  **rouvert le 02/12** sur ordre de Mongazi. Toujours aucun retour le 03/12.

## Ce qui s'est passé
- Mongazi : « il faut qu'on trouve une façon de le relancer ».
- Première proposition (Claude) : demander une date (« Quel jour je note pour les 20 000 F ? »), l'argument des fêtes,
  une note vocale « le prix, le moment », puis « on continue, ou on s'arrête là ? ».
- Mongazi : **« C'est trop agressif »**.
- Version retenue, posée dans NEBULA Suivi (les trois premières retirées de la file) :
  1. **Jeu. 03/12 · 15 h** (ou ven. 04/12 · 9 h si le message du matin est parti) : prendre des nouvelles de lui et de
     la boutique, « votre site est prêt, il vous attend », « si c'est plus simple, on peut commencer avec 20 000 F »,
     « faites-moi signe quand ce sera le bon moment 🙏 ». Sans numéro MoMo (il l'a déjà).
  2. **Mar. 08/12 · 10 h**, seulement sans réponse : **note vocale** (prendre des nouvelles, le site est là, s'il veut
     changer quelque chose ou a besoin de temps, pas de souci).
  3. **Lun. 14/12 · 10 h**, seulement sans réponse : « bonne semaine, je garde votre site de côté, quand vous serez
     prêt je suis là ». Ensuite : dormant.
- S'il dit que le prix bloque : repli 25 000 F en une fois (règle du 25/11), seulement à ce moment-là.
- Le site reste ouvert ; ne le recouper que sur ordre de Mongazi (rollback vers `386e0c77`).

## Appris
- Un client qui a déjà dit oui et promis de revenir se relance **en douceur** : nouvelles, souplesse proposée, aucune
  date imposée, aucun ultimatum. La pression (échéance -20 %) reste pour le premier message de prix d'un prospect.
  Fiche mémoire : `feedback_relance-douce`.

## Fichiers
- `nebula-apercus/prospects-jour/relance-semelle-2026-12-03.json` (hors dépôt : il porte un numéro)
- Table `public.nebula_suivi_envois` (3 retirées, 3 ajoutées)
- `_memoire/EN-INSTANCE.md`, `_memoire/journal/2026-12-03-journal.md`, `nebula-cap/REPRENDRE-ICI.md`
