# -*- coding: utf-8 -*-
"""PCS. · la photo de chaque paire pendue par ses lacets, tirée de NOTRE scène 3D (fond transparent, ombre douce) : la penderie et le sac.
    python _outils/vignettes.py [id …]       écrit site/assets/images/paires/<id>.webp (serveur : servir.py 8797)"""
import base64, io, json, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); C = Path(__file__).resolve().parents[1]; O = C / "site/assets/images/paires"; O.mkdir(parents=True, exist_ok=True); W, H = 600, 950; HAUT = 1.96
JS = """async (i) => { const { T, r, scene, lots } = S, l = lots[i]; if (i) { const p = l.d.pend, fin = p.L[1] * 2 - p.L[0] - .055 + .0; const d = Math.max(0, Math.min(.30, 1.60 - fin)); if (!l.q) p.L = [p.L[0] + d, p.L[1] + d]; } S.allerA(i + 1, true); await S.prete(i); l.paire.forEach(p => { Object.assign(p.p, { a: 0, va: 0, b: 0, vb: 0, f: 0, vf: 0, t: 0, vt: 0, dy: 0, vy: 0 }); }); S.avancer(50);
  const vus = new Set(); l.paire.forEach(p => { [p.g, p.grp].forEach(g => vus.add(g)); if (p.q.leger) p.mesh.geometry = p.q.g; }); const cache = scene.children.filter(o => o.visible && !o.isLight && !vus.has(o)); cache.forEach(o => { o.visible = false; }); const fd = scene.background; scene.background = null; const w = %d, h = %d, x = l.paire[0].X + .062, y = .035 - %f / 2;
  const c = new T.PerspectiveCamera(16, w / h, .1, 40); c.position.set(x + .35, y + .25, %f / 2 / Math.tan(8 * Math.PI / 180)); c.lookAt(x, y, 0); const rt = new T.WebGLRenderTarget(w, h, { type: T.UnsignedByteType }); rt.texture.colorSpace = T.SRGBColorSpace; rt.isXRRenderTarget = true; r.setClearColor(0, 0); r.shadowMap.needsUpdate = true; r.setRenderTarget(rt); r.clear(); r.render(scene, c); const b = new Uint8Array(w * h * 4); r.readRenderTargetPixels(rt, 0, 0, w, h, b); r.setRenderTarget(null); rt.dispose(); scene.background = fd; cache.forEach(o => { o.visible = true; });
  const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'), d = g.createImageData(w, h); for (let j = 0; j < h; j++) d.data.set(b.subarray((h - 1 - j) * w * 4, (h - j) * w * 4), j * w * 4); for (let q = 0; q < d.data.length; q += 4) { const a = d.data[q + 3] / 255; if (a > 0 && a < 1) for (let e = 0; e < 3; e++) d.data[q + e] = Math.min(255, d.data[q + e] / a); } g.putImageData(d, 0, 0); return k.toDataURL('image/png'); }""" % (W * 3, H * 3, HAUT, HAUT)
P = json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"]; V = sys.argv[1:] or [p["id"] for p in P]
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(viewport={"width": 900, "height": 700}); g.on("console", lambda m: print("console:", m.text[:200]) if m.type == "error" and "404" not in m.text else None); g.on("pageerror", lambda e: print("ERREUR", e)); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=60000); g.wait_for_timeout(600)
    for i, q in enumerate(P):
        if q["id"] not in V: continue
        im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS, i).split(",")[1]))).convert("RGBA"); a = np.array(im).astype(float); u = a[..., :3] / 255; a[..., :3] = np.where(u <= .04045, u / 12.92, ((u + .055) / 1.055) ** 2.4) * 255; a[..., :3] *= a[..., 3:] / 255; k = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((W, H), Image.LANCZOS); b = np.array(k).astype(float); al = b[..., 3] / 255
        o = Image.new("L", (W, H)); o.paste(k.getchannel("A"), (16, 22)); o = np.array(o.filter(ImageFilter.GaussianBlur(15))) / 255 * .20; f = al + o * (1 - al); c = np.where(f[..., None] > 1e-4, b[..., :3] / np.maximum(f[..., None], 1e-4), 0); z = Image.fromarray(np.dstack([c, f * 255]).clip(0, 255).astype(np.uint8), "RGBA"); z.save(O / f"{q['id']}.webp", quality=82, method=6, alpha_quality=80); print(q["id"], (O / f"{q['id']}.webp").stat().st_size // 1024, "Ko", flush=True)
    n.close()
