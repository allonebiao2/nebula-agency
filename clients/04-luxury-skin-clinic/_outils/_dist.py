# -*- coding: utf-8 -*-
"""
_dist.py — prepare le dossier a publier.

    python _outils/_dist.py
    wrangler pages deploy _dist --project-name luxury-club-229

⚠️ POURQUOI CE SCRIPT EXISTE (2026-09-05). Le site se deployait avec `.`,
   c'est-a-dire TOUT le dossier client. Mesure faite ce jour-la sur le site en
   ligne :
     . https://luxuryclub229.com/CONTEXT.md          -> 200
     . https://luxuryclub229.com/assets/_inbox/...   -> 200
   Les notes internes du client (prix, decisions, « a valider ») et 7,2 Mo de
   photos sources brutes de Gloria etaient publiquement telechargeables, sans
   qu'aucune page ne les reference. Ce script ne publie que ce qui doit l'etre.

⚠️ UN DEPLOIEMENT PAGES EST UN INSTANTANE COMPLET : ce qui manque ici disparait
   du site. Les exclusions ci-dessous ont donc ete verifiees une par une —
   aucune page ni aucun script ne les reference (`grep` a 0).
"""
import io, os, shutil, sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(RACINE, "_dist")

# ce qui ne doit jamais partir en ligne
# (30/11) `_sources` : les originaux de la cliente (photos de patientes), JAMAIS en ligne. Oubli mesuré le 30/11 :
# le livrable était passé de 228 à 296 fichiers, et l'aperçu les a servis quelques minutes.
EXCLUS_RACINE = {"_dist", "_outils", "_vues", "_sources", "_maintenance", ".wrangler", ".git", ".impeccable",
                 ".gitignore", "CONTEXT.md",
                 # le devis « vitrine sur tablette » (2026-08-29) et son generateur
                 "_build_devis.py"}
EXCLUS_ASSETS = {"_inbox", "og-source"}
# ⚠️ UN DEVIS NE SE PUBLIE PAS (2026-09-11) : il porte un prix negocie avec la
#    cliente. Il est arrive dans ce dossier par une branche du telephone
#    (`devis-vitrine-tablette.html` a la racine, `assets/docs/Devis_*.pdf`) et
#    serait parti en ligne au deploiement suivant. Exclu par son nom, a tout niveau.
EXCLUS_PREFIXES = ("devis-", "Devis_")
# ⚠️ LES NOTES DE TRAVAIL NE SE PUBLIENT PAS (2026-11-26) : `REFONTE-26-11.md` (le chantier, ses prix, ses pièges)
#    serait parti en ligne comme `CONTEXT.md` l'avait fait. Règle générale : aucun .md de la racine ne part, sauf
#    `tarifs.md`, public par choix (il est écrit pour les agents d'IA, cf. _llms.py).
MD_PUBLICS = {"tarifs.md"}
# ⛔ ET DANS LES SOUS-DOSSIERS, AUCUN .md (2026-11-26) : `assets/docs/gloria-infos.md`, la fiche de collecte de la
#    cliente (son numéro, ce qui manquait, « à renseigner »), était servie publiquement depuis mai, comme le README
#    des témoignages. Seul `tarifs.md` de la racine part.


def note_interne(nom, racine=True):
    return nom.endswith(".md") and not (racine and nom in MD_PUBLICS)


def main():
    # ⛔ LE SITE EST EN MAINTENANCE (2026-11-26, Mongazi) : un livrable de production le rouvrirait sans le vouloir.
    if os.path.exists(os.path.join(RACINE, "MAINTENANCE.md")) and not ({"--apercu", "--rouvrir"} & set(sys.argv)):
        print("⛔ luxuryclub229.com est EN MAINTENANCE (voir MAINTENANCE.md).\n"
              "   --apercu  : livrable pour l'aperçu (wrangler ... --branch apercu), le site reste fermé ;\n"
              "   --rouvrir : seulement si Mongazi a décidé de rouvrir le site.")
        sys.exit(1)
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    os.makedirs(DIST)

    poids, fichiers = 0, 0
    for nom in sorted(os.listdir(RACINE)):
        if nom in EXCLUS_RACINE or nom.startswith(EXCLUS_PREFIXES) or note_interne(nom):
            continue
        src = os.path.join(RACINE, nom)
        dst = os.path.join(DIST, nom)
        if os.path.isdir(src):
            def ignore(dossier, noms):
                exclus = [n for n in noms if n.startswith(EXCLUS_PREFIXES) or note_interne(n, racine=False)]
                if os.path.abspath(dossier) == os.path.abspath(os.path.join(RACINE, "assets")):
                    exclus += [n for n in noms if n in EXCLUS_ASSETS]
                return exclus
            shutil.copytree(src, dst, ignore=ignore)
        else:
            shutil.copyfile(src, dst)

    for base, _, noms in os.walk(DIST):
        for n in noms:
            fichiers += 1
            poids += os.path.getsize(os.path.join(base, n))

    # verification : rien d'exclu ne doit avoir suivi
    fuites = []
    for base, dossiers, noms in os.walk(DIST):
        rel = os.path.relpath(base, DIST)
        for d in list(dossiers):
            if d in EXCLUS_RACINE or (rel == "assets" and d in EXCLUS_ASSETS):
                fuites.append(os.path.join(rel, d))
        for n in noms:
            if n in EXCLUS_RACINE or note_interne(n, racine=(rel == ".")):
                fuites.append(os.path.join(rel, n))
    if fuites:
        sys.exit("⛔ des fichiers exclus ont suivi : " + ", ".join(fuites))

    print("  _dist pret : %d fichiers, %.1f Mo" % (fichiers, poids / 1048576.0))
    print("  exclus : " + ", ".join(sorted(EXCLUS_RACINE | {"assets/" + e for e in EXCLUS_ASSETS})))
    print("  wrangler pages deploy _dist --project-name luxury-club-229")


if __name__ == "__main__":
    main()
