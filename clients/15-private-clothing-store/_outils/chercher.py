# -*- coding: utf-8 -*-
"""Ranger les photos d'un modèle sous plusieurs angles : des gabarits de cotes, hors git, jamais publiés.
    python chercher.py liens.json [modele …]     liens.json = {modele: [[url, titre, page], …]} (relevé dans la recherche d'images)
écrit _sources/<modele>/web/NNN.png|jpg, liens.json et planche.jpg"""
import io, json, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw
sys.stdout.reconfigure(encoding="utf-8"); Image.MAX_IMAGE_PIXELS = 60_000_000
C = Path(__file__).resolve().parents[1]; UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
R = json.loads(Path(sys.argv[1]).read_text("utf-8"))
for nom in sys.argv[2:] or R:
    d = C / "_sources" / nom / "web"; d.mkdir(parents=True, exist_ok=True); L = [(i, u, t) for i, (u, t, p) in enumerate(R[nom])]
    def un(a):
        i, u, t = a
        try:
            b = urllib.request.urlopen(urllib.request.Request(urllib.parse.quote(u, safe=":/?&=%+,;@~!$'()*#"), headers=UA), timeout=20).read(); im = Image.open(io.BytesIO(b)); im.load()
            if min(im.size) < 350: return
            f = f"{i:03d}.png" if im.mode in ("RGBA", "P", "LA") else f"{i:03d}.jpg"; (im if f.endswith("png") else im.convert("RGB")).save(d / f, quality=95); return f, u, im.size, t
        except Exception: return None
    with ThreadPoolExecutor(10) as ex: r = [x for x in ex.map(un, L) if x]
    (d / "liens.json").write_text(json.dumps({f: [u, t] for f, u, s, t in r}, indent=0, ensure_ascii=False), "utf-8"); print(nom, len(r), "photos sur", len(L), flush=True)
    P = Image.new("RGB", (9 * 220, 196 * -(-len(r) // 9)), "white"); g = ImageDraw.Draw(P)
    for j, (f, u, s, t) in enumerate(r):
        im = Image.open(d / f).convert("RGBA"); im = Image.alpha_composite(Image.new("RGBA", im.size, "white"), im).convert("RGB"); im.thumbnail((216, 180)); x, y = j % 9 * 220, j // 9 * 196; P.paste(im, (x, y)); g.rectangle((x, y + 180, x + 90, y + 195), fill="white"); g.text((x + 3, y + 182), f"{f[:3]} {s[0]}x{s[1]}", fill="red")
    P.save(d.parent / "planche.jpg", quality=82)
