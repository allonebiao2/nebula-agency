"""etudier.py <video> <dossier> : durée, transcription horodatée (faster-whisper), une image par seconde en planches 4x4."""
import sys, subprocess, json, os, math
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.stdout.reconfigure(encoding="utf-8")
v, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
modele = sys.argv[3] if len(sys.argv) > 3 else "small"
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=width,height,codec_type", "-of", "json", str(v)], capture_output=True, text=True).stdout)
dur = float(info["format"]["duration"]); print("durée", round(dur, 1), "s")
img = out / "img"; img.mkdir(exist_ok=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(v), "-vf", "fps=1,scale=270:-2", str(img / "s%04d.jpg")], check=True)
fr = sorted(img.glob("s*.jpg")); print(len(fr), "images")
try: police = ImageFont.truetype("arial.ttf", 18)
except Exception: police = ImageFont.load_default()
for k in range(0, len(fr), 16):
    lot = fr[k:k + 16]; w, h = Image.open(lot[0]).size
    planche = Image.new("RGB", (w * 4, h * 4), "black"); d = ImageDraw.Draw(planche)
    for i, f in enumerate(lot):
        x, y = (i % 4) * w, (i // 4) * h; planche.paste(Image.open(f), (x, y))
        d.rectangle([x, y, x + 52, y + 24], fill="black"); d.text((x + 4, y + 2), f"{k + i}s", fill="yellow", font=police)
    planche.thumbnail((1400, 1400)); planche.save(out / f"planche_{k:03d}.jpg", quality=80)
audio = out / "audio.wav"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(v), "-vn", "-ac", "1", "-ar", "16000", str(audio)], check=True)
from faster_whisper import WhisperModel
m = WhisperModel(modele, device="cpu", compute_type="int8")
segs, inf = m.transcribe(str(audio), beam_size=5, vad_filter=True)
lignes = [f"[{int(s.start)//60:02d}:{s.start%60:05.2f}] {s.text.strip()}" for s in segs]
(out / "transcription.txt").write_text(f"langue {inf.language} ({inf.language_probability:.2f})\n" + "\n".join(lignes), encoding="utf-8")
print("langue", inf.language, "·", len(lignes), "segments"); audio.unlink()
