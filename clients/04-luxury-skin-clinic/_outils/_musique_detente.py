# -*- coding: utf-8 -*-
"""_musique_detente.py · la VRAIE musique de détente des quatre niveaux (30/11).

Mongazi, 30/11 : « il faut que la musique soit changée avec de la vraie musique détente », puis à 14 h il télécharge
lui-même QUATRE morceaux sur Pixabay : « 1 pour le menu et les trois autres pour chaque univers ». Pixabay Content
License : usage commercial permis, sans crédit ; on ne redistribue jamais le fichier seul, il sert de fond au site.
Répartis à la MESURE (part de batterie, brillance, tonalité, forme du morceau) :
  · l'ENTRÉE (le menu) « Chill Music », blesksound (580596)                 groove chill, batterie marquée, mineur :
                       le hall d'accueil, la seule pièce où l'on passe, donc la seule qui a du rythme
  · la clinique        « Relaxing Music », monume (636445)                  nappes sans batterie (1 %), la plus apaisante :
                       le soin, la lumière du jour
  · la boutique INA    « Soft Chill Background Music », alex-morgan (548644) claviers chauds sur un rythme très doux,
                       majeur et lumineux : la boutique où l'on flâne
  · le cabinet         « Relax Music », marlowemusic (603168)               lo-fi épuré et sombre, très peu de notes :
                       la profondeur, le calme du geste précis
Remplacés : « la 417 Hz » (entrée), « Reverie » (clinique), « Warm Acoustic Guitar » (INA), « Myrrhina » (cabinet).

Chaque morceau : silences du début et de la fin retirés ; « Perfect Beauty » (7 min 20) coupé à une fin de phrase
entre 2 min 30 et 3 min 20 ; puis BOUCLE SANS COUTURE (les 5 dernières secondes se fondent dans les 5 premières,
fondu à puissance constante) ; -15 LUFS ; crête plafonnée à -1,5 dB ; MP3 96 kb/s stéréo.

Les fichiers d'origine ne vont JAMAIS dans git (dépôt public) : on les télécharge du CDN de Pixabay, puis
    python _outils/_musique_detente.py <dossier des originaux>
où le dossier contient hall-chill.mp3, monume-relaxing.mp3, alex-soft-chill.mp3, marlowe-relax.mp3 (à la racine
ou dans des sous-dossiers ; ce sont les quatre fichiers Pixabay renommés). Puis `python _outils/_musique_poser.py` pose les pistes dans les pages.
"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ICI = Path(__file__).resolve().parent.parent
SORTIE = ICI / "assets" / "audio"
MORCEAUX = [
    # (fichier d'origine, sortie, coupe : None = morceau entier, sinon (début, fin) de la fenêtre où chercher la coupe)
    # 30/11, 14 h : les quatre morceaux choisis par Mongazi (voir l'en-tête).
    ("hall-chill.mp3", "musique-entree.mp3", None),
    ("monume-relaxing.mp3", "musique-clinique.mp3", None),
    ("alex-soft-chill.mp3", "musique-boutique.mp3", None),
    # 4e valeur facultative = durée du fondu de boucle : Marlowe a un silence entre deux notes à 5-6 s, la boucle
    # repartait dessus (raccord -19,5 / -28,2 dB) ; à 7 s elle repart sur une note.
    ("marlowe-relax.mp3", "musique-cabinet.mp3", None, 7.0),
]
FONDU = 5.0
CIBLE = -15.0


def ff(*args, capture=False):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", *args], capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(r.stderr[-800:])
    return r.stderr


def pcm(chemin, sr=44100):
    """Le morceau en flottants stéréo (2, n)."""
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(chemin), "-f", "f32le", "-ac", "2", "-ar", str(sr), "-"],
                       capture_output=True)
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).T.copy()


def bornes(y, sr, seuil_db=-50):
    """Premier et dernier instant où le morceau sonne (silences retirés)."""
    m = y.mean(0)
    fen = int(sr * 0.05)
    n = len(m) // fen
    rms = np.sqrt((m[: n * fen].reshape(n, fen) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms)
    actifs = np.where(db > seuil_db)[0]
    return actifs[0] * fen, (actifs[-1] + 1) * fen


def fin_de_phrase(y, sr, de, a):
    """Le creux d'énergie le plus profond (lissé sur 1,5 s) entre de et a secondes : une respiration de la musique."""
    m = y.mean(0)
    fen = int(sr * 0.1)
    n = len(m) // fen
    rms = np.sqrt((m[: n * fen].reshape(n, fen) ** 2).mean(1) + 1e-12)
    lisse = np.convolve(rms, np.ones(15) / 15, mode="same")
    i0, i1 = int(de / 0.1), int(a / 0.1)
    return (i0 + int(np.argmin(lisse[i0:i1]))) * fen


def boucle(y, sr, d):
    """Les d dernières secondes se fondent dans les d premières : la fin rejoint exactement le début."""
    k = int(sr * d)
    t = np.linspace(0, np.pi / 2, k, dtype=np.float32)
    sortant, entrant = np.cos(t), np.sin(t)          # puissance constante
    tete, corps = y[:, :k], y[:, k:]
    corps = corps.copy()
    corps[:, -k:] = corps[:, -k:] * sortant + tete * entrant
    return corps


def lufs(chemin):
    e = ff("-i", str(chemin), "-af", "ebur128=peak=true", "-f", "null", "-")
    i = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", e)[-1])
    pk = float(re.findall(r"Peak:\s+(-?[\d.]+) dBFS", e)[-1])
    return i, pk


def main():
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    src = Path(sys.argv[1])
    sr = 44100
    empreintes = set()
    for nom, sortie, coupe, *fondu in MORCEAUX:
        orig = next(iter(sorted(src.rglob(nom))), None)
        if orig is None:
            raise SystemExit(f"{nom} introuvable dans {src}")
        y = pcm(orig, sr)
        a, b = bornes(y, sr)
        y = y[:, a:b]
        if coupe:
            y = y[:, : fin_de_phrase(y, sr, *coupe)]
        y = boucle(y, sr, fondu[0] if fondu else FONDU)
        tmp = SORTIE / (sortie + ".wav")
        y16 = np.clip(y.T, -1, 1)
        import wave
        with wave.open(str(tmp), "wb") as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr)
            w.writeframes((y16 * 32767).astype("<i2").tobytes())
        i0, _ = lufs(tmp)
        gain = CIBLE - i0
        ff("-i", str(tmp), "-af", f"volume={gain:.2f}dB,alimiter=limit=0.84:attack=5:release=80:level=false",
           "-c:a", "libmp3lame", "-b:a", "96k", "-ar", str(sr), "-ac", "2", str(SORTIE / sortie))
        tmp.unlink()
        i1, pk = lufs(SORTIE / sortie)
        # le raccord : la dernière seconde et la première doivent avoir la même énergie (± 4 dB : la fin rejoint exactement le début, l'écart restant est la montée naturelle de l'introduction)
        z = pcm(SORTIE / sortie, sr)
        e_fin = 20 * np.log10(np.sqrt((z[:, -sr:] ** 2).mean()) + 1e-9)
        e_deb = 20 * np.log10(np.sqrt((z[:, :sr] ** 2).mean()) + 1e-9)
        md5 = hashlib.md5((SORTIE / sortie).read_bytes()).hexdigest()
        if md5 in empreintes:
            raise SystemExit(f"{sortie} : identique à une autre piste")
        empreintes.add(md5)
        ok = abs(e_fin - e_deb) <= 4 and abs(i1 - CIBLE) <= 1 and pk <= -1.0
        print(f"{'OK' if ok else 'NON'} {sortie:22s} {z.shape[1] / sr / 60:4.2f} min  {i1:6.1f} LUFS  crête {pk:5.1f} dB  "
              f"raccord {e_fin:5.1f} / {e_deb:5.1f} dB  {(SORTIE / sortie).stat().st_size / 1e6:4.2f} Mo")
        if not ok:
            raise SystemExit(f"{sortie} : hors tolérance")


if __name__ == "__main__":
    main()
