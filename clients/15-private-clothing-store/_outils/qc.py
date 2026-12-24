# -*- coding: utf-8 -*-
"""PCS. · le contrôle, dans un vrai Chrome (serveur : python _outils/servir.py 8797).
    python qc.py [url] [statique|catalogue|achat|categories|ordinateur|formats|secours|fiche|fichepc ...]   sans nom : tout. Chaque lot est indépendant : on peut les lancer côte à côte."""
import json, re, sys, urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); SITE = Path(__file__).resolve().parents[1] / "site"
URL = next((a for a in sys.argv[1:] if a.startswith("http")), "http://127.0.0.1:8797"); LOTS = [a for a in sys.argv[1:] if not a.startswith("http")] or ["statique", "catalogue", "achat", "categories", "ordinateur", "formats", "secours", "fiche", "fichepc", "photos", "photospetit", "photospc"]
ok = ko = 0
def dit(c, t, d=""):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print("✗", t, d)
def page(n, l, h, tel=False, dpr=1, **k):
    c = n.new_context(viewport={"width": l, "height": h}, is_mobile=tel, has_touch=tel, device_scale_factor=dpr, **k); g = c.new_page(); g.er = []
    g.on("pageerror", lambda e: g.er.append("ERREUR " + str(e)[:200])); g.on("console", lambda m: g.er.append(m.text[:200]) if m.type == "error" else None); g.on("response", lambda r: g.er.append(f"{r.status} {r.url}") if r.status >= 400 else None); return g
def entre(g, q="?vite"):
    g.goto(URL + "/" + q, timeout=90000); g.wait_for_selector("#porte.fini", state="attached", timeout=90000)
CAT = json.loads((Path(__file__).parent / "catalogue.json").read_text(encoding="utf-8")); PAIRES = CAT["paires"]; net = lambda s: re.sub(r"\s+", " ", s.replace("\u00a0", " ")).strip(); F = lambda n: f"{n:,}".replace(",", " ") + " F CFA"
MSG = lambda g: urllib.parse.unquote(g.get_attribute("#commander", "href"))

def statique():
    h = (SITE / "index.html").read_text(encoding="utf-8"); tout = h + "".join(f.read_text(encoding="utf-8") for f in (SITE / "assets/js").glob("*.js") if f.name != "son.js"); vis = re.sub(r"<(script|style)[\s\S]*?</\1>|<[^>]+>", " ", h)
    dit("—" not in tout, "aucun tiret cadratin"); dit('content="noindex"' in h, "aperçu en noindex"); dit("2290166025312" in tout and not re.search(r"wa\.me/(?!2290166025312|\$)", tout), "un seul numéro WhatsApp")
    dit(not re.search(r"@(gmail|yahoo|hotmail|icloud)|maryse", tout, re.I), "ni e-mail ni trace d'un autre client"); dit(not re.search(r"\b(neuve?s?|authentique|en stock|garantie?|original)\b", vis, re.I), "aucune promesse inventée", re.findall(r"\b(neuve?s?|authentique|en stock|garantie?|original)\b", vis, re.I))
    dit(not re.search(r"\d[\d  ]*(F|FCFA)\b", vis), "aucun prix écrit à la main dans la page"); vs = set(re.findall(r"\?v=(\w+)", tout)); dit(len(vs) == 1, "une seule marque de version", vs)
    for r in re.findall(r'(?:src|href)="(assets/[^"?]+)', h): dit((SITE / r).exists(), "fichier présent", r)
    p1 = sum((SITE / f).stat().st_size for f in ("index.html", "assets/app.css", "assets/js/main.js", "assets/js/pieces.js", "assets/js/paires.js", "assets/js/bruits.js", "assets/fonts/anybody.woff2")); dit(p1 < 320 * 1024, "premier écran sous 320 Ko", p1 // 1024); print("   premier écran", p1 // 1024, "Ko")
    sys.path.insert(0, "C:/Users/USER/nebula-apercus/_socle")
    try: import verifier_son; v = verifier_son.lufs(SITE / "assets/son/private.mp3"); dit(v and abs(v + 12) < 1.5, "musique à -12 LUFS", v)
    except ImportError: print("   (socle absent : son non mesuré)")

# les vrais noms, prix et pointures de catalogue.json, partout où ils se lisent, et la forme 3D de chacune
def aller(g, i, tel=False): # comme un client : l'onglet de la catégorie, puis la flèche
    k = next(k for k, c in enumerate(CAT["categories"]) if c["id"] == PAIRES[i]["cat"]); d = next(j for j, p in enumerate(PAIRES) if p["cat"] == PAIRES[i]["cat"]); geste = (lambda e: e.tap()) if tel else (lambda e: e.click()); geste(g.locator("#rayons button").first); g.wait_for_timeout(90); geste(g.locator("#rayons button").nth(k + 1)); g.wait_for_timeout(120)
    # au doigt, à l'endroit de la flèche : `tap()` fait défiler la page quand la flèche bouge encore, ce qu'aucun client ne fait
    b = g.locator(".fleche.d").bounding_box(); x, y = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2
    for _ in range(i - d): (g.touchscreen.tap if tel else g.mouse.click)(x, y); g.wait_for_timeout(120)
def catalogue(n):
    g = page(n, 1440, 900); entre(g); dit(g.locator(".carte").count() == len(PAIRES), "toutes les paires pendent dans la penderie", g.locator(".carte").count())
    cartes = g.evaluate("[...document.querySelectorAll('.carte')].map(c => c.textContent)")
    for i, p in enumerate(PAIRES):
        c = net(cartes[i]); prix = F(p["prix"]) if p.get("prix") else "Prix sur WhatsApp"; po = p.get("pointures") or []; dit(net(p["nom"]) in c and p["marque"] in c and prix in c and (po[0] in c if po else "à confirmer" in c), "la carte dit vrai", (p["id"], c))
        aller(g, i); s = net(g.inner_text("#infos")); dit(net(p["nom"]).lower() in s.lower() and prix in s, "le cordon dit vrai", (p["id"], s))
        for f in ("forme.bin", "loin.bin", "couleur.webp", "relief.webp") if p["id"] != "hue-man" else (): dit((SITE / "assets/3d" / p["id"] / f).exists(), "fichier 3D", (p["id"], f))
        im = SITE / "assets/images/paires" / f"{p['id']}.webp"; dit(im.exists(), "vignette", p["id"])
    dit(len(set(cartes)) == len(cartes), "aucune fiche en double"); dit(not g.er, "console vide (catalogue)", g.er); g.context.close()

def achat(n):
    g = page(n, 390, 844, True, 1); entre(g); dit(g.evaluate("getComputedStyle(document.body).overflow") != "hidden", "la porte est ouverte, la page défile"); compte = lambda v: g.wait_for_function("v => document.querySelector('#compte').textContent === v", arg=v, timeout=12000)
    for s in ("#infos h2", "#infos [data-ajout]", "#infos [data-fiche]", "#rayons button[aria-selected=true]"): b = g.locator(s).first.bounding_box(); dit(b and b["y"] + b["height"] <= 844 and b["x"] >= 0 and b["x"] + b["width"] <= 390, "visible dès l'entrée", s)
    b = g.locator("#rayons button"); b.nth(0).tap(); g.wait_for_timeout(500); dit("vêtements" in g.inner_text("#infos").lower(), "le rayon vêtements se décrit"); dit("wa.me/2290166025312?text=" in g.get_attribute("#infos a", "href"), "vêtements : demande sur WhatsApp"); b.nth(1).tap(); g.wait_for_timeout(900)
    un = PAIRES[0]; g.locator("#infos [data-ajout]").tap(); dit(g.locator("#infos .tisse.cours").count() == 1, "le bouton dit que ça part"); compte("1"); dit(True, "la paire est dans le panier"); g.wait_for_timeout(300); dit(g.locator("#mot.la button").count() == 1, "« Voir le panier » proposé"); g.locator("#mot button").tap(); g.wait_for_timeout(900)
    m = net(MSG(g)); dit(g.locator("#sac.la").count() == 1 and g.locator(".ligne").count() == 1, "le sac s'ouvre avec la pièce"); dit(net(un["nom"]) in m and "pointure 44" in m and F(un["prix"]) in m, "message : vrai nom, pointure, prix", m); g.locator("[data-plus]").tap(); g.wait_for_timeout(150); m = net(MSG(g)); dit(g.inner_text("#compte") == "2" and "× 2" in m and "Total : " + F(un["prix"] * 2) in m, "quantité, total", m)
    g.fill("[name=prenom]", "Awa & Fils"); g.fill("[name=quartier]", "Fidjrossè"); m = MSG(g); dit("Prénom : Awa & Fils" in m and "Quartier : Fidjrossè" in m, "message : prénom et quartier (accents, &)", m)
    g.locator("[data-moins]").tap(); g.wait_for_timeout(120); g.locator("[data-moins]").tap(); g.wait_for_timeout(150); dit(g.locator("#sac.sans").count() == 1, "sac vide : la commande disparaît"); g.locator("#mot button").tap(); g.wait_for_timeout(200); dit(g.locator(".ligne").count() == 1, "retrait annulable"); g.locator("#fermer-sac").tap(); g.wait_for_timeout(700)
    # une deuxième paire sans pointure, depuis la fiche ; une troisième sans prix, depuis la penderie
    k = next(i for i, p in enumerate(PAIRES) if not p.get("pointures")); s = next(i for i, p in enumerate(PAIRES) if not p.get("prix")); aller(g, k, True); g.wait_for_timeout(1800); g.locator("#infos [data-fiche]").tap(); g.wait_for_timeout(1200); dit(g.locator("#fiche.la").count() == 1, "la fiche s'ouvre"); f = net(g.inner_text("#fiche")); dit(net(PAIRES[k]["nom"]).lower() in f.lower() and F(PAIRES[k]["prix"]) in f and "confirmer" in f, "la fiche dit vrai", f)
    dit(g.evaluate("(() => { const b = document.querySelector('.vers-cat'), r = b.getBoundingClientRect(); return r.height >= 43 && getComputedStyle(b).animationName.includes('cat-bat') && b.getAttribute('href') === '#portes'; })()"), "le bouton « Les catégories » se voit et clignote"); dit("vraies photos" not in g.content(), "« Demander les vraies photos » est retiré"); g.locator("#fiche [data-ajout]").tap(); g.wait_for_selector("#sac.la", timeout=14000); g.wait_for_timeout(700); dit("pointure à confirmer" in MSG(g), "message : pointure à confirmer", MSG(g)); g.locator("#fermer-sac").tap(); g.wait_for_timeout(700)
    c = g.locator(".carte").nth(s); c.scroll_into_view_if_needed(); g.wait_for_timeout(500); c.locator("[data-ajout]").tap(); compte("3"); g.wait_for_timeout(1500); g.locator("#ouvrir-sac").tap(); g.wait_for_timeout(700); m = net(MSG(g)); dit(g.locator(".ligne").count() == 3 and "Total : " + F(un["prix"] + PAIRES[k]["prix"]) + ", sans compter " + net(PAIRES[s]["nom"]) in m and "prix à confirmer" in m, "trois paires : total juste, la paire sans prix à part", m)
    g.locator("#fermer-sac").tap(); g.wait_for_timeout(600); g.reload(); g.wait_for_selector("#porte.fini", state="attached", timeout=45000); dit(g.inner_text("#compte") == "3", "le sac survit au rechargement"); g.evaluate("scrollTo(0, 0)"); g.locator("#tirette").tap(); g.wait_for_timeout(1500); dit(g.evaluate("document.documentElement.hasAttribute('data-nuit')"), "la lampe s'éteint"); dit(g.evaluate("!!document.querySelector('audio')"), "la musique est là"); dit(not g.er, "console vide (téléphone)", g.er); g.context.close()

# une salle par catégorie : les onglets, les portes, le tri
def categories(n):
    g = page(n, 1440, 900); entre(g); C = CAT["categories"]; b = g.locator("#rayons button"); dit(b.count() == len(C) + 2, "un onglet par catégorie", b.count())
    for k, c in enumerate(C):
        b.nth(k + 1).click(); g.wait_for_timeout(500); l = [p for p in PAIRES if p["cat"] == c["id"]]; s = net(g.inner_text("#infos")); dit(net(l[0]["nom"]).lower() in s.lower(), "l'onglet mène à sa première paire", (c["id"], s)); dit(b.nth(k + 1).get_attribute("data-n") == f"1/{len(l)}", "l'onglet compte ses paires", c["id"])
    faces = g.locator(".face"); nf = faces.count(); dit(nf == len(C) + 2, "une porte par catégorie", nf)
    for k in range(nf):
        g.evaluate("([k, n]) => { const p = document.querySelector('#portes'); scrollTo(0, p.offsetTop + (p.offsetHeight - innerHeight) * k / (n - 1)); }", [k, nf]); g.wait_for_timeout(700)
        dit(g.evaluate("i => { const f = document.querySelectorAll('.face')[i], b = f.querySelector('.tisse').getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !f.inert && f.contains(e); }", k), "la porte regardée se touche", k)
    g.evaluate("([k, n]) => { const p = document.querySelector('#portes'); scrollTo(0, p.offsetTop + (p.offsetHeight - innerHeight) * k / (n - 1)); }", [3, nf]); g.wait_for_timeout(700); g.locator(".face").nth(3).locator(".tisse").click(); g.wait_for_timeout(1600); l = [p for p in PAIRES if p["cat"] == C[2]["id"]]; dit(g.evaluate("scrollY") == 0 and net(l[0]["nom"]).lower() in net(g.inner_text("#infos")).lower(), "« Entrer » mène dans la salle", net(g.inner_text("#infos")))
    vus = lambda: g.evaluate("[...document.querySelectorAll('.carte:not([hidden]) [data-ajout]')].map(b => b.dataset.ajout)"); g.evaluate("document.querySelector('#paires').scrollIntoView()"); g.wait_for_timeout(400)
    for c in C: g.locator(f"#tri-cat button[data-v='{c['nom']}']").click(); g.wait_for_timeout(700); dit(sorted(vus()) == sorted(p["id"] for p in PAIRES if p["cat"] == c["id"]), "tri par catégorie", (c["nom"], vus()))
    g.locator("#tri-cat button").first.click(); g.wait_for_timeout(600); g.locator("#tri-pointure button[data-v='43']").click(); g.wait_for_timeout(700); v = sorted(p["id"] for p in PAIRES if any("43" in t.split("-") for t in p.get("pointures") or [])); dit(sorted(vus()) == v, "tri par pointure 43", (vus(), v)); g.locator("#tri-marque button").nth(1).click(); g.wait_for_timeout(700)
    dit(net(g.inner_text("#tri-n")).startswith(f"{len(vus())} paire") or not vus(), "le compte suit le tri", g.inner_text("#tri-n")); dit(not g.er, "console vide (catégories)", g.er); g.context.close()

def ordinateur(n):
    g = page(n, 1440, 900); entre(g); g.wait_for_timeout(1500); g.mouse.move(700, 380); g.mouse.down(); [g.mouse.move(700 + i * 40, 380) for i in range(1, 15)]; g.mouse.up(); g.wait_for_timeout(900); dit(g.get_attribute("#rayons button:nth-child(1)", "aria-selected") == "true", "glisser le cordon mène aux vêtements"); g.locator("#rayons button").nth(1).click(); g.wait_for_timeout(1300); g.keyboard.press("ArrowRight"); g.wait_for_timeout(900); dit(net(PAIRES[1]["nom"]).lower() in net(g.inner_text("#infos")).lower(), "la flèche du clavier passe à la suivante"); g.keyboard.press("ArrowLeft"); g.wait_for_timeout(1300)
    g.mouse.click(720, 330); g.wait_for_timeout(1000); dit(g.locator("#fiche.la").count() == 1, "toucher la paire ouvre la fiche"); g.keyboard.press("Escape"); g.wait_for_timeout(600); dit(g.locator("#fiche.la").count() == 0, "Échap ferme la fiche"); g.locator("#ouvrir-sac").focus(); g.keyboard.press("Enter"); g.wait_for_timeout(500); dit(g.locator("#sac.la").count() == 1, "le sac au clavier"); g.keyboard.press("Escape"); g.wait_for_timeout(500); dit(g.evaluate("document.activeElement.id") == "ouvrir-sac", "le foyer revient au bouton")
    # la perte de la carte graphique (veille, autre appli) : la page se relance seule, le sac est gardé
    g.evaluate("document.querySelector('#scene').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext()"); g.wait_for_timeout(2500); g.wait_for_selector("#porte.fini", state="attached", timeout=45000); dit(g.locator("#infos [data-ajout]").is_visible(), "carte perdue : la page revient seule")
    g.er = [e for e in g.er if "context" not in e.lower()]; dit(not g.er, "console vide (ordinateur)", g.er); g.context.close()

def formats(n):
    for l, h, t in ((1364, 681, False), (320, 568, True), (360, 740, True), (390, 844, True), (430, 932, True), (844, 390, True), (768, 1024, True), (1024, 768, False), (1440, 900, False), (1920, 1080, False)):
        g = page(n, l, h, t); entre(g); dit(g.evaluate("document.documentElement.scrollWidth <= innerWidth"), "aucun débordement", (l, h)); r = g.evaluate("""() => [...document.querySelectorAll('#infos *, #rayons, #rayons [aria-selected=true], .marque, .outils button')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.top < -20); }).map(e => e.className || e.textContent.slice(0, 20))"""); dit(not r, "tout tient à l'entrée", (l, h, r)); dit(g.evaluate("() => { const z = document.querySelector('#rayons'), a = z.scrollLeft; z.scrollTo({ left: 9999, behavior: 'instant' }); const b = z.lastElementChild.getBoundingClientRect(), ok = b.right <= innerWidth + 1 && b.left >= 0; z.scrollTo({ left: a, behavior: 'instant' }); return ok; }"), "la dernière catégorie s'atteint", (l, h)); r = g.evaluate("() => [...document.querySelectorAll('.choix button')].filter(e => { const b = e.getBoundingClientRect(); return b.left < 0 || b.right > innerWidth - 6; }).map(e => e.textContent)"); dit(not r, "chaque filtre est entier à l'écran", (l, h, r))
        r = g.evaluate("""() => { const a = document.querySelector('#infos').getBoundingClientRect(), t = document.querySelector('#tete').getBoundingClientRect(); return a.top > t.bottom - 30; }"""); dit(r, "le titre ne touche pas l'en-tête", (l, h)); r = g.evaluate("""() => [...document.querySelectorAll('button, a')].filter(e => { const b = e.getBoundingClientRect(); return b.width && e.checkVisibility({ visibilityProperty: true }) && !e.closest('.saut, .fin-l, .marque') && !e.classList.contains('saut') && (e.closest('.face') ? e.offsetHeight : b.height) < 43; }).map(e => e.textContent.trim().slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().height))"""); dit(not r, "cibles d'au moins 44 px", (l, r)); g.context.close()

def secours(n):
    g = page(n, 390, 844, True, reduced_motion="reduce"); entre(g, ""); g.locator("#infos [data-ajout]").tap(); g.wait_for_function("document.querySelector('#compte').textContent === '1'", timeout=9000); dit(not g.er, "mouvement réduit : on commande", g.er); g.context.close()
    g = page(n, 390, 844, True); g.add_init_script("HTMLCanvasElement.prototype.getContext = () => null"); entre(g, ""); dit(g.locator("#secours").is_visible(), "sans 3D : la photo prend la place"); g.locator("#infos [data-ajout]").tap(); g.wait_for_function("document.querySelector('#compte').textContent === '1'", timeout=9000); dit(True, "sans 3D : on commande"); g.locator("#infos [data-fiche]").tap(); g.wait_for_timeout(700); dit(g.locator("#fiche.la").count() == 1, "sans 3D : la fiche"); dit(not [e for e in g.er if "ERREUR" in e], "sans 3D : aucune erreur", g.er); g.context.close()
    g = page(n, 390, 844, True, java_script_enabled=False); g.goto(URL); dit("wa.me/2290166025312" in g.content(), "sans JavaScript : le numéro WhatsApp"); g.context.close()

# la photo du modèle : dans la fiche, sous le bouton ; on glisse (ou on touche la paire) et elle est là, entière, sans autre fenêtre
def photos(n, F=((390, 844, True),)):
    A = [(i, p["id"], len(list((SITE / "assets/images/photos" / p["id"]).glob("[0-9]*.webp")))) for i, p in enumerate(PAIRES)]; dit(all(a[2] for a in A), "chaque paire a sa photo", [a[1] for a in A if not a[2]])
    VUE = "() => { const f = document.querySelector('#photo-vraie img'), b = f.getBoundingClientRect(), k = document.querySelector('.feuille').getBoundingClientRect(); return { src: f.getAttribute('src'), nw: f.naturalWidth, w: b.width, h: b.height, haut: b.top, bas: b.bottom, g: b.left >= k.left && b.right <= k.right, H: innerHeight, s: document.querySelector('.glisse').scrollTop }; }"
    ok = lambda r, q: f"/{q}/1.webp" in r["src"] and r["nw"] > 390 and r["w"] > 100 and r["haut"] >= 0 and r["bas"] <= r["H"] + 1 and r["g"]
    for l, h, t in F:
        g = page(n, l, h, t); g.set_default_timeout(9000); entre(g); dit(g.locator(".badge").count() == len(A), "un badge par paire", g.locator(".badge").count()); dit(not g.locator("#photos, #tirage, #vraies").count(), "plus de fenêtre à part"); mauvais = []
        for i, q, k in A if l == 390 else A[-3:]:
            g.locator(f".voir[data-fiche='{i}']").evaluate("e => e.click()"); g.wait_for_timeout(750); g.wait_for_function("document.querySelector('#photo-vraie img').complete"); g.wait_for_timeout(150); a = g.evaluate(VUE)
            if t: g.locator(".glisse").evaluate("e => e.scrollTo({ top: 9999, behavior: 'instant' })"); g.wait_for_timeout(120)
            r = g.evaluate(VUE)
            if not ok(r, q) or (t and not 20 < a["H"] - a["haut"] < 80): mauvais.append((q, a, r))
            g.locator("#raccrocher").evaluate("e => e.click()"); g.wait_for_timeout(350)
        dit(not mauvais, "chaque fiche montre SA photo, entière, et son haut dépasse avant de glisser", (l, mauvais[:2]))
        i, q, k = A[-1]; b = g.locator(f"[data-photos='{i}']"); b.evaluate("e => e.scrollIntoView({ block: 'center', behavior: 'instant' })"); g.wait_for_timeout(500); b.click(); g.wait_for_timeout(2200); r = g.evaluate(VUE); dit(ok(r, q), "le badge « Photo » mène à la photo", (l, r))
        if t:
            y = h * .27; g.locator(".glisse").evaluate("e => e.scrollTo({ top: 0, behavior: 'instant' })"); g.wait_for_timeout(400); g.touchscreen.tap(l * .5, y); g.wait_for_timeout(1300); r = g.evaluate(VUE); dit(ok(r, q) and r["s"] > 40, "toucher la paire 3D fait monter sa photo", (l, r)); g.touchscreen.tap(l * .85, h * .19); g.wait_for_timeout(1300); dit(g.evaluate(VUE)["s"] < 2, "toucher encore : on revient à la paire", l)
            c = g.context.new_cdp_session(g); x, y = l * .5, h - 90; c.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]})
            for d in range(1, 13): c.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y - d * h * .045}]}); g.wait_for_timeout(16)
            c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); g.wait_for_timeout(900); r = g.evaluate(VUE); dit(r["s"] > 60 and g.evaluate("scrollY") < 2 and g.evaluate("getComputedStyle(document.querySelector('.glisse')).overflowY") == "hidden", "un doigt fait monter la fiche, la page derrière ne bouge pas (iPhone)", (l, r)); g.evaluate("scrollTo(0, 600)"); g.wait_for_timeout(300); dit(g.evaluate("scrollY") < 2, "la page derrière revient toujours à sa place", l); y = h * .5; c.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]}); [(c.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": x, "y": y + d * h * .03}]}), g.wait_for_timeout(16)) for d in range(1, 13)]; c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); g.wait_for_timeout(900); dit(g.evaluate(VUE)["s"] < r["s"] - 60 and g.locator("#fiche.la").count() == 1, "le doigt vers le bas ramène à la paire", (l, g.evaluate(VUE))); g.locator(".glisse").evaluate("e => e.scrollTo({ top: 0, behavior: 'instant' })"); g.wait_for_timeout(300)
        x, y = l * (.5 if t else .3), h * (.25 if h < 600 else .3); g.mouse.move(x, y); g.mouse.down(); g.mouse.move(x + 90, y, steps=4); g.mouse.up(); g.wait_for_timeout(700); dit(g.evaluate(VUE)["s"] < 2, "tourner la paire ne fait pas monter la photo", l)
        g.keyboard.press("Escape"); g.wait_for_timeout(500); dit(not g.locator("#fiche.la").count(), "Échap ferme la fiche"); dit(not g.er, "console vide (photos)", (l, g.er)); g.context.close()

def photospetit(n): photos(n, ((320, 568, True),))
def photospc(n): photos(n, ((1440, 900, False),))

# la fiche vue de près : rien ne déborde, chaque bouton cadre ce qu'il dit, molette et double toucher zooment, et on peut mettre au sac de tout près
def fiche(n, FORMATS_FICHE=((390, 844, True), (320, 568, True))):
    fins = json.loads((Path(__file__).parent / "fines.json").read_text("utf-8")); dit(all((SITE / "assets/3d" / q / "etiquettes.webp").exists() for q in fins) and len(fins) == len(PAIRES) - 1, "les étiquettes fines de chaque paire", len(fins))
    for l, h, tel in FORMATS_FICHE:
        g = page(n, l, h, tel); entre(g, "?vite&essai"); g.wait_for_function("window.S", timeout=60000); t = f"{l}x{h}"; appui = (lambda s: g.locator(s).tap()) if tel else (lambda s: g.locator(s).click())
        for i in ((0, 10) if l in (390, 1440) else (10,)):
            aller(g, i, tel); g.wait_for_timeout(500); appui("#infos [data-fiche]"); g.wait_for_timeout(1100); g.wait_for_selector("[data-vue=etiquette]", timeout=20000)
            x = g.evaluate("[...document.querySelectorAll('.feuille>:not(.vues,#photo-vraie),.vues button:not([hidden]),.feuille h2')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.right > innerWidth + .5 || r.bottom > innerHeight + .5 || e.scrollWidth > e.clientWidth + 1) }).map(e => e.textContent.trim().slice(0, 30))"); dit(not x, "rien ne déborde de la fiche", (t, PAIRES[i]["id"], x))
            for v in ("derriere", "dessus", "etiquette"): appui(f"[data-vue={v}]"); g.wait_for_timeout(350); dit(g.get_attribute(f"[data-vue={v}]", "aria-pressed") == "true" and g.locator(".vues [aria-pressed=true]").count() == 1, "le bouton suit", (t, v))
            g.wait_for_timeout(700); dit(g.evaluate("S.loupe.zc") > 1.5, "l'étiquette est vue de près", (t, g.evaluate("S.loupe.zc"))); r = g.locator("[data-vue=etiquette]").bounding_box(); dit(r["x"] >= 0 and r["x"] + r["width"] <= l, "le compte « 1/3 » tient dans l'écran", (t, r))
            appui("[data-vue=cote]"); g.wait_for_timeout(500); dit(g.evaluate("S.loupe.zc") < 1.05, "retour à la paire entière", t); x, y = l * (.5 if tel else .3), h * (.25 if h < 600 else .3)
            if tel: g.touchscreen.tap(x, y); g.wait_for_timeout(60); g.touchscreen.tap(x, y)
            else: g.mouse.move(x, y); g.mouse.wheel(0, -500)
            g.wait_for_timeout(400); dit(g.evaluate("S.loupe.zc") > 1.4, "double toucher ou molette : on s'approche", (t, g.evaluate("S.loupe.zc"))); dit(g.evaluate("document.querySelector('.glisse').scrollTop") < 2, "zoomer ne fait pas monter la photo", t); appui("#raccrocher"); g.wait_for_timeout(900)
        appui("#infos [data-fiche]"); g.wait_for_timeout(900); appui("[data-vue=etiquette]"); g.wait_for_timeout(500); appui("#fiche [data-ajout]"); g.wait_for_selector("#sac.la", timeout=16000); g.wait_for_timeout(400); dit(g.inner_text("#compte") == "1" and g.evaluate("S.loupe.zc") < 1.05, "mise au sac depuis l'étiquette", t); dit(not g.er, "console vide (fiche)", (t, g.er)); g.context.close()

def fichepc(n): fiche(n, ((1440, 900, False), (1024, 768, False)))

if "statique" in LOTS: statique()
if set(LOTS) - {"statique"}:
    with sync_playwright() as p:
        n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"])
        for l in LOTS:
            if l != "statique": globals()[l](n)
        n.close()
print(" ".join(LOTS), ":", ok, "verts,", ko, "rouges"); sys.exit(1 if ko else 0)
