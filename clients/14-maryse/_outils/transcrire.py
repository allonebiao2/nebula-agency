# -*- coding: utf-8 -*-
"""Transcrit EN LOCAL un vocal de Maryse (faster-whisper, rien ne quitte le PC). La transcription brute va dans
`_sources/vocaux/` (hors git) ; seules les décisions qui en sortent vont dans le CONTEXT.
    python _outils/transcrire.py <vocal.m4a> [modèle]      (modèle : large-v3-turbo par défaut, déjà en cache)
"""
import subprocess
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent.parent
v = Path(sys.argv[1])
modele = sys.argv[2] if len(sys.argv) > 2 else "mobiuslabsgmbh/faster-whisper-large-v3-turbo"
out = ICI / "_sources" / "vocaux"; out.mkdir(parents=True, exist_ok=True)
wav = out / (v.stem + ".wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(v), "-vn", "-ac", "1", "-ar", "16000", str(wav)], check=True)
from faster_whisper import WhisperModel  # noqa: E402
m = WhisperModel(modele, device="cpu", compute_type="int8")
segs, inf = m.transcribe(str(wav), language="fr", beam_size=5, vad_filter=True,
                         initial_prompt="Maryse, bougies parfumées, savons décoratifs, parfums, coffrets, Cotonou, francs CFA, catalogue, Mongazi.")
lignes = [f"[{int(s.start) // 60:02d}:{s.start % 60:05.2f}] {s.text.strip()}" for s in segs]
texte = "\n".join(lignes)
(out / (v.stem + ".txt")).write_text(texte, encoding="utf-8")
wav.unlink()
print(texte)
