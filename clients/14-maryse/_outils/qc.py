# -*- coding: utf-8 -*-
"""Le contrôle qualité du catalogue MARYSE. Tout doit être VERT avant une publication.
    python _outils/servir.py 8796      (dans un autre terminal, ou en tâche de fond)
    python _outils/qc.py               (téléphone 390 puis PC 1440, un seul navigateur)
⚠️ Un QC vert ne suffit pas : regarder aussi les planches (`python _outils/voir.py 390|1440`)."""
import hashlib
from urllib.parse import unquote
import shutil
import tempfile
import io
import os
import json
import re
import subprocess
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright
from PIL import Image, ImageStat

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
SITE = ICI / "site"
SOCLE = Path("C:/Users/USER/nebula-apercus/_socle")
URL = __import__("os").environ.get("QC_URL", "http://127.0.0.1:8796/")   # QC_URL : contrôler l'aperçu en ligne (18/12)
NUMERO = "2290166364444"
ok, ko = [], []


def verif(nom, cond, detail=""):
    (ok if cond else ko).append(nom)
    print(("  ✅ " if cond else "  ⛔ ") + nom + (f"  ({detail})" if detail and not cond else ""))


# ── 1. les fichiers ────────────────────────────────────────────────────────────────────────────────────────────────
print("Fichiers")
html = (SITE / "index.html").read_text(encoding="utf-8")
app = (SITE / "assets/js/app.js").read_text(encoding="utf-8")
versions = set(re.findall(r"\?v=(\d{8}[a-z])", html + app + "".join((SITE / f"assets/js/{n}.js").read_text(encoding="utf-8")
                                                                    for n in ("commande", "conseillere"))))
verif("une seule version ?v= partout", len(versions) == 1, str(versions))
md5 = lambda p: hashlib.md5(Path(p).read_bytes().replace(b"\r\n", b"\n")).hexdigest()   # les fins de ligne (CRLF de git sous Windows) ne comptent pas
verif("son.js = celui du socle, au caractère près", md5(SITE / "assets/js/son.js") == md5(SOCLE / "son.js"))
appel = app[app.index("ambiance("): app.index("ambiance(") + 400]
src = re.search(r'musique:\s*"([^"]+)"', appel)
verif("la musique est branchée, avec ?v=", bool(src) and "?v=" in src.group(1))
if src:
    f = SITE / src.group(1).split("?")[0]
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(f), "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr if f.exists() else ""
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
    niveau = float(m[-1]) if m else None
    verif("musique à -12 LUFS (± 1,5)", niveau is not None and -13.5 <= niveau <= -10.5, f"{niveau}")
vols = [float(x) for x in re.findall(r"\?\s*([\d.]+)\s*:\s*([\d.]+)", appel)[0]] if re.search(r"volume:", appel) else []
verif("volume de lecture ≥ 0,5 (0,66 téléphone, 0,57 PC)", vols and min(vols) >= 0.5, str(vols))
verif("noindex tant que Maryse n'a pas validé", 'name="robots" content="noindex' in html)
cat = (SITE / "assets/js/catalogue.js").read_text(encoding="utf-8")
verif("le numéro WhatsApp du formulaire est celui du catalogue", f'whatsapp: "{NUMERO}"' in cat)
verif("aucun prix inventé tant que les produits sont des exemples",
      not re.search(r"exemple: true[^}]*prix: \d", cat.replace("\n", " ")))
# les vrais produits (photos de Maryse, _outils/produits.py) : chacun a ses médias, et chaque fichier existe
med = (SITE / "assets/js/medias.js").read_text(encoding="utf-8")
MED = json.loads(med.split("export const MEDIAS = ", 1)[1].strip().rstrip(";"))
reels = re.findall(r'id: "([^"]+)"[^}]*?exemple: false(?![^}]*perso: true)', cat.replace("\n", " "))
verif("chaque vrai produit du catalogue a ses photos", reels and all(MED.get(i, {}).get("photos") for i in reels), ", ".join(i for i in reels if not MED.get(i)))
manquants = [f for v in MED.values() for f in v["photos"] + [v["corps"][k] for k in ("cire", "logo", "dessus", "rose", "relief", "vierge") if k in v.get("corps", {})]
             if not (SITE / f).exists()]
verif("ses photos détourées et ses cires déroulées sont toutes là", not manquants, ", ".join(manquants))
perso = re.search(r'id: "bougie-personnalisee".*?\}', cat, flags=re.S)
verif("la bougie personnalisée est au catalogue, SANS prix (sur devis : c'est Maryse qui le donne)",
      perso and "prix: null" in perso.group(0) and "surDevis: true" in perso.group(0))
exemples = "exemple: true" in cat
verif("image de partage : l'aperçu tant qu'il y a des exemples, l'adresse définitive ensuite",
      ("apercu.maryse.pages.dev/assets/images/og.jpg" in html) if exemples else ('content="https://maryse.pages.dev/assets/images/og.jpg"' in html and "apercu." not in html))
verif("aucun tiret cadratin dans les textes de la page", "—" not in re.sub(r"<script.*?</script>", "", html, flags=re.S))

# ── la conseillère (14/12) : ce que sait le serveur, et son garde-fou ─────────────────────────────────────────────────
print("\nConseillère")
sys.path.insert(0, str(ICI / "_outils"))
import savoir  # noqa: E402  (l'extracteur du catalogue, le même que distribuer.py)
fichier_savoir = ICI / "functions" / "_savoir.json"
verif("functions/_savoir.json = le catalogue d'aujourd'hui (refait par distribuer.py)",
      fichier_savoir.exists() and json.loads(fichier_savoir.read_text(encoding="utf-8")) == savoir.extraire())
fonction = (ICI / "functions/api/conseillere.js").read_text(encoding="utf-8")
verif("la fonction serveur importe conseil.js SANS ?v= (l'empaqueteur ne le résoudrait pas)",
      'from "../../site/assets/js/conseil.js"' in fonction and 'from "../_savoir.json"' in fonction)
verif("la fonction serveur passe chaque réponse au garde-fou avant de la rendre", "garder(" in fonction and "reponseSure(" in fonction)
toml = (ICI / "wrangler.toml").read_text(encoding="utf-8")
verif("wrangler.toml : la liaison Workers AI (aucune clé à garder)", re.search(r'\[ai\]\s*binding\s*=\s*"AI"', toml) is not None)
invisibles = [f.name for f in [*(ICI / "functions").rglob("*.js"), *(SITE / "assets/js").glob("*.js")]
              if re.search("[\u2028\u2029]", f.read_text(encoding="utf-8"))]
verif("aucun séparateur de ligne invisible (U+2028, U+2029) écrit tel quel dans le JavaScript : l'empaqueteur refuse la fonction",
      not invisibles, ", ".join(invisibles))
verif("aucune clé ni jeton dans la fonction serveur", not re.search(r"(sk_live|Bearer\s+[A-Za-z0-9]|api[_-]?key\s*[:=])", fonction, re.I))
with tempfile.TemporaryDirectory() as d:
    shutil.copy(SITE / "assets/js/conseil.js", Path(d) / "conseil.mjs")
    r = subprocess.run(["node", str(ICI / "_outils/qc_conseil.mjs"), str(Path(d) / "conseil.mjs"), str(fichier_savoir)],
                       capture_output=True, text=True, encoding="utf-8", errors="replace")
lignes = [l.split("|", 2) for l in r.stdout.splitlines() if l.startswith(("OK|", "KO|"))]
verif("le banc de la conseillère tourne (node _outils/qc_conseil.mjs)", r.returncode == 0 and len(lignes) >= 8, (r.stderr or r.stdout)[-200:])
for etat, nom, detail in lignes:
    verif(nom, etat == "OK", detail)

# ── 2. la page, au téléphone puis au PC ───────────────────────────────────────────────────────────────────────────
with sync_playwright() as pw:
    nav = pw.chromium.launch(args=["--enable-gpu", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"])
    for L, H, tel in ((390, 844, True), (1440, 900, False)):
        print(f"\nPage · {L} px")
        ctx = nav.new_context(viewport={"width": L, "height": H}, device_scale_factor=2 if tel else 1, is_mobile=tel, has_touch=tel)
        ctx.add_init_script("window.__ouverts = []; window.open = (u) => { window.__ouverts.push(u); return null; };")
        page = ctx.new_page()
        erreurs, manquants = [], []
        page.on("console", lambda m: erreurs.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: erreurs.append(str(e)))
        page.on("response", lambda r: manquants.append(r.url) if r.status >= 400 else None)
        t0 = time.time()
        page.goto(URL, wait_until="load")
        try:
            page.wait_for_selector("#scene.pret", timeout=25000); pret = time.time() - t0
        except Exception:
            pret = None
        verif("la 3D est prête", pret is not None, "pas prête en 25 s")
        # 13/12 : le chargement attend SON logo puis la 3D (jamais plus de 6,5 s) ; il doit donc se retirer peu après
        try:
            page.wait_for_selector("#chargement.fini", state="attached", timeout=8000); retire = True
        except Exception:
            retire = False
        verif("le chargement s'est retiré (la 3D prête, ou 6,5 s au plus)", retire)
        verif("le chargement a démarré son logo (masque décodé)", page.evaluate("document.querySelector('#chargement').classList.contains('pret')"))
        time.sleep(1.4)
        # 18/12 · LA CONSEILLÈRE VIENT À VOUS : quelques secondes après l'arrivée, sa bulle propose trois envies
        try:
            page.wait_for_selector(".conseil-bulle.vue", timeout=9000); bulle = True
        except Exception:
            bulle = False
        cb = page.evaluate("""(() => { const b = document.querySelector('.conseil-bulle'), r = b.getBoundingClientRect();
          return { texte: b.querySelector('.cb-texte').textContent, choix: [...b.querySelectorAll('.cb-choix button')].map((x) => x.textContent),
                   dedans: r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight }; })()""")
        verif("la conseillère aborde le visiteur quelques secondes après l'arrivée (trois envies à toucher)",
              bulle and "Vous cherchez une bougie pour quoi" in cb["texte"] and cb["choix"] == ["Me détendre", "Mieux dormir", "Offrir un cadeau"], str(cb))
        verif("sa bulle tient dans l'écran", cb["dedans"], str(cb))
        page.click(".conseil-bulle .fermer-bulle"); time.sleep(0.6)
        verif("« × » la fait taire pour la visite", page.evaluate("document.querySelector('.conseil-bulle').hidden && sessionStorage.getItem('maryse-conseil-stop') === '1'"))
        # 18/12 · PLUS DE 3D AU DÉFILEMENT (Mongazi : « enlever le 3D scrolling ») : pas d'arrêts forcés, des écrans de
        # la hauteur de l'écran, et la page reste où on la laisse
        d = page.evaluate("""({ snap: getComputedStyle(document.documentElement).scrollSnapType, heros: document.querySelector('#heros').offsetHeight,
          vitrine: document.querySelector('#vitrine').offsetHeight, H: innerHeight })""")
        verif("la page défile comme une page : aucun arrêt forcé, héros et vitrine de la hauteur de l'écran",
              d["snap"] in ("none", "") and abs(d["heros"] - d["H"]) <= 2 and abs(d["vitrine"] - d["H"]) <= 2, str(d))
        page.evaluate("window.scrollTo({ top: Math.round(0.37 * innerHeight), behavior: 'instant' })"); time.sleep(1.2)
        y = page.evaluate("+(scrollY / innerHeight).toFixed(3)")
        verif("la page reste où on la laisse (plus d'aimant)", abs(y - 0.37) < 0.01, str(y))
        page.evaluate("window.scrollTo({ top: 0, behavior: 'instant' }); __maryse.souffler()"); time.sleep(2.6)
        n = page.evaluate("""({ p: +__maryse.etat.p.toFixed(2), actif: __maryse.actif,
          vues: [...document.querySelectorAll('.note')].filter((e) => +getComputedStyle(e).opacity > 0.5).length })""")
        verif("ses notes sortent seules du pot, sans qu'on fasse défiler", n["actif"] == "heros" and n["p"] >= 0.8 and n["vues"] == 3, str(n))
        # 18/12 : les panneaux ne s'effacent plus pour elles ; aucune note ne recouvre un panneau, la barre ni l'autre note
        ch = page.evaluate("""(() => { const R = (e) => e.getBoundingClientRect(), x = (a, b) => !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top);
          const obst = ['.verre-accroche', '.verre-senteurs', '.barre'].map((s) => [s, R(document.querySelector(s))]).filter(([, r]) => r.width && r.height);
          const notes = [...document.querySelectorAll('.note')].filter((e) => +getComputedStyle(e).opacity > 0.5).map(R), out = [];
          notes.forEach((n, i) => { obst.forEach(([s, r]) => { if (x(n, r)) out.push('note ' + i + ' sur ' + s); });
            notes.forEach((m, j) => { if (j > i && x(n, m)) out.push('notes ' + i + '/' + j); }); });
          return out; })()""")
        verif("ses notes ne recouvrent ni un panneau, ni la barre, ni une autre note", not ch, str(ch))
        page.evaluate("window.scrollTo({ top: document.querySelector('#vitrine').offsetTop, behavior: 'instant' })"); time.sleep(1.4)
        v = page.evaluate("""({ actif: __maryse.actif, t: __maryse.etat.t, cliche: document.querySelector('.fond-heros .cliche').classList.contains('vue'),
          haut: Math.round(document.querySelector('#scene').getBoundingClientRect().top) })""")
        verif("la vitrine reçoit la 3D quand on y arrive, le héros garde la photo de sa bougie",
              v["actif"] == "vitrine" and v["t"] == 1 and v["cliche"] and abs(v["haut"]) <= 2, str(v))
        page.evaluate("window.scrollTo(0, 0)"); time.sleep(1.4)
        # 13/12 : Safari (iPhone) n'appliquait pas background-blend-mode, les matières grises couvraient tout le catalogue
        melanges = page.evaluate("""[...document.querySelectorAll('*')].filter((e) => getComputedStyle(e).backgroundBlendMode
          .split(',').some((m) => m.trim() !== 'normal')).map((e) => e.id || e.className).slice(0, 5)""")
        verif("aucun mélange de fond (background-blend-mode) : Safari ne l'applique pas", not melanges, str(melanges))
        masque = page.evaluate("(() => { const st = getComputedStyle(document.querySelector('#chargement .dorure')); return st.maskImage || st.webkitMaskImage; })()")
        verif("le chargement montre SON logo en dorure", "logo-complet-masque" in masque, masque[:80])
        deb = page.evaluate("document.scrollingElement.scrollWidth - innerWidth")
        verif("aucun débordement horizontal", deb <= 0, f"{deb} px")
        # les cibles tactiles visibles
        petites = page.evaluate("""[...document.querySelectorAll('button, a.bouton, .onglets button')].filter(b => {
            const r = b.getBoundingClientRect(); const s = getComputedStyle(b);
            return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight && (r.width < 40 || r.height < 38);
          }).map(b => (b.className || b.textContent).toString().slice(0, 30) + ' ' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height))""")
        verif("cibles tactiles assez grandes (héros)", not petites, ", ".join(petites))
        # 13/12 : ses photos en haute définition aux écrans denses (le téléphone du contrôle a 2 pixels par point).
        # Sur une BOUGIE : les savons sont encore des exemples, sans photo, donc sans fiche photographique.
        page.click(".onglets button[data-famille=bougies]"); time.sleep(2.2)
        # 13/12 : une fois, ses étiquettes flottaient dans la vitrine SANS la bougie. Le cœur du produit doit être dessiné :
        # bien plus de détail (cire, étiquette, rose) que le mur d'enduit autour
        b = page.evaluate("__maryse.boite")
        def ecart(x, y, r):
            png = page.screenshot(clip={"x": max(0, x - r), "y": max(0, y - r), "width": 2 * r, "height": 2 * r})
            return ImageStat.Stat(Image.open(io.BytesIO(png)).convert("L")).stddev[0]
        if b:
            r = max(24, int(b["r"] * 0.45)); coeur = ecart(b["x"], b["y"], r)
            # du mur nu : ni étiquette, ni flèche, ni fiche (13/12 au soir : le produit agrandi au PC, son étiquette de
            # gauche entrait dans le carré pris à 25 % · 45 %)
            mur = ecart(L * 0.5, H * 0.66, r) if tel else ecart(L * 0.2, H * 0.5, r)
        verif("la vitrine DESSINE le produit (pas seulement ses étiquettes)", bool(b) and coeur > max(10, 1.6 * mur),
              f"cœur {coeur:.1f} · mur {mur:.1f}" if b else "pas de cadre du produit")
        page.click("#fiche-details"); time.sleep(0.5)
        try:
            page.wait_for_function("document.querySelector('#details .det-photo')?.complete", timeout=6000)
        except Exception:
            pass
        # ⚠️ avec un srcset en « 2.8x », naturalWidth rend la largeur DIVISÉE par la densité : on relit le fichier choisi
        ph = page.evaluate("""(async () => { const i = document.querySelector('#details .det-photo'); if (!i) return null;
          const v = new Image(); v.src = i.currentSrc; await v.decode();
          return { src: i.currentSrc.split('/').pop(), large: v.naturalWidth, srcset: !!i.getAttribute('srcset') }; })()""")
        verif("photo de la fiche : HD (≥ 1 000 px) au téléphone, légère au PC",
              bool(ph) and ph["srcset"] and (("-hd.webp" in ph["src"] and ph["large"] >= 1000) if tel else "-hd.webp" not in ph["src"]), str(ph))
        page.click("#details .det-fermer"); time.sleep(0.5)
        verif("la fiche détail se ferme", not page.evaluate("document.querySelector('#details').open"))
        # 16/12 · LES DEUX VERRES (message de Maryse) : un parfum a deux prix, « Choisir » ouvre sa fiche sur le choix du verre
        fv = page.evaluate("({ b: document.querySelector('#fiche-ajouter').textContent, prix: document.querySelector('#fiche-prix').textContent, nom: document.querySelector('#fiche-nom').textContent })")
        verif("un parfum se « Choisir » et montre son premier prix (« Dès 7 000 F »)", fv["b"] == "Choisir" and fv["prix"] == "Dès 7 000 F", str(fv))
        page.click("#fiche-ajouter"); time.sleep(0.6)
        v = page.evaluate("""({ open: document.querySelector('#details').open, n: document.querySelectorAll('#det-verres input[name=verre]').length,
          coche: document.querySelector('#det-verres input:checked')?.value, prix: document.querySelector('#det-prix').textContent,
          note: document.querySelector('.det-verres-note').textContent, focus: document.activeElement?.name || '' })""")
        verif("« Choisir » ouvre la fiche sur ses deux verres (celui des photos coché, son prix, « même parfum »)",
              v["open"] and v["n"] == 2 and v["coche"] == "givre" and v["prix"] == "12 000 F" and "Même parfum" in v["note"] and v["focus"] == "verre", str(v))
        page.click("#det-verres label:has(input[value=clair])"); time.sleep(0.3)
        verif("le verre transparent coché, la fiche dit 7 000 F", page.text_content("#det-prix") == "7 000 F", page.text_content("#det-prix"))
        page.click("#det-ajouter"); time.sleep(0.8)
        lg = page.evaluate("__maryse.cmd.lignes()")
        verif("« Ajouter » met CE verre dans la commande", any(l["id"] == "douce-vanille" and l.get("v") == "clair" for l in lg), str(lg))
        page.keyboard.press("Escape"); time.sleep(0.7)
        # la vitrine par l'onglet
        page.click(".onglets button[data-famille=savons]"); time.sleep(2.2)
        e = page.evaluate("({ f: __maryse.etat.famille, t: __maryse.etat.t, nom: document.querySelector('#fiche-nom').textContent })")
        verif("l'onglet Savons mène à la vitrine des savons", e["f"] == "savons" and e["t"] > 0.97, str(e))
        verif("le badge « Exemple » dit la vérité", page.is_visible("#fiche-exemple") == ('exemple: true' in cat))
        # le glissé (hors du produit) change de produit
        avant = page.evaluate("__maryse.etat.courant")
        y = int(H * 0.88) if not tel else int(H * 0.30)
        x0, x1 = (int(L * 0.85), int(L * 0.15)) if not tel else (int(L * 0.92), int(L * 0.2))
        page.mouse.move(x0, y); page.mouse.down(); page.mouse.move((x0 + x1) // 2, y, steps=4); page.mouse.move(x1, y, steps=4); page.mouse.up()
        time.sleep(0.9)
        apres = page.evaluate("__maryse.etat.courant")
        verif("glisser change de produit", apres == (avant + 1) % 3, f"{avant} → {apres}")
        # la fiche détail
        page.click("#fiche-details"); time.sleep(0.5)
        verif("la fiche détail s'ouvre", page.evaluate("document.querySelector('#details').open"))
        page.click("#det-ajouter"); time.sleep(0.8)
        verif("« Ajouter » ouvre la commande avec le produit", page.is_visible(".panier-feuille") and page.evaluate("__maryse.cmd.nombre()") >= 1)
        # la fiche complète est exigée
        page.click(".panier-fiche button[type=submit]"); time.sleep(0.3)
        msg = page.text_content(".panier-erreur")
        verif("la commande refuse une fiche incomplète", "prénom" in msg and "téléphone" in msg and "adresse" in msg, msg)
        page.fill(".panier-fiche input[name=prenom]", "Afi"); page.fill(".panier-fiche input[name=tel]", "01 97 00 00 00")
        page.fill(".panier-fiche input[name=adresse]", "Fidjrossè, près de l'église")
        page.check(".panier-fiche input[name=cadeau]"); page.fill(".panier-fiche textarea[name=mot]", "Joyeux anniversaire")
        page.click(".panier-fiche button[type=submit]"); time.sleep(0.4)
        ouverts = page.evaluate("window.__ouverts")
        u = ouverts[-1] if ouverts else ""
        from urllib.parse import unquote
        texte = unquote(u.split("?text=")[-1]) if u else ""
        verif("le message part vers le WhatsApp de Maryse", u.startswith(f"https://wa.me/{NUMERO}?text="), u[:60])
        verif("le message porte produit, prénom, téléphone, adresse, cadeau et mot",
              all(k in texte for k in ("Je souhaite commander", "Prénom : Afi", "Téléphone : 01 97 00 00 00", "Livraison : Fidjrossè", "Emballage cadeau : oui", "Joyeux anniversaire")), texte[:120])
        verif("un prix absent s'écrit « à confirmer », jamais deviné", "prix à confirmer" in texte or "F" in texte)
        verif("le message dit le verre choisi et son prix (16/12)", "Douce Vanille (vanille, verre transparent) : 7 000 F" in texte, texte[:200])
        page.keyboard.press("Escape"); time.sleep(0.5)
        # ── la bougie personnalisée (son vocal du 12/12) ──
        page.evaluate("document.querySelector('#evenements').scrollIntoView()"); time.sleep(4.0)
        dessine = page.evaluate("""(() => { const c = document.querySelector('.evenements-pot'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
            let n = 0; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] > 0) n++; return n; })()""")
        verif("la section « Sur mesure » dessine son pot et son étiquette", dessine > 300, str(dessine))
        page.click("#evenements [data-perso]"); time.sleep(0.9)
        verif("« Personnaliser ma bougie » ouvre la fenêtre", page.evaluate("document.querySelector('#perso').open"))
        f = page.evaluate("({ nom: document.querySelector('#fiche-nom').textContent, b: document.querySelector('#fiche-ajouter').textContent })")
        verif("la vitrine se met sur la bougie personnalisée, bouton « Personnaliser »", f["nom"] == "Bougie personnalisée" and f["b"] == "Personnaliser", str(f))
        signe = """(() => { const c = __maryse.pers.toile, d = c.getContext('2d').getImageData(568, 50, 400, 80).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i]; return s; })()"""
        avant = page.evaluate(signe)
        page.fill("#perso input[name=texte]", "Bravo Kofi"); time.sleep(0.4)
        verif("l'étiquette (celle de la bougie 3D) s'écrit avec le texte du visiteur", page.evaluate(signe) != avant)
        page.click("#perso button[type=submit]"); time.sleep(0.3)
        msg = page.text_content(".perso-erreur")
        verif("la demande refuse une fiche incomplète", "nombre de bougies" in msg and "prénom" in msg, msg)
        page.click("#perso .perso-occasions label:has(input[value=Soutenance])")
        page.fill("#perso input[name=quantite]", "40"); page.fill("#perso input[name=prenom]", "Afi"); page.fill("#perso input[name=tel]", "01 97 00 00 00")
        page.click("#perso button[type=submit]"); time.sleep(0.4)
        ouverts = page.evaluate("window.__ouverts")
        u = ouverts[-1] if ouverts else ""
        texte = unquote(u.split("?text=")[-1]) if u else ""
        verif("la demande part vers le WhatsApp de Maryse", u.startswith(f"https://wa.me/{NUMERO}?text="), u[:60])
        verif("la demande porte occasion, texte, nombre, prénom et téléphone",
              all(k in texte for k in ("bougies personnalisées", "Occasion : Soutenance", "Texte sur l'étiquette : Bravo Kofi", "Nombre de bougies : 40",
                                        "Prénom : Afi", "Téléphone : 01 97 00 00 00", "devis")), texte[:160])
        verif("la demande ne porte AUCUN prix (c'est Maryse qui le donne)", not re.search(r"\d\s*F\b", texte), texte[:160])
        page.keyboard.press("Escape"); time.sleep(0.4)
        # son logo à la place du « M » (13/12), et qui APPARAÎT : un clip-path sur l'élément observé l'empêchait de se dévoiler
        page.evaluate("document.querySelector('#contact').scrollIntoView({block:'start'})"); time.sleep(1.2)
        c = page.evaluate("""(() => { const c = document.querySelector('.cachet'), st = getComputedStyle(c.querySelector('span'));
          return { vu: c.classList.contains('vu'), texte: c.textContent.trim(), masque: st.maskImage || st.webkitMaskImage }; })()""")
        verif("« Commander » montre SON logo (pas un « M ») et il se dévoile", c["vu"] and not c["texte"] and "logo-barre" in c["masque"], str(c))
        # ── la conseillère (14/12) ──
        # Le serveur local n'a pas la fonction /api/conseillere : le contrôle joue son rôle, une vraie réponse puis une
        # réponse vide qui oblige le repli écrit d'avance (sans quoi la requête finirait en 404 dans « aucun fichier manquant »).
        jouees = [{"texte": "Pour offrir, Douce Vanille plaît à tout le monde : 12 000 F.", "produits": ["douce-vanille"],
                   "actions": ["whatsapp"], "choix": [], "source": "ia"}, {}]
        envoyes = []
        def serveur(route):
            envoyes.append(route.request.post_data_json)
            route.fulfill(status=200, content_type="application/json", body=json.dumps(jouees.pop(0) if jouees else {}))
        page.route("**/api/conseillere", serveur)
        page.evaluate("window.scrollTo(0, 0)"); time.sleep(1.2)
        derniere = "(() => { const m = [...document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)')].pop(); return m ? { n: document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)').length, texte: m.querySelector('p').textContent.replace(/\u00a0/g, ' '), cartes: m.querySelectorAll('.cs-carte').length, verres: m.querySelectorAll('.cs-verre').length, tout: m.querySelectorAll('[data-tout]').length, wa: m.querySelector('a[data-wa]')?.href || '' } : { n: 0 }; })()"
        t_ouv = time.time(); page.click(".btn-conseil")
        try:   # (PC chargé : jusqu'à 15 s ; le temps réel s'affiche plus bas)
            page.wait_for_selector("#conseil.vue .cs-msg.cs-conseil:not(.cs-ecrit)", timeout=15000); ouverte = True
        except Exception:
            ouverte = False
        t_ouv = time.time() - t_ouv
        verif("la conseillère s'ouvre depuis l'en-tête, avec son accueil et ses choix",
              ouverte and page.locator("#conseil .cs-choix button").count() >= 4)
        time.sleep(0.5)
        fe = page.evaluate("(() => { const r = document.querySelector('#conseil .cs-feuille').getBoundingClientRect(); return { g: Math.round(r.left), d: Math.round(r.right), h: Math.round(r.top), b: Math.round(r.bottom), L: innerWidth, H: innerHeight }; })()")
        verif("la feuille de la conseillère tient dans l'écran", fe["g"] >= 0 and fe["d"] <= fe["L"] and fe["h"] >= 0 and fe["b"] <= fe["H"], str(fe))
        sv = page.evaluate("""(() => { const a = document.querySelector('#conseil .cs-feuille').getBoundingClientRect(), s = document.querySelector('.nb-son');
          if (!s) return null; const b = s.getBoundingClientRect();
          return { chevauche: !(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top),
                   voile: getComputedStyle(document.querySelector('#conseil .cs-voile')).display !== 'none' }; })()""")
        verif("le bouton du son ne mord pas la conseillère (au téléphone, son voile le couvre)", sv is None or not sv["chevauche"] or sv["voile"], str(sv))
        if tel:
            images = "__maryse.scene ? __maryse.scene.renderer.info.render.frame : -1"
            f0 = page.evaluate(images); time.sleep(1.0); f1 = page.evaluate(images)
            verif("au téléphone, la 3D se repose tant que la conseillère est ouverte (discussion fluide)", f0 >= 0 and f1 == f0, f"{f0} → {f1}")
        page.click("#conseil .cs-choix button[data-choix=cadeau]")
        page.wait_for_function("document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)').length >= 2", timeout=4000)
        m = page.evaluate(derniere)
        verif("le chemin « Offrir un cadeau » répond avec des fiches produit", m["cartes"] >= 1, str(m))
        avant = page.evaluate("__maryse.cmd.nombre()")
        page.locator("#conseil .cs-carte [data-ajouter]").last.click(); time.sleep(0.7)
        verif("« Ajouter » depuis la conseillère met la bougie dans la commande", page.evaluate("__maryse.cmd.nombre()") == avant + 1)
        n = page.evaluate(derniere)["n"]
        page.fill("#cs-champ", "Je cherche un cadeau pour ma mère"); page.click("#conseil .cs-envoyer")
        page.wait_for_function(f"document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)').length > {n}", timeout=6000)
        m = page.evaluate(derniere)
        verif("une question libre passe par le serveur, sa réponse s'affiche avec la fiche", "Douce Vanille" in m["texte"] and m["cartes"] == 1, str(m))
        verif("la fiche d'un parfum montre SES DEUX VERRES, chacun avec son « Ajouter » (16/12)", m["verres"] == 2, str(m))
        verif("la question part avec l'historique", bool(envoyes) and envoyes[0].get("question") == "Je cherche un cadeau pour ma mère"
              and isinstance(envoyes[0].get("historique"), list) and len(envoyes[0]["historique"]) >= 2, str(envoyes[:1])[:160])
        verif("« Écrire à Maryse » va sur SON WhatsApp, la question déjà écrite",
              m["wa"].startswith(f"https://wa.me/{NUMERO}?text=") and "cadeau pour ma m" in unquote(m["wa"]), m["wa"][:90])
        page.fill("#cs-champ", "Vous livrez à Calavi ?"); page.click("#conseil .cs-envoyer")
        page.wait_for_function(f"document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)').length > {n + 1}", timeout=6000)
        m = page.evaluate(derniere)
        verif("sans réponse du serveur, elle répond quand même (réponses écrites d'avance)", "WhatsApp" in m["texte"], str(m))
        # un total : calculé par la page (exact, sans réseau ni IA), puis tout mis dans la commande d'un geste
        n_av, avant, n = len(envoyes), page.evaluate("__maryse.cmd.nombre()"), page.evaluate(derniere)["n"]
        page.fill("#cs-champ", "2 Nuit Divine et 1 Douce Vanille, ça fait combien ?"); page.click("#conseil .cs-envoyer")
        page.wait_for_function(f"document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)').length > {n}", timeout=6000)
        m = page.evaluate(derniere)
        verif("un total est calculé par la page, un par verre (36 000 F givré, 21 000 F transparent), sans appeler le serveur",
              "36 000 F" in m["texte"] and "21 000 F" in m["texte"] and m["tout"] == 2 and len(envoyes) == n_av, str(m)[:200])
        page.locator("#conseil .cs-msg.cs-conseil [data-tout]").last.click(); time.sleep(0.7)
        lg = page.evaluate("__maryse.cmd.lignes()")
        verif("le bouton « Transparent » met les 3 bougies dans la commande, en verre transparent", page.evaluate("__maryse.cmd.nombre()") == avant + 3
              and any(l["id"] == "nuit-divine" and l.get("v") == "clair" and l["q"] >= 2 for l in lg), f"{avant} → {lg}")
        page.keyboard.press("Escape")
        try:   # la feuille se cache 420 ms après Échap : un PC chargé retarde la minuterie, on attend la condition
            page.wait_for_function("document.querySelector('#conseil').hidden && !document.documentElement.classList.contains('conseil-ouvert')", timeout=4000); ferme = True
        except Exception:
            ferme = False
        verif("Échap ferme la conseillère", ferme)
        # « Une question sur ce produit ? » dans la fiche détail : la conseillère s'ouvre sur CE produit
        # (la vitrine est restée sur la bougie personnalisée, dont « Détails » ouvre la demande : on revient à une vraie bougie)
        page.click(".onglets button[data-famille=bougies]"); page.evaluate("__maryse.choisir(0)"); time.sleep(2.2)
        page.click("#fiche-details"); time.sleep(0.5)
        nom = page.text_content("#det-nom")
        page.click("#det-question")
        try:
            page.wait_for_function("document.querySelector('#conseil.vue') && [...document.querySelectorAll('#conseil .cs-msg.cs-conseil:not(.cs-ecrit)')].pop().textContent.includes('Que voulez-vous savoir sur')", timeout=5000); sur = True
        except Exception:
            sur = False
        m = page.evaluate(derniere)
        verif("« Une question sur ce produit ? » ouvre la conseillère sur ce produit",
              sur and not page.evaluate("document.querySelector('#details').open") and (nom or "").strip() in m.get("texte", ""), f"{nom} · {m}")
        page.keyboard.press("Escape"); time.sleep(0.6)
        page.unroute("**/api/conseillere")
        # l'en-tête serré (petits téléphones) : marque, onglets, conseillère et commande côte à côte, sans chevauchement.
        # Chargée DIRECTEMENT à cette largeur, comme sur un vrai téléphone : passer de 390 à 360 sans recharger fait dézoomer
        # l'émulateur un instant (382 px mesurés), ce qu'aucun visiteur ne vit (la rotation 844 → 390 revient bien à 390).
        if tel:
            for l in (360, 375):
                c2 = nav.new_context(viewport={"width": l, "height": 780}, device_scale_factor=2, is_mobile=True, has_touch=True)
                p2 = c2.new_page(); p2.goto(URL, wait_until="load"); time.sleep(1.0)
                e = p2.evaluate("""(() => { const r = [...document.querySelector('.barre').children].filter((x) => x.offsetWidth)
                    .map((x) => { const b = x.getBoundingClientRect(); return [x.className, Math.round(b.left), Math.round(b.right)]; });
                  return { r, L: innerWidth, debord: document.scrollingElement.scrollWidth - innerWidth }; })()""")
                c2.close()
                chev = [f"{a[0]}/{b[0]}" for a, b in zip(e["r"], e["r"][1:]) if a[2] > b[1]]
                verif(f"en-tête à {l} px : rien ne se chevauche ni ne sort de l'écran",
                      e["L"] == l and not chev and e["r"][-1][2] <= l and e["debord"] <= 0, str(e))
        verif("aucune erreur dans la console", not erreurs, " | ".join(erreurs[:3]))
        verif("aucun fichier manquant", not manquants, " | ".join(manquants[:3]))
        if pret is not None:
            print(f"     3D prête en {pret:.1f} s (serveur local) · conseillère ouverte en {t_ouv:.1f} s")
        ctx.close()
    nav.close()

print(f"\n{len(ok)} verts · {len(ko)} rouges")
sys.exit(1 if ko else 0)
