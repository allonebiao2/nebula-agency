# -*- coding: utf-8 -*-
"""Détourage HAUTE DÉFINITION des voitures de CarEasy 229 (Mongazi, 29/11 : « le détourage n'est pas bon du tout,
il faut que ce soit net et parfait », « en 4K »). Remplace detourer.py (isnet : bords déchiquetés, sol accroché).

    python _outils/detourer_hd.py <voiture>/<vue> [--refaire]   une vue
    python _outils/detourer_hd.py --tout                         les vues de site/data/flotte.json qui manquent
    python _outils/detourer_hd.py --planche                      toutes les vues sur magenta ET sur la nuit, à REGARDER

Pour chaque vue :
1. la photo aux PLAQUES FLOUTÉES (_sources/flotte-floutee/, faite par plaques.py), jamais l'original ;
2. recadrée autour de la voiture (cadre du masque isnet d'avant, plus une marge) ;
3. AGRANDIE en 2x par Real-ESRGAN x4plus (ONNX, sur le processeur, puis réduite de moitié : plus net qu'un x2
   direct). Le modèle affine la vraie photo, il n'invente pas de voiture ;
4. détourée par BiRefNet General-HR sur la carte graphique de Hugging Face (birefnet_hf.py) ;
5. masque nettoyé : la voiture et ses morceaux proches (rétroviseurs), vitres bouchées, poteaux et voisins effacés ;
6. bords DÉCONTAMINÉS (estimation du premier plan par « blur fusion », celle du dépôt BiRefNet) : aucune couleur du
   décor ne reste accrochée au contour ;
7. si la voiture touche le cadre de la photo (elle y est coupée), ce bord est fondu au lieu d'être tranché net.

Écrit assets/images/flotte/<voiture>/<vue>.webp (la source de construire.py) et deux contrôles :
_sources/_travail/controle-hd/<voiture>--<vue>.jpg (magenta | nuit)."""
import json
import os
import subprocess
import sys

os.environ.setdefault("OMP_NUM_THREADS", "3")
sys.stdout.reconfigure(encoding="utf-8", errors="replace")
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image, ImageOps  # noqa: E402

ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = lambda *p: os.path.join(ICI, "_sources", "_travail", *p)
SRC = os.path.join(ICI, "_sources", "flotte-floutee")
DET = os.path.join(ICI, "assets", "images", "flotte")
MODELE = os.path.join(os.path.expanduser("~"), ".modeles-ia", "realesrgan", "real_esrgan_x4plus-onnx-float",
                      "real_esrgan_x4plus_onnx", "real_esrgan_x4plus.onnx")
TUILE, BORD = 128, 12
# --sans-agrandir : détourage net à la définition d'origine (BiRefNet sur processeur), quand la carte graphique
# gratuite de Hugging Face est épuisée. Les fichiers de travail portent « -1x » pour ne jamais se mélanger aux 2x.
SANS_AGRANDIR = "--sans-agrandir" in sys.argv
# vues où BiRefNet garde du décor que l'ancien masque isnet avait bien laissé (planche du 30/11) : voir l'étape 4 bis
GARDE_ISNET = {"mercedes-classe-c/profil", "changan-x5-plus/avant-34-droit"}


def x4(rgb):
    """Real-ESRGAN x4plus par carrés de 128 px recouvrants (pas de couture). rgb float32 HxWx3 dans [0,1]."""
    import onnxruntime as ort
    o = ort.SessionOptions(); o.intra_op_num_threads = 3; o.enable_mem_pattern = False; o.enable_cpu_mem_arena = False
    s = ort.InferenceSession(MODELE, o, providers=["CPUExecutionProvider"])
    h, w, _ = rgb.shape
    pas = TUILE - 2 * BORD
    H = max(TUILE, ((h - 2 * BORD + pas - 1) // pas) * pas + 2 * BORD)
    W = max(TUILE, ((w - 2 * BORD + pas - 1) // pas) * pas + 2 * BORD)
    src = np.pad(rgb, ((0, H - h), (0, W - w), (0, 0)), mode="edge")
    out = np.zeros((H * 4, W * 4, 3), np.float32)
    for y in range(0, H - 2 * BORD, pas):
        for x in range(0, W - 2 * BORD, pas):
            y0, x0 = min(y, H - TUILE), min(x, W - TUILE)
            bloc = src[y0:y0 + TUILE, x0:x0 + TUILE].transpose(2, 0, 1)[None]
            r = s.run(None, {"image": np.ascontiguousarray(bloc)})[0][0].transpose(1, 2, 0)
            gy0 = 0 if y0 == 0 else BORD; gx0 = 0 if x0 == 0 else BORD
            gy1 = TUILE if y0 + TUILE >= H else TUILE - BORD; gx1 = TUILE if x0 + TUILE >= W else TUILE - BORD
            out[(y0 + gy0) * 4:(y0 + gy1) * 4, (x0 + gx0) * 4:(x0 + gx1) * 4] = r[gy0 * 4:gy1 * 4, gx0 * 4:gx1 * 4]
    return np.clip(out[:h * 4, :w * 4], 0, 1)


def agrandir_hf(crop, f_hd):
    """Real-ESRGAN x4 sur la carte graphique de Hugging Face (Nick088/Real-ESRGAN_Pytorch) : 30 s au lieu de 15 min
    sur le processeur de ce PC. Le facteur se passe en NOMBRE (en texte, le serveur plante), puis on réduit de moitié :
    plus net qu'un x2 direct (comparé sur la calandre du Range Rover le 29/11)."""
    import time
    from gradio_client import Client, handle_file
    tmp = f_hd[:-4] + "-entree.png"; crop.save(tmp)
    c = Client("Nick088/Real-ESRGAN_Pytorch", token=os.environ["HF_TOKEN"], verbose=False)
    for essai in range(3):
        try:
            r = c.predict(handle_file(tmp), 4, api_name="/predict")
            os.remove(tmp)
            return Image.open(r).convert("RGB")
        except Exception as e:
            print("   reprise (agrandissement) :", str(e)[:140], flush=True); time.sleep(20)
    sys.exit("agrandissement impossible (Hugging Face)")


def premier_plan(image, alpha, r=90):
    """Blur fusion (Forte & Pitié, repris par BiRefNet) : la couleur de la voiture, débarrassée du décor, sur le bord."""
    a = alpha[:, :, None]

    def passe(F, B, r):
        ba = cv2.blur(alpha, (r, r))[:, :, None]
        bF = cv2.blur(F * a, (r, r)) / (ba + 1e-5)
        bB = cv2.blur(B * (1 - a), (r, r)) / ((1 - ba) + 1e-5)
        return np.clip(bF + a * (image - a * bF - (1 - a) * bB), 0, 1), bB

    F, bB = passe(image, image, r)
    return passe(F, bB, 6)[0]


def une(cle, refaire=False):
    slug, vue = cle.split("/")
    f_src = os.path.join(SRC, slug, vue + ".jpg")
    if not os.path.exists(f_src):
        sys.exit(f"{cle} : pas de photo aux plaques floutées (lancer plaques.py d'abord)")
    s = "-1x" if SANS_AGRANDIR else ""
    f_hd, f_mq = T("hd", f"{slug}--{vue}{s}.jpg"), T("birefnet", f"{slug}--{vue}{s}.png")
    f_out, f_ctl = os.path.join(DET, slug, vue + ".webp"), T("controle-hd", f"{slug}--{vue}.jpg")
    for f in (f_hd, f_mq, f_out, f_ctl):
        os.makedirs(os.path.dirname(f), exist_ok=True)
    im = ImageOps.exif_transpose(Image.open(f_src)).convert("RGB")
    W0, H0 = im.size

    # 2. le cadre de la voiture, d'après l'ancien masque, plus 5 % de marge ; quels côtés touchent la photo ?
    ancien = np.asarray(Image.open(T("masques", f"{slug}--{vue}.png")).convert("L").resize((W0, H0)))
    ys, xs = np.where(ancien > 40)
    mx, my = int((xs.max() - xs.min()) * .05) + 8, int((ys.max() - ys.min()) * .05) + 8
    x0, x1 = max(0, xs.min() - mx), min(W0, xs.max() + mx)
    y0, y1 = max(0, ys.min() - my), min(H0, ys.max() + my)
    if SANS_AGRANDIR:   # la photo entière : l'ancien masque isnet ratait parfois un pare-brise, le recadrage le coupait
        x0, y0, x1, y1 = 0, 0, W0, H0

    # 3. agrandie en 2x
    if refaire or not os.path.exists(f_hd):
        if SANS_AGRANDIR:   # pas de carte graphique : la définition d'origine, l'agrandissement viendra plus tard
            im.crop((x0, y0, x1, y1)).save(f_hd, "JPEG", quality=97, subsampling=0)
        else:
            grand = agrandir_hf(im.crop((x0, y0, x1, y1)), f_hd)
            grand.resize(((x1 - x0) * 2, (y1 - y0) * 2), Image.LANCZOS).save(f_hd, "JPEG", quality=97, subsampling=0)
    hd = Image.open(f_hd).convert("RGB")

    # 4. BiRefNet sur la carte graphique de Hugging Face
    if refaire or not os.path.exists(f_mq):
        poids, reso = ("General", "1024x1024") if SANS_AGRANDIR else ("General-HR", "2048x2048")
        r = subprocess.run([sys.executable, os.path.join(ICI, "_outils", "birefnet_hf.py"), f_hd, f_mq, poids, reso],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        if r.returncode:
            sys.exit(f"{cle} : BiRefNet a échoué\n{r.stdout[-400:]}{r.stderr[-400:]}")
    a = np.asarray(Image.open(f_mq).convert("L").resize(hd.size, Image.LANCZOS)).astype(np.float32) / 255
    W, H = hd.size

    # 4 bis. garde-fou isnet (30/11), vue par vue, après lecture de la planche : sur ces vues, BiRefNet « general »
    # prend le décor COLLÉ à la voiture (palmier, mur, arbuste sur le toit) pour la voiture, alors que l'ancien masque
    # isnet l'avait laissé ET contenait toute la voiture. BiRefNet est alors borné au masque isnet élargi de ~2 px : les
    # bords fins restent les siens, le décor éloigné disparaît. ⚠️ Seulement si isnet a la voiture ENTIÈRE (le vérifier).
    if cle in GARDE_ISNET:
        g = Image.fromarray(ancien).crop((x0, y0, x1, y1)).resize((W, H), Image.LANCZOS)
        g = (np.asarray(g) > 128).astype(np.uint8)
        r = max(2, W // 300)        # 1 % laissait une frange de feuilles sur le capot : ~2 px suffisent (30/11)
        g = cv2.dilate(g, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
        a = a * np.clip(cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1), 0, 1)

    # 5. le masque nettoyé
    dur = (a > .5).astype(np.uint8)
    k = max(9, W // 90)
    dur = cv2.morphologyEx(dur, cv2.MORPH_OPEN, np.ones((1, k), np.uint8))       # poteaux, antennes de la rue
    n, lab, st, _ = cv2.connectedComponentsWithStats(dur, 8)
    if n > 1:
        g = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
        gx, gy, gw, gh = st[g, :4]
        garde = np.zeros_like(dur)
        for c in range(1, n):
            sx, sy, sw, sh, sa = st[c]
            proche = sx < gx + gw + .04 * gw and sx + sw > gx - .04 * gw and sy < gy + gh and sy + sh > gy - .04 * gh
            if c == g or (sa > .002 * st[g, cv2.CC_STAT_AREA] and proche):
                garde[lab == c] = 1
        dur = garde
    contours, _ = cv2.findContours(dur, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    plein = np.zeros_like(dur)
    cv2.drawContours(plein, contours, -1, 1, thickness=-1)                         # vitres teintées bouchées
    coeur = cv2.erode(plein, np.ones((7, 7), np.uint8)).astype(np.float32)
    zone = cv2.dilate(plein, np.ones((5, 5), np.uint8))
    alpha = np.where(zone > 0, np.maximum(a, coeur), 0).astype(np.float32)        # douceur du modèle sur le bord
    alpha[alpha < .04] = 0

    # 7. bord coupé par le cadre de la photo (d'après le NOUVEAU masque) : fondu sur 4 % au lieu d'un trait net
    touche = {"g": x0 == 0 and alpha[:, :3].max() > .5, "d": x1 == W0 and alpha[:, -3:].max() > .5,
              "h": y0 == 0 and alpha[:3, :].max() > .5, "b": y1 == H0 and alpha[-3:, :].max() > .5}
    for cote, vrai in touche.items():
        if not vrai:
            continue
        L = int((W if cote in "gd" else H) * .04)
        rampe = np.linspace(0, 1, L, dtype=np.float32) ** 1.5
        if cote == "g" and x0 == 0: alpha[:, :L] *= rampe[None, :]
        if cote == "d" and x1 == W0: alpha[:, -L:] *= rampe[::-1][None, :]
        if cote == "h" and y0 == 0: alpha[:L, :] *= rampe[:, None]
        if cote == "b" and y1 == H0: alpha[-L:, :] *= rampe[::-1][:, None]

    # 6. bords décontaminés
    img = np.asarray(hd).astype(np.float32) / 255
    F = premier_plan(img, alpha)
    ys, xs = np.where(alpha > .03)
    m = 6
    bx0, bx1, by0, by1 = max(0, xs.min() - m), min(W, xs.max() + m), max(0, ys.min() - m), min(H, ys.max() + m)
    rgba = np.dstack([(F * 255 + .5).astype(np.uint8), (alpha * 255 + .5).astype(np.uint8)])[by0:by1, bx0:bx1]
    out = Image.fromarray(rgba, "RGBA")
    out.save(f_out, "WEBP", quality=92, alpha_quality=100, method=6, exact=True)

    # contrôle : magenta | nuit
    tu = []
    for c in ((255, 0, 255), (5, 11, 22)):
        f = Image.new("RGB", out.size, c); f.paste(out, mask=out.getchannel("A")); f.thumbnail((900, 700)); tu.append(f)
    P = Image.new("RGB", (tu[0].width * 2 + 10, tu[0].height), "white"); P.paste(tu[0], (0, 0)); P.paste(tu[1], (tu[0].width + 10, 0))
    P.save(f_ctl, quality=86)
    print(f"{cle} : {out.width}x{out.height} (avant {xs.max() // 2 - xs.min() // 2} px de large)"
          f"{' · bord fondu ' + ''.join(c for c, v in touche.items() if v) if any(touche.values()) else ''}", flush=True)


def tout():
    D = json.load(open(os.path.join(ICI, "site", "data", "flotte.json"), encoding="utf-8"))
    for v in D["vehicules"]:
        for q in v["vues"]:
            cle = f"{v['slug']}/{q['nom']}"
            if os.path.exists(T("controle-hd", f"{v['slug']}--{q['nom']}.jpg")):
                continue
            # un processus par vue : onnxruntime ne rend pas sa mémoire sur un PC de 8 Go
            r = subprocess.run([sys.executable, __file__, cle] + (["--sans-agrandir"] if SANS_AGRANDIR else []), encoding="utf-8")
            if r.returncode:
                print(f"⛔ {cle} a échoué", flush=True)


def planche():
    import glob
    fs = sorted(glob.glob(T("controle-hd", "*.jpg")))
    ims = [Image.open(f) for f in fs]
    for im in ims:
        im.thumbnail((640, 260))
    P = Image.new("RGB", (650 * 3, 270 * ((len(ims) + 2) // 3)), "white")
    for i, im in enumerate(ims):
        P.paste(im, ((i % 3) * 650, (i // 3) * 270))
    P.save(T("qc", "planche-hd.jpg"), quality=80)
    print(len(ims), "vues sur", T("qc", "planche-hd.jpg"))


if "--tout" in sys.argv:
    tout()
elif "--planche" in sys.argv:
    planche()
else:
    une(next(a for a in sys.argv[1:] if not a.startswith("--")), "--refaire" in sys.argv)
