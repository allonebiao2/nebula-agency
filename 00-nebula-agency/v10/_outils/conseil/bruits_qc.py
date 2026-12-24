# -*- coding: utf-8 -*-
"""Quel bruit part, et quand : python conseil/bruits_qc.py   (chaque départ d'une prise de son est noté, avec l'endroit lu dans la feuille de sons)"""
import sys, re, os
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); F = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../src/fx.js"), encoding="utf-8").read(); REP = {round(float(a), 2): n for n, a in re.findall(r"['\"]?([\w-]+)['\"]?\s*:\s*\[\s*([\d.]+)", F)}
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True, locale="fr-FR"); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", str(e)[:300]))
    g.add_init_script("window.SONS=[];const s0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(q,o,d){SONS.push([o||0,d||this.buffer?.duration||0,Math.round(performance.now())]);return s0.apply(this,arguments)}")
    g.goto("http://127.0.0.1:8811/", wait_until="load"); g.wait_for_function("window.VOYAGE&&VOYAGE.etat().prets.length>=8&&window.CONSEIL", timeout=45000); g.evaluate("CONSEIL.fini=1"); g.touchscreen.tap(195, 120); g.wait_for_timeout(1800); g.evaluate("SONS.length=0")
    def pas(nom, f, ms=900): f(); g.wait_for_timeout(ms); L = g.evaluate("SONS.splice(0)"); print(f"{nom:34}", [f"{REP.get(round(o, 2), round(o, 2))} ({d:.2f}s)" for o, d, _ in L])
    tape = lambda s: g.evaluate("s=>{const e=document.querySelector(s);for(const t of ['pointerdown','pointerup'])e.dispatchEvent(new PointerEvent(t,{bubbles:true}));e.click()}", s)
    pas("tuile Événement", lambda: tape(".embleme[data-monde='4']"), 2200); pas("barre des univers → Catalogue", lambda: tape(".rail a[data-monde='1']"), 2200)
    pas("je défile dans le marché", lambda: g.evaluate("scrollTo(0,VOYAGE.ou(1,.99))"), 1800); pas("je passe la porte", lambda: g.evaluate("(async()=>{for(let k=0;k<=30;k++){scrollTo(0,VOYAGE.ou(1,1,k/30));await new Promise(r=>setTimeout(r,45))}})()"), 900)
    pas("bouton Je veux ma vitrine", lambda: tape("#vitrine [data-prendre]")); pas("je coche Boutique 3D", lambda: g.click("#commande input[value=boutique]", force=True)); pas("Envoyer sans prénom", lambda: tape("#envoyer")); pas("je ferme", lambda: tape("#commande .fermer")); pas("question du bas", lambda: tape("#questions summary")); c.close(); n.close()
