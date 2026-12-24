# -*- coding: utf-8 -*-
"""Les dix premières secondes, dans une vraie fenêtre : python conseil/debut.py LxH   liste les tâches de plus de 60 ms et ce qui les cause"""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[1].split("x")); tel = W < 900
with sync_playwright() as p:
    n = p.chromium.launch(headless=False, args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", f"--window-size={W + 20},{H + 120}", "--window-position=0,0"]); c = n.new_context(viewport={"width": W, "height": H}, device_scale_factor=2 if tel else 1, is_mobile=tel, has_touch=tel); g = c.new_page()
    g.add_init_script("window.LT=[];new PerformanceObserver(l=>{for(const e of l.getEntries())LT.push([Math.round(e.startTime),Math.round(e.duration),(e.scripts||[]).map(s=>(s.sourceURL||'').split('/').pop().split('?')[0]+':'+(s.sourceFunctionName||s.invoker||'').slice(0,50)+' '+Math.round(s.duration)+'ms').slice(0,3).join(' + ')])}).observe({type:'long-animation-frame',buffered:true});")
    g.goto("http://127.0.0.1:8811/"); g.wait_for_function("window.VOYAGE", timeout=60000); print("3D prête", g.evaluate("Math.round(performance.now())")); g.wait_for_timeout(11000)
    for x in g.evaluate("LT.filter(x=>x[1]>60)"): print(*x)
    print(g.evaluate("VOYAGE.etat()")); print(g.evaluate("performance.getEntriesByType('paint').map(x=>x.name+' '+Math.round(x.startTime))"), g.evaluate("performance.getEntriesByType('resource').filter(r=>r.startTime<1200).reduce((a,r)=>a+(r.encodedBodySize||0),0)/1024|0"), "Ko avant 1,2 s"); n.close()
