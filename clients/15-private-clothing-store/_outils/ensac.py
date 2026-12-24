# -*- coding: utf-8 -*-
"""PCS. · la paire entre dans le sac : image par image, rien ne doit traverser le papier, ni l'autre pied, ni les anses.
    python _outils/ensac.py LxH fiche|cordon [planche.jpg] [id …]     (toutes les paires par défaut ; la planche montre la première)"""
import base64, io, json, sys, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); C = Path(__file__).resolve().parents[1]; W, H = map(int, sys.argv[1].split("x")); vue = sys.argv[2]; R = sys.argv[3:]; film = R.pop(0) if R and R[0].endswith(".jpg") else None; P = [p["id"] for p in json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"]]; V = R or P; T0 = time.time()
JS = r"""async ([i, fiche, film]) => { const { T, sac } = S, L = .96, HS = sac.H, PR = .46, CA = .02; S.etat.fiche = false; S.etat.F = 0; S.etat.tour = S.etat.tourL = 0; S.allerA(i + 1, true); await S.prete(i); S.avancer(40); if (fiche) { S.ficheOuvrir(); S.avancer(45); }
  const paire = S.lots[i].paire, v = new T.Vector3(), M = new T.Matrix4(), cle = (x, y, z) => (Math.round(x / CA) + 200) * 1e6 + (Math.round(y / CA) + 200) * 1e3 + Math.round(z / CA) + 200, pts = p => (p.q.leger || p.q.g).attributes.position.array, cases = paire.map(p => { const a = pts(p), s = new Set(); for (let k = 0; k < a.length; k += 3) s.add(cle(a[k], a[k + 1], a[k + 2])); return s; });
  const pire = { papier: [0, 0], pieds: [0, 0], anses: [0, 0], fond: [0, 0] }, vues = [], anses = []; sac.g.traverse(o => { if (o.isMesh && o.geometry.type === 'TubeGeometry') anses.push(o); }); const note = (k, n, f) => { if (n > pire[k][0]) pire[k] = [n, f]; }; let fini = false; S.auSac(document.querySelector('#ouvrir-sac').getBoundingClientRect()).then(() => { fini = true; });
  for (let f = 0; f < 110 && S.etat.seq; f++) { S.avancer(1); if (!S.etat.seq) break; S.scene.updateMatrixWorld(true); const o = sac.etat.o, d = y => PR / 2 * (1 + (o - 1) * Math.min(1, Math.max(0, y / HS)) ** 1.15), creux = y => (1 - d(y) / (PR / 2)) * .19 + .02 * y / HS;
    if (sac.g.visible) paire.forEach((p, n) => { M.copy(sac.g.matrixWorld).invert().multiply(p.mesh.matrixWorld); const a = pts(p); let dans = 0, hors = 0, sous = 0; for (let k = 0; k < a.length; k += 6) { v.set(a[k], a[k + 1], a[k + 2]).applyMatrix4(M); if (v.y > HS) continue; if (v.y < 0) { if (Math.abs(v.x) < L / 2 && Math.abs(v.z) < PR / 2) sous++; continue; } const D = d(v.y), zf = D + Math.sin((v.x / L + .5) * Math.PI) * (.018 + .05 * o * v.y / HS), xf = L / 2 - creux(v.y) * (1 - Math.min(1, Math.abs(v.z) / D)); if (Math.abs(v.z) < zf && Math.abs(v.x) < xf) dans++; else if (Math.abs(v.x) < L / 2 + .3 && Math.abs(v.z) < PR) hors++; } note('papier', Math.min(dans, hors), f); note('fond', Math.min(dans, sous), f);
      for (const m of anses) { M.copy(p.mesh.matrixWorld).invert().multiply(m.matrixWorld); const b = m.geometry.attributes.position.array; let c = 0; for (let k = 0; k < b.length; k += 3) { v.set(b[k], b[k + 1], b[k + 2]).applyMatrix4(M); if (cases[n].has(cle(v.x, v.y, v.z))) c++; } note('anses', c, f); } });
    { M.copy(paire[0].mesh.matrixWorld).invert().multiply(paire[1].mesh.matrixWorld); const a = pts(paire[1]); let c = 0; for (let k = 0; k < a.length; k += 6) { v.set(a[k], a[k + 1], a[k + 2]).applyMatrix4(M); if (cases[0].has(cle(v.x, v.y, v.z))) c++; } note('pieds', c, f); }
    if (film && f % 6 === 2) { S.r.render; vues.push(S.r.domElement.toDataURL('image/jpeg', .85)); } }
  S.avancer(30); S.ficheFermer(); return { pire, fini: !S.etat.seq, vues }; }"""
mal = 0
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_context(viewport={"width": W, "height": H}, is_mobile=W < 700, has_touch=W < 700).new_page(); g.on("pageerror", lambda e: print("ERREUR", e)); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=60000); g.wait_for_timeout(900);
    for k, q in enumerate(V):
        r = g.evaluate(JS, [P.index(q), vue == "fiche", bool(film) and k == 0]); d = {a: b for a, b in r["pire"].items() if b[0] > 12}; mal += bool(d) or not r["fini"]; print(f"{q:14}", "rien ne se touche" if not d else "✗ " + " · ".join(f"{a} {b[0]} (image {b[1]})" for a, b in d.items()), "" if r["fini"] else "PAS FINI", flush=True)
        if r["vues"]:
            c = 7; w = W * 300 // W; h = H * w // W; F = Image.new("RGB", (w * c, h * -(-len(r["vues"]) // c)))
            for j, u in enumerate(r["vues"]): F.paste(Image.open(io.BytesIO(base64.b64decode(u.split(",")[1]))).resize((w, h)), (j % c * w, j // c * h))
            F.save(film, quality=88)
    n.close()
print("TOUT PASSE" if not mal else f"{mal} paire(s) à revoir", f"{time.time() - T0:.0f} s"); sys.exit(bool(mal))
