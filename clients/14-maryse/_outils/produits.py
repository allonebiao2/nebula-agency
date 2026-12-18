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
import cv2
from scipy.ndimage import (distance_transform_edt, map_coordinates, median_filter, binary_erosion, binary_dilation, binary_opening, binary_closing,
                           binary_fill_holes, gaussian_filter, label)

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
PHOTOS = ICI / "_sources" / "photos"
MASQUES = ICI / "_sources" / "_travail" / "masques"
MASQUES_HR = ICI / "_sources" / "_travail" / "masques-hr"      # refaits le 13/12 (coffret, nuit-divine-01)
SITE = ICI / "site"
SORTIE = SITE / "assets" / "images" / "produits"

# La mise en page commune du pot (hauteur 1) : la bande de la photo monte jusque sous « LES DOUCEURS D'INTÉRIEUR »
# (0,625) ; au-dessus, la flamme, « Maryse » et cette ligne viennent du logo, larges de 0,48 (mesuré : 0,455 à 0,463 de
# la hauteur du pot sur les trois photos, + 5 % parce qu'une photo de face écrase un arc) ; la cire monte à 0,655.
MISE = {"haut": 0.625, "cire": 0.655, "logo_l": 0.48}

# Par bougie : la photo de face, et sur elle (lignes du DEVANT du pot) : le haut de la bande (juste sous « LES DOUCEURS
# D'INTÉRIEUR », au-dessus du cœur), la dernière ligne gardée, le fond ; b = demi-hauteur de l'ellipse en haut et en
# bas de la bande ; givre = verre givré (ses flancs sont plus blancs que la fenêtre claire de l'étiquette).
# 18/12 : la bande vient de ses photos de STUDIO (1 728 × 2 160, nettes). `bas` garde la hauteur que la 3D avait (le
# rapport (fond − bas) / (fond − haut) des anciennes photos) ; `b` mesuré sur des cercles VRAIS du pot (le bord bas de
# l'étiquette, son bord haut), ajusté sur une ellipse (écart < 1,5 px), puis interpolé : la perspective grandit vers le bas.
# LA GALERIE (18/12, ses photos de STUDIO sur fond noir, envoyées par Mongazi : « des photos de meilleure qualité ») :
# elles remplacent ses photos de téléphone. Restent deux vues de dessus du verre givré, nettes, que le studio n'a pas
# refaites (Douce Vanille 05, Évasion Passion 04). Partent : Douce Vanille 01 (étiquette cachée), 03, 06 (floue), 07 ;
# Évasion Passion 01, 03, 05 et 06 (mal coupées) ; Nuit Divine 02, 03, 04. `verres` = le verre que montre chaque photo
# quand ce n'est pas celui du produit (Douce Vanille existe en photo dans les DEUX verres : givré, rose rose ; transparent,
# rose violette) : la fiche montre la photo du verre coché.
# ⛔ nuit-divine-01 n'est pas dans la galerie : le livre posé derrière se voit AU TRAVERS du verre clair (vérifié le
# 13/12 avec le masque haute définition : aucun masque ne l'enlève). Coffret : seule la 02 ; la 01 et la 03 sont tenues
# à la main sur fond blanc, le masque est flou et la main reste collée à la boîte (photos posées à lui demander).
BOUGIES = {
    "douce-vanille": dict(face="douce-vanille-08", haut=938, bas=1750, fond=1819, b=(54, 113), givre=True,
                          galerie=["08", "05", "09", "10"], verres={"09": "clair", "10": "clair"}, dessus="05", rose="rose", rose_vers=(-0.05, -0.42),
                          mesures=dict(rose=(364, 526, 105), meches=[(283, 602), (464, 589)])),
    "evasion-passion": dict(face="evasion-passion-08", haut=955, bas=1612, fond=1694, b=(25, 94), givre=True,
                            galerie=["08", "09", "04"], dessus="04", rose="rose", rose_vers=(0.26, -0.36), onde=0.32,
                            mesures=dict(rose=(379, 600, 86), meches=[(333, 676)])),
    "nuit-divine": dict(face="nuit-divine-05", haut=846, bas=1518, fond=1723, b=(24, 85), givre=False,
                        galerie=["05", "06"], dessus="04", rose="creme", rose_vers=(0.28, -0.36), onde=0.12,
                        mesures=dict(rose=(498, 507, 104), meches=[(450, 350), (552, 387)])),
}
# le coffret : détouré du 13/12 au 18/12 (masques BiRefNet de masques-hr/), mais le masque ne gardait que les pots et le
# papier rouge, sans la boîte : Mongazi, 18/12, « c'est mal coupé, c'est vilain, mets autre chose de propre ». La boîte
# touche les bords de la photo 02 et une main la tient sur les 01 et 03 : aucun détourage propre n'est possible. Sa VRAIE
# photo est donc RECADRÉE en 4:5 (`cadre` = gauche, haut, droite, bas, en pixels de la source), sans main, et montrée
# entière (coins arrondis) dans la fiche, la conseillère et le panier. La vitrine, elle, montre le coffret en 3D.
COFFRET = {"coffret-trois-bougies": dict(dossier="coffret-trois", galerie=["02"], cadre=(40, 80, 810, 1042))}


# « BLANC CRÈME », écrit sur ses trois étiquettes : la couleur vers laquelle on ramène la cire. Ses photos sont prises
# sous une lumière froide (cire mesurée #e9edf0, bleutée) ; on corrige la TEINTE seulement, jamais la luminosité.
CREME = np.array([0.968, 0.949, 0.906])


def vers_creme(ref):
    """Les gains par canal qui donnent à la couleur `ref` la teinte du blanc crème, à luminosité égale."""
    ref = np.asarray(ref, dtype=np.float64)
    return (CREME / CREME.mean()) / (ref / ref.mean())


def source(stem):
    g = sorted(PHOTOS.glob(f"*/{stem}-*.jpg"))
    if not g:
        sys.exit(f"⛔ photo introuvable : {stem}")
    return g[0]


def masque(photo):
    for d in (MASQUES_HR, MASQUES):
        m = d / (photo.stem + ".png")
        if m.exists():
            return m
    return None


def ecrire_webp(im, chemin, qualite=88):
    chemin.parent.mkdir(parents=True, exist_ok=True)
    if im.mode == "RGBA":
        im.save(chemin, "WEBP", quality=qualite, alpha_quality=95, method=6)
    else:
        im.save(chemin, "WEBP", quality=qualite, method=6)
    return chemin


# ── 1. la galerie ──────────────────────────────────────────────────────────────────────────────────────────────────
def decontaminer(I, al):
    """Retire la couleur du fond qui transparaît dans les pixels du bord (le vert de la table, le beige du set) :
    I = α·F + (1 − α)·B, donc F = (I − (1 − α)·B) / α, B étant le fond voisin (convolution normalisée par 1 − α)."""
    w = (1 - al) ** 2
    num = np.dstack([gaussian_filter(I[..., k] * w, 9) for k in range(3)])
    B = num / np.maximum(gaussian_filter(w, 9), 1e-4)[..., None]
    F = (I - (1 - al[..., None]) * B) / np.maximum(al, 1e-3)[..., None]
    bord = ((al > 0.02) & (al < 0.97))[..., None]
    return np.where(bord, np.clip(F, 0, 1), I)


def alpha_net(al, garder="grand"):
    """L'alpha du modèle, rendu net : les voiles faibles partent, les trous intérieurs se bouchent (un produit n'a pas
    de trou : le fond vu à travers un verre clair fait partie de sa photo), et seuls les grands morceaux restent."""
    al = np.clip((al - 0.1) / 0.8, 0, 1)
    lab, n = label(al > 0.5)
    if n > 1:
        tailles = np.bincount(lab.ravel())[1:]
        garde = np.isin(lab, 1 + np.flatnonzero(tailles >= 0.25 * tailles.max()))
        al = np.where(~binary_erosion(~garde, iterations=5), al, 0)
    plein = binary_fill_holes(al > 0.5)
    return np.where(plein & (al < 0.5), 1.0, al)


def cercle_ransac(pts, essais=2500, tol=2.5, graine=7):
    """Le cercle qui passe par le plus de points du contour (le bord du pot), même quand un autre objet le touche."""
    r = np.random.default_rng(graine); meilleur = (0, None)
    for _ in range(essais):
        a, b, c = pts[r.choice(len(pts), 3, replace=False)].astype(np.float64)
        d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]))
        if abs(d) < 1e-6:
            continue
        ux = ((a @ a) * (b[1] - c[1]) + (b @ b) * (c[1] - a[1]) + (c @ c) * (a[1] - b[1])) / d
        uy = ((a @ a) * (c[0] - b[0]) + (b @ b) * (a[0] - c[0]) + (c @ c) * (b[0] - a[0])) / d
        rr = np.hypot(a[0] - ux, a[1] - uy)
        n = int((np.abs(np.hypot(pts[:, 0] - ux, pts[:, 1] - uy) - rr) < tol).sum())
        if n > meilleur[0]:
            meilleur = (n, (ux, uy, rr))
    ux, uy, rr = meilleur[1]
    dedans = pts[np.abs(np.hypot(pts[:, 0] - ux, pts[:, 1] - uy) - rr) < tol]
    return cv2.fitEllipse(dedans.astype(np.float32)), dedans      # l'ellipse : la photo n'est jamais tout à fait d'aplomb


def contour(m):
    c, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    return np.vstack([x[:, 0, :] for x in c])


def disque(taille, ell, doux=1.2):
    """L'alpha d'une ellipse pleine, bord anti-crénelé."""
    (cx, cy), (ax, ay), ang = ell
    H, W = taille
    yy, xx = np.mgrid[:H, :W].astype(np.float32)
    t = np.deg2rad(ang); x = (xx - cx) * np.cos(t) + (yy - cy) * np.sin(t); y = -(xx - cx) * np.sin(t) + (yy - cy) * np.cos(t)
    d = np.sqrt((x / (ax / 2)) ** 2 + (y / (ay / 2)) ** 2)
    return np.clip((1 - d) * (min(ax, ay) / 2) / doux + 0.5, 0, 1)


def verre_sur_fond(I, al):
    """18/12 · SES PHOTOS DE STUDIO sont prises sur un fond NOIR : là où le verre est clair (le haut du gobelet, son fond
    épais, le film de l'étiquette au-dessus de la cire), on voit le noir AU TRAVERS, et détouré tel quel le verre
    paraissait fumé sur le crème du site. On remplace le fond VU AU TRAVERS par un fond clair, comme si la photo avait été
    prise devant un mur clair : I' = I + T·(Bclair − B), T = ce que le verre laisse passer (1 là où l'on ne voit que le
    fond, 0 sur un reflet). Le pixel reste OPAQUE (une version transparente laissait des taches rondes, essayée le 18/12).
    Une zone de verre = SOMBRE comme le fond, NEUTRE (la rose violette, saturée, n'en est pas) et ÉTENDUE (une densité
    floue : les lettres de l'étiquette, fines, n'y atteignent pas le seuil et restent telles quelles)."""
    w = (1 - al) ** 2
    B = np.dstack([gaussian_filter(I[..., k] * w, 40) for k in range(3)]) / np.maximum(gaussian_filter(w, 40), 1e-4)[..., None]
    poids = np.array([0.299, 0.587, 0.114], np.float32)
    L = I @ poids; LB = B @ poids
    chroma = I.max(-1) - I.min(-1)
    sombre = ((al > 0.5) & (L < LB + 0.3) & (chroma < 0.2)).astype(np.float32)
    r = max(3, 0.006 * max(I.shape[:2]))
    zone = np.clip((gaussian_filter(sombre, 2 * r) - 0.3) / 0.3, 0, 1) * (al > 0.5)
    zone = gaussian_filter(zone, r * 0.5)
    bas = LB + 0.12
    T = (1 - np.clip((L - bas) / np.maximum(0.72 - bas, 0.05), 0, 1)) * zone
    clair = np.array([0.86, 0.85, 0.83], np.float32)
    return np.clip(I + T[..., None] * (clair[None, None, :] - B), 0, 1)


def detourer(photo, mq, cote=1000, rond=False, clair=False):
    rgb = Image.open(photo).convert("RGB")
    I = np.asarray(rgb).astype(np.float32) / 255
    al = np.asarray(Image.open(mq).convert("L").resize(rgb.size, Image.LANCZOS)).astype(np.float32) / 255
    al = alpha_net(al)
    if rond:      # une vue de dessus : le bord du pot est un cercle, un couvercle posé à côté n'en fait pas partie
        ell, _ = cercle_ransac(contour(al > 0.5))
        al = disque(al.shape, ell)
    I = decontaminer(I, al)
    if clair and de_studio(photo):     # le verre TRANSPARENT seul : le givré ne laisse pas voir le fond (essayé : taches)
        I = verre_sur_fond(I, al)
    ys, xs = np.nonzero(al > 0.05)
    m = int(0.04 * max(np.ptp(xs), np.ptp(ys)))
    x0, x1 = max(0, xs.min() - m), min(rgb.width, xs.max() + m)
    y0, y1 = max(0, ys.min() - m), min(rgb.height, ys.max() + m)
    rgba = np.dstack([(I * 255 + 0.5).astype(np.uint8), (al * 255 + 0.5).astype(np.uint8)])
    im = Image.fromarray(rgba, "RGBA").crop((x0, y0, x1, y1))
    im.thumbnail((cote, cote), Image.LANCZOS)
    return im


# ses photos de studio (18/12) font 1 728 × 2 160 : la version haute définition se taille DANS la photo, sans IA
STUDIO = 1500          # au-delà de ce côté, une photo est « de studio »
COTE_STD, COTE_HD = 820, 1640


def de_studio(photo):
    return max(Image.open(photo).size) >= STUDIO


def hd_medias(photos):
    """Les versions haute définition des photos de fiche, faites par `photos_hd.py` (13/12) : {"hd": [{src, x} | None]}.
    `x` = combien de fois plus de pixels que la version légère (le `srcset` de la fiche)."""
    hd = []
    for rel in photos:
        std = SITE / rel
        h = std.with_name(std.stem + "-hd.webp")
        hd.append({"src": h.relative_to(SITE).as_posix(), "x": round(Image.open(h).width / Image.open(std).width, 2)}
                  if h.exists() else None)
    return {"hd": hd} if any(hd) else {}


def entiere(photo, cote=1000, cadre=None):
    im = Image.open(photo).convert("RGB")
    if cadre:
        im = im.crop(tuple(int(round(f * (im.width if i % 2 == 0 else im.height))) for i, f in enumerate(cadre)))
    im.thumbnail((cote, cote), Image.LANCZOS)
    return im


# ── 1 bis. le dessus de la bougie (sa photo prise d'en haut) ───────────────────────────────────────────────────────
def vue_dessus(nom, q, cible_rose, cote=768, debug=None):
    """Le DESSUS de la bougie, pris sur sa photo d'en haut : le disque de cire (redressé en cercle, la rose effacée par
    inpainting : c'est la rose 3D qui la porte), la texture de la rose (projetée d'en haut sur la rose 3D), et la place
    de la rose et des mèches. Tourné pour que la rose tombe du côté où le catalogue la met (celui des photos de face)."""
    photo = source(f"{nom}-{q['dessus']}")
    rgb = np.asarray(Image.open(photo).convert("RGB"))
    al = alpha_net(np.asarray(Image.open(masque(photo)).convert("L").resize((rgb.shape[1], rgb.shape[0]), Image.LANCZOS))
                   .astype(np.float32) / 255)
    pot, _ = cercle_ransac(contour(al > 0.5))
    (cx, cy), (ax, ay), _ = pot; Rp = (ax + ay) / 4
    # le bord de la cire : le cercle le plus franc entre 60 et 94 % du pot (la paroi de verre vue d'en haut l'entoure)
    gris = cv2.GaussianBlur(cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY), (5, 5), 0)
    yy, xx = np.nonzero(cv2.Canny(gris, 25, 75))
    d = np.hypot(xx - cx, yy - cy)
    sel = (d > 0.6 * Rp) & (d < 0.94 * Rp)
    cire, inl = cercle_ransac(np.stack([xx[sel], yy[sel]], 1), tol=1.8)
    (wx, wy), (wa, wb), wang = cire; Rw = (wa + wb) / 4
    yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
    dans = disque(al.shape, cire) > 0.5
    hsv = cv2.cvtColor(rgb, cv2.COLOR_RGB2HSV).astype(np.float32)
    # la rose et les mèches : MESURÉES sur la grille (la rose crème sur la cire blanche, les mèches couchées de Nuit
    # Divine, la mèche claire d'Évasion Passion échappent à un seuil) ; le contour de la rose rose, lui, se lit
    rx, ry, Rr = q["mesures"]["rose"]; meches = q["mesures"]["meches"]
    yy, xx = np.mgrid[:rgb.shape[0], :rgb.shape[1]]
    pres = np.hypot(xx - rx, yy - ry) < Rr * 1.12
    m = pres & (hsv[..., 1] > 60) if q["rose"] == "rose" else np.hypot(xx - rx, yy - ry) < Rr
    m = binary_fill_holes(binary_closing(m, iterations=4))
    # redresser : l'ellipse de la cire devient un cercle de rayon cote/2, puis on tourne vers la place voulue de la rose
    t = np.deg2rad(wang); u1 = np.array([np.cos(t), np.sin(t)]); u2 = np.array([-np.sin(t), np.cos(t)]); O = np.array([cote / 2] * 2)
    wa, wb = wa * 0.975, wb * 0.975                     # un rien en dedans : le pied de la paroi de verre reste dehors
    src = np.float32([[wx, wy], [wx, wy] + wa / 2 * u1, [wx, wy] + wb / 2 * u2]); dst = np.float32([O, O + cote / 2 * u1, O + cote / 2 * u2])
    E = np.vstack([cv2.getAffineTransform(src, dst), [0, 0, 1]])
    def vers(pt):                                       # un point de la photo → le cercle redressé, NON tourné
        return (E @ [pt[0], pt[1], 1])[:2]
    r0 = vers((rx, ry)) - O
    phi = np.arctan2(cible_rose[1], cible_rose[0]) - np.arctan2(r0[1], r0[0])
    Rot = np.array([[np.cos(phi), -np.sin(phi), 0], [np.sin(phi), np.cos(phi), 0], [0, 0, 1]])
    T = np.array([[1, 0, O[0]], [0, 1, O[1]], [0, 0, 1]]); Ti = np.array([[1, 0, -O[0]], [0, 1, -O[1]], [0, 0, 1]])
    M = (T @ Rot @ Ti @ E)[:2]
    plat = cv2.warpAffine(rgb, M, (cote, cote), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REFLECT)
    mr = cv2.warpAffine(m.astype(np.uint8) * 255, M, (cote, cote), flags=cv2.INTER_NEAREST)
    norme = lambda pt: (((M @ [pt[0], pt[1], 1]) - O) / (cote / 2)).round(4).tolist()
    rose_c = norme((rx, ry)); echelle = (cote / 2) / ((wa + wb) / 4)
    rose_r = round(Rr * echelle / (cote / 2), 4)
    # la cire seule. 1) la lumière de sa pièce (l'ombre du téléphone, le côté plus sombre) est APLANIE : elle tournerait
    # avec la bougie ; la 3D éclaire. 2) sous la rose, la cire voisine (convolution normalisée) + le grain pris en face.
    # 3) une ombre douce là où la rose touche la cire.
    f = plat.astype(np.float32) / 255
    yy, xx = np.mgrid[:cote, :cote]; rc = np.hypot(xx - cote / 2, yy - cote / 2) / (cote / 2)
    sous = binary_dilation(mr > 0, iterations=6) | (rc > 0.985)
    w = (~sous).astype(np.float32)
    lisse = np.dstack([gaussian_filter(f[..., k] * w, 28) for k in range(3)]) / np.maximum(gaussian_filter(w, 28), 1e-4)[..., None]
    grain = f - np.dstack([gaussian_filter(f[..., k], 3) for k in range(3)])
    grain = np.where(sous[..., None], 0.5 * grain[::-1, ::-1], grain) * 0.9   # sous la rose : le grain d'en face
    grain = np.where((rc > 0.96)[..., None], grain[::-1, ::-1] * 0.6, grain)  # le bord : jamais un reste de verre
    blanc = np.percentile(f[~sous].reshape(-1, 3), 85, axis=0)                   # la vraie couleur de sa cire, sans ombre
    blanc = blanc * vers_creme(blanc)
    cire_f = np.clip(blanc[None, None, :] * (1 + np.clip(grain / np.maximum(lisse, 0.05), -0.25, 0.25)), 0, 1)
    pied = binary_dilation(mr > 0, iterations=3)                                 # l'ombre douce AUTOUR de la rose
    ombre_rose = gaussian_filter(pied.astype(np.float32), 7) * (1 - pied)
    cire_f *= (1 - 0.3 * np.clip(ombre_rose * 2, 0, 1))[..., None]
    cire_f = np.where((rc > 0.985)[..., None], blanc[None, None, :] * 0.97, cire_f)
    cire_seule = (cire_f * 255 + 0.5).astype(np.uint8)
    # la rose : un carré autour d'elle, sur l'image redressée (même échelle, même orientation que la cire)
    c = np.array(rose_c) * cote / 2 + O; h = int(rose_r * cote / 2 * 1.08)
    hors = (binary_dilation(mr > 0, iterations=1) == 0).astype(np.uint8) * 255
    plein = cv2.inpaint(plat, hors, 5, cv2.INPAINT_TELEA)
    rose = Image.fromarray(plein).crop((int(c[0] - h), int(c[1] - h), int(c[0] + h), int(c[1] + h))).resize((512, 512), Image.LANCZOS)
    if q.get("rose") == "creme":
        # sa rose crème est BEIGE SABLE (photo de profil nuit-divine-02 : #afab8f à l'ombre, #bbb39e éclairée) ; vue d'en
        # haut sous une lumière froide, elle sortait grise : on lui rend sa teinte, sa lumière vient de la 3D
        rn = np.asarray(rose).astype(np.float32) / 255
        rn = np.clip(rn * (np.array([0.84, 0.79, 0.67]) / np.median(rn.reshape(-1, 3), axis=0)), 0, 1)
        rose = Image.fromarray((rn * 255 + 0.5).astype(np.uint8))
    dos = SORTIE / nom
    ecrire_webp(Image.fromarray(cire_seule), dos / "dessus.webp", 86)
    ecrire_webp(rose, dos / "rose.webp", 88)
    # le RELIEF de sa rose. Elle est MOULÉE : un bloc de cire plein, pas des pétales séparés. Un dôme qui suit le contour
    # de la fleur (haut de 0,44 fois sa largeur, ses photos de profil), et ses pétales en bosses et en creux d'après la
    # lumière de la photo (bords clairs en haut, creux sombres en bas) : le relief et la photo tombent pile ensemble.
    boite = (int(c[0] - h), int(c[1] - h), int(c[0] + h), int(c[1] + h))
    fleur = np.asarray(Image.fromarray(mr).crop(boite).resize((256, 256), Image.BILINEAR)).astype(np.float32) / 255
    fleur = binary_fill_holes(binary_opening(gaussian_filter(fleur, 1.5) > 0.5, iterations=2))
    dist = distance_transform_edt(fleur); dist = dist / max(dist.max(), 1.0)
    dome = 1 - (1 - dist) ** 2.6                       # un mont : flancs à 65° environ (des pétales qui retombent), sommet rond
    L = np.asarray(rose.resize((256, 256), Image.LANCZOS).convert("L")).astype(np.float32) / 255
    hp = L - gaussian_filter(L, 7); hp = np.clip(hp / (hp[fleur].std() + 1e-6), -2.5, 2.5)
    relief = gaussian_filter(np.where(fleur, np.clip(dome * (0.86 + 0.14 * hp * np.sqrt(dome)), 0, 1), 0), 1.0)
    Image.fromarray((relief * 255 + 0.5).astype(np.uint8), "L").save(dos / "relief.png", optimize=True)
    if debug is not None:
        vis = rgb.copy()
        cv2.ellipse(vis, pot, (0, 200, 255), 2); cv2.ellipse(vis, cire, (255, 0, 0), 2)
        cv2.circle(vis, (int(rx), int(ry)), int(Rr), (0, 255, 0), 2)
        for x_, y_ in meches:
            cv2.circle(vis, (int(x_), int(y_)), 9, (255, 0, 255), 2)
        debug += [Image.fromarray(vis), Image.fromarray(plat), Image.fromarray(cire_seule), rose]
    return {"dessus": f"assets/images/produits/{nom}/dessus.webp", "rose": f"assets/images/produits/{nom}/rose.webp",
            "relief": f"assets/images/produits/{nom}/relief.png",
            "posRose": rose_c, "rayonRose": rose_r, "meches": [norme(mm) for mm in meches]}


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
    # lissée en douceur de haut en bas (un polynôme) : une ligne de texte de l'étiquette ne doit pas rayer le flanc
    lv = np.arange(V)
    fond = np.stack([np.polyval(np.polyfit(lv, median_filter(fond[:, k], size=31), 3), lv) for k in range(3)], -1)
    # la DOMINANTE, ligne par ligne (13/12) : le haut de la bande reflète le ciel (Douce Vanille : bleu 251 contre
    # rouge 222), le bas la table ; une correction unique laissait le haut lilas. Chaque ligne du fond est ramenée au
    # blanc crème à SA luminosité : le modelé de la photo reste, la teinte du lieu part (texte et dorure suivent)
    lumf = fond.mean(-1, keepdims=True)
    corr = (CREME / CREME.mean())[None, :] * lumf / np.maximum(fond, 1e-3)
    face = face * corr[:, None, :]; fond = fond * corr
    cote = 0.55 * fond + 0.45 * np.array([0.93, 0.925, 0.91]) if q["givre"] else fond
    m = np.clip((np.abs(T) - np.radians(56)) / np.radians(10), 0, 1)[..., None]
    tex = face * (1 - m) + cote[:, None, :] * m
    # l'étiquette VIERGE (la bougie personnalisée y écrit le texte du client) : la cire vue par la fenêtre du film, sans
    # son texte ; son modelé de haut en bas ADOUCI (45 % de l'écart gardé : la 3D éclaire déjà, l'ombre de la photo
    # doublée salissait le bas) ; les flancs givrés identiques ; le bord du film, un fil à peine plus clair ; un grain fin
    ref = float(np.median(lumf[: V // 2]))
    doux = fond * ((ref + 0.45 * (lumf - ref)) / np.maximum(lumf, 1e-3))
    cote_doux = 0.55 * doux + 0.45 * np.array([0.93, 0.925, 0.91]) if q["givre"] else doux
    vierge = doux[:, None, :] * (1 - m) + cote_doux[:, None, :] * m
    bord = np.abs(np.abs(T) - np.radians(54)) < np.radians(0.45)
    vierge = vierge * (1 + 0.035 * bord[..., None]) * (1 + np.random.default_rng(3).normal(0, 0.01, (V, U, 1)))
    ecrire_webp(Image.fromarray(np.clip(vierge * 255 + 0.5, 0, 255).astype(np.uint8)), SORTIE / nom / "cire-vierge.webp", 88)
    fond = np.clip(fond, 0, 1)
    im = Image.fromarray(np.clip(tex * 255 + 0.5, 0, 255).astype(np.uint8))
    dossier = SORTIE / nom
    ecrire_webp(im, dossier / "cire.webp", 90)
    # la hauteur du bas de la bande sur le pot (le fond de la photo = 0, le haut de la bande = MISE["haut"])
    bas = MISE["haut"] * (q["fond"] - q["bas"]) / (q["fond"] - q["haut"])
    # la couleur de la cire (haut de la bande, derrière le film) : celle du cylindre de cire au-dessus de la bande
    # (le blanc crème, à la luminosité de la cire vue par la fenêtre : le même blanc que le dessus)
    lum = max(0.88, float(np.median(fond[: V // 2], axis=0).mean()))   # un albédo : la 3D éclaire
    teinte = "#%02x%02x%02x" % tuple(int(min(1, v) * 255 + 0.5) for v in CREME / CREME.mean() * lum)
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
    debug = [] if planche else None
    for nom, q in BOUGIES.items():
        photos = []
        for i in q["galerie"]:
            ph = source(f"{nom}-{i}"); mq = masque(ph)
            clair = q.get("verres", {}).get(i, "givre" if q["givre"] else "clair") == "clair"
            if mq and de_studio(ph):      # sa photo de studio : la légère et la haute définition, du même détourage
                im = detourer(ph, mq, cote=COTE_STD, clair=clair)
                ecrire_webp(detourer(ph, mq, cote=COTE_HD, clair=clair), SORTIE / nom / f"{nom}-{i}-hd.webp", 90)
            else:
                im = detourer(ph, mq, rond=(i == q["dessus"])) if mq else entiere(ph)
            chemin = ecrire_webp(im, SORTIE / nom / f"{nom}-{i}.webp")
            photos.append(chemin.relative_to(SITE).as_posix())
            print(f"  {chemin.relative_to(ICI).as_posix()}  {im.size[0]}×{im.size[1]}  {'détourée' if mq else 'entière'}"
                  f"  {chemin.stat().st_size // 1024} Ko")
        dessus = vue_dessus(nom, q, q["rose_vers"], debug=debug)
        print(f"✅ {nom} · dessus : rose en {dessus['posRose']} (rayon {dessus['rayonRose']}), mèches {dessus['meches']}")
        im, bas, teinte = derouler(nom, q)
        deroules.append((nom, im))
        verres = q.get("verres", {})
        medias[nom] = {"photos": photos, **hd_medias(photos), "detourees": True,
                       **({"verres": [verres.get(i) for i in q["galerie"]]} if verres else {}),
                       "corps": {"cire": f"assets/images/produits/{nom}/cire.webp", "vierge": f"assets/images/produits/{nom}/cire-vierge.webp",
                                 "bas": bas, "haut": MISE["haut"],
                                 "niveau": MISE["cire"], "teinteCire": teinte, "verre": "givre" if q["givre"] else "clair",
                                 "logo": "assets/images/entete-etiquette.webp", "logoL": MISE["logo_l"],
                                 "logoH": round(MISE["logo_l"] * rapport, 4), "onde": q.get("onde", 0), **dessus}}
        print(f"✅ {nom} · cire déroulée {im.size[0]}×{im.size[1]} · bande de {bas} à {MISE['haut']} · cire {teinte}")
    for nom, q in COFFRET.items():
        photos = []
        for i in q["galerie"]:
            ph = source(f"{q['dossier']}-{i}")
            if q.get("cadre"):   # la photo entière, recadrée : la légère à 560 px, la HD à la taille de la source
                im = Image.open(ph).convert("RGB").crop(q["cadre"])
                chemin = ecrire_webp(im.resize((560, round(560 * im.height / im.width)), Image.LANCZOS), SORTIE / nom / f"{nom}-{i}.webp")
                ecrire_webp(im, SORTIE / nom / f"{nom}-{i}-hd.webp", qualite=90)
            else:
                chemin = ecrire_webp(detourer(ph, masque(ph)), SORTIE / nom / f"{nom}-{i}.webp")
            photos.append(chemin.relative_to(SITE).as_posix())
        medias[nom] = {"photos": photos, **hd_medias(photos)}
        if not q.get("cadre"):
            medias[nom]["detourees"] = True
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
        cases = []
        for im in debug:
            im = im.copy(); im.thumbnail((330, 330)); cases.append(im)
        pl = Image.new("RGB", (4 * 340, 3 * 340), "white")
        for k, im in enumerate(cases):
            pl.paste(im, ((k % 4) * 340, (k // 4) * 340))
        p = ICI / "_sources" / "_travail" / "planche-dessus.jpg"; pl.save(p, quality=85); print("  planche :", p)


if __name__ == "__main__":
    main()
