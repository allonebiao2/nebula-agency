"""Les photos des fiches en haute définition (13/12, Mongazi : « Les images doivent être en 4k »).

Ses photos (WhatsApp) font 810×1080 et la bougie n'en occupe qu'un tiers : la fiche montrait 364×487 pixels là où un
iPhone en demande 1 260 de haut (420 points × 3). On agrandit par IA la ZONE DU PRODUIT, SUR CE PC : Real-ESRGAN
« general x4v3 » (le plus fidèle des Real-ESRGAN, licence BSD-3), export ONNX officiel de Qualcomm, par tuiles de 128 px
recouvertes de 16 px, avec onnxruntime. Gratuit, sans quota (le ZeroGPU de Hugging Face était épuisé le 13/12), et le
même résultat à chaque fois. ⚠️ La zone est d'abord agrandie ×2 (Lanczos) AVANT l'IA : directement, l'IA réécrivait
la plus petite ligne de l'étiquette (« BOUGIES BIEN-ÊTRE » devenait « BOUHIES », en lettres nettes et fausses) ; avec des
lettres deux fois plus grosses, elle affine les traits sans en inventer. ×8 au total, ramené à ×4 avant le détourage.
Puis on refait le MÊME détourage que la fabrique (`produits.detourer`, masque recadré au
même endroit), plafonné à 1 400 px. La page sert cette version aux écrans denses seulement (`srcset`, `hd` dans
`medias.js`), la version légère reste celle des autres.

⚠️ Chaque photo agrandie se REGARDE (`--planche`) : l'IA peut inventer des lettres sur l'étiquette, et une étiquette
réécrite n'est plus SA bougie. Une photo douteuse se retire : supprimer son `-hd.webp`, puis `--medias`.

Usage : python _outils/photos_hd.py [--seule douce-vanille-03] [--max 6] [--refaire] [--planche] [--medias]
"""
import json, sys, time, urllib.request, zipfile
from pathlib import Path
import numpy as np
from PIL import Image

sys.stdout.reconfigure(encoding="utf-8")
sys.path.insert(0, str(Path(__file__).resolve().parent))
import produits as P   # noqa: E402  (la fabrique : mêmes sources, mêmes masques, même détourage)

COTE = 1400
TRAVAIL = P.ICI / "_sources" / "_travail" / "hd"
MEDIAS_JS = P.SITE / "assets" / "js" / "medias.js"
# le modèle vit HORS du dépôt, une fois pour toutes les maisons (LE MONDE en a 23 photos à refaire)
DOSSIER_MODELE = Path.home() / ".cache" / "nebula-modeles" / "real-esrgan-general-x4v3"
MODELE = DOSSIER_MODELE / "real_esrgan_general_x4v3-onnx-float" / "real_esrgan_general_x4v3_onnx" / "real_esrgan_general_x4v3.onnx"
URL_MODELE = ("https://qaihub-public-assets.s3.us-west-2.amazonaws.com/qai-hub-models/models/real_esrgan_general_x4v3/"
              "releases/v0.68.0/real_esrgan_general_x4v3-onnx-float.zip")   # lien officiel (qualcomm/Real-ESRGAN-General-x4v3)
_session = None


def session():
    global _session
    if _session is None:
        if not MODELE.exists():
            DOSSIER_MODELE.mkdir(parents=True, exist_ok=True)
            z = DOSSIER_MODELE / "modele.zip"
            print("  téléchargement du modèle (4,5 Mo)…", flush=True)
            urllib.request.urlretrieve(URL_MODELE, z)
            zipfile.ZipFile(z).extractall(DOSSIER_MODELE)
        import onnxruntime as ort
        _session = ort.InferenceSession(str(MODELE), providers=["CPUExecutionProvider"])
    return _session


def agrandir(im, T=128, M=16):
    """×4 par tuiles de T px ; les M px du bord de chaque tuile (faux : le réseau n'y voit pas autour) sont jetés et
    recouverts par la tuile voisine. Bords de l'image : miroir."""
    s = session()
    a = np.asarray(im.convert("RGB")).astype(np.float32) / 255
    H, W = a.shape[:2]
    pad = np.pad(a, ((M, M + T), (M, M + T), (0, 0)), mode="reflect")
    sortie = np.zeros((H * 4, W * 4, 3), np.float32)
    pas = T - 2 * M
    for y in range(0, H, pas):
        for x in range(0, W, pas):
            t = pad[y:y + T, x:x + T].transpose(2, 0, 1)[None]
            o = s.run(None, {"image": np.ascontiguousarray(t)})[0][0].transpose(1, 2, 0)
            h, w = min(pas, H - y) * 4, min(pas, W - x) * 4
            sortie[y * 4:y * 4 + h, x * 4:x * 4 + w] = o[M * 4:M * 4 + h, M * 4:M * 4 + w]
    return Image.fromarray((np.clip(sortie, 0, 1) * 255 + 0.5).astype(np.uint8), "RGB")


def liste():
    """(nom du produit, fichier de la fiche sans extension, photo source, vue de dessus ?) pour chaque photo de fiche."""
    for nom, q in P.BOUGIES.items():
        for i in q["galerie"]:
            yield nom, f"{nom}-{i}", P.source(f"{nom}-{i}"), i == q["dessus"]
    for nom, q in P.COFFRET.items():
        for i in q["galerie"]:
            yield nom, f"{nom}-{i}", P.source(f"{q['dossier']}-{i}"), False


def boite(mq, taille, marge=0.12):
    """La zone du produit dans la photo (pixels entiers de la photo), d'après son masque, avec de la marge."""
    m = Image.open(mq).convert("L")
    ys, xs = np.nonzero(np.asarray(m) > 12)
    sx, sy = taille[0] / m.width, taille[1] / m.height
    x0, x1, y0, y1 = xs.min() * sx, (xs.max() + 1) * sx, ys.min() * sy, (ys.max() + 1) * sy
    mx, my = marge * (x1 - x0), marge * (y1 - y0)
    return (max(0, int(x0 - mx)), max(0, int(y0 - my)), min(taille[0], int(x1 + mx + 1)), min(taille[1], int(y1 + my + 1)))


def faire(seule=None, refaire=False, maxi=99):
    TRAVAIL.mkdir(parents=True, exist_ok=True)
    faites = 0
    for nom, fiche, ph, rond in liste():
        if seule and fiche != seule:
            continue
        if faites >= maxi:
            print(f"  … arrêt après {maxi} photos : relancer pour la suite")
            break
        std = P.SORTIE / nom / f"{fiche}.webp"
        hd = std.with_name(fiche + "-hd.webp")
        if hd.exists() and not refaire:
            print(f"  = {fiche} : déjà faite")
            continue
        mq = P.masque(ph)
        if not mq:
            print(f"  · {fiche} : photo entière (sans détourage), gardée telle quelle")
            continue
        photo = Image.open(ph).convert("RGB")
        b = boite(mq, photo.size)
        grand = TRAVAIL / f"{ph.stem}-zone-x4-pre2.png"
        if not grand.exists() or refaire:
            t0 = time.time()
            z = photo.crop(b)
            g = agrandir(z.resize((z.width * 2, z.height * 2), Image.LANCZOS)).resize((z.width * 4, z.height * 4), Image.LANCZOS)
            g.save(grand)
            faites += 1
            print(f"  ↑ {fiche} : zone {z.width}×{z.height} agrandie ×2 puis par l'IA ({time.time() - t0:.0f} s)", flush=True)
        g = Image.open(grand)
        # le masque recadré EXACTEMENT au même endroit, à la taille de l'agrandissement (boîte en flottants : aucun décalage)
        m = Image.open(mq).convert("L")
        kx, ky = m.width / photo.width, m.height / photo.height
        masque_hd = TRAVAIL / f"{ph.stem}-zone-x4-masque.png"
        m.resize(g.size, Image.LANCZOS, box=(b[0] * kx, b[1] * ky, b[2] * kx, b[3] * ky)).save(masque_hd)
        im = P.detourer(grand, masque_hd, cote=COTE, rond=rond)
        s = Image.open(std)
        if im.width < s.width * 1.3:
            print(f"  · {fiche} : la version légère suffit ({s.width} px contre {im.width})")
            continue
        P.ecrire_webp(im, hd, qualite=86)
        print(f"  ✅ {fiche}-hd.webp  {im.width}×{im.height} (×{im.width / s.width:.2f})  {hd.stat().st_size // 1024} Ko")


def planche():
    """Chaque photo HD à côté de la version légère agrandie à la même taille, au CENTRE de l'étiquette, à 100 %."""
    cases = []
    for nom, fiche, ph, rond in liste():
        std = P.SORTIE / nom / f"{fiche}.webp"
        hd = std.with_name(fiche + "-hd.webp")
        if not hd.exists():
            continue
        h, s = Image.open(hd).convert("RGBA"), Image.open(std).convert("RGBA").resize(Image.open(hd).size, Image.LANCZOS)
        w = min(560, h.width)
        x0, y0 = (h.width - w) // 2, int(h.height * 0.42) - 280
        fond = Image.new("RGBA", (w, 560), (245, 244, 242, 255))
        paire = Image.new("RGB", (w * 2 + 12, 560), "white")
        paire.paste(Image.alpha_composite(fond, s.crop((x0, y0, x0 + w, y0 + 560))).convert("RGB"), (0, 0))
        paire.paste(Image.alpha_composite(fond, h.crop((x0, y0, x0 + w, y0 + 560))).convert("RGB"), (w + 12, 0))
        cases.append((fiche, paire))
    for fiche, paire in cases:
        p = P.ICI / "_sources" / "_travail" / f"planche-hd-{fiche}.jpg"
        paire.save(p, quality=90)
        print("  planche :", p)


def medias():
    """Ajoute à `medias.js` la version HD de chaque photo (même écriture que la fabrique, `produits.hd_medias`)."""
    t = MEDIAS_JS.read_text(encoding="utf-8")
    tete, corps = t.split("export const MEDIAS = ", 1)
    donnees = json.loads(corps.strip().rstrip(";"))
    for nom, m in donnees.items():
        neuf = {}
        for k, v in m.items():
            if k == "hd":
                continue
            neuf[k] = v
            if k == "photos":
                neuf.update(P.hd_medias(v))
        donnees[nom] = neuf
    MEDIAS_JS.write_text(tete + "export const MEDIAS = " + json.dumps(donnees, ensure_ascii=False, indent=2) + ";\n",
                         encoding="utf-8", newline="\n")
    n = sum(1 for m in donnees.values() for h in m.get("hd", []) if h)
    print(f"✅ medias.js : {n} photos en haute définition")


if __name__ == "__main__":
    a = sys.argv[1:]
    if "--planche" in a:
        planche()
    elif "--medias" in a:
        medias()
    else:
        faire(a[a.index("--seule") + 1] if "--seule" in a else None, "--refaire" in a, int(a[a.index("--max") + 1]) if "--max" in a else 99)
        medias()
