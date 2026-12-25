# -*- coding: utf-8 -*-
"""Les images fixes, prises dans la vraie scène : m-<service>(-hd).webp (sans 3D) et og-nebula.jpg (partage).   python affiches.py [service …|partage]   (servir.py 8811 allumé ; trois à la fois, sinon c'est long)"""
import io, os, sys
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); IMG = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../site/assets/images"); URL = "http://127.0.0.1:8811/"; SEULS = sys.argv[1:]
IDS = ["catalogue", "vitrine", "boutique", "evenement", "faire-part", "portfolio", "avis-google"]; T = "window.__sT=setTimeout;window.setTimeout=(f,t,...a)=>t===1e4?0:__sT(f,t,...a)"
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist"]); g = b.new_page(viewport={"width": 1800, "height": 1000}, device_scale_factor=2); g.add_init_script(T); g.goto(URL + "?f=2&bride=0"); g.wait_for_function("window.VOYAGE", timeout=60000)
    g.add_style_tag(content=".barre,.rail,.astre-b,.mot,.causerie{display:none!important}")
    for i, n in enumerate(IDS, 1):
        if SEULS and n not in SEULS: continue
        g.evaluate("async([i,k])=>{AVANTAGES.lire=()=>({k,main:true});await VOYAGE.charger(i);scrollTo({top:VOYAGE.ou(i,.5,0),behavior:'instant'});for(let q=0;q<400&&!VOYAGE.etat().arrive;q++)await new Promise(requestAnimationFrame);await new Promise(r=>__sT(r,3200))}", [i, {"faire-part": 2, "evenement": 1}.get(n, 0)])
        im = Image.open(io.BytesIO(g.screenshot(type="png", clip={"x": 728, "y": 90, "width": 1048, "height": 796}))).convert("RGB")
        for s, w, q in (("-hd", 2000, 80), ("", 1000, 82)): f = f"{IMG}/m-{n}{s}.webp"; im.resize((w, round(w * .76)), Image.LANCZOS).save(f, quality=q, method=6)
        print(n, os.path.getsize(f"{IMG}/m-{n}.webp") // 1024, os.path.getsize(f"{IMG}/m-{n}-hd.webp") // 1024, "Ko", flush=True)
    if not SEULS or "accueil" in SEULS:                                                     # le couloir de l'accueil, sans les textes ni les tuiles
        for s, w, h, tel in (("-t", 390, 844, True), ("", 1440, 860, False)):
            c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, is_mobile=tel, has_touch=tel); a = c.new_page(); a.add_init_script(T); a.goto(URL + "?f=2"); a.wait_for_function("window.VOYAGE", timeout=60000); a.add_style_tag(content=".barre,.rail,.astre-b,.mot,.dire{opacity:0!important}.mot{display:none}.emblemes{position:relative;left:3000px}"); a.evaluate("dispatchEvent(new Event('resize'))"); a.wait_for_timeout(3500)
            f = f"{IMG}/m-accueil{s}.webp"; Image.open(io.BytesIO(a.screenshot(type="png"))).convert("RGB").resize((780, 1688) if tel else (1920, 1147), Image.LANCZOS).save(f, quality=74, method=6); print("accueil" + s, os.path.getsize(f) // 1024, "Ko"); c.close()
    if SEULS and 'partage' not in SEULS: b.close(); sys.exit()
    g.close(); g = b.new_page(viewport={"width": 1200, "height": 630}, device_scale_factor=2); g.add_init_script(T); g.goto(URL + "?f=2"); g.wait_for_function("window.VOYAGE", timeout=60000); g.add_style_tag(content=".barre nav,.barre .bouton,.barre button,.astre-b,.mot{display:none!important}.dire{margin-top:26px!important}"); g.wait_for_timeout(3500)
    Image.open(io.BytesIO(g.screenshot(type="png"))).convert("RGB").resize((1200, 630), Image.LANCZOS).save(f"{IMG}/../og-nebula.jpg", quality=88, optimize=True, progressive=True); print("partage", os.path.getsize(f"{IMG}/../og-nebula.jpg") // 1024, "Ko"); b.close()
