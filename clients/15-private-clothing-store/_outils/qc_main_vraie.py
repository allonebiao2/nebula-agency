# -*- coding: utf-8 -*-
"""La chaîne entière avec une VRAIE main filmée : python _outils/qc_main_vraie.py <main.mjpeg> [dossier]"""
import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--use-file-for-fake-video-capture=" + sys.argv[1]])
    g = n.new_context(viewport={"width": 390, "height": 780}, is_mobile=True, has_touch=True).new_page(); g.goto("http://127.0.0.1:8792/?vite&essai"); g.wait_for_function("window.S && window.MAIN && document.querySelector('#porte.fini')", timeout=40000)
    g.locator("#infos [data-fiche]").click(); g.wait_for_timeout(1200); import time; f = sys.argv[3] if len(sys.argv) > 3 else None; f and g.evaluate("f => { MAIN.force = f; }", f); t0 = time.time(); g.locator("#main-go").click(); g.wait_for_function("MAIN.etat().pret", timeout=40000); print(f, f"prêt en {time.time() - t0:.1f} s"); g.wait_for_timeout(1500); L = []
    for i in range(12): L.append(g.evaluate("() => { const e = MAIN.etat(); return [e.vue, e.pince, +e.x.toFixed(2), +e.ecart.toFixed(2), +S.etat.yaw.toFixed(2), Math.round(e.ms)]; }")); g.wait_for_timeout(280); (i == 5 and len(sys.argv) > 2) and g.screenshot(path=sys.argv[2] + "/vraie.png")
    print(*L, sep="\n"); y = [l[4] for l in L]; print("VERT" if sum(l[0] for l in L) >= 11 and max(y) - min(y) > .6 and not any(l[1] for l in L) else "ROUGE", "vraie main suivie"); n.close()
