# -*- coding: utf-8 -*-
"""Prépare `_dist/`, le SEUL dossier publié du catalogue MARYSE (jamais le dossier entier : CONTEXT, outils et sources
n'en sortent pas). Ajoute `_headers` et `404.html` (sans elle, Cloudflare Pages sert l'accueil en 200 pour toute adresse).
    python _outils/distribuer.py
    puis : wrangler pages deploy _dist --project-name maryse --branch apercu|main --commit-dirty=true
⚡ Refait d'abord functions/_savoir.json (ce que la fonction serveur de la conseillère sait du catalogue) : wrangler
   publie le dossier functions/ avec _dist, la conseillère ne parle donc jamais d'un catalogue périmé.
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
SITE, DIST = ICI / "site", ICI / "_dist"
INTERDITS = (".py", ".md", ".psd", ".blend", ".env")

ENTETES = """/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000

/assets/*
  Cache-Control: public, max-age=3600
"""
# ⚠️ une heure, JAMAIS `immutable` : les images ne portent pas de ?v= (seuls le JS et le CSS en ont un)

PAGE_404 = """<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page introuvable · MARYSE</title><meta name="robots" content="noindex"><link rel="icon" href="/assets/images/favicon-192.png" type="image/png">
<style>@font-face{font-family:Gloock;src:url(/assets/fonts/gloock.woff2) format("woff2")}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#ebdec5;color:#2b1d14;font:16px/1.5 system-ui,sans-serif;text-align:center;padding:24px}
h1{font:clamp(44px,9vw,96px)/1 Gloock,Georgia,serif;letter-spacing:.18em;color:#7d5726;margin:0 0 12px}
a{display:inline-block;margin-top:20px;padding:14px 26px;border-radius:999px;background:linear-gradient(135deg,#ecd39c,#cfa25b 45%,#b0823e);color:#2b1d14;text-decoration:none;font-weight:600}</style>
</head><body><div><h1>MARYSE</h1><p>Cette page n'existe pas, mais les senteurs sont toutes là.</p><a href="/">Voir les produits</a></div></body></html>
"""

if __name__ == "__main__":
    if subprocess.call([sys.executable, str(ICI / "_outils" / "savoir.py")]):
        sys.exit("⛔ le savoir de la conseillère n'a pas pu être extrait du catalogue")
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(SITE, DIST)
    (DIST / "_headers").write_text(ENTETES, encoding="utf-8")
    (DIST / "404.html").write_text(PAGE_404, encoding="utf-8")
    fautes = [str(p.relative_to(DIST)) for p in DIST.rglob("*") if p.is_file() and p.suffix.lower() in INTERDITS]
    if fautes:
        print("⛔ fichiers qui ne doivent pas partir :", fautes); sys.exit(1)
    n = sum(1 for p in DIST.rglob("*") if p.is_file())
    poids = sum(p.stat().st_size for p in DIST.rglob("*") if p.is_file())
    print(f"_dist prêt : {n} fichiers, {poids / 1024 / 1024:.1f} Mo")
