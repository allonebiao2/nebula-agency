# -*- coding: utf-8 -*-
"""PCS. · les vues de studio de la section « De tout près » : NOS paires 3D, posées au sol, photographiées de près.
    python _outils/studio.py [numéros]      écrit site/assets/images/studio-<n>.webp (serveur : servir.py 8797)
    Une vue : (paire, angle de la paire, hauteur de l'appareil, champ, point visé [le long du pied, haut], écart entre les pieds)"""
import base64, io, json, sys, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); C = Path(__file__).resolve().parents[1]; O = C / "site/assets/images"; W, H = 900, 900; T0 = time.time()
VUES = [("chuck-play", -.80, .20, 1.24, (.0, .25), .21), ("am97", -.36, .17, 1.26, (.02, .20), .21), ("style36", -.72, .30, 1.20, (.02, .16), .20), ("squad-liege", -.34, .15, 1.24, (.0, .22), .21),
        ("sk8-cap-rose", -.62, .22, 1.24, (.0, .25), .21), ("blazer-jumbo", -.30, .16, 1.22, (.0, .17), .21), ("hue-man", -1.36, .86, 1.30, (.01, .10), .21), ("son-of-mars", 1.30, .30, 1.14, (-.12, .22), .22)]
JS = """async ([i, a, el, ch, [tx, ty], ec, w, h]) => { const { T, r, scene, lots } = S, l = lots[i]; S.allerA(i + 1, true); await S.prete(i); S.etat.F = 0; S.etat.tour = S.etat.tourL = 4; S.avancer(6); if (i) { const v = [...document.querySelectorAll('script[type=module]')].map(s => new URL(s.src).search)[0]; const m = await import('/assets/js/soulier.js' + v); await m.affiner(T, r, new URL('/assets/3d/', location).href + l.d.id + '/', l.q.droit.m, () => Promise.resolve()); }
  const Q = y => new T.Quaternion().setFromEuler(new T.Euler(0, y, 0)), sol = -1.95, HAUT = l.paire[0].grp.position.y - sol, e = l.paire[0].grp.scale.x, bas = (HAUT - .002) / e + .001, z0 = .35, vus = new Set(l.paire.map(p => p.grp)); l.paire.forEach(p => { p.mesh.geometry = p.q.g; const s = p.s; p.grp.scale.setScalar(1); p.grp.quaternion.copy(Q(s > 0 ? a : a + Math.PI)); p.grp.position.set(Math.sin(a) * ec * s, sol + bas, z0 + Math.cos(a) * ec * s); p.grp.visible = true; p.g.visible = false; });
  const tache = document.createElement('canvas'); tache.width = tache.height = 256; { const x = tache.getContext('2d'); x.filter = 'blur(13px)'; x.fillStyle = '#000'; x.beginPath(); x.roundRect(34, 46, 188, 164, 80); x.fill(); } const tt = new T.CanvasTexture(tache), om = l.paire.map(p => { const o = new T.Mesh(new T.PlaneGeometry(1.18, .52), new T.MeshBasicMaterial({ map: tt, transparent: true, opacity: .52, depthWrite: false, color: 0 })); o.rotation.set(-Math.PI / 2, 0, a); o.position.set(p.grp.position.x, sol + .003, p.grp.position.z); scene.add(o); vus.add(o); return o; });
  const mur = S.mur, cache = scene.children.filter(o => o.visible && !o.isLight && !vus.has(o) && o !== mur); cache.forEach(o => { o.visible = false; }); const u = S.mural; u.uSal.value.set(0, 0); u.uLim.value = 99; u.uVoile.value = 1; u.uC.value.set(0, -1.2);
  const c = new T.PerspectiveCamera(22, w / h, .1, 60), d = ch / 2 / Math.tan(11 * Math.PI / 180) * h / w, but = new T.Vector3(Math.cos(a) * tx, sol + ty, z0 - Math.sin(a) * tx); c.position.set(but.x, but.y + Math.sin(el) * d, but.z + Math.cos(el) * d); c.lookAt(but); r.setPixelRatio(1); r.setSize(w * 3, h * 3, false); r.shadowMap.needsUpdate = true; r.setRenderTarget(null); r.render(scene, c); const o = r.domElement.toDataURL('image/jpeg', .95); om.forEach(o => scene.remove(o)); cache.forEach(x => { x.visible = true; }); S.etat.tour = S.etat.tourL = 0; S.taille(S.finesse); return o; }"""
P = [p["id"] for p in json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"]]; V = [int(x) for x in sys.argv[1:]] or range(1, len(VUES) + 1)
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(viewport={"width": 900, "height": 700}); g.on("pageerror", lambda e: print("ERREUR", e)); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=60000)
    for k in V:
        q, a, el, ch, b, ec = VUES[k - 1]; im = Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS, [P.index(q), a, el, ch, b, ec, W, H]).split(",")[1]))).convert("RGB").resize((W, H), Image.LANCZOS); f = O / f"studio-{k}.webp"; im.save(f, quality=84, method=6); print(k, q, f.stat().st_size // 1024, "Ko", f"{time.time() - T0:.0f} s", flush=True)
    n.close()
