# -*- coding: utf-8 -*-
"""Le livrable de DANY CODE STUDIO : _dist/ = site/ et rien d'autre (jamais _sources/, ses originaux, ni CONTEXT.md).
    python _outils/qc.py && python _outils/distribuer.py
    wrangler pages deploy _dist --project-name danycode --branch main --commit-dirty=true"""
import os, shutil, sys
sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, dst = os.path.join(ICI, "site"), os.path.join(ICI, "_dist")
shutil.rmtree(dst, ignore_errors=True); shutil.copytree(src, dst)
n = sum(len(f) for _, _, f in os.walk(dst)); taille = sum(os.path.getsize(os.path.join(r, x)) for r, _, f in os.walk(dst) for x in f)
interdits = [x for r, _, f in os.walk(dst) for x in f if x.endswith((".md", ".py")) or "_sources" in r]
if interdits: sys.exit(f"⛔ fichiers privés dans _dist : {interdits}")
print(f"_dist : {n} fichiers, {taille / 1e6:.1f} Mo · ✅ prêt à déployer")
