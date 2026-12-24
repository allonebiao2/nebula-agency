# -*- coding: utf-8 -*-
"""Prépare `_dist/`, le SEUL dossier publié du catalogue PCS. (jamais le dossier entier : CONTEXT, outils et sources
n'en sortent pas). Ajoute `_headers` et `404.html` (sans elle, Cloudflare Pages sert l'accueil en 200 pour toute adresse).
    python _outils/distribuer.py
    puis : wrangler pages deploy _dist --project-name private-clothing-store --branch apercu --commit-dirty=true  (`main` seulement quand Eliézer a validé)
"""
import os
import shutil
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
<title>Page introuvable · Private Clothing Store</title><meta name="robots" content="noindex"><link rel="icon" href="/assets/images/favicon.svg" type="image/svg+xml">
<style>@font-face{font-family:Anybody;src:url(/assets/fonts/anybody.woff2) format("woff2");font-weight:100 900;font-stretch:50% 150%}
body{margin:0;min-height:100vh;display:grid;place-items:center;background:#0d0d0e;color:#f4f4f2;font:17px/1.5 system-ui,sans-serif;text-align:center;padding:24px}
h1{font:900 clamp(56px,17vw,190px)/.9 Anybody,Impact,sans-serif;color:#d40a1c;margin:0 0 18px}a{display:inline-block;margin-top:22px;padding:18px 32px;background:#d40a1c;color:#fff;text-decoration:none;font-weight:700}</style>
</head><body><div><h1>PCS.</h1><p>Ce cintre est vide. Les pièces sont au vestiaire.</p><a href="/">Aller au vestiaire</a></div></body></html>
"""

if __name__ == "__main__":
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
