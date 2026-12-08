"""LE MONDE · finir un produit sorti de TRELLIS pour qu'il ait l'air VRAI (et léger) dans une boutique 3D.

    python monde/_outils/finir_produit.py brut.glb fini.glb [--texture 1024] [--rugosite 0.5] [--or-rugosite 0.22]
        [--sans-or] [--hauteur-cm 10]

Pourquoi (constaté le 2026-12-08 sur trois produits INA) : TRELLIS rend une très bonne FORME et une bonne
COULEUR, mais rien d'autre. Son .glb n'a qu'une texture de couleur, pas de normales (Three.js passe alors en
facettes : des stries sur un couvercle doré), une rugosité de 1, un « métal » à 1 par défaut du format, une
texture PNG de 4 Mo, et quelques débris sous l'objet. Ce script :
  1. retire les débris (morceaux détachés de moins de 2 % du plus gros) ;
  2. calcule des normales LISSES, soudées par position (pas de couture visible aux bords de la texture) ;
  3. reconnaît l'OR à sa teinte (jaune-brun saturé) : il y met du vrai métal, une couleur d'or unie (les reflets
     peints par l'IA sont effacés : c'est l'éclairage de la scène qui les refera, et ils bougeront) ;
     le reste devient une matière non métallique (plastique, papier, verre dépoli) ;
  4. écrit la carte « metallicRoughness » du format (vert = rugosité, bleu = métal) ;
  5. réencode les textures en JPEG 1024 (de 4 Mo à ~0,2 Mo) ; met l'objet à sa VRAIE taille (--hauteur-cm),
     posé sur le sol (y = 0), centré.
⛔ Le texte des étiquettes reste illisible après TRELLIS : il est rendu par la PROJECTION DE LA VRAIE PHOTO
   dans la page (voir `_knowledge/3d-immersif/BOUTIQUE-3D-METHODE.md`). Rien n'est inventé sur le produit.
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

TYPES = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
NB = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}


def lire_glb(chemin: Path):
    b = chemin.read_bytes()
    n_json = struct.unpack("<I", b[12:16])[0]
    j = json.loads(b[20:20 + n_json])
    p = 20 + n_json
    n_bin = struct.unpack("<I", b[p:p + 4])[0]
    return j, b[p + 8:p + 8 + n_bin]


def accesseur(j, binaire, i):
    a = j["accessors"][i]
    v = j["bufferViews"][a["bufferView"]]
    deb = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    t = TYPES[a["componentType"]]
    n = a["count"] * NB[a["type"]]
    return np.frombuffer(binaire, dtype=t, count=n, offset=deb).reshape(a["count"], NB[a["type"]]) if NB[a["type"]] > 1 \
        else np.frombuffer(binaire, dtype=t, count=n, offset=deb).copy()


def image(j, binaire, i):
    v = j["bufferViews"][j["images"][i]["bufferView"]]
    deb = v.get("byteOffset", 0)
    return Image.open(io.BytesIO(binaire[deb:deb + v["byteLength"]])).convert("RGB")


def composantes(tri, cle):
    """Union-find sur les triangles qui partagent une position (soudée)."""
    parent = np.arange(cle.max() + 1)

    def trouver(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x
    for a, b, c in cle[tri]:
        ra, rb, rc = trouver(a), trouver(b), trouver(c)
        parent[rb] = ra
        parent[trouver(rc)] = ra
    racines = np.array([trouver(x) for x in cle[tri[:, 0]]])
    return racines


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("brut", type=Path)
    ap.add_argument("fini", type=Path)
    ap.add_argument("--texture", type=int, default=1024)
    ap.add_argument("--texture-mr", type=int, default=0, help="taille de la carte métal/rugosité (presque unie : 256 suffit ; 0 = comme --texture)")
    ap.add_argument("--rugosite", type=float, default=0.5, help="matière non métallique (0,35 brillant, 0,7 papier)")
    ap.add_argument("--or-rugosite", type=float, default=0.22)
    ap.add_argument("--sans-or", action="store_true", help="aucune partie métallique (flacon tout plastique)")
    ap.add_argument("--hauteur-cm", type=float, default=0, help="hauteur réelle du produit : le modèle est mis à l'échelle (mètres)")
    a = ap.parse_args()

    j, binaire = lire_glb(a.brut)
    prim = j["meshes"][0]["primitives"][0]
    pos = accesseur(j, binaire, prim["attributes"]["POSITION"]).astype(np.float32).copy()
    uv = accesseur(j, binaire, prim["attributes"]["TEXCOORD_0"]).astype(np.float32).copy()
    tri = accesseur(j, binaire, prim["indices"]).astype(np.int64).reshape(-1, 3)
    couleur = image(j, binaire, j["textures"][0]["source"])

    # 0. les « pieds » : TRELLIS laisse parfois de fines pointes SOUS le fond (vues sur la Crème Ice). Elles fixent le
    #    bas du modèle, donc le produit flotte au-dessus de son étagère. Le vrai fond est là où il y a de la matière.
    #    On compte les points par tranche de 0,25 % de la hauteur sur les 8 % du bas : le vrai fond est la première
    #    tranche qui porte au moins le quart de la plus chargée (Crème Ice : 2,75 % de « jupe » sous le pot).
    y = pos[:, 1]; h = y.max() - y.min()
    comptes, bords = np.histogram((y - y.min()) / h * 100, bins=np.arange(0, 8.001, 0.25))
    premiere = int(np.argmax(comptes >= 0.25 * comptes.max()))
    fond_reel = y.min() + bords[premiere] / 100 * h
    sous = pos[tri][:, :, 1].min(1) < fond_reel - 0.001 * h
    if sous.any():
        print(f"pointes sous le fond : {int(sous.sum())} triangles retirés ({(fond_reel - y.min()) / h * 100:.1f} % de la hauteur)")
        tri = tri[~sous]
    # 1. les débris : composantes connexes par position soudée
    _, cle = np.unique(np.round(pos / 1e-4).astype(np.int64), axis=0, return_inverse=True)
    cle = cle.reshape(-1)
    rac = composantes(tri, cle)
    ids, n = np.unique(rac, return_counts=True)
    garder = np.isin(rac, ids[n >= 0.02 * n.max()])
    print(f"débris : {len(ids) - int((n >= 0.02 * n.max()).sum())} morceau(x), {int((~garder).sum())} triangles retirés")
    tri = tri[garder]
    utiles = np.unique(tri)
    neuf = -np.ones(len(pos), np.int64)
    neuf[utiles] = np.arange(len(utiles))
    pos, uv, cle, tri = pos[utiles], uv[utiles], cle[utiles], neuf[tri]

    # 2. à sa taille réelle, posé sur y = 0, centré en x et z
    mn, mx = pos.min(0), pos.max(0)
    pos -= np.array([(mn[0] + mx[0]) / 2, mn[1], (mn[2] + mx[2]) / 2], np.float32)
    if a.hauteur_cm > 0:
        pos *= (a.hauteur_cm / 100) / (mx[1] - mn[1])

    # 3. normales lisses, soudées par position
    v0, v1, v2 = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    fn = np.cross(v1 - v0, v2 - v0)                                   # pondérée par l'aire
    acc = np.zeros((cle.max() + 1, 3), np.float64)
    for k in range(3):
        np.add.at(acc, cle[tri[:, k]], fn)
    nor = acc[cle]
    nor /= np.maximum(np.linalg.norm(nor, axis=1, keepdims=True), 1e-12)
    nor = nor.astype(np.float32)

    # 4. l'or et la carte metallicRoughness
    T = a.texture
    couleur = couleur.resize((T, T), Image.LANCZOS)
    c = np.asarray(couleur).astype(np.float32) / 255
    hsv = np.asarray(couleur.convert("HSV")).astype(np.float32) / 255
    h, s, v = hsv[..., 0] * 360, hsv[..., 1], hsv[..., 2]
    est_or = (h >= 22) & (h <= 62) & (s >= 0.28) & (v >= 0.10)
    if a.sans_or:
        est_or[:] = False
    m = Image.fromarray((est_or * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    metal = np.asarray(m).astype(np.float32) / 255
    if est_or.sum() > 50:
        claires = est_or & (v > np.percentile(v[est_or], 60))
        teinte = c[claires].mean(0)
        teinte = teinte / max(teinte.max(), 1e-6) * 0.92              # un or lumineux : l'albédo d'un métal est clair
    else:
        teinte = np.array([0.9, 0.75, 0.42], np.float32)
    c = c * (1 - metal[..., None]) + teinte[None, None, :] * metal[..., None]
    rug = a.rugosite * (1 - metal) + a.or_rugosite * metal
    mr = np.stack([np.ones_like(metal), rug, metal], -1)
    print(f"or : {est_or.mean() * 100:.1f} % de la texture · teinte {np.round(teinte * 255).astype(int).tolist()}")

    def jpeg(arr, q):
        f = io.BytesIO()
        Image.fromarray(np.clip(arr * 255 + .5, 0, 255).astype(np.uint8)).save(f, "JPEG", quality=q, optimize=True)
        return f.getvalue()
    img_couleur = jpeg(c, 88)
    if a.texture_mr and a.texture_mr != T:                  # en mémoire graphique, une carte 1024 pèse 5 Mo : 256 suffit ici
        mr = np.asarray(Image.fromarray(np.clip(mr * 255 + .5, 0, 255).astype(np.uint8)).resize((a.texture_mr, a.texture_mr), Image.LANCZOS)).astype(np.float32) / 255
    img_mr = jpeg(mr, 92)

    # 5. un glb neuf : positions, normales, uv, indices, deux images
    morceaux, vues = [], []

    def ajouter(octets, cible=None):
        deb = sum(len(x) for x in morceaux)
        morceaux.append(octets)
        pad = (-len(octets)) % 4
        if pad:
            morceaux.append(b"\0" * pad)
        v = {"buffer": 0, "byteOffset": deb, "byteLength": len(octets)}
        if cible:
            v["target"] = cible
        vues.append(v)
        return len(vues) - 1
    # Quantification (KHR_mesh_quantization, lue par Three.js) : positions en entiers 16 bits, normales en 8 bits,
    # coordonnées de texture en 16 bits, indices en 16 bits : la géométrie pèse deux fois moins, sans perte visible.
    # Le nœud porte l'échelle et le centre qui rendent les vraies dimensions (en mètres).
    mn, mx = pos.min(0), pos.max(0); centre = (mn + mx) / 2; demi = float(max((mx - mn).max() / 2, 1e-6))
    qpos = np.round((pos - centre) / demi * 32767).astype(np.int16)
    qnor = np.zeros((len(nor), 4), np.int8); qnor[:, :3] = np.round(np.clip(nor, -1, 1) * 127).astype(np.int8)
    quv = np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16)
    idx = tri.reshape(-1).astype(np.uint16 if len(pos) < 65536 else np.uint32)
    bv = [ajouter(qpos.tobytes() + b"\0" * ((-qpos.nbytes) % 4), 34962), ajouter(qnor.tobytes(), 34962), ajouter(quv.tobytes(), 34962),
          ajouter(idx.tobytes(), 34963), ajouter(img_couleur), ajouter(img_mr)]
    vues[bv[1]]["byteStride"] = 4
    acc = [
        {"bufferView": bv[0], "componentType": 5122, "normalized": True, "count": len(qpos), "type": "VEC3",
         "min": qpos.min(0).astype(int).tolist(), "max": qpos.max(0).astype(int).tolist()},
        {"bufferView": bv[1], "componentType": 5120, "normalized": True, "count": len(qnor), "type": "VEC3"},
        {"bufferView": bv[2], "componentType": 5123, "normalized": True, "count": len(quv), "type": "VEC2"},
        {"bufferView": bv[3], "componentType": 5123 if idx.dtype == np.uint16 else 5125, "count": len(idx), "type": "SCALAR"},
    ]
    sortie = {
        "asset": {"version": "2.0", "generator": "NEBULA finir_produit.py (forme TRELLIS, MIT)"},
        "extensionsUsed": ["KHR_mesh_quantization"], "extensionsRequired": ["KHR_mesh_quantization"],
        "scene": 0, "scenes": [{"nodes": [0]}],
        "nodes": [{"mesh": 0, "name": a.fini.stem, "translation": centre.tolist(), "scale": [demi, demi, demi]}],
        "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "TEXCOORD_0": 2}, "indices": 3, "material": 0}]}],
        "materials": [{"name": "produit", "pbrMetallicRoughness": {
            "baseColorTexture": {"index": 0}, "metallicRoughnessTexture": {"index": 1},
            "metallicFactor": 1.0, "roughnessFactor": 1.0}}],
        "samplers": [{"magFilter": 9729, "minFilter": 9987, "wrapS": 33071, "wrapT": 33071}],
        "images": [{"bufferView": bv[4], "mimeType": "image/jpeg"}, {"bufferView": bv[5], "mimeType": "image/jpeg"}],
        "textures": [{"sampler": 0, "source": 0}, {"sampler": 0, "source": 1}],
        "accessors": acc, "bufferViews": vues,
        "buffers": [{"byteLength": sum(len(x) for x in morceaux)}],
    }
    js = json.dumps(sortie, separators=(",", ":")).encode()
    js += b" " * ((-len(js)) % 4)
    bn = b"".join(morceaux)
    total = 12 + 8 + len(js) + 8 + len(bn)
    a.fini.parent.mkdir(parents=True, exist_ok=True)
    a.fini.write_bytes(struct.pack("<III", 0x46546C67, 2, total) + struct.pack("<II", len(js), 0x4E4F534A) + js
                       + struct.pack("<II", len(bn), 0x004E4942) + bn)
    t = pos.max(0) - pos.min(0)
    print(f"✅ {a.fini.name} · {a.fini.stat().st_size / 1e6:.2f} Mo (brut {a.brut.stat().st_size / 1e6:.1f}) · "
          f"{len(tri)} triangles · {t[0] * 100:.1f} × {t[1] * 100:.1f} × {t[2] * 100:.1f} cm")


if __name__ == "__main__":
    main()
