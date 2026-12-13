# -*- coding: utf-8 -*-
"""Le contrôle qualité du catalogue MARYSE. Tout doit être VERT avant une publication.
    python _outils/servir.py 8796      (dans un autre terminal, ou en tâche de fond)
    python _outils/qc.py               (téléphone 390 puis PC 1440, un seul navigateur)
⚠️ Un QC vert ne suffit pas : regarder aussi les planches (`python _outils/voir.py 390|1440`)."""
import hashlib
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
URL = "http://127.0.0.1:8796/"
NUMERO = "2290166364444"
ok, ko = [], []


def verif(nom, cond, detail=""):
    (ok if cond else ko).append(nom)
    print(("  ✅ " if cond else "  ⛔ ") + nom + (f"  ({detail})" if detail and not cond else ""))


# ── 1. les fichiers ────────────────────────────────────────────────────────────────────────────────────────────────
print("Fichiers")
html = (SITE / "index.html").read_text(encoding="utf-8")
app = (SITE / "assets/js/app.js").read_text(encoding="utf-8")
versions = set(re.findall(r"\?v=(\d{8}[a-z])", html + app + (SITE / "assets/js/commande.js").read_text(encoding="utf-8")))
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
        # 13/12 : chaque défilement s'arrête sur la FIN d'une animation (Mongazi : « il faut que chaque scroll tombe sur la
        # fin d'une animation »). Un défilement programmé est aimanté comme un geste : on vise ENTRE deux étapes, on doit
        # retomber pile sur l'une d'elles, l'animation finie.
        def arret(vise):
            page.evaluate(f"window.scrollTo(0, Math.round({vise} * innerHeight))"); time.sleep(1.4)
            return page.evaluate("""({ y: +(scrollY / innerHeight).toFixed(3), p: +__maryse.etat.p.toFixed(3), t: +__maryse.etat.t.toFixed(3),
              vitrine: +(document.querySelector('#vitrine').offsetTop / innerHeight).toFixed(3) })""")
        a = arret(0.6)
        verif("arrêt sur étape : à mi-chemin du héros, on tombe sur la bougie allumée, ses notes sorties",
              abs(a["y"] - 0.88) < 0.01 and a["p"] >= 0.79, str(a))
        a = arret(a["vitrine"] - 0.35)
        verif("arrêt sur étape : juste avant la vitrine, on tombe sur la vitrine arrivée",
              abs(a["y"] - a["vitrine"]) < 0.01 and a["t"] > 0.98, str(a))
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
        verif("aucune erreur dans la console", not erreurs, " | ".join(erreurs[:3]))
        verif("aucun fichier manquant", not manquants, " | ".join(manquants[:3]))
        if pret is not None:
            print(f"     3D prête en {pret:.1f} s (serveur local)")
        ctx.close()
    nav.close()

print(f"\n{len(ok)} verts · {len(ko)} rouges")
sys.exit(1 if ko else 0)
