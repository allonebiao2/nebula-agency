"""LE MONDE · la PROFONDEUR d'une image détourée (personnage, objet), pour lui rendre du volume en 3D (« 2,5D »).

    python monde/_outils/profondeur.py perso/conseillere-fixe.webp perso/conseillere-profondeur.webp [--hauteur 320]

Pourquoi (09/12, boutique INA) : la conseillère est une image plate posée derrière le comptoir ; dès qu'on se décale,
on voit une affiche. Avec une carte de profondeur, la page creuse un plan subdivisé (le nez avance, les épaules
reculent) : la perspective change quand le visiteur bouge, comme devant une vraie personne. Ce n'est pas une
modélisation complète (le dos n'existe pas), c'est le bon compromis tant qu'on garde un visage RÉEL ou photoréaliste.

Modèle : Depth Anything V2 **Small** en ONNX (onnx-community/depth-anything-v2-small, **Apache-2.0**, usage commercial
permis). ⛔ Pas les modèles Base, Large ni Giant, ni la démo en ligne officielle (elle tourne sur Large) : ils sont
sous **CC-BY-NC 4.0**, interdits sur le site d'un client. Le modèle (99 Mo) vit dans `monde/_outils/modeles/`, hors git ;
s'il manque : https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx

Sortie : une image en niveaux de gris, BLANC = PROCHE, à la taille voulue, normalisée sur la silhouette seulement, et
prolongée hors de la silhouette (le bord ne se replie pas vers le fond quand la page creuse le plan).
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

MODELE = Path(__file__).resolve().parent / "modeles" / "depth-anything-v2-small.onnx"
COTE = 518                                    # multiple de 14, la taille d'entraînement du modèle


def profondeur(rgba: Image.Image) -> np.ndarray:
    import onnxruntime as ort
    fond = Image.new("RGB", rgba.size, (128, 128, 128)); fond.paste(rgba, mask=rgba.split()[3])
    w, h = rgba.size; k = COTE / max(w, h)
    W, H = max(14, round(w * k / 14) * 14), max(14, round(h * k / 14) * 14)
    x = np.asarray(fond.resize((W, H), Image.BICUBIC), np.float32) / 255
    x = (x - np.array([.485, .456, .406], np.float32)) / np.array([.229, .224, .225], np.float32)
    s = ort.InferenceSession(str(MODELE), providers=["CPUExecutionProvider"])
    d = s.run(None, {s.get_inputs()[0].name: x.transpose(2, 0, 1)[None]})[0][0]          # disparité : grand = proche
    return np.asarray(Image.fromarray(d.astype(np.float32), "F").resize((w, h), Image.BICUBIC), np.float32)


def flou(a: np.ndarray, r: int) -> np.ndarray:
    """Flou boîte séparable en numpy (Pillow refuse de flouter une image en flottants)."""
    for axe in (0, 1):
        p = np.pad(a, [(r + 1, r) if i == axe else (0, 0) for i in range(2)], mode="edge")
        c = np.cumsum(p, axis=axe, dtype=np.float64)
        a = ((np.take(c, range(2 * r + 1, c.shape[axe]), axis=axe) - np.take(c, range(0, c.shape[axe] - 2 * r - 1), axis=axe)) / (2 * r + 1)).astype(np.float32)
    return a


def prolonger(d: np.ndarray, masque: np.ndarray, pas=48) -> np.ndarray:
    """Hors de la silhouette, chaque pixel prend la valeur du bord le plus proche (diffusion par flous successifs)."""
    v, m = np.where(masque, d, 0).astype(np.float32), masque.astype(np.float32)
    for _ in range(pas):
        vb, mb = flou(v, 3), flou(m, 3)
        neuf = np.where(mb > 1e-4, vb / np.maximum(mb, 1e-4), 0)
        v = np.where(masque, d, neuf * (mb > 1e-4)); m = np.where(masque, 1, (mb > 1e-4).astype(np.float32))
    return v


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("entree"); ap.add_argument("sortie"); ap.add_argument("--hauteur", type=int, default=320)
    a = ap.parse_args()
    if not MODELE.exists():
        sys.exit(f"⛔ modèle absent : {MODELE} (voir l'en-tête du script)")
    im = Image.open(a.entree).convert("RGBA")
    k = a.hauteur / im.height; im = im.resize((max(1, round(im.width * k)), a.hauteur), Image.LANCZOS)
    masque = np.asarray(im.split()[3]) > 40
    d = profondeur(im)
    lo, hi = np.percentile(d[masque], 1), np.percentile(d[masque], 99.5)
    d = np.clip((d - lo) / max(hi - lo, 1e-6), 0, 1)
    d = prolonger(d, masque)
    d = flou(flou(d, 1), 1)                                                          # adoucit le grain du modèle
    Image.fromarray((np.clip(d, 0, 1) * 255).astype(np.uint8), "L").save(a.sortie, quality=92)
    print(f"✅ {a.sortie} · {im.width}×{im.height} · silhouette {masque.mean() * 100:.0f} % de l'image")


if __name__ == "__main__":
    main()
