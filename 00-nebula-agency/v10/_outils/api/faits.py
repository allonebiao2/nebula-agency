# -*- coding: utf-8 -*-
"""Les faits que Karaba a le droit de dire, tirés de services.json (aucun prix recopié à la main) :  python api/faits.py  →  api/faits.json"""
import json, os
ICI = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(os.path.join(ICI, "../services.json"), encoding="utf-8")); f = lambda n: f"{n:,}".replace(",", " ") + " F"; R = D["regles"]; S = D["services"]
offres = "\n".join(f"- {s['id']} : {s['nom'][0].lower() + s['nom'][1:]}, {'à partir de ' if s['des'] else ''}{f(s['prix'])}{', avec abonnement' if s['abo'] else ', sans abonnement'}. {s['pour']}. {s['phrase']} {s['texte']} Compris : {', '.join(s['faits'])}." for s in S)
regles = "\n".join(["Quand choisir : il vend des produits, le catalogue ; il vend un service (salon, hôtel, clinique, école, garage), la vitrine ; il veut qu'on marche dans son magasin, la boutique ; un artiste ou un créateur, le portfolio ; une fête, l'événement ; un mariage, le faire-part ; un commerce qui reçoit du monde et veut des avis, l'avis Google.",
    f"Abonnement : {D['abonnement']}, pour l'hébergement, la sécurité et tous les changements de prix, de textes et de photos.", f"Nom de domaine en option : {f(D['domaine']['prix'])}, puis {f(D['domaine']['an'])} par an. Sans lui, une adresse gratuite." if "an" in D["domaine"] else f"Nom de domaine : {json.dumps(D['domaine'], ensure_ascii=False)}",
    "Paiement par Mobile Money, en deux fois : la moitié pour démarrer, l'autre moitié quand c'est en ligne.", "Délai : 48 heures une fois les photos et le premier paiement reçus ; la boutique et l'événement, la date se fixe ensemble.",
    "Tout se fait à distance, sur WhatsApp : le client envoie ses photos, ses produits et ses prix, NEBULA fabrique, il valide avant la mise en ligne. Ses clients n'installent aucune application.",
    "Vrais commerces déjà en ligne : " + ", ".join(f"{r[1]} ({r[2]})" if len(r) > 2 else r[1] for r in D["realisations"]) + "."])
P = {s["id"]: s["prix"] for s in S}; do = [v for v in D["domaine"].values() if isinstance(v, int)]; permis = sorted({*P.values(), *(p // 2 for p in P.values()), *do, *(p + d for p in P.values() for d in do[:1]), 20000, 5000, *[v for v in R.values() if isinstance(v, int) and v >= 1000]})
json.dump({"offres": offres, "regles": regles, "prix": P, "permis": permis}, open(os.path.join(ICI, "faits.json"), "w", encoding="utf-8", newline="\n"), ensure_ascii=False, indent=1)
if __name__ == "__main__": print(len(offres) + len(regles), "caractères ·", permis); print(regles)
