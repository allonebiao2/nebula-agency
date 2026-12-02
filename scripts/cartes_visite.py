# -*- coding: utf-8 -*-
"""Les cartes de visite NEBULA (recto, verso), avec le QR code qui mène à la vitrine du client.

    python scripts/cartes_visite.py dany-code careasy
    python scripts/cartes_visite.py --liste

Pour chaque client, dans `clients/<dossier>/assets/docs/` :
  · Carte_Visite_<Marque>.pdf          85 × 55 mm + 3 mm de fond perdu (91 × 61), page 1 recto, page 2 verso : pour l'imprimeur
  · Carte_Visite_<Marque>_A4.pdf       planche de présentation : 4 lignes, le recto et le verso côte à côte, traits de coupe
  · Carte_Visite_<Marque>_A4_recto-verso.pdf   8 cartes séparées, page 1 rectos, page 2 versos (recto-verso bord long)
  · Carte_Visite_<Marque>_recto.png / _verso.png   aperçus
Le QR est DÉCODÉ sur le verso rendu (pas seulement fabriqué) : la carte n'est livrée que s'il mène à la bonne adresse.
Références (Pinterest, 02/12) : vidéastes = carte noire sobre, ouverture de diaphragme au recto, QR à droite au verso ;
location de voitures = la voiture qui déborde du recto, un seul accent, QR au verso. Aucun tiret cadratin.
"""
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
import cv2  # noqa: E402
import segno  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
U = lambda *p: "file:///" + os.path.join(R, *p).replace("\\", "/")


def diaphragme(couleur="#8b5cff", lames=9):
    """Les lamelles d'un diaphragme, au trait (le O de DANY CODE est une ouverture de diaphragme)."""
    import math
    p = []
    for k in range(lames):
        a = 2 * math.pi * k / lames
        x0, y0 = 50 + 48 * math.cos(a), 50 + 48 * math.sin(a)
        b = a + 2.2
        x1, y1 = 50 + 17 * math.cos(b), 50 + 17 * math.sin(b)
        cx, cy = 50 + 40 * math.cos(a + 1.3), 50 + 40 * math.sin(a + 1.3)
        p.append(f'<path d="M{x0:.2f} {y0:.2f} Q{cx:.2f} {cy:.2f} {x1:.2f} {y1:.2f}" />')
    return (f'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="{couleur}" stroke-width=".55">'
            f'<circle cx="50" cy="50" r="48" /><circle cx="50" cy="50" r="45.5" stroke-width=".25" />{"".join(p)}</g></svg>')


CLIENTS = {
    "dany-code": {
        "dossier": "13-dany-code", "marque": "DANY_CODE", "url": "https://danycode.pages.dev",
        "polices": "clients/13-dany-code/site/assets/fonts/polices.css",
        "recto": lambda: f"""<div class="carte" style="background:#0c0718">
          <div style="position:absolute;right:-10mm;top:50%;width:56mm;height:56mm;transform:translateY(-50%);opacity:.55">{diaphragme()}</div>
          <img src="{U('clients/13-dany-code/site/assets/images/logo/monogramme.webp')}" style="position:absolute;left:9mm;top:9mm;height:22mm">
          <img src="{U('clients/13-dany-code/site/assets/images/logo/nom.webp')}" style="position:absolute;left:9mm;top:35mm;height:5mm">
          <p style="position:absolute;left:9mm;top:43mm;margin:0;font:600 5.2pt 'JetBrains Mono';letter-spacing:.22em;color:#cdbdff">STUDIO · COTONOU</p>
          <p style="position:absolute;right:7mm;top:7mm;margin:0;font:600 5pt 'JetBrains Mono';letter-spacing:.14em;color:#fff"><i style="display:inline-block;width:1.6mm;height:1.6mm;border-radius:50%;background:#ff3b4e;margin-right:1mm;vertical-align:-.1mm"></i>REC</p>
        </div>""",
        "verso": lambda qr: f"""<div class="carte" style="background:#0c0718;color:#f4f1ff;font-family:'Instrument Sans'">
          <p style="position:absolute;left:8mm;top:8mm;margin:0;font:900 17pt/.85 'Big Shoulders Display';text-transform:uppercase">Dylan<br>Ngombe</p>
          <p style="position:absolute;left:8mm;top:23.5mm;margin:0;font:600 5.2pt 'JetBrains Mono';letter-spacing:.16em;color:#cdbdff">RÉALISATEUR · CADREUR · MONTEUR</p>
          <div style="position:absolute;left:8mm;top:30mm;font-size:6.6pt;line-height:1.55">
            <b style="font-weight:600">WhatsApp</b> +229 01 96 74 34 61<br>danycode2000@gmail.com<br>TikTok @danycode1<br><b style="font-weight:600;color:#cdbdff">danycode.pages.dev</b></div>
          <div style="position:absolute;right:7mm;top:9mm;width:27mm;height:27mm;background:#f4f1ff;border-radius:1.6mm;padding:1.3mm"><img src="{qr}" style="width:100%;height:100%;display:block"></div>
          {''.join(f'<i style="position:absolute;left:{x}mm;top:{y}mm;width:3mm;height:3mm;border:solid #cdbdff;border-width:{bw}"></i>' for x, y, bw in ((55.4, 7.4, "0.3mm 0 0 0.3mm"), (82.6, 7.4, "0.3mm 0.3mm 0 0"), (55.4, 34.6, "0 0 0.3mm 0.3mm"), (82.6, 34.6, "0 0.3mm 0.3mm 0")))}
          <p style="position:absolute;right:7mm;top:38.5mm;width:27mm;margin:0;text-align:center;font:600 4.6pt 'JetBrains Mono';letter-spacing:.12em;color:#cdbdff">ENTREZ DANS<br>L'OBJECTIF</p>
        </div>""",
        "qr": ("#0c0718", "#f4f1ff"),
    },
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
    lu, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(os.path.join(out, nom + "_verso.png")))
    print(f"{cle} : QR décodé sur la carte = {lu!r}")
    assert lu == c["url"], f"le QR de {cle} ne mène pas à {c['url']}"
    print("  ", os.path.join(out, nom + ".pdf"), "·", nom + "_A4.pdf")


if __name__ == "__main__":
    if "--liste" in sys.argv or len(sys.argv) < 2:
        print("clients :", ", ".join(CLIENTS)); sys.exit()
    for cle in sys.argv[1:]:
        fabriquer(cle)
