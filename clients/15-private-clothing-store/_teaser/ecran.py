# -*- coding: utf-8 -*-
"""PCS. · LE TEASER : le vrai catalogue photographié image par image sur un téléphone (390 x 844), pour l'écran du téléphone 3D."""
import sys, time; from pathlib import Path; from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); D = Path(__file__).resolve().parent / "ecran"; t0 = time.time()
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); c = n.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, has_touch=True, is_mobile=True); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", e)); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=60000); g.wait_for_timeout(1500)
    g.evaluate("async () => { dispatchEvent(new CustomEvent('essai', { detail: 7 })); for (const i of [6, 5, 7]) await S.prete(i); S.avancer(60); dispatchEvent(new CustomEvent('essai', { detail: 6 })); S.avancer(60); }"); g.wait_for_timeout(900); g.evaluate("() => S.avancer(4)"); g.wait_for_timeout(500); g.screenshot(path=str(D / "essai.jpg"), type="jpeg", quality=85); print("essai", f"{time.time()-t0:.0f} s", flush=True)
    N = int(sys.argv[1]) if len(sys.argv) > 1 else 0
    for k in range(N):
        if k == 4: g.evaluate("() => document.querySelector('.fleche.d').click()")
        if k == 24: g.evaluate("() => document.querySelector('.fleche.d').click()")
        g.evaluate("() => S.avancer(1)"); g.wait_for_timeout(45); g.screenshot(path=str(D / f"{k:02d}.jpg"), type="jpeg", quality=88)
    print(f"{time.time()-t0:.0f} s"); n.close()
