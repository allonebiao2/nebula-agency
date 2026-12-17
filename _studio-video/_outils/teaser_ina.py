# -*- coding: utf-8 -*-
"""LE TEASER INA « Le test de minuit » : le MIX et le MINUTAGE, d'une seule source (2026-12-17).

    python _studio-video/_outils/teaser_ina.py

Lit la voix (Wiyao, ElevenLabs) et son minutage mot à mot (Whisper), insère l'écho de maman au climax, pose la
musique (Urban Pulse : son drop tombe sur « Mission », se coupe au souvenir, revient sur « Le prix est écrit »),
les bruitages (Pixabay + les nôtres), baisse la musique sous la voix, puis normalise à -14 LUFS.

Écrit :  public/tiktok-ina/mix-teaser.wav       (le son final, posé tel quel au rendu)
         src/tiktok-ina/minutage.json            (chaque mot et chaque événement, en secondes du film)
"""
import json, subprocess, re, sys
from pathlib import Path
import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
STUDIO = Path(__file__).resolve().parents[1]
PUB = STUDIO / "public" / "tiktok-ina"
SR = 48000
DROP = 8.30            # le drop d'Urban Pulse, mesuré (enveloppe 50 ms) le 17/12


def lire(f, mono=False, filtre=None):
    cmd = ["ffmpeg", "-v", "error", "-i", str(f)] + (["-af", filtre] if filtre else []) + \
          ["-ac", "1" if mono else "2", "-ar", str(SR), "-f", "f32le", "-"]
    x = np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.float32)
    return x.copy() if mono else x.reshape(-1, 2).copy()


def norm(x, pic_db=-3.0):
    p = np.abs(x).max() or 1.0
    return x * (10 ** (pic_db / 20) / p)


def db(v):
    return 10 ** (v / 20)


# ---------- 1. la voix et ses mots ----------
MOTS = json.load(open(PUB / "voix-a-mots.json", encoding="utf-8"))
nett = lambda s: re.sub(r"[^\w']", "", s.lower())


def mot(debut, apres=-1):
    for i in range(apres + 1, len(MOTS)):
        if nett(MOTS[i]["m"]).startswith(debut):
            return i
    raise SystemExit(f"mot introuvable : {debut} après {apres}")


i_disait = mot("disait")
i_ce = mot("ce", i_disait)
CUT = MOTS[i_disait]["f"] + 0.30           # la voix s'arrête après « maman me disait… »
R0 = MOTS[i_ce]["d"] - 0.10                # elle reprend sur « Ce soir, je touche à tout »
ECHO_AT = CUT + 0.30
echo = lire(PUB / "maman-b.mp3", filtre="highpass=f=180,lowpass=f=6500,aecho=0.8:0.55:70|150:0.35|0.2,apad=pad_dur=0.6")
ECHO_LEN = len(echo) / SR
P2_AT = ECHO_AT + 1.88 + 0.95              # la réplique (1,88 s) + sa traîne et un silence
DELTA = P2_AT - R0


def T(t):
    """temps de la voix brute -> temps du film"""
    return t if t < CUT else t + DELTA


voix = lire(PUB / "voix-a.mp3")
FIN_VOIX = T(MOTS[-1]["f"])
DUREE = round(FIN_VOIX + 1.45, 2)          # la fin : la nouvelle boutique s'allume, puis la boucle
N = int(DUREE * SR) + SR
pistes = {k: np.zeros((N, 2), np.float32) for k in ("voix", "musique", "sfx")}


def poser(piste, x, t, gain_db=0.0):
    a = int(round(t * SR))
    if a < 0:
        x, a = x[-a:], 0
    b = min(N, a + len(x))
    if b > a:
        pistes[piste][a:b] += x[: b - a] * db(gain_db)


def morceau(x, de, a=None):
    return x[int(de * SR): None if a is None else int(a * SR)]


poser("voix", morceau(voix, 0, CUT), 0)
poser("voix", morceau(voix, R0), P2_AT)
poser("voix", echo, ECHO_AT, -1.0)

# ---------- 2. les événements (en temps du film) ----------
E = {}


def ev(nom, i, champ="d"):
    E[nom] = round(T(MOTS[i][champ]), 3)
    return i


i = ev("minuit", mot("minuit"))
ev("toutes", mot("toutes")); ev("boutiques", mot("boutiques")); ev("cotonou", mot("cotonou")); ev("fermees", mot("fermées"))
i_sauf = ev("sauf", mot("sauf")); ev("une", mot("une", i_sauf)); ev("une_fin", mot("une", i_sauf), "f")
ev("elle", mot("elle")); ev("seize", mot("16")); ev("vues", mot("vues"))
i_tout = ev("tout_le_monde", mot("tout", mot("vues"))); ev("beau", mot("beau"))
i_moi = ev("moi", mot("moi")); i_vend = ev("vend", mot("vend", i_moi))
i_on = ev("on_ma_dit", mot("on", i_vend)); ev("lent", mot("lent")); ev("telephone", mot("téléphone"))
ev("vrai", mot("vrai")); i_alors = ev("alors", mot("alors")); i_rep = ev("repare", mot("réparé"))
i_cs = ev("ce_soir", mot("ce", i_rep)); i_test = ev("test", mot("test")); ev("dans_mon_lit", mot("dans", i_test))
i_lit = ev("lit", mot("lit", i_test)); ev("lit_fin", i_lit, "f")
ev("mission", mot("mission")); ev("cadeau", mot("cadeau")); ev("mere", mot("mère")); ev("sans_bouger", mot("sans"))
i_chr = ev("chrono", mot("chrono")); ev("tape", mot("tape")); ev("adresse", mot("'adresse"))
i_app = ev("application", mot("'application")); ev("pas_appli", i_app - 2); ev("rien", mot("rien")); ev("telecharger", mot("télécharger"))
ev("ca_charge", mot("charge") - 1); i_ent = ev("entre", mot("'entre")); ev("et_jentre", i_ent - 2)
i_reg = ev("regarde", mot("regarde")); ev("comprendre", mot("comprendre"))
i_ray = ev("rayons", mot("rayons")); i_pro = ev("produits", mot("produits")); ev("vrais_produits", i_pro - 1)
i_vp = mot("prix", i_pro); ev("vrais_prix", i_vp - 1); ev("vrais_prix_fin", i_vp, "f")
i_pet = ev("petit", mot("petit")); ev("marche", mot("marché")); ev("maman", mot("maman")); ev("disait", i_disait)
E["echo"] = round(ECHO_AT, 3); E["echo_ne"] = round(ECHO_AT + 0.66, 3); E["echo_fin"] = round(ECHO_AT + 1.88, 3)
i_ce2 = ev("ce_soir2", i_ce); i_tou = ev("touche", mot("touche", i_ce)); ev("a_tout", mot("tout", i_tou))
i_pour = ev("pour_elle", mot("pour", i_tou) - 2); ev("elle2", mot("elle", i_tou))
i_lp = ev("le_prix", mot("le", mot("elle", i_tou))); ev("ecrit", mot("écrit"))
ev("inbox", mot("'inbox") - 2); i_disc = ev("on_discute", mot("ondiscute") - 2)
i_aj = ev("ajoute", mot("'ajoute") - 2); i_wa = ev("whatsapp", mot("whatsapp") - 1); ev("commande", mot("commande") - 1)
ev("ecrite", mot("écrite")); ev("ecrite_fin", mot("écrite"), "f")
i_stop = ev("stop", mot("stop")); i_reg2 = ev("regarde_chrono", mot("regarde", i_stop)); i_dep = ev("depuis", mot("depuis"))
i_l2 = mot("lit", i_dep); ev("lit2_fin", i_l2, "f")
i_et = ev("pas_quune", mot("et", i_l2)); ev("boutique3", mot("boutique", i_et)); i_mv = ev("monde_virtuel", mot("monde", i_et) - 2)
i_t2 = ev("toutes2", mot("toutes", i_mv)); ev("reliees", mot("reliées")); i_dn = ev("nimporte", mot("de", mot("reliées")))
ev("autres", mot("autres")); i_ts = ev("tu_sors", mot("tu", mot("autres"))); ev("ici", mot("'ici"))
i_te = ev("tu_entres", mot("tu", mot("'ici"))); ev("salon", mot("salon")); ev("cote_fin", mot("côté"), "f")
i_a2 = ev("alors2", mot("alors", mot("côté"))); ev("ca_vend", mot("ça", i_a2)); ev("juste_beau", mot("juste"))
ev("dis_le", mot("dis", i_disait)); ev("commentaire", mot("commentaire")); ev("abonne", mot("abonne") - 1)
i_pr = ev("prochaine", mot("prochaine") - 1); ev("ce_monde", mot("ce", i_pr)); ev("tienne", mot("tienne"))
ev("tienne_fin", mot("tienne"), "f")
E["fin"] = DUREE

# ---------- 3. la musique ----------
mus = norm(lire(PUB / "musique-urban-pulse.mp3"), -1.0)
M1_AT = E["mission"] - DROP                                    # sa montée sous l'aveu, le drop sur « Mission »
M1_FIN = E["petit"] - 0.04                                     # coupée net au souvenir
m1 = morceau(mus, 0, M1_FIN - M1_AT).copy()
m1[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))[:, None]
poser("musique", m1, M1_AT)
M2_DE = DROP - 1.6                                             # elle revient 1,6 s avant le drop…
M2_AT = E["le_prix"] - 1.6                                     # …qui tombe sur « Le prix est écrit »
m2 = morceau(mus, M2_DE, M2_DE + (DUREE - M2_AT)).copy()
m2[: int(1.2 * SR)] *= np.linspace(0, 1, int(1.2 * SR))[:, None] ** 2
poser("musique", m2, M2_AT)
E["musique1"], E["musique2"] = round(M1_AT, 3), round(M2_AT, 3)

# le « Stop » : la musique se tait jusqu'à « Et ce n'est pas qu'une boutique »
t = np.arange(N) / SR
g = np.ones(N, np.float32)
for a, b in [(E["stop"] - 0.03, E["pas_quune"] - 0.25)]:
    g[(t >= a) & (t < b)] = 0.0
# la fin : elle s'éteint avec la dernière boutique qui s'allume
g *= np.clip((DUREE - 0.2 - t) / 1.1, 0, 1)
pistes["musique"] *= g[:, None]

# baisser la musique sous la voix (enveloppe de la voix, attaque 15 ms, relâche 280 ms)
v = np.abs(pistes["voix"]).max(1)
n = int(0.02 * SR); m = len(v) // n
e = np.sqrt((v[: m * n].reshape(m, n) ** 2).mean(1))
lisse = np.zeros_like(e); a_c, r_c = np.exp(-0.02 / 0.015), np.exp(-0.02 / 0.28)
for k in range(1, len(e)):
    c = a_c if e[k] > lisse[k - 1] else r_c
    lisse[k] = c * lisse[k - 1] + (1 - c) * e[k]
present = np.clip(lisse / 0.05, 0, 1)
duck = np.repeat(1.0 - 0.62 * present, n)
duck = np.concatenate([duck, np.full(N - len(duck), duck[-1])]).astype(np.float32)
pistes["musique"] *= duck[:, None]

# ---------- 4. les bruitages ----------
MM = STUDIO / "public" / "malettre-minuit"
HMS = STUDIO / "public" / "tiktok-hillary"
S = {k: norm(lire(p)) for k, p in {
    "pop": MM / "pop.wav", "swish": MM / "swish.wav", "souffle": MM / "souffle.wav", "tampon": MM / "tampon.wav",
    "eclat": MM / "eclat.wav", "notif": MM / "notif.wav", "clic": MM / "clic.wav", "coeur": MM / "coeur.wav",
    "etoiles": MM / "etoiles.wav", "tin": MM / "tin.wav", "papier": MM / "papier.wav", "tic": MM / "tic.wav",
    "porte": HMS / "porte-ouvre.mp3", "pas1": HMS / "pas-1.mp3", "pas2": HMS / "pas-2.mp3", "pas3": HMS / "pas-3.mp3",
    "sac": HMS / "sac-1.mp3"}.items()}
rv = norm(lire(PUB / "rideau-vieux.mp3"))
S["rideau"] = morceau(rv, 4.62, 6.4)                          # cliquetis puis le claquement (5,05 s du fichier)
S["rideau_court"] = morceau(rv, 4.85, 6.0)
ra = norm(lire(PUB / "rideau-auto.mp3"))
S["rideau_monte"] = morceau(ra, 2.0, 3.4)[::-1].copy()          # le moteur, à l'envers : il monte
tk = norm(lire(PUB / "ticket.mp3"))
S["imprime"] = morceau(tk, 0.28, 0.95)
S["imprime_long"] = morceau(tk, 0.28, 1.9)
S["dechire"] = morceau(tk, 1.92, 2.6)
tic = norm(lire(PUB / "tic-tac-lent.mp3"))
marche = norm(lire(PUB / "marche.mp3", filtre="lowpass=f=1100,highpass=f=120"))

SFX = []                                                       # (nom, temps, gain dB) : la liste est aussi écrite dans le minutage


def sfx(nom, t, gain=0.0):
    SFX.append((nom, round(t, 3), gain))
    poser("sfx", S[nom], t, gain)


# l'accroche : un rideau claque à l'image 0 (claquement à 0,23 s), puis un par mot
poser("sfx", S["rideau"], 0.23 - 0.43, -2); SFX.append(("rideau", 0.0, -2))
for k, (nom, gain) in enumerate([("toutes", -7), ("cotonou", -8), ("fermees", -6)]):
    sfx("rideau_court", E[nom] - 0.20 + 0.02 * k, gain)
sfx("tin", E["sauf"], -9); sfx("etoiles", E["une"], -11); sfx("souffle", E["une_fin"] - 0.1, -8)
x_t = morceau(tic, 0, 9.5); poser("sfx", x_t * np.linspace(1, 0, len(x_t))[:, None] ** 0.7, 0.9, -15)
for k in range(5):                                             # le compteur des vues
    sfx("tic", E["seize"] + k * 0.11, -18 + k)
sfx("pop", E["vues"] + 0.05, -10)
for k in range(3):
    sfx("pop", E["tout_le_monde"] + 0.05 + k * 0.32, -13)
sfx("swish", E["moi"] - 0.08, -12); sfx("eclat", E["vend"], -12)
sfx("souffle", E["on_ma_dit"] - 0.1, -14)
sfx("tampon", E["vrai"], -8); sfx("swish", E["alors"], -14); sfx("tampon", E["repare"], -7); sfx("eclat", E["repare"] + 0.05, -14)
sfx("imprime", E["test"], -12); sfx("clic", E["dans_mon_lit"], -16)
sfx("imprime_long", E["mission"] + 0.05, -13); sfx("tic", E["chrono"], -8)
for k in range(12):                                            # l'adresse tapée
    sfx("clic", E["tape"] + 0.15 + k * 0.105, -22)
sfx("tampon", E["pas_appli"], -11); sfx("tampon", E["rien"], -12)
sfx("souffle", E["ca_charge"], -12); sfx("porte", E["entre"] - 0.35, -6)
sfx("swish", E["regarde"], -15)
for k, nom in enumerate(["rayons", "vrais_produits", "vrais_prix"]):
    sfx("swish", E[nom] - 0.05, -14); sfx(f"pas{k + 1}", E[nom] + 0.1, -16)
sfx("imprime", E["rayons"] + 0.4, -16)
# le souvenir : la musique tombe, le marché revient de loin, un cœur
a = E["petit"] - 0.05; b = P2_AT + 0.6
amb = morceau(marche, 6, 6 + (b - a)).copy()
env_m = np.clip(np.minimum((np.arange(len(amb)) / SR) / 0.5, (len(amb) / SR - np.arange(len(amb)) / SR) / 0.8), 0, 1)
poser("sfx", amb * env_m[:, None], a, -9); SFX.append(("marche", round(a, 3), -9))
sfx("coeur", E["marche"], -9); sfx("coeur", E["disait"] + 0.2, -8)
sfx("tin", E["ce_soir2"] - 0.05, -14)
sfx("eclat", E["le_prix"], -11); sfx("imprime", E["ecrit"], -14)
sfx("tampon", E["inbox"] + 0.15, -7); sfx("tampon", E["on_discute"] + 0.25, -7)
sfx("pop", E["ajoute"] + 0.25, -8); sfx("sac", E["ajoute"] + 0.35, -10); sfx("imprime", E["ajoute"] + 0.6, -15)
sfx("swish", E["whatsapp"] - 0.1, -13); sfx("notif", E["whatsapp"] + 0.35, -9); sfx("imprime_long", E["ecrite"], -14)
sfx("eclat", E["stop"], -6); sfx("dechire", E["regarde_chrono"] - 0.1, -6); sfx("papier", E["regarde_chrono"] + 0.1, -10)
sfx("souffle", E["pas_quune"] - 0.1, -12)
sfx("etoiles", E["monde_virtuel"] + 0.2, -10); sfx("swish", E["reliees"], -13)
for k in range(4):
    sfx("tin", E["nimporte"] + k * 0.32, -16 + k)
sfx("souffle", E["tu_sors"], -12); sfx("porte", E["tu_entres"] + 0.2, -9)
sfx("pas1", E["salon"] + 0.2, -15); sfx("pas2", E["salon"] + 0.7, -15)
sfx("swish", E["ca_vend"] - 0.05, -12); sfx("swish", E["juste_beau"] - 0.05, -12)
sfx("pop", E["commentaire"] + 0.2, -10); sfx("clic", E["abonne"] + 0.3, -10)
sfx("rideau_monte", E["tienne"] - 0.6, -9); sfx("etoiles", E["tienne_fin"] - 0.1, -9)

# ---------- 5. le mix, puis -14 LUFS ----------
mix = pistes["voix"] + pistes["musique"] * db(-1.5) + pistes["sfx"] * db(-2.0)
mix = mix[: int(DUREE * SR)]
brut = PUB / "_mix-brut.wav"
import wave
pcm = (np.clip(mix / max(1.0, np.abs(mix).max() / 0.98), -1, 1) * 32767).astype(np.int16)
with wave.open(str(brut), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
mes = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(brut), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json",
                      "-f", "null", "-"], capture_output=True, text=True).stderr
j = json.loads(mes[mes.rindex("{"): mes.rindex("}") + 1])
filtre = (f"loudnorm=I=-14:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(brut), "-af", filtre, "-ar", str(SR), "-c:a", "pcm_s16le",
                str(PUB / "mix-teaser.wav")], check=True)
brut.unlink()

# ---------- 6. le minutage, pour l'image ----------
mots = []
for w in MOTS:                                                 # recoller ce que Whisper coupe : « c 'est », « 16 / 000 »
    t, d, f = w["m"], round(T(w["d"]), 3), round(T(w["f"]), 3)
    t = {"OnDiscute.": "« on discute ».", "'Inbox.": "'inbox."}.get(t, t)
    if mots and (t[:1] in "'-" or (re.fullmatch(r"\d{3}\W*", t) and re.fullmatch(r"\d+", mots[-1]["m"]))):
        mots[-1] = {"m": mots[-1]["m"] + ("" if t[:1] in "'-" else "\u00a0") + t, "d": mots[-1]["d"], "f": f}
    else:
        mots.append({"m": t, "d": d, "f": f})
FAIBLES = {"de", "le", "la", "les", "au", "à", "et", "que", "si", "dans", "un", "une", "ce", "d'à", "du", "des", "en", "mon", "ma", "tu"}
groupes, cur = [], []
for k, w in enumerate(mots):
    cur.append(w)
    fin_phrase = bool(re.search(r"[.,?!…]$", w["m"])) or w["m"].endswith("...")
    suivant = mots[k + 1] if k + 1 < len(mots) else None
    pause = suivant is None or suivant["d"] - w["f"] > 0.32
    coupe = fin_phrase or pause
    if not coupe and len(cur) >= 4:
        faible = nett(w["m"]) in FAIBLES
        fin_proche = suivant is not None and re.search(r"[.,?!…]$", suivant["m"]) and len(cur) < 6
        coupe = not faible and not fin_proche
    if coupe:
        groupes.append({"de": cur[0]["d"], "a": w["f"], "mots": cur}); cur = []
json.dump({"duree": DUREE, "cut": round(CUT, 3), "delta": round(DELTA, 3), "ev": E, "groupes": groupes,
           "sfx": SFX}, open(STUDIO / "src" / "tiktok-ina" / "minutage.json", "w", encoding="utf-8"), ensure_ascii=False, indent=0)
fin = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(PUB / "mix-teaser.wav"), "-af", "ebur128=peak=true", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
print(f"durée {DUREE} s · coupe {CUT:.2f} s · décalage {DELTA:+.2f} s · {len(groupes)} groupes de mots · {len(SFX)} bruitages")
print("mesure finale :", " | ".join(l.strip() for l in fin.splitlines()[-12:] if re.search(r"I:|Peak:|LRA:", l)))
