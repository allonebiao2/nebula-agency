"""Le son du TikTok viral du salon d'Hillary (`src/tiktok-hillary/Viral.tsx`), fabriqué d'un seul tenant.

    python _outils/tiktok_hillary_son.py

Sort deux fichiers dans `public/tiktok-hillary/` (hors git, comme les clips) :
  - `mix-viral.wav`              : musique + bruitages, à -14 LUFS (le niveau mesuré des deux références) ;
  - `mix-viral-sans-musique.wav` : les bruitages seuls, à -16 LUFS, pour poser un son tendance DANS TikTok.

La musique (artissizm, celle de la vidéo de marque NEBULA) part à 92,98 s : un temps = 0,5 s = 15 images, sa chute
(95,98 s) tombe au temps 6. Les instants des bruitages sont écrits en TEMPS, comme dans le montage.
La fin (28 s) retombe sur le 3e temps d'une mesure, comme le début : la boucle ne boite pas.
"""
from __future__ import annotations

import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ICI = Path(__file__).resolve().parent.parent
PUB = ICI / "public"
SORTIE = PUB / "tiktok-hillary"
SR = 48000
FPS = 30
TEMPS = 15
DUREE_S = 56 * TEMPS / FPS  # 28 s
MUSIQUE = PUB / "pub-l-autre/musique/carte-2-afro-house-artissizm-marque.mp3"
MUSIQUE_DEBUT = 92.98


def T(b: float) -> int:
    return round(b * TEMPS)


def decoder(f: Path, debut: float | None = None, duree: float | None = None) -> np.ndarray:
    """n'importe quel fichier son → tableau (échantillons, 2) en 48 kHz"""
    with tempfile.TemporaryDirectory() as d:
        w = Path(d) / "x.wav"
        cmd = ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(f)]
        if debut is not None:
            cmd += ["-ss", f"{debut:.3f}"]
        if duree is not None:
            cmd += ["-t", f"{duree:.3f}"]
        cmd += ["-ac", "2", "-ar", str(SR), "-c:a", "pcm_f32le", str(w)]
        subprocess.run(cmd, check=True)
        x, _ = sf.read(w, dtype="float32", always_2d=True)
    return x


# (image, fichier, volume) : le volume s'applique à un bruitage ramené à une crête de 0,5
def bruits() -> list[tuple[int, str, float]]:
    n30, mm, pla, tkh = "nebula30/sfx/", "malettre-minuit/", "pub-l-autre/bruitages/", "tiktok-hillary/"
    b: list[tuple[int, str, float]] = [
        (0, n30 + "impact.wav", 0.75),                 # l'accroche cogne dès la première image
        (T(1), n30 + "touche1.wav", 0.7), (T(2), n30 + "touche2.wav", 0.7), (T(3), n30 + "touche3.wav", 0.7),
        (T(4), n30 + "aspiration.wav", 0.8),          # on plonge dans l'écran
        (T(6), n30 + "impact.wav", 0.6), (T(6) + 3, tkh + "porte-ouvre.mp3", 0.75),
        (T(10) + 7, mm + "pop.wav", 0.45),            # bulle d'Hillary
        (T(14) - 2, pla + "whoosh-court.mp3", 0.6),   # on traverse le salon, vite
        (T(17) + 33, mm + "pop.wav", 0.45),           # seconde bulle
        (T(22) - 5, n30 + "whoosh.wav", 0.6), (T(30) - 5, n30 + "whoosh.wav", 0.55), (T(38) - 5, n30 + "whoosh.wav", 0.55),
        (T(26) + 5, mm + "tac.wav", 0.6),             # le doigt sur la robe
        (T(27), tkh + "ouvrir-1.mp3", 0.75),          # la fiche s'ouvre
        (T(32), n30 + "scintille.wav", 0.4),          # « Toutes sur mesure. »
        (T(38) + 3, tkh + "ouvrir-1.mp3", 0.7),
        (T(39.5), n30 + "souffle.wav", 0.3),          # la fiche défile
        (T(41), mm + "tac.wav", 0.7), (T(41) + 2, tkh + "sac-1.mp3", 0.75),
        (T(42), mm + "notif.wav", 0.6), (T(42) + 4, n30 + "envoi.wav", 0.45),
        (T(46), n30 + "rembobine.wav", 0.6),          # on ressort de l'écran
        (T(46) + 2, n30 + "declic.wav", 0.5), (T(47), n30 + "declic.wav", 0.5), (T(48), n30 + "declic.wav", 0.5),
        (T(49), n30 + "pose.wav", 0.55),
        (T(50), n30 + "scintille.wav", 0.35), (T(51), n30 + "pose.wav", 0.55), (T(53), n30 + "declic.wav", 0.4),
    ]
    # les créations : un petit coup sur chaque temps, et le compteur qui tourne
    for k in range(8):
        b.append((T(30 + k), n30 + f"touche{k % 4 + 1}.wav", 0.55))
    for k in range(9):
        b.append((T(30) + round(k * 30 / 9), mm + "tic.wav", 0.22))
    # les pas : on entre (vite), puis on traverse (plus vite encore)
    k = 0
    for t in range(T(6) + 14, T(10), 7):
        b.append((t, tkh + f"pas-{k % 3 + 1}.mp3", 0.3)); k += 1
    for t in range(T(14), T(17), 5):
        b.append((t, tkh + f"pas-{k % 3 + 1}.mp3", 0.26)); k += 1
    return b


def poser(piste: np.ndarray, x: np.ndarray, image: int, volume: float) -> None:
    pic = float(np.abs(x).max()) or 1.0
    x = x * (0.5 / pic) * volume
    i = round(image / FPS * SR)
    if i >= len(piste):
        return
    n = min(len(x), len(piste) - i)
    piste[i:i + n] += x[:n]


def normaliser(brut: Path, sortie: Path, lufs: float) -> None:
    """loudnorm en deux passes : on mesure, puis on corrige avec la mesure (plus juste qu'en une passe)"""
    import json
    mesure = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(brut), "-af",
                             f"loudnorm=I={lufs}:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
                            capture_output=True, text=True, encoding="utf-8", errors="replace").stderr
    m = json.loads(mesure[mesure.rindex("{"):mesure.rindex("}") + 1])
    filtre = (f"loudnorm=I={lufs}:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
              f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(brut), "-af", filtre,
                    "-ar", str(SR), "-c:a", "pcm_s16le", str(sortie)], check=True)


def main() -> int:
    n = round(DUREE_S * SR)
    musique = decoder(MUSIQUE, MUSIQUE_DEBUT, DUREE_S + 0.1)[:n]
    if len(musique) < n:
        musique = np.pad(musique, ((0, n - len(musique)), (0, 0)))
    effets = np.zeros((n, 2), dtype="float32")
    cache: dict[str, np.ndarray] = {}
    for image, f, v in bruits():
        if f not in cache:
            cache[f] = decoder(PUB / f)
        poser(effets, cache[f], image, v)
    # 8 ms de fondu aux deux bouts : la boucle de TikTok ne claque pas
    f = round(0.008 * SR)
    rampe = np.linspace(0, 1, f, dtype="float32")[:, None]
    for piste in (musique, effets):
        piste[:f] *= rampe
        piste[-f:] *= rampe[::-1]
    with tempfile.TemporaryDirectory() as d:
        for nom, x, lufs in (("mix-viral.wav", musique * 0.9 + effets, -14.0), ("mix-viral-sans-musique.wav", effets, -16.0)):
            brut = Path(d) / nom
            sf.write(brut, x, SR, subtype="FLOAT")
            normaliser(brut, SORTIE / nom, lufs)
            print("écrit", SORTIE / nom)
    return 0


if __name__ == "__main__":
    sys.exit(main())
