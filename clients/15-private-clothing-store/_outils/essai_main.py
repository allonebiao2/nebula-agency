# -*- coding: utf-8 -*-
"""Page d'essai « avec la main » (caméra) : le catalogue + le suivi de la main, dans _main/_dist, sans toucher à site/.
    python _outils/essai_main.py            construire
    python _outils/essai_main.py servir     construire puis servir sur http://127.0.0.1:8792
Publier : wrangler pages deploy _main/_dist --project-name private-clothing-store --branch essai-main --commit-dirty=true"""
import re, shutil, subprocess, sys
from pathlib import Path
import distribuer as D
R = Path(__file__).resolve().parent.parent; SRC = R / "_main"; OUT = SRC / "_dist"; MP = R.parent.parent / "labobine/vendor/mediapipe-1.2.0"; VER = "20261224m6"
if OUT.exists(): shutil.rmtree(OUT)
shutil.copytree(D.SITE, OUT)
avant = re.search(r"app\.css\?v=(\w+)", (OUT / "index.html").read_text("utf-8")).group(1)
def corriger(f, L):
    p = OUT / f; s = p.read_text("utf-8")
    for a, b in L:
        assert s.count(a) == 1, (f, s.count(a), a[:90]); s = s.replace(a, b)
    p.write_text(s, "utf-8", newline="")
corriger("assets/js/main.js", [("if (q.has('capture') || q.has('essai')) window.S = s;", "window.S = s;")])
corriger("assets/js/scene.js", [
    # la paire tenue : un décalage (p), une taille (e), un balancement (r), rappelés par des ressorts
    ("  function lentille(dt) {", """  const tenue = { p: V3(), v: V3(), but: null, e: 1, r: 0, i: 0 }, _t = V3();
  function mainPas(dt) { const h = tenue, n = 4, d = dt / n; if (!etat.fiche && etat.F < .02) { h.p.set(0, 0, 0); h.v.set(0, 0, 0); h.but = null; h.e = 1; h.r = h.i = 0; return; } const [k, c] = h.but ? [210, 25] : [95, 10.5]; if (h.but) _t.copy(h.but).sub(milieu()); else _t.set(0, 0, 0);
    for (let j = 0; j < n; j++) { h.v.x += ((_t.x - h.p.x) * k - h.v.x * c) * d; h.v.y += ((_t.y - h.p.y) * k - h.v.y * c) * d; h.v.z += ((_t.z - h.p.z) * k - h.v.z * c) * d; h.p.addScaledVector(h.v, d); }
    h.e = vers(h.e, h.but ? .74 : 1, 8, dt); h.r = vers(h.r, borne(-h.v.x * .16, -.6, .6), 9, dt); h.i = vers(h.i, borne(-h.v.y * .10, -.4, .4), 9, dt); if (!h.but && h.p.length() + h.v.length() < .002 && Math.abs(h.e - 1) < .002) { h.p.set(0, 0, 0); h.v.set(0, 0, 0); h.e = 1; h.r = h.i = 0; } }
  function lentille(dt) {"""),
    ("function poseFiche(s) { const e = grandeur(), c = milieu(), q = Q(etat.pitch, etat.yaw, 0, 'XYZ'),", "function poseFiche(s) { const e = grandeur() * tenue.e, c = milieu().add(tenue.p), q = Q(etat.pitch, etat.yaw, 0, 'XYZ').premultiply(Q(tenue.i, 0, tenue.r)),"),
    ("if (etat.seq) etat.seq(dt); placer(dt);", "if (etat.seq) etat.seq(dt); mainPas(dt); placer(dt);"),
    ("const l = loupe, immobile = NET &&", "const l = loupe, immobile = NET && !tenue.but && tenue.e === 1 && !tenue.p.lengthSq() &&"),
    ("placeFiche(h, b) { zone = b - h > .12 ? [h, b] : null;", "placeFiche(h, b) { const m0 = milieu(), g0 = grandeur(); zone = b - h > .12 ? [h, b] : null; if (etat.F > .5) { tenue.p.add(m0.sub(milieu())); tenue.e *= g0 / grandeur(); }"),
    ("    zoom(z, sec) {", "    tenir(x, y) { const k = (dist - .6) / dist; (tenue.but ||= V3()).set((x - .5) * Wv * k, -ty + .03 + (.5 - y) * vueH(), .95); refaire = 3; repos = 0; }, lacherMain() { tenue.but = null; }, tenue,\n    zoom(z, sec) {"),
])
shutil.copy(SRC / "geste.css", OUT / "assets/geste.css")
for f in ("geste.js", "oeil.js"): (OUT / "assets/js" / f).write_text((SRC / f).read_text("utf-8").replace("VERSION", VER), "utf-8", newline="")
corriger("index.html", [("</head>", f'<link rel="stylesheet" href="/assets/geste.css?v={avant}"></head>'), ("</body>", f'<script type="module" src="/assets/js/geste.js?v={avant}"></script></body>')])
for p in OUT.rglob("*"):
    if p.suffix in (".js", ".html", ".css"):
        s = p.read_text("utf-8")
        if avant in s: p.write_text(s.replace(avant, VER), "utf-8", newline="")
(OUT / "assets/mp/wasm").mkdir(parents=True); shutil.copy(MP / "vision_bundle.mjs", OUT / "assets/mp"); shutil.copy(MP / "LICENSE.txt", OUT / "assets/mp"); shutil.copy(SRC / "modeles/hand_landmarker.task", OUT / "assets/mp")
for f in (MP / "wasm").iterdir(): shutil.copy(f, OUT / "assets/mp/wasm")
(OUT / "_headers").write_text(D.ENTETES.replace("camera=()", "camera=(self)").replace("/*\n", "/*\n  X-Robots-Tag: noindex\n", 1), "utf-8"); (OUT / "404.html").write_text(D.PAGE_404, "utf-8")
for f in ("geste", "oeil", "scene", "main"): subprocess.run(["node", "--check", "--input-type=module"], input=(OUT / f"assets/js/{f}.js").read_bytes(), check=True)
print("prêt :", sum(1 for p in OUT.rglob("*") if p.is_file()), "fichiers,", round(sum(p.stat().st_size for p in OUT.rglob("*") if p.is_file()) / 1e6, 1), "Mo")
if "servir" in sys.argv:
    s = (Path(__file__).parent / "servir.py").read_text("utf-8").replace('"site")', '"_main", "_dist")'); sys.argv = ["servir.py", "8792"]; exec(compile(s, __file__, "exec"))
