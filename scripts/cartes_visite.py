# -*- coding: utf-8 -*-
"""Les cartes de visite NEBULA (recto, verso), avec le QR code qui mène à la vitrine du client.

    python scripts/cartes_visite.py dany-code dany-code-dylan careasy
    python scripts/cartes_visite.py --liste

Pour chaque client, dans `clients/<dossier>/assets/docs/` :
  · Carte_Visite_<Marque>.pdf          85 × 55 mm + 3 mm de fond perdu (91 × 61), page 1 recto, page 2 verso : pour l'imprimeur
  · Carte_Visite_<Marque>_A4.pdf       planche de présentation : 4 lignes, le recto et le verso côte à côte, traits de coupe
  · Carte_Visite_<Marque>_A4_recto-verso.pdf   8 cartes séparées, page 1 rectos, page 2 versos (recto-verso bord long)
  · Carte_Visite_<Marque>_recto.png / _verso.png   aperçus
Le QR est DÉCODÉ sur le verso rendu (pas seulement fabriqué) : la carte n'est livrée que s'il mène à la bonne adresse.
Références (Pinterest, 02/12) : vidéastes = carte noire sobre, QR à droite au verso (le diaphragme du recto a été retiré le
25/12 à la demande de Dylan, qui a maintenant DEUX cartes : la maison et la sienne) ;
location de voitures = la voiture qui déborde du recto, un seul accent, QR au verso. Aucun tiret cadratin.
"""
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
import cv2  # noqa: E402
import segno  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = lambda *p: "file:///" + os.path.join(R, *p).replace("\\", "/")


# Les logos des réseaux, à la place de leurs noms (demande de Dylan, 25/12). WhatsApp et TikTok : tracés officiels (simple-icons, CC0).
# Le téléphone, l'enveloppe et le globe sont dessinés au trait, à la même graisse.
ICONES = {
    "whatsapp": '<path fill="currentColor" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>',
    "tiktok": '<path fill="currentColor" d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/>',
    "telephone": '<path d="M6.2 2.6 9.4 2l2 5-2.6 2a14 14 0 0 0 6.2 6.2l2-2.6 5 2-.6 3.2c-.3 1.9-1.9 3.2-3.8 3.200C10.2 21 3 13.8 3 6.400c0-1.9 1.3-3.5 3.2-3.800Z"/>',
    "courriel": '<rect x="1.5" y="4" width="21" height="16" rx="2.4"/><path d="m2.5 6 9.5 7.500L21.5 6"/>',
    "site": '<circle cx="12" cy="12" r="10.2"/><path d="M1.8 12h20.400M12 1.800c3.6 3 4.8 6.6 4.8 10.200S15.6 19.2 12 22.200C8.4 19.2 7.2 15.6 7.2 12S8.4 4.8 12 1.800Z"/>',
}


def prive(dossier, nom):
    """Une donnée personnelle, gardée sur le PC (`_sources/` est ignoré par git)."""
    with open(os.path.join(R, "clients", dossier, "_sources", nom + ".json"), encoding="utf-8") as f:
        return json.load(f)


def ligne(icone, texte, style=""):
    """Une ligne de contact : le logo, puis l'information. Les logos sont calés dans une colonne fixe."""
    return (f'<div style="display:flex;align-items:center;gap:2.2mm;height:4.7mm;{style}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" '
            f'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" style="width:3.1mm;height:3.1mm;flex:none;color:#cdbdff">'
            f'{ICONES[icone].replace("<path fill", "<path stroke=\'none\' fill")}</svg><span style="word-spacing:.14em">{texte}</span></div>')


def dany_recto():
    """La maison, au recto des DEUX cartes : son monogramme, son nom, ses mots. Plus d'objectif, plus de « Cotonou »."""
    return f"""<div class="carte" style="background:radial-gradient(60mm 52mm at 76% 46%,#2b1a5e 0%,#160d30 52%,#0c0718 100%)">
          <img src="{U('clients/13-dany-code/site/assets/images/logo/monogramme.webp')}" style="position:absolute;right:11mm;top:10.5mm;height:40mm">
          <img src="{U('clients/13-dany-code/site/assets/images/logo/nom.webp')}" style="position:absolute;left:8mm;top:33.5mm;height:7.2mm">
          <p style="position:absolute;left:8mm;top:44mm;margin:0;font:500 7.4pt 'Instrument Sans';color:#f4f1ff">Maison de production créative</p>
          <p style="position:absolute;left:8mm;top:49.2mm;margin:0;height:.35mm;width:9mm;background:#8b5cff"></p>
        </div>"""


def dany_verso(qr, tete, contacts):
    coins = "".join(f'<i style="position:absolute;left:{x}mm;top:{y}mm;width:3mm;height:3mm;border:solid #cdbdff;border-width:{b}"></i>' for x, y, b in (
        (55.4, 11.4, "0.3mm 0 0 0.3mm"), (81.6, 11.4, "0.3mm 0.3mm 0 0"), (55.4, 37.6, "0 0 0.3mm 0.3mm"), (81.6, 37.6, "0 0.3mm 0.3mm 0")))
    return f"""<div class="carte" style="background:#0c0718;color:#f4f1ff;font-family:'Instrument Sans'">
          <div style="position:absolute;left:8mm;top:8.4mm">{tete}</div>
          <div style="position:absolute;left:8mm;bottom:8.2mm;font-size:6.8pt;font-weight:500">{"".join(contacts)}</div>
          <div style="position:absolute;left:57mm;top:13mm;width:26mm;height:26mm;background:#f4f1ff;border-radius:1.5mm;padding:1.2mm"><img src="{qr}" style="width:100%;height:100%;display:block"></div>{coins}
          <p style="position:absolute;left:52mm;top:44mm;width:36mm;margin:0;text-align:center;font:600 4.7pt/1.5 'JetBrains Mono';letter-spacing:.12em;color:#cdbdff">SCANNEZ POUR VOIR<br>NOS RÉALISATIONS</p>
        </div>"""


COMMUNS = lambda: [ligne("courriel", "danycode2000@gmail.com"), ligne("tiktok", "@danycode1"), ligne("site", "danycode.pages.dev", "color:#cdbdff;font-weight:700")]
GROS = "margin:0;font:900 {}/.86 'Big Shoulders Display';text-transform:uppercase"
MONO = "margin:0;font:600 5.4pt 'JetBrains Mono';letter-spacing:.14em;color:#cdbdff"
DANY = {"dossier": "13-dany-code", "url": "https://danycode.pages.dev", "polices": "clients/13-dany-code/site/assets/fonts/polices.css",
        "qr": ("#0c0718", "#f4f1ff"), "recto": dany_recto}


CLIENTS = {
    # la carte de la MAISON : le numéro professionnel
    "dany-code": {**DANY, "marque": "DANY_CODE", "verso": lambda qr: dany_verso(qr,
        f'''<p style="{GROS.format("17pt")}">Films<br>Clips<br>Branding</p><p style="{MONO};margin-top:2mm">CONTENTS PRODUCTION</p>''',
        [ligne("whatsapp", "+229 01 96 74 34 61")] + COMMUNS())},
    # la carte PERSONNELLE de Dylan : son nom, son titre, son numéro à lui. ⚠️ Dépôt PUBLIC : ce numéro vit dans
    # `_sources/carte-dylan.json` et la carte rendue n'est pas suivie par git (.gitignore)
    "dany-code-dylan": {**DANY, "marque": "DANY_CODE_Dylan_NGOMBE", "verso": lambda qr: dany_verso(qr,
        f'''<p style="{GROS.format("17.5pt")}">Dylan<br>Ngombe</p><p style="{MONO};margin-top:1.8mm">FILMMAKER · PDG</p>
        <p style="margin:1.1mm 0 0;font:500 5.4pt/1.35 'Instrument Sans';color:#cfc6ea">Films · Clips · Branding<br>Contents Production</p>''',
        [ligne("telephone", prive("13-dany-code", "carte-dylan")["telephone"])] + COMMUNS())},
    "careasy": {
        "dossier": "12-careasy-229", "marque": "CAREASY_229", "url": "https://careasy229.pages.dev",
        "polices": "clients/12-careasy-229/site/assets/fonts/polices.css",
        "recto": lambda: f"""<div class="carte" style="background:linear-gradient(160deg,#f4f9fd 0%,#dcebf6 100%)">
          <div style="position:absolute;right:-14mm;bottom:5mm;width:60mm;height:9mm;border-radius:50%;border:.5mm solid rgba(5,105,168,.45);background:rgba(5,105,168,.08)"></div>
          <img src="{U('clients/12-careasy-229/site/assets/images/flotte/changan-x5-plus/avant-34-droit.webp')}" style="position:absolute;right:-12mm;bottom:6.2mm;width:62mm">
          <img src="{U('clients/12-careasy-229/site/assets/images/logo.png')}" style="position:absolute;left:7mm;top:7mm;height:13mm">
          <p style="position:absolute;left:7mm;top:23mm;margin:0;font:800 9.5pt/1.02 'Anybody';font-stretch:120%;color:#0c1e33;text-transform:uppercase">Confort.<br>Sécurité.<br><span style="color:#0569a8">Liberté.</span></p>
          <p style="position:absolute;left:7mm;bottom:6.5mm;margin:0;font:500 5.6pt 'Figtree';color:#36506b;max-width:34mm">Location de véhicules avec ou sans chauffeur</p>
        </div>""",
        "verso": lambda qr: f"""<div class="carte" style="background:#0c1e33;color:#fff;font-family:'Figtree'">
          <p style="position:absolute;left:8mm;top:8mm;margin:0;font:800 15pt/.95 'Anybody';font-stretch:115%;text-transform:uppercase">Kanel<br>Koty</p>
          <p style="position:absolute;left:8mm;top:21.5mm;margin:0;font:700 5.4pt 'Figtree';letter-spacing:.16em;color:#8fd3ff">CAREASY 229</p>
          <div style="position:absolute;left:8mm;top:27.5mm;font-size:6.5pt;line-height:1.55">
            <b>WhatsApp</b> +229 01 67 21 11 32<br>careasy229@gmail.com<br>Bidossèsi, Abomey-Calavi<br>Instagram · TikTok @careasy229<br><b style="color:#8fd3ff">careasy229.pages.dev</b></div>
          <div style="position:absolute;right:7mm;top:9mm;width:27mm;height:27mm;background:#fff;border-radius:1.6mm;padding:1.3mm"><img src="{qr}" style="width:100%;height:100%;display:block"></div>
          <p style="position:absolute;right:7mm;top:38.5mm;width:27mm;margin:0;text-align:center;font:700 4.8pt 'Figtree';letter-spacing:.1em;color:#8fd3ff">SCANNEZ : CHOISISSEZ<br>VOTRE VOITURE</p>
        </div>""",
        "qr": ("#0c1e33", "#ffffff"),
    },
}

CSS = """@page{size:91mm 61mm;margin:0} *{box-sizing:border-box} html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.carte{position:relative;width:91mm;height:61mm;overflow:hidden;page-break-after:always} .carte p{margin:0}"""


def fabriquer(cle):
    c = CLIENTS[cle]
    out = os.path.join(R, "clients", c["dossier"], "assets", "docs"); os.makedirs(out, exist_ok=True)
    fqr = os.path.join(out, f"qr-carte-{cle}.png")
    segno.make(c["url"], error="h").save(fqr, scale=24, border=1, dark=c["qr"][0], light=c["qr"][1])
    qr = U("clients", c["dossier"], "assets", "docs", f"qr-carte-{cle}.png")
    tete = f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{U(c["polices"])}"><style>{CSS}</style></head><body>'
    recto, verso = c["recto"](), c["verso"](qr)
    html = tete + recto + verso + "</body></html>"
    f = os.path.join(R, "clients", c["dossier"], "assets", "docs", f"_carte-{cle}.html"); open(f, "w", encoding="utf-8").write(html)
    # Les planches A4 (Mongazi, 02/12 : « pas droit, pas découpé, je ne vois pas les QR »). Les cartes ne se touchent
    # plus : 8 mm entre deux cartes, des traits de coupe à chaque coin, des marges que toute imprimante sait tenir.
    #   · la planche de présentation : sur chaque ligne le RECTO et le VERSO côte à côte (le QR se voit partout) ;
    #   · la planche recto-verso : page 1 les rectos, page 2 les versos en miroir (impression recto-verso, bord long).
    L, H, G = 85, 55, 8
    def case(face, x, y):
        coins = ""
        for cx, cy, dx, dy in ((x, y, -1, -1), (x + L, y, 1, -1), (x, y + H, -1, 1), (x + L, y + H, 1, 1)):
            coins += (f'<i style="position:absolute;left:{cx + (1 if dx > 0 else -4.5)}mm;top:{cy - .05}mm;width:3.5mm;height:.1mm;background:#666"></i>'
                      f'<i style="position:absolute;left:{cx - .05}mm;top:{cy + (1 if dy > 0 else -4.5)}mm;width:.1mm;height:3.5mm;background:#666"></i>')
        return (f'<div style="position:absolute;left:{x}mm;top:{y}mm;width:{L}mm;height:{H}mm;overflow:hidden">'
                f'<div style="position:absolute;left:-3mm;top:-3mm">{face}</div></div>' + coins)
    x0, y0 = (210 - 2 * L - G) / 2, (297 - 4 * H - 3 * G) / 2
    def page(faces):
        return f'<div style="position:relative;width:210mm;height:297mm;page-break-after:always">{"".join(case(f, x0 + col * (L + G), y0 + rang * (H + G)) for rang, ligne in enumerate(faces) for col, f in enumerate(ligne))}</div>'
    tete_a4 = (f'<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="{U(c["polices"])}"><style>@page{{size:A4;margin:0}}'
               f'*{{box-sizing:border-box}} html,body{{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}} .carte{{position:relative;width:91mm;height:61mm;overflow:hidden}} .carte p{{margin:0}}</style></head><body>')
    a4 = tete_a4 + page([[recto, verso]] * 4) + "</body></html>"
    a4rv = tete_a4 + page([[recto, recto]] * 4) + page([[verso, verso]] * 4) + "</body></html>"
    fa4 = os.path.join(R, "clients", c["dossier"], "assets", "docs", f"_carte-{cle}-a4.html"); open(fa4, "w", encoding="utf-8").write(a4)
    frv = os.path.join(R, "clients", c["dossier"], "assets", "docs", f"_carte-{cle}-rv.html"); open(frv, "w", encoding="utf-8").write(a4rv)
    nom = f"Carte_Visite_{c['marque']}"
    with sync_playwright() as p:
        nav = p.chromium.launch()
        pg = nav.new_page(viewport={"width": 344, "height": 231}, device_scale_factor=6)
        pg.goto("file:///" + f.replace("\\", "/")); pg.wait_for_timeout(900); pg.evaluate("document.fonts.ready")
        pg.pdf(path=os.path.join(out, nom + ".pdf"), width="91mm", height="61mm", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        cartes = pg.query_selector_all(".carte")
        cartes[0].screenshot(path=os.path.join(out, nom + "_recto.png")); cartes[1].screenshot(path=os.path.join(out, nom + "_verso.png"))
        pg2 = nav.new_page(viewport={"width": 794, "height": 1123})
        pg2.goto("file:///" + fa4.replace("\\", "/")); pg2.wait_for_timeout(900)
        pg2.pdf(path=os.path.join(out, nom + "_A4.pdf"), format="A4", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        pg2.screenshot(path=os.path.join(out, nom + "_A4.png"), full_page=True)
        pg2.goto("file:///" + frv.replace("\\", "/")); pg2.wait_for_timeout(900)
        pg2.pdf(path=os.path.join(out, nom + "_A4_recto-verso.pdf"), format="A4", print_background=True, margin={"top": "0", "right": "0", "bottom": "0", "left": "0"})
        nav.close()
    os.remove(f); os.remove(fa4); os.remove(frv)
    for face in ("_recto.png", "_verso.png"):            # les aperçus au format COUPÉ (85 x 55) : sans fond perdu ni liseré
        im = cv2.imread(os.path.join(out, nom + face)); m = round(3 * 96 / 25.4 * 6)
        cv2.imwrite(os.path.join(out, nom + face), im[m:m + round(55 * 96 / 25.4 * 6), m:m + round(85 * 96 / 25.4 * 6)])
    lu, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(os.path.join(out, nom + "_verso.png")))
    print(f"{cle} : QR décodé sur la carte = {lu!r}")
    assert lu == c["url"], f"le QR de {cle} ne mène pas à {c['url']}"
    print("  ", os.path.join(out, nom + ".pdf"), "·", nom + "_A4.pdf")


if __name__ == "__main__":
    if "--liste" in sys.argv or len(sys.argv) < 2:
        print("clients :", ", ".join(CLIENTS)); sys.exit()
    for cle in sys.argv[1:]:
        fabriquer(cle)
