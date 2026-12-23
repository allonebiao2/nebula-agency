# -*- coding: utf-8 -*-
"""PCS. · les vraies photos pour le web, la paire détourée (la photo d'Eliézer, pas la 3D), l'icône d'onglet."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
import json
C = Path(__file__).resolve().parents[1]; S = C / "_sources" / "nmd-hue-man"; I = C / "site" / "assets" / "images"; I.mkdir(parents=True, exist_ok=True)
for f in S.glob("*.jpg"): Image.open(f).convert("RGB").save(I / f"photo-{f.name[0]}.webp", quality=82, method=6)
im = Image.open(S / "2-trois-quarts-droit.jpg").convert("RGB"); m = Image.open(S / "masques" / "2-trois-quarts-droit.png"); a = np.array(m.getchannel("A") if "A" in m.getbands() else m.convert("L")); a = np.array(Image.fromarray(a).resize(im.size)); l, n = nd.label(a > 40); k = np.bincount(l.ravel()); k[0] = 0; a = np.where(np.isin(l, np.where(k > .03 * k.max())[0]), a, 0).astype(np.uint8)
im.putalpha(Image.fromarray(a)); im = im.crop(im.getbbox()); im.thumbnail((1000, 1000), Image.LANCZOS); im.save(I / "paire.webp", quality=88, method=6); print(im.size)
J = json.loads((C / "_outils/trace/pcs.json").read_text()); (I / "favicon.svg").write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#000"/><path d="M0 9h64" stroke="#ff3131" stroke-width="3"/><g fill="#ff3131" fill-rule="evenodd" transform="translate(5 21) scale(.274) translate(%s %s)"><path d="%s"/></g></svg>' % (-J["boite"][0], -J["boite"][1], J["chemin"]), encoding="utf-8")
print({f.name: f.stat().st_size // 1024 for f in I.iterdir()})
