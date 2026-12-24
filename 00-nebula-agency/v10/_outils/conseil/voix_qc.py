# -*- coding: utf-8 -*-
"""Elle parle vraiment ? python conseil/voix_qc.py   clique, écoute la sortie de l'analyseur, vérifie la musique qui baisse, l'ordre des phrases, le silence demandé"""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, locale="fr-FR"); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", (e.stack or str(e))[:400])); g.on("response", lambda r: print("ABSENT", r.url) if r.status >= 400 else None)
    g.goto("http://127.0.0.1:8811/?sans3d", wait_until="load"); g.wait_for_function("window.CONSEIL", timeout=20000); g.tap("h1"); g.wait_for_timeout(900)
    vol = lambda: g.evaluate("+(document.querySelector('audio')?.volume??-1).toFixed(2)"); print("musique seule", vol())
    g.evaluate("void CONSEIL.demander('je vends des gateaux')"); g.wait_for_timeout(1500); V = []
    for _ in range(8): V.append(g.evaluate("[+(getComputedStyle(document.body).getPropertyValue('--voix')||0),document.querySelector('.dite')?.dataset.p||'',document.body.classList.contains('parle')]")); g.wait_for_timeout(350)
    print("voix", V, "musique pendant", vol()); g.click("#causerie .voix"); g.wait_for_timeout(1200); print("coupée", g.evaluate("CONSEIL.etat()"), "musique après", vol()); g.click("#causerie .voix")
    g.evaluate("void CONSEIL.demander('bonjour')"); g.wait_for_function("document.body.classList.contains('parle')", timeout=6000); t = g.evaluate("performance.now()"); g.wait_for_function("!document.body.classList.contains('parle')", timeout=20000); print("bonjour dure", round(g.evaluate("performance.now()") - t), "ms", g.evaluate("document.querySelector('#causerie .elle:last-child p').textContent")); g.click("#causerie .rond.fermer"); g.wait_for_timeout(500); print(g.evaluate("CONSEIL.etat()")); c.close(); n.close()
