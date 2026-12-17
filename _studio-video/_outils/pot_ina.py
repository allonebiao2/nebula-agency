# -*- coding: utf-8 -*-
"""Vidéo B « LE POT QUI RESTE » (TikTok NEBULA, 2026-12-17) : le minutage et le son.

Le Baume Pailleté (9 000 F, boutique 3D INA) parle, dans une boîte de dialogue de jeu vidéo.
Script et entonnoirs : src/tiktok-ina-b/SCRIPT.md.

    python _outils/pot_ina.py            # avec la voix si elle est là, sinon minutage ESTIMÉ depuis le texte
    python _outils/pot_ina.py --estime   # force l'estimation (monter et regarder les planches avant la voix)

Lit (si présents) :
  public/tiktok-ina-b/voix-pot.mp3        la voix du pot (Alimata, ElevenLabs, sur le compte de Mongazi)
  public/tiktok-ina-b/voix-pot-mots.json  ses mots horodatés (Whisper : [{"m","d","f"}])
  public/tiktok-ina-b/musique.mp3         la musique (Pixabay, sans Content ID), et MUSIQUE_DROP ci-dessous
Écrit :
  src/tiktok-ina-b/minutage.json          événements, pages du dialogue, enveloppe de la voix, bruitages
  public/tiktok-ina-b/mix-pot.wav         le son final à -14 LUFS (seulement quand la voix est là)

Les bruitages de jeu (bulle, succès, vitre, pouf, souffle du zoom, paillettes) sont SYNTHÉTISÉS ici :
aucune licence, aucun téléchargement. Les autres sont les nôtres (public/malettre-minuit, public/tiktok-hillary).
"""
import difflib
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

import numpy as np

STUDIO = Path(__file__).resolve().parents[1]
PUB = STUDIO / "public" / "tiktok-ina-b"
SRC = STUDIO / "src" / "tiktok-ina-b"
SR = 48000
FPS = 30
# LE MIXAGE SE RÈGLE EN SONIE, LA VOIX FAIT RÉFÉRENCE (17/12 : « j'arrive pas à entendre ce que dit la fille ») :
# normalisées en crête, la musique amapiano (très compressée) sonnait aussi fort que la voix sous la parole.
VOIX_LUFS = -16.0        # la voix, après égalisation, nivellement par phrase et compression
MUSIQUE_LUFS = -22.0     # la musique pleine : 6 LU sous la voix ; elle descend encore de DUCK_MUSIQUE quand la voix parle
DUCK_MUSIQUE = 6.0       # sous la parole, les GRAVES de la musique (< 250 Hz : la basse, l'énergie) ne baissent que de 6 dB…
DUCK_MUSIQUE_VOIX = 14.0 # … et tout ce qui sonne dans la bande de la voix baisse de 14 dB (ducking en deux bandes)
COUPURE_GRAVES = 250.0
DUCK_SOUFFLES = 10.0     # tout bruitage qui sonne dans la bande de la parole (souffles, fouets, vitre, clics, MAIS AUSSI
                         # cloches, succès, bulles : mesuré, les « ding » de « manque juste un rayon » la couvraient)
DUCK_ACCENTS = 3.0       # seuls les coups sourds (graves) passent presque entiers : ils ne masquent pas les syllabes
ACCENTS = {"impact", "sac"}  # la porte et le saut, larges, ont rejoint les souffles (mesuré : ils couvraient « Entre » et « Moi »)
VOIX_FILTRE = "highpass=f=85,equalizer=f=250:t=q:w=1.2:g=-2.5,equalizer=f=3200:t=q:w=1.1:g=3.5"
MUSIQUE_FILTRE = "highpass=f=35,equalizer=f=1100:t=q:w=1.2:g=-2.5,equalizer=f=2600:t=q:w=1.0:g=-5"
COMPRESSEUR = "acompressor=threshold=-24dB:ratio=3:attack=5:release=120:makeup=1"
MUSIQUE_DROP = 17.5  # « Unlock Me » (kontraa) : la basse entre à 17,52 s, posée sur « Moi, je reste »

# ---------- 1. le texte : une ligne = une page de la boîte de dialogue ; mot{clé} = un événement ----------
PAGES = [
    "Un statut{statut}, ça dure vingt-quatre{h24} heures{heures}…",
    "Moi{moi1}, je reste{reste}.",
    "Mes cousins{cousins} vivent dans des statuts{statuts}.",
    "Une photo{photo} floue. « C'est combien{combien} ? »… et pouf{pouf} ! Disparus{disparus}.",
    "Moi{moi2}, j'ai déménagé{demenage}. J'ai un rayon{rayon}.",
    "Tu veux voir{voir} où{ou} ?",
    "Dans un téléphone{telephone}. À Cotonou{cotonou}. Au Bénin{benin}. On me voit{voit} de partout{partout} !",
    "Entre{entre}. Tourne-moi{tourne}. Panier{panier}.",
    "Et le message{message} WhatsApp s'écrit tout seul{seul}.",
    "Mes cousins{cousins2} ne sont pas moins beaux{beaux} que moi.",
    "Il leur manque{manque} juste un rayon{rayon2}.",
    "Tu vends{vends} quelque chose{chose} ?",
    "Écris{ecris} « BOUTIQUE{boutique} » en commentaire{commentaire}.",
    "Et souviens-toi{souviens}…",
]
# le même texte pour ElevenLabs (Alimata, v4), avec ses balises de jeu
TEXTE_VOIX = """[playful] Un statut, ça dure vingt-quatre heures... Moi, je reste.
Mes cousins vivent dans des statuts. Une photo floue. « C'est combien ? »... et pouf ! Disparus.
[proud] Moi, j'ai déménagé. J'ai un rayon. [curious] Tu veux voir où ?
[excited] Dans un téléphone. À Cotonou. Au Bénin. On me voit de partout !
Entre. Tourne-moi. Panier. Et le message WhatsApp s'écrit tout seul.
[softly] Mes cousins ne sont pas moins beaux que moi. Il leur manque juste un rayon.
[warmly] Tu vends quelque chose ? Écris « BOUTIQUE » en commentaire.
[whispers] Et souviens-toi..."""


def lire_pages():
    pages = []
    for p in PAGES:
        mots = []
        for brut in p.split():
            m = re.match(r"^(.*?)\{(\w+)\}(.*)$", brut)
            if m:
                mots.append({"m": m.group(1) + m.group(3), "cle": m.group(2)})
            else:
                mots.append({"m": brut, "cle": None})
        # les guillemets seuls se collent au mot voisin (« BOUTIQUE » s'écrit en un bloc)
        net = []
        for w in mots:
            if w["m"] in ("«",) and True:
                w["colle_suivant"] = True
            net.append(w)
        pages.append(net)
    return pages


def norme(t):
    t = unicodedata.normalize("NFD", t.lower())
    t = "".join(c for c in t if unicodedata.category(c) != "Mn")
    return re.sub(r"[^a-z0-9]", "", t)


def syllabes(m):
    v = re.findall(r"[aeiouyàâäéèêëîïôöùûü]+", m.lower())
    n = max(1, len(v))
    if m.lower().rstrip(".,!?…»").endswith("e") and n > 1:
        n -= 1  # le e muet de la fin
    return n


def estimer(pages):
    """Un minutage plausible à partir du texte seul (débit d'Alimata v4 à 1,08 environ)."""
    t = 0.12
    for pg in pages:
        for w in pg:
            m = w["m"]
            if not norme(m):  # un guillemet seul
                w["d"] = w["f"] = round(t, 3)
                continue
            if norme(m) == "vingtquatre":
                dur = 0.52
            else:
                dur = 0.06 + 0.155 * syllabes(m)
            w["d"], w["f"] = round(t, 3), round(t + dur, 3)
            t += dur + 0.02
            if m.endswith("…") or m.endswith("..."):
                t += 0.55
            elif m[-1:] in ".!":
                t += 0.34
            elif m[-1:] in "?":
                t += 0.40
            elif m[-1:] in ",»":
                t += 0.14
        t += 0.06
    return t


def caler(pages, mots_whisper):
    """Pose les temps de Whisper sur les mots du texte (alignement souple : Whisper coupe et recolle autrement)."""
    a = [(i, j, norme(w["m"])) for i, pg in enumerate(pages) for j, w in enumerate(pg)]
    a = [x for x in a if x[2]]
    b = [norme(w["m"]) for w in mots_whisper]
    sm = difflib.SequenceMatcher(a=[x[2] for x in a], b=b, autojunk=False)
    pose = {}
    for bloc in sm.get_opcodes():
        tag, i1, i2, j1, j2 = bloc
        if tag == "equal":
            for k in range(i2 - i1):
                pose[i1 + k] = (mots_whisper[j1 + k]["d"], mots_whisper[j1 + k]["f"])
        elif tag == "replace":  # « 24 » contre « vingt-quatre », mots coupés : on répartit le bloc
            d, f = mots_whisper[j1]["d"], mots_whisper[j2 - 1]["f"]
            n = i2 - i1
            for k in range(n):
                pose[i1 + k] = (d + (f - d) * k / n, d + (f - d) * (k + 1) / n)
    # les mots sans temps : entre leurs voisins
    connus = sorted(pose)
    for k in range(len(a)):
        if k not in pose:
            av = max([c for c in connus if c < k], default=None)
            ap = min([c for c in connus if c > k], default=None)
            d = pose[av][1] if av is not None else 0.0
            f = pose[ap][0] if ap is not None else d + 0.3
            pose[k] = (d, max(d + 0.05, f))
    for k, (i, j, _) in enumerate(a):
        pages[i][j]["d"], pages[i][j]["f"] = round(pose[k][0], 3), round(pose[k][1], 3)
    for pg in pages:  # la ponctuation seule : « ( prennent le mot suivant, ? ! » … le mot d'avant
        for j, w in enumerate(pg):
            if "d" not in w:
                suiv = next((x for x in pg[j + 1:] if "d" in x), None)
                prec = pg[j - 1] if j > 0 else None
                n = suiv if (w["m"][:1] in "«(" or prec is None) and suiv else prec
                w["d"] = w["f"] = n["f"] if n is prec else n["d"]
    return pages[-1][-1]["f"]


def lire(f, filtre=None):
    cmd = ["ffmpeg", "-v", "error", "-i", str(f)]
    if filtre:
        cmd += ["-af", filtre]
    cmd += ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()


def norm(x, pic_db=-3.0):
    p = float(np.abs(x).max()) or 1.0
    return x * (10 ** (pic_db / 20) / p)


def db(v):
    return 10 ** (v / 20)


def filtrer(x, filtre):
    """Passe un signal stéréo dans une chaîne de filtres ffmpeg, sans décalage (filtres causals)."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", filtre,
                        "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], input=x.astype(np.float32).tobytes(),
                       capture_output=True, check=True)
    y = np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()
    return y[: len(x)] if len(y) >= len(x) else np.concatenate([y, np.zeros((len(x) - len(y), 2), np.float32)])


def lufs(x):
    """Sonie intégrée (LUFS), mesurée par ffmpeg (EBU R128)."""
    r = subprocess.run(["ffmpeg", "-hide_banner", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128",
                        "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True)
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r.stderr.decode("utf-8", "replace"))[-1])


def niveler(x, pages, bas=-4.0, haut=9.0):
    """Chaque phrase au même niveau (le chuchotement remonte) : un gain par page de dialogue, fondus de 80 ms.
    Le niveau d'une page ne compte que ses instants parlés (trames de 20 ms à moins de 30 dB de sa plus forte)."""
    niveaux = []
    w = int(0.02 * SR)
    for pg in pages:
        seg = x[int(pg[0]["d"] * SR): int(pg[-1]["f"] * SR)].mean(1)
        n = len(seg) // w
        if n < 3:
            niveaux.append(None)
            continue
        p = (seg[: n * w].reshape(n, w) ** 2).mean(1)
        actif = p[p > p.max() * 1e-3]
        niveaux.append(10 * np.log10(actif.mean() + 1e-12))
    ref = float(np.median([v for v in niveaux if v is not None]))
    gains = [float(np.clip(ref - v, bas, haut)) if v is not None else 0.0 for v in niveaux]
    tx, gy = [0.0], [gains[0]]
    for k in range(len(pages) - 1):
        m = (pages[k][-1]["f"] + pages[k + 1][0]["d"]) / 2
        tx += [m - 0.04, m + 0.04]
        gy += [gains[k], gains[k + 1]]
    tx.append(len(x) / SR)
    gy.append(gains[-1])
    g = np.interp(np.arange(len(x)) / SR, tx, gy)
    return (x * db(g)[:, None]).astype(np.float32), gains


def separer_graves(x, fc=COUPURE_GRAVES, large=60.0):
    """Coupe un signal en graves + reste, sans phase (FFT) : graves + reste = le signal exact."""
    X = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    gain = np.clip((fc + large - f) / (2 * large), 0, 1)
    gain = 0.5 - 0.5 * np.cos(np.pi * gain)
    graves = np.fft.irfft(X * gain[:, None], n=len(x), axis=0).astype(np.float32)
    return graves, (x - graves).astype(np.float32)


def clarte(voix, fond):
    """L'écart voix / fond dans la bande de la parole (300-4 000 Hz), par fenêtres de 50 ms, là où la voix parle.
    Renvoie la médiane, les 10 % les pires (dB) et la part des instants sous +6 dB."""
    v, b = voix.mean(1), fond.mean(1)
    w = int(0.05 * SR)
    n = min(len(v), len(b)) // w
    fen = np.hanning(w)
    V = np.fft.rfft(v[: n * w].reshape(n, w) * fen, axis=1)
    B = np.fft.rfft(b[: n * w].reshape(n, w) * fen, axis=1)
    fq = np.fft.rfftfreq(w, 1 / SR)
    k = (fq >= 300) & (fq <= 4000)
    ev = (np.abs(V[:, k]) ** 2).sum(1)
    eb = (np.abs(B[:, k]) ** 2).sum(1) + 1e-12
    parle = ev > np.percentile(ev, 95) * 10 ** (-25 / 10)
    r = 10 * np.log10(ev[parle] / eb[parle])
    temps = (np.nonzero(parle)[0] + 0.5) * w / SR
    pires = sorted({round(float(x), 1) for x in temps[r < 3]})
    return float(np.median(r)), float(np.percentile(r, 10)), float(100 * np.mean(r < 6)), pires


# ---------- 2. les bruitages synthétisés (tous les nôtres) ----------
RNG = np.random.default_rng(17122026)


def _t(d):
    return np.arange(int(d * SR)) / SR


def stereo(m, large=0.0):
    m = m.astype(np.float32)
    if large:
        d = int(0.0007 * SR)
        g = np.concatenate([np.zeros(d, np.float32), m[:-d]])
        return np.stack([m * (1 - large / 2) + g * large / 2, m], 1)
    return np.stack([m, m], 1)


def passe_bas(x, fc):
    """Filtre passe-bas à une pôle, coupure fixe ou variable (tableau)."""
    fc = np.broadcast_to(np.asarray(fc, np.float64), x.shape)
    a = np.exp(-2 * np.pi * fc / SR)
    y = np.empty_like(x)
    s = 0.0
    for i in range(len(x)):
        s = (1 - a[i]) * x[i] + a[i] * s
        y[i] = s
    return y


def s_souffle(d=0.55, f0=500, f1=5200, monte=True):
    n = int(d * SR)
    t = np.linspace(0, 1, n)
    fc = f0 * (f1 / f0) ** (t if monte else 1 - t)
    x = RNG.standard_normal(n)
    y = passe_bas(x, fc) - passe_bas(x, fc * 0.25)
    env = np.sin(np.pi * t) ** 1.6
    return stereo(y * env, 0.6)


def s_succes():
    notes = [1046.5, 1318.5, 1568.0, 2093.0]
    out = np.zeros(int(0.62 * SR))
    for k, f in enumerate(notes):
        t = _t(0.30)
        x = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * 2 * f * t) + 0.15 * np.sin(2 * np.pi * 3 * f * t))
        x *= np.exp(-t * 11) * np.minimum(1, t / 0.004)
        i = int(k * 0.075 * SR)
        out[i:i + len(x)] += x[: len(out) - i]
    return stereo(out, 0.4)


def s_ding(f=1318.5, d=0.9):
    t = _t(d)
    x = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * 2.76 * f * t) * np.exp(-t * 6)
    return stereo(x * np.exp(-t * 4.5) * np.minimum(1, t / 0.003), 0.3)


def s_vitre():
    d = 0.9
    t = _t(d)
    x = RNG.standard_normal(len(t)) * np.exp(-t * 60)
    x = x - passe_bas(x, 2500)
    for _ in range(16):
        f = RNG.uniform(2800, 9000)
        t0 = RNG.uniform(0, 0.25)
        k = (t >= t0)
        x[k] += 0.35 * np.sin(2 * np.pi * f * (t[k] - t0)) * np.exp(-(t[k] - t0) * RNG.uniform(9, 20))
    x += 0.9 * np.sin(2 * np.pi * 70 * t) * np.exp(-t * 22)
    return stereo(x, 0.8)


def s_pouf():
    d = 0.32
    t = _t(d)
    n = passe_bas(RNG.standard_normal(len(t)), 1400) * np.exp(-t * 16) * np.minimum(1, t / 0.006)
    f = 420 * np.exp(-t * 7) + 110
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
    return stereo(n * 2.2 + s * 0.6, 0.5)


def s_bulle(f=660):
    t = _t(0.09)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return stereo(passe_bas(x * np.exp(-t * 38), 5000), 0.2)


def s_paillettes(d=0.7, n=14):
    out = np.zeros(int(d * SR))
    for _ in range(n):
        f = RNG.uniform(4200, 9500)
        t0 = RNG.uniform(0, d - 0.12)
        t = _t(0.12)
        x = np.sin(2 * np.pi * f * t) * np.exp(-t * 45)
        i = int(t0 * SR)
        out[i:i + len(x)] += x * RNG.uniform(0.3, 1)
    return stereo(out, 0.9)


def s_saut():
    t = _t(0.22)
    f = 300 + 900 * t / 0.22
    return stereo(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9) * np.minimum(1, t / 0.005), 0.2)


def s_impact():
    t = _t(0.7)
    x = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-t * 18)) / SR) * np.exp(-t * 5.5)
    x += passe_bas(RNG.standard_normal(len(t)), 900) * np.exp(-t * 30) * 1.5
    return stereo(x, 0.3)


def construire():
    sys.stdout.reconfigure(encoding="utf-8")
    estime = "--estime" in sys.argv or not (PUB / "voix-pot.mp3").exists() or not (PUB / "voix-pot-mots.json").exists()
    pages = lire_pages()
    if estime:
        fin_voix = estimer(pages)
        print("⚠️  minutage ESTIMÉ (pas encore de voix) : les planches se regardent, le son attend la voix")
    else:
        fin_voix = caler(pages, json.load(open(PUB / "voix-pot-mots.json", encoding="utf-8")))
    duree = round(fin_voix + 0.75, 2)

    ev = {}
    for pg in pages:
        for w in pg:
            if w["cle"]:
                ev[w["cle"]] = w["d"]
                ev[w["cle"] + "_f"] = w["f"]
    ev["fin"] = duree
    pages_json = [{"d": pg[0]["d"], "f": pg[-1]["f"], "mots": [{"m": w["m"], "d": w["d"], "f": w["f"]} for w in pg]} for pg in pages]

    # l'enveloppe de la voix (30 valeurs par seconde) : le pot « parle » avec elle
    n_img = int(round(duree * FPS)) + 1
    if estime:
        env = np.zeros(n_img)
        for pg in pages:
            for w in pg:
                a, b = int(w["d"] * FPS), int(w["f"] * FPS) + 1
                k = np.arange(a, min(b, n_img))
                env[k] = 0.55 + 0.45 * np.abs(np.sin((k - a) * np.pi / max(1, (b - a) / max(1, syllabes(w["m"])))))
    else:
        v = lire(PUB / "voix-pot.mp3").mean(1)
        pas = SR // FPS
        m = len(v) // pas
        rms = np.sqrt((v[: m * pas].reshape(m, pas) ** 2).mean(1))
        env = np.zeros(n_img)
        env[: min(m, n_img)] = rms[: min(m, n_img)]
        env = env / (np.percentile(env[env > 0], 97) if (env > 0).any() else 1)
    env = np.clip(env, 0, 1)

    # ---------- 3. les bruitages, posés sur les événements ----------
    MM = STUDIO / "public" / "malettre-minuit"
    HMS = STUDIO / "public" / "tiktok-hillary"
    S = {
        "souffle_monte": s_souffle(), "souffle_vite": s_souffle(0.35, 700, 7000), "succes": s_succes(), "ding": s_ding(),
        "vitre": s_vitre(), "pouf": s_pouf(), "bulle": s_bulle(), "bulle2": s_bulle(880), "paillettes": s_paillettes(),
        "saut": s_saut(), "impact": s_impact(), "descente": s_souffle(0.9, 6000, 400, monte=False),
    }
    for k, p in {"pop": MM / "pop.wav", "swish": MM / "swish.wav", "notif": MM / "notif.wav", "clic": MM / "clic.wav",
                 "tin": MM / "tin.wav", "etoiles": MM / "etoiles.wav", "coeur": MM / "coeur.wav",
                 "porte": HMS / "porte-ouvre.mp3", "sac": HMS / "sac-1.mp3"}.items():
        if p.exists():
            S[k] = lire(p)
    S = {k: norm(v) for k, v in S.items()}
    SFX = []

    def sfx(nom, t, gain=0.0):
        if nom in S and 0 <= t < duree:
            SFX.append((nom, round(t, 3), gain))

    E = ev
    sfx("paillettes", 0.05, -10)
    sfx("vitre", E["moi1"] - 0.05, -2)
    sfx("saut", E["moi1"] + 0.02, -6)
    sfx("impact", E["reste"], -4)
    sfx("bulle", E["reste"] + 0.25, -8)                   # la boîte de dialogue s'ouvre
    sfx("swish", E["cousins"] - 0.1, -6)
    for k in range(5):
        sfx("notif", E["combien"] - 0.15 + k * 0.11, -9)   # « c'est combien ? » en rafale
    for k in range(5):
        sfx("pouf", E["pouf"] + k * 0.09, -4 - k)
    sfx("tin", E["moi2"], -8)
    sfx("ding", E["rayon"], -7)                           # la lumière s'allume sur le rayon
    sfx("bulle2", E["ou"] + 0.05, -6)                      # le curseur sur OUI
    sfx("bulle", E["ou"] + 0.32, -4)
    for k, c in enumerate(["ou", "telephone", "cotonou", "benin", "partout"]):
        sfx("souffle_monte", E[c] - 0.25 + (0.35 if c == "ou" else 0), -12 + k * 0.6)
    sfx("etoiles", E["partout"] + 0.2, -6)
    sfx("descente", E["partout_f"] + 0.25, -7)
    sfx("porte", E["entre"] - 0.05, -6)
    sfx("swish", E["tourne"], -7)
    sfx("succes", E["panier"] + 0.05, -5)
    sfx("sac", E["panier"] + 0.1, -9)
    sfx("clic", E["message"] - 0.25, -6)
    for k in range(10):
        sfx("clic", E["message_f"] + 0.1 + k * 0.085, -16)
    sfx("coeur", E["cousins2"] - 0.1, -8)
    for k, c in enumerate(["beaux", "manque", "rayon2"]):
        sfx("ding", E[c] + 0.05, -12 + k)
    sfx("pop", E["vends"], -8)
    for k in range(8):
        sfx("clic", E["boutique"] - 0.2 + k * 0.07, -12)
    sfx("succes", E["commentaire_f"] + 0.03, -9)          # après le mot, plus dessus
    sfx("souffle_vite", E["souviens"], -8)
    sfx("paillettes", E["souviens_f"] + 0.1, -9)
    # ULTRA DYNAMIQUE (17/12) : un fouet à chaque coupe floue, un coup sourd à chaque secousse de caméra,
    # un swish sur chaque tour complet du pot (les mêmes instants que `cameraGlobale` et `tour` dans Pot.tsx)
    for c, d in [("moi2", -0.12), ("cousins2", -0.17), ("vends", -0.1), ("message", -0.27), ("tourne", -0.1)]:
        sfx("souffle_vite", E[c] + d, -9)
    for c in ["demenage", "rayon", "entre", "panier", "vends", "disparus"]:
        sfx("impact", E[c] - 0.04, -11)
    for c, d in [("moi2", -0.1), ("rayon", -0.06), ("vends", -0.1), ("souviens", -0.06)]:
        sfx("swish", E[c] + d, -10)

    SRC.mkdir(parents=True, exist_ok=True)
    out = {"estime": estime, "duree": duree, "ev": {k: round(v, 3) for k, v in ev.items()}, "pages": pages_json,
           "env": [round(float(x), 3) for x in env], "sfx": SFX}
    (SRC / "minutage.json").write_text(json.dumps(out, ensure_ascii=False), encoding="utf-8")
    print(f"minutage : {duree:.2f} s, {len(pages_json)} pages, {len(ev)} événements, {len(SFX)} bruitages")
    if estime:
        return

    # ---------- 4. le mixage ----------
    N = int(duree * SR) + SR
    pistes = {k: np.zeros((N, 2), np.float32) for k in ("voix", "musique", "sfx", "souffles")}

    def poser(piste, x, t, g=0.0):
        i = int(t * SR)
        if i >= N:
            return
        x = x[: N - i]
        pistes[piste][i:i + len(x)] += x * db(g)

    # ---------- la VOIX D'ABORD ----------
    # mesuré le 17/12 avant ce réglage : Whisper retrouvait 94 % des mots dans la voix seule, 80 % dans le mixage
    voix = lire(PUB / "voix-pot.mp3", VOIX_FILTRE)
    voix, gains = niveler(voix, pages)
    voix = filtrer(voix, COMPRESSEUR)
    voix = voix * db(VOIX_LUFS - lufs(voix))
    print("phrases remontées ou baissées (dB) :", " ".join(f"{g:+.1f}" for g in gains))
    poser("voix", voix, 0.0)
    for nom, t, g in SFX:
        poser("sfx" if nom in ACCENTS else "souffles", S[nom], t, g)
    # quand la voix parle (attaque 15 ms, relâche 280 ms) : 1 pendant la parole, 0 dans les vrais silences
    v = np.abs(pistes["voix"]).max(1)
    a, r = np.exp(-1 / (0.015 * SR)), np.exp(-1 / (0.28 * SR))
    e = np.empty_like(v)
    s = 0.0
    for i in range(0, N, 32):
        x = v[i]
        s = (1 - a ** 32) * x + a ** 32 * s if x > s else r ** 32 * s
        e[i:i + 32] = s
    parle = np.clip(e / 0.06, 0, 1)
    pistes["souffles"] *= db(-DUCK_SOUFFLES * parle)[:, None]
    pistes["sfx"] *= db(-DUCK_ACCENTS * parle)[:, None]
    mus = PUB / "musique.mp3"
    if mus.exists():
        m = lire(mus, MUSIQUE_FILTRE)
        debut = max(0.0, (MUSIQUE_DROP or 0.0) - E["moi1"]) if MUSIQUE_DROP else 0.0
        m = m[int(debut * SR):][:N]
        m = m * db(MUSIQUE_LUFS - lufs(m[: int(duree * SR)]))
        poser("musique", m, 0.0)
        # la musique respire : plus bas pendant l'émotion, elle s'arrête net sur « pouf »
        g = np.ones(N, np.float32)
        t = np.arange(N) / SR
        g *= np.where((t > E["pouf"]) & (t < E["pouf"] + 0.45), 0.15, 1.0)
        g *= np.interp(t, [E["cousins2"] - 0.3, E["cousins2"], E["vends"] - 0.2, E["vends"]], [1, 0.45, 0.45, 1])
        g *= np.interp(t, [duree - 0.5, duree], [1, 0])
        pistes["musique"] *= g[:, None]
        graves, reste = separer_graves(pistes["musique"])
        pistes["musique"] = graves * db(-DUCK_MUSIQUE * parle)[:, None] + reste * db(-DUCK_MUSIQUE_VOIX * parle)[:, None]
    fond = pistes["musique"] + (pistes["sfx"] + pistes["souffles"]) * db(-2)
    med, p10, sous, pires = clarte(pistes["voix"], fond)
    print(f"clarté de la voix : médiane {med:+.1f} dB, 10 % les pires {p10:+.1f} dB, {sous:.0f} % des instants sous +6 dB")
    print("instants sous +3 dB (s) :", " ".join(f"{x:.1f}" for x in pires[:60]))
    _, _, _, pm = clarte(pistes["voix"], pistes["musique"])
    _, _, _, pb = clarte(pistes["voix"], (pistes["sfx"] + pistes["souffles"]) * db(-2))
    print("  dont la musique seule :", " ".join(f"{x:.1f}" for x in pm[:40]), "· les bruitages seuls :", " ".join(f"{x:.1f}" for x in pb[:40]))
    mix = pistes["voix"] + fond
    mix = mix[: int(duree * SR)]
    brut = PUB / "_mix-brut.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", str(brut)],
                   input=mix.astype(np.float32).tobytes(), check=True)
    mes = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(brut), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                          "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(mes[mes.rindex("{"):mes.rindex("}") + 1])
    filtre = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
              f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(brut), "-af", filtre, "-ar", str(SR), str(PUB / "mix-pot.wav")], check=True)
    brut.unlink()
    print("mix : public/tiktok-ina-b/mix-pot.wav")


if __name__ == "__main__":
    construire()
