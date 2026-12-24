# -*- coding: utf-8 -*-
"""PCS. · la fluidité mesurée sur la vraie carte graphique : images par seconde et pire image, par moment. python fluidite.py 390|1440 [libre]
Dans une VRAIE fenêtre : sans fenêtre, ce navigateur invente des arrêts de 0,3 à 0,5 s (envoi des lettres à la carte graphique) qui n'existent pas chez un client."""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); L = int(sys.argv[1]); tel = L < 900
M = """async (f) => { const t = []; let a = 0, ok = true; const b = x => { if (a) t.push(x - a); a = x; if (ok) requestAnimationFrame(b); }; requestAnimationFrame(b); const agir = new Function('return (async () => {' + f + '})()'); await agir(); ok = false; t.sort((x, y) => x - y); const s = t.reduce((x, y) => x + y, 0); return [Math.round(1000 * t.length / s), Math.round(t[Math.floor(t.length * .95)]), Math.round(t.at(-1))]; }"""
D = "const att = ms => new Promise(r => setTimeout(r, ms)); "
with sync_playwright() as p:
    n = p.chromium.launch(headless=False, args=["--window-position=0,0", *(["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", "--disable-gpu-vsync", "--disable-frame-rate-limit"] if "libre" in sys.argv else ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"])])
    c = n.new_context(viewport={"width": L, "height": 844 if tel else 900}, is_mobile=tel, has_touch=tel, device_scale_factor=2 if tel else 1); g = c.new_page(); er = []; g.on("pageerror", lambda e: er.append(str(e)[:200])); g.on("console", lambda m: er.append(m.text[:200]) if m.type == "error" else None)
    g.goto("http://127.0.0.1:8797/?essai"); g.wait_for_selector("#porte.fini", state="attached", timeout=40000); g.wait_for_timeout(3500)
    for nom, f in {"repos": "await att(2500)", "rail": "const b = document.querySelectorAll('#rayons button'); for (const i of [0, 2, 1]) { b[i].click(); await att(800); }", "vague": "document.querySelector('#tirette').click(); await att(1600); document.querySelector('#tirette').click(); await att(1600)", "sac": "document.querySelector('#infos [data-ajout]').click(); await att(2900)",
        "visite": "for (let i = 0; i < 170; i++) { scrollBy(0, innerHeight * .032); await new Promise(requestAnimationFrame); }", "portes": "for (let i = 0; i < 120; i++) { scrollBy(0, innerHeight * .03); await new Promise(requestAnimationFrame); }", "bas": "for (let i = 0; i < 110; i++) { scrollBy(0, innerHeight * .03); await new Promise(requestAnimationFrame); }"}.items():
        print(f"{nom:8s} i/s, 95 % des images sous, pire (ms) :", g.evaluate(M, D + f))
    print("taille du dessin", g.evaluate("[scene.width, scene.height]"), "· sac", g.evaluate("document.querySelector('#compte').textContent"), "· erreurs", er); n.close()
