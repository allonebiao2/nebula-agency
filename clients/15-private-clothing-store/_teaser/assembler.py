"""Colle les plans calculés et la bande-son : python _teaser/assembler.py → _teaser/PCS-teaser-4K.mp4 et PCS-teaser-TikTok.mp4 (1080 × 1920)."""
import subprocess, sys
from pathlib import Path

ICI = Path(__file__).parent; D = ICI / "rendu"
M = sorted(p for p in D.glob("*.mp4") if "part" not in p.name)
film, appel, dernier = [p for p in M if p.name < "01047"], [p for p in M if p.name >= "01140"], D / "01047.mp4"
# l'appel aux vendeurs (285 images) se glisse à l'image 1105, au temps 31 : la fin du dernier plan garde la boucle sans couture
L = [f"file '{p.name}'" for p in film + [dernier] + appel + [dernier]]
(D / "liste.txt").write_text("\n".join(L) + "\n", "utf-8"); COUPE = 1105; APPEL = 1140 + 285
CHOIX = f"select='lt(n,{COUPE})+between(n,1140,{APPEL - 1})+gte(n,{1426 + COUPE - 1047})',setpts=N/60/TB"
COMMUN = ["-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-r", "60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
          "-c:a", "aac", "-b:a", "320k", "-ar", "48000", "-t", "23.75", "-movflags", "+faststart"]
for nom, options in (("PCS-teaser-TikTok.mp4", ["-vf", CHOIX + ",scale=1080:1920:flags=lanczos", "-preset", "slow", "-crf", "15", "-maxrate", "28M", "-bufsize", "56M"]),
                     ("PCS-teaser-4K.mp4", ["-vf", CHOIX, "-preset", "veryfast", "-crf", "16", "-maxrate", "70M", "-bufsize", "140M"])):
    if sys.argv[1:] and sys.argv[1] not in nom: continue # python assembler.py 4K : une seule des deux
    tmp = ICI / (nom[:-4] + ".part.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(D / "liste.txt"), "-i", str(ICI / "son.wav"), *options, *COMMUN, str(tmp)], check=True)
    tmp.replace(ICI / nom); print(nom, round((ICI / nom).stat().st_size / 1e6, 1), "Mo", flush=True)
