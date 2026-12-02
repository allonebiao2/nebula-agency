# -*- coding: utf-8 -*-
"""Prépare les médias de DANY CODE STUDIO pour le site, depuis ses originaux (_sources/, jamais dans git).

    python _outils/preparer.py logo
    python _outils/preparer.py videos [nom]          # une vidéo à la fois si le PC manque de mémoire
    python _outils/preparer.py photos [nom] [--sans-ia]
    python _outils/preparer.py planche               # planche de contrôle des photos (À REGARDER, visages compris)

Règles (décisions de Mongazi, 02/12, voir CONTEXT.md) :
- les vidéos de ses téléphones sont en HEVC (illisible dans Chrome et Firefox) : on les passe en H.264, 60 i/s au PC
  comme la source, 30 i/s et 720 px au téléphone ; aucune piste son (la musique du site joue par-dessus) ;
- les extraits TikTok portent un texte incrusté au début : on ne garde que les secondes sans texte ;
- les photos sont agrandies 4x par Real-ESRGAN (Hugging Face) puis réduites de moitié (2x, plus net qu'un 2x direct),
  et l'on REGARDE chaque visage sur la planche : l'IA invente des détails ; sans IA (--sans-ia), Lanczos + netteté.
"""
import os
import subprocess
import sys

sys.stdout.reconfigure(encoding="utf-8")
import numpy as np  # noqa: E402
from PIL import Image, ImageFilter, ImageOps  # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ICI, "_sources")
SITE = os.path.join(ICI, "site", "assets")
TRAVAIL = os.path.join(SRC, "_travail")
os.makedirs(TRAVAIL, exist_ok=True)

# les photos retenues, nommées par ce qu'elles montrent (aucun nom d'artiste inventé)
PHOTOS = {
    "30b7e980": "cadrer-mains",            # les mains qui cadrent un visage masqué : le geste « cadrer »
    "770d3a7b": "profondeur-capuche",      # premier plan flou, sujet net : la profondeur de champ
    "d901747b": "tournage-nuit",           # coulisses d'un clip de nuit, caméra cinéma au premier plan
    "31549be7": "tournage-ecran",          # l'artiste devant l'écran de contrôle
    "d9459edf": "dylan-controle",          # Dylan vérifie l'image sur son écran
    "4487261a": "boitier-dany-code",       # son boîtier marqué DANY CODE, écran retourné
    "3764dd4b": "portrait-duo-violet",     # duo au bob violet, signé « DJ »
    "3458a3d2": "portrait-lunettes",       # lunettes rouges en contre-plongée
    "d89f717b": "evenement-ong",           # caméra sur un événement d'entreprise (ONG Havre de Paix)
}
# vidéos : nom de sortie, début et fin gardés (secondes ; None = jusqu'au bout)
VIDEOS = {
    "5dbac683": ("cadrer-violet", None, None),       # 1,5 s : la caméra sous la lumière violette (boucle)
    "40cd2894": ("eclairer-tube", None, None),       # 7,75 s : tournage de nuit au tube LED
    "db4cbd88": ("tourner-nuit-violet", None, None), # 4,9 s : le clip de nuit, lumière violette
    "aef9bb74": ("tourner-nuit", None, None),        # 4,9 s : le clip de nuit, la voiture
    "3a1771a3": ("coulisses-rue", 7.6, 22.1),        # extrait TikTok : texte incrusté jusqu'à ~7 s
    "6c9a57cd": ("coulisses-skate", 4.4, 18.6),      # extrait TikTok : texte au début, carton noir à la fin
}


def source(prefixe, dossier):
    for f in os.listdir(os.path.join(SRC, dossier)):
        if f.startswith(prefixe):
            return os.path.join(SRC, dossier, f)
    sys.exit(f"introuvable : {dossier}/{prefixe}*")


def ffmpeg():
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()


def logo():
    im = Image.open(source("c24ba7a7", "photos")).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    mini = a.min(axis=2)
    fond = np.median(a[mini < 60].reshape(-1, 3), axis=0)
    print("violet du logo :", "#%02x%02x%02x" % tuple(int(x) for x in fond))
    # le blanc se sépare du violet par son canal le plus faible (le violet n'a presque pas de vert)
    alpha = np.clip((mini - 70) / 150, 0, 1)
    rgba = np.zeros(a.shape[:2] + (4,), np.uint8); rgba[..., :3] = 255; rgba[..., 3] = (alpha * 255).astype(np.uint8)
    tout = Image.fromarray(rgba)
    # le monogramme (en haut) et le nom (en bas) sont séparés par une bande vide
    lignes = (alpha > .3).sum(axis=1)
    rangs = np.where(lignes > 0)[0]
    trous = [y for y in range(rangs[0], rangs[-1]) if lignes[y] == 0]
    coupe = max(range(len(trous)), key=lambda i: 0) if trous else None
    # la plus longue suite de lignes vides
    meilleur, debut, long_ = None, None, 0
    prec = None
    for y in trous:
        if prec is None or y != prec + 1:
            debut = y
        if y - debut + 1 > long_:
            long_, meilleur = y - debut + 1, (debut, y)
        prec = y
    y_coupe = (meilleur[0] + meilleur[1]) // 2 if meilleur else int(a.shape[0] * .7)
    out = os.path.join(SITE, "images", "logo"); os.makedirs(out, exist_ok=True)
    mono = tout.crop((0, 0, tout.width, y_coupe)); mono = mono.crop(mono.getbbox())
    nom = tout.crop((0, y_coupe, tout.width, tout.height)); nom = nom.crop(nom.getbbox())
    tout = tout.crop(tout.getbbox())
    for n, i in (("logo-blanc", tout), ("monogramme", mono), ("nom", nom)):
        i.save(os.path.join(out, n + ".png"), optimize=True)
        i.save(os.path.join(out, n + ".webp"), "WEBP", lossless=True)
        print(n, i.size)
    # favicon et icône : le monogramme blanc sur le violet du logo
    v = tuple(int(x) for x in fond)
    for taille, nomf in ((512, "icone-512.png"), (180, "apple-touch.png"), (64, "favicon.png")):
        c = Image.new("RGBA", (taille, taille), v + (255,))
        m = mono.copy(); m.thumbnail((int(taille * .72), int(taille * .72)), Image.LANCZOS)
        c.alpha_composite(m, ((taille - m.width) // 2, (taille - m.height) // 2))
        c.save(os.path.join(out, nomf), optimize=True)


def videos(seule=None):
    ff = ffmpeg()
    out = os.path.join(SITE, "videos"); os.makedirs(out, exist_ok=True)
    for cle, (nom, debut, fin) in VIDEOS.items():
        if seule and seule not in (cle, nom):
            continue
        src = source(cle, "videos")
        coupe = (["-ss", str(debut)] if debut else []) + (["-to", str(fin)] if fin else [])
        commun = ["-map", "0:v:0", "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-profile:v", "high"]
        # PC : la définition et la cadence de la source (1080 × 1920, 60 i/s pour l'iPhone), netteté préservée
        subprocess.run([ff, "-v", "error", "-y", *coupe, "-i", src, *commun, "-preset", "slow", "-crf", "20",
                        "-vf", "scale='min(1080,iw)':-2:flags=lanczos", os.path.join(out, nom + ".mp4")], check=True)
        # téléphone : 720 px, 30 i/s, léger pour la 3G de Cotonou
        subprocess.run([ff, "-v", "error", "-y", *coupe, "-i", src, *commun, "-preset", "slow", "-crf", "25",
                        "-vf", "scale='min(720,iw)':-2:flags=lanczos,fps=30", os.path.join(out, nom + "-m.mp4")], check=True)
        # l'affiche (première image), affichée avant que la vidéo joue
        subprocess.run([ff, "-v", "error", "-y", *coupe, "-i", src, "-frames:v", "1", "-vf", "scale='min(1080,iw)':-2",
                        os.path.join(TRAVAIL, nom + "-affiche.png")], check=True)
        Image.open(os.path.join(TRAVAIL, nom + "-affiche.png")).save(os.path.join(out, nom + ".webp"), "WEBP", quality=86)
        tailles = [os.path.getsize(os.path.join(out, nom + s)) // 1024 for s in (".mp4", "-m.mp4", ".webp")]
        print(f"{nom} : PC {tailles[0]} Ko · téléphone {tailles[1]} Ko · affiche {tailles[2]} Ko", flush=True)


def agrandir_hf(im, tmp):
    import time
    from gradio_client import Client, handle_file
    im.save(tmp)
    c = Client("Nick088/Real-ESRGAN_Pytorch", token=os.environ["HF_TOKEN"], verbose=False)
    for essai in range(2):
        try:
            r = c.predict(handle_file(tmp), 4, api_name="/predict")
            return Image.open(r).convert("RGB")
        except Exception as e:
            print("   reprise :", str(e)[:160], flush=True); time.sleep(15)
    return None


def photos(seule=None, sans_ia=False):
    out = os.path.join(SITE, "images", "photos"); os.makedirs(out, exist_ok=True)
    for cle, nom in PHOTOS.items():
        if seule and seule not in (cle, nom):
            continue
        cible = os.path.join(out, nom + ".webp")
        if os.path.exists(cible) and not seule:
            print(nom, ": déjà faite"); continue
        im = ImageOps.exif_transpose(Image.open(source(cle, "photos"))).convert("RGB")
        w, h = im.size
        x2 = None if sans_ia else agrandir_hf(im, os.path.join(TRAVAIL, nom + "-entree.png"))
        if x2 is not None:
            x2 = x2.resize((w * 2, h * 2), Image.LANCZOS); methode = "Real-ESRGAN x4 puis /2"
        else:
            x2 = im.resize((w * 2, h * 2), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 60, 2)); methode = "Lanczos 2x"
        x2.save(cible, "WEBP", quality=90, method=6)
        for suf, cote, q in (("-t", 2048, 88), ("-m", 1080, 84)):           # textures 3D (PC 4K) et téléphone
            m = x2.copy(); m.thumbnail((cote, cote), Image.LANCZOS); m.save(os.path.join(out, nom + suf + ".webp"), "WEBP", quality=q, method=6)
        im.save(os.path.join(TRAVAIL, nom + "-1x.png"))
        print(f"{nom} : {w}×{h} → {x2.width}×{x2.height} ({methode}), {os.path.getsize(cible) // 1024} Ko", flush=True)


def planche():
    """Le même détail (le centre de l'image, là où sont les visages) en source et en agrandi, côte à côte."""
    out = os.path.join(SITE, "images", "photos")
    cases = []
    for nom in PHOTOS.values():
        f = os.path.join(out, nom + ".webp")
        if not os.path.exists(f):
            continue
        g = Image.open(f); s = Image.open(os.path.join(TRAVAIL, nom + "-1x.png"))
        cx, cy = s.width // 2, int(s.height * .42); r = min(s.width, s.height) // 5
        a = s.crop((cx - r, cy - r, cx + r, cy + r)).resize((420, 420), Image.LANCZOS)
        b = g.crop((2 * (cx - r), 2 * (cy - r), 2 * (cx + r), 2 * (cy + r))).resize((420, 420), Image.LANCZOS)
        case = Image.new("RGB", (850, 430), (20, 12, 40)); case.paste(a, (0, 5)); case.paste(b, (430, 5)); cases.append(case)
    pl = Image.new("RGB", (1700, 430 * ((len(cases) + 1) // 2)), (20, 12, 40))
    for i, c in enumerate(cases):
        pl.paste(c, ((i % 2) * 850, (i // 2) * 430))
    f = os.path.join(TRAVAIL, "planche-photos.jpg"); pl.save(f, quality=82); print(f)


if __name__ == "__main__":
    a = sys.argv[1:]
    quoi = a[0] if a else ""
    seule = a[1] if len(a) > 1 and not a[1].startswith("--") else None
    if quoi == "logo": logo()
    elif quoi == "videos": videos(seule)
    elif quoi == "photos": photos(seule, "--sans-ia" in a)
    elif quoi == "planche": planche()
    else: sys.exit(__doc__)
