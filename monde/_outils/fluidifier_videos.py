"""Rendre les vidéos des personnages FLUIDES (2026-12-02, Mongazi : « Hillary se fige à certains moments », « elle doit
être fluide et ne pas se figer, le plus réaliste possible »).

Wan 2.2 sort ses vidéos à 16 images/s : un visage à 16 i/s saccade (on dirait qu'il se fige par instants). On les passe à
32 i/s par INTERPOLATION DE MOUVEMENT (ffmpeg `minterpolate`, compensation de mouvement bidirectionnelle) : les images
intermédiaires sont calculées, pas dupliquées. Couleur et opacité sont côte à côte dans la même image (perso_video.py) :
elles bougent ensemble, l'interpolation les traite ensemble. Images clés toutes les 16 images (0,5 s) : reprendre une
boucle ou changer de vidéo ne fait plus attendre le décodeur.

Les originales (16 i/s) sont gardées dans `<dossier>/_16ips/` (jamais publiées : seules les `video-*` le sont).
Usage : python monde/_outils/fluidifier_videos.py <dossier> [--seule video-xxx.mp4] [--tel | --pleines]
"""
import os, shutil, subprocess, sys
sys.stdout.reconfigure(encoding="utf-8")
import cv2
import imageio_ffmpeg

FF = imageio_ffmpeg.get_ffmpeg_exe()


def fps(f):
    c = cv2.VideoCapture(f); v = c.get(cv2.CAP_PROP_FPS); c.release(); return v


def main():
    a = sys.argv[1:]
    dossier = a[0]
    seule = a[a.index("--seule") + 1] if "--seule" in a else None
    garde = os.path.join(dossier, "_16ips"); os.makedirs(garde, exist_ok=True)
    for nom in sorted(os.listdir(dossier)):
        if not (nom.startswith("video-") and nom.endswith(".mp4")) or (seule and nom != seule):
            continue
        tel = nom.endswith("-tel.mp4")
        if ("--tel" in a and not tel) or ("--pleines" in a and tel):
            continue
        f = os.path.join(dossier, nom)
        if fps(f) >= 30:
            print(nom, ": déjà fluide"); continue
        original = os.path.join(garde, nom)
        if not os.path.exists(original):
            shutil.copy2(f, original)
        tmp = f + ".tmp.mp4"
        filtre = "minterpolate=fps=32:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none"
        crf = "24" if tel else "21"
        r = subprocess.run([FF, "-v", "error", "-y", "-i", original, "-vf", filtre, "-c:v", "libx264", "-pix_fmt", "yuv420p",
                            "-preset", "medium", "-crf", crf, "-g", "16", "-keyint_min", "16", "-sc_threshold", "0",
                            "-movflags", "+faststart", "-an", tmp], capture_output=True, text=True)
        if r.returncode != 0 or not os.path.exists(tmp):
            print("⛔", nom, r.stderr[-300:]); continue
        os.replace(tmp, f)
        print(f"{nom} : 16 → {fps(f):.0f} i/s, {os.path.getsize(original) // 1024} → {os.path.getsize(f) // 1024} Ko", flush=True)


if __name__ == "__main__":
    main()
