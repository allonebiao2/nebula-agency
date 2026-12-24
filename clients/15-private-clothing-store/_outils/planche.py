# -*- coding: utf-8 -*-
"""PCS. · chaque paire dans la vraie scène, aux quatre arrêts de la visite et dans la main : une planche à REGARDER.
    python _outils/planche.py sortie.jpg [LxH] [k,k… (0 pendue, 1 à 4 la visite, 5 la fiche)] id id …"""
import base64, io, json, sys
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); C = Path(__file__).resolve().parents[1]; o, t, ks, *V = sys.argv[1:]; W, H = map(int, t.split("x")); K = list(map(int, ks.split(","))); P = [p["id"] for p in json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"]]; V = V or P
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_context(viewport={"width": W, "height": H}, is_mobile=W < 700, has_touch=W < 700).new_page(); g.on("pageerror", lambda e: print("ERREUR", e)); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=60000); g.evaluate("S.etat.visible = true"); F = Image.new("RGB", (W * len(K), H * len(V)))
    for j, i in enumerate(V):
        g.evaluate("async i => { S.etat.fiche = false; S.etat.F = 0; S.etat.tour = S.etat.tourL = 0; S.allerA(i + 1, true); await S.prete(i); S.avancer(30); }", P.index(i))
        for m, k in enumerate(K):
            u = g.evaluate("k => { const e = S.etat; e.fiche = k === 5; e.F = k === 5 ? 1 : 0; e.tour = e.tourL = k === 5 ? 0 : k; if (k === 5) { e.yaw = -.5; e.vyaw = 0; e.pitch = .3; } S.avancer(4); return S.r.domElement.toDataURL('image/jpeg', .9); }", k); F.paste(Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).resize((W, H)), (m * W, j * H))
    F.save(o, quality=88); n.close()
