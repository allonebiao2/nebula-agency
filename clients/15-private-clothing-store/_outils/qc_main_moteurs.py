# -*- coding: utf-8 -*-
"""Le détecteur seul, avec une vraie main, dans le moteur de chaque navigateur (sans la 3D).
    python _outils/essai_main.py servir   puis   python _outils/qc_main_moteurs.py <photo ou film .mjpeg d'une main> firefox|safari|safari15|chrome|chrome-iphone
    safari15 : sans OffscreenCanvas ni SIMD, comme un iPhone 7 · chrome-iphone : le nom de Chrome sur iPhone, qui faisait échouer l'ouvrier"""
import sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
import os, threading; threading.Timer(300, lambda: (print("ROUGE trop long", flush=True), os._exit(1))).start()  # un minuteur à nous : « timeout » de Git Bash reste parfois bloqué
CAS = sys.argv[2]; b = Path(sys.argv[1]).read_bytes(); a = b.find(b"\xff\xd8"); PHOTO = b[a:b.find(b"\xff\xd9", a + 2) + 2] if sys.argv[1].endswith("mjpeg") else b
moteur = {"firefox": "firefox", "safari": "webkit", "safari15": "webkit"}.get(CAS, "chromium"); UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1" if CAS == "chrome-iphone" else None
VIEUX = "delete self.OffscreenCanvas; { const i = WebAssembly.instantiate; WebAssembly.instantiate = function (b, ...r) { return b && b.byteLength < 60 ? Promise.reject(new WebAssembly.CompileError('pas de simd')) : i.call(this, b, ...r); }; }" if CAS == "safari15" else ""
JS = """async () => { const im = new Image(); im.src = '/__main.jpg'; await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 256; const k = Math.min(256 / im.width, 256 / im.height), w = im.width * k, h = im.height * k; c.getContext('2d').drawImage(im, (256 - w) / 2, (256 - h) / 2, w, h); let ou = 'ouvrier', pourquoi = '', par = '', t0 = performance.now();
  const parOuvrier = () => new Promise((ok, non) => { const W = new Worker('/assets/js/oeil.js?qc'); let f; W.onerror = e => non(Error('ouvrier ' + e.message)); W.onmessage = ({ data: d }) => { if (d.pret) par = d.par + ' (processeur : ' + d.cpu + ' ms, témoin vu : ' + d.temoin + ') ' + d.note, ok(async t => { const i = await createImageBitmap(c); return new Promise(r => { f = r; W.postMessage({ img: i, t }, [i]); }); }); if (d.erreur) d.pendant === 'ouvrir' ? non(Error(d.erreur)) : f(d); if (d.vu) f(d); }; W.postMessage({ ouvrir: 1 }); });
  const parPage = async () => { ou = 'page'; await new Promise((f, r) => { const s = document.createElement('script'); s.src = '/assets/js/oeil.js?qc'; s.onload = f; s.onerror = r; document.head.append(s); }); const v = await ouvrirOeil(() => {}); par = v.par() + ' (processeur : ' + v.cpu + ' ms, témoin vu : ' + v.temoin + ') ' + v.note; return async t => { const a = performance.now(), m = v(c, t); return { m, ms: performance.now() - a }; }; };
  const voir = await parOuvrier().catch(e => { pourquoi = e.message; return parPage(); }), pret = performance.now() - t0; let d; const ms = []; for (let i = 0; i < 8; i++) { d = await voir(performance.now()); ms.push(d.ms); await new Promise(f => setTimeout(f, 20)); } ms.sort((a, b) => a - b); return { ou, par, pourquoi, pret: Math.round(pret), points: d.m ? d.m.length : 0, erreur: d.erreur || '', image: Math.round(ms[4]) }; }"""
with sync_playwright() as p:
    n = getattr(p, moteur).launch(); g = n.new_context(**({"user_agent": UA} if UA else {})).new_page(); g.set_default_timeout(280000); g.route("**/__main.jpg", lambda r: r.fulfill(body=PHOTO, content_type="image/jpeg")); g.route("**/__t.html", lambda r: r.fulfill(body="<!doctype html><body><script>" + VIEUX + "</script>", content_type="text/html"))
    if VIEUX: g.route("**/assets/js/oeil.js*", lambda r: r.fulfill(body=VIEUX + "\n" + r.fetch().text(), content_type="application/javascript"))
    g.goto("http://127.0.0.1:8792/__t.html"); r = g.evaluate(JS); print("VERT" if r["points"] == 21 else "ROUGE", CAS, r); n.close()
sys.stdout.flush(); os._exit(0)
