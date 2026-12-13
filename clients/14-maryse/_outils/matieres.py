# -*- coding: utf-8 -*-
"""Les matières du catalogue MARYSE, CUITES en images une fois pour toutes (jamais dessinées par la page au chargement).

Aucune image générée par IA : du bruit, des veines, des couleurs, calculés ici.
    python _outils/matieres.py      → site/assets/images/marbre-chocolat.webp (1024, le socle du héros, un Emperador)
                                    + les matières ci-dessous
    ⚡ 13/12, retour de la cliente : « beaucoup trop de blanc », « luxe chaleureux, crème, ivoire, beige chaud, caramel,
    taupe, touches de brun chocolat et de champagne doré ». Le calacatta blanc est remplacé : le mur du héros devient un
    ENDUIT poli (stuc.webp), le socle un marbre CHOCOLAT, les papiers passent à l'ivoire, le lin au chocolat.
    python _outils/matieres.py matieres     → seulement les cinq matières (13/12, « plus de profondeur et de textures ») :
        papier.webp  le papier de coton (cartes, fenêtres, panier, sur-mesure) : épair nuageux, fibres
        cire.webp    la cire (les mondes de couleur de la vitrine, le visuel de la fiche) : marbrures et givre de cire
        lin.webp     le lin sombre (la maison, le pied) : une toile tissée, fil dessus, fil dessous
        or.webp      l'or brossé (boutons, cachet) : des stries fines et quelques paillettes
        grain.webp   le grain photographique (le mur, verre au PC)
        stuc.webp    l'enduit poli du mur (héros, contact) : nuages de chaux et passes de lisseuse, fondu sur sa couleur
    papier, cire et lin sont des GRIS NEUTRES (128 = rien ne change), fondus sur leur couleur par le CSS :
    background-blend-mode: hard-light (au-dessous de 128 la couleur s'assombrit, au-dessus elle s'éclaire).
    Le même dessin en RGBA pesait 10 fois plus : WebP compresse son plan d'opacité sans perte.
    or et grain restent des VOILES RGBA (blanc ou encre à quelques pour cent), posés sans mode de fusion.
    Jamais de mix-blend-mode sur un calque plein écran : il se recompose à chaque image.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageFilter

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ICI, "site", "assets", "images")
rng = np.random.default_rng(1966)


def bruit(n, cellules):
    """Bruit de valeurs qui se répète sans couture (grille périodique, interpolation douce)."""
    g = rng.random((cellules, cellules))
    t = np.linspace(0, cellules, n, endpoint=False)
    i = t.astype(int)
    f = t - i
    f = f * f * (3 - 2 * f)
    i1 = (i + 1) % cellules
    a = g[np.ix_(i, i)]; b = g[np.ix_(i, i1)]; c = g[np.ix_(i1, i)]; d = g[np.ix_(i1, i1)]
    fx = f[None, :]; fy = f[:, None]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


def fbm(n, base, octaves):
    s = np.zeros((n, n)); amp = 1.0; tot = 0.0
    for o in range(octaves):
        s += amp * bruit(n, base * 2 ** o); tot += amp; amp *= 0.5
    return s / tot


def flou(a, sigma):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(sigma))).astype(float) / 255


def veine(x, y, n, kx, ky, ampl, phase, epais):
    """Une famille de veines qui coulent en diagonale : sinusoïde périodique, déviée doucement (grandes ondes) puis
    rendue irrégulière (petites ondes), d'épaisseur variable."""
    lent = fbm(n, 2, 3) - 0.5
    vif = fbm(n, 16, 3) - 0.5
    d = np.abs(np.sin(np.pi * (kx * x + ky * y) + 2 * np.pi * (lent * ampl + vif * 0.05) + phase))
    e = epais * (0.35 + 1.3 * fbm(n, 3, 3) ** 2)
    return np.clip(1 - d / e, 0, 1) ** 1.4


def marbre(n=2048, fond=(245, 244, 241), c_halo=(146, 143, 138), c_veine=(146, 143, 138), c_or=(181, 138, 58),
           nuage=0.05, k_halo=0.22, torsion=1.0, epaisseur=1.0):
    """Par défaut le calacatta blanc d'avant. Le socle (13/12) est un Emperador : fond chocolat, veines crème, filets d'or."""
    y, x = np.mgrid[0:n, 0:n] / n
    principale = veine(x, y, n, 2, 2, 1.1 * torsion, 0.0, 0.05 * epaisseur)    # les grandes veines
    seconde = veine(x, y, n, 3, -1, 0.9 * torsion, 1.7, 0.035 * epaisseur)     # celles qui croisent
    fils = veine(x, y, n, 5, 3, 1.4 * torsion, 0.6, 0.018 * epaisseur)         # les filaments
    halo = flou(principale, n / 90) * 0.55 + flou(seconde, n / 120) * 0.35   # le gris laiteux autour des veines
    nuage = (fbm(n, 4, 6) - 0.5) * nuage
    dore = np.clip((fbm(n, 2, 3) - 0.42) * 4, 0, 1)      # l'or ne court que sur une partie des grandes veines
    fond = np.array(fond, float) / 255                   # jamais un blanc ni un noir purs
    c_halo = np.array(c_halo, float) / 255
    c_veine = np.array(c_veine, float) / 255
    c_or = np.array(c_or, float) / 255
    img = np.ones((n, n, 3)) * fond + nuage[..., None]
    img = img * (1 - halo[..., None] * k_halo) + c_halo * halo[..., None] * k_halo
    for m, k in ((seconde, 0.55), (fils, 0.3)):
        img = img * (1 - m[..., None] * k) + c_veine * m[..., None] * k
    g = principale * (1 - dore) * 0.7
    o = principale * dore * 0.95
    img = img * (1 - g[..., None]) + c_veine * g[..., None]
    img = img * (1 - o[..., None]) + c_or * o[..., None]
    return np.clip(img * 255, 0, 255).astype(np.uint8)



# ── les cinq voiles (13/12) ─────────────────────────────────────────────────────────────────────────────────────────
def flou_periodique(a, sx, sy=None):
    """Un flou gaussien calculé en fréquences : il se raccorde de lui-même (la texture se répète sans couture)."""
    sy = sx if sy is None else sy
    fy = np.fft.fftfreq(a.shape[0])[:, None]; fx = np.fft.fftfreq(a.shape[1])[None, :]
    g = np.exp(-2 * np.pi ** 2 * ((sx * fx) ** 2 + (sy * fy) ** 2))
    return np.real(np.fft.ifft2(np.fft.fft2(a) * g))


def norme(a):
    """Centré sur zéro, écart type 1 : chaque composante pèse ce qu'on lui donne, pas ce que son bruit donnait."""
    return (a - a.mean()) / (a.std() + 1e-9)


def voile(v, clair, sombre, encre=(32, 25, 19)):
    """Un champ signé (v > 0 : lumière, v < 0 : ombre) devient une image RGBA : blanc ou encre, à faible opacité."""
    h, w = v.shape
    out = np.zeros((h, w, 4), np.uint8)
    haut = v > 0
    # la couleur suit le signe d'un champ ADOUCI : des plages entières de blanc ou d'encre, pas un pixel sur deux
    # (sinon la compression paie le bruit deux fois, dans la couleur et dans l'opacité)
    lisse = flou_periodique(v, 1.5) > 0
    out[lisse, :3] = 255
    out[~lisse, :3] = encre
    a = np.where(haut, v * clair, -v * sombre)
    out[..., 3] = np.clip(a * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def gris(v, clair, sombre):
    """Un champ signé devient un gris neutre pour hard-light : 0,5 + l/2 éclaire de l (part vers le blanc), 0,5 - d/2
    assombrit de d (part de la couleur retirée)."""
    t = np.where(v > 0, 0.5 + 0.5 * np.clip(v * clair, 0, 1), 0.5 - 0.5 * np.clip(-v * sombre, 0, 1))
    return Image.fromarray(np.clip(np.round(t * 255), 0, 255).astype(np.uint8), "L")


def fibres(n, nombre, alea):
    """Des fibres de coton : de courts traits un peu courbes, clairs ou sombres, dessinés aussi de l'autre côté du
    bord pour que la feuille se raccorde."""
    from PIL import ImageDraw
    calques = []
    for _ in range(2):
        im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im)
        for _ in range(nombre):
            x, y = alea.random() * n, alea.random() * n
            ang = alea.random() * np.pi; lg = 6 + alea.random() ** 2 * 34; cb = (alea.random() - 0.5) * 0.9
            pts = [(x + np.cos(ang + cb * k) * lg * k, y + np.sin(ang + cb * k) * lg * k) for k in (0, 0.5, 1)]
            val = int(90 + alea.random() * 165)
            for ox in (-n, 0, n):
                for oy in (-n, 0, n):
                    d.line([(px + ox, py + oy) for px, py in pts], fill=val, width=1)
        calques.append(np.asarray(im).astype(float) / 255)
    return flou_periodique(calques[0] - calques[1], 0.55)


def papier(n=512):
    alea = np.random.default_rng(2012)
    epair = norme(flou_periodique(alea.random((n, n)), n / 40) + 0.6 * norme(flou_periodique(alea.random((n, n)), n / 120)))
    fib = norme(fibres(n, 700, alea))
    v = np.clip(0.15 * epair + 0.42 * fib, -1.8, 1.8)
    return gris(v, 0.05, 0.05)


def cire(n=512):
    alea = np.random.default_rng(1313)
    marbrure = norme(flou_periodique(alea.random((n, n)), n / 13) + 0.35 * norme(flou_periodique(alea.random((n, n)), n / 40)))
    fin = flou_periodique(alea.random((n, n)), 1.5)
    zone = flou_periodique(alea.random((n, n)), n / 18)
    givre = np.clip((norme(fin) - 0.9) * 0.9, 0, None) * np.clip(norme(zone) * 0.9, 0, None)   # le blanchiment de la cire
    v = np.clip(0.42 * marbrure + 1.0 * givre, -1.5, 2.2)
    return gris(v, 0.11, 0.05)


def lin(n=256, pas=4):
    alea = np.random.default_rng(1966 + 13)
    y, x = np.mgrid[0:n, 0:n]
    fils = n // pas
    rang, col = alea.normal(0, 1, fils), alea.normal(0, 1, fils)
    nodule = norme(flou_periodique(alea.random((n, n)), 5, 0.8))          # les irrégularités le long des fils
    nodule_v = norme(flou_periodique(alea.random((n, n)), 0.8, 5))
    py = np.sin(np.pi * ((y % pas) + 0.5) / pas) ** 2
    px = np.sin(np.pi * ((x % pas) + 0.5) / pas) ** 2
    # chaque fil a sa propre teinte et ses nodosités : c'est elles qui font le lin, pas le quadrillage
    H = py * (0.55 + 0.30 * rang[y // pas] + 0.35 * nodule)
    V = px * (0.55 + 0.30 * col[x // pas] + 0.35 * nodule_v)
    dessus = ((y // pas) + (x // pas)) % 2 == 0                            # toile : un fil dessus, un fil dessous
    tissu = H + V + 0.12 * np.where(dessus, H - V, V - H)
    nuage = norme(flou_periodique(alea.random((n, n)), n / 10))
    v = np.clip(0.5 * norme(tissu) + 0.3 * nuage, -2, 2)
    return gris(v, 0.07, 0.22)


def or_brosse(n=256):
    alea = np.random.default_rng(7)
    stries = norme(flou_periodique(alea.normal(0, 1, (n, n)), 46, 0.7))   # le brossage : de longues stries horizontales
    paillettes = np.zeros((n, n)); i = alea.integers(0, n, (70, 2)); paillettes[i[:, 0], i[:, 1]] = 1
    paillettes = norme(flou_periodique(paillettes, 0.6)) * 0.35
    v = np.clip(0.8 * stries + np.clip(paillettes, 0, None), -2, 3)
    return voile(v, 0.11, 0.09, encre=(74, 50, 14))


def hexa(c):
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def stuc(n=1024, base="#e2cdae", clair="#f1e3cb", ombre="#cba982"):
    """L'ENDUIT POLI d'un mur de salon (13/12, « les douceurs d'intérieur ») : la chaux n'est jamais d'une seule teinte
    (de grands nuages, puis de plus petits) et la lisseuse laisse des arcs un peu plus BRILLANTS, jamais plus sombres.
    ⚠️ Pas de hard-light ici : assombrir une couleur chaude d'un gris la rend verdâtre (essayé le 13/12, le mur avait
    l'air taché). Les ombres partent vers un CARAMEL, les lumières vers l'ivoire. Tout reste doux : il est derrière la
    bougie et ne doit jamais attirer l'œil."""
    from PIL import ImageDraw
    alea = np.random.default_rng(1984)
    grands = norme(flou_periodique(alea.random((n, n)), n / 7))
    moyens = norme(flou_periodique(alea.random((n, n)), n / 20))
    im = Image.new("L", (n, n), 0); d = ImageDraw.Draw(im)
    for _ in range(150):
        cx, cy = alea.random() * n, alea.random() * n
        r = n * (0.06 + 0.16 * alea.random())
        a0 = alea.random() * 360; da = 35 + alea.random() * 70
        w = max(2, int(n * (0.025 + 0.05 * alea.random())))
        val = int(90 + alea.random() * 165)
        for ox in (-n, 0, n):            # dessinés aussi de l'autre côté du bord : la texture se raccorde
            for oy in (-n, 0, n):
                d.arc([cx - r + ox, cy - r + oy, cx + r + ox, cy + r + oy], a0, a0 + da, fill=val, width=w)
    lustre = flou_periodique(np.asarray(im).astype(float) / 255, n / 60)
    lustre = lustre / (lustre.max() + 1e-9)
    fin = norme(flou_periodique(alea.random((n, n)), 0.8))
    v = 0.62 * grands + 0.28 * moyens + 0.9 * lustre + 0.04 * fin
    v = v - np.median(v)
    t = np.clip(v / 2.1, -1, 1)[..., None]
    b, c, o = hexa(base), hexa(clair), hexa(ombre)
    rgb = np.where(t > 0, b + (c - b) * t, b + (o - b) * (-t))
    return Image.fromarray(np.clip(np.round(rgb), 0, 255).astype(np.uint8), "RGB")


def grain(n=128):
    alea = np.random.default_rng(64)
    v = norme(flou_periodique(alea.normal(0, 1, (n, n)), 0.45))
    return voile(np.clip(v, -2.5, 2.5), 0.03, 0.035)


def fondu(gris_im, couleur):
    """Le hard-light d'un gris neutre sur une couleur, calculé ICI comme le ferait le navigateur. ⛔ Le 13/12, Safari
    (iPhone) n'appliquait pas `background-blend-mode` : les gris s'affichaient bruts, tout le catalogue devenait gris.
    Une matière posée sur une couleur FIXE est donc livrée déjà fondue, opaque : elle ne dépend d'aucun mélange."""
    t = np.asarray(gris_im.convert("L"), np.float32)[..., None] / 255
    c = np.array([int(couleur[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255
    out = np.where(t < 0.5, 2 * t * c, 1 - 2 * (1 - t) * (1 - c))
    return Image.fromarray(np.clip(np.round(out * 255), 0, 255).astype(np.uint8), "RGB")


def cire_voile():
    """La cire se pose sur des couleurs qui CHANGENT (chaque produit a la sienne) : elle ne peut pas être fondue d'avance,
    elle devient un voile (blanc ou encre, transparent) en mélange normal, que tous les navigateurs savent poser."""
    capte = {}
    global gris
    vrai = gris
    gris = lambda v, clair, sombre: capte.setdefault("c", (v, clair, sombre)) and vrai(v, clair, sombre)
    try:
        cire()
    finally:
        gris = vrai
    v, clair, sombre = capte["c"]
    return voile(v, clair, sombre)


def cuire_matieres():
    # papier, lin et stuc : fondus d'avance sur LEURS couleurs (celles d'app.css, à changer ENSEMBLE) ; cire, or et
    # grain : voiles. 13/12 au soir, second retour de la cliente (« beaucoup trop de blanc ») : plus aucun papier presque
    # blanc. La crème (barre, fenêtres), l'ivoire chaud (cartes), le lin CARAMEL de la maison, l'enduit TAUPE du sur-mesure.
    pa = papier()
    for nom, im, q in (("papier-fond", fondu(pa, "#ebdec5"), 82), ("papier-carte", fondu(pa, "#f2e7d3"), 82),
                       ("lin-sombre", fondu(lin(), "#2b1c14"), 84), ("lin-caramel", fondu(lin(), "#6e4524"), 84),
                       ("stuc", stuc(), 80), ("stuc-champagne", stuc(1024, "#d9be97", "#ead5b2", "#bd9a6c"), 80),
                       ("stuc-taupe", stuc(1024, "#cfbea9", "#ddcfbe", "#c3b19c"), 80),
                       ("cire-voile", cire_voile(), 80), ("or", or_brosse(), 80), ("grain", grain(), 100)):
        chemin = os.path.join(OUT, nom + ".webp")
        if q == 100:
            im.save(chemin, lossless=True, method=6)
        elif im.mode == "L":
            im.save(chemin, quality=q, method=6)
        else:
            im.save(chemin, quality=q, alpha_quality=40, method=6)
        print(nom + ".webp", im.size[0], "px,", os.path.getsize(chemin) // 1024, "Ko")


if __name__ == "__main__":
    if sys.argv[1:] == ["matieres"]:
        os.makedirs(OUT, exist_ok=True); cuire_matieres(); sys.exit(0)
    os.makedirs(OUT, exist_ok=True)
    # le socle : un Emperador (fond chocolat nuageux, veines crème, quelques filets d'or champagne)
    m = marbre(1024, fond=(66, 44, 31), c_halo=(112, 79, 55), c_veine=(206, 180, 142), c_or=(222, 186, 122),
               nuage=0.3, k_halo=0.42, torsion=0.62, epaisseur=0.7)
    Image.fromarray(m).save(os.path.join(OUT, "marbre-chocolat.webp"), quality=86, method=6)
    print("marbre-chocolat.webp", os.path.getsize(os.path.join(OUT, "marbre-chocolat.webp")) // 1024, "Ko")
    cuire_matieres()
