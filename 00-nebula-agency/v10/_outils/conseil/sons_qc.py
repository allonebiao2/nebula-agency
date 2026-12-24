# -*- coding: utf-8 -*-
"""Vérifie que chaque bruitage sort vraiment, et à quel niveau : python conseil/sons_qc.py  (mesure dans la page, sans rien écouter)"""
import sys
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8")
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000); c = n.new_context(viewport={"width": 800, "height": 500}); g = c.new_page(); g.on("pageerror", lambda e: print("ERREUR", str(e)[:300]))
    g.goto("http://127.0.0.1:8811/?sans3d", wait_until="load"); g.wait_for_timeout(2500)
    r = g.evaluate("""async()=>{const x=new OfflineAudioContext(1,44100,44100),b=await x.decodeAudioData(await (await fetch('assets/son/fx.mp3')).arrayBuffer()),d=b.getChannelData(0),o=[];let s=0,deb=0;const p=441;const E=[];for(let i=0;i<d.length/p;i++){let q=0;for(let j=0;j<p;j++)q+=(d[i*p+j]||0)**2;E.push(Math.sqrt(q/p))}let on=false;E.forEach((e,i)=>{if(!on&&e>.012){on=true;deb=i}if(on&&E.slice(i,i+7).every(z=>z<.004)){on=false;o.push([+(deb/100).toFixed(2),+((i-deb)/100).toFixed(2),+Math.max(...E.slice(deb,i)).toFixed(3)])}});return {duree:b.duration,o}}"""); print(r["duree"], len(r["o"])); print(r["o"]); c.close(); n.close()
