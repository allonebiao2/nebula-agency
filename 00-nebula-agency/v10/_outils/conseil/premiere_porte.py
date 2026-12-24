# -*- coding: utf-8 -*-
"""La première porte seule, dans une vraie fenêtre : python conseil/premiere_porte.py LxH ["css à essayer"]   trois passages, aller"""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[1].split("x")); tel = W < 900
with sync_playwright() as p:
    n = p.chromium.launch(headless=False, args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", f"--window-size={W + 20},{H + 120}", "--window-position=0,0"])
    for css in [""] + sys.argv[2:]:
        c = n.new_context(viewport={"width": W, "height": H}, device_scale_factor=2 if tel else 1, is_mobile=tel, has_touch=tel); g = c.new_page(); g.goto("http://127.0.0.1:8811/?f=1.1"); g.wait_for_function("window.VOYAGE && VOYAGE.etat().prets.length>=8", timeout=60000); css and g.add_style_tag(content=css); g.wait_for_timeout(1500)
        for k in range(3): print(repr(css[:50]), k, g.evaluate("""T=>new Promise(ok=>{const fin=VOYAGE.ou(1,0),t0=performance.now(),D=[];let a=t0;function f(t){const q=VOYAGE.etat().q;D.push([t-a,q]);a=t;const k=(t-t0)/T/1000;scrollTo({top:fin*k,behavior:'instant'});if(k<1)requestAnimationFrame(f);else{scrollTo(0,0);const r=(a,b)=>{const L=D.slice(2).filter(x=>x[1]>=a&&x[1]<b).map(x=>x[0]);return L.length?Math.round(1000*L.length/L.reduce((s,x)=>s+x,0))+' i/s, pire '+Math.round(Math.max(...L)):'-'};setTimeout(()=>ok(['accueil '+r(0,.02),'debut '+r(.02,.3),'milieu '+r(.3,.6),'fin '+r(.6,1)]),900)}}requestAnimationFrame(f)})""", 4))
        c.close()
    n.close()
