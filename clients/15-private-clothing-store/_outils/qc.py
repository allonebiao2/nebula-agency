# -*- coding: utf-8 -*-
"""PCS. · le contrôle, dans un vrai Chrome (serveur : python _outils/servir.py 8797).
    python qc.py [url] [achat|ordinateur|formats|secours|statique ...]   sans nom : tout. Chaque lot est indépendant : on peut les lancer côte à côte."""
import re, sys, urllib.parse
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); SITE = Path(__file__).resolve().parents[1] / "site"
URL = next((a for a in sys.argv[1:] if a.startswith("http")), "http://127.0.0.1:8797"); LOTS = [a for a in sys.argv[1:] if not a.startswith("http")] or ["statique", "achat", "ordinateur", "formats", "secours"]
ok = ko = 0
def dit(c, t, d=""):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print("✗", t, d)
def page(n, l, h, tel=False, dpr=1, **k):
    c = n.new_context(viewport={"width": l, "height": h}, is_mobile=tel, has_touch=tel, device_scale_factor=dpr, **k); g = c.new_page(); g.er = []
    g.on("pageerror", lambda e: g.er.append("ERREUR " + str(e)[:200])); g.on("console", lambda m: g.er.append(m.text[:200]) if m.type == "error" else None); g.on("response", lambda r: g.er.append(f"{r.status} {r.url}") if r.status >= 400 else None); return g
def entre(g, q="?vite"):
    g.goto(URL + "/" + q); g.wait_for_selector("#porte.fini", state="attached", timeout=45000)
MSG = lambda g: urllib.parse.unquote(g.get_attribute("#commander", "href"))

def statique():
    h = (SITE / "index.html").read_text(encoding="utf-8"); tout = h + "".join(f.read_text(encoding="utf-8") for f in (SITE / "assets/js").glob("*.js") if f.name != "son.js"); vis = re.sub(r"<(script|style)[\s\S]*?</\1>|<[^>]+>", " ", h)
    dit("—" not in tout, "aucun tiret cadratin"); dit('content="noindex"' in h, "aperçu en noindex"); dit("2290166025312" in tout and not re.search(r"wa\.me/(?!2290166025312|\$)", tout), "un seul numéro WhatsApp")
    dit(not re.search(r"@(gmail|yahoo|hotmail|icloud)|maryse", tout, re.I), "ni e-mail ni trace d'un autre client"); dit(not re.search(r"\b(neuve?s?|authentique|en stock|garantie?|original)\b", vis, re.I), "aucune promesse inventée", re.findall(r"\b(neuve?s?|authentique|en stock|garantie?|original)\b", vis, re.I))
    dit(not re.search(r"\d[\d  ]*(F|FCFA)\b", vis), "aucun prix inventé"); dit("prix: null" in tout, "prix absent = « Prix sur WhatsApp »"); vs = set(re.findall(r"\?v=(\w+)", tout)); dit(len(vs) == 1, "une seule marque de version", vs)
    for r in re.findall(r'(?:src|href)="(assets/[^"?]+)', h): dit((SITE / r).exists(), "fichier présent", r)
    p1 = sum((SITE / f).stat().st_size for f in ("index.html", "assets/app.css", "assets/js/main.js", "assets/js/pieces.js", "assets/js/bruits.js", "assets/fonts/anybody.woff2")); dit(p1 < 320 * 1024, "premier écran sous 320 Ko", p1 // 1024); print("   premier écran", p1 // 1024, "Ko")
    sys.path.insert(0, "C:/Users/USER/nebula-apercus/_socle")
    try: import verifier_son; v = verifier_son.lufs(SITE / "assets/son/private.mp3"); dit(v and abs(v + 12) < 1.5, "musique à -12 LUFS", v)
    except ImportError: print("   (socle absent : son non mesuré)")

def achat(n):
    g = page(n, 390, 844, True, 1); entre(g); dit(g.evaluate("getComputedStyle(document.body).overflow") != "hidden", "la porte est ouverte, la page défile")
    for s in ("#infos h2", "#infos [data-ajout]", "#infos [data-fiche]", "#rayons button"): b = g.locator(s).first.bounding_box(); dit(b and b["y"] + b["height"] <= 844 and b["x"] >= 0 and b["x"] + b["width"] <= 390, "visible dès l'entrée", s)
    b = g.locator("#rayons button"); b.nth(0).tap(); g.wait_for_timeout(500); dit("vêtements" in g.inner_text("#infos").lower(), "le rayon vêtements se décrit"); dit("wa.me/2290166025312?text=" in g.get_attribute("#infos a", "href"), "vêtements : demande sur WhatsApp"); b.nth(1).tap(); g.wait_for_timeout(400)
    g.locator("#infos [data-ajout]").tap(); dit(g.locator("#infos .tisse.cours").count() == 1, "le bouton dit que ça part"); g.wait_for_function("document.querySelector('#compte').textContent === '1'", timeout=12000); dit(True, "la paire est dans le sac"); g.wait_for_timeout(300); dit(g.locator("#mot.la button").count() == 1, "« Voir le sac » proposé"); g.locator("#mot button").tap(); g.wait_for_timeout(900)
    dit(g.locator("#sac.la").count() == 1 and g.locator(".ligne").count() == 1, "le sac s'ouvre avec la pièce"); g.locator("[data-plus]").tap(); g.wait_for_timeout(150); dit(g.inner_text("#compte") == "2", "quantité +1"); dit("× 2" in MSG(g) and "à confirmer" in MSG(g), "message : quantité et pointure à confirmer", MSG(g))
    g.fill("[name=prenom]", "Awa & Fils"); g.fill("[name=quartier]", "Fidjrossè"); m = MSG(g); dit("Prénom : Awa & Fils" in m and "Quartier : Fidjrossè" in m, "message : prénom et quartier (accents, &)", m)
    g.locator("[data-moins]").tap(); g.wait_for_timeout(120); g.locator("[data-moins]").tap(); g.wait_for_timeout(150); dit(g.locator("#sac.sans").count() == 1, "sac vide : la commande disparaît"); g.locator("#mot button").tap(); g.wait_for_timeout(200); dit(g.locator(".ligne").count() == 1, "retrait annulable"); g.locator("#fermer-sac").tap(); g.wait_for_timeout(700)
    g.locator("#infos [data-fiche]").tap(); g.wait_for_timeout(1200); dit(g.locator("#fiche.la").count() == 1, "la fiche s'ouvre"); g.locator(".pilules button").nth(3).tap(); g.wait_for_timeout(500); dit(g.get_attribute(".pilules button:nth-of-type(4)", "aria-pressed") == "true", "pointure 42 choisie"); g.locator("#fiche [data-ajout]").tap(); g.wait_for_selector("#sac.la", timeout=12000); g.wait_for_timeout(900); dit("pointure 42" in MSG(g), "message : pointure 42", MSG(g)); dit(g.locator(".ligne").count() == 2, "deux pointures, deux lignes")
    g.locator("#fermer-sac").tap(); g.wait_for_timeout(600); g.reload(); g.wait_for_selector("#porte.fini", state="attached", timeout=45000); dit(g.inner_text("#compte") == "2", "le sac survit au rechargement"); g.locator("#tirette").tap(); g.wait_for_timeout(1500); dit(g.evaluate("document.documentElement.hasAttribute('data-nuit')"), "la lampe s'éteint"); dit(g.evaluate("!!document.querySelector('audio')"), "la musique est là"); dit(not g.er, "console vide (téléphone)", g.er); g.context.close()

def ordinateur(n):
    g = page(n, 1440, 900); entre(g); g.mouse.move(700, 380); g.mouse.down(); [g.mouse.move(700 + i * 40, 380) for i in range(1, 15)]; g.mouse.up(); g.wait_for_timeout(900); dit(g.get_attribute("#rayons button:nth-child(1)", "aria-selected") == "true", "glisser le cordon mène aux vêtements"); g.locator("#rayons button").nth(1).click(); g.wait_for_timeout(1300); g.mouse.click(720, 330); g.wait_for_timeout(1000); dit(g.locator("#fiche.la").count() == 1, "toucher la paire ouvre la fiche"); g.keyboard.press("Escape"); g.wait_for_timeout(600); dit(g.locator("#fiche.la").count() == 0, "Échap ferme la fiche"); g.locator("#ouvrir-sac").focus(); g.keyboard.press("Enter"); g.wait_for_timeout(500); dit(g.locator("#sac.la").count() == 1, "le sac au clavier"); g.keyboard.press("Escape"); g.wait_for_timeout(500); dit(g.evaluate("document.activeElement.id") == "ouvrir-sac", "le foyer revient au bouton")
    for k, i in ((.18, 0), (.5, 1), (.85, 2)): g.evaluate("k => { const p = document.querySelector('#portes'); scrollTo(0, p.offsetTop + (p.offsetHeight - innerHeight) * k); }", k); g.wait_for_timeout(900); dit(g.evaluate("i => { const f = document.querySelectorAll('.face')[i], b = f.querySelector('.tisse').getBoundingClientRect(), e = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return !f.inert && f.contains(e); }", i), "la porte regardée se touche", i)
    dit(not g.er, "console vide (ordinateur)", g.er); g.context.close()

def formats(n):
    for l, h, t in ((1364, 681, False), (320, 568, True), (360, 740, True), (390, 844, True), (430, 932, True), (844, 390, True), (768, 1024, True), (1024, 768, False), (1440, 900, False), (1920, 1080, False)):
        g = page(n, l, h, t); entre(g); dit(g.evaluate("document.documentElement.scrollWidth <= innerWidth"), "aucun débordement", (l, h)); r = g.evaluate("""() => [...document.querySelectorAll('#infos *, #rayons button, .marque, .outils button')].filter(e => { const b = e.getBoundingClientRect(); return b.width && (b.left < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1 || b.top < -20); }).map(e => e.className || e.textContent.slice(0, 20))"""); dit(not r, "tout tient à l'entrée", (l, h, r))
        r = g.evaluate("""() => { const a = document.querySelector('#infos').getBoundingClientRect(), t = document.querySelector('#tete').getBoundingClientRect(); return a.top > t.bottom - 30; }"""); dit(r, "le titre ne touche pas l'en-tête", (l, h)); r = g.evaluate("""() => [...document.querySelectorAll('button, a')].filter(e => { const b = e.getBoundingClientRect(); return b.width && e.checkVisibility({ visibilityProperty: true }) && !e.closest('.saut, .fin-l, .marque') && !e.classList.contains('saut') && b.height < 43; }).map(e => e.textContent.trim().slice(0, 24) + ' ' + Math.round(e.getBoundingClientRect().height))"""); dit(not r, "cibles d'au moins 44 px", (l, r)); g.context.close()

def secours(n):
    g = page(n, 390, 844, True, reduced_motion="reduce"); entre(g, ""); g.locator("#infos [data-ajout]").tap(); g.wait_for_function("document.querySelector('#compte').textContent === '1'", timeout=9000); dit(not g.er, "mouvement réduit : on commande", g.er); g.context.close()
    g = page(n, 390, 844, True); g.add_init_script("HTMLCanvasElement.prototype.getContext = () => null"); entre(g, ""); dit(g.locator("#secours").is_visible(), "sans 3D : la photo prend la place"); g.locator("#infos [data-ajout]").tap(); g.wait_for_function("document.querySelector('#compte').textContent === '1'", timeout=9000); dit(True, "sans 3D : on commande"); g.locator("#infos [data-fiche]").tap(); g.wait_for_timeout(700); dit(g.locator("#fiche.la").count() == 1, "sans 3D : la fiche"); dit(not [e for e in g.er if "ERREUR" in e], "sans 3D : aucune erreur", g.er); g.context.close()
    g = page(n, 390, 844, True, java_script_enabled=False); g.goto(URL); dit("wa.me/2290166025312" in g.content(), "sans JavaScript : le numéro WhatsApp"); g.context.close()

if "statique" in LOTS: statique()
if set(LOTS) - {"statique"}:
    with sync_playwright() as p:
        n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"])
        for l in LOTS:
            if l != "statique": globals()[l](n)
        n.close()
print(" ".join(LOTS), ":", ok, "verts,", ko, "rouges"); sys.exit(1 if ko else 0)
