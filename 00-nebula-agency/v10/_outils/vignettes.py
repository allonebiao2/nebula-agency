# -*- coding: utf-8 -*-
"""Les vignettes tirées de la 3D, le logo, l'icône.   python vignettes.py [emblemes|mondes|marque]"""
import base64, io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ICI = os.path.dirname(os.path.abspath(__file__)); IM = os.path.join(ICI, "../site/assets/images"); quoi = sys.argv[1:] or ["emblemes", "mondes", "marque"]; P = {"marche": .8, "rue": .74, "boutique": .3, "fete": .98, "jardin": .8, "scene": .86, "comptoir": .97}
im = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).convert("RGBA")
def ecrire(x, n, q=84): p = os.path.join(IM, n); x.save(p, quality=q, method=6, alpha_quality=88); print(n, x.size, os.path.getsize(p) // 1024, "Ko")
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(); g.on("pageerror", lambda e: print("ERREUR", str(e)[:300])); g.goto("http://127.0.0.1:8811/photo"); g.wait_for_function("document.title=='pret'")
    if "emblemes" in quoi:
        for i in range(7): ecrire(im(g.evaluate(f"photo('e{i}',256)")), f"e{i}.webp")
        ecrire(im(g.evaluate("porte(440,600,.35)")), "porte.webp", 86); ecrire(im(g.evaluate("photo('bulle',400,{monde:'marche'})")), "f1.webp"); ecrire(im(g.evaluate("photo('e0',400)")), "f3.webp")
    if "mondes" in quoi:
        for m, q in P.items(): ecrire(im(g.evaluate(f"scenette('{m}',{q},1000,760)")), f"m-{m}.webp", 80)
    n.close()
if "marque" in quoi:                                                                       # l'astre du logo, découpé dans sa silhouette (fond noir)
    import numpy as np; from scipy import ndimage as nd
    x = Image.open(os.path.join(ICI, "../../logo-nebula-agency.jpg")).convert("RGB").crop((455, 235, 1095, 545)); a = np.asarray(x).astype(float); m = nd.binary_closing(a.max(2) > 42, iterations=9, border_value=0); m = nd.binary_fill_holes(m); m = nd.binary_opening(m, iterations=3); e, k = nd.label(m); m = e == 1 + np.argmax(nd.sum(m, e, range(1, k + 1)))
    al = nd.gaussian_filter(nd.binary_erosion(m, iterations=1).astype(float), 1.1); l = Image.fromarray(np.dstack([np.clip(a * 1.08, 0, 255), al * 255]).astype("uint8"), "RGBA"); l = l.crop(l.getbbox()); print("astre", l.size)
    g = l.copy(); g.thumbnail((320, 320), Image.LANCZOS); ecrire(g, "logo.webp", 88); ecrire(l, "logo-grand.webp", 80)
    for t, nom, r in ((64, "favicon.png", 1), (180, "icone.png", .84)): f = Image.new("RGBA", (t, t), (0, 0, 0, 0) if t == 64 else (4, 6, 14, 255)); b = l.copy(); b.thumbnail((int(t * r),) * 2, Image.LANCZOS); f.alpha_composite(b, ((t - b.width) // 2, (t - b.height) // 2)); f.save(os.path.join(IM, nom), optimize=True)
