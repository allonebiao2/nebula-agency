# -*- coding: utf-8 -*-
"""PCS. · le pied gauche est le miroir du droit : ce programme relève où chaque mot est posé, pour que le site le remette à l'endroit.
    python _outils/gauche.py [id …]       écrit _outils/gauche.json : par paire, la couleur de la doublure et ses étiquettes (18 nombres chacune)
Rapide : la forme et la pose des images seulement, aucune pièce n'est dessinée."""
import json, sys, time
from pathlib import Path
import numpy as np
from scipy.interpolate import LinearNDInterpolator
sys.path.insert(0, str(Path(__file__).resolve().parent)); sys.stdout.reconfigure(encoding="utf-8")
import chaussure as K
C = Path(__file__).resolve().parents[1]; SORTIE = C / "_outils/gauche.json"; VU, DB = [], []


def image(s, im, centre, larg, angle=0., vue="cote", mat=None, ep=0., miroir=False, repere=None):
    w, h = im.size; X, Y = s.vue(vue) if repere is None else repere; c, q = np.cos(np.radians(angle)), np.sin(np.radians(angle)); x, y = X - centre[0], Y - centre[1]; u, v = (x * c + y * q) / larg, (-x * q + y * c) / larg; u = -u if miroir != (repere is None and vue == "cote" and s.cote < 0) else u
    a = np.asarray(im.convert("RGBA"))[..., 3] > 20; li, co = np.where(a.any(1))[0], np.where(a.any(0))[0]; U = max(.5 - co[0] / w, co[-1] / w - .5) + 1.5 / larg; v0, v1 = (li[0] - h / 2) / w - 1.5 / larg, (li[-1] - h / 2) / w + 1.5 / larg; b = (abs(u) < U) & (v > v0) & (v < v1)
    if b.sum() > 30: VU.append((s, (round(float(centre[1])), round(larg), im.size), b, u / U, (2 * v - v0 - v1) / (v1 - v0)))


# e = L · uv (la place dans le mot, de -1 à 1), puis uv' = T · (e, 1) + Q · (e², ef, f²) : l'autre bout du mot
def droite(A, B): M = np.c_[A, np.ones(len(A))]; k = np.linalg.lstsq(M, B, rcond=None)[0]; return k.T, np.abs(M @ k - B).max(0)


def relever(nom):
    VU.clear(); DB.clear(); f, rb = K.Chaussure.vignette, K.Chaussure.rebord; zero = lambda s: np.zeros_like(np.asarray(s.vue("cote")[0]), np.float32); T = K.Carte; garde = {k: getattr(T, k) for k in ("image", "piece", "couture", "teinte", "champ", "masque", "trous", "bruit", "dist") if hasattr(T, k)}
    T.image = image; T.piece = T.dist = lambda s, *a, **k: (zero(s), zero(s)); T.champ = T.masque = lambda s, *a, **k: zero(s)
    for k in ("couture", "teinte", "trous", "bruit"): setattr(T, k, lambda s, *a, **k: None)
    try:
        m = K.charger(nom); [setattr(m, k, lambda *a, **k: None) for k in ("confettis", "liege") if hasattr(m, k)]; s = K.Chaussure(m.M, True); R = []; vg = []; K.Chaussure.vignette = lambda s, *a, **k: vg.append(f(s, *a, **k)) or vg[-1]; K.Chaussure.rebord = lambda s, kj: DB.extend(rb(s, kj)) or DB[-4:]; s.construire(m.peindre)
    finally: K.Chaussure.vignette, K.Chaussure.rebord = f, rb; [setattr(T, k, v) for k, v in garde.items()]
    for s_, cle, b, u, v in VU:
        i, j = np.where(b); p = max(1, len(i) // 5000); i, j = i[::p], j[::p]; A = s.uvA(s_, i, j); W = np.stack([u[i, j], v[i, j]], 1); entier = W[:, 0].min() < -.4 and W[:, 0].max() > .4
        if entier: B, Z = A, W
        else:
            o = [q for q in VU if q[0] is not s_ and q[1] == cle]
            if not o: print("  !", nom, s_.nom, cle, "moitié seule", W[:, 0].min(), W[:, 0].max()); continue
            t, _, b2, u2, v2 = o[0]; i, j = np.where(b2); p = max(1, len(i) // 5000); i, j = i[::p], j[::p]; B = s.uvA(t, i, j); Z = np.stack([u2[i, j], v2[i, j]], 1)
        cible = LinearNDInterpolator(Z, B)(W * [-1, 1]); ok = np.isfinite(cible[:, 0]); L, _ = droite(A, W); E_ = A @ L[:, :2].T + L[:, 2]; M = np.c_[E_, np.ones(len(A)), E_[:, 0]**2, E_[:, 0] * E_[:, 1], E_[:, 1]**2]; D = np.linalg.lstsq(M[ok], cible[ok], rcond=None)[0]; e = np.abs(M[ok] @ D - cible[ok]).max(0); R.append(np.r_[L.ravel(), D[:3, 0], D[:3, 1], D[3:, 0], D[3:, 1]]); print(f"  {nom} {s_.nom} {cle} {'entière' if entier else 'à cheval'} : écart {np.max(e * [s.LA * 2, s.HT * 2]):.1f} px sur 3072")
    for u0, v0, u1, v1 in vg:
        sens = 1 if abs((u1 - u0) * s.LA * s.f - 897) < 8 else -1      # la semelle intérieure se lit en travers, les autres petites pièces dans leur longueur
        R.append(np.r_[[2 / (u1 - u0), 0, -(u0 + u1) / (u1 - u0), 0, 2 / (v1 - v0), -(v0 + v1) / (v1 - v0)], [sens * (u1 - u0) / 2, 0, (u0 + u1) / 2, 0, -sens * (v1 - v0) / 2, (v0 + v1) / 2], np.zeros(6)]); print("ligne", nom, "petite pièce")
    fond = min(np.nanmin(np.where(q.P[:, 1] >= y - 14, [q.P[(q.P[:, 1] >= y - 14) & (q.P[:, 1] < y + 14), 0].max() if ((q.P[:, 1] >= y - 14) & (q.P[:, 1] < y + 14)).any() else 9e9], np.nan)) for q in (DB[1], DB[3]) for y in np.linspace(q.P[:, 1].max() - 20, np.percentile(q.P[:, 1], 40), 6))
    return {"doublure": m.M["doublure"][0], "fond": round(float(fond) / 1600 - .5, 4), "mots": [[float(f"{x:.6g}") for x in r] for r in R]}


if __name__ == "__main__":
    N = sys.argv[1:] or [p["id"] for p in json.loads((C / "_outils/catalogue.json").read_text("utf-8"))["paires"] if p["id"] != "hue-man"]
    for n in N:
        t = time.time(); r = relever(n); J = json.loads(SORTIE.read_text("utf-8")) if SORTIE.exists() else {}; J[n] = r; SORTIE.write_text(json.dumps(J, ensure_ascii=False, indent=0), "utf-8"); print(f"{n} : {len(r['mots'])} étiquettes, doublure {r['doublure']}, {time.time() - t:.0f} s", flush=True)
