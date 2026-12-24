# -*- coding: utf-8 -*-
"""Photographie la page en ligne : python voir.py sortie.png LxH étape[:p[:q]] …   (étape 0 à 7, ou #ancre)"""
import sys, io, urllib.request
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8")
W, H = map(int, sys.argv[2].split("x")); ims = []; tel = W < 900
def ouvrir(p):
    # un navigateur déjà ouvert sur le port 9333 est repris : sur ce PC, en ouvrir un neuf prend plus d'une minute
    try: urllib.request.urlopen("http://127.0.0.1:9333/json/version", timeout=3).read(); return p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000)
    except OSError: return p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"])
with sync_playwright() as p:
    n = ouvrir(p); c = n.new_context(viewport={"width": W, "height": H}, device_scale_factor=1, is_mobile=tel, has_touch=tel, locale="fr-FR"); g = c.new_page()
    vu = set(); dire = lambda t: None if t in vu else (vu.add(t), print(t)); g.on("pageerror", lambda e: dire("ERREUR " + (e.stack or str(e))[:500])); g.on("console", lambda m: print(m.type, m.text[:700]) if m.type in ("error", "warning") and "ReadPixels" not in m.text else None); g.on("requestfailed", lambda r: print("RATÉ", r.url))
    g.goto("http://127.0.0.1:8811/", wait_until="load"); bes = sorted({min(7, int(a.split(":")[0]) + d) for a in sys.argv[3:] if a[0] != "#" for d in ((0, 1) if ":" in a else (0,))}); g.wait_for_function("window.VOYAGE", timeout=45000); g.evaluate("b=>b.forEach(i=>VOYAGE.charger?.(i))", bes); g.wait_for_function("b=>b.every(i=>VOYAGE.M[i].pret)", arg=bes, timeout=45000)
    for a in sys.argv[3:]:
        if a[0] == "#": g.evaluate("a=>{const [s,d]=a.split('+');const e=document.querySelector(s);scrollTo({top:e.getBoundingClientRect().top+scrollY+(+d||0),behavior:'instant'})}", a)
        else:
            x = (a.split(":") + ["0", "0"])[:3]; g.evaluate("([i,p,q])=>scrollTo({top:VOYAGE.ou(i,p,q),behavior:'instant'})", [int(x[0]), float(x[1]), float(x[2])])
        g.wait_for_function("VOYAGE.etat().arrive", timeout=9000); g.wait_for_timeout(700); e = g.evaluate("VOYAGE.etat()"); print(a, 'i', e['i'], 'p', round(e['p'], 2), 'q', round(e['q'], 2), 'images', e['compte']); ims.append(Image.open(io.BytesIO(g.screenshot(type="jpeg",quality=88))).convert("RGB"))
    print(g.evaluate("VOYAGE.etat()")); c.close(); n.close()
k = min(len(ims), 6 if tel else 2 if len(ims) < 5 else 3); l = -(-len(ims) // k); P = Image.new("RGB", (W * k + 8 * k, (H + 8) * l), "#000")
for i, x in enumerate(ims): P.paste(x, (i % k * (W + 8), i // k * (H + 8)))
P.save(sys.argv[1])
