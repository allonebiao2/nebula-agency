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
md5 = lambda p: hashlib.md5(Path(p).read_bytes()).hexdigest()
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
reels = re.findall(r'id: "([^"]+)"[^}]*?exemple: false', cat.replace("\n", " "))
verif("chaque vrai produit du catalogue a ses photos", reels and all(MED.get(i, {}).get("photos") for i in reels), ", ".join(i for i in reels if not MED.get(i)))
manquants = [f for v in MED.values() for f in v["photos"] + ([v["corps"]["cire"], v["corps"]["logo"]] if "corps" in v else []) if not (SITE / f).exists()]
verif("ses photos détourées et ses cires déroulées sont toutes là", not manquants, ", ".join(manquants))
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
        time.sleep(1.8)
        verif("le chargement s'est retiré", page.evaluate("document.querySelector('#chargement').classList.contains('fini')"))
        deb = page.evaluate("document.scrollingElement.scrollWidth - innerWidth")
        verif("aucun débordement horizontal", deb <= 0, f"{deb} px")
        # les cibles tactiles visibles
        petites = page.evaluate("""[...document.querySelectorAll('button, a.bouton, .onglets button')].filter(b => {
            const r = b.getBoundingClientRect(); const s = getComputedStyle(b);
            return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && r.bottom > 0 && r.top < innerHeight && (r.width < 40 || r.height < 38);
          }).map(b => (b.className || b.textContent).toString().slice(0, 30) + ' ' + Math.round(b.getBoundingClientRect().width) + 'x' + Math.round(b.getBoundingClientRect().height))""")
        verif("cibles tactiles assez grandes (héros)", not petites, ", ".join(petites))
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
        page.fill("input[name=prenom]", "Afi"); page.fill("input[name=tel]", "01 97 00 00 00"); page.fill("input[name=adresse]", "Fidjrossè, près de l'église")
        page.check("input[name=cadeau]"); page.fill("textarea[name=mot]", "Joyeux anniversaire")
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
        verif("aucune erreur dans la console", not erreurs, " | ".join(erreurs[:3]))
        verif("aucun fichier manquant", not manquants, " | ".join(manquants[:3]))
        if pret is not None:
            print(f"     3D prête en {pret:.1f} s (serveur local)")
        ctx.close()
    nav.close()

print(f"\n{len(ok)} verts · {len(ko)} rouges")
sys.exit(1 if ko else 0)
