# -*- coding: utf-8 -*-
"""Les VRAIS produits de MARYSE : de ses photos (hors git, _sources/) aux fichiers du site.

    python _outils/produits.py            # tout refaire
    python _outils/produits.py --planche  # + une planche de contrôle des déroulés (dans _sources/_travail/)

Ce qu'il fabrique :
1. LA GALERIE de chaque produit : chaque photo détourée par son masque BiRefNet (_sources/_travail/masques/,
   fait par ../12-careasy-229/_outils/birefnet_hf.py), recadrée, en WebP. Le coffret garde ses photos entières.
2. LA CIRE de chaque bougie : sur la photo de face, la bande qui va de la ligne de cire au fond, DÉROULÉE autour du
   pot (le principe du tour : un point d'angle θ sur le cercle de la ligne y est à x = c + r·sin θ, et plus haut que
   le devant de b·(1 − cos θ), b étant la demi-hauteur de l'ellipse). L'étiquette est un film TRANSPARENT imprimé :
   sous la ligne de cire on voit la cire derrière l'impression, c'est donc la photo elle-même qui habille le pot.
3. L'EN-TÊTE de l'étiquette (la flamme et « Maryse »), au-dessus de la cire, découpé dans SON logo : au-dessus de la
   cire, la photo montre la rose et le fond à travers le film, on ne peut pas l'y prendre.
4. assets/js/medias.js, que le catalogue lit.

Mesures lues sur les photos le 12/12/2026 (lignes de la photo d'origine, 810 × 1080) : sur les trois, la ligne de
cire passe à hauteur de « LES DOUCEURS D'INTÉRIEUR » et le logo imprimé fait 0,30 de la hauteur du pot, donc les
trois pots ont la même hauteur et une même mise en page sert aux trois (MISE)."""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, median_filter, binary_erosion, binary_opening, gaussian_filter, label

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
PHOTOS = ICI / "_sources" / "photos"
MASQUES = ICI / "_sources" / "_travail" / "masques"
SITE = ICI / "site"
SORTIE = SITE / "assets" / "images" / "produits"

# La mise en page commune du pot (hauteur 1) : la bande de la photo monte jusque sous « LES DOUCEURS D'INTÉRIEUR »
# (0,625) ; au-dessus, la flamme, « Maryse » et cette ligne viennent du logo, larges de 0,48 (mesuré : 0,455 à 0,463 de
# la hauteur du pot sur les trois photos, + 5 % parce qu'une photo de face écrase un arc) ; la cire monte à 0,655.
MISE = {"haut": 0.625, "cire": 0.655, "logo_l": 0.48}

# Par bougie : la photo de face, et sur elle (lignes du DEVANT du pot) : le haut de la bande (juste sous « LES DOUCEURS
# D'INTÉRIEUR », au-dessus du cœur), la dernière ligne gardée, le fond ; b = demi-hauteur de l'ellipse en haut et en
# bas de la bande ; givre = verre givré (ses flancs sont plus blancs que la fenêtre claire de l'étiquette).
# ⛔ nuit-divine-01 n'est pas dans la galerie : son masque emporte le livre posé derrière.
BOUGIES = {
    "douce-vanille": dict(face="douce-vanille-07", haut=446, bas=728, fond=752, b=(27, 30), givre=True,
                          galerie=["03", "07", "01", "05", "06"]),
    "evasion-passion": dict(face="evasion-passion-01", haut=752, bas=1000, fond=1031, b=(44, 46), givre=True,
                            galerie=["01", "03", "04", "05", "06"]),
    "nuit-divine": dict(face="nuit-divine-03", haut=441, bas=668, fond=724, b=(24, 27), givre=False,
                        galerie=["03", "02", "04"]),
}
# le coffret : ses photos entières, recadrées sur la boîte (la main qui la tient, le sol), en fractions de l'image
COFFRET = {"coffret-trois-bougies": dict(dossier="coffret-trois", galerie={"02": (0.08, 0.03, 1.0, 0.88),
                                                                         "01": (0.10, 0.0, 1.0, 0.86),
                                                                         "03": (0.10, 0.0, 1.0, 0.90)})}


def source(stem):
    g = sorted(PHOTOS.glob(f"*/{stem}-*.jpg"))
    if not g:
        sys.exit(f"⛔ photo introuvable : {stem}")
    return g[0]


def masque(photo):
    m = MASQUES / (photo.stem + ".png")
    return m if m.exists() else None


def ecrire_webp(im, chemin, qualite=88):
    chemin.parent.mkdir(parents=True, exist_ok=True)
    if im.mode == "RGBA":
        im.save(chemin, "WEBP", quality=qualite, alpha_quality=95, method=6)
    else:
        im.save(chemin, "WEBP", quality=qualite, method=6)
    return chemin


# ── 1. la galerie ──────────────────────────────────────────────────────────────────────────────────────────────────
def detourer(photo, mq, cote=1000):
    rgb = Image.open(photo).convert("RGB")
    a = Image.open(mq).convert("L").resize(rgb.size, Image.LANCZOS)
    al = np.asarray(a).astype(np.float32) / 255
    al = np.where(al < 0.12, 0, al)                           # débris de fond
    lab, n = label(al > 0.5)                                  # le produit seul : un couvercle posé à côté s'en va
    if n > 1:
        tailles = np.bincount(lab.ravel())[1:]
        garde = np.isin(lab, 1 + np.flatnonzero(tailles >= 0.25 * tailles.max()))
        loin = ~binary_erosion(~garde, iterations=6)          # la lisière douce autour de ce qu'on garde
        al = np.where(loin, al, 0)
    dur = binary_erosion(al > 0.5, iterations=1)             # une lisière d'un pixel en moins : pas de liseré du fond
    al = np.where(dur, al, al * 0.6)
    ys, xs = np.nonzero(al > 0.05)
    m = int(0.04 * max(np.ptp(xs), np.ptp(ys)))
    x0, x1 = max(0, xs.min() - m), min(rgb.width, xs.max() + m)
    y0, y1 = max(0, ys.min() - m), min(rgb.height, ys.max() + m)
    rgba = np.dstack([np.asarray(rgb), (al * 255 + 0.5).astype(np.uint8)])
    im = Image.fromarray(rgba, "RGBA").crop((x0, y0, x1, y1))
    im.thumbnail((cote, cote), Image.LANCZOS)
    return im


def entiere(photo, cote=1000, cadre=None):
    im = Image.open(photo).convert("RGB")
    if cadre:
        im = im.crop(tuple(int(round(f * (im.width if i % 2 == 0 else im.height))) for i, f in enumerate(cadre)))
    im.thumbnail((cote, cote), Image.LANCZOS)
    return im


# ── 2. la cire déroulée ────────────────────────────────────────────────────────────────────────────────────────────
def silhouette(mq, taille):
    a = np.asarray(Image.open(mq).convert("L").resize(taille, Image.LANCZOS)).astype(np.float32) / 255
    H = a.shape[0]
    g = np.full(H, np.nan); d = np.full(H, np.nan)
    for y in range(H):
        xs = np.nonzero(a[y] > 0.5)[0]
        if len(xs) > 20:
            g[y], d[y] = xs[0], xs[-1] + 1
    return g, d


def derouler(nom, q):
    photo = source(q["face"]); mq = masque(photo)
    if not mq:
        sys.exit(f"⛔ pas de masque pour {photo.name} : lancer birefnet_hf.py")
    rgb = np.asarray(Image.open(photo).convert("RGB")).astype(np.float32) / 255
    H, W, _ = rgb.shape
    g, d = silhouette(mq, (W, H))
    b0, b1 = q["b"]
    # les lignes du DEVANT, de la ligne de cire à la dernière gardée ; le centre de chaque cercle est b plus haut
    V = 384; U = 1536
    yf = np.linspace(q["haut"], q["bas"], V)
    bb = np.interp(yf, [q["haut"], q["bas"]], [b0, b1])
    yc = yf - bb
    # l'axe et le rayon : une droite ajustée sur la silhouette de la bande (un pli du masque ne fait pas onduler le pot)
    lignes = np.arange(int(yc.min()), int(yc.max()) + 1)
    ok = ~np.isnan(g[lignes]) & ~np.isnan(d[lignes])
    pg = np.polyfit(lignes[ok], g[lignes][ok], 1); pd = np.polyfit(lignes[ok], d[lignes][ok], 1)
    gg = np.polyval(pg, yc); dd = np.polyval(pd, yc)
    c = (gg + dd) / 2; r = (dd - gg) / 2 * 0.985              # un rien en dedans : la lisière du verre est sombre
    th = (np.arange(U) + 0.5) / U * 2 * np.pi - np.pi          # θ = 0 au milieu de l'image = le devant
    ouv = np.radians(74)
    T, _ = np.meshgrid(th, yf)
    tc = np.clip(T, -ouv, ouv)
    X = c[:, None] + r[:, None] * np.sin(tc)
    Y = yc[:, None] + bb[:, None] * np.cos(tc)
    face = np.stack([map_coordinates(rgb[..., k], [Y, X], order=1, mode="nearest") for k in range(3)], -1)
    # les flancs et le dos : PAS la couleur du bord de la photo (le verre y est assombri par l'angle, et teinté par la
    # table vue au travers) mais le fond de la fenêtre de l'étiquette, ligne par ligne (la cire derrière le film clair),
    # blanchi pour un verre givré ; on y passe en douceur après le bord du film (±56°)
    centre = np.abs(th) <= np.radians(35)
    zone = face[:, centre, :]; lum = zone.mean(-1)
    seuil = np.percentile(lum, 70, axis=1)
    fond = np.array([np.median(zone[v][lum[v] >= seuil[v]], axis=0) for v in range(V)])
    fond = median_filter(fond, size=(31, 1))
    cote = 0.55 * fond + 0.45 * np.array([0.93, 0.925, 0.91]) if q["givre"] else fond
    m = np.clip((np.abs(T) - np.radians(56)) / np.radians(10), 0, 1)[..., None]
    tex = face * (1 - m) + cote[:, None, :] * m
    im = Image.fromarray(np.clip(tex * 255 + 0.5, 0, 255).astype(np.uint8))
    dossier = SORTIE / nom
    ecrire_webp(im, dossier / "cire.webp", 90)
    # la hauteur du bas de la bande sur le pot (le fond de la photo = 0, le haut de la bande = MISE["haut"])
    bas = MISE["haut"] * (q["fond"] - q["bas"]) / (q["fond"] - q["haut"])
    # la couleur de la cire (haut de la bande, derrière le film) : celle du cylindre de cire au-dessus de la bande
    teinte = "#%02x%02x%02x" % tuple(int(v * 255 + 0.5) for v in np.median(fond[:20], axis=0))
    return im, round(float(bas), 4), teinte


def entete():
    """La flamme, « Maryse » et « LES DOUCEURS D'INTÉRIEUR » : le haut de son logo complet, recadré sur l'encre, coupé
    dans le blanc qui sépare cette ligne du filet au cœur (la photo prend le relais juste là). Rend son rapport h/l."""
    logo = Image.open(SITE / "assets" / "images" / "logo-complet.webp").convert("RGBA")
    a = np.asarray(logo)[..., 3] > 40
    lignes = a.any(1); ys = np.flatnonzero(lignes)
    H = logo.height
    # le plus grand blanc entre 62 % et 90 % de la hauteur : entre la ligne et le filet
    vides = [y for y in range(int(0.62 * H), int(0.90 * H)) if not lignes[y]]
    blocs, deb = [], None
    for y in vides + [None]:
        if deb is None: deb = prec = y; continue
        if y is not None and y == prec + 1: prec = y; continue
        blocs.append((deb, prec)); deb = prec = y
    y0, y1 = max(blocs, key=lambda b: b[1] - b[0])
    coupe = (y0 + y1) // 2
    xs = np.flatnonzero(a[ys[0]:coupe].any(0))
    haut = logo.crop((int(xs[0]), int(ys[0]), int(xs[-1]) + 1, coupe))
    ecrire_webp(haut, SITE / "assets" / "images" / "entete-etiquette.webp", 92)
    return haut.height / haut.width


def bambou():
    """Le couvercle de bambou : le grain et le cercle pris sur la vue du DESSUS (douce-vanille-04), la couleur sur la
    vue de trois quarts (douce-vanille-01) : la première a une lumière froide qui rend le bambou gris (mesuré le 12/12 :
    183, 173, 175), la seconde montre son vrai blond. Transfert de couleur canal par canal (moyenne, écart-type)."""
    im = Image.open(source("douce-vanille-04")).convert("RGB")
    hsv = np.asarray(im.convert("HSV")).astype(np.float32)
    m = binary_opening((hsv[..., 1] < 0.30 * 255) & (hsv[..., 2] > 0.62 * 255), iterations=3)
    lab, n = label(m); k = 1 + int(np.argmax(np.bincount(lab.ravel())[1:]))
    ys, xs = np.nonzero(lab == k); cx, cy = xs.mean(), ys.mean(); R = int(np.sqrt((lab == k).sum() / np.pi) * 0.97)
    c = np.asarray(im.crop((int(cx - R), int(cy - R), int(cx + R), int(cy + R))).resize((512, 512), Image.LANCZOS)).astype(np.float32)
    lum = c.mean(2); basse = gaussian_filter(lum, 60); c = c * (basse.mean() / np.maximum(basse, 1))[..., None]   # la lumière : égalisée
    ref = np.asarray(Image.open(source("douce-vanille-01")).convert("RGB").crop((300, 395, 510, 445))).astype(np.float32).reshape(-1, 3)
    yy, xx = np.mgrid[:512, :512]; d = np.hypot(xx - 255.5, yy - 255.5); dedans = d < 240
    mu, sd = c[dedans].mean(0), c[dedans].std(0) + 1e-3
    c = (c - mu) / sd * ref.std(0) + ref.mean(0)
    c = np.clip(c, 0, 255).astype(np.uint8)
    alpha = np.clip((255.5 - d) * 2, 0, 255).astype(np.uint8)
    img = SITE / "assets" / "images"
    ecrire_webp(Image.fromarray(np.dstack([c, alpha]), "RGBA"), img / "bambou-dessus.webp", 86)
    ecrire_webp(Image.fromarray(c[200:312]).resize((1024, 64), Image.LANCZOS), img / "bambou-cote.webp", 84)
    return tuple(int(v) for v in ref.mean(0))


def main():
    planche = "--planche" in sys.argv
    medias = {}
    deroules = []
    teinte = bambou()
    print(f"✅ bambou du couvercle : grain de la vue du dessus, couleur de la vue de trois quarts {teinte}")
    rapport = entete()
    print(f"✅ en-tête d'étiquette : l'encre du logo jusque sous « LES DOUCEURS D'INTÉRIEUR » · haut du logo à "
          f"{MISE['haut'] + MISE['logo_l'] * rapport:.3f} (mesuré sur les photos : 0,86 à 0,87)")
    for nom, q in BOUGIES.items():
        photos = []
        for i in q["galerie"]:
            ph = source(f"{nom}-{i}"); mq = masque(ph)
            im = detourer(ph, mq) if mq else entiere(ph)
            chemin = ecrire_webp(im, SORTIE / nom / f"{nom}-{i}.webp")
            photos.append(chemin.relative_to(SITE).as_posix())
            print(f"  {chemin.relative_to(ICI).as_posix()}  {im.size[0]}×{im.size[1]}  {'détourée' if mq else 'entière'}"
                  f"  {chemin.stat().st_size // 1024} Ko")
        im, bas, teinte = derouler(nom, q)
        deroules.append((nom, im))
        medias[nom] = {"photos": photos, "detourees": True,
                       "corps": {"cire": f"assets/images/produits/{nom}/cire.webp", "bas": bas, "haut": MISE["haut"],
                                 "niveau": MISE["cire"], "teinteCire": teinte, "verre": "givre" if q["givre"] else "clair",
                                 "logo": "assets/images/entete-etiquette.webp", "logoL": MISE["logo_l"],
                                 "logoH": round(MISE["logo_l"] * rapport, 4)}}
        print(f"✅ {nom} · cire déroulée {im.size[0]}×{im.size[1]} · bande de {bas} à {MISE['haut']} · cire {teinte}")
    for nom, q in COFFRET.items():
        photos = []
        for i, cadre in q["galerie"].items():
            ph = source(f"{q['dossier']}-{i}")
            chemin = ecrire_webp(entiere(ph, cadre=cadre), SORTIE / nom / f"{nom}-{i}.webp")
            photos.append(chemin.relative_to(SITE).as_posix())
        medias[nom] = {"photos": photos, "detourees": False}
        print(f"✅ {nom} · {len(photos)} photos")
    js = ("// FABRIQUÉ par `python _outils/produits.py` depuis les photos de Maryse : ne pas éditer à la main.\n"
          "export const MEDIAS = " + json.dumps(medias, ensure_ascii=False, indent=2) + ";\n")
    (SITE / "assets" / "js" / "medias.js").write_text(js, encoding="utf-8")
    print("✅ site/assets/js/medias.js")
    if planche:
        Lp = max(i.width for _, i in deroules)
        pl = Image.new("RGB", (Lp, sum(i.height + 8 for _, i in deroules)), "white"); y = 0
        for _, i in deroules:
            pl.paste(i, (0, y)); y += i.height + 8
        p = ICI / "_sources" / "_travail" / "planche-cires.jpg"; pl.save(p, quality=85); print("  planche :", p)


if __name__ == "__main__":
    main()
