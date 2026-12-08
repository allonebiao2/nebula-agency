"""Vérifie un meuble .glb venu de ChatGPT (ou d'ailleurs) AVANT de le poser dans une boutique.

    python monde/_outils/verifier_glb.py meuble.glb [--largeur 2.06 --hauteur 1.05 --profondeur 0.81]

Né le 2026-12-08 du premier comptoir livré par ChatGPT : propre en apparence, il cachait deux défauts.
  1. Son filet de laiton (1,88 m) était ENTIÈREMENT DANS le corps (1,96 m) : invisible, alors que le script le
     décrivait. Un décor doit dépasser de la surface qui le porte.
  2. Le fichier n'avait AUCUNE normale : le navigateur ombre alors chaque facette à plat, les arrondis sortent
     en escalier.
Lecture pure (json + struct) : aucune bibliothèque lourde, ça tourne même quand le PC manque de mémoire.
"""
import json
import struct
import sys
from pathlib import Path


def lire(chemin):
    b = Path(chemin).read_bytes()
    if b[:4] != b"glTF":
        raise SystemExit("ce n'est pas un .glb")
    n = struct.unpack("<I", b[12:16])[0]
    return json.loads(b[20:20 + n])


def boites(j):
    """Boîte englobante de chaque nœud maillé (positions min/max des accesseurs, translation du nœud comprise)."""
    out = []
    for nd in j.get("nodes", []):
        if "mesh" not in nd:
            continue
        t = nd.get("translation", [0, 0, 0])
        if "rotation" in nd or "scale" in nd or "matrix" in nd:
            print(f"ℹ️  {nd.get('name')} : rotation ou échelle sur le nœud, boîte approximative")
        mi, ma, normales, tri = [9e9] * 3, [-9e9] * 3, True, 0
        for p in j["meshes"][nd["mesh"]]["primitives"]:
            a = j["accessors"][p["attributes"]["POSITION"]]
            mi = [min(x, y + o) for x, y, o in zip(mi, a["min"], t)]
            ma = [max(x, y + o) for x, y, o in zip(ma, a["max"], t)]
            normales &= "NORMAL" in p["attributes"]
            tri += (j["accessors"][p["indices"]]["count"] if "indices" in p else a["count"]) // 3
        out.append({"nom": nd.get("name", "?"), "min": mi, "max": ma, "normales": normales, "tri": tri})
    return out


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    args = sys.argv[1:]
    j = lire(args[0])
    B = boites(j)
    defauts = 0
    for b in B:
        d = [round(b["max"][k] - b["min"][k], 3) for k in range(3)]
        print(f"• {b['nom']:<18} {d[0]:.3f} × {d[1]:.3f} × {d[2]:.3f} m · {b['tri']} triangles"
              + ("" if b["normales"] else " · ⚠️ SANS normales"))
    if any(not b["normales"] for b in B):
        defauts += 1
        print("❌ normales absentes : arrondis en facettes. Les recalculer (sommets séparés entre dessus et côtés).")
    for a in B:                                                       # une partie entièrement cachée dans une autre
        for b in B:
            if a is b:
                continue
            dedans = all(b["min"][k] + 1e-4 < a["min"][k] and a["max"][k] < b["max"][k] - 1e-4 for k in (0, 2)) \
                and b["min"][1] - 1e-4 <= a["min"][1] and a["max"][1] <= b["max"][1] + 1e-4
            if dedans:
                defauts += 1
                print(f"❌ « {a['nom']} » est entièrement DANS « {b['nom']} » : invisible. "
                      f"La faire dépasser d'au moins 5 mm.")
    tout_min = [min(b["min"][k] for b in B) for k in range(3)]
    tout_max = [max(b["max"][k] for b in B) for k in range(3)]
    hors = [round(tout_max[k] - tout_min[k], 3) for k in range(3)]
    print(f"Hors tout : {hors[0]} × {hors[1]} × {hors[2]} m · bas à y = {round(tout_min[1], 3)}")
    if abs(tout_min[1]) > .002:
        defauts += 1
        print("❌ le meuble ne repose pas sur le sol (y = 0)")
    for k, cle in enumerate(("--largeur", "--hauteur", "--profondeur")):
        if cle in args:
            v = float(args[args.index(cle) + 1])
            if abs(hors[k] - v) > .002:
                defauts += 1
                print(f"❌ {cle[2:]} : {hors[k]} m mesurés pour {v} m demandés")
    print("✅ meuble bon" if not defauts else f"→ {defauts} défaut(s) : corriger avant de le poser")
    sys.exit(1 if defauts else 0)


if __name__ == "__main__":
    main()
