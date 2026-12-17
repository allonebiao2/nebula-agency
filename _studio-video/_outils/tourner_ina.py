# -*- coding: utf-8 -*-
"""TOURNER la boutique 3D INA image par image, en 1080 x 1920, pour le teaser TikTok (2026-12-17).

Même méthode que le salon d'Hillary (`monde/_outils/captures/tourner_tiktok.py`) : l'horloge virtuelle
(`monde/_outils/captures/horloge_film.js`) fait avancer le temps de la page de 1/30 s par image, quelle que soit la
durée réelle du calcul. Les images sortent régulières, en haute définition.

    python _studio-video/_outils/tourner_ina.py <dossier de la boutique> <dossier de sortie>

Sortie : un dossier d'images JPEG par prise (chargement, porte, rayons, panier, sortie) + prises.json.
⚠️ Ce PC : 8 Go. Rien d'autre de lourd pendant un tournage.
"""
import sys, time, json, shutil, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
BOUTIQUE, SORTIE = Path(sys.argv[1]), Path(sys.argv[2])
HORLOGE = Path(__file__).resolve().parents[2] / "monde" / "_outils" / "captures" / "horloge_film.js"
FPS, L, H, ECHELLE, PORT = 30, 432, 768, 2.5, 8826
PAS = "window.__film.pas(1000/30)"

shutil.rmtree(SORTIE, ignore_errors=True); SORTIE.mkdir(parents=True)
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=BOUTIQUE,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.2)
prises, n_img = {}, 0


def filmer(pg, nom, secondes, gestes=None, tous=1):
    """Filme `secondes` de temps virtuel ; `gestes` = {seconde: code JS}. Une image sur `tous`."""
    global n_img
    d = SORTIE / nom; d.mkdir(exist_ok=True)
    g = sorted((gestes or {}).items()); t0 = time.time(); k = 0
    for i in range(int(secondes * FPS)):
        while g and g[0][0] <= i / FPS:
            code = g.pop(0)[1]
            try: pg.evaluate(code)
            except Exception as e: print("  geste raté :", code[:60], e)
        pg.evaluate(PAS)
        if i % tous == 0:
            pg.screenshot(path=str(d / f"{k:05d}.jpg"), type="jpeg", quality=93); k += 1
    prises[nom] = {"images": k, "fps": FPS // tous, "reel_s": round(time.time() - t0, 1)}
    print(f"{nom} : {k} images en {time.time() - t0:.0f} s réelles", flush=True)


try:
    with sync_playwright() as pw:
        nav = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist",
                                       "--autoplay-policy=no-user-gesture-required"])
        ctx = nav.new_context(viewport={"width": L, "height": H}, device_scale_factor=ECHELLE, is_mobile=True, has_touch=True)
        ctx.add_init_script(path=str(HORLOGE))
        pg = ctx.new_page(); erreurs = []
        pg.on("pageerror", lambda e: erreurs.append(str(e)))
        t_debut = time.time()
        pg.goto(f"http://127.0.0.1:{PORT}/index.html", wait_until="commit", timeout=60000)
        # LE CHARGEMENT : filmé une image sur deux jusqu'à « prête » (le temps réel du chargement est noté à part)
        d = SORTIE / "chargement"; d.mkdir(); k = 0; i = 0
        while True:
            try: pg.evaluate(PAS)
            except Exception: time.sleep(0.2); continue
            if i % 2 == 0:
                pg.screenshot(path=str(d / f"{k:05d}.jpg"), type="jpeg", quality=93); k += 1
            i += 1
            try:
                if pg.evaluate("() => !!window.__pret"): break
            except Exception: pass
            if time.time() - t_debut > 400: raise SystemExit("pas prête en 400 s")
        prises["chargement"] = {"images": k, "fps": 15, "reel_s": round(time.time() - t_debut, 1)}
        print(f"chargement : {k} images, prête en {time.time() - t_debut:.0f} s réelles", flush=True)
        filmer(pg, "pret", 1.5)
        filmer(pg, "porte", 6, {0.1: "window.__entrer()"})
        filmer(pg, "rayons", 6, {0.0: "window.__aller('visage')", 3.0: "window.__aller('corps')"})
        # le produit de la prise de Mongazi, ajouté hors champ, puis le panier filmé
        for _ in range(int(3 * FPS)): pg.evaluate(PAS)
        pg.evaluate("window.__aller('intime-bien-etre')")
        for _ in range(int(3.5 * FPS)): pg.evaluate(PAS)
        pg.evaluate("window.__prendre('baume-paillete')")
        for _ in range(int(3 * FPS)): pg.evaluate(PAS)
        pg.evaluate("window.__ajouter()")
        for _ in range(int(1.5 * FPS)): pg.evaluate(PAS)
        pg.evaluate("window.__reposer()")
        for _ in range(int(1.5 * FPS)): pg.evaluate(PAS)
        filmer(pg, "panier", 3, {0.1: "document.querySelector('#ouvrirPanier').click()"})
        pg.evaluate("document.querySelector('#fermerPanier').click()")
        for _ in range(int(1.2 * FPS)): pg.evaluate(PAS)
        filmer(pg, "sortie", 11, {0.1: "document.querySelector('#zones [data-z=sortie]').click()"})
        prises["message_whatsapp"] = pg.evaluate("() => decodeURIComponent((document.querySelector('#commander')||{}).href||'').split('text=')[1]||''")
        prises["erreurs"] = erreurs[:5]
        nav.close()
finally:
    srv.terminate()
(SORTIE / "prises.json").write_text(json.dumps(prises, ensure_ascii=False, indent=1), encoding="utf-8")
print(json.dumps(prises, ensure_ascii=False))
