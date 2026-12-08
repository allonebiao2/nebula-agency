"""LE MONDE · un modèle 3D (.glb ou .gltf + .bin) → un MODULE JavaScript publiable dans une page Artifact.

    python monde/_outils/glb_en_module.py modele.glb sortie.js --prefixe produits/ [--images-dans produits/]

Pourquoi (constaté le 2026-12-08 sur « Le présentoir INA ») : une page Artifact publiée ne sert ni .glb, ni .bin,
ni .hdr, et sa règle de sécurité BLOQUE les téléchargements internes (`fetch`, data URI) : le décor (chargé par
balises d'image) s'affichait, les produits non. Ce qui passe : les modules JavaScript (`import()`) et les images.
Donc :
  - la géométrie part dans un module, en base64, sous forme d'un GLB SANS images (la page le décode et appelle
    `GLTFLoader.parse`, aucun téléchargement) ;
  - les images sont des fichiers .jpg/.webp à côté, que la page pose elle-même par `TextureLoader` (balise d'image) ;
  - le module dit quelle image va où, par matière : { glb, matieres: { nom: { map, mr, normal, ao } } }.
"""
from __future__ import annotations

import argparse
import base64
import json
import struct
import sys
from pathlib import Path


def lire(chemin: Path):
    if chemin.suffix.lower() == ".glb":
        b = chemin.read_bytes()
        n = struct.unpack("<I", b[12:16])[0]
        j = json.loads(b[20:20 + n]); p = 20 + n
        nb = struct.unpack("<I", b[p:p + 4])[0]
        return j, b[p + 8:p + 8 + nb]
    j = json.loads(chemin.read_text(encoding="utf-8"))
    assert len(j["buffers"]) == 1, "un seul tampon attendu"
    return j, (chemin.parent / j["buffers"][0]["uri"]).read_bytes()


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("modele", type=Path); ap.add_argument("sortie", type=Path)
    ap.add_argument("--prefixe", default="", help="chemin des images vu depuis la page (ex. ph/brass_vase_01/)")
    a = ap.parse_args()
    j, binaire = lire(a.modele)

    # 1. les images : celles qui vivent dans le tampon sont écrites à côté de la sortie
    vues_images = set()
    uris = []
    for k, im in enumerate(j.get("images", [])):
        if "uri" in im:
            uris.append(a.prefixe + im["uri"])
        else:
            v = j["bufferViews"][im["bufferView"]]; o = v.get("byteOffset", 0)
            ext = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp"}[im["mimeType"]]
            nom = f"{a.sortie.stem}-{k}{ext}"
            (a.sortie.parent / nom).write_bytes(binaire[o:o + v["byteLength"]])
            vues_images.add(im["bufferView"]); uris.append(a.prefixe + nom)
    src = lambda t: uris[j["textures"][t["index"]]["source"]] if t else None   # noqa: E731

    # 2. ce que chaque matière porte, puis on retire les textures du modèle
    matieres = {}
    for m in j.get("materials", []):
        pbr = m.get("pbrMetallicRoughness", {})
        matieres[m.get("name", "")] = {k: v for k, v in {
            "map": src(pbr.get("baseColorTexture")), "mr": src(pbr.get("metallicRoughnessTexture")),
            "normal": src(m.get("normalTexture")), "ao": src(m.get("occlusionTexture"))}.items() if v}
        pbr.pop("baseColorTexture", None); pbr.pop("metallicRoughnessTexture", None)
        m.pop("normalTexture", None); m.pop("occlusionTexture", None)
    for k in ("images", "textures", "samplers"):
        j.pop(k, None)

    # 3. un tampon neuf, sans les octets des images ; les vues gardent leur numéro (les accesseurs les visent)
    neuf, decal = bytearray(), {}
    for i, v in enumerate(j["bufferViews"]):
        if i in vues_images:
            decal[i] = None; continue
        o = v.get("byteOffset", 0)
        while len(neuf) % 4: neuf.append(0)
        decal[i] = len(neuf); neuf += binaire[o:o + v["byteLength"]]
    for i, v in enumerate(j["bufferViews"]):
        if decal[i] is None:                                   # vue d'image orpheline : vide, inoffensive
            v["byteOffset"], v["byteLength"] = 0, 4
        else:
            v["byteOffset"] = decal[i]
        v["buffer"] = 0
    while len(neuf) % 4: neuf.append(0)
    j["buffers"] = [{"byteLength": len(neuf)}]
    js = json.dumps(j, separators=(",", ":")).encode(); js += b" " * ((-len(js)) % 4)
    glb = struct.pack("<III", 0x46546C67, 2, 28 + len(js) + len(neuf)) + struct.pack("<II", len(js), 0x4E4F534A) + js \
        + struct.pack("<II", len(neuf), 0x004E4942) + bytes(neuf)
    module = "export default " + json.dumps({"glb": base64.b64encode(glb).decode(), "matieres": matieres}, ensure_ascii=False) + ";\n"
    a.sortie.write_text(module, encoding="utf-8")
    print(f"✅ {a.sortie.name} · {len(module) / 1e6:.2f} Mo · matières {json.dumps(matieres, ensure_ascii=False)[:160]}")


if __name__ == "__main__":
    main()
