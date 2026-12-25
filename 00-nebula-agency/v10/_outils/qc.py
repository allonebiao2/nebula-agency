# -*- coding: utf-8 -*-
"""Le contrôle de la vitrine : python qc.py [lot]   lots : page, telephone, ordinateur, sans3d, liens, conseil   (un lot = moins d'une minute)"""
import sys, re, json, os, gzip, urllib.request, urllib.parse
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); ICI = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.join(ICI, "../site"); D = json.load(open(os.path.join(ICI, "services.json"), encoding="utf-8")); S = D["services"]; tot0 = lambda R, po: po("index.html") + sum(po(f) for f in set(R) if os.path.exists(os.path.join(SITE, f))); B = "http://127.0.0.1:8811/"
LOTS = sys.argv[1:] or ["page", "liens", "telephone", "ordinateur", "sans3d", "commande", "reprise", "conseil"]; ok = ko = 0
def v(nom, c, detail=""):
    global ok, ko
    if c: ok += 1
    else: ko += 1; print("  ✗", nom, detail)
H = open(os.path.join(SITE, "index.html"), encoding="utf-8").read(); prix = lambda n: format(n, ",").replace(",", " ")
texte = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", H, flags=re.S)))
ESPIE = """window.PB=[];addEventListener('error',e=>PB.push(e.message));addEventListener('unhandledrejection',e=>PB.push('rejet '+e.reason));window.OUV=[];window.open=u=>{OUV.push(u);return null};"""
MOTS = {"nom": "Afi Dossou", "tel": "01 97 00 00 00", "reussite": "Cinq commandes par jour.", "voudrais": "Mes bijoux en grand, avec les prix."}
def questionnaire(g, vu=None, mots=MOTS):
    """Répond à tout, écran par écran, comme un client, puis envoie : rend le lien WhatsApp."""
    r = g.evaluate("""async M=>{const $=(s,r=document)=>r.querySelector(s),vu=[],D=$('#demandes');for(let k=0;k<9&&!$('#suite').hidden;k++){
      for(const b of D.querySelectorAll('.q')){const i=b.dataset.q,x=$('input:not([type=radio],[type=checkbox]),textarea',b);vu.push(i);if(x){x.value=M[i]||'Réponse '+i;x.dispatchEvent(new Event('input',{bubbles:true}))}else $('.reps input',b).click()}
      const z=[D.scrollWidth-D.clientWidth,[...D.querySelectorAll('label:has(input),input:not([type=radio],[type=checkbox]),textarea')].filter(e=>e.getClientRects().length&&e.offsetHeight<44).length,[...D.querySelectorAll('.reps label')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)];if(z[0]>0||z[1]||z[2].length)vu.push('débord '+JSON.stringify(z));
      $('#suite').click()} $('#envoyer').click();await new Promise(r=>setTimeout(r,60));return [OUV.at(-1)||'',vu]}""", mots)
    if vu is not None: vu += r[1]
    return r[0]
def page(n, w, h, q="", **k):
    c = n.new_context(viewport={"width": w, "height": h}, is_mobile=w < 900, has_touch=w < 900, locale="fr-FR", **k); g = c.new_page(); g.add_init_script(ESPIE); g.rates = []; g.on("response", lambda r: g.rates.append(f"{r.status} {r.url}") if r.status >= 400 else None); g.on("requestfailed", lambda r: g.rates.append("coupé " + r.url) if "ERR_ABORTED" not in (r.failure or "") else None); g.goto(B + q, wait_until="load"); return c, g
LARGE = "Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth"
CIBLES = """()=>[...document.querySelectorAll('a,button,input,summary')].filter(e=>{const s=getComputedStyle(e),r=e.getBoundingClientRect();return r.width&&s.visibility!=='hidden'&&s.pointerEvents!=='none'&&s.display!=='none'&&!e.closest('[hidden],p,.bas,.passer,dialog')&&!e.matches('.passer')}).map(e=>{const r=e.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),(e.id||e.className||e.textContent).toString().slice(0,24)]}).filter(x=>x[0]<43||x[1]<43)"""
if "page" in LOTS:
    v("aucun tiret cadratin", "—" not in texte and "–" not in texte); v("une seule h1", H.count("<h1") == 1); v("titre", 30 <= len(re.search(r"<title>(.*?)</title>", H)[1]) <= 70, re.search(r"<title>(.*?)</title>", H)[1]); d = re.search(r'name="description" content="([^"]*)"', H)[1]; v("description", 80 <= len(d) <= 175, len(d))
    v("canonique", '<link rel="canonical" href="https://www.nebula-agency.online/"' in H); v("pas de noindex en production", "noindex" not in H); v("un seul numéro WhatsApp", set(re.findall(r"wa\.me/(\d+)", H)) == {"22996740732"}, set(re.findall(r"wa\.me/(\d+)", H)))
    t = texte.replace("\u202f", " ").replace("\u00a0", " ")
    for s in S: v("prix " + s["id"], prix(s["prix"]) + " F" in t); v("section " + s["id"], f'id="{s["id"]}"' in H)
    J = [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', H, re.S)]; v("données pour Google", len(J) >= 1); brut = json.dumps(J, ensure_ascii=False)
    for s in S: v("prix Google " + s["id"], str(s["prix"]) in brut)
    for x in re.findall(r'(?:src|href)="(assets/[^"?]+)', H): v("fichier " + x, os.path.exists(os.path.join(SITE, x)))
    v("versions identiques", len(set(re.findall(r"\?v=([0-9a-z]+)", H))) == 1, set(re.findall(r"\?v=([0-9a-z]+)", H))); v("images décrites ou décoratives", all("alt=" in x for x in re.findall(r"<img[^>]*>", H)))
    for f in ("llms.txt", "pricing.md", "prix-site-web-benin.html", "sitemap.xml"): z = open(os.path.join(SITE, f), encoding="utf-8").read(); v("existe " + f, len(z) > 300); v("sans tiret cadratin " + f, "—" not in z); v("domaine jamais offert " + f, not re.search(r"offert", z))
    K = json.load(open(os.path.join(SITE, "assets/js/savoir.json"), encoding="utf-8")); v("chaque phrase a sa voix", all(K["voix"]), sum(1 for x in K["voix"] if not x)); v("chaque clip existe", all(os.path.getsize(os.path.join(SITE, "assets/voix", x + ".mp3")) > 3000 for x in K["voix"] if x))
if "liens" in LOTS:
    L = {x for f in ("index.html", "prix-site-web-benin.html") for x in re.findall(r'href="(https?://[^"]+)"', open(os.path.join(SITE, f), encoding="utf-8").read()) if "wa.me" not in x and "schema.org" not in x and "nebula-agency.online/" not in x.replace("https://partenaires", "")}
    def aller(u):
        try: return u, urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140 Safari/537.36"}), timeout=70).status
        except Exception as e: return u, str(e)
    with ThreadPoolExecutor(6) as p:
        for u, s in p.map(aller, L | {"https://malettre.nebula-agency.online/", "https://partenaires.nebula-agency.online/devenir"}): v("lien " + u, s == 200, s)
    for i in set(re.findall(r'href="#([^"]+)"', H)): v("ancre #" + i, f'id="{i}"' in H)
with sync_playwright() as p:
    n = p.chromium.connect_over_cdp("http://127.0.0.1:9333", timeout=60000)
    for lot, w, h in (("telephone", 390, 844), ("ordinateur", 1440, 810)):
        if lot not in LOTS: continue
        c, g = page(n, w, h); g.wait_for_function("window.VOYAGE", timeout=45000); g.wait_for_timeout(600); v(lot + " déborde", g.evaluate(LARGE) <= 0, g.evaluate(LARGE)); x = g.evaluate(CIBLES); v(lot + " cibles 44", not x, x[:6])
        cl = "a.embleme[data-monde='4']"; g.click(cl, force=True); g.wait_for_function("VOYAGE.etat().i===4&&VOYAGE.etat().arrive", timeout=12000); g.wait_for_timeout(500); v(lot + " la tuile mène à l'événement", g.evaluate("getComputedStyle(document.querySelector('#evenement .fiche')).visibility") == "visible")
        g.click(".rail a[data-monde='1']"); g.wait_for_function("VOYAGE.etat().i===1&&VOYAGE.etat().arrive", timeout=12000); g.wait_for_timeout(500); v(lot + " retour en arrière", g.evaluate("getComputedStyle(document.querySelector('#catalogue .fiche')).visibility") == "visible")
        x = g.evaluate("""()=>[...document.querySelectorAll('.etape[data-i="1"] .fiche *')].filter(e=>e.children.length===0&&e.textContent.trim()).map(e=>{const r=e.getBoundingClientRect();return [e.textContent.slice(0,20),r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight]}).filter(x=>x[1])"""); v(lot + " fiche entière à l'écran", not x, x)
        g.click("#catalogue [data-prendre]", force=True); g.wait_for_selector("#commande[open]"); v(lot + " service choisi, on passe aux questions", g.is_visible("#c-nom") and "2 sur" in g.inner_text("#ou"), g.inner_text("#ou")); g.click("#suite"); v(lot + " rien ne passe vide", "réponses à donner" in g.inner_text("#erreur") and g.is_visible("#c-nom")); u = urllib.parse.unquote(questionnaire(g)); v(lot + " commande", u.startswith("https://wa.me/22996740732?text=*NOUVELLE COMMANDE") and "Afi" in u and "50\u202f000" in u and "MON OBJECTIF" in u, u[:300]); v(lot + " rouvrir WhatsApp", g.get_attribute("#rouvrir", "href").startswith("https://wa.me/22996740732")); g.keyboard.press("Escape"); g.wait_for_timeout(300); v(lot + " fenêtre fermée", not g.evaluate("!!document.querySelector('dialog[open]')"))
        for a in ("realisations", "comment", "prix", "questions"): g.evaluate("a=>document.getElementById(a).scrollIntoView()", a); g.wait_for_timeout(450); v(f"{lot} {a} déborde", g.evaluate(LARGE) <= 0, g.evaluate(LARGE))
        g.evaluate("document.querySelector('#prix .ligne').scrollIntoView({block:'center'})"); g.wait_for_timeout(300); a0 = g.get_attribute("#prix .ligne", "aria-pressed"); g.click("#prix .ligne"); v(lot + " une ligne se prend et se rend", g.get_attribute("#prix .ligne", "aria-pressed") != a0)
        g.evaluate("scrollTo(0,document.body.scrollHeight)"); g.wait_for_timeout(500); v(lot + " bas de page", g.evaluate("document.querySelector('footer').getBoundingClientRect().bottom") <= h + 2); x = g.evaluate(CIBLES); v(lot + " cibles en bas", not x, x[:6]); v(lot + " erreurs", not g.evaluate("PB") and not g.rates, (g.evaluate("PB"), g.rates[:4])); c.close()
    if "sans3d" in LOTS:
        for nom, q, k in (("sans3d", "?sans3d", {}), ("mouvement réduit", "", {"reduced_motion": "reduce"})):
            for w, h in ((360, 700), (768, 1000), (1440, 810)):
                c, g = page(n, w, h, q, **k); g.wait_for_timeout(500); v(f"{nom} {w} sans 3D", not g.evaluate("document.documentElement.classList.contains('en3d')")); v(f"{nom} {w} déborde", g.evaluate(LARGE) <= 0, g.evaluate(LARGE)); v(f"{nom} {w} sept fiches lisibles", g.evaluate("[...document.querySelectorAll('.fiche')].filter(e=>{const s=getComputedStyle(e);return e.offsetHeight>150&&s.opacity>.9&&s.visibility==='visible'}).length") == 7); v(f"{nom} {w} erreurs", not g.evaluate("PB") and not g.rates, (g.evaluate("PB"), g.rates[:4])); c.close()
        c, g = page(n, 390, 844, "prix-site-web-benin"); v("page des prix", g.evaluate(LARGE) <= 0 and not g.rates and not g.evaluate("PB"), g.rates); c.close()
        # ce qu'il faut télécharger avant de voir quelque chose : la page, le style, les polices, les images du haut
        c, g = page(n, 390, 844, "?sans3d"); R = g.evaluate("performance.getEntriesByType('resource').filter(r=>!/voyage|conseil|savoir|son\\//.test(r.name)&&![...document.images].some(i=>i.loading==='lazy'&&i.src===r.name&&i.getBoundingClientRect().top>innerHeight)).map(r=>r.name.split('8811/')[1].split('?')[0])"); po = lambda f: len(gzip.compress(open(os.path.join(SITE, f), "rb").read())) if f.endswith((".css", ".js", ".html")) else os.path.getsize(os.path.join(SITE, f)); print('  ', sorted(((po(f) // 1024, f) for f in set(R) if os.path.exists(os.path.join(SITE, f))), reverse=True)[:14]) if tot0(R, po) > 320 * 1024 else None; tot = po("index.html") + sum(po(f) for f in set(R) if os.path.exists(os.path.join(SITE, f))); v("premier écran sous 320 Ko", tot < 320 * 1024, tot // 1024); print("  premier écran :", tot // 1024, "Ko"); c.close()
    if "commande" in LOTS:
        SV = [s["id"] for s in D["services"]] + ["domaine"]
        for w, h in ((390, 844), (320, 568), (1366, 650)):
            for s in ([x] for x in SV) if w == 390 else [SV, ["catalogue"]]:
                c, g = page(n, w, h, "?sans3d"); g.evaluate("()=>{navigator.sendBeacon=(u,b)=>{b.text().then(t=>window.BUR=JSON.parse(t));return true}}"); g.evaluate("document.querySelector('#composer').click()"); g.click("#suite"); vide = "au moins un service" in g.inner_text("#erreur")
                for x in s: g.click(f"#commande input[value={x}]", force=True)
                g.click("#suite"); vu = []; u = urllib.parse.unquote(questionnaire(g, vu)); nom = f"{w} {'+'.join(s) if len(s) < 3 else 'tout'} ({len(vu)} questions)"
                g.wait_for_timeout(80); b = g.evaluate("window.BUR") or {}; rate = [x for x in vu if "débord" in x]
                v(nom, vide and not rate and u.count("*") % 2 == 0 and "undefined" not in u and "…" not in u and all(f"Réponse {i}" in u for i in vu if i in ("commerce", "metier", "ville", "fete", "maries", "date", "lieu", "com", "pages", "modele")) and b.get("numero") == MOTS["tel"] and b.get("message") == u.split("?text=")[1] and not g.evaluate("PB"), (vide, rate, u[:900], g.evaluate("PB")))
                c.close()
    if "reprise" in LOTS:
        c, g = page(n, 390, 844, "?sans3d"); g.wait_for_function("window.NEBULA&&!document.querySelector('#seuil')", timeout=30000); g.wait_for_timeout(300); g.click("#catalogue [data-prendre]"); g.fill("#c-nom", "Afi <b>*D*</b> & Cie"); g.fill("#c-tel", "12"); g.fill("#c-commerce", "x"); g.fill("#c-metier", "y"); g.fill("#c-ville", "z"); g.click("#suite"); v("un numéro trop court est refusé", "trop court" in g.inner_text("[data-q=tel] .oubli")); g.fill("#c-tel", MOTS["tel"]); g.click("#suite"); v("écran suivant", g.is_visible("[data-q=objectif]"))
        g.click("[data-q=bloque] label:nth-child(1)"); g.click("[data-q=bloque] label:last-child"); v("« Rien » efface le reste", g.evaluate("[...document.querySelectorAll('[data-q=bloque] input:checked')].length") == 1); g.click("[data-q=bloque] label:nth-child(2)"); v("… et le reste efface « Rien »", not g.is_checked("[data-q=bloque] label:last-child input")); g.click("#avant"); v("retour garde les réponses", g.input_value("#c-commerce") == "x"); g.wait_for_timeout(400)
        g.reload(); g.wait_for_function("window.NEBULA&&!document.querySelector('#seuil')", timeout=30000); g.wait_for_timeout(400); v("au retour, la commande attend", g.is_visible("#ouvrir")); g.click("#ouvrir"); v("elle reprend où on en était", g.is_visible("[data-q=objectif]") and g.evaluate("document.querySelectorAll('[data-q=bloque] input:checked').length") == 1)
        g.click(".jalons li:nth-child(2) button"); v("un écran déjà vu se rouvre", g.input_value("#c-nom") == "Afi <b>*D*</b> & Cie"); g.keyboard.press("Escape"); g.wait_for_timeout(300); v("la fenêtre se ferme, la page bouge", g.evaluate("getComputedStyle(document.body).overflow") != "hidden" and not g.evaluate("PB")); c.close()
    if "conseil" in LOTS:
        c, g = page(n, 390, 844, "?sans3d"); g.wait_for_selector("#mot.la", timeout=15000); v("elle vient d'elle-même", True); g.click("#mot .fermer"); g.wait_for_timeout(450); v("× la fait taire", g.evaluate("CONSEIL.etat().fini")); g.reload(wait_until="load"); g.wait_for_function("window.CONSEIL"); g.wait_for_timeout(6500); v("elle ne revient pas après ×", g.evaluate("document.querySelector('#mot').hidden"))
        g.click("#conseillere"); g.wait_for_selector("#causerie.la"); g.fill("#demande", "c'est combien une vitrine ?"); g.press("#demande", "Enter"); g.wait_for_timeout(500); z = g.inner_text(".fil .elle:last-child").replace("\u202f", " ").replace("\u00a0", " "); v("elle répond le bon prix", "150 000 F" in z, z[:200]); v("bouton commander", "Commander" in z)
        g.fill("#demande", "<img src=x onerror=alert(1)>"); g.route("**/api/**", lambda r: r.abort()); g.press("#demande", "Enter"); g.wait_for_function("!document.querySelector('.pense')", timeout=20000); g.wait_for_timeout(300); v("texte écrit jamais exécuté", g.evaluate("!document.querySelector('.fil img')") and not [r for r in g.rates if r.endswith("/x")]); w = urllib.parse.unquote(g.get_attribute(".fil .elle:last-child a.vert", "href") or ""); v("WhatsApp avec la question", w.startswith("https://wa.me/22996740732") and "onerror" in w, w[:200])
        g.click("#causerie .fermer"); g.wait_for_timeout(450); v("elle se ferme", g.evaluate("document.querySelector('#causerie').hidden")); g.evaluate("scrollTo(0,0)"); g.click("#guide"); g.wait_for_timeout(600); g.click("#causerie .puces button:has-text('Je me marie')"); g.wait_for_timeout(500); z = g.inner_text(".fil .elle:last-child"); v("le parcours mène au faire-part", "faire-part" in z.lower(), z[:160]); g.click(".fil .elle:last-child .geste.fort"); g.wait_for_selector("#commande[open]"); v("elle remplit la commande", g.evaluate("document.querySelector('#commande input[value=\"faire-part\"]').checked")); v("conseil erreurs", not g.evaluate("PB"), g.evaluate("PB")); c.close()
    n.close()
print(f"{'✅' if not ko else '❌'} {ok} contrôles verts, {ko} rouges ({', '.join(LOTS)})"); sys.exit(ko > 0)
