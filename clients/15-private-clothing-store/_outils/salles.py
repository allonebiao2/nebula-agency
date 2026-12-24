# -*- coding: utf-8 -*-
"""PCS. · les salles du cordon, page entière (textes et boutons compris) : une planche à REGARDER.
    python _outils/salles.py sortie.jpg LxH arrêt,arrêt…      un arrêt « 5.5 » = entre deux paires, au passage d'une salle à l'autre"""
import io, sys, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); o, t, a = sys.argv[1:4]; W, H = map(int, t.split("x")); A = [float(x) for x in a.split(",")]; T0 = time.time(); COL = 4 if W < 700 else 2
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_context(viewport={"width": W, "height": H}, is_mobile=W < 700, has_touch=W < 700).new_page(); g.on("pageerror", lambda e: print("ERREUR", e)); g.on("console", lambda m: print("console:", m.text[:600]) if m.type == "error" and "404" not in m.text else None); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S && document.querySelector('#porte').classList.contains('fini')", timeout=60000)
    L = -(-len(A) // COL); F = Image.new("RGB", (W * COL, H * L))
    for k, s in enumerate(A):
        g.evaluate("""async s => { const b = document.querySelectorAll('.fleche.d')[0], c = Math.floor(s); S.allerA(c, true); document.querySelector('#rayons'); if (c >= 1 && c <= S.N) await S.prete(c - 1); if (s !== c) { if (c < S.N) { S.allerA(c + 1, true); await S.prete(c); } S.rail.tire = true; S.rail.v = 0; S.rail.x = -(S.xp(c - 1) + S.xp(Math.min(c, S.N - 1))) / 2 - (c >= S.N ? .9 : 0); } else S.rail.tire = false; S.avancer(40); }""", s)
        if s == int(s): g.evaluate("s => { for (let i = 0; i < 20; i++) { const n = S.arret; if (n === s) break; } dispatchEvent(new CustomEvent('essai', { detail: s })); }", int(s))
        F.paste(Image.open(io.BytesIO(g.screenshot(type="jpeg", quality=88))), (k % COL * W, k // COL * H))
    F.save(o, quality=88); n.close(); print(o, F.size, f"{time.time() - T0:.0f} s")
