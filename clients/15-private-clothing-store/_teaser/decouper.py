"""PCS. · la voix d'Alimata (ElevenLabs v4), une seule prise coupée aux silences : python decouper.py v2 → voix/alimata/NN.wav"""
import re, subprocess, sys
from pathlib import Path
from voix import PHRASES
D = Path(__file__).resolve().parent / "voix/alimata"; f = D / f"{sys.argv[1]}.mp3"
e = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(f), "-af", "silencedetect=n=-38dB:d=0.18", "-f", "null", "-"], capture_output=True, text=True, encoding="utf-8").stderr
S = list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)", e)], [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)]))
S = [s for s in S if s[1] - s[0] > .30 or s is S[-1]] # sous 0,3 s c'est une respiration dans la phrase
coupes = [0] + [(a + b) / 2 for a, b in S[:-1]] + [S[-1][1]]
assert len(coupes) == len(PHRASES) + 1, (len(coupes), S)
for k, (a, b) in enumerate(zip(coupes, coupes[1:])): subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{a:.3f}", "-t", f"{b - a:.3f}", "-i", str(f), "-ac", "1", "-ar", "48000", str(D / f"{k:02d}.wav")], check=True)
