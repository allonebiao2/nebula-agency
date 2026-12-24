# -*- coding: utf-8 -*-
"""PCS. · le QR code (relu avant d'aller plus loin) et l'affiche A4 (serveur : python _outils/servir.py 8797).
⚠️ Le QR mène à l'adresse publique : l'affiche ne s'imprime qu'une fois le site publié et la paire validée par Eliézer."""
import base64, io, sys
from pathlib import Path
import cv2, segno
import logo
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); C = Path(__file__).resolve().parents[1]; D = C / "assets" / "docs"; D.mkdir(parents=True, exist_ok=True); URL = "https://private-clothing-store.pages.dev"
for n, u in (("qr-private", URL), ("qr-whatsapp", "https://wa.me/2290166025312")):
    segno.make(u, error="h").save(str(D / f"{n}.png"), scale=20, border=2, dark="#0d0d0e", light="#ffffff"); lu = cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(D / f"{n}.png")))[0]; assert lu == u, lu
print("QR relus : ok"); f = lambda p: Path(p).resolve().as_uri()
with sync_playwright() as p:
    n = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = n.new_page(viewport={"width": 840, "height": 900}, device_scale_factor=2); g.goto("http://127.0.0.1:8797/?capture&vite"); g.wait_for_function("window.S", timeout=45000); g.evaluate("S.prete(0)"); g.wait_for_timeout(2500)
    g.add_style_tag(content="#tete,.geste,.bas,#fil,.nb-son,#porte{display:none!important}"); g.evaluate("() => { S.pieces.forEach(p => { if (p.lot?.i !== 0) p.g.traverse(o => { o.visible = false; }); }); S.taille(2); S.avancer(60); }"); Image.open(io.BytesIO(g.screenshot())).convert("RGB").save(C / "_sources" / "affiche-scene.jpg", quality=92); g.close()
    blanc = lambda m: (lambda i: (i.putalpha(m), i)[1])(Image.new("RGBA", m.size, (244, 244, 242, 255))); [blanc(m).save(C / "_sources" / f"affiche-{q}.png") for q, m in (("pcs", logo.masque(900)), ("nom", logo.nom(1600)))]
    h = f"""<!doctype html><html lang="fr"><meta charset="utf-8"><style>@font-face{{font-family:Anybody;src:url({f(C/'site/assets/fonts/anybody.woff2')});font-weight:100 900;font-stretch:50% 150%}}@font-face{{font-family:S;src:url({f(C/'site/assets/fonts/schibsted.woff2')});font-weight:400 900}}
@page{{size:A4;margin:0}}*{{box-sizing:border-box;margin:0}}body{{width:210mm;height:297mm;background:#ececea;color:#0d0d0e;font-family:S;position:relative;overflow:hidden;-webkit-print-color-adjust:exact}}
img.s{{position:absolute;left:0;top:0;width:210mm;height:225mm;object-fit:cover}}.b{{position:absolute;left:0;right:0;bottom:0;height:84mm;background:#0d0d0e;color:#f4f4f2;padding:11mm 14mm 9mm;display:grid;grid-template-columns:1fr 39mm 39mm;gap:7mm;align-items:start;border-top:1.6mm solid #ff3131}}
h1{{font:900 29pt/1 Anybody;font-stretch:105%;letter-spacing:-.01em}}.b p{{font-size:12.5pt;line-height:1.4;margin-top:4mm;color:#dcdcdf}}.q{{background:#fff;color:#0d0d0e;padding:2mm 2mm 2.6mm;text-align:center;font-weight:700;font-size:10.5pt}}.q img{{width:35mm;display:block}}.f{{position:absolute;left:14mm;right:14mm;bottom:8mm;display:flex;justify-content:space-between;font-size:10pt;color:#b9b9bd}}</style>
<img class="s" src="{f(C/'_sources/affiche-scene.jpg')}"><div class="b"><div><h1>Décrochez votre paire.</h1><p>Vêtements, chaussures, accessoires. Tournez-la en 3D, mettez-la dans le sac, commandez sur WhatsApp.</p></div><div class="q"><img src="{f(D/'qr-private.png')}">Entrer au vestiaire</div><div class="q"><img src="{f(D/'qr-whatsapp.png')}">Nous écrire</div></div>
<div class="f"><span><img style="height:4mm;vertical-align:-.7mm;margin-right:3mm" src="{f(C/'_sources/affiche-pcs.png')}"><img style="height:2.6mm" src="{f(C/'_sources/affiche-nom.png')}"></span><span>WhatsApp 01 66 02 53 12</span><span>Cotonou</span></div>"""
    t = C / "_sources" / "affiche.html"; t.write_text(h, encoding="utf-8"); g = n.new_page(viewport={"width": 794, "height": 1123}, device_scale_factor=1.5); g.goto(t.as_uri()); g.wait_for_timeout(700); g.screenshot(path=str(D / "Affiche_PCS_A4.png")); g.pdf(path=str(D / "Affiche_PCS_A4.pdf"), format="A4", print_background=True, margin={k: "0" for k in ("top", "right", "bottom", "left")}); n.close()
print({x.name: x.stat().st_size // 1024 for x in D.iterdir()})
