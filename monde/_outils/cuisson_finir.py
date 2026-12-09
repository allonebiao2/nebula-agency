"""LE MONDE · finir une cuisson : convertir les cartes en WebP (4 Mo → ~0,4 Mo) et les nommer dans cuisson.json.

    python monde/_outils/cuisson_finir.py                                   → le salon d'Hillary (défaut)
    python monde/_outils/cuisson_finir.py --dossier <…>/cuisson --calibrer 1.164

À lancer après `cuire.py`. Les PNG bruts restent sur le disque (ignorés par git), la page lit les WebP.

--calibrer CIBLE (09/12, boutique INA) : la puissance brute de Blender (millions) ne dit rien de ce que l'œil verra.
On règle `intensite_lumiere` pour que la MÉDIANE de la carte de lumière (luminance linéaire, hors vide de l'atlas et
hors bande blanche) multipliée par l'intensité vaille CIBLE. La cible 1.164 vient de la cuisson INA validée à l'œil
dans Chrome le 09/12 (médiane 0,00894 × 130,224). ⚠️ Sur la cuisson 1536 « planes seules » du 09/12, 1.164
surexposait la pièce et la tirait vers l'orange. Retenu : spots gardés EN DIRECT dans la page (lumière hybride),
--calibrer 0.5 --saturation 0.55 (vu en captures avant/après, mis en ligne le 09/12). ⚠️ Un livrable ne copie que .webp/.glb/.json : sans ce script, la
page ne trouve pas ses cartes et tombe sans un mot sur l'éclairage non cuit.
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
ap = argparse.ArgumentParser()
ap.add_argument("--dossier", default=str(Path(__file__).resolve().parents[1] / "lieux" / "hillary-m-styl" / "cuisson"))
ap.add_argument("--calibrer", type=float, default=None, help="médiane visée de la lumière × intensité (INA : 1.164)")
ap.add_argument("--saturation", type=float, default=1.0, help="couleur de la lumière cuite : 1 = telle quelle, 0 = blanche")
a = ap.parse_args()
DOSSIER = Path(a.dossier)
info = json.loads((DOSSIER / "cuisson.json").read_text(encoding="utf-8"))


def mediane_lineaire(png):
    v = np.asarray(Image.open(png).convert("RGB"), dtype=np.float64) / 255
    L = v.mean(-1)
    m = (L > .002) & (L < .985)                      # ni le vide de l'atlas, ni la bande blanche des émetteurs
    lin = np.where(L <= .04045, L / 12.92, ((L + .055) / 1.055) ** 2.4)
    return float(np.median(lin[m]))


if a.calibrer and (DOSSIER / "lumiere.png").exists():
    med = mediane_lineaire(DOSSIER / "lumiere.png")
    info["intensite_lumiere"] = round(float(a.calibrer / med), 3)
    info["calibrage_page"] = f"médiane linéaire {med:.5f} → {a.calibrer}"
    print(f"calibrage : médiane {med:.5f}, intensité {info['intensite_lumiere']}")
for cle, qualite in (("occlusion", 90), ("lumiere", 92)):
    png = DOSSIER / f"{cle}.png"
    if not png.exists():
        continue
    webp = DOSSIER / f"{cle}.webp"
    im = Image.open(png).convert("RGB")
    if cle == "lumiere" and a.saturation != 1.0:              # 09/12 : des lampes chaudes cuites teintent toute la pièce d'orange
        v = np.asarray(im, np.float32); g = v.mean(-1, keepdims=True)
        im = Image.fromarray(np.clip(g + (v - g) * a.saturation, 0, 255).astype(np.uint8), "RGB"); info["saturation"] = a.saturation
    im.save(webp, "WEBP", quality=qualite, method=6)
    info[cle] = webp.name
    print(f"{cle} : {png.stat().st_size // 1024} Ko → {webp.stat().st_size // 1024} Ko")
(DOSSIER / "cuisson.json").write_text(json.dumps(info, ensure_ascii=False, indent=2), encoding="utf-8")
print("cuisson.json :", info)
