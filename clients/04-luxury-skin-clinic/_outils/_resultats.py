# -*- coding: utf-8 -*-
"""_resultats.py · NOS RÉSULTATS, ses avant / après (vague B du 30/11).

Mongazi : « les témoignages, super immersif, que les personnes qui les voient puissent vraiment se retrouver dedans et
avoir plus envie de faire confiance à Sabrina ». Sabrina : « tu fais catégorie par catégorie » (Cheveux · Visage ·
Visage/corps). Elle a envoyé 62 images (32 fiches différentes) : elles sont dans `_sources/temoignages-3011/`, HORS
git et HORS ligne (`_dist.py` exclut `_sources`). Ce script :
  1. repère, dans chaque fiche, la photo AVANT et la photo APRÈS (les zones photographiques, séparées du fond uni de la
     fiche), ou prend la découpe écrite à la main quand le repérage ne suffit pas (`boites`) ;
  2. les recadre au MÊME format (pour le comparateur à faire glisser) et les écrit en WebP dans
     `assets/images/resultats/` (+ une vignette) ;
  3. écrit le bloc `resultats-donnees` (JSON) dans index.html : la seule source de l'expérience ;
  4. avec `--planche`, dessine `_vues/resultats-decoupes.jpg` : chaque fiche, ses deux cadres, et la paire obtenue.
     ⚠️ À REGARDER avant de publier.
Les textes sont SES mots, recopiés de ses fiches (titres, durées, « Jour 1 », « 7 semaines »). Aucun prix n'est montré
(la fiche 4f312f68, ancienne, en porte : seules ses photos sont reprises). Rien n'est inventé.
Usage : python _outils/_resultats.py [--planche]
"""
import io
import json
import re
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ICI = Path(__file__).resolve().parent.parent
SRC = ICI / "_sources" / "temoignages-3011"
OUT = ICI / "assets" / "images" / "resultats"
try:
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
except Exception:
    pass

# (30/11, vocal de Sabrina) quatre catégories : « visage, corps, cheveux, rajeunissement. […] Dans rajeunissement, c'est le
# truc où il y a les seringues, c'est tout un autre protocole, donc c'est pas dans visage. Visage c'est les produits
# cosmétiques. »
CATS = {"visage": "Visage", "corps": "Corps", "cheveux": "Cheveux", "rajeunissement": "Rajeunissement"}
SOUCIS = {  # ce qui gêne, dit simplement (on choisit ce qui nous ressemble)
    "acne": ("visage", "Acné, boutons"), "taches": ("visage", "Taches, mélasma"), "cernes": ("rajeunissement", "Cernes, zone infraorbitaire"),
    "barriere": ("visage", "Peau fragilisée"), "corps": ("corps", "Taches sur le corps"), "enfants": ("corps", "Peau des enfants"),
    "chute": ("cheveux", "Chute, zones clairsemées"), "edges": ("cheveux", "Edges, baby hair"),
}
ACNE = "Traitement médical de l'acné"
P_NETTE = "Une peau plus saine, plus nette, durablement."
CAS = [
    # (fiche, slug, souci, titre, phrase de la fiche, label avant, label après, durée, marque, montrer la fiche entière)
    ("22dbf88d", "peau-plus-saine", "acne", "Un programme pour une peau plus saine", "Traiter, équilibrer, améliorer. Des résultats réels avec un suivi personnalisé.", "Avant", "Après 5 mois", "5 mois", "", True),
    ("4b35a9c6", "acne-programme", "acne", "Acné Programme", "Des résultats réels. " + P_NETTE, "Jour 1", "Après traitement", "", "", True),
    ("0c482259", "acne-face", "acne", ACNE, "Des résultats visibles. Une peau plus saine, plus nette, jour après jour.", "Avant", "Après", "", "", True),
    ("6fe54fff", "acne-severe-profil", "acne", ACNE, "Une peau plus saine, plus résistante, durablement.", "Avant", "Après", "", "", True),
    ("033df6a3", "acne-severe", "acne", ACNE, "Une peau plus saine, plus résistante, durablement.", "Avant", "Après", "", "", True),
    ("09a1823d", "acne-profil-droit", "acne", ACNE, "Des résultats visibles. Une peau plus saine, plus nette, jour après jour.", "Avant", "Après", "", "", True),
    ("3f3f43c7", "acne-profil-gauche", "acne", ACNE, "Des résultats visibles. Une peau plus saine, plus nette, jour après jour.", "Avant", "Après", "", "", True),
    ("5c4a817a", "vingt-deux-jours", "acne", "22 jours après", "", "Jour 1", "22 jours après", "22 jours", "", True),
    ("4f312f68", "routine-acne", "acne", "Routine acné", "", "Avant", "Après", "", "INA Luxury", False),
    ("8b2b9515", "pigment-control-60", "taches", "Pigment Control", "Des résultats réels. " + P_NETTE, "Jour 0", "Jour 60", "60 jours", "", True),
    ("1f07120c", "pigment-controle", "taches", "Pigment Contrôle", "Des résultats réels. " + P_NETTE, "Jour 1", "Après traitement", "", "", True),
    ("629e3824", "pigment-control-30", "taches", "Pigment Control", "Des résultats réels. " + P_NETTE, "Avant", "Après traitement (jour 30)", "30 jours", "", True),
    ("db1b9932", "melasma", "taches", "Pigment Contrôle, mélasma", "Des résultats réels. " + P_NETTE, "Avant", "Après traitement", "", "", True),
    ("1d86fa79", "duo-hyperpigmentation", "taches", "Duo hyperpigmentation", "Post-acné, mélasma, fard. " + P_NETTE, "Jour 0", "Semaine 6", "6 semaines", "", True),
    ("06702ea7", "pigment-protocol-joue", "taches", "Pigment Protocol", "Des résultats réels. " + P_NETTE, "Avant", "Après traitement", "", "", True),
    ("4420b15f", "pigment-protocol-cou", "taches", "Pigment Protocol", "Des résultats réels. " + P_NETTE, "Avant", "Après traitement", "", "", True),
    ("d1d8c9db", "hyperpigmentation-levres", "taches", "Traitement médical de l'hyperpigmentation", "Des résultats visibles. Une peau plus uniforme, plus nette, jour après jour.", "Avant", "Après", "", "", True),
    ("07940580", "zone-infraorbitaire", "cernes", "Zone infraorbitaire", "Les résultats vont encore s'améliorer progressivement.", "Avant", "Après, 1 seule séance", "1 séance", "", True),
    ("45e0e3ca", "barriere-cutanee", "barriere", "Réparation de la barrière cutanée", "Des résultats concrets. Une peau plus saine, plus résistante, durablement.", "Jour 1", "Après traitement", "", "", True),
    ("d780ab28", "pityriasis-versicolor", "corps", "Pityriasis versicolor", "Une peau plus saine, plus uniforme, durablement. Un accompagnement personnalisé pour des résultats durables.", "Jour 0", "Jour 100", "100 jours", "", True),
    ("07f9de64", "enfant-jambe", "enfants", "Hyperpigmentation post-inflammatoire chez l'enfant", "Résultats visibles en 7 semaines (on continue le traitement).", "Avant", "Après 7 semaines", "7 semaines", "AYÓ", True),
    ("67488a07", "enfant-bras", "enfants", "Hyperpigmentation post-inflammatoire chez l'enfant", "Résultats visibles en 7 semaines (on continue le traitement).", "Avant", "Après 7 semaines", "7 semaines", "AYÓ", True),
    ("8876fa7e", "enfant-avant-bras", "enfants", "Hyperpigmentation post-inflammatoire chez l'enfant", "Résultats visibles en 7 semaines (on continue le traitement).", "Avant", "Après 7 semaines", "7 semaines", "AYÓ", True),
    ("47b2faf7", "serum-hydratant-enfant", "enfants", "Sérum hydratant clarifiant", "Hydratation intense de l'épiderme.", "5 octobre", "31 octobre", "26 jours", "AYÓ", True),
    ("00920414", "anagen-nuque", "chute", "Sérum ANAGEN", "Stimule la pousse des cheveux, réduit la chute. Des cheveux plus denses, plus forts, jour après jour.", "Avant", "Après", "", "", True),
    ("b8282f19", "anagen-front", "chute", "Sérum ANAGEN", "", "2 octobre", "30 octobre", "28 jours", "", True),
    ("20bcb8bf", "anagen-tempe", "chute", "Sérum ANAGEN", "", "2 octobre", "30 octobre", "28 jours", "", True),
    ("559da03a", "anagen-cote", "chute", "Sérum ANAGEN", "", "2 octobre", "30 octobre", "28 jours", "", True),
    ("61bf6e33", "alopecie-traction", "chute", "Traitement capillaire médical", "Sérum ANAGEN (complex peptide). Traitement de l'alopécie de traction.", "Avant", "Après", "", "", True),
    ("b91b4aa1", "alopecie-traction-2", "chute", "Traitement capillaire médical", "Sérum ANAGEN (complex peptide). Traitement de l'alopécie de traction.", "Avant", "Après", "", "", True),
    ("44358a2e", "edge-drop-un-mois", "edges", "Edge Drop", "Sérum pousse et densité des baby hair. Des edges plus denses, plus forts et visiblement plus sains.", "Avant", "Après", "1 mois", "AYÓ", True),
    ("576fdc70", "edge-drop-deux-mois", "edges", "Edge Drop", "Sérum pousse et densité des baby hair. Des edges plus denses, plus forts et visiblement plus sains.", "Avant", "Après", "2 mois et demi", "AYÓ", True),
]
# découpes écrites à la main (en fraction de la fiche : x0, y0, x1, y1), quand le repérage automatique ne suffit pas
BOITES = {
    # (30/11) RELEVÉES À LA MAIN sur les planches quadrillées (`_vues/grille-*.jpg`) : le repérage automatique prenait les
    # gros titres pour des photos. Chaque cadre évite le titre, les pastilles (« Avant », « 02 octobre »), les flèches et,
    # sur la fiche ancienne, la bande des prix. Les photos rondes : le carré inscrit dans le cercle.
    "22dbf88d": [[0.03, 0.32, 0.49, 0.78], [0.51, 0.32, 0.97, 0.78]],
    "4b35a9c6": [[0.0, 0.235, 0.49, 0.81], [0.51, 0.235, 0.99, 0.81]],
    "0c482259": [[0.01, 0.335, 0.49, 0.82], [0.51, 0.335, 0.99, 0.82]],
    "6fe54fff": [[0.01, 0.33, 0.49, 0.82], [0.51, 0.33, 0.99, 0.82]],
    "033df6a3": [[0.02, 0.335, 0.49, 0.81], [0.51, 0.335, 0.97, 0.81]],
    "09a1823d": [[0.0, 0.34, 0.49, 0.82], [0.51, 0.34, 1.0, 0.82]],
    "3f3f43c7": [[0.01, 0.31, 0.49, 0.75], [0.53, 0.31, 0.99, 0.75]],
    "5c4a817a": [[0.0, 0.19, 0.48, 0.79], [0.5, 0.19, 1.0, 0.79]],
    "4f312f68": [[0.0, 0.0, 0.52, 0.70], [0.54, 0.0, 1.0, 0.70]],
    "8b2b9515": [[0.045, 0.235, 0.49, 0.56], [0.045, 0.61, 0.49, 0.905]],
    "1f07120c": [[0.0, 0.265, 0.49, 0.77], [0.51, 0.265, 1.0, 0.77]],
    "629e3824": [[0.015, 0.29, 0.49, 0.755], [0.51, 0.29, 0.985, 0.755]],
    "db1b9932": [[0.01, 0.265, 0.49, 0.76], [0.51, 0.265, 0.99, 0.76]],
    "1d86fa79": [[0.145, 0.311, 0.495, 0.589], [0.55, 0.531, 0.89, 0.803]],
    "06702ea7": [[0.025, 0.225, 0.49, 0.785], [0.51, 0.225, 0.975, 0.785]],
    "4420b15f": [[0.025, 0.255, 0.49, 0.76], [0.51, 0.255, 0.975, 0.76]],
    "d1d8c9db": [[0.0, 0.345, 0.495, 0.82], [0.505, 0.345, 1.0, 0.82]],
    "07940580": [[0.035, 0.24, 0.495, 0.55], [0.53, 0.24, 0.965, 0.55]],
    "45e0e3ca": [[0.0, 0.33, 0.49, 0.77], [0.51, 0.33, 0.995, 0.77]],
    "d780ab28": [[0.0, 0.3, 0.495, 0.8], [0.505, 0.3, 1.0, 0.8]],
    "07f9de64": [[0.035, 0.33, 0.49, 0.745], [0.51, 0.33, 0.97, 0.745]],
    "67488a07": [[0.035, 0.36, 0.965, 0.51], [0.035, 0.567, 0.965, 0.717]],
    "8876fa7e": [[0.03, 0.33, 0.495, 0.75], [0.51, 0.33, 0.97, 0.75]],
    "47b2faf7": [[0.05, 0.345, 0.945, 0.55], [0.05, 0.62, 0.945, 0.825]],
    "00920414": [[0.125, 0.34, 0.49, 0.795], [0.51, 0.34, 0.875, 0.795]],
    "b8282f19": [[0.15, 0.205, 0.85, 0.525], [0.15, 0.61, 0.85, 0.92]],
    "20bcb8bf": [[0.15, 0.195, 0.85, 0.52], [0.15, 0.58, 0.85, 0.925]],
    "559da03a": [[0.095, 0.17, 0.905, 0.505], [0.095, 0.565, 0.905, 0.925]],
    "61bf6e33": [[0.035, 0.445, 0.49, 0.70], [0.51, 0.445, 0.965, 0.70]],
    "b91b4aa1": [[0.146, 0.469, 0.486, 0.695], [0.504, 0.619, 0.85, 0.849]],
    "44358a2e": [[0.045, 0.35, 0.435, 0.565], [0.56, 0.35, 0.955, 0.565]],
    "576fdc70": [[0.23, 0.258, 0.865, 0.425], [0.23, 0.49, 0.865, 0.675]],
}



def zones(im):
    """Les zones photographiques d'une fiche : ce qui s'écarte du fond, en gros blocs (pas les lignes de texte)."""
    W, H = im.size
    k = 320 / W
    sm = im.resize((320, max(1, round(H * k))))
    a = np.asarray(sm).astype(np.float32)
    h, w = a.shape[:2]
    bord = np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)])
    fond = np.median(bord, axis=0)
    dist = np.linalg.norm(a - fond, axis=2)
    # la texture compte aussi (une photo sur fond clair a des zones claires, mais jamais lisses)
    gy, gx = np.gradient(ndimage.gaussian_filter(a.mean(axis=2), 1.0))
    tex = ndimage.uniform_filter(np.hypot(gx, gy), 9)
    m = (dist > 42) | (tex > 5.5)
    # d'abord effacer les lettres (traits fins), PUIS refermer les photos : dans l'autre ordre, un titre devient un bloc
    m = ndimage.binary_opening(m, structure=np.ones((9, 9)))
    m = ndimage.binary_closing(m, structure=np.ones((7, 7)))
    m = ndimage.binary_fill_holes(m)
    lab, n = ndimage.label(m)
    boites = []
    for i, sl in enumerate(ndimage.find_objects(lab), 1):
        ys, xs = sl
        bw, bh = xs.stop - xs.start, ys.stop - ys.start
        if bw * bh < 0.04 * w * h or bw < 0.2 * w or bh < 0.14 * h:
            continue
        if ys.stop < 0.3 * h:          # tout entier dans le haut : c'est le titre de la fiche
            continue
        remp = (lab[sl] == i).mean()
        if remp < 0.55:
            continue
        boites.append([xs.start / w, ys.start / h, xs.stop / w, ys.stop / h])
    return boites, m


def couper_en_deux(b, m):
    """Une seule zone qui porte deux photos collées : on cherche la ligne de séparation (la plus « vide »)."""
    h, w = m.shape
    x0, y0, x1, y1 = int(b[0] * w), int(b[1] * h), int(b[2] * w), int(b[3] * h)
    z = m[y0:y1, x0:x1]
    large = (x1 - x0) >= (y1 - y0) * 0.9
    prof = z.mean(axis=0) if large else z.mean(axis=1)
    n = len(prof)
    milieu = prof[int(n * 0.3):int(n * 0.7)]
    k = int(np.argmin(milieu)) + int(n * 0.3)
    if large:
        xs = x0 + k
        return [[b[0], b[1], xs / w, b[3]], [xs / w, b[1], b[2], b[3]]]
    ys = y0 + k
    return [[b[0], b[1], b[2], ys / h], [b[0], ys / h, b[2], b[3]]]


def ordre(bs):
    """L'ordre de lecture : de haut en bas par rangée, puis de gauche à droite."""
    return sorted(bs, key=lambda b: (round(((b[1] + b[3]) / 2) * 4), b[0]))


def paire(fiche):
    f = next(SRC.glob(fiche + "*.jpg"))
    im = Image.open(f).convert("RGB")
    if fiche in BOITES:
        bs = BOITES[fiche]
    elif "--auto" not in sys.argv:
        raise SystemExit(f"{fiche} : aucune découpe écrite (BOITES) ; --auto pour essayer le repérage")
    else:
        bs, m = zones(im)
        if len(bs) >= 3 and fiche != "8b2b9515":
            bs = sorted(bs, key=lambda b: -(b[2] - b[0]) * (b[3] - b[1]))[:2]   # les deux plus grandes
        bs = ordre(bs)
        if len(bs) == 1:
            bs = couper_en_deux(bs[0], m)
        if len(bs) >= 3:
            bs = [bs[0], bs[-1]]      # le premier et le dernier jour (Pigment Control 0 / 30 / 60)
    return im, bs


def recadrer(im, b, rapport):
    """La découpe b (fractions), recadrée au centre au rapport largeur / hauteur donné."""
    W, H = im.size
    x0, y0, x1, y1 = b[0] * W, b[1] * H, b[2] * W, b[3] * H
    # on rentre de 1,5 % : le liseré du cadre et l'ombre de la fiche restent dehors
    dx, dy = (x1 - x0) * 0.015, (y1 - y0) * 0.015
    x0, y0, x1, y1 = x0 + dx, y0 + dy, x1 - dx, y1 - dy
    w, h = x1 - x0, y1 - y0
    if w / h > rapport:
        nw = h * rapport; x0 += (w - nw) / 2; x1 = x0 + nw
    else:
        nh = w / rapport; y0 += (h - nh) / 2; y1 = y0 + nh
    return im.crop((round(x0), round(y0), round(x1), round(y1)))


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    planche = "--planche" in sys.argv
    donnees, vues, ko = [], [], []
    for (fiche, slug, souci, titre, phrase, la, lp, duree, marque, montrer) in CAS:
        im, bs = paire(fiche)
        if len(bs) != 2:
            ko.append(f"{fiche} {slug} : {len(bs)} zone(s)")
            continue
        av, ap = bs
        ra = ((av[2] - av[0]) * im.size[0]) / ((av[3] - av[1]) * im.size[1])
        rp = ((ap[2] - ap[0]) * im.size[0]) / ((ap[3] - ap[1]) * im.size[1])
        rapport = max(0.62, min(1.8, (ra + rp) / 2))   # un format commun, ni trop haut ni trop large
        ia, ip = recadrer(im, av, rapport), recadrer(im, ap, rapport)
        L = 760
        Hh = round(L / rapport)
        ia, ip = ia.resize((L, Hh), Image.LANCZOS), ip.resize((L, Hh), Image.LANCZOS)
        ia.save(OUT / f"{slug}-avant.webp", "WEBP", quality=78, method=6)
        ip.save(OUT / f"{slug}-apres.webp", "WEBP", quality=78, method=6)
        mini = ip.copy(); mini.thumbnail((220, 280)); mini.save(OUT / f"{slug}-mini.webp", "WEBP", quality=72, method=6)
        if montrer:
            fl = im.copy(); fl.thumbnail((900, 1600)); fl.save(OUT / f"{slug}-fiche.webp", "WEBP", quality=76, method=6)
        cat = SOUCIS[souci][0]
        donnees.append({"id": slug, "cat": cat, "souci": souci, "titre": titre, "phrase": phrase, "avant": la, "apres": lp,
                        "duree": duree, "marque": marque, "w": L, "h": Hh, "fiche": bool(montrer)})
        if planche:
            vues.append((im, bs, ia, ip, slug))
    if ko:
        print("⚠️ SANS PAIRE :\n  " + "\n  ".join(ko))
    print(f"{len(donnees)} paires écrites dans assets/images/resultats/")
    if planche:
        tw, th = 170, 300
        cols = 4
        rows = (len(vues) + cols - 1) // cols
        pl = Image.new("RGB", (cols * (tw + 2 * 150 + 20), rows * (th + 24)), "white")
        d = ImageDraw.Draw(pl)
        for i, (im, bs, ia, ip, slug) in enumerate(vues):
            x, y = (i % cols) * (tw + 320), (i // cols) * (th + 24)
            t = im.copy(); t.thumbnail((tw, th)); k = t.size[0] / im.size[0]
            pl.paste(t, (x, y + 18))
            for j, b in enumerate(bs):
                d.rectangle([x + b[0] * im.size[0] * k, y + 18 + b[1] * im.size[1] * k, x + b[2] * im.size[0] * k, y + 18 + b[3] * im.size[1] * k],
                            outline=(255, 0, 180) if j == 0 else (0, 170, 255), width=2)
            for j, p in enumerate((ia, ip)):
                q = p.copy(); q.thumbnail((145, th - 10)); pl.paste(q, (x + tw + 6 + j * 150, y + 18))
            d.text((x, y + 2), f"{i+1:02d} {slug}", fill=(200, 0, 0))
        (ICI / "_vues").mkdir(exist_ok=True)
        pl.save(ICI / "_vues" / "resultats-decoupes.jpg", quality=80)
        print("planche : _vues/resultats-decoupes.jpg")
    # le bloc de données, dans la page (seule source de l'expérience)
    p = ICI / "index.html"
    s = p.read_text(encoding="utf-8")
    bloc = ('<script id="resultats-donnees" type="application/json">'
            + json.dumps({"cats": CATS, "soucis": {k: {"cat": v[0], "nom": v[1]} for k, v in SOUCIS.items()}, "cas": donnees},
                         ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>")
    if 'id="resultats-donnees"' in s:
        s = re.sub(r'<script id="resultats-donnees" type="application/json">.*?</script>', lambda m: bloc, s, count=1, flags=re.S)
        p.write_text(s, encoding="utf-8")
        print("index.html : resultats-donnees à jour")
    else:
        print("(le bloc resultats-donnees sera posé avec l'expérience)")
        (ICI / "_vues" / "resultats-donnees.json").write_text(bloc, encoding="utf-8")


if __name__ == "__main__":
    main()
