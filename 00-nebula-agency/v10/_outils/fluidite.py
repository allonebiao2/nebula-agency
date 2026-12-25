# -*- coding: utf-8 -*-
"""Fluidité dans une VRAIE fenêtre : python fluidite.py LxH [secondes]   traverse tout le voyage au doigt, régulièrement."""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[1].split("x")); T = float(sys.argv[2]) if len(sys.argv) > 2 else 40; tel = W < 900
with sync_playwright() as p:
    n = p.chromium.launch(headless=False, args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", f"--window-size={W + 20},{H + 120}", "--window-position=0,0"]); c = n.new_context(viewport={"width": W, "height": H}, device_scale_factor=2 if tel else 1, is_mobile=tel, has_touch=tel); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", str(e)[:300]))
    g.goto("http://127.0.0.1:8811/" + (sys.argv[3] if len(sys.argv) > 3 else "")); g.wait_for_function("window.VOYAGE && VOYAGE.etat().prets.length>=(innerWidth<900?8:3)", timeout=60000); g.wait_for_timeout(1500)
    r = g.evaluate("""T=>new Promise(ok=>{const v=document.querySelector('#voyage'),fin=v.offsetHeight-innerHeight,t0=performance.now(),D=[];let a=t0;function f(t){const e=VOYAGE.etat();D.push([t-a,e.i,e.q,e.finesse,e.appels,e.triangles]);a=t;const k=(t-t0)/T/1000;scrollTo({top:fin*k,behavior:'instant'});k<1?requestAnimationFrame(f):ok(D)}requestAnimationFrame(f)})""", T); n.close()
r = r[3:]; g = lambda L: (1000 * len(L) / sum(x[0] for x in L), sorted(x[0] for x in L)[int(len(L) * .95)], max(x[0] for x in L))
print(f"tout : {g(r)[0]:.1f} i/s · 95 % sous {g(r)[1]:.0f} ms · pire {g(r)[2]:.0f} ms · finesse finale {r[-1][3]:.2f}")
for i in range(8):
    for nom, L in (("monde", [x for x in r if x[1] == i and x[2] < .05]), ("passage", [x for x in r if x[1] == i and x[2] >= .05])):
        if len(L) > 5: a = g(L); print(i, nom, f"{a[0]:.1f} i/s · 95 % {a[1]:.0f} · pire {a[2]:.0f} · {L[len(L) // 2][4]} dessins · {L[len(L) // 2][5]} tri · finesse {L[-1][3]:.2f}")
