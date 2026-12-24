# -*- coding: utf-8 -*-
"""PCS. · ce que coûte une image : calcul (processeur) et dessin (carte graphique), en millisecondes, et ce qu'on gagnerait à enlever chaque élément.
    python _outils/profil.py LxH [densité] [salle…]      16,7 ms = 60 images par seconde, 10 ms = 100"""
import sys, time
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); W, H = map(int, sys.argv[1].split("x")); D = float(sys.argv[2]) if len(sys.argv) > 2 else 1; SAL = [int(a) for a in sys.argv[3:]] or [1, 6]
JS = r"""async () => { const gl = S.r.getContext(), px = new Uint8Array(4), fini = () => gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // lire un point oblige la carte à finir
  const med = t => { t.sort((a, b) => a - b); return t[t.length >> 1]; };
  let ms = performance.now(); const mesure = (n = 24) => { const c = [], g = []; for (let i = 0; i < n + 4; i++) { ms += 16.7; const a = performance.now(); S.image(ms); const b = performance.now(); fini(); const d = performance.now(); if (i > 3) { c.push(b - a); g.push(d - a); } } return [med(c), med(g)]; };
  const f = x => x.map(v => v.toFixed(1)).join(' / '), R = {}; const base = mesure(40); S.r.info.autoReset = false; S.r.info.reset(); ms += 16.7; S.image(ms); S.image(ms += 16.7); const i = S.r.info.render; R['tout'] = f(base) + ` · ${i.calls / 2} dessins, ${(i.triangles / 2000).toFixed(0)} 000 triangles (moyenne sur deux images)`; S.r.info.autoReset = true;
  const sans = (nom, off, on) => { off(); const m = mesure(); on(); R['sans ' + nom] = f(m) + `  gain ${(base[1] - m[1]).toFixed(1)}`; };
  sans('ombres', () => { S.cle.castShadow = false; }, () => { S.cle.castShadow = true; });
  const mur = S.scene.children.find(o => o.isMesh && o.material.isShaderMaterial); if (mur) sans('mur', () => { mur.material.visible = false; }, () => { mur.material.visible = true; });
  const ch = []; S.pieces.forEach(p => { if (p.mesh) ch.push(p.mesh); }); sans('chaussures', () => ch.forEach(m => { m.material.visible = false; }), () => ch.forEach(m => { m.material.visible = true; }));
  const au = []; S.scene.traverse(o => { if (o.isMesh && o !== mur && !ch.includes(o)) au.push(o); }); const v0 = au.map(o => o.layers.mask); sans('lacets, cordon, étiquettes', () => au.forEach(o => { o.layers.mask = 0; }), () => au.forEach((o, i) => { o.layers.mask = v0[i]; }));
  const fi = S.finesse; sans('la moitié des points', () => S.taille(fi * .7), () => S.taille(fi)); S.etat.muet = true; const m = mesure(); S.etat.muet = false; R['calcul seul'] = f(m); R['définition'] = document.querySelector('#scene').width + ' × ' + document.querySelector('#scene').height; return R; }"""
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_context(viewport={"width": W, "height": H}, device_scale_factor=D, is_mobile=W < 700, has_touch=W < 700).new_page(); g.goto("http://127.0.0.1:8797/?essai"); g.wait_for_selector("#porte.fini", state="attached", timeout=60000); g.wait_for_timeout(2500); g.evaluate("() => { S.visible(false); }")
    for k in SAL:
        g.evaluate("async k => { S.etat.visible = true; S.allerA(k, true); if (k >= 1 && k <= S.N) await S.prete(k - 1); let t = performance.now(); for (let i = 0; i < 70; i++) S.image(t += 16.7); await new Promise(r => setTimeout(r, 1200)); }", k); r = g.evaluate(JS); print(f"── arrêt {k} (calcul / total, ms)"); [print(f"   {a:32s} {b}") for a, b in r.items()]
    n.close()
