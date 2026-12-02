# -*- coding: utf-8 -*-
"""⚠️ REMPLACÉE le 02/12 par la musique de studio de Pixabay (_outils/sons_pixabay.py) : ce script écrit désormais
dans _sources/_travail/, il ne touche plus au site.

La musique de DANY CODE STUDIO : une nappe cinématique ORIGINALE (aucun droit à payer, aucune licence à vérifier),
calculée ici, qui boucle sans couture (tout est posé sur un temps circulaire, réverbération comprise).

    python _outils/musique.py          → site/assets/son/musique.mp3 (-12 LUFS, crête -1,5 dBFS, comme le socle l'exige)

Ré mineur, huit accords de 6 s (48 s), tempo 60 : nappe chaude, une basse tenue, quelques notes de cloche douces qui
tombent sur les temps, une réverbération de 3 s. Une ambiance de plateau la nuit, pas une chanson."""
import json
import os
import re
import subprocess
import sys

import numpy as np

sys.stdout.reconfigure(encoding="utf-8")
ICI = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR, L = 44100, 48.0
N = int(SR * L)
t = np.arange(N) / SR
rng = np.random.default_rng(229)


def hz(nom):
    notes = {"C": -9, "C#": -8, "D": -7, "Eb": -6, "E": -5, "F": -4, "F#": -3, "G": -2, "Ab": -1, "A": 0, "Bb": 1, "B": 2}
    m = re.match(r"([A-G][b#]?)(\d)", nom)
    return 440 * 2 ** ((notes[m.group(1)] + 12 * (int(m.group(2)) - 4)) / 12)


ACCORDS = [["D3", "F3", "A3", "C4", "E4"], ["Bb2", "D3", "F3", "A3"], ["G2", "Bb2", "D3", "F3", "A3"], ["A2", "D3", "E3", "A3"],
           ["D3", "F3", "A3", "C4", "E4"], ["F2", "A2", "C3", "E3", "G3"], ["G2", "Bb2", "D3", "F3", "A3"], ["A2", "D3", "E3", "G3"]]
DUREE = L / len(ACCORDS)


def enveloppe_circulaire(debut, duree, attaque, relache):
    """Fenêtre d'un accord sur le temps circulaire (l'accord 8 se fond dans l'accord 1 au raccord)."""
    x = (t - debut) % L
    e = np.zeros(N)
    m = x < duree + relache
    xm = x[m]
    e[m] = np.where(xm < attaque, 0.5 - 0.5 * np.cos(np.pi * xm / attaque),
                    np.where(xm < duree, 1.0, 0.5 + 0.5 * np.cos(np.pi * (xm - duree) / relache)))
    return e


def scie_douce(f, phase):
    """Une dent de scie limitée en bande (harmoniques jusqu'à 5 kHz, en 1/n, adoucies) : chaude, sans repliement, et
    assez de médiums pour un haut-parleur de téléphone (qui ne rend rien sous 200 Hz)."""
    s = np.zeros(N)
    n = 1
    while n * f < 5000 and n <= 26:
        s += np.sin(2 * np.pi * n * f * t + phase * n) / n * np.exp(-n * 0.07)
        n += 1
    return s


def nappe():
    g = np.zeros((2, N))
    for k, accord in enumerate(ACCORDS):
        env = enveloppe_circulaire(k * DUREE, DUREE, 1.8, 2.2)
        for nom in accord:
            f = hz(nom) * 2                      # la nappe une octave plus haut : elle s'entend au téléphone
            for j, cents in enumerate((-7, 0, 6)):
                # fréquence arrondie pour que la phase reboucle exactement sur 48 s
                ff = round(f * 2 ** (cents / 1200) * L) / L
                v = scie_douce(ff, rng.uniform(0, 6.28)) * env * 0.05
                g[0] += v * (0.8 if j == 0 else 0.55 if j == 1 else 0.35)
                g[1] += v * (0.35 if j == 0 else 0.55 if j == 1 else 0.8)
    # la clarté : les notes du milieu de chaque accord, une octave plus haut, en sinus doux
    for k, accord in enumerate(ACCORDS):
        env = enveloppe_circulaire(k * DUREE, DUREE, 2.2, 2.4)
        for nom in accord[1:4]:
            ff = round(hz(nom) * 2 * L) / L
            v = (np.sin(2 * np.pi * ff * t + rng.uniform(0, 6.28)) + 0.3 * np.sin(4 * np.pi * ff * t)) * env * 0.03
            g[0] += v * 0.6; g[1] += v * 0.6
    # basse tenue en ré, qui respire lentement
    for f, a in ((hz("D2"), 0.05), (hz("A2"), 0.02)):
        ff = round(f * L) / L
        b = np.sin(2 * np.pi * ff * t) * a * (0.8 + 0.2 * np.sin(2 * np.pi * t / L * 4))
        g += b
    return g


def cloches():
    g = np.zeros((2, N))
    pas = 0.75
    for i in range(int(L / pas)):
        if rng.random() > 0.42:
            continue
        debut = i * pas
        accord = ACCORDS[int(debut // DUREE) % len(ACCORDS)]
        f = hz(accord[rng.integers(len(accord))]) * 4
        f = round(f * L) / L
        x = (t - debut) % L
        m = x < 3.2
        xm = x[m]
        env = np.exp(-xm * 2.2) * (1 - np.exp(-xm * 300))
        indice = 1.6 * np.exp(-xm * 3)
        s = np.sin(2 * np.pi * f * xm + indice * np.sin(2 * np.pi * f * 3.5 * xm)) * env * 0.2
        p = rng.uniform(0.25, 0.75)
        g[0, m] += s * (1 - p); g[1, m] += s * p
    return g


def reverb(g, rt=3.0, mix=0.38):
    """Réverbération par convolution CIRCULAIRE (la traîne de la fin retombe au début : la boucle ne s'entend pas)."""
    out = np.zeros_like(g)
    n_ir = int(SR * rt * 1.4)
    for c in range(2):
        ir = rng.normal(0, 1, n_ir) * np.exp(-np.arange(n_ir) / SR * 6.9 / rt)
        ir = np.convolve(ir, np.ones(12) / 12, mode="same")          # adoucie : moins de sifflement
        ir[: int(SR * 0.012)] *= 0.2
        ir /= np.sqrt((ir ** 2).sum())
        h = np.zeros(N); h[:n_ir] = ir
        out[c] = np.real(np.fft.ifft(np.fft.fft(g[c]) * np.fft.fft(h)))
    return (1 - mix) * g + mix * out


def main():
    g = nappe() + cloches()
    g = reverb(g)
    g = np.tanh(g / np.max(np.abs(g)) * 1.2) * 0.8
    seam = np.abs(g[:, :64] - g[:, -64:]).mean()
    wav = os.path.join(ICI, "_sources", "_travail", "musique.wav"); os.makedirs(os.path.dirname(wav), exist_ok=True)
    import wave
    with wave.open(wav, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(g.T, -1, 1) * 32767).astype("<i2").tobytes())
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    # loudnorm en deux passes : -12 LUFS intégrés, crête vraie -1,5 dBFS (règle du socle, 19/11)
    r = subprocess.run([ff, "-hide_banner", "-i", wav, "-af", "loudnorm=I=-12:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
    out = os.path.join(ICI, "_sources", "_travail"); os.makedirs(out, exist_ok=True)
    mp3 = os.path.join(out, "musique.mp3")
    filtre = (f"loudnorm=I=-12:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
              f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run([ff, "-v", "error", "-y", "-i", wav, "-af", filtre, "-ar", "44100", "-c:a", "libmp3lame", "-b:a", "192k", mp3], check=True)
    r = subprocess.run([ff, "-hide_banner", "-nostats", "-i", mp3, "-af", "ebur128", "-f", "null", "-"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    lufs = re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]
    print(f"musique.mp3 : {os.path.getsize(mp3) // 1024} Ko, {lufs} LUFS, raccord de boucle {seam:.4f} (0 = parfait)")


if __name__ == "__main__":
    main()
