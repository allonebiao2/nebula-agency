# -*- coding: utf-8 -*-
"""PCS. · LE TEASER : calcule les images du film.
    python rendre.py planche sortie.jpg 0,1.2,3.5     une planche d'essai (petite, rapide)   [--l 360] [--n 3] [--col 6]
    python rendre.py film [--l 1080] [--n 6] [--de 0] [--a 1140] [--dossier rendu]           les images, par morceaux de 120 : relancé, il reprend où il en était"""
import argparse, base64, http.server, io, subprocess, sys, threading, time
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
sys.stdout.reconfigure(encoding="utf-8"); ICI = Path(__file__).resolve().parent; SITE = ICI.parent / "site"
class G(http.server.SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def translate_path(self, p): p = p.split("?")[0]; return str(ICI / p[8:] if p.startswith("/teaser/") else SITE / p.lstrip("/"))
    def log_message(self, *a): pass
class S(http.server.ThreadingHTTPServer): request_queue_size = 256; daemon_threads = True
a = argparse.ArgumentParser(); a.add_argument("quoi"); a.add_argument("sortie", nargs="?"); a.add_argument("temps", nargs="?"); a.add_argument("--l", type=int); a.add_argument("--n", type=int); a.add_argument("--col", type=int, default=6); a.add_argument("--de", type=int, default=0); a.add_argument("--a", type=int, default=0); a.add_argument("--dossier", default="rendu"); a = a.parse_args()
film = a.quoi == "film"; L = a.l or (1080 if film else 360); n = a.n or (6 if film else 3); s = S(("127.0.0.1", 0), G); threading.Thread(target=s.serve_forever, daemon=True).start(); t0 = time.time()
with sync_playwright() as p:
    nav = g = None
    def ouvrir(besoin): # un navigateur neuf à chaque plan : la carte rend toute sa mémoire (sinon le PC s'étouffe au milieu du film)
        global nav, g; t1 = time.time()
        if nav: nav.close()
        nav = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"]); g = nav.new_page(viewport={"width": 500, "height": 880}); g.on("pageerror", lambda e: print("ERREUR", e, flush=True)); g.on("console", lambda m: print("·", m.text[:300], flush=True) if m.type in ("error", "warning") else None)
        g.goto(f"http://127.0.0.1:{s.server_address[1]}/teaser/index.html?l={L}{besoin}"); g.wait_for_function("window.F || window.RATE", timeout=170000); print(f"prêt en {time.time()-t1:.0f} s", flush=True)
    im = lambda t, q: base64.b64decode(g.evaluate("([t, n, q]) => F.image(t, n, q)", [t, n, q]).split(",")[1])
    if not film:
        ouvrir("&t=" + a.temps)
        T = [float(x) for x in a.temps.split(",")]; I = [Image.open(io.BytesIO(im(t, .93))) for t in T]; w, h = I[0].size; c = min(a.col, len(I)); P = Image.new("RGB", (c * (w + 6), -(-len(I) // c) * (h + 6)), "#888")
        for k, i in enumerate(I): P.paste(i, (k % c * (w + 6), k // c * (h + 6)))
        P.save(a.sortie, quality=92); print(P.size, f"{time.time()-t0:.0f} s")
    else:
        D = ICI / a.dossier; D.mkdir(exist_ok=True)
        T = .594 * 60; P = [0, 3, 8, 9, 10, 11, 12, 13, 14, 19, 24, 26, 32, 40]; P = [round(x * T) for x in P] # un plan à la fois : la carte ne porte que ce qu'il montre
        for x, y in zip(P, P[1:]):
          if y <= a.de or (a.a and x >= a.a): continue
          M = [(d, min(y, d + 120)) for d in range(x, y, 120)]; M = [m for m in M if not (D / f"{m[0]:05d}.mp4").exists()]
          if M: ouvrir(f"&plage={x/60},{y/60}")
          for d, e in M:
            f = D / f"{d:05d}.mp4"
            tmp = D / f"{d:05d}.part.mp4"; ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-c:v", "mjpeg", "-r", "60", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast", "-crf", "8", "-r", "60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", str(tmp)], stdin=subprocess.PIPE)
            for k in range(d, e): ff.stdin.write(im(k / 60, .98))
            ff.stdin.close(); assert ff.wait() == 0; tmp.replace(f); print(f"{e}/1140 · {time.time()-t0:.0f} s", flush=True)
    if nav: nav.close()
