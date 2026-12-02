"""Les photos des pièces en haute définition pour le salon 3D (G1, Mongazi 2026-12-02 : « l'affiche ou l'image visible
en qualité maximale, 4K, même sans cliquer on voit la robe de manière super belle »).

Les photos de la vitrine font 950 px de haut (760 pour les dos) et les originaux n'ont pas été gardés : on les agrandit
par IA (Real-ESRGAN x4, Hugging Face, même chemin que les photos de DANY CODE), puis on les ramène à 2048 px de haut
(Lanczos). Si le quota gratuit est épuisé : Lanczos x2,16 + accentuation légère, noté « lanczos » dans le manifeste pour
être refait plus tard (`--refaire-lanczos`).

Le salon charge ces versions À LA DEMANDE, quand on s'approche d'une pièce (lieu.js, `hd`), jamais au premier écran.

Usage : python monde/_outils/photos_hd.py [--max N] [--sans-jeton] [--seule piece-xxx.webp] [--sans-ia] [--refaire-lanczos]
→ monde/lieux/hillary-m-styl/img-hd/<nom>.webp + manifeste.json   (ignoré par git, comme img/)
"""
import json, os, sys, time
sys.stdout.reconfigure(encoding="utf-8")
from PIL import Image, ImageFilter

ICI = os.path.dirname(os.path.abspath(__file__))
LIEU = os.path.join(ICI, "..", "lieux", "hillary-m-styl")
SRC, DST = os.path.join(LIEU, "img"), os.path.join(LIEU, "img-hd")
TRAVAIL = os.path.join(os.environ.get("TEMP", "."), "monde-photos-hd")
HAUT = 2048


def cle_hf():
    if os.environ.get("HF_TOKEN"):
        return os.environ["HF_TOKEN"]
    f = os.path.join(ICI, "..", "..", "secrets", "huggingface.env")
    for l in open(f, encoding="utf-8"):
        if "=" in l and not l.startswith("#"):
            k, v = l.strip().split("=", 1)
            if k.strip() in ("HF_TOKEN", "HUGGINGFACE_TOKEN", "HUGGING_FACE_HUB_TOKEN"):
                return v.strip().strip('"')
    return None


def agrandir_ia(im, tmp, client):
    from gradio_client import handle_file
    im.save(tmp)
    for essai in range(2):
        try:
            r = client.predict(handle_file(tmp), 4, api_name="/predict")
            return Image.open(r).convert("RGB")
        except Exception as e:
            m = str(e)
            print("   reprise :", m[:160], flush=True)
            if "quota" in m.lower() or "exceeded" in m.lower():
                return "quota"
            time.sleep(12)
    return None


def recoller_alpha():
    """Rend leur détourage aux versions HD faites sans lui (les 26 du 2026-12-02, avant ce correctif)."""
    for nom in sorted(os.listdir(DST)):
        if not nom.startswith("piece-"):
            continue
        src = Image.open(os.path.join(SRC, nom))
        if src.mode != "RGBA":
            continue
        hd = Image.open(os.path.join(DST, nom)).convert("RGB").convert("RGBA")
        hd.putalpha(src.getchannel("A").resize(hd.size, Image.LANCZOS))
        hd.save(os.path.join(DST, nom), "WEBP", quality=88, method=6)
        print(nom, "détourage recollé")


def logo_mur():
    """Le logo du mur du fond, nettoyé (2026-12-02) : le fichier d'origine porte une ombre GRISE baveuse autour de « H.M.S »
    (vue dans le salon comme une tache autour des lettres). Les gris clairs deviennent transparents, les gris foncés noirs ;
    le magenta ne bouge pas. → img-hd/logo-mur.png"""
    import numpy as np
    im = np.asarray(Image.open(os.path.join(SRC, "logo.png")).convert("RGBA")).astype(float)
    rgb, a = im[..., :3], im[..., 3]
    lum, sat = rgb.mean(2), rgb.max(2) - rgb.min(2)
    gris = sat < 40
    garde = np.clip((105 - lum) / 45, 0, 1)
    a2 = np.where(gris, a * garde, a)
    rgb2 = np.where(gris[..., None], np.array([24, 18, 20], float), rgb)
    out = np.dstack([rgb2, a2]).clip(0, 255).astype("uint8")
    os.makedirs(DST, exist_ok=True)
    Image.fromarray(out, "RGBA").save(os.path.join(DST, "logo-mur.png"), optimize=True)
    print("logo-mur.png :", int((a > 10).sum()), "→", int((a2 > 10).sum()), "pixels visibles")


def main():
    if "--logo" in sys.argv:
        return logo_mur()
    if "--recoller-alpha" in sys.argv:
        return recoller_alpha()
    a = sys.argv[1:]
    maxi = int(a[a.index("--max") + 1]) if "--max" in a else 99
    seule = a[a.index("--seule") + 1] if "--seule" in a else None
    sans_ia, refaire = "--sans-ia" in a, "--refaire-lanczos" in a
    os.makedirs(DST, exist_ok=True); os.makedirs(TRAVAIL, exist_ok=True)
    fm = os.path.join(DST, "manifeste.json")
    manif = json.load(open(fm, encoding="utf-8")) if os.path.exists(fm) else {}
    client = None
    faits = 0
    for nom in sorted(os.listdir(SRC)):
        if not nom.startswith("piece-") or (seule and nom != seule):
            continue
        cible = os.path.join(DST, nom)
        if os.path.exists(cible) and not seule and not (refaire and manif.get(nom, {}).get("methode") == "lanczos"):
            continue
        if faits >= maxi:
            break
        brut = Image.open(os.path.join(SRC, nom))
        alpha = brut.getchannel("A") if brut.mode == "RGBA" else None   # ⚠️ les pièces sont DÉTOURÉES : sans l'alpha, le fond devient noir
        im = brut.convert("RGB")
        w, h = im.size
        grand = None
        if not sans_ia:
            if client is None:
                from gradio_client import Client
                client = Client("Nick088/Real-ESRGAN_Pytorch", token=None if "--sans-jeton" in a else cle_hf(), verbose=False)
            grand = agrandir_ia(im, os.path.join(TRAVAIL, nom.replace(".webp", ".png")), client)
            if grand == "quota":
                print("⛔ quota gratuit épuisé : la suite en Lanczos (--sans-ia), à refaire par --refaire-lanczos", flush=True)
                sans_ia, grand = True, None
        if grand is not None:
            methode = "Real-ESRGAN x4"
        else:
            grand = im.resize((round(w * HAUT / h), HAUT), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.1, 55, 2))
            methode = "lanczos"
        if grand.height != HAUT:
            grand = grand.resize((round(grand.width * HAUT / grand.height), HAUT), Image.LANCZOS)
        if alpha is not None:
            grand = grand.convert("RGBA"); grand.putalpha(alpha.resize(grand.size, Image.LANCZOS))
        grand.save(cible, "WEBP", quality=88, method=6)
        manif[nom] = {"methode": methode, "source": [w, h], "hd": list(grand.size), "ko": os.path.getsize(cible) // 1024}
        json.dump(manif, open(fm, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        faits += 1
        print(f"{nom} : {w}×{h} → {grand.width}×{grand.height} ({methode}), {manif[nom]['ko']} Ko", flush=True)
    reste = [n for n in os.listdir(SRC) if n.startswith("piece-") and not os.path.exists(os.path.join(DST, n))]
    print(f"faites : {faits} · restantes : {len(reste)} · en Lanczos : {sum(1 for v in manif.values() if v['methode'] == 'lanczos')}")


if __name__ == "__main__":
    main()
