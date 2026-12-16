# -*- coding: utf-8 -*-
"""
Ce que la fonction serveur de la conseillère sait du catalogue : functions/_savoir.json (14/12/2026).

Le catalogue (site/assets/js/catalogue.js) est la seule source des produits. La fonction serveur ne peut pas l'importer
tel quel (il importe medias.js avec un `?v=`, que l'empaqueteur ne résout pas) : on l'EXTRAIT ici, par Node, sans jamais
le recopier à la main. `distribuer.py` lance ce fichier à chaque publication, et `qc.py` vérifie que les deux concordent.

    python _outils/savoir.py
"""
import io
import json
import os
import re
import subprocess
import sys
import tempfile

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(ICI, "site", "assets", "js")
SORTIE = os.path.join(ICI, "functions", "_savoir.json")
CHAMPS = ["id", "famille", "forme", "exemple", "perso", "surDevis", "nom", "senteur", "couleur", "contenant", "contenance",
          "phrase", "prix", "trio", "notes",
          "verre", "formats"]      # les deux verres d'un parfum (16/12) : la conseillère les présente toujours

EXTRACTEUR = """
import { MAISON, PRODUITS } from "./catalogue.mjs";
const champs = %s;
const produits = PRODUITS.map((p) => Object.fromEntries(champs.filter((k) => p[k] !== undefined).map((k) => [k, p[k]])));
const { nom, ville, whatsapp, description } = MAISON;
process.stdout.write(JSON.stringify({ maison: { nom, ville, whatsapp, description }, produits }));
""" % json.dumps(CHAMPS)


def extraire():
    with tempfile.TemporaryDirectory() as d:
        for nom in ("catalogue", "medias"):
            t = io.open(os.path.join(JS, nom + ".js"), encoding="utf-8").read()
            t = re.sub(r'from "\./([a-z]+)\.js(\?v=[^"]*)?"', r'from "./\1.mjs"', t)
            io.open(os.path.join(d, nom + ".mjs"), "w", encoding="utf-8").write(t)
        io.open(os.path.join(d, "x.mjs"), "w", encoding="utf-8").write(EXTRACTEUR)
        r = subprocess.run(["node", os.path.join(d, "x.mjs")], capture_output=True, cwd=d)
        if r.returncode:
            sys.exit("⛔ extraction du catalogue impossible :\n" + r.stderr.decode("utf-8", "replace"))
        return json.loads(r.stdout.decode("utf-8"))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    data = extraire()
    os.makedirs(os.path.dirname(SORTIE), exist_ok=True)
    io.open(SORTIE, "w", encoding="utf-8", newline="\n").write(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    vendus = [p for p in data["produits"] if not p.get("exemple")]
    print(f"_savoir.json : {len(vendus)} produits vendus, {len(data['produits']) - len(vendus)} exemples")
