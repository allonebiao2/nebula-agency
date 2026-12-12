# -*- coding: utf-8 -*-
"""Masque BiRefNet d'une photo, calculé sur la carte graphique gratuite de Hugging Face (ZeroGPU, compte de Mongazi).
Sur ce PC (8 Go), BiRefNet en local fait geler la machine ; isnet, lui, laisse des bords déchiquetés.

    python _outils/birefnet_hf.py <image> <sortie.png> [poids] [résolution]
    poids : BiRefNet_HR (défaut), BiRefNet, BiRefNet_HR-matting… (noms du serveur au 12/12/2026)   résolution : 2048x2048 (défaut)

Écrit le masque (niveaux de gris, taille de l'image) : l'alpha du détourage rendu par le modèle."""
import os
import shutil
import sys
import time

sys.stdout.reconfigure(encoding="utf-8")
from gradio_client import Client, handle_file  # noqa: E402
from PIL import Image  # noqa: E402

src, sortie = sys.argv[1], sys.argv[2]
poids = sys.argv[3] if len(sys.argv) > 3 else "BiRefNet_HR"
reso = sys.argv[4] if len(sys.argv) > 4 else "2048x2048"
# sans quota de carte graphique (ZeroGPU épuisé le 29/11 : quelques minutes par jour en gratuit), un espace qui tourne
# sur PROCESSEUR : mêmes poids « General », plus lent, mais illimité
ESPACE = os.environ.get("BIREFNET_ESPACE", "ZhengPeng7/BiRefNet_demo")
c = Client(ESPACE, token=os.environ["HF_TOKEN"], verbose=False)
for essai in range(3):
    try:
        t = time.time()
        if ESPACE.startswith("BrianCassidy"):   # rembg + birefnet-general, rend une image avec sa transparence
            w0, h0 = Image.open(src).size
            r = c.predict(handle_file(src), "", w0, h0, "birefnet-general", False, api_name="/predict")
        else:
            r = c.predict(handle_file(src), reso, poids, api_name="/image" if ESPACE.startswith("ZhengPeng7") else "/predict")
        break
    except Exception as e:  # file d'attente pleine, quota : on réessaie deux fois
        print("   reprise :", str(e)[:160]); time.sleep(20)
else:
    sys.exit("échec")
chemins = [x if isinstance(x, str) else (x or {}).get("path") for x in (r if isinstance(r, (list, tuple)) else [r])]
res = None
for p in chemins:
    if p and os.path.exists(p):
        im = Image.open(p)
        if im.mode in ("RGBA", "LA"):
            res = im
if res is None:
    sys.exit(f"pas d'image avec transparence dans la réponse : {chemins}")
a = res.getchannel("A")
w, h = Image.open(src).size
if a.size != (w, h):
    a = a.resize((w, h), Image.LANCZOS)
os.makedirs(os.path.dirname(os.path.abspath(sortie)), exist_ok=True)
a.save(sortie)
print(f"{os.path.basename(src)} → {sortie} · {poids} {reso} · {time.time() - t:.1f} s")
