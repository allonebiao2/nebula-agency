"""LE MONDE · « le tour » : un produit ROND (pot, flacon, tube, bougie…) en 3D EXACT, depuis sa vraie photo de face.

    python monde/_outils/tourner_produit.py photo-detouree.png brut.glb [--anneaux 160] [--cotes 128] [--ouverture 72]
    puis : python monde/_outils/finir_produit.py brut.glb fini.glb --hauteur-cm 11      (or, normales, quantification)

Pourquoi : l'IA (TRELLIS) invente une forme plausible et brouille le texte. Un produit rond, lui, est ENTIÈREMENT
dit par sa silhouette : chaque ligne de la photo donne un rayon. On « tourne » ce profil (comme un potier), et la
vraie photo devient l'étiquette, DÉROULÉE (le bord de l'étiquette, vu en fuite sur la photo, est rendu à sa vraie
largeur : c'est l'inverse de la projection, qui l'étire).

Ce que le script fait :
  1. le profil : demi-largeur et centre de la silhouette, ligne par ligne, lissés ;
  2. la PERSPECTIVE : une photo prise un peu d'au-dessus montre le fond et le haut en ellipses ; leur flèche b
     se mesure au bas de la silhouette (là où elle se resserre) ; on la retire en haut et en bas ;
  3. l'étiquette déroulée : pour l'angle θ autour de l'objet, on lit la photo en x = c + r·sin θ, à la ligne
     y + b·cos θ (un point de face apparaît plus bas qu'un point de côté) ; au-delà de ±« ouverture » degrés,
     on n'a pas de photo : chaque ligne y prend sa couleur DOMINANTE sur la face (les filets et bandes font le tour) ;
  4. la géométrie : les anneaux tournés, un petit chanfrein au bord du haut et du bas, deux disques ;
  5. un .glb « brut » (positions, coordonnées de texture, une texture), que `finir_produit.py` termine.
⛔ Seulement pour un objet de révolution. Une boîte, un sac, une robe : TRELLIS ou la photo en relief.
"""
from __future__ import annotations

import argparse
import io
import json
import struct
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter


def profil(alpha: np.ndarray):
    H, W = alpha.shape
    gauche = np.full(H, -1.0); droite = np.full(H, -1.0)
    for y in range(H):
        xs = np.nonzero(alpha[y] > 0.5)[0]
        if len(xs):
            gauche[y], droite[y] = xs[0], xs[-1] + 1
    ok = gauche >= 0
    y0, y1 = np.nonzero(ok)[0][[0, -1]]
    r = (droite - gauche) / 2; c = (droite + gauche) / 2
    from scipy.ndimage import median_filter  # noqa: E402  (scipy est là avec numpy sur ce PC)
    r[y0:y1 + 1] = median_filter(r[y0:y1 + 1], 5); c[y0:y1 + 1] = median_filter(c[y0:y1 + 1], 9)
    # L'AXE du corps : un bec de pompe, une anse, une étiquette qui dépasse d'un côté décalent le centre de leur ligne
    # et gonflent son rayon (le tour en ferait un disque). On prend l'axe médian du corps (les lignes larges) et, sur
    # chaque ligne, le rayon que la silhouette tient DES DEUX CÔTÉS : r - |c - c0|.
    corps = (np.arange(H) >= y0) & (np.arange(H) <= y1) & (r > 0.6 * r[y0:y1 + 1].max())
    c0 = float(np.median(c[corps]))
    r[y0:y1 + 1] = np.maximum(0, r[y0:y1 + 1] - np.abs(c[y0:y1 + 1] - c0)); c[y0:y1 + 1] = c0
    return y0, y1, r, c


def ecrire_glb(chemin: Path, pos, uv, tri, png: bytes):
    morceaux, vues = [], []

    def ajouter(o, cible=None):
        deb = sum(len(x) for x in morceaux); morceaux.append(o); pad = (-len(o)) % 4
        if pad: morceaux.append(b"\0" * pad)
        v = {"buffer": 0, "byteOffset": deb, "byteLength": len(o)}
        if cible: v["target"] = cible
        vues.append(v); return len(vues) - 1
    bv = [ajouter(pos.astype(np.float32).tobytes(), 34962), ajouter(uv.astype(np.float32).tobytes(), 34962),
          ajouter(tri.astype(np.uint32).reshape(-1).tobytes(), 34963), ajouter(png)]
    j = {"asset": {"version": "2.0", "generator": "NEBULA tourner_produit.py"}, "scene": 0, "scenes": [{"nodes": [0]}],
         "nodes": [{"mesh": 0}], "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "TEXCOORD_0": 1}, "indices": 2, "material": 0}]}],
         "materials": [{"pbrMetallicRoughness": {"baseColorTexture": {"index": 0}}}],
         "images": [{"bufferView": bv[3], "mimeType": "image/png"}], "textures": [{"source": 0}],
         "accessors": [{"bufferView": bv[0], "componentType": 5126, "count": len(pos), "type": "VEC3",
                        "min": pos.min(0).tolist(), "max": pos.max(0).tolist()},
                       {"bufferView": bv[1], "componentType": 5126, "count": len(uv), "type": "VEC2"},
                       {"bufferView": bv[2], "componentType": 5125, "count": tri.size, "type": "SCALAR"}],
         "bufferViews": vues, "buffers": [{"byteLength": sum(len(x) for x in morceaux)}]}
    js = json.dumps(j).encode(); js += b" " * ((-len(js)) % 4); bn = b"".join(morceaux)
    chemin.write_bytes(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(bn)) + struct.pack("<II", len(js), 0x4E4F534A) + js
                       + struct.pack("<II", len(bn), 0x004E4942) + bn)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("photo", type=Path); ap.add_argument("sortie", type=Path)
    ap.add_argument("--anneaux", type=int, default=160); ap.add_argument("--cotes", type=int, default=128)
    ap.add_argument("--ouverture", type=float, default=72, help="angle (degrés) de part et d'autre de la face, lu sur la photo")
    ap.add_argument("--fleche", type=float, default=-1, help="flèche de l'ellipse en pixels (par défaut : mesurée)")
    a = ap.parse_args()

    im = Image.open(a.photo).convert("RGBA")
    rgba = np.asarray(im).astype(np.float32) / 255
    alpha = rgba[..., 3]; H, W = alpha.shape
    y0, y1, r, c = profil(alpha)

    # la flèche b : au bas de la silhouette, les lignes se resserrent sur la hauteur de la demi-ellipse
    if a.fleche >= 0:
        b = int(a.fleche)
    else:
        bas = r[y1 - int(0.15 * (y1 - y0)):y1 + 1]; ref = np.percentile(bas, 90)
        n = 0
        for v in r[y1::-1]:
            if v >= 0.97 * ref: break
            n += 1
        b = int(round(n / 0.76))
    ys0, ys1 = y0 + b, y1 - b                                         # le flanc, sans les deux ellipses
    print(f"photo {W}×{H} · silhouette lignes {y0}→{y1} · flèche de l'ellipse {b} px · flanc {ys1 - ys0} px")

    # l'étiquette déroulée : U couvre 360°, V la hauteur du flanc
    V = int(min(1024, ys1 - ys0)); U = 2 * V if V >= 512 else 1024
    th = (np.arange(U) + 0.5) / U * 2 * np.pi - np.pi                # θ = 0 au centre de la texture = la face
    yv = ys0 + (np.arange(V) + 0.5) / V * (ys1 - ys0)                # ligne 0 de l'étiquette = le haut du flanc (convention glTF)
    ouv = np.radians(a.ouverture)
    from scipy.ndimage import map_coordinates

    def lire(yy, xx):
        return np.stack([map_coordinates(rgba[..., k], [yy, xx], order=1, mode="nearest") for k in range(4)], -1)
    T, YV = np.meshgrid(th, yv)
    rr = np.interp(YV, np.arange(H), r); cc = np.interp(YV, np.arange(H), c)
    face = lire(YV + b * np.cos(np.clip(T, -ouv, ouv)), cc + rr * np.sin(np.clip(T, -ouv, ouv)))
    # au-delà de l'ouverture : la couleur DOMINANTE de chaque ligne sur toute la face visible (médiane), lissée en
    # hauteur. Lire un seul angle rayait le dos dès qu'un texte ou un logo passait par là (vu le 08/12).
    from scipy.ndimage import median_filter
    visibles = np.abs(th) <= ouv
    cote = np.median(face[:, visibles, :3], axis=1)
    cote = median_filter(cote, size=(9, 1))
    m = np.clip((np.abs(T) - ouv + np.radians(12)) / np.radians(12), 0, 1)[..., None]
    tex = face[..., :3] * (1 - m) + cote[:, None, :] * m
    tex = np.clip(tex * 255 + .5, 0, 255).astype(np.uint8)
    # Les bandes d'or : un objet tourné est fait de bandes horizontales. Une ligne dont la face est en majorité
    # dorée EST une bande d'or sur tout son tour : elle prend une couleur d'or unie, et les reflets que la photo y a
    # figés (une traînée argentée sur le couvercle de la Crème Ice) disparaissent ; c'est la scène qui les refera.
    hsv = np.asarray(Image.fromarray(tex).convert("HSV")).astype(np.float32) / 255
    dore = (hsv[..., 0] * 360 >= 22) & (hsv[..., 0] * 360 <= 62) & (hsv[..., 1] >= 0.28) & (hsv[..., 2] >= 0.10)
    part = dore[:, visibles].mean(1)
    bandes = part > 0.35          # un couvercle doré très brillant a des reflets blancs : 35 % d'or suffit à dire « bande d'or »
    for y in np.nonzero(bandes)[0]:
        tex[y] = np.median(tex[y, visibles][dore[y, visibles]], axis=0).astype(np.uint8)
    print(f"bandes d'or : {int(bandes.sum())} lignes sur {V}")
    f = io.BytesIO(); Image.fromarray(tex).save(f, "PNG"); png = f.getvalue()
    Image.fromarray(tex).save(a.sortie.with_suffix(".etiquette.png"))

    # la géométrie : anneaux tournés (en pixels, l'échelle vient ensuite de finir_produit --hauteur-cm)
    N, S = a.anneaux, a.cotes
    hy = np.linspace(ys1, ys0, N)                                    # du bas vers le haut
    rad = np.interp(hy, np.arange(H), r)
    hauteur = hy[0] - hy                                             # 0 en bas
    ang = np.linspace(-np.pi, np.pi, S + 1)                          # une couture à l'arrière (θ = ±π)
    P, UV = [], []
    for k in range(N):
        for s in range(S + 1):
            P.append([rad[k] * np.sin(ang[s]), hauteur[k], rad[k] * np.cos(ang[s])])
            UV.append([(ang[s] + np.pi) / (2 * np.pi), 1 - k / (N - 1)])   # v : 0 en haut de l'image (glTF)
    T3 = []
    for k in range(N - 1):
        for s in range(S):
            i = k * (S + 1) + s; j = i + S + 1
            T3 += [[i, i + 1, j], [i + 1, j + 1, j]]
    # chanfrein + disque, en bas (k = 0) et en haut (k = N - 1)
    for k, sens, dy in ((0, -1, -1), (N - 1, 1, 1)):
        base = len(P); rr0 = rad[k]; ch = max(1.0, 0.012 * rr0)
        for s in range(S + 1):                                       # l'anneau du chanfrein, un peu rentré
            P.append([(rr0 - ch) * np.sin(ang[s]), hauteur[k] + dy * ch, (rr0 - ch) * np.cos(ang[s])])
            UV.append([(ang[s] + np.pi) / (2 * np.pi), 1 - k / (N - 1)])
        for s in range(S):
            i = k * (S + 1) + s; j = base + s
            T3 += [[i, j, i + 1], [i + 1, j, j + 1]] if sens < 0 else [[i, i + 1, j], [i + 1, j + 1, j]]
        centre = len(P); P.append([0, hauteur[k] + dy * ch, 0]); UV.append([0.5, 1 - k / (N - 1)])
        for s in range(S):
            T3 += [[base + s, centre, base + s + 1]] if sens < 0 else [[base + s, base + s + 1, centre]]
    pos = np.array(P, np.float32); uv = np.array(UV, np.float32); tri = np.array(T3, np.int64)
    a.sortie.parent.mkdir(parents=True, exist_ok=True)
    ecrire_glb(a.sortie, pos, uv, tri, png)
    print(f"✅ {a.sortie.name} · {len(tri)} triangles · étiquette {U}×{V} ({a.sortie.with_suffix('.etiquette.png').name})")


if __name__ == "__main__":
    main()
