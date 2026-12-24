# -*- coding: utf-8 -*-
"""PCS. · LES ÉTIQUETTES TRÈS FINES : chaque étiquette, chaque logo écrit est redessiné d'après son dessin d'origine, 2 à 6 fois plus fin que
l'image de la paire (l'équivalent d'une image de 12 000 à 18 000 points), rangé dans une petite image à part que le site pose par-dessus.
    python _outils/fines.py [id …]      écrit site/assets/3d/<id>/etiquettes.webp et sa place dans _outils/fines.json, puis lancer catalogue.py
Au passage, les deux moitiés de la chaussure (tige, semelle) se recouvrent d'un poil : plus aucune fente entre elles, donc plus de points noirs.
Rapide : la forme et la pose des images seulement ; rien n'est repeint (voir gauche.py)."""
import gzip, json, struct, sys, time
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
sys.path.insert(0, str(Path(__file__).resolve().parent)); sys.stdout.reconfigure(encoding="utf-8")
import chaussure as K
C = Path(__file__).resolve().parents[1]; F32 = np.float32; SORTIE = C / "_outils/fines.json"; VU = []; FIN, W = 1200, 2048


def image(s, im, centre, larg, angle=0., vue="cote", mat=None, ep=0., miroir=False, repere=None):
    X, Y = s.vue(vue) if repere is None else repere; c, q = np.cos(np.radians(angle)), np.sin(np.radians(angle)); x, y = X - centre[0], Y - centre[1]; u, v = (x * c + y * q) / larg, (-x * q + y * c) / larg; u = -u if miroir != (repere is None and vue == "cote" and s.cote < 0) else u; VU.append((s, im, u.astype(F32), v.astype(F32), np.abs(X) < 5000))


def poses(nom):
    """les étiquettes d'une paire : où chaque point de l'image de la paire tombe dans le dessin"""
    VU.clear(); T = K.Carte; zero = lambda s: np.zeros_like(np.asarray(s.vue("cote")[0]), F32); garde = {k: getattr(T, k) for k in ("image", "piece", "couture", "teinte", "champ", "masque", "trous", "bruit", "dist", "trait", "zigzag", "ligne", "points") if hasattr(T, k)}
    T.image = image; T.piece = T.dist = T.trait = lambda s, *a, **k: (zero(s), zero(s)); T.champ = T.masque = lambda s, *a, **k: zero(s)
    for k in ("couture", "teinte", "trous", "bruit", "zigzag", "ligne", "points"): setattr(T, k, lambda s, *a, **k: None)
    vg, f0 = [], K.Chaussure.vignette; K.Chaussure.vignette = lambda s, im, larg, haut, fond, mat="lacet": vg.append((im, fond, f0(s, im, larg, haut, fond, mat))) or vg[-1][2]
    try:
        m = K.charger(nom); [setattr(m, k, lambda *a, **k: None) for k in ("confettis", "liege") if hasattr(m, k)]; s = K.Chaussure(m.M); s.pl = s.places(); s.pal = {}; s.langue_ = s.langue(); m.peindre(s)
        if any("vignette(" in Path(q.__file__).read_text("utf-8") for q in [m] + [sys.modules[n] for n in ("sk8",) if hasattr(m, n) or n in Path(m.__file__).read_text("utf-8")]) and not vg: m2 = K.Chaussure(m.M, True); m2.construire(lambda s: None); s.vign = [(x * 2, s.pl["langue"][0] + (y - m2.pl["langue"][0]) * 2, np.zeros((a.shape[0] * 2, a.shape[1] * 2, 3)), k) for x, y, a, k in getattr(m2, "vign", [])]
    finally: K.Chaussure.vignette = f0; [setattr(T, k, v) for k, v in garde.items()]
    return s, list(VU), [(im, fond, q[0], q[1], q[2].shape[1], q[2].shape[0]) for (im, fond, _), q in zip(vg, getattr(s, "vign", []))]


def fines(nom):
    s, vu, petites = poses(nom); d = C / "site/assets/3d" / nom; CO = np.asarray(Image.open(d / "couleur-hd.webp").convert("RGB"), F32) / 255; assert CO.shape[:2] == (s.HT, s.LA), (CO.shape, s.HT, s.LA); L = []
    for c, im, u, v, bon in vu:
        a = np.asarray(im.convert("RGBA"), F32) / 255; Hd, Wd = a.shape[:2]; p = a * np.dstack([a[..., 3:]] * 3 + [np.ones((Hd, Wd))]).astype(F32); dedans = bon & (np.abs(u) < .5) & (np.abs(v) < .5 * Hd / Wd); i, j = np.where(dedans)
        if len(i) < 60: continue
        g = 6; i0, i1, j0, j1 = max(0, i.min() - g), min(c.h, i.max() + g + 1), max(0, j.min() - g), min(c.w, j.max() + g + 1); z = (slice(i0, i1), slice(j0, j1)); U, V, B = np.where(bon, u, 9)[z], np.where(bon, v, 9)[z], bon[z]; h, w = U.shape
        n = dedans[z]; ec = max(1e-6, float(np.median(np.hypot(np.gradient(U, axis=1), np.gradient(U, axis=0))[n]))); k = int(np.clip(round(FIN * ec), 2, 6)); t = (w * k, h * k); G = lambda q, m=cv2.INTER_CUBIC: cv2.resize(q.astype(F32), t, interpolation=m)
        y0, inv = s.pl[c.nom]; base = CO[y0:y0 + c.h, :c.w]; base = (base[::-1] if inv else base)[z]
        poser = lambda pp, uu, vv: cv2.remap(pp, ((uu + .5) * Wd - .5).astype(F32), (vv * Wd + Hd / 2 - .5).astype(F32), cv2.INTER_LINEAR, borderValue=(0, 0, 0, 0)); flou = lambda pas_: cv2.GaussianBlur(p, (0, 0), pas_ / 2.6) if pas_ > 1.15 else p
        bas = poser(flou(Wd * ec), U, V); mb = bas[..., 3:]; net = poser(flou(Wd * ec / k), G(U), G(V)); mn = net[..., 3:]
        # le fond sous les lettres : ce qui les entoure, étendu dessous ; puis la lumière que la paire a reçue après (ombres, plis), reprise de son image
        tache = (cv2.dilate((mb[..., 0] > .02).astype(np.uint8), np.ones((5, 5), np.uint8))); plein = float((mb[..., 0] > .97).sum()) / max(1, (mb[..., 0] > .02).sum()); b8 = np.round(base * 255).astype(np.uint8); fond = cv2.inpaint(b8, tache, 5, cv2.INPAINT_TELEA).astype(F32) / 255
        voulu = bas[..., :3] + (1 - mb) * fond; ecart = np.abs(cv2.GaussianBlur(base, (0, 0), 1.2) - cv2.GaussianBlur(voulu, (0, 0), 1.2)).max(2); gain = np.clip((cv2.GaussianBlur(base.mean(2), (0, 0), 7) + .06) / (cv2.GaussianBlur(voulu.mean(2), (0, 0), 7) + .06), .6, 1.15)
        meme = cv2.GaussianBlur((cv2.GaussianBlur(np.abs(base - np.clip(voulu * gain[..., None], 0, 1)).max(2), (0, 0), 1.) < .16).astype(F32), (0, 0), 1.); dur = np.clip(G(meme * cv2.erode(B.astype(np.uint8), np.ones((3, 3), np.uint8), borderValue=1), cv2.INTER_LINEAR) * 2 - .8, 0, 1)[..., None] * np.clip(G((tache > 0).astype(F32), cv2.INTER_LINEAR), 0, 1)[..., None]
        r = np.clip(net[..., :3] + (1 - mn) * G(fond), 0, 1) * G(gain)[..., None]; r = np.clip(G(base) * (1 - dur) + r * dur, 0, 1); taux = float((dur[..., 0] > .5).mean() / max(1e-6, (G((tache > 0).astype(F32), cv2.INTER_LINEAR) > .5).mean()))
        if inv: r = r[::-1]; i0, i1 = c.h - i1, c.h - i0
        L.append((np.round(r * 255).astype(np.uint8), (j0 / s.LA, (y0 + i0) / s.HT, w / s.LA, h / s.HT), f"{c.nom} ×{k} {taux:.0%}", ))
    for im, fond, x, y, l, h in petites:      # les petites pièces imprimées (cordons, plaques) : le dessin entier, deux à trois fois plus fin
        k = 3 if l <= 620 else 2; q = Image.new("RGB", (l * k, h * k), fond); z = im.convert("RGBA").resize((l * k, h * k), Image.LANCZOS); q.paste(z, (0, 0), z); vrai = np.abs(np.asarray(q.resize((l, h), Image.BOX), F32) / 255 - CO[y:y + h, x:x + l]).mean()
        if vrai > .06: print("   ! petite pièce pas retrouvée", nom, x, y, round(float(vrai), 3)); continue
        L.append((np.asarray(q), (x / s.LA, y / s.HT, l / s.LA, h / s.HT), f"pièce ×{k} {vrai:.3f}"))
    if not L: return [], s
    L.sort(key=lambda q: -q[0].shape[0]); x = y = hr = 0; P = []
    for r, *_ in L:
        h, w = r.shape[:2]
        if x + w + 8 > W: x, y, hr = 0, y + hr + 8, 0
        P.append((x, y)); x += w + 8; hr = max(hr, h)
    H = -(-(y + hr + 8) // 4) * 4; F = np.zeros((H, W, 3), np.uint8); R = []
    for (r, q, _), (x, y) in zip(L, P): h, w = r.shape[:2]; r = np.pad(r, ((0, 8), (0, 8), (0, 0)), "edge")[:, :W - x]; F[y:y + r.shape[0], x:x + r.shape[1]] = r; R.append([round(float(e), 6) for e in (*q, (x + .5) / W, (y + .5) / H, (w - 1) / W, (h - 1) / H)])
    f = d / "etiquettes.webp"; Image.fromarray(F).save(f, quality=92, method=6); print(f"{nom} : {' · '.join(q[2] for q in L)} | {W}×{H}, {f.stat().st_size // 1024} Ko", flush=True); return R, s


def recouvrir(nom, s, px=1.1):
    """les bords des deux moitiés passent un poil l'un sur l'autre (une seule fois : la forme le note)"""
    f = C / "site/assets/3d" / nom / "forme.bin"; b = f.read_bytes(); lt = struct.unpack("<I", b[:4])[0]; t = json.loads(b[4:4 + lt])
    if t.get("bords"): return 0
    d = np.frombuffer(gzip.decompress(b[4 + lt:]), np.uint8).copy(); n = t["n"]; lire = lambda o, k: np.cumsum(d[o:o + n].astype(np.int64) + (d[o + k * n:o + (k + 1) * n].astype(np.int64) << 8)) & 65535
    z = lire(2 * n, 3); oA = n * (6 + 3 + 4); ax, ay = lire(oA, 2) / 65535, lire(oA + n, 2) / 65535; j, i = ax * s.LA - .5, ay * s.HT - .5; dz = np.zeros(n)
    for c in s.cartes + s.sem:
        y0, inv = s.pl[c.nom]; li = i - y0; li = c.h - 1 - li if inv else li; dans = (li > -.4) & (li < c.h - .6); bord = dans & ((j < .4) | (j > s.LA - 1.4))
        if "sem" not in c.nom: bord |= dans & (li > c.h - 1.4) & (j < s.jk + .5)
        dz[bord] = -c.cote * px
    z = np.clip(z + np.round(dz / 1600 / t["ech"] * 65535).astype(np.int64), 0, 65535); q = np.diff(z, prepend=0) & 65535; d[2 * n:3 * n] = q & 255; d[5 * n:6 * n] = q >> 8; t["bords"] = 1; e = json.dumps(t).encode(); f.write_bytes(struct.pack("<I", len(e)) + e + gzip.compress(d.tobytes(), 9)); return int((dz != 0).sum())


if __name__ == "__main__":
    for nom in sys.argv[1:] or [p["id"] for p in json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"] if p["id"] != "hue-man"]:
        t = time.time(); R, s = fines(nom); k = recouvrir(nom, s); J = json.loads(SORTIE.read_text("utf-8")) if SORTIE.exists() else {}; J[nom] = R; SORTIE.write_text(json.dumps(dict(sorted(J.items()))), "utf-8"); print(f"   {k} points de bord recouverts, {time.time() - t:.0f} s", flush=True)
