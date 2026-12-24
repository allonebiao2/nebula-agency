# -*- coding: utf-8 -*-
"""Rien ne doit traverser rien, pour les 16 paires : on rejoue le balancement, l'élan du cordon, la visite et la fiche, image par image.
    python _outils/collisions.py 390|1440 [id …]      (l'entrée dans le sac a son propre contrôle : ensac.py)
Une case de 1,5 % de la longueur de la chaussure : sous 14 points les pièces se frôlent, au-dessus elles se traversent. Étiquettes et enseignes : 0."""
import json, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); L = int(sys.argv[1]) if len(sys.argv) > 1 else 1440; TEL = L < 900; IDS = [p["id"] for p in json.loads((Path(__file__).parent / "catalogue.json").read_text(encoding="utf-8"))["paires"]]; VOULUS = sys.argv[2:] or IDS
JS = r"""async i => { const { T, pieces } = S, C = .015, v = new T.Vector3(), M = new T.Matrix4(), cle = (x, y, z) => (Math.round(x / C) + 200) * 1e6 + (Math.round(y / C) + 200) * 1e3 + Math.round(z / C) + 200;
  S.ficheFermer(); S.etat.F = 0; S.etat.tour = S.etat.tourL = 0; S.rail.v = 0; S.allerA(i + 1, true); await S.prete(i); for (const j of [i - 1, i + 1]) if (S.lots[j]) await S.prete(j); S.avancer(50);
  const pts = q => (q.leger || q.g).attributes.position.array, boites = new Map(), boite = q => { if (!boites.has(q)) { const s = new Set(), p = pts(q); for (let k = 0; k < p.length; k += 3) s.add(cle(p[k], p[k + 1], p[k + 2])); boites.set(q, s); } return boites.get(q); };
  const nuage = (p, a, de, pas) => { const s = boite(p.q); M.copy(p.mesh.matrixWorld).invert().multiply(de); let n = 0; for (let k = 0; k < a.length; k += 3 * pas) { v.set(a[k], a[k + 1], a[k + 2]).applyMatrix4(M); if (s.has(cle(v.x, v.y, v.z))) n++; } return n; };
  const dedans = (p, m, [x, y, z]) => { M.copy(m.matrixWorld).invert().multiply(p.mesh.matrixWorld); const a = pts(p.q); let n = 0; for (let k = 0; k < a.length; k += 9) { v.set(a[k], a[k + 1], a[k + 2]).applyMatrix4(M); if (Math.abs(v.x) < x && Math.abs(v.y) < y && Math.abs(v.z) < z) n++; } return n; };
  const planches = []; pieces.forEach(p => p.g.traverse(o => { if (o.isMesh && o.geometry.type === 'BoxGeometry') { const b = o.geometry.parameters; planches.push([p, o, [b.width / 2, b.height / 2, b.depth / 2 + .002]]); } })); const sacs = pieces.filter(p => !p.lot && !p.salle && p.corps).map(p => { let m; p.corps.traverse(o => { if (o.isMesh && (!m || o.geometry.attributes.position.count > m.geometry.attributes.position.count)) m = o; }); return [p, m]; });
  const pire = {}, note = (k, n, f) => { if (n > (pire[k]?.[0] ?? -1)) pire[k] = [n, f]; }; let ecart = 9;
  const voir = (nom, f, pendue) => { S.scene.updateMatrixWorld(true); const [a, b] = S.lots[i].paire; if (a.grp.visible && b.grp.visible) note(nom + ' pieds', nuage(a, pts(b.q), b.mesh.matrixWorld, 5) * 5, f); if (!pendue) return;
    const g = b.tout.visible ? b.tout : null; if (g) note(nom + ' lacet du bas', nuage(a, g.geometry.attributes.position.array, g.matrixWorld, 1), f); const autres = pieces.filter(p => p.lot && p.mesh && p.lot !== S.lots[i] && p.grp.visible);
    for (const p of [a, b]) { for (const q of autres) note(nom + ' voisines', nuage(p, pts(q.q), q.mesh.matrixWorld, 9) * 9, f); for (const [o, m, t] of planches) if (o.g.visible) note(nom + (o.salle ? ' enseigne' : ' étiquette'), dedans(p, m, t), f); for (const [o, m] of sacs) if (o.g.visible) note(nom + ' housses', nuage(p, m.geometry.attributes.position.array, m.matrixWorld, 1), f);
      if (Math.abs(p.p.dy) < .001) { const h = p.haut.children[0], q = h.geometry.attributes.position.array, c = v.clone(); p.g.getWorldPosition(c); for (let k = 0; k < q.length; k += 3) { v.set(q[k], q[k + 1], q[k + 2]).applyMatrix4(h.matrixWorld); ecart = Math.min(ecart, Math.hypot(v.y - c.y, v.z - c.z)); } } } };
  S.rail.v = 6; for (let f = 0; f < 26; f++) { S.avancer(2); voir('élan', f, true); } S.pousser(.05, 1.4); for (let f = 0; f < 16; f++) { S.avancer(2); voir('poussée', f, true); }
  for (let f = 0; f <= 44; f++) { S.etat.tour = S.etat.tourL = f / 44 * 4; S.avancer(1); voir('visite', f); } S.etat.tour = S.etat.tourL = 0; S.avancer(20); S.ficheOuvrir(); for (let f = 0; f < 24; f++) { S.avancer(2); voir('fiche', f); } S.ficheFermer(); for (let f = 0; f < 14; f++) { S.avancer(2); voir('retour', f); } return [pire, ecart]; }"""
t0 = time.time(); mal = 0
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_context(viewport={"width": L, "height": 844 if TEL else 900}, has_touch=TEL, is_mobile=TEL).new_page(); g.on("pageerror", lambda e: print("ERREUR", e))
    g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=60000); g.wait_for_timeout(1500)
    for q in VOULUS:
        pire, e = g.evaluate(JS, IDS.index(q)); d = [f"{k} {v} (image {f})" for k, (v, f) in pire.items() if v > (0 if "étiquette" in k or "enseigne" in k else 14)]
        if e < .0174: d.append(f"le lacet entre dans le cordon ({e:.4f})")
        mal += len(d); print(f"{q:14}", " · ".join(d) or "rien ne se traverse", flush=True)
    n.close()
print("TOUT PASSE" if not mal else f"{mal} croisement(s)", round(time.time() - t0), "s"); sys.exit(bool(mal))
