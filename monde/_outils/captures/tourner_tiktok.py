# -*- coding: utf-8 -*-
"""TOURNER le salon d'Hillary image par image, pour un TikTok (2026-12-09).

Le salon tourne sous une HORLOGE VIRTUELLE (`horloge_film.js`) : chaque image avance le temps de 1/30 s exactement,
même si elle prend une seconde à calculer. Les images sortent donc parfaitement régulières, en 1080 × 1920, qualité haute,
finesse figée (`?dpr=2.5`, aucune adaptation).

    python monde/_servir.py --sans-construire                       (le serveur, port 8765, dans un autre terminal)
    python monde/_outils/captures/tourner_tiktok.py entree           -> monde/_vues/tiktok/entree/00000.jpg ...
    python monde/_outils/captures/tourner_tiktok.py robes --essai 15 (une image sur 15 : pour REGARDER avant de tourner)

⚠️ Ce PC : 8 Go. Rien d'autre de lourd pendant un tournage (un seul navigateur).
"""
import sys, time, json, shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
ICI = Path(__file__).resolve().parent
SORTIE = ICI.parents[1] / "_vues" / "tiktok"
URL = "http://localhost:8765/lieux/hillary-m-styl/"
FPS = 30
L, H, ECHELLE = 432, 768, 2.5                     # 1080 × 1920

# Ce qu'on cache à l'image : les boutons et cartes d'interface (le décor, Hillary et ses sous-titres restent)
CACHER = """
.maquette, .ouverture, .hud, .objectif, .invite, .point-etiquette, .pnj-nom, .carte-titre, .st-ligne, .bandes-intro,
.bt-sac, .bt-carnet, .options, .monde-etat, .sac { visibility: hidden !important; }
"""
# les phrases d'Hillary (sous-titres du salon, cachés à l'image) : notées avec leur instant, refaites en grand au montage
NOTER = """new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes)
  if (n.classList && n.classList.contains('st-ligne')) (window.__phrases = window.__phrases || []).push({ t: window.__film.t, qui: n.querySelector('b').textContent, texte: n.querySelector('span').textContent });
}).observe(document.documentElement, { childList: true, subtree: true });"""

# une robe du mur des créations, à hauteur d'yeux, face au point « creations »
MUR = """(() => { const m = __monde, p = new m.moteur.THREE.Vector3(); let best = null, bd = 1e9;
  for (const id in m.totems) { m.totems[id].getWorldPosition(p); if (p.x < 4) continue;
    const d = Math.abs(p.z + 0.6) + Math.abs(p.y - 1.6); if (d < bd) { bd = d; best = id; } }
  m.toucherPiece(best); return best; })()"""

# Chaque prise : l'adresse, le préchauffage, puis des gestes à des instants donnés (secondes du film)
PRISES = {
    "entree": {
        "url": URL + "?qualite=haute&dpr=2.5&heure=20",
        "pret": "!!document.querySelector('.ouv-entrer') && !document.querySelector('.ouv-entrer').disabled",
        "duree": 28,
        "gestes": [
            (7.7, "document.querySelector('.ouv-entrer').click()"),
            (17.0, "__monde.deplacement.allerA('comptoir')"),
        ],
    },
    "mur": {
        "url": URL + "?direct&qualite=haute&dpr=2.5&heure=20",
        "pret": "!!window.__monde && !!window.__monde.boutique",
        "chauffe": 12,
        "avant": "__monde.guide.etape = 9",
        "duree": 15,
        "gestes": [
            (0.3, "__monde.deplacement.allerA('creations')"),
            ("arrive", MUR),
        ],
    },
    "robes": {
        "url": URL + "?direct&qualite=haute&dpr=2.5&heure=20",
        "pret": "!!window.__monde && !!window.__monde.boutique",
        "chauffe": 12,
        "avant": "__monde.guide.etape = 9",
        "duree": 21,
        "gestes": [
            (0.3, "__monde.toucherPiece('h1')"),
            (6.5, "__monde.boutique.fermerFiche(); __monde.deplacement.allerA('expo_d')"),
            (9.2, "__monde.deplacement.allerA('creations')"),
            (15.0, MUR),
        ],
    },
}


def tourner(nom, essai=0, depuis=None):
    p = PRISES[nom]
    dossier = SORTIE / (nom + ("-essai" if essai else ""))
    if dossier.exists():
        shutil.rmtree(dossier)
    dossier.mkdir(parents=True)
    with sync_playwright() as pw:
        nav = pw.chromium.launch(args=["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist", "--autoplay-policy=no-user-gesture-required"])
        ctx = nav.new_context(viewport={"width": L, "height": H}, device_scale_factor=ECHELLE, is_mobile=True, has_touch=True)
        ctx.add_init_script(path=str(ICI / "horloge_film.js"))
        pg = ctx.new_page()
        erreurs = []
        pg.on("pageerror", lambda e: erreurs.append(str(e)))
        pg.goto(p["url"])
        pg.add_style_tag(content=CACHER)
        pg.evaluate(NOTER)
        # le préchauffage : le temps avance (minuteries, chargements), on ne filme pas
        t0, n = time.time(), 0
        while True:
            pg.evaluate("window.__film.pas(1000/30)")
            n += 1
            try:
                ok = pg.evaluate(p["pret"])
            except Exception:
                ok = False
            if ok:
                break
            if time.time() - t0 > 240:
                raise SystemExit("le salon ne s'est pas chargé en 4 min")
            time.sleep(0.02)
        for _ in range(int(p.get("chauffe", 0) * FPS)):
            pg.evaluate("window.__film.pas(1000/30)"); time.sleep(0.01)
        print(f"prêt après {time.time()-t0:.0f} s réelles ({n} pas)")
        if p.get("avant"):
            pg.evaluate(p["avant"])
        gestes = sorted([g for g in p["gestes"] if g[0] != "arrive"])
        apres_arrivee = [g[1] for g in p["gestes"] if g[0] == "arrive"]
        parti = False
        total = int(p["duree"] * FPS)
        t1 = time.time()
        for i in range(total):
            t = i / FPS
            while gestes and gestes[0][0] <= t:
                g = gestes.pop(0)[1]
                try:
                    pg.evaluate(g)
                except Exception as e:
                    print("geste raté :", g, e)
            if apres_arrivee and t > 1:
                marche = pg.evaluate("__monde.deplacement.enMarche")
                parti = parti or marche
                if parti and not marche:
                    print("  arrivé à", round(t, 1), "s :", pg.evaluate(apres_arrivee.pop(0)))
            pg.evaluate("window.__film.pas(1000/30)")
            if not essai or i % essai == 0:
                pg.screenshot(path=str(dossier / f"{i:05d}.jpg"), type="jpeg", quality=94)
            if i % 60 == 0:
                print(f"  {t:5.1f} s · {time.time()-t1:.0f} s réelles", flush=True)
        debut_ms = pg.evaluate("window.__film.t") - total * 1000 / FPS
        phrases = [dict(x, s=round((x["t"] - debut_ms) / 1000, 2)) for x in pg.evaluate("window.__phrases || []")]
        (dossier / "phrases.json").write_text(json.dumps(phrases, ensure_ascii=False, indent=1), encoding="utf-8")
        print("phrases :", [(x["s"], x["texte"][:40]) for x in phrases])
        print("erreurs :", erreurs[:5] or "aucune")
        nav.close()
    print("images :", dossier)


if __name__ == "__main__":
    a = sys.argv[1:]
    essai = int(a[a.index("--essai") + 1]) if "--essai" in a else 0
    tourner(a[0], essai)
