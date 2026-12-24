# -*- coding: utf-8 -*-
"""Le suivi de la main sur un iPhone d'avant iOS 17 et avec une connexion qui coupe (panne du 24/12 au soir : « Votre téléphone n'arrive pas à suivre la main »).
    python _outils/essai_main.py servir   puis   python _outils/qc_main_vieux.py vieux|coupure|panne|moteur|refus [dossier des captures]
    vieux   : iOS 16, ouvrier sans WebGL : la page prend le relais, rien n'est téléchargé deux fois, deux touches ne lancent qu'une ouverture
    coupure : chaque morceau échoue deux fois : ça marche quand même
    panne   : plus de réseau : une carte pleine qui ne couvre ni le prix ni le bouton ; le réseau revient, « Main » reprend sans retélécharger
    moteur  : le téléphone ne sait vraiment pas : la carte dit quoi faire, avec un code à nous envoyer
    refus   : caméra refusée : la même carte
    retour  : le téléphone reprend la carte graphique (parti sur WhatsApp) : on le dit, et « Main » rouvre
    instagram, tiktok : navigateurs d'application sans caméra : la carte propose d'en sortir, sur la même paire
    chrome-iphone, chrome-android, firefox : le détecteur démarre (firefox : son vrai moteur, sans la 3D si le PC ne suit pas)"""
import collections, sys, time
from playwright.sync_api import sync_playwright
import os, threading; threading.Timer(280, lambda: (print("ROUGE trop long", flush=True), os._exit(1))).start()  # un minuteur à nous : « timeout » de Git Bash reste parfois bloqué
CAS = sys.argv[1]; OU = sys.argv[2] if len(sys.argv) > 2 else None; L, H = (320, 568) if "petit" in sys.argv else (375, 667); ok = ko = 0; N = collections.Counter(); ESSAIS = collections.Counter(); mort = [False]
UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1"
UA = {"instagram": "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 340.0.0.22.98", "tiktok": "Mozilla/5.0 (Linux; Android 13; SM-A145F; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/126.0 Mobile Safari/537.36 musical_ly_2023 BytedanceWebview/d8a21c6",
      "chrome-iphone": "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1", "chrome-android": "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"}.get(CAS, UA)
def dit(c, n, *d):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print("ROUGE", n, *d)
with sync_playwright() as p:
    a = ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"] + ([] if CAS == "refus" else ["--use-fake-ui-for-media-stream"])
    n = p.chromium.launch(args=a); g = n.new_context(viewport={"width": L, "height": H}, is_mobile=True, has_touch=True, user_agent=UA).new_page(); g.set_default_timeout(110000); er = []; g.on("pageerror", lambda e: er.append(str(e)))
    SANS = "if (self.OffscreenCanvas) { const g = OffscreenCanvas.prototype.getContext; OffscreenCanvas.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : g.call(this, t, ...r); }; }\n"
    def oeil(r): N["oeil.js"] += 1; r.fulfill(body=("" if CAS.startswith("chrome") else SANS) + r.fetch().text(), content_type="application/javascript")
    def mp(r):
        u = r.request.url.split("/mp/")[1]; ESSAIS[u] += 1
        if (mort[0] and "task" in u) or (CAS == "coupure" and ESSAIS[u] < 3 and "bundle" not in u): return r.abort()
        N[u] += 1; r.fallback()
    g.route("**/assets/js/oeil.js*", oeil); g.route("**/assets/mp/**", mp)
    if CAS == "moteur": g.add_init_script("const c = HTMLCanvasElement.prototype.getContext; let n = 0; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return window.SANSGL && /webgl/.test(t) ? null : c.call(this, t, ...r); }")
    if CAS == "retour": g.add_init_script("const c0 = HTMLCanvasElement.prototype.getContext; window.CTX = []; HTMLCanvasElement.prototype.getContext = function (t, ...r) { const x = c0.call(this, t, ...r); if (/webgl/.test(t) && x && !CTX.includes(x)) CTX.push(x); return x; }")
    if CAS == "instagram": g.add_init_script("Object.defineProperty(navigator, 'mediaDevices', { get: () => undefined })")
    if CAS in ("refus", "tiktok"): g.add_init_script("navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('non', 'NotAllowedError'))")
    g.goto("http://127.0.0.1:8792/?vite&essai"); g.wait_for_selector("#porte.fini", state="attached"); g.wait_for_function("window.S && window.MAIN"); g.wait_for_timeout(400); g.locator("#infos [data-fiche]").click(); g.wait_for_timeout(1300)
    E = lambda: g.evaluate("MAIN.etat()"); cap = lambda k: OU and g.screenshot(path=f"{OU}/{CAS}{L}-{k}.png"); mort[0] = CAS == "panne"; g.evaluate("SANSGL = true") if CAS == "moteur" else None; t = time.time(); g.locator("#main-go").click()
    if CAS == "vieux": g.wait_for_timeout(250); g.locator("#main-go").click(); g.wait_for_timeout(150); g.locator("#main-go").click()  # trois touches : allumer, arrêter, rallumer pendant le chargement
    g.wait_for_function("MAIN.etat().pret || !MAIN.etat().actif"); g.wait_for_timeout(60); e = E(); print(f"   {CAS} : {time.time() - t:.1f} s", {k: e[k] for k in ("actif", "pret", "phrase")})
    def carte():
        g.wait_for_timeout(1300); cap("carte"); r = g.evaluate("""() => { const B = s => { const e = typeof s === 'string' ? document.querySelector(s) : s, r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, d = document.querySelector('#main-dit'), s = getComputedStyle(d), f = document.querySelector('#fiche');
          const txt = [...f.querySelectorAll('.feuille h2, .feuille h3, .feuille [data-ajout], #main-go, #raccrocher')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden').map(e => [e.id || e.dataset.ajout !== undefined ? (e.id || 'ajouter') : e.tagName, ...B(e)]); return { la: d.matches('.la.carte'), fond: s.backgroundColor, c: B(d), txt, W: innerWidth, H: innerHeight, code: d.querySelector('code')?.textContent || '' }; }""")
        dit(r["la"] and r["fond"] in ("rgb(13, 13, 14)", "rgb(244, 244, 242)"), "la carte a un fond plein", r); c = r["c"]; dit(c[0] >= 0 and c[2] <= r["W"] and c[1] >= 0 and c[3] <= r["H"], "la carte tient dans l'écran", r)
        dit(len(r["txt"]) >= 3, "les textes à protéger sont trouvés", r); dit(all(t[3] <= c[0] or t[1] >= c[2] or t[4] <= c[1] or t[2] >= c[3] for t in r["txt"]), "la carte ne couvre ni le nom, ni « Ajouter », ni « Main »", c, r["txt"]); return r
    if CAS in ("instagram", "tiktok"):
        carte(); B = g.evaluate("[...document.querySelectorAll('#main-dit>div>*')].map(b => [b.textContent, b.getAttribute('href') || '', b.getBoundingClientRect().height])"); dit("navigateur" in e["phrase"] and len(B) == 2 and all(b[2] >= 44 for b in B), "la carte propose de sortir", e, B); print("   ", B)
        dit(B[0][1].startswith("x-safari-https://127" if CAS == "instagram" else "intent://127") and "paire=" in B[0][1], "le lien ouvre le bon navigateur, sur la même paire", B); g.locator("#main-dit button").click(); g.wait_for_timeout(200); dit("Lien copié" in g.inner_text("#main-dit"), "le lien se copie")
        g.goto("http://127.0.0.1:8792/?vite&essai&paire=3"); g.wait_for_selector("#fiche.la"); dit(g.evaluate("ICI()") == 3, "le lien copié rouvre la même paire")
    if CAS.startswith("chrome"): dit(e["pret"], "le détecteur démarre", e); dit(N["oeil.js"] == 1, "dans l'ouvrier, du premier coup", N["oeil.js"]); g.wait_for_timeout(1500); e = E(); dit(e["ms"] > 0, "il analyse", e); print("   une image en", round(e["ms"]), "ms")
    if CAS in ("vieux", "coupure"):
        dit(e["pret"], "le détecteur démarre", e); d = {k: v for k, v in N.items() if v > 1 and k != "oeil.js" and "bundle" not in k}; dit(not d, "rien n'est téléchargé deux fois", d); dit(sum(k.startswith("hand") for k in N) == 4, "le modèle arrive en morceaux", dict(N)); g.wait_for_timeout(1800); cap("pret"); e = E(); dit("Montrez" in e["phrase"] and e["ms"] > 0, "il cherche la main", e); print("   une image en", round(e["ms"]), "ms, dans la page")
    if CAS == "panne":
        r = carte(); dit("Connexion" in e["phrase"] and not r["code"], "il parle de la connexion", e); avant = sum(v for k, v in N.items() if "wasm" in k); mort[0] = False; g.locator("#main-go").click(); g.wait_for_timeout(300); dit(not g.evaluate("document.querySelector('#main-dit').matches('.carte')"), "la carte s'en va quand on reprend"); g.wait_for_function("MAIN.etat().pret || !MAIN.etat().actif"); dit(E()["pret"], "le réseau revient : ça repart", E()); d = {k: v for k, v in N.items() if v > 1 and ".wasm" in k}; dit(not d, "ce qui était chargé est gardé", d)
    if CAS == "moteur":
        r = carte(); dit("ne marche pas" in e["phrase"] and "iOS 16.6 · page" in r["code"], "il dit quoi faire et donne un code", e, r["code"]); print("   code :", r["code"]); g.locator("#main-dit").click(); g.wait_for_timeout(200); dit(not g.evaluate("document.querySelector('#main-dit').matches('.la')"), "un toucher ferme la carte"); g.evaluate("SANSGL = false"); g.locator("#fiche [data-ajout]").click()
        try: g.wait_for_function("document.querySelector('#compte').textContent === '1'", timeout=12000); dit(True, "ajout")
        except Exception: dit(False, "« Ajouter au panier » marche toujours", g.evaluate("[document.querySelector('#compte').textContent, localStorage['private:sac']]"))
    if CAS == "retour":
        dit(e["pret"], "le détecteur démarre", e); g.wait_for_timeout(800); g.evaluate("CTX.at(-1).getExtension('WEBGL_lose_context').loseContext()"); g.wait_for_function("!MAIN.etat().actif", timeout=15000); e = E(); dit("arrêté" in e["phrase"] and g.evaluate("document.querySelector('#main-dit').matches('.carte')"), "il le dit", e); r = g.evaluate("CTX.map(x => [x.canvas.id, x.isContextLost()])"); dit(["scene", False] in r, "la 3D du catalogue est intacte", r)
        g.locator("#main-go").click(); g.wait_for_function("MAIN.etat().pret || (!MAIN.etat().actif)"); dit(E()["pret"], "« Main » rouvre", E())
    if CAS == "refus": carte(); dit("Caméra refusée" in e["phrase"], "caméra refusée : il le dit", e)
    dit(not er, "aucune erreur", er[:3]); print(f"{CAS} {L}x{H} : {ok} verts, {ko} rouges", flush=True); threading.Timer(8, lambda: os._exit(0)).start(); n.close()  # le résultat d'abord : fermer Chrome peut se figer quand la carte graphique travaille
sys.stdout.flush(); os._exit(0)
