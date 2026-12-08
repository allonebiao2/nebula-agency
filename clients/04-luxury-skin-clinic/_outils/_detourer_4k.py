# -*- coding: utf-8 -*-
"""_detourer_4k.py · les produits INA détourés en très haute définition (08/12, Mongazi : « le découpage est bâclé et la
qualité est nulle, corrige tout ça en 4K, fais un découpage de qualité, beaucoup plus réaliste »).

Ce qui n'allait pas : photos sources de 340 à 1 179 px (médiane 700), détourées par isnet à leur taille, affichées en
grand dans la 3D → floues, et des bords en escalier.

La chaîne, pour UN produit par lancement (le PC a 8 Go : BiRefNet pèse ~1 Go, l'agrandisseur aussi) :
  1. la PHOTO D'ORIGINE (lue dans la table IMG d'ina-luxury.html, jamais une liste recopiée) ;
  2. Real-ESRGAN ×4 (il AFFINE la vraie photo, il n'invente pas de produit) ;
  3. BiRefNet (birefnet-general, bien meilleur qu'isnet sur les bords) sur la photo d'origine, puis le masque est porté
     à la taille ×4 et AFFINÉ sur l'image agrandie (filtre guidé : le bord suit le vrai contour, pas un escalier) ;
  4. nettoyage : on garde le produit (morceaux > 3 % du plus gros), on bouche les trous intérieurs, on DÉCONTAMINE la
     lisière (la couleur du fond blanc de studio est remplacée par celle du produit, sinon un liseré clair sur le noir) ;
  5. recadrage serré + deux sorties WebP à alpha exact : `_detoures/2x/` (2048 px au plus long, grands écrans, liste
     dans `2x/liste.json`, lue par le moteur) et `_detoures/<nom>.webp` (1024 px : la 3D au téléphone, le menu, la
     clinique). Puis monter le `?v=` du manifeste et de ses lecteurs.

    python _outils/_detourer_4k.py --liste            # les produits et leur numéro
    python _outils/_detourer_4k.py 5                  # traite le produit n° 5 (un seul, puis s'arrête)
    python _outils/_detourer_4k.py --planche          # planche de contrôle sur magenta ET sur noir, à REGARDER
"""
import io, json, re, sys, time
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import numpy as np
from PIL import Image, ImageFilter

ICI = Path(__file__).resolve().parent.parent
DET = ICI / "assets/images/ina-luxury/_detoures"
OUT4K, OUTHD = DET / "2x", DET


def produits():
    """(nom, photo d'origine, nom de fichier détouré) pour chaque produit du manifeste, photo lue dans la table IMG."""
    man = json.loads((DET / "detoures.json").read_text(encoding="utf-8"))
    html = (ICI / "ina-luxury.html").read_text(encoding="utf-8")
    # le chemin peut porter un ?v= (Concentré Fruité) : on le retire pour trouver le fichier
    img = {n: c.split("?")[0] for n, c in re.findall(r'^\s*"([^"]+)":"(assets/images/[^"]+)"', html, re.M)}
    res = []
    for nom, chemin in sorted(man.items()):
        src = img.get(nom)
        if not src or not (ICI / src).exists():
            print(f"  ⚠️ pas de photo d'origine pour {nom}"); continue
        res.append((nom, ICI / src, Path(chemin.split("?")[0]).stem))
    return res


def boite(x, r):
    """moyenne sur une fenêtre (2r+1)² par images intégrales (rapide, sans dépendance)."""
    c = np.cumsum(np.cumsum(np.pad(x, ((r + 1, r), (r + 1, r)), mode="edge"), 0), 1)
    return (c[2 * r + 1:, 2 * r + 1:] - c[:-2 * r - 1, 2 * r + 1:] - c[2 * r + 1:, :-2 * r - 1] + c[:-2 * r - 1, :-2 * r - 1]) / (2 * r + 1) ** 2


def guide(I, p, r=8, eps=1e-3):
    """filtre guidé (He et al.) : le masque p épouse les contours de l'image I (niveaux de gris, [0,1])."""
    mI, mp = boite(I, r), boite(p, r)
    a = (boite(I * p, r) - mI * mp) / (boite(I * I, r) - mI * mI + eps)
    b = mp - a * mI
    return boite(a, r) * I + boite(b, r)


def convexe(alpha):
    """un pain de savon est CONVEXE : son bas grignoté (BiRefNet le confond avec le reflet blanc de la photo, vu le
    08/12 sur le Kojic et le Milk) se comble par l'enveloppe convexe du masque, avec les vrais pixels de la photo."""
    from scipy.spatial import ConvexHull
    from PIL import ImageDraw
    ys, xs = np.where(alpha > 0.5)
    pts = np.c_[xs, ys]; hull = pts[ConvexHull(pts).vertices]
    m = Image.new("L", (alpha.shape[1], alpha.shape[0]), 0)
    ImageDraw.Draw(m).polygon([tuple(map(float, p)) for p in hull], fill=255)
    m = np.asarray(m.filter(ImageFilter.GaussianBlur(1.2)), np.float32) / 255.0
    return np.maximum(alpha, m)


def nettoyer(alpha):
    from scipy import ndimage
    dur = alpha > 0.5
    lab, n = ndimage.label(dur)
    if n > 1:
        tailles = ndimage.sum(dur, lab, range(1, n + 1))
        garde = np.isin(lab, [i + 1 for i, t in enumerate(tailles) if t >= 0.03 * tailles.max()])
        # on retire les débris, mais on garde la douceur du bord autour de ce qu'on garde
        proche = ndimage.binary_dilation(garde, iterations=6)
        alpha = np.where(proche, alpha, 0)
        dur = garde
    plein = ndimage.binary_fill_holes(dur)               # un flacon est plein : un trou intérieur est une erreur
    return np.maximum(alpha, plein.astype(np.float32) * (ndimage.binary_erosion(plein, iterations=2)))


def decontaminer(rgb, alpha):
    """dans la lisière (0 < alpha < 1), la couleur est un mélange produit + fond blanc : on la remplace par la couleur
    du produit tout proche (moyenne pondérée par l'alpha, « blur fusion »)."""
    out = rgb.copy()
    for r in (6, 16):
        num = np.stack([boite(rgb[..., c] * alpha, r) for c in range(3)], -1)
        den = boite(alpha, r)[..., None] + 1e-6
        F = num / den
        bande = ((alpha > 0.002) & (alpha < 0.995))[..., None]
        out = np.where(bande, F, out)
    # SOUS la transparence aussi : les pixels invisibles prennent la couleur du produit voisin (« débord »). Sinon la
    # carte graphique, en réduisant l'image (mipmaps), mélange le blanc du studio au bord : un liseré clair revient.
    num = np.stack([boite(rgb[..., c] * alpha, 40) for c in range(3)], -1)
    loin = num / (boite(alpha, 40)[..., None] + 1e-6)
    out = np.where((alpha <= 0.002)[..., None], loin, out)
    return np.clip(out, 0, 1)


def masque_hf(src):
    """BiRefNet sur Hugging Face (espace sans quota, sur processeur, ~11 s). En local, BiRefNet prend 15 min par photo
    sur ce PC (mesuré le 08/12) : inutilisable. Jeton : secrets/huggingface.env (HF_TOKEN)."""
    import os
    from gradio_client import Client, handle_file
    c = Client("BrianCassidy/birefnet-background-removal", token=os.environ["HF_TOKEN"], verbose=False)
    w0, h0 = Image.open(src).size
    for essai in range(3):
        try:
            r = c.predict(handle_file(str(src)), "", w0, h0, "birefnet-general", False, api_name="/predict")
            break
        except Exception as e:
            print("   reprise :", str(e)[:120]); time.sleep(20)
    else:
        raise SystemExit("BiRefNet en ligne : échec")
    for p in (r if isinstance(r, (list, tuple)) else [r]):
        p = p if isinstance(p, str) else (p or {}).get("path")
        if p and Path(p).exists():
            im = Image.open(p)
            if im.mode in ("RGBA", "LA"):
                a = im.getchannel("A")
                return np.asarray(a.resize((w0, h0), Image.LANCZOS) if a.size != (w0, h0) else a, np.float32) / 255.0
    raise SystemExit("BiRefNet en ligne : pas de transparence dans la réponse")


def traiter(i, ia=False):
    liste = produits()
    nom, src, stem = liste[i]
    t0 = time.time()
    photo = Image.open(src).convert("RGB")
    # 3. le masque, par BiRefNet, sur la photo d'origine entière (jamais recadrée d'après un ancien masque)
    a0 = masque_hf(src)
    # on ne travaille que sur le produit (+ 4 % de marge) : tout le reste de la photo est du fond
    ys, xs = np.where(a0 > 0.03)
    h0, w0 = a0.shape; mg = int(0.04 * max(h0, w0))
    y0, y1, x0, x1 = max(0, ys.min() - mg), min(h0, ys.max() + mg + 1), max(0, xs.min() - mg), min(w0, xs.max() + mg + 1)
    photo = photo.crop((x0, y0, x1, y1)); a0 = a0[y0:y1, x0:x1]
    # 2. l'agrandissement : ×4 par IA (Real-ESRGAN, en local, ~6 min par produit) avec --ia ; sinon ×2 Lanczos, et c'est
    #    le BORD qui gagne (affiné ci-dessous sur l'image agrandie)
    if ia:
        sys.path.insert(0, str(ICI / "_outils"))
        from _agrandir_detoures import session, x4
        gros = x4(session(), np.asarray(photo, np.float32) / 255.0)
    else:
        g = photo.resize((photo.width * 2, photo.height * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 45, 2))
        gros = np.asarray(g, np.float32) / 255.0
    H, W = gros.shape[:2]
    # le masque porté à ×4 puis affiné sur l'image agrandie
    a = np.asarray(Image.fromarray((a0 * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255.0
    gris = gros @ np.array([0.299, 0.587, 0.114], np.float32)
    a = np.clip(guide(gris, a, r=6, eps=1e-3), 0, 1)
    # le bord resserré à 1-2 px : un bord large garde le blanc du studio (un HALO clair, vu sur le noir le 08/12)
    a = np.clip((a - 0.35) / 0.4, 0, 1); a = a * a * (3 - 2 * a)
    a = nettoyer(a)
    if re.search(r"beauty bar", nom, re.I):
        a = convexe(a)
    rgb = decontaminer(gros, a)
    # 5. recadrage serré (marge de 1 %) et sorties
    ys, xs = np.where(a > 0.02)
    mg = int(0.01 * max(H, W))
    y0, y1, x0, x1 = max(0, ys.min() - mg), min(H, ys.max() + mg + 1), max(0, xs.min() - mg), min(W, xs.max() + mg + 1)
    im = Image.fromarray((np.dstack([rgb, a])[y0:y1, x0:x1] * 255 + 0.5).astype(np.uint8), "RGBA")
    for dossier, cote in ((OUT4K, 2048), (OUTHD, 1024)):
        dossier.mkdir(exist_ok=True)
        c = im.copy(); c.thumbnail((cote, cote), Image.LANCZOS)
        tmp = dossier / (stem + ".tmp")
        c.save(tmp, "WEBP", quality=92, alpha_quality=100, method=6, exact=True)
        tmp.replace(dossier / (stem + ".webp"))
    noms = sorted(f.name for f in OUT4K.glob("*.webp") if f.stat().st_size > 0)
    (OUT4K / "liste.json").write_text(json.dumps(noms, ensure_ascii=False), encoding="utf-8")
    print(f"{i} {nom} : {photo.size} → {im.size} · {time.time() - t0:.0f} s", flush=True)


def planche():
    cases = []
    for nom, src, stem in produits():
        f = OUT4K / (stem + ".webp")
        if not f.exists():
            continue
        im = Image.open(f).convert("RGBA")
        for fond in ((255, 0, 255, 255), (18, 14, 10, 255)):
            c = Image.new("RGBA", (420, 420), fond); x = im.copy(); x.thumbnail((400, 400), Image.LANCZOS)
            c.alpha_composite(x, ((420 - x.width) // 2, (420 - x.height) // 2)); cases.append(c)
    col = 6; lig = (len(cases) + col - 1) // col
    p = Image.new("RGB", (col * 420, lig * 420), (60, 60, 60))
    for k, c in enumerate(cases):
        p.paste(c.convert("RGB"), ((k % col) * 420, (k // col) * 420))
    out = ICI / "_vues/detoures-4k.jpg"; out.parent.mkdir(exist_ok=True)
    p.save(out, quality=85); print(out)


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a or a[0] == "--liste":
        for k, (nom, src, stem) in enumerate(produits()):
            fait = "✓" if (OUT4K / (stem + ".webp")).exists() else " "
            print(f"{fait} {k:2d} {nom}  ← {src.relative_to(ICI)} {Image.open(src).size}")
    elif a[0] == "--planche":
        planche()
    else:
        # « 5 » ou « 5-9 » (une plage, un à un dans le même processus : le masque se calcule en ligne, la mémoire suffit)
        d, _, f = a[0].partition("-")
        for k in range(int(d), int(f or d) + 1):
            traiter(k, ia="--ia" in a)
