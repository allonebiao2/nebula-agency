"""LE MONDE · construire un lieu à partir de ses sources.

    python monde/_construire.py              # prépare le lieu pour le serveur local
    python monde/_construire.py --dist       # + assemble monde/_dist/ pour la mise en ligne
    python monde/_construire.py --partage    # la version à partager (Hillary seule, le strict nécessaire)

⛔ RÈGLE FONDATRICE (héritée de LE STANDARD) : le catalogue n'est JAMAIS recopié.
Il est LU, à chaque construction, dans la source de la vitrine d'Hillary, par le
lecteur de littéraux de LE STANDARD, qui n'exécute aucun code. Hillary change un
prix sur son site : le salon change à la construction suivante.

Ce que ce script écrit (tout est GÉNÉRÉ, rien n'est à éditer à la main) :
  lieux/hillary-m-styl/donnees.js     le catalogue, les pays, les délais, les mesures, le numéro
  lieux/hillary-m-styl/img/           les photos des pièces et le logo, copiées de la vitrine
  lieux/hillary-m-styl/polices/       ses trois polices, copiées de la vitrine
"""
from __future__ import annotations

import io
import json
import re
import shutil
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parent
sys.path.insert(0, str(RACINE / "whatsapp-agent"))
from lecteurs.js_litteral import lire_declaration  # noqa: E402

CLIENT = RACINE / "clients" / "10-hillary-m-styl"
SOURCE = CLIENT / "_vitrine_src.html"           # la source assemblée, celle que lit LE STANDARD
LIEU = ICI / "lieux" / "hillary-m-styl"


def lire_vitrine() -> dict:
    src = SOURCE.read_text(encoding="utf-8")
    d = {}
    for nom in ("PIECES", "PAYS", "DELAIS", "MESURES", "ATELIER", "TAILLES"):
        d[nom] = lire_declaration(src, nom)
    m = re.search(r'var\s+WHATSAPP\s*=\s*"(\d{8,15})"', src)
    if not m:
        raise SystemExit("⛔ numéro WhatsApp introuvable dans la vitrine : on n'en invente pas")
    d["WHATSAPP"] = m.group(1)
    m = re.search(r'var\s+AIDE\s*=\s*"([^"]*)"', src)
    d["AIDE"] = m.group(1) if m else ""
    if not d["PIECES"]:
        raise SystemExit("⛔ PIECES lu vide")
    return d


def preparer_images(pieces: list) -> None:
    dst = LIEU / "img"
    dst.mkdir(parents=True, exist_ok=True)
    src = CLIENT / "assets" / "images"
    noms = {"logo.png", "logo.webp"}
    for p in pieces:
        for cle in ("img", "img2"):
            if p.get(cle):
                noms.add(p[cle])
    manquantes = []
    for n in sorted(noms):
        f = src / n
        if not f.exists():
            manquantes.append(n)
            continue
        cible = dst / n
        if not cible.exists() or cible.stat().st_mtime < f.stat().st_mtime:
            shutil.copy2(f, cible)
    if manquantes:
        raise SystemExit(f"⛔ photos absentes de la vitrine : {manquantes}")


def preparer_polices() -> None:
    dst = LIEU / "polices"
    dst.mkdir(parents=True, exist_ok=True)
    for f in (CLIENT / "assets" / "fonts").glob("*.woff2"):
        shutil.copy2(f, dst / f.name)


def lire_faits() -> dict:
    """Ce que Mongazi tient à jour à la main (TikTok, événements, quartier).
    Une valeur vide = la fonction reste cachée dans le salon. Rien n'est inventé."""
    f = LIEU / "faits.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def ecrire_donnees(v: dict, faits: dict) -> Path:
    pieces = []
    for p in v["PIECES"]:
        q = {k: p.get(k) for k in ("id", "cat", "nom", "type", "typeLibre", "tag", "img", "img2",
                                   "prix", "jmin", "jmax", "expPrix", "expMin", "expMax",
                                   "eur", "usd", "eurExp", "usdExp", "ds") if p.get(k) is not None}
        pieces.append(q)
    donnees = {
        "source": "clients/10-hillary-m-styl/_vitrine_src.html (lu par monde/_construire.py)",
        "whatsapp": v["WHATSAPP"],
        "atelier": v["ATELIER"],
        "pays": v["PAYS"],
        "delais": v["DELAIS"],
        "mesures": v["MESURES"],
        "tailles": v["TAILLES"],
        "aide_mesures": v["AIDE"],
        "pieces": pieces,
        "faits": faits,
    }
    js = ("/* ⛔ FICHIER GÉNÉRÉ par monde/_construire.py : ne pas éditer.\n"
          "   Le catalogue est LU dans la vitrine d'Hillary, jamais recopié. */\n"
          "export const DONNEES = " + json.dumps(donnees, ensure_ascii=False, indent=1) + ";\n")
    cible = LIEU / "donnees.js"
    io.open(cible, "w", encoding="utf-8", newline="\n").write(js)
    return cible


def assembler_dist() -> Path:
    dist = ICI / "_dist"
    if dist.exists():
        shutil.rmtree(dist)
    shutil.copytree(ICI / "socle", dist / "socle")
    exclus = shutil.ignore_patterns("_*", "*.md")
    shutil.copytree(LIEU, dist / "lieux" / "hillary-m-styl", ignore=exclus)
    for f in ("_worker.js", "_headers", "index.html", "404.html"):
        if (ICI / "publier" / f).exists():
            shutil.copy2(ICI / "publier" / f, dist / f)
    return dist


def modules_salon(lieu: Path) -> list:
    """Tous les modules JavaScript que `lieu.js` importe, de proche en proche (carte d'imports comprise). En ligne, le
    navigateur les découvrait en cascade : 13 s avant que le salon démarre depuis Cotonou (mesuré le 2026-12-02)."""
    import re, os
    imap = {"three": "../../socle/vendor/three/three.module.min.js", "three/addons/": "../../socle/vendor/three/addons/"}
    motif = re.compile(r"""(?:import|export)\s*[{*\w][^'";]*?from\s*['"]([^'"]+)['"]|import\s*['"]([^'"]+)['"]""")
    def resoudre(spec, depuis):
        if spec in imap:
            return os.path.normpath(os.path.join(lieu, imap[spec]))
        for k, v in imap.items():
            if k.endswith("/") and spec.startswith(k):
                return os.path.normpath(os.path.join(lieu, v + spec[len(k):]))
        if spec.startswith("."):
            return os.path.normpath(os.path.join(os.path.dirname(depuis), spec))
        return None
    vus, pile = [], [os.path.join(lieu, "lieu.js")]
    while pile:
        f = pile.pop()
        if f in vus or not os.path.exists(f):
            continue
        vus.append(f)
        for m in motif.finditer(open(f, encoding="utf-8", errors="ignore").read()):
            r = resoudre(m.group(1) or m.group(2), f)
            if r:
                pile.append(r)
    return [os.path.relpath(f, lieu).replace(os.sep, "/") for f in vus[1:]]


def assembler_partage() -> Path:
    """La version À PARTAGER (2026-12-02, Mongazi : « déploie et envoie-moi le lien que je puisse le partager à Hillary ») :
    Hillary SEULE, donc seulement ce dont elle a besoin. Ni les visiteuses (FBX Mixamo, planches, archives), ni les PNG de
    cuisson en double, ni `prive/`. Masquée des moteurs (`noindex`, robots), en-têtes de sécurité, une heure de cache sur
    les fichiers (aucun n'a de `?v=` : jamais `immutable`). → monde/_dist/ (ignoré par git)."""
    dist = ICI / "_dist"
    if dist.exists():
        shutil.rmtree(dist)
    shutil.copytree(ICI / "socle", dist / "socle", ignore=shutil.ignore_patterns("_*", "*.md", "__pycache__"))
    src, dst = LIEU, dist / "lieux" / "hillary-m-styl"
    dst.mkdir(parents=True)
    for f in ("index.html", "lieu.js", "textes.js", "donnees.js", "plan.json", "verre.css", "faits.json", "og.jpg"):
        shutil.copy2(src / f, dst / f)
    for d in ("polices", "musique", "img", "img-hd"):
        shutil.copytree(src / d, dst / d, ignore=shutil.ignore_patterns("*.json") if d == "img-hd" else None)
    (dst / "cuisson").mkdir()
    for f in (src / "cuisson").iterdir():
        if f.suffix != ".png":
            shutil.copy2(f, dst / "cuisson" / f.name)
    (dst / "personnages" / "hillary").mkdir(parents=True)
    for f in (src / "personnages" / "hillary").iterdir():
        if f.name.startswith("video-"):
            shutil.copy2(f, dst / "personnages" / "hillary" / f.name)
    # tous les modules préchargés EN PARALLÈLE dès la page (au lieu d'une cascade d'allers-retours)
    mods = modules_salon(LIEU)
    page = (dst / "index.html").read_text(encoding="utf-8")
    liens = "".join(f'<link rel="modulepreload" href="{m}">' for m in mods)
    page = page.replace('<script type="module" src="lieu.js"></script>', liens + '<script type="module" src="lieu.js"></script>', 1)
    (dst / "index.html").write_text(page, encoding="utf-8")
    # la racine porte AUSSI l'aperçu : c'est elle qu'on partage (WhatsApp lit la page du lien, pas celle de la redirection)
    og = "".join(l for l in (LIEU / "index.html").read_text(encoding="utf-8").splitlines(True) if 'property="og:' in l or 'name="twitter:' in l)
    (dist / "index.html").write_text('<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex">' + "".join(og.splitlines()) +
        '<title>Le salon HILLARY M. STYL</title><meta http-equiv="refresh" content="0;url=lieux/hillary-m-styl/">'
        '<a href="lieux/hillary-m-styl/">Entrer dans le salon HILLARY M. STYL</a>', encoding="utf-8")
    (dist / "robots.txt").write_text("User-agent: *\nDisallow: /\n", encoding="utf-8")
    entetes = ["/*", "  X-Robots-Tag: noindex", "  X-Content-Type-Options: nosniff", "  Referrer-Policy: strict-origin-when-cross-origin",
               "  X-Frame-Options: SAMEORIGIN", "  Strict-Transport-Security: max-age=31536000", ""]
    for chemin, age in (("/lieux/hillary-m-styl/img/*", 3600), ("/lieux/hillary-m-styl/img-hd/*", 3600),
                        ("/lieux/hillary-m-styl/personnages/*", 3600), ("/socle/vendor/*", 86400)):
        entetes += [chemin, f"  Cache-Control: public, max-age={age}"]
    (dist / "_headers").write_text("\n".join(entetes) + "\n", encoding="utf-8")
    return dist


def main() -> None:
    v = lire_vitrine()
    preparer_images(v["PIECES"])
    preparer_polices()
    faits = lire_faits()
    cible = ecrire_donnees(v, faits)
    print(f"✅ {len(v['PIECES'])} pièces, {len(v['PAYS'])} pays, {len(v['MESURES'])} jeux de mesures "
          f"lus dans la vitrine · numéro {v['WHATSAPP']} · {cible.relative_to(RACINE)}")
    if "--partage" in sys.argv:
        d = assembler_partage()
        poids = sum(f.stat().st_size for f in d.rglob("*") if f.is_file())
        print(f"✅ {d.relative_to(RACINE)} (version à partager) · {sum(1 for f in d.rglob('*') if f.is_file())} fichiers · {poids/1e6:.1f} Mo")
    if "--dist" in sys.argv:
        d = assembler_dist()
        poids = sum(f.stat().st_size for f in d.rglob("*") if f.is_file())
        print(f"✅ {d.relative_to(RACINE)} assemblé · {poids/1e6:.1f} Mo")


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
