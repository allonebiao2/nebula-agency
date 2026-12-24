# -*- coding: utf-8 -*-
"""L'écran de chargement, image par image : python conseil/seuil.py sortie.png LxH [Mo/s du réseau]   (débit simulé ; donne aussi les temps)"""
import sys, io, time
from playwright.sync_api import sync_playwright
from PIL import Image
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[2].split("x")); tel = W < 900; ims = []; deb = float(sys.argv[3]) if len(sys.argv) > 3 else 0
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": W, "height": H}, is_mobile=tel, has_touch=tel, locale="fr-FR"); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", (e.stack or str(e))[:400]))
    if deb: s = c.new_cdp_session(g); s.send("Network.enable"); s.send("Network.emulateNetworkConditions", {"offline": False, "latency": 150, "downloadThroughput": deb * 1048576, "uploadThroughput": 60000})
    g.goto("http://127.0.0.1:8811/", wait_until="commit"); t0 = time.time(); T = []
    g.evaluate("(()=>{const o=new MutationObserver(()=>{const s=document.querySelector('#seuil.ouvre');if(s&&!window.FINS){window.FINS=Math.round(performance.now())}});o.observe(document,{subtree:true,childList:true,attributes:true,attributeFilter:['class']})})()")
    while len(ims) < 12 and time.time() - t0 < 25:
        ims.append(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=82))).convert("RGB")); T.append(round(time.time() - t0, 1)); fini = g.evaluate("!document.querySelector('#seuil')")
        if fini: break
    g.wait_for_timeout(900); ims.append(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=82))).convert("RGB")); print("photos à", T, "· première peinture", g.evaluate("performance.getEntriesByType('paint').map(x=>Math.round(x.startTime))[0]"), "ms · le seuil s'ouvre à", g.evaluate("window.FINS"), "ms"); c.close(); n.close()
k = min(len(ims), 7 if tel else 3); P = Image.new("RGB", ((W + 6) * k, (H + 6) * -(-len(ims) // k)), "#333")
for i, x in enumerate(ims): P.paste(x, (i % k * (W + 6), i // k * (H + 6)))
P.save(sys.argv[1])
