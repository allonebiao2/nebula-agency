# -*- coding: utf-8 -*-
"""Prépare le dossier à publier : python distribuer.py → v10/_dist   (un déploiement Cloudflare est un instantané complet : ce qui manque ici disparaît du site)"""
import os, shutil, sys, re, json, subprocess
sys.stdout.reconfigure(encoding="utf-8"); ICI = os.path.dirname(os.path.abspath(__file__)); V10 = os.path.dirname(ICI); SITE = os.path.join(V10, "site"); DST = os.path.join(V10, "_dist"); ANC = os.path.join(V10, "..")
K = json.load(open(os.path.join(SITE, "assets/js/savoir.json"), encoding="utf-8")); il = lambda *p: os.path.exists(os.path.join(SITE, *p))
manque = [x for x in ("assets/son/nebula.mp3", "assets/son/fx.mp3", "assets/og-nebula.jpg", "assets/images/logo-grand.webp", "assets/js/voyage.js", "assets/js/conseil.js", "prix-site-web-benin.html", "sitemap.xml") if not il(x)] + [k for k in K["voix"] if not k or not il("assets/voix", k + ".mp3")]
if manque: sys.exit(f"⛔ il manque {len(manque)} fichiers (musique, bruitages et voix ne sont pas dans git : sons.py, voix.py) : {manque[:5]}")
shutil.rmtree(DST, ignore_errors=True); shutil.copytree(SITE, DST, ignore=shutil.ignore_patterns("essai*", "photo.html", "photo.js", "*.map", "_*")); servis = {k + ".mp3" for k in K["voix"]}
for f in os.listdir(os.path.join(DST, "assets/voix")): f in servis or os.remove(os.path.join(DST, "assets/voix", f))
shutil.copy(os.path.join(ANC, "public/robots.txt"), DST); shutil.copytree(os.path.join(ANC, "affiliation"), os.path.join(DST, "affiliation"))
open(os.path.join(DST, "_headers"), "w", encoding="utf-8", newline="\n").write("""/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: SAMEORIGIN
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=31536000
  Permissions-Policy: camera=(), geolocation=(), microphone=(self)
/assets/*
  Cache-Control: public, max-age=31536000, immutable
/assets/og-nebula.jpg
  ! Cache-Control
  Cache-Control: public, max-age=86400
/*.md
  Content-Type: text/plain; charset=utf-8
""")
# la porte de Karaba : seules les adresses /api/* passent par le serveur, le reste est servi tel quel et gratuitement
subprocess.run(["node", "--input-type=module", "-e", "import{build}from'esbuild';await build({entryPoints:['api/porte.js'],bundle:true,format:'esm',minify:true,target:'es2022',outfile:'../_dist/_worker.js',loader:{'.json':'json'},logLevel:'warning'})"], cwd=ICI, check=True)
json.dump({"version": 1, "include": ["/api/*"], "exclude": []}, open(os.path.join(DST, "_routes.json"), "w")); W = open(os.path.join(DST, "_worker.js"), encoding="utf-8").read()
for f in ("deepgram.env", "gemini.env", "cloudflare.env"):
    for c in re.findall(r"=\s*[\"']?([^\"'\s]{16,})", open(os.path.join(V10, "../../secrets", f), encoding="utf-8").read()): assert c not in W, "une clé est dans _worker.js"
V = re.search(r"\?v=([0-9a-z]+)", open(os.path.join(DST, "index.html"), encoding="utf-8").read())[1]
open(os.path.join(DST, "404.html"), "w", encoding="utf-8", newline="\n").write(f'<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Cette porte ne mène nulle part · NEBULA Agency</title><link rel="stylesheet" href="/assets/app.css?v={V}"></head><body><main style="min-height:100svh;display:grid;place-content:center;justify-items:center;gap:22px;padding:24px;text-align:center"><img src="/assets/images/logo.webp?v={V}" width="160" height="77" alt=""><h1 style="font-size:clamp(30px,8vw,54px)">Cette porte ne mène nulle part.</h1><p>La page a changé d\'adresse, ou elle n\'existe plus.</p><a class="bouton fort" href="/">Revenir à l\'accueil</a></main></body></html>')
L = [os.path.join(r, f) for r, _, F in os.walk(DST) for f in F]; print(len(L), "fichiers,", sum(map(os.path.getsize, L)) // 1024, "Ko, version", V)
