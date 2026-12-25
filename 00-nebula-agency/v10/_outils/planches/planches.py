# -*- coding: utf-8 -*-
"""Photographie chaque couche des sept écrans (ecrans.html) sur fond vide, en deux finesses.   python planches.py [écran …]
→ site/assets/couches/<écran>-<couche>.webp (ordinateur), …-t.webp (téléphone), src/couches.json (leur place, en pixels de l'écran dessiné)"""
import io, json, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
import segno
sys.stdout.reconfigure(encoding="utf-8"); ICI = os.path.dirname(os.path.abspath(__file__)); DST = os.path.join(ICI, "../../site/assets/couches"); FICHE = os.path.join(ICI, "../src/couches.json"); os.makedirs(DST, exist_ok=True)
PLAN = json.load(open(FICHE, encoding="utf-8")) if os.path.exists(FICHE) else {}; seuls = sys.argv[1:]
def qr(u):
    m = [[int(bool(c)) for c in r] for r in segno.make(u, error="m").matrix]; n = len(m)
    return f"0 0 {n} {n}", '<path fill="#12182a" d="' + "".join(f"M{x} {y}h1.02v1.02h-1.02z" for y, r in enumerate(m) for x, c in enumerate(r) if c) + '"/>'
with sync_playwright() as p:
    b = p.chromium.launch(); total = 0
    for nom, K in (("p", 3), ("l", 2), ("c", 2.5)):                                         # portrait, large, composition : chacun assez fin pour un écran 4K
        g = b.new_page(viewport={"width": 1120, "height": 880}, device_scale_factor=K); g.goto("file:///" + os.path.join(ICI, "ecrans.html").replace("\\", "/")); g.add_style_tag(content="body{padding:0;width:1120px;display:block}.ecran{display:none;margin:60px}.ecran.la{display:block}"); g.evaluate("document.fonts.ready"); g.wait_for_timeout(300)
        for e in g.query_selector_all("[data-qr]"): v, d = qr(e.get_attribute("data-qr")); e.evaluate("(e,[v,d])=>{e.setAttribute('viewBox',v);e.innerHTML=d}", [v, d])
        for s in g.query_selector_all(f".ecran.{nom}"):
            i = s.get_attribute("id")
            if seuls and i not in seuls: continue
            g.evaluate("s=>{for(const e of document.querySelectorAll('.ecran'))e.classList.toggle('la',e===s)}", s); g.wait_for_timeout(120); R = s.bounding_box(); fiche = PLAN[i] = {"l": R["width"], "h": R["height"], "c": {}}
            for q in s.query_selector_all(":scope > [data-c]"):
                n, c = q.get_attribute("id"), int(q.get_attribute("data-c")); g.evaluate("([s,q])=>{for(const e of s.children)e.style.visibility=e===q?'visible':'hidden'}", [s, q])
                im = Image.open(io.BytesIO(g.screenshot(type="png", omit_background=True))).convert("RGBA"); m = im.getbbox(); m = (max(0, m[0] - 2), max(0, m[1] - 2), min(im.width, m[2] + 2), min(im.height, m[3] + 2)); im = im.crop(m)
                fiche["c"][n] = [c, *(round(x, 2) for x in (m[0] / K - R["x"], m[1] / K - R["y"], im.width / K, im.height / K))]
                opaque = im.getextrema()[3][0] == 255; f = os.path.join(DST, f"{i}-{n}.webp"); im.save(f, quality=88, alpha_quality=95, method=4, exact=False); t = im.resize((round(im.width * .56), round(im.height * .56)), Image.LANCZOS); ft = f[:-5] + "-t.webp"; t.save(ft, quality=84, alpha_quality=92, method=4)
                total += os.path.getsize(ft); print(i, n, im.size, os.path.getsize(f) // 1024, "Ko, téléphone", os.path.getsize(ft) // 1024, "Ko", flush=True)
            if nom != "c":                                                                    # l'écran entier, assemblé (accueil et images fixes) : le message WhatsApp reste dehors
                g.evaluate("s=>{for(const e of s.children)e.style.visibility=(e.dataset.c==='4'||s.id==='portfolio'&&e.dataset.c==='3')?'hidden':'visible'}", s); im = Image.open(io.BytesIO(g.screenshot(type="png", omit_background=True, clip={"x": R["x"], "y": R["y"], "width": R["width"], "height": R["height"]}))).convert("RGBA"); f = os.path.join(DST, f"{i}-entier.webp")
                im = im.resize((round(im.width * .75), round(im.height * .75)), Image.LANCZOS); im.save(f, quality=88, method=4); im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f[:-5] + "-t.webp", quality=84, method=4)
        g.close()
    b.close()
json.dump(PLAN, open(FICHE, "w", encoding="utf-8", newline="\n"), ensure_ascii=False, separators=(",", ":")); print("téléphone :", total // 1024, "Ko en tout")
