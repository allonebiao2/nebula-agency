# -*- coding: utf-8 -*-
"""Construit les données et les images du site CarEasy 229 (ré-exécutable, idempotent).

    python _outils/construire.py

- lit  _donnees/flotte-source.json
- pose les voitures détourées (assets/images/flotte/<voiture>/<vue>.webp) dans site/, en pleine définition et en
  version téléphone (-m, 720 px) ;
- convertit les photos entières (intérieurs, vues de la galerie) en WebP, pleine définition de la source, + -m ;
- détoure le logo (fond clair -> transparent) ;
- écrit site/data/flotte.json, que le site lit (et que l'espace de Kanel remplacera par la base)."""
import json
import os
import sys

sys.stdout.reconfigure(encoding="utf-8")
import numpy as np                                      # noqa: E402
from PIL import Image, ImageOps                         # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(ICI, "site")
# les photos aux plaques floutées (plaques.py, 29/11) : jamais les originaux sur le site
SRC = os.path.join(ICI, "_sources", "flotte-floutee")
if not os.path.isdir(SRC):
    sys.exit("lancer d'abord _outils/plaques.py : le site ne publie que des plaques floutées")
DET = os.path.join(ICI, "assets", "images", "flotte")

# photos entières qu'on ne montre PAS (personne reconnaissable, reflet du photographe, tapis papier, jambe)
ECARTEES = {
    "mercedes-classe-v": {"profil-porte-ouverte", "profil-porte-ouverte-2"},
    "mercedes-classe-c": {"porte-ouverte", "interieur-cote"},
    "toyota-camry": {"avant-34", "arriere-34", "siege"},
    "range-rover-velar": {"poste-conduite", "volant", "avant-34-coupe", "avant-34-coupe-2", "face-2"},
    "bus-45-places": {"toilettes"},
    "bestune-t90": {"avant-34-a"},
    "toyota-corolla-cross": {"interieur"},
}
MOTS_INTERIEUR = ("interieur", "tableau", "volant", "siege", "banquette", "poste", "plafond", "ecran", "toit", "allee",
                  "toilettes", "sieges")


def webp(im, dst, largeur=None, q=88):
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    if largeur and im.width > largeur:
        im = im.resize((largeur, round(im.height * largeur / im.width)), Image.LANCZOS)
    im.save(dst, "WEBP", quality=q, method=6, exact=True)
    return im.size


def logo():
    src = os.path.join(ICI, "_sources", "logo-source.jpg")
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    fond = np.median(np.concatenate([a[:20].reshape(-1, 3), a[-20:].reshape(-1, 3)]), axis=0)
    dist = np.sqrt(((a - fond) ** 2).sum(axis=2))
    alpha = np.clip((dist - 18) / 40, 0, 1)
    ys, xs = np.where(alpha > 0.2)
    m = 12
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(im.width, xs.max() + m), min(im.height, ys.max() + m))
    rgba = np.dstack([a, alpha * 255]).astype(np.uint8)
    out = Image.fromarray(rgba, "RGBA").crop(box)
    os.makedirs(os.path.join(SITE, "assets", "images"), exist_ok=True)
    out.save(os.path.join(SITE, "assets", "images", "logo.png"), optimize=True)
    webp(out, os.path.join(SITE, "assets", "images", "logo.webp"), 900, 92)
    carre = Image.new("RGBA", (max(out.size),) * 2, (0, 0, 0, 0))
    carre.paste(out, ((carre.width - out.width) // 2, (carre.height - out.height) // 2), out)
    carre.resize((180, 180), Image.LANCZOS).save(os.path.join(SITE, "assets", "images", "apple-touch-icon.png"))
    carre.resize((64, 64), Image.LANCZOS).save(os.path.join(SITE, "assets", "images", "favicon.png"))
    return out.size


def tarif(v):
    """Le prix de Kanel. « avec ou sans chauffeur » : le même prix pour les deux formules. « avec chauffeur » : la
    location sans chauffeur n'existe pas pour ce véhicule. Aucun prix n'est jamais inventé : sans prix, null."""
    p, c = v.get("prix_jour"), v.get("chauffeur")
    if c == "avec":
        return {"prix_jour": None, "prix_jour_chauffeur": p, "chauffeur": "obligatoire"}
    return {"prix_jour": p, "prix_jour_chauffeur": p if c == "au-choix" else None, "chauffeur": c}


def main():
    S = json.load(open(os.path.join(ICI, "_donnees", "flotte-source.json"), encoding="utf-8"))
    sortie = {"maison": S["maison"], "categories": S["categories"], "vehicules": []}
    for v in S["vehicules"]:
        if v.get("visible") is False:
            continue
        slug = v["slug"]
        vues = []
        for nom in v["ordre_vues"]:
            f = os.path.join(DET, slug, nom + ".webp")
            if not os.path.exists(f):
                print(f"  ⚠ {slug}/{nom} pas encore détourée")
                continue
            im = Image.open(f)
            w, h = webp(im, os.path.join(SITE, "assets", "images", "flotte", slug, nom + ".webp"), None, 90)
            webp(im, os.path.join(SITE, "assets", "images", "flotte", slug, nom + "-t.webp"), 1200, 88)   # téléphone, 3D
            webp(im, os.path.join(SITE, "assets", "images", "flotte", slug, nom + "-m.webp"), 720, 86)    # vignettes
            vues.append({"nom": nom, "w": w, "h": h})
        photos = []
        dossier = os.path.join(SRC, slug)
        for fichier in sorted(os.listdir(dossier)) if os.path.isdir(dossier) else []:
            nom, ext = os.path.splitext(fichier)
            if ext.lower() != ".jpg" or nom in ECARTEES.get(slug, set()):
                continue
            im = ImageOps.exif_transpose(Image.open(os.path.join(dossier, fichier))).convert("RGB")
            w, h = webp(im, os.path.join(SITE, "assets", "images", "photos", slug, nom + ".webp"), 1600, 86)
            webp(im, os.path.join(SITE, "assets", "images", "photos", slug, nom + "-m.webp"), 720, 82)
            photos.append({"nom": nom, "w": w, "h": h, "interieur": any(m in nom for m in MOTS_INTERIEUR)})
        photos.sort(key=lambda p: (not p["interieur"], p["nom"]))
        if not vues:
            print(f"  ⚠ {slug} : aucune vue détourée, voiture gardée hors du site pour l'instant")
            continue
        hero = v["hero"] if any(x["nom"] == v["hero"] for x in vues) else vues[0]["nom"]
        d = {k: v.get(k) for k in ("slug", "nom", "finition", "cat", "prestige", "places", "boite", "couleur",
                                   "equipements", "description")}
        d.update({"hero": hero, "vues": vues, "photos": photos, "disponible": True, **tarif(v)})
        sortie["vehicules"].append(d)
        print(f"{slug} : {len(vues)} vues, {len(photos)} photos")
    # les véhicules cités par Kanel sans photo d'extérieur : une ligne avec leur prix, jamais de 3D ni d'image inventée
    sortie["autres"] = [{**{k: a.get(k) for k in ("slug", "nom", "places", "boite")}, **tarif(a)} for a in S.get("autres", [])]
    os.makedirs(os.path.join(SITE, "data"), exist_ok=True)
    json.dump(sortie, open(os.path.join(SITE, "data", "flotte.json"), "w", encoding="utf-8"), ensure_ascii=False,
              separators=(",", ":"))
    print("logo", logo())
    print(f"FINI : {len(sortie['vehicules'])} véhicules dans site/data/flotte.json")


if __name__ == "__main__":
    main()
