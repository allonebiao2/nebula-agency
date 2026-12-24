# -*- coding: utf-8 -*-
"""Contrôle de la page d'essai « avec la main » : une main simulée joue les gestes, le vrai détecteur tourne derrière.
    python _outils/essai_main.py servir   puis   python _outils/qc_main.py [largeur hauteur] [dossier des captures]"""
import sys, json, time
from playwright.sync_api import sync_playwright
L, HT = (int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else (390, 780); OU = sys.argv[3] if len(sys.argv) > 3 else None; ok = ko = 0
def dit(c, n, *d):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print("ROUGE", n, *d)
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"]); t = L < 900
    c = n.new_context(viewport={"width": L, "height": HT}, is_mobile=t, has_touch=t); g = c.new_page(); er = []; ext = []
    g.on("console", lambda m: er.append(m.text) if m.type in ("error", "warning") and "INFO" not in m.text and "GL Driver" not in m.text and not __import__("re").match(r"[WI]\d{4} ", m.text) else None); g.on("pageerror", lambda e: er.append("ERREUR " + str(e))); g.on("request", lambda r: ext.append(r.url) if "127.0.0.1" not in r.url and not r.url.startswith(("blob:", "data:")) else None)
    g.goto("http://127.0.0.1:8792/?vite&essai", timeout=60000); g.wait_for_selector("#porte.fini", state="attached", timeout=60000); g.wait_for_timeout(600)
    g.wait_for_function("window.S && window.MAIN", timeout=20000); dit(not any("mp/" in e for e in g.evaluate("performance.getEntriesByType('resource').map(r => r.name)")), "rien de la caméra n'est chargé avant le bouton")
    g.locator("#infos [data-fiche]").click(); g.wait_for_timeout(1500); r = g.evaluate("() => { const a = document.querySelector('#main-go').getBoundingClientRect(), b = document.querySelector('#raccrocher').getBoundingClientRect(); const t = document.querySelector('#tirette').getBoundingClientRect(), x = (a.left + a.right) / 2, m = document.querySelector('#main-go'); return [a.left, a.right, a.height, b.right, innerWidth, a.left - 4 >= t.right || a.right + 4 <= t.left || a.top - 5 >= t.bottom, m.contains(document.elementFromPoint(x, a.top - 4)) && m.contains(document.elementFromPoint(x, a.bottom + 4))]; }"); dit(r[0] >= r[3] and r[1] <= r[4] and r[2] <= 36, "le petit bouton tient à côté de « Revenir »", r); dit(r[5], "il laisse la tirette libre", r); dit(r[6], "il se touche facilement (44 px)", r)
    cap = lambda k: OU and g.screenshot(path=f"{OU}/m{k}.png"); cap(0); E = lambda: g.evaluate("MAIN.etat()")
    g.evaluate("""() => { window.J = { x: .5, y: .45, k: 0, la: false }; MAIN.simule = () => { if (!J.la) return null; const P = MAIN.pose(J.k), l = .2, a = 4 / 3, c = [(P[4][0] + P[8][0]) / 2, (P[4][1] + P[8][1]) / 2], X = .16 + J.x * .68, Y = .14 + J.y * .66; return P.map(p => [1 - (X + (p[0] - c[0]) * l), Y + (p[1] - c[1]) * l * a]); };
      window.aller = (o, ms) => new Promise(f => { const d = { ...J }, t0 = performance.now(); const pas = () => { const u = Math.min(1, (performance.now() - t0) / ms); for (const k in o) J[k] = d[k] + (o[k] - d[k]) * u; u < 1 ? setTimeout(pas, 16) : f(); }; pas(); }); }""")
    def att(x):
        try: g.wait_for_function(x, timeout=9000)
        except Exception: pass
    t0 = time.time(); g.locator("#main-go").click(); g.wait_for_timeout(700); cap(1); g.wait_for_function("MAIN.etat().pret || !MAIN.etat().actif", timeout=150000); e = E(); dit(e["pret"], "le détecteur démarre", e, er); print(f"   détecteur prêt en {time.time() - t0:.1f} s"); g.wait_for_timeout(1300); dit(g.inner_text("#main-go").strip() == "Arrêter", "le bouton dit Arrêter"); dit("Montrez" in E()["phrase"], "sans main : il la demande", E()); cap(2); print("   une image analysée en", round(E()["ms"], 1), "ms")
    g.evaluate("J.la = true"); g.wait_for_timeout(300); a = g.evaluate("S.etat.yaw"); g.evaluate("aller({ x: .85 }, 700)"); cap(3); b = g.evaluate("S.etat.yaw"); g.evaluate("aller({ x: .1 }, 900)"); d = g.evaluate("S.etat.yaw"); dit(b - a > .8 and d < b - 1.5, "la main tourne la paire", a, b, d); dit(not E()["pince"], "ouverte, elle n'attrape rien", E())
    g.evaluate("aller({ x: .5 }, 400)"); y0 = g.evaluate("S.etat.yaw"); g.evaluate("aller({ k: 1 }, 260)"); att("MAIN.etat().tient"); e = E(); dit(e["tient"], "pincer attrape", e); g.wait_for_timeout(500); cap(4)
    g.evaluate("aller({ x: .2, y: .3 }, 450)"); cap(5); g.wait_for_timeout(500); q = g.evaluate("() => { const v = new S.T.Vector3(); S.paire.forEach(p => v.add(p.grp.position)); v.multiplyScalar(.5).project(S.cam); const c = document.querySelector('#scene'), e = MAIN.etat(); return [(v.x + 1) / 2 * c.clientWidth, (1 - v.y) / 2 * c.clientHeight, e.x * innerWidth, e.y * innerHeight]; }"); dit(abs(q[0] - q[2]) < 45 and abs(q[1] - q[3]) < 60, "la paire suit les doigts", q)
    g.evaluate("aller({ k: 0 }, 200)"); g.wait_for_timeout(1500); dit(not E()["tient"] and E()["actif"] and g.evaluate("S.tenue.p.length()") < .06 and g.locator("#compte").is_hidden(), "lâchée ailleurs, elle revient et rien n'est ajouté", E())
    g.evaluate("aller({ x: .5, y: .5, k: 1 }, 400)"); att("MAIN.etat().tient"); g.evaluate("J.la = false"); att("!MAIN.etat().tient"); dit(not E()["tient"] and g.locator("#compte").is_hidden(), "main perdue : rien n'est ajouté", E()); g.evaluate("J.la = true; J.k = 0"); g.wait_for_timeout(400)
    g.evaluate("aller({ k: 1 }, 250)"); att("MAIN.etat().tient"); g.evaluate("aller({ y: .92 }, 700)" if L < 900 else "aller({ y: .92, x: .33 }, 700)"); att("MAIN.etat().phrase.includes('Ouvrez')"); dit("Ouvrez" in E()["phrase"], "au-dessus du panier, il le dit", E()); cap(6)
    g.evaluate("aller({ k: 0 }, 180)"); g.wait_for_timeout(230); cap(7); g.wait_for_timeout(500); cap(8); g.wait_for_timeout(700); cap(9); g.wait_for_function("document.querySelector('#compte').textContent === '1' && document.querySelector('#sac.la')", timeout=12000); g.wait_for_timeout(900); cap(10); dit(True, "dans le panier"); dit(not E()["actif"] and g.evaluate("!document.querySelector('#main-vue video').srcObject"), "la caméra s'éteint toute seule", E()); dit(g.evaluate("sac => JSON.parse(localStorage['private:sac'])[0].n", 0) == 1, "une seule paire ajoutée")
    dit(not ext, "rien ne sort du site", ext[:3]); dit(not er, "console vide", er[:5]); n.close()
print(f"{L}x{HT} : {ok} verts, {ko} rouges")
