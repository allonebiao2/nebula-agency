"""LE MONDE · fabriquer les MEUBLES d'une fiche de pièce, aux mesures exactes (sans ChatGPT, sans Blender).

    python monde/_outils/meubles.py monde/fiche/exemple-accueil.json          → monde/fiche/modeles/<id>.glb

Pour chaque objet de la fiche dont "fabrication" vaut "script", un gabarit est choisi d'après son identifiant :
  comptoir  · un corps, un socle en retrait, un plateau qui déborde de 3 cm ;
  mur / presentoir avec "emplacements_produits" · un caisson ouvert en NICHES (rangées × colonnes calculées), filets ;
  podium    · un cylindre (64 côtés) ;
  arche     · un panneau en arche (demi-cercle en haut) et son liseré ;
  table     · un plateau rond sur un pied ;
  sinon     · une boîte, couleur de la première partie.
Les couleurs, la rugosité et le métal viennent des "parties" de la fiche, dans l'ordre. Repère : Y en haut, Z vers
l'avant, origine au centre de la base. Un .glb par meuble, une matière PBR par partie (sans texture : les matières
photographiées se posent ensuite dans la page). ⛔ L'enseigne vient du VRAI logo (consigne E), jamais d'ici.
"""
from __future__ import annotations

import json
import math
import struct
import sys
from pathlib import Path

import numpy as np


# ---------- les formes ----------
def boite(lx, ly, lz, cx=0.0, cy=0.0, cz=0.0):
    x, y, z = lx / 2, ly / 2, lz / 2
    faces = [((1, 0, 0), [(x, -y, z), (x, -y, -z), (x, y, -z), (x, y, z)]), ((-1, 0, 0), [(-x, -y, -z), (-x, -y, z), (-x, y, z), (-x, y, -z)]),
             ((0, 1, 0), [(-x, y, z), (x, y, z), (x, y, -z), (-x, y, -z)]), ((0, -1, 0), [(-x, -y, -z), (x, -y, -z), (x, -y, z), (-x, -y, z)]),
             ((0, 0, 1), [(-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]), ((0, 0, -1), [(x, -y, -z), (-x, -y, -z), (-x, y, -z), (x, y, -z)])]
    P, N, T = [], [], []
    for n, q in faces:
        b = len(P); P += [(a + cx, c + cy, d + cz) for a, c, d in q]; N += [n] * 4; T += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    return np.array(P, np.float32), np.array(N, np.float32), np.array(T, np.uint32)


def cylindre(r, h, cy=0.0, cotes=64):
    P, N, T = [], [], []
    for i in range(cotes + 1):
        a = 2 * math.pi * i / cotes; s, c = math.sin(a), math.cos(a)
        P += [(r * s, cy, r * c), (r * s, cy + h, r * c)]; N += [(s, 0, c)] * 2
    for i in range(cotes):
        k = 2 * i; T += [(k, k + 2, k + 1), (k + 1, k + 2, k + 3)]
    for y, ny in ((cy + h, 1), (cy, -1)):                         # les deux disques
        b = len(P); P.append((0, y, 0)); N.append((0, ny, 0))
        for i in range(cotes + 1):
            a = 2 * math.pi * i / cotes; P.append((r * math.sin(a), y, r * math.cos(a))); N.append((0, ny, 0))
        for i in range(cotes):
            T.append((b, b + 1 + i, b + 2 + i) if ny > 0 else (b, b + 2 + i, b + 1 + i))
    return np.array(P, np.float32), np.array(N, np.float32), np.array(T, np.uint32)


def arche(l, h, e, cz=0.0, segments=48):
    """Panneau plein : rectangle surmonté d'un demi-cercle (rayon l/2), épaisseur e, face avant +Z."""
    r = l / 2; hr = h - r
    contour = [(-r, 0.0), (r, 0.0), (r, hr)] + [(r * math.cos(t), hr + r * math.sin(t)) for t in np.linspace(0, math.pi, segments)[1:-1]] + [(-r, hr)]
    P, N, T = [], [], []
    n = len(contour)
    for z, nz in ((cz + e / 2, 1), (cz - e / 2, -1)):              # faces avant et arrière : un éventail depuis le centre
        b = len(P); P.append((0, hr * 0.6, z)); N.append((0, 0, nz))
        for x, y in contour: P.append((x, y, z)); N.append((0, 0, nz))
        for i in range(n):
            j = (i + 1) % n; T.append((b, b + 1 + i, b + 1 + j) if nz > 0 else (b, b + 1 + j, b + 1 + i))
    for i in range(n):                                             # le chant
        (x1, y1), (x2, y2) = contour[i], contour[(i + 1) % n]
        nx, ny = y2 - y1, -(x2 - x1); d = math.hypot(nx, ny) or 1; nx, ny = nx / d, ny / d
        b = len(P); P += [(x1, y1, cz + e / 2), (x2, y2, cz + e / 2), (x2, y2, cz - e / 2), (x1, y1, cz - e / 2)]; N += [(nx, ny, 0)] * 4
        T += [(b, b + 3, b + 2), (b, b + 2, b + 1)]
    return np.array(P, np.float32), np.array(N, np.float32), np.array(T, np.uint32)


def joindre(*morceaux):
    P, N, T, b = [], [], [], 0
    for p, n, t in morceaux:
        P.append(p); N.append(n); T.append(t + b); b += len(p)
    return np.concatenate(P), np.concatenate(N), np.concatenate(T)


# ---------- les gabarits ----------
def gabarit(o):
    d = o["dimensions_m"]; L, H, Pp = d["largeur"], d["hauteur"], d["profondeur"]; i = o["id"]
    if "comptoir" in i:
        plateau = 0.03
        return [("corps", boite(L - 0.06, H - plateau - 0.08, Pp - 0.06, cy=0.08 + (H - plateau - 0.08) / 2)),
                ("plateau", boite(L, plateau, Pp, cy=H - plateau / 2)),
                ("socle", boite(L - 0.16, 0.08, Pp - 0.16, cy=0.04))], ["façade", "plateau", "socle"]
    if o.get("emplacements_produits", 0) >= 4 and ("mur" in i or o["categorie"] == "presentoir"):
        n = o["emplacements_produits"]; rang = max(1, round(math.sqrt(n * H / L))); col = math.ceil(n / rang)
        e = 0.025; fond = boite(L, H, 0.015, cy=H / 2, cz=-Pp / 2 + 0.0075)
        planches = [boite(L, e, Pp, cy=e / 2 + k * (H - e) / rang) for k in range(rang + 1)]
        montants = [boite(e, H, Pp, cx=-L / 2 + e / 2 + k * (L - e) / col, cy=H / 2) for k in range(col + 1)]
        filets = [boite(L, 0.006, 0.006, cy=e + k * (H - e) / rang, cz=Pp / 2 - 0.003) for k in range(rang)]
        return [("caisson", joindre(fond, *planches, *montants)), ("filets", joindre(*filets))], ["caisson", "filets"]
    if "podium" in i:
        return [("corps", cylindre(min(L, Pp) / 2, H))], ["corps"]
    if "arche" in i:
        # le liseré doré dépasse de 2,5 cm tout autour du panneau, derrière lui : l'ensemble garde les mesures de la fiche
        return [("arche", arche(L - 0.05, H - 0.025, Pp - 0.01, cz=0.005)), ("liseré", arche(L, H, 0.01, cz=-Pp / 2 + 0.005))], ["arche", "liseré"]
    if "table" in i:
        return [("plateau", cylindre(L / 2, 0.03, cy=H - 0.03)), ("pied", cylindre(0.06, H - 0.03)), ("base", cylindre(0.22, 0.015))], ["plateau", "pied", "base"]
    return [("corps", boite(L, H, Pp, cy=H / 2))], ["corps"]


def couleur(hexa):
    h = hexa.lstrip("#"); c = [int(h[k:k + 2], 16) / 255 for k in (0, 2, 4)]
    return [(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c] + [1.0]   # sRGB → linéaire (glTF)


def ecrire(chemin: Path, morceaux, parties):
    mats, meshes, nodes, acc, vues, bn = [], [], [], [], [], bytearray()

    def vue(o, cible):
        while len(bn) % 4: bn.append(0)
        vues.append({"buffer": 0, "byteOffset": len(bn), "byteLength": len(o), "target": cible}); bn.extend(o); return len(vues) - 1
    for k, (nom, (P, N, T)) in enumerate(morceaux):
        pt = parties[min(k, len(parties) - 1)] if parties else {"couleur": "#cccccc"}
        mats.append({"name": nom, "pbrMetallicRoughness": {"baseColorFactor": couleur(pt.get("couleur", "#cccccc")),
                     "metallicFactor": float(pt.get("metal", 0)), "roughnessFactor": float(pt.get("rugosite", 0.6))}})
        a0 = len(acc)
        acc += [{"bufferView": vue(P.tobytes(), 34962), "componentType": 5126, "count": len(P), "type": "VEC3", "min": P.min(0).tolist(), "max": P.max(0).tolist()},
                {"bufferView": vue(N.tobytes(), 34962), "componentType": 5126, "count": len(N), "type": "VEC3"},
                {"bufferView": vue(T.reshape(-1).tobytes(), 34963), "componentType": 5125, "count": T.size, "type": "SCALAR"}]
        meshes.append({"name": nom, "primitives": [{"attributes": {"POSITION": a0, "NORMAL": a0 + 1}, "indices": a0 + 2, "material": k}]})
        nodes.append({"name": nom, "mesh": k})
    while len(bn) % 4: bn.append(0)
    j = {"asset": {"version": "2.0", "generator": "NEBULA meubles.py"}, "scene": 0, "scenes": [{"nodes": list(range(len(nodes)))}],
         "nodes": nodes, "meshes": meshes, "materials": mats, "accessors": acc, "bufferViews": vues, "buffers": [{"byteLength": len(bn)}]}
    js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    chemin.write_bytes(struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(bn)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(bn), 0x004E4942) + bytes(bn))


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    fiche = Path(sys.argv[1]); F = json.loads(fiche.read_text(encoding="utf-8"))
    sortie = fiche.parent / "modeles"; sortie.mkdir(exist_ok=True)
    for o in F["objets"]:
        if o.get("fabrication") != "script" or o["categorie"] == "enseigne":
            continue
        morceaux, _ = gabarit(o)
        P = np.concatenate([m[1][0] for m in morceaux]); taille = P.max(0) - P.min(0); tri = sum(len(m[1][2]) for m in morceaux)
        d = o["dimensions_m"]; ecart = max(abs(taille[0] - d["largeur"]), abs(taille[1] - d["hauteur"]), abs(taille[2] - d["profondeur"]))
        ecrire(sortie / f"{o['id']}.glb", morceaux, o.get("parties", []))
        print(f"{'✅' if ecart <= 0.03 else '⚠️ '} {o['id']:18} {taille[0]:.2f} × {taille[1]:.2f} × {taille[2]:.2f} m (fiche "
              f"{d['largeur']} × {d['hauteur']} × {d['profondeur']}) · {tri} triangles · {len(morceaux)} partie(s)")


if __name__ == "__main__":
    main()
