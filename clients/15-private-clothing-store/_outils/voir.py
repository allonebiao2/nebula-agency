# -*- coding: utf-8 -*-
"""Captures du vestiaire : python voir.py 390|1440 sortie.jpg etape [etape...]   (etape = nom ci-dessous, ou un défilement en écrans : 1.1)"""
import io, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image
from playwright.sync_api import sync_playwright
L = int(sys.argv[1]); H = {320: 568, 844: 390, 1920: 1080}.get(L, 844 if L < 900 else 900); ET = sys.argv[3:]
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); c = n.new_context(viewport={"width": L, "height": H}, has_touch=L < 900, is_mobile=L < 900, device_scale_factor=1)
    g = c.new_page(); er = []; g.on("console", lambda m: er.append(m.text[:300]) if m.type in ("error", "warning") and "GPU stall" not in m.text else None); g.on("pageerror", lambda e: er.append("ERREUR " + str(e)[:300]))
    t = time.time(); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S || !document.querySelector('#scene')", timeout=45000); print("prêt", round(time.time() - t, 1), "s", g.evaluate("(()=>{const c=S.r.getContext(),e=c.getExtension('WEBGL_debug_renderer_info');return c.getParameter(e.UNMASKED_RENDERER_WEBGL)})()"))
    # le temps de la 3D est avancé à la main : la capture ne dépend pas de la vitesse du PC
    av = lambda k: g.evaluate("n => S.avancer(n)", k); g.wait_for_timeout(1300); av(45); ims = []
    def prise(): av(1); ims.append(Image.open(io.BytesIO(g.screenshot(timeout=20000))).convert("RGB"))
    for e in ET:
        if e == "entree": prise()
        elif e == "chute": g.evaluate("S.entrer()"); av(9); prise(); av(45)
        elif e in ("vet", "acc"): g.evaluate("i => document.querySelectorAll('#rayons button')[i].click()", 0 if e == "vet" else 2); av(40); g.wait_for_timeout(600); prise(); g.evaluate("document.querySelectorAll('#rayons button')[1].click()"); av(35)
        elif e == "elan": g.evaluate("S.rail.v = 6; S.rail.x = -.2"); av(6); prise(); av(60)
        elif e == "nuit": g.evaluate("document.querySelector('#tirette').click()"); g.wait_for_timeout(560); av(17); prise(); av(30); g.wait_for_timeout(600); prise()
        elif e == "jour": g.evaluate("document.querySelector('#tirette').click()"); g.wait_for_timeout(560); av(45)
        elif e == "fiche": g.evaluate("document.querySelector('#infos [data-fiche]').click()"); av(50); g.wait_for_timeout(900); g.evaluate("document.querySelector('.pilules button')?.click()"); g.wait_for_timeout(500); av(20); prise(); g.evaluate("document.querySelector('#raccrocher').click()"); av(40); g.wait_for_timeout(700)
        elif e.startswith("sac"): g.evaluate("() => { S.auSac(document.querySelector('#ouvrir-sac').getBoundingClientRect()); }"); [(av(int(k)), prise()) for k in e[3:].split("+")]; av(60)
        elif e == "tiroir": g.evaluate("document.querySelector('#ouvrir-sac').click()"); g.wait_for_timeout(1100); prise(); g.evaluate("document.querySelector('#fermer-sac').click()"); g.wait_for_timeout(700)
        elif e.startswith("salle"): g.evaluate("i => document.querySelectorAll('#rayons button')[i].click()", int(e[5:])); av(70); g.wait_for_timeout(500); prise()
        elif e.startswith("porte"): g.evaluate("k => { const p = document.querySelector('#portes'), n = document.querySelectorAll('.face').length; scrollTo(0, p.offsetTop + (p.offsetHeight - innerHeight) * k / (n - 1)); }", int(e[5:])); g.wait_for_timeout(1100); prise()
        elif e.startswith("#"): g.evaluate("([s, d]) => scrollTo(0, document.querySelector(s).getBoundingClientRect().top + scrollY + d * innerHeight)", [e.split("+")[0], float((e.split("+") + ["0"])[1])]); g.wait_for_timeout(1200); prise()
        elif e.startswith("paire"): g.evaluate("i => window.dispatchEvent(new CustomEvent('essai', { detail: i }))", int(e[5:])); av(30); g.evaluate("S.prete(S.actif)"); av(90); g.wait_for_timeout(300); prise()
        elif e == "prete": g.evaluate("S.prete(S.actif)"); [(av(k), prise()) for k in (1, 3, 5, 40)] # la 3D prend la place de l'image d'attente
        elif e == "haut": g.evaluate("scrollTo(0, 0)"); g.evaluate("() => { S.etat.tour = S.etat.tourL = 0; }"); g.wait_for_timeout(300); av(30)
        else: g.evaluate("y => scrollTo(0, y * innerHeight)", float(e)); g.wait_for_timeout(250); g.evaluate("() => { S.etat.tourL = S.etat.tour }"); av(20); g.wait_for_timeout(950); prise()
    print("débordement", g.evaluate("document.documentElement.scrollWidth - innerWidth"), "· appels", g.evaluate("S.r.info.render.calls"), "· triangles", g.evaluate("S.r.info.render.triangles")); print(*dict.fromkeys(er), sep="\n"); n.close()
w = min(L, 900) if L != 1440 else 900; h = round(H * w / L); cols = 5 if L < 500 else 2; W = Image.new("RGB", (w * min(cols, len(ims)), h * -(-len(ims) // cols)))
for i, im in enumerate(ims): W.paste(im.resize((w, h), Image.LANCZOS), ((i % cols) * w, (i // cols) * h))
W.save(sys.argv[2], quality=86); print(W.size, round(time.time() - t), "s")
