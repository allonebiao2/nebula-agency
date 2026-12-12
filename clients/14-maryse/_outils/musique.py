# -*- coding: utf-8 -*-
"""La musique du catalogue MARYSE : « Jazz Lounge Restaurant Music », alex-morgan, Pixabay 563576 (choisi par Mongazi le
12/12/2026 : « Jazz lounge »). Pixabay Content License : usage commercial permis, sans crédit, jamais redistribué seul.
Pas enregistré au Content ID (vérifié sur sa page le 12/12) : une vidéo du site peut être publiée sans réclamation.
L'original vit dans `_sources/son/` (jamais dans git).

    python _outils/musique.py      → site/assets/son/musique.mp3 (boucle sans couture, -12 LUFS, crête -1,5 dBFS, 128 kb/s)

Règle du socle : -12 LUFS joué à 0,66 au téléphone et 0,57 au PC (≈ -16 LUFS entendus). Mesurer, jamais écouter de confiance.
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ICI, "_sources", "son", "alex-morgan-jazz-lounge-restaurant-music-563576.mp3")
OUT = os.path.join(ICI, "site", "assets", "son")
TRAV = os.path.join(ICI, "_sources", "_travail")
SR = 44100
FF = "ffmpeg"


def lire(f):
    r = subprocess.run([FF, "-v", "error", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, 2).copy()


def rms_db(y):
    return 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9)


def enveloppe(y, pas=1.0):
    n = int(pas * SR)
    return [round(rms_db(y[i:i + n]), 1) for i in range(0, len(y) - n + 1, n)]


def bornes(y, seuil_db=-50):
    env = np.abs(y).max(axis=1)
    i = np.where(env > 10 ** (seuil_db / 20))[0]
    return (i[0], i[-1] + 1) if len(i) else (0, len(y))


def fin_utile(y):
    """Coupe le fondu de sortie : on garde jusqu'à la dernière seconde encore à moins de 4 dB du niveau du morceau."""
    env = enveloppe(y)
    niveau = float(np.median(env))
    k = len(env)
    while k > 0 and env[k - 1] < niveau - 4:
        k -= 1
    return min(len(y), int(k * SR)), niveau, env[-12:]


def boucle(y, fondu_s):
    """Les dernières secondes se fondent dans les premières (puissance constante) : la boucle ne s'entend pas."""
    n = int(fondu_s * SR)
    t = np.linspace(0, np.pi / 2, n)[:, None]
    tete = y[-n:] * np.cos(t) + y[:n] * np.sin(t)
    return np.concatenate([tete, y[n:-n]])


def raccord(y):
    return float(np.abs(y[0] - y[-1]).max()), float(np.percentile(np.abs(np.diff(y, axis=0)), 99))


def ecrire(y, sortie, debit="128k", lufs=-12, crete=-1.5):
    wav = os.path.join(TRAV, "tmp-son.f32")
    y.astype(np.float32).tofile(wav)
    entree = ["-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", wav]
    r = subprocess.run([FF, "-hide_banner", *entree, "-af", f"loudnorm=I={lufs}:TP={crete}:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
    filtre = (f"loudnorm=I={lufs}:TP={crete}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
              f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run([FF, "-v", "error", "-y", *entree, "-af", filtre, "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", debit, sortie], check=True)
    os.remove(wav)


def mesurer_lufs(f):
    r = subprocess.run([FF, "-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    i = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
    p = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", r)
    return (float(i[-1]) if i else None), (float(p[-1]) if p else None)


if __name__ == "__main__":
    os.makedirs(OUT, exist_ok=True); os.makedirs(TRAV, exist_ok=True)
    y = lire(SRC)
    a, b = bornes(y); y = y[a:b]
    fin, niveau, queue = fin_utile(y)
    print(f"original : {len(y) / SR:.1f} s, niveau médian {niveau:.1f} dB, dernières secondes {queue}")
    y = y[:fin]
    y = boucle(y, 4.0)
    s, p = raccord(y)
    f = os.path.join(OUT, "musique.mp3")
    ecrire(y, f)
    lufs, crete = mesurer_lufs(f)
    print(f"musique.mp3 : {len(y) / SR:.1f} s, {os.path.getsize(f) // 1024} Ko, {lufs} LUFS, crête {crete} dBFS, "
          f"raccord {s:.4f} (écart normal entre deux échantillons {p:.4f})")
