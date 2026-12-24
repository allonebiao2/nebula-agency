# -*- coding: utf-8 -*-
"""Photographie la conseillère : python conseil/voir.py sortie.png LxH  (bulle, panneau, question, parcours, univers, prix)"""
import sys, io, urllib.request
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[2].split("x")); tel = W < 900; ims = []
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": W, "height": H}, is_mobile=tel, has_touch=tel, locale="fr-FR"); g = c.new_page()
    g.on("pageerror", lambda e: print("ERREUR", (e.stack or str(e))[:500])); g.on("console", lambda m: print(m.type, m.text[:300]) if m.type == "error" else None)
    ph = lambda: ims.append(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=88))).convert("RGB")); at = lambda ms=650: g.wait_for_timeout(ms)
    def controle(nom): print(nom, g.evaluate("""()=>{const h=innerWidth,v=innerHeight,M=[];for(const e of document.querySelectorAll('#mot:not([hidden]),#causerie:not([hidden]),#conseillere,#causerie button,#causerie input,#mot button,.barre>*')){const r=e.getBoundingClientRect(),s=getComputedStyle(e);if(!r.width||s.display==='none')continue;const ds=e.closest('.puces,.fil');if(!ds&&(r.left<-1||r.right>h+1||r.top<-1||r.bottom>v+1))M.push('SORT '+(e.id||e.className)+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));if(e.matches('button,input,a')&&(r.height<43.5||r.width<43.5)&&!e.closest('.fil'))M.push('PETIT '+(e.className||e.id)+' '+Math.round(r.width)+'x'+Math.round(r.height));}return M.length?M:'ok'}"""))
    g.goto("http://127.0.0.1:8811/", wait_until="load"); g.wait_for_function("window.VOYAGE&&window.CONSEIL", timeout=45000); g.wait_for_selector("#mot.la", timeout=15000); at(); ph(); controle("bulle")
    g.click("#mot .puces button"); at(900); ph(); controle("parcours")
    g.fill("#demande", "je vends des bijoux, c'est combien et vous livrez quand ?"); g.press("#demande", "Enter"); at(900); ph(); controle("question")
    g.fill("#demande", "est ce que vous faites des piscines ?"); g.press("#demande", "Enter"); at(900); ph()
    g.click("#causerie header .fermer"); at(500); g.evaluate("CONSEIL.venir('mondes','boutique')"); g.evaluate("VOYAGE.aller(3)"); at(2600); g.evaluate("CONSEIL.venir('mondes','vitrine')"); at(800); ph(); controle("univers")
    g.evaluate("document.querySelector('#prix').scrollIntoView()"); at(1800); g.click("#conseillere"); at(900); ph(); controle("prix"); print(g.evaluate("CONSEIL.etat()"), g.evaluate("document.documentElement.scrollWidth"), W); c.close(); n.close()
k = 6 if tel else 3; P = Image.new("RGB", ((W + 8) * k, (H + 8) * -(-len(ims) // k)), "#000")
for i, x in enumerate(ims): P.paste(x, (i % k * (W + 8), i // k * (H + 8)))
P.save(sys.argv[1])
