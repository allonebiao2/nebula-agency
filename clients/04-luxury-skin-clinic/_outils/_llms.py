# -*- coding: utf-8 -*-
"""
_llms.py — les deux fichiers que lisent les machines.

    python _outils/_llms.py

Ce qu'ils sont, et pourquoi ils existent :

  /llms.txt    un resume du site en texte brut, pour qu'un assistant qui
               arrive sans contexte sache en dix lignes ce qu'est la maison,
               ce qu'elle vend et ou trouver le reste. (llmstxt.org)

  /tarifs.md   les onze soins et leurs prix, en markdown. Un agent qui compare
               des prestations pour quelqu'un ne rend pas une page, il lit un
               fichier. Un tarif enferme dans du JavaScript ou derriere un
               « nous consulter » est un tarif qui sort des comparaisons.

⚠️ LES DEUX SONT LUS DANS LES PAGES, jamais recopies. Le jour ou Gloria change
   un prix dans `luxury-skin-clinic.html`, on relance cette commande et les
   deux fichiers suivent. Un prix recopie est une deuxieme verite.

⛔ ON N'ECRIT QUE CE QUE LE SITE DIT. Pas d'adresse de rue (Gloria ne l'a
   jamais donnee), pas de note, pas d'avis, pas de delai invente.
"""
import io, os, re, sys, datetime

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DOMAINE = "https://luxuryclub229.com"
GROUPES = {"visage": "Soins du visage", "corps": "Soins du corps",
           "capillaires": "Soins capillaires", "complet": "L'expérience complète"}


def lire(p):
    return io.open(os.path.join(RACINE, p), encoding="utf-8").read()


def soins():
    src = lire("luxury-skin-clinic.html")
    i, j = src.find("const SERVICES=["), src.find("\n];", src.find("const SERVICES=["))
    out = []
    # ⚠️ `d:` est sur la LIGNE SUIVANTE de la fiche : une expression bornée à la
    #    ligne courante ne la voyait jamais, et les descriptions manquaient au
    #    fichier — or c'est la description qui rend une ligne citable.
    for m in re.finditer(r"\{g:'([^']+)',n:'([^']+)'.*?p:(\d+),.*?\n\s*d:\"([^\"]*)\"",
                         src[i:j], re.S):
        # (30/11) un soin à NIVEAUX (la Vitaminothérapie) : ses niveaux et leurs prix, jamais un prix aplati
        niv = re.search(r"niveaux:\[(.*?\])\]", m.group(0))
        out.append({"g": m.group(1), "n": m.group(2).replace("\\'", "'"),
                    "p": int(m.group(3)),
                    "niv": [(x, int(y)) for x, y in re.findall(r"\['([^']+)',(\d+)(?:,'[^']*')?\]", niv.group(1))] if niv else [],
                    "formules": bool(niv and re.search(r"\['[^']+',\d+,'", niv.group(1))),
                    "d": m.group(4).replace("\\'", "'")})
    return out


def questions():
    src = lire("luxury-skin-clinic.html")
    i, j = src.find('<section id="questions">'), 0
    if i < 0:
        return []
    j = src.find("</section>", i)
    return [(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", a)).strip(),
             re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", b)).strip())
            for a, b in re.findall(r"<summary>(.*?)</summary>\s*<p>(.*?)</p>", src[i:j], re.S)]


def fmt(n):
    return "{:,}".format(n).replace(",", " ")


def main():
    s = soins()
    q = questions()
    if len(s) < 5:
        sys.exit("seulement %d soins relevés : le format a bougé" % len(s))
    jour = datetime.date.today().isoformat()
    prix = sorted([x["p"] for x in s if x["p"] > 0] + [y for x in s for _, y in x["niv"]])

    # ------------------------------------------------------------ tarifs.md
    t = ["# Tarifs — Luxury Skin Clinic (Luxury Club 229)", "",
         "Clinique esthétique à Cotonou, Bénin. Tous les soins sont réalisés par",
         "Mme Sabrina, esthéticienne diplômée, sur rendez-vous.", "",
         "- Devise : FCFA (XOF)",
         "- Jours et horaires : du lundi au samedi, de 10h à 17h",
         "- Rendez-vous : 24 heures minimum à l'avance, aucun le jour même",
         "- Acompte : 5 100 FCFA, non remboursable, valide le créneau",
         "- Paiement de l'acompte : Mobile Money au 01 67 97 56 26, puis capture sur WhatsApp",
         "- Réservation : %s/luxury-skin-clinic#rdv-booking" % DOMAINE,
         "- Fourchette : %s à %s FCFA" % (fmt(prix[0]), fmt(prix[-1])), ""]
    for g, lab in GROUPES.items():
        liste = [x for x in s if x["g"] == g]
        if not liste:
            continue
        t += ["## " + lab, ""]
        for x in liste:
            t.append("### %s" % x["n"])
            if x["niv"]:
                quoi = ("la formule", "Formules") if x.get("formules") else ("le niveau", "Niveaux")
                t.append("- Prix : selon %s, de %s à %s FCFA" % (quoi[0], fmt(min(y for _, y in x["niv"])),
                                                                fmt(max(y for _, y in x["niv"]))))
                t.append("- %s : %s" % (quoi[1], " · ".join("%s : %s FCFA" % (n, fmt(y)) for n, y in x["niv"])))
            else:
                t.append("- Prix : %s FCFA" % fmt(x["p"]))
            if x["d"]:
                t.append("- Description : %s" % x["d"])
            t.append("")
    # l'harmonisation faciale : LUE dans le bloc harmo-donnees de sa page (les textes et prix de ses flyers)
    import json, re as _re
    hp = os.path.join(RACINE, "harmonisation-faciale.html")
    harmo = []
    if os.path.exists(hp):
        m = _re.search(r'<script id="harmo-donnees" type="application/json">(.*?)</script>',
                       io.open(hp, encoding="utf-8").read(), _re.S)
        harmo = json.loads(m.group(1)) if m else []
    if harmo:
        t += ["## Harmonisation faciale (cabinet de soins privés)", ""]
        for tech in harmo:
            t += ["### " + tech["nom"], "", tech["texte"], ""]
            for z in tech["zones"]:
                pz = ("de %s à %s FCFA" % (fmt(z["pMin"]), fmt(z["pMax"]))) if "pMin" in z else "%s FCFA" % fmt(z["p"])
                if z.get("forfait"):
                    pz += " la séance, ou %s FCFA le forfait de %d séances" % (fmt(z["forfait"]["p"]), z["forfait"]["seances"])
                t.append("- %s%s : %s" % (z["nom"], (" (%s)" % z["detail"]) if z.get("detail") else "", pz))
            if tech.get("note"):
                t += ["", tech["note"]]
            t.append("")
    t += ["---", "", "Dernière mise à jour : %s." % jour,
          "Source : %s/luxury-skin-clinic et %s/harmonisation-faciale" % (DOMAINE, DOMAINE), ""]
    io.open(os.path.join(RACINE, "tarifs.md"), "w", encoding="utf-8", newline="\n").write("\n".join(t))

    # ------------------------------------------------------------- llms.txt
    l = ["# Luxury Club 229", "",
         "> Maison de beauté à Cotonou, Bénin, réunissant trois marques :",
         "> **Luxury Skin Clinic** (clinique esthétique, soins en institut),",
         "> **INA Luxury** (cosmétiques et soins capillaires) et",
         "> l'**Harmonisation faciale** (cabinet de soins privés).", "",
         "Fondée et dirigée par Ahouangnimon Gloria. Les soins en institut sont",
         "réalisés par Mme Sabrina, esthéticienne diplômée en esthétique médicale",
         "et spécialiste en cosmétologie avancée. Les commandes et les",
         "réservations passent par WhatsApp (+229 01 67 97 56 26).", "",
         "## Les trois univers", "",
         "- [Luxury Skin Clinic](%s/luxury-skin-clinic) : %d soins en institut, de %s à %s FCFA — visage, corps et capillaires." % (DOMAINE, len(s), fmt(prix[0]), fmt(prix[-1])),
         "- [INA Luxury](%s/ina-luxury) : cosmétiques et soins capillaires, par famille (visage, corps, capillaires, enfant, lèvres, intime et bien-être) et par routine." % DOMAINE,
         "- [Harmonisation faciale](%s/harmonisation-faciale) : %s, %d zones du visage et leurs tarifs." % (DOMAINE, ", ".join(x["nom"] for x in harmo), sum(len(x["zones"]) for x in harmo)), "",
         "## Fichiers utiles", "",
         "- [Tarifs des soins](%s/tarifs.md) : les %d soins et leurs prix, en markdown." % (DOMAINE, len(s)),
         "- [Plan du site](%s/sitemap.xml)" % DOMAINE, ""]
    if q:
        l += ["## Questions fréquentes", ""]
        for a, b in q:
            l.append("### " + a)
            l += ["", b, ""]
    l += ["## Ce que ce site ne dit pas", "",
          "L'adresse exacte de l'institut n'est pas publiée : la clinique se situe",
          "à Cotonou, et le rendez-vous se confirme par WhatsApp. Le site ne",
          "publie aucun avis client ni aucune note.", "",
          "Dernière mise à jour : %s." % jour, ""]
    io.open(os.path.join(RACINE, "llms.txt"), "w", encoding="utf-8", newline="\n").write("\n".join(l))

    print("  tarifs.md : %d soins, de %s à %s FCFA" % (len(s), fmt(prix[0]), fmt(prix[-1])))
    print("  llms.txt  : 3 univers, %d questions reprises de la FAQ visible" % len(q))
    print("  ⚠️ à relancer après tout changement de tarif ou de FAQ.")


if __name__ == "__main__":
    main()
