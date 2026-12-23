# -*- coding: utf-8 -*-
"""Rien ne doit traverser rien. On rejoue chaque mouvement image par image et on compte les points d'une pièce qui entrent dans une autre.
    python collisions.py [390|1440] [scene…]      scenes : repos entree elan pousse visite fiche sac (toutes par défaut)
Une case de 1,5 % de la longueur de la chaussure : au-dessous de 12 points, les pièces se frôlent ; au-dessus, elles se traversent."""
import sys
sys.stdout.reconfigure(encoding="utf-8")
from playwright.sync_api import sync_playwright
L = int(sys.argv[1]) if len(sys.argv) > 1 else 1440; H = 844 if L < 900 else 900; SC = sys.argv[2:] or "repos entree elan pousse visite fiche sac".split()
JS = r"""() => { const {T, pieces} = S, P = pieces.filter(p => p.grp), C = .015; const [HUE, MAN] = P[0].s > 0 ? P : [P[1], P[0]];
  const cle = (x, y, z) => (Math.round(x / C) + 200) * 1e6 + (Math.round(y / C) + 200) * 1e3 + Math.round(z / C) + 200;
  const boite = (m, pas = 1) => { const p = m.geometry.attributes.position.array, s = new Set(); for (let i = 0; i < p.length; i += 3 * pas) s.add(cle(p[i], p[i + 1], p[i + 2])); return s; };
  const v = new T.Vector3(), M = new T.Matrix4(); const entre = (a, b, sb, pas) => { M.copy(b.matrixWorld).invert().multiply(a.matrixWorld); const p = a.geometry.attributes.position.array, lim = a.geometry.drawRange.count === Infinity ? p.length : p.length; let n = 0; for (let i = 0; i < lim; i += 3 * pas) { v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(M); if (sb.has(cle(v.x, v.y, v.z))) n++; } return n; };
  const hm = HUE.grp.children[0], mm = MAN.grp.children[0], sh = boite(hm), sm = boite(mm); const autres = pieces.filter(p => !p.grp).map(p => { const l = []; p.corps.traverse(o => { if (o.isMesh && o.geometry.attributes.position.count > 1500) l.push(o); }); return l; }).filter(l => l.length).map(l => ({ m: l[0], s: null }));
  const tags = []; pieces.forEach(p => { if (p.tag) tags.push([p.tag.children[0], p.corps.children.find(o => o.isMesh && o.geometry.attributes.position.count > 1500)]); });
  window.croise = () => { S.scene.updateMatrixWorld(true); const r = {}; const vis = HUE.grp.visible && MAN.grp.visible; r.paire = vis ? entre(mm, hm, sh, 5) * 5 : 0; if (MAN.lien.visible && MAN.bas.visible) { r.lacetManDansHue = MAN.brins.reduce((a, b) => a + entre(b, hm, sh, 1), 0) + MAN.haut.children.reduce((a, b) => a + entre(b, hm, sh, 1), 0); r.hautHue = HUE.haut.children.reduce((a, b) => a + entre(b, hm, sh, 1), 0); }
    // le tour de lacet autour du cordon : le plus petit écart au centre du cordon (rayon .0175)
    let e = 9; if (HUE.bas.visible && Math.abs(HUE.p.dy) < .001) for (const p of [HUE, MAN]) { const g = p.haut.children[0], a = g.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(g.matrixWorld); const w = v.clone(); p.g.getWorldPosition(v); e = Math.min(e, Math.hypot(w.y - v.y, w.z)); } } r.ecart = e;
    r.etiquette = tags.reduce((n, [t, b]) => { const g = b.geometry.attributes.position.array; M.copy(t.matrixWorld).invert().multiply(b.matrixWorld); let k = 0; for (let i = 0; i < g.length; i += 3) { v.set(g[i], g[i + 1], g[i + 2]).applyMatrix4(M); if (Math.abs(v.x) < .085 && Math.abs(v.y) < .1275 && v.z > 0 && v.z < .3) k++; } return n + k; }, 0);
    r.voisins = 0; for (const o of autres) { const b = o.m; b.geometry.computeBoundingBox(); for (const q of [hm, mm]) { if (!q.parent.visible || !b.parent) continue; M.copy(b.matrixWorld).invert().multiply(q.matrixWorld); const a = q.geometry.attributes.position.array, bb = b.geometry.boundingBox; for (let i = 0; i < a.length; i += 60) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix4(M); const u = (v.x / bb.max.x) ** 2 + (v.z / bb.max.z) ** 2; if (u < .8 && v.y < bb.max.y - .1 && v.y > bb.min.y && S.etat.tourL < .2 && S.etat.F < .05 && !S.etat.seq) r.voisins++; } } }
    for (let i = 0; i < autres.length; i++) for (let j = i + 1; j < autres.length; j++) { const a = autres[i].m, b = autres[j].m; if (!a.parent.parent.parent.visible || !b.parent.parent.parent.visible) continue; M.copy(b.matrixWorld).invert().multiply(a.matrixWorld); const p = a.geometry.attributes.position.array, bb = b.geometry.boundingBox; for (let k = 0; k < p.length; k += 3) { v.set(p[k], p[k + 1], p[k + 2]).applyMatrix4(M); if ((v.x / bb.max.x) ** 2 + (v.z / bb.max.z) ** 2 < .8 && v.y < bb.max.y - .15 && v.y > bb.min.y) r.voisins++; } }
    return r; };
  window.suite = (n, f, k = 2) => { const pire = {}; for (let i = 0; i < n; i++) { f && f(i / (n - 1), i); S.avancer(k); const r = croise(); for (const c in r) { const w = c === 'ecart' ? -r[c] : r[c]; if (!(c in pire) || w > pire[c][0]) pire[c] = [w, i]; } } pire.ecart[0] *= -1; return pire; }; }"""
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_context(viewport={"width": L, "height": H}, has_touch=L < 900, is_mobile=L < 900).new_page()
    g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=45000); g.wait_for_timeout(1300); g.evaluate("S.avancer(90)"); g.evaluate(JS); mal = 0
    ESSAIS = {"repos": "suite(30)", "entree": "(S.entrer(), suite(70))", "elan": "(S.rail.v = 7, suite(45))", "pousse": "suite(60, (u, i) => { if (i % 9 === 0) S.pousser((i % 4) * .3 - .4, 1.4); })",
              "visite": "suite(130, u => { S.etat.tour = S.etat.tourL = Math.min(4, u * 4.1); })", "fiche": "(S.etat.tour = S.etat.tourL = 0, S.avancer(40), S.ficheOuvrir(), suite(45))", "ferme": "(S.ficheFermer(), suite(40))", "sac": "(S.auSac(document.querySelector('#ouvrir-sac').getBoundingClientRect()), suite(75, null, 1))"}
    for s in SC:
        for q in ([s, "ferme"] if s == "fiche" else [s]):
            r = g.evaluate("() => " + ESSAIS[q]); g.evaluate("S.avancer(60)"); d = []
            for k, (v, i) in r.items():
                ok = v >= .0174 if k == "ecart" else v <= (0 if k == "etiquette" else 12); mal += not ok
                d.append(f"{'' if ok else '✗ '}{k} {round(v, 4)}{'' if ok else f' (image {i})'}")
            print(f"{q:8}", " · ".join(d))
    n.close(); print("TOUT PASSE" if not mal else f"{mal} croisement(s)"); sys.exit(bool(mal))
