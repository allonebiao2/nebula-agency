# -*- coding: utf-8 -*-
"""La musique et les bruitages de studio de DANY CODE STUDIO, pris sur Pixabay (Mongazi, 02/12 : « une sorte de musique
de studio, télécharge sur Pixabay, et des bruitages adaptés quand on glisse, touche, clique »).

Pixabay Content License : usage commercial permis, sans crédit ; on ne redistribue jamais un fichier seul, il sert de
fond au site. ⚠️ La musique est « Content ID Registered » : sans effet sur un site, mais une vidéo YouTube qui la
reprendrait (une capture du site par exemple) serait réclamée.
Les originaux (`_sources/son/`, jamais dans git) :
  · musique-vintage-trap.mp3  « Trap - Vintage Trap Beat », vaitsez (619561), 2 min 10 : claviers nostalgiques sur une
                               batterie trap, l'ambiance d'un studio où l'on monte un clip
  · projecteur.mp3            « Small Film Projector », freesound_community (26188) : le GLISSÉ (la bobine qui tourne)
  · declencheur.mp3           « Camera Shutter Click », ZenoSounds (625311) : le TOUCHER
  · clap.mp3                  « JM_MOVIE_Clapperboard », freesound_community (98185) : « Coupez ! »
    python _outils/sons_pixabay.py      → site/assets/son/musique.mp3 et sfx-*.mp3
"""
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
import imageio_ffmpeg  # noqa: E402

FF = imageio_ffmpeg.get_ffmpeg_exe()
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ICI, "_sources", "son")
OUT = os.path.join(ICI, "site", "assets", "son")
TRAV = os.path.join(ICI, "_sources", "_travail")
SR = 44100


def lire(f, canaux=2):
    r = subprocess.run([FF, "-v", "error", "-i", f, "-f", "f32le", "-ac", str(canaux), "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, canaux).copy()


def ecrire(y, sortie, debit="128k", lufs=None, crete=-1.5):
    wav = os.path.join(TRAV, "tmp-son.f32")
    y.astype(np.float32).tofile(wav)
    entree = ["-f", "f32le", "-ac", str(y.shape[1]), "-ar", str(SR), "-i", wav]
    filtre = []
    if lufs is not None:
        r = subprocess.run([FF, "-hide_banner", *entree, "-af", f"loudnorm=I={lufs}:TP={crete}:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
        m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
        filtre = ["-af", f"loudnorm=I={lufs}:TP={crete}:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
                         f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"]
    subprocess.run([FF, "-v", "error", "-y", *entree, *filtre, "-ar", str(SR), "-c:a", "libmp3lame", "-b:a", debit, sortie], check=True)
    os.remove(wav)


def mesurer_lufs(f):
    r = subprocess.run([FF, "-hide_banner", "-nostats", "-i", f, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)
    return float(m[-1]) if m else None


def bornes(y, seuil_db=-50):
    env = np.abs(y).max(axis=1)
    au_dessus = np.where(env > 10 ** (seuil_db / 20))[0]
    return (au_dessus[0], au_dessus[-1] + 1) if len(au_dessus) else (0, len(y))


def boucle(y, fondu_s):
    """Les dernières secondes se fondent dans les premières (puissance constante) : la boucle ne s'entend pas."""
    n = int(fondu_s * SR)
    t = np.linspace(0, np.pi / 2, n)[:, None]
    debut, fin = y[:n], y[-n:]
    tete = fin * np.cos(t) + debut * np.sin(t)
    return np.concatenate([tete, y[n:-n]])


def raccord(y):
    """Écart entre le dernier et le premier échantillon, comparé à l'écart normal entre deux échantillons."""
    return float(np.abs(y[0] - y[-1]).max()), float(np.percentile(np.abs(np.diff(y, axis=0)), 99))


def main():
    os.makedirs(OUT, exist_ok=True); os.makedirs(TRAV, exist_ok=True)
    # 1. la musique : silences retirés, boucle sans couture, -12 LUFS (règle du socle), MP3 128 kb/s
    y = lire(os.path.join(SRC, "musique-vintage-trap.mp3"))
    a, b = bornes(y); y = y[a:b]
    y = boucle(y, 4.0)
    s, p = raccord(y)
    ecrire(y, os.path.join(OUT, "musique.mp3"), "128k", lufs=-12)
    f = os.path.join(OUT, "musique.mp3")
    print(f"musique.mp3 : {len(y) / SR:.1f} s, {os.path.getsize(f) // 1024} Ko, {mesurer_lufs(f)} LUFS, raccord {s:.4f} (normal {p:.4f})")
    # 2. le toucher : le PREMIER déclic du déclencheur seulement (le fichier en contient plusieurs)
    y = lire(os.path.join(SRC, "declencheur.mp3"), 1)
    env = np.abs(y[:, 0]); seuil = env.max() * .25
    debut = int(np.argmax(env > seuil)); debut = max(0, debut - int(.004 * SR))
    morceau = y[debut: debut + int(.32 * SR)].copy()
    fin = int(.08 * SR); morceau[-fin:] *= np.linspace(1, 0, fin)[:, None]
    morceau /= np.abs(morceau).max() / 10 ** (-3 / 20)
    ecrire(morceau, os.path.join(OUT, "sfx-declencheur.mp3"), "96k")
    # 3. le clap de « Coupez ! »
    y = lire(os.path.join(SRC, "clap.mp3"), 1)
    a, b = bornes(y, -45); y = y[max(0, a - 80):b].copy(); y /= np.abs(y).max() / 10 ** (-3 / 20)
    ecrire(y, os.path.join(OUT, "sfx-clap.mp3"), "96k")
    # 4. le glissé : 8 s régulières du projecteur, bouclées, à -20 LUFS (une texture, pas un événement)
    y = lire(os.path.join(SRC, "projecteur.mp3"), 1)
    y = boucle(y[int(12 * SR): int(21 * SR)], 1.0)
    s, p = raccord(y)
    ecrire(y, os.path.join(OUT, "sfx-projecteur.mp3"), "96k", lufs=-20, crete=-6)
    for n in ("sfx-declencheur.mp3", "sfx-clap.mp3", "sfx-projecteur.mp3"):
        f = os.path.join(OUT, n); print(f"{n} : {os.path.getsize(f) // 1024} Ko")
    print(f"projecteur : raccord {s:.4f} (normal {p:.4f})")


if __name__ == "__main__":
    main()
