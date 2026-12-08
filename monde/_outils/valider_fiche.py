"""LE MONDE · vérifier une FICHE DE PIÈCE (le JSON du prompt A, `_knowledge/3d-immersif/PROMPTS-CHATGPT-3D.md`).

    python monde/_outils/valider_fiche.py fiche.json [--corriger]     (--corriger écrit <fiche>-corrigee.json)

Ce que ChatGPT promet de vérifier, on le revérifie ici : une IA qui « se vérifie » se trompe encore sur la
géométrie. Sortie 0 si la fiche est bonne, 1 sinon (chaque défaut est nommé, avec l'objet en cause).

Contrôles :
  1. la structure : les clés du schéma, les types, les couleurs #RRGGBB ;
  2. chaque objet est DANS la pièce, rotation comprise (coins de son emprise au sol) ;
  3. aucune paire d'objets ne se chevauche, quand leurs hauteurs se croisent (une étagère murale à 1,20 m peut
     surplomber une banquette de 0,45 m) ;
  4. un passage d'au moins 0,90 m entre deux GRANDS meubles posés au sol (1 m et plus ; avertissement) ;
  5. la visite : 4 à 6 arrêts, chaque « objet_vise » existe, la dernière action vend (commander, rendez-vous) ;
  6. les phrases de l'hôtesse : 15 mots au plus, aucune promesse de résultat.
"""
from __future__ import annotations

import json
import math
import re
import sys
from pathlib import Path

COULEUR = re.compile(r"^#[0-9A-Fa-f]{6}$")
PROMESSES = re.compile(r"\b(efface|guéri|guérit|garanti|garantie|miracle|définitivement|100 ?%)\b", re.I)


def coins(o):
    d, p, r = o["dimensions_m"], o["position_m"], math.radians(o.get("rotation_y_deg", 0))
    l, q = d["largeur"] / 2, d["profondeur"] / 2
    c, s = math.cos(r), math.sin(r)
    return [(p["x"] + x * c + z * s, p["z"] - x * s + z * c) for x, z in ((-l, -q), (l, -q), (l, q), (-l, q))]


def grand(o):
    d = o["dimensions_m"]
    return max(d["largeur"], d["profondeur"]) >= 1.0


def se_chevauchent(a, b, marge=0.0):
    """Axes séparateurs de deux rectangles orientés (au sol)."""
    for poly in (a, b):
        for i in range(4):
            x1, z1 = poly[i]; x2, z2 = poly[(i + 1) % 4]
            nx, nz = z1 - z2, x2 - x1
            pa = [nx * x + nz * z for x, z in a]; pb = [nx * x + nz * z for x, z in b]
            n = math.hypot(nx, nz) or 1
            if max(pa) + marge * n <= min(pb) or max(pb) + marge * n <= min(pa):
                return False
    return True


def corriger(f):
    """Ce que ChatGPT fait de travers, vu sur la première vraie fiche (INA, 08/12) ; réparé ici plutôt que renvoyé."""
    notes = []
    for s in f.get("visite", []):                                      # il écrit « regarde_vers_m » au lieu de « regarde_m »
        if "regarde_m" not in s and "regarde_vers_m" in s:
            s["regarde_m"] = s.pop("regarde_vers_m"); notes.append(f"visite {s.get('ordre')} : regarde_vers_m → regarde_m")
    gardes = []
    for o in f.get("objets", []):                                      # une PERSONNE n'est pas un meuble : on la retire
        texte = (o.get("id", "") + " " + o.get("nom", "") + " " + o.get("note", "")).lower()
        if re.search(r"h[oô]tesse|personnage|personne humaine|conseill[eè]re", texte) and o.get("categorie") != "enseigne":
            notes.append(f"{o['id']} : retiré (une personne n'est pas un objet ; l'emplacement de l'hôtesse est gardé)"); continue
        gardes.append(o)
    f["objets"] = gardes
    W = f["piece"]["largeur_m"] / 2
    for o in f["objets"]:                                              # un meuble mural décrit « de profil » : on le tourne
        d, p = o["dimensions_m"], o["position_m"]
        if o.get("categorie") in ("presentoir", "miroir", "mobilier") and d["profondeur"] > 2 * d["largeur"]                 and abs(p["x"]) + d["largeur"] / 2 >= W - 0.35 and not o.get("rotation_y_deg"):
            d["largeur"], d["profondeur"] = d["profondeur"], d["largeur"]
            o["rotation_y_deg"] = 90 if p["x"] < 0 else -90
            notes.append(f"{o['id']} : tourné face à la pièce ({o['rotation_y_deg']}°), largeur et profondeur échangées")
    return f, notes


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    f = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    if "--corriger" in sys.argv:
        f, notes = corriger(f)
        sortie = Path(sys.argv[1]).with_name(Path(sys.argv[1]).stem + "-corrigee.json")
        sortie.write_text(json.dumps(f, ensure_ascii=False, indent=1), encoding="utf-8")
        for n in notes: print("🔧", n)
        print(f"→ fiche corrigée : {sortie.name}")
    erreurs, alertes = [], []
    P = f.get("piece", {})
    for k in ("largeur_m", "profondeur_m", "hauteur_m"):
        if not isinstance(P.get(k), (int, float)) or P[k] <= 0:
            erreurs.append(f"pièce : « {k} » manque ou n'est pas un nombre positif")
    for k in ("sol", "murs", "plafond"):
        c = P.get(k, {}).get("couleur", "")
        if not COULEUR.match(str(c)):
            erreurs.append(f"pièce : couleur de « {k} » invalide ({c!r}), attendu #RRGGBB")
    W, D, H = P.get("largeur_m", 0) / 2, P.get("profondeur_m", 0) / 2, P.get("hauteur_m", 0)
    objets = f.get("objets", [])
    ids = [o.get("id") for o in objets]
    for i in {x for x in ids if ids.count(x) > 1}:
        erreurs.append(f"l'identifiant « {i} » est utilisé deux fois")
    for o in objets:
        nom = o.get("id", "?")
        try:
            k = coins(o)
        except (KeyError, TypeError):
            erreurs.append(f"{nom} : dimensions_m ou position_m incomplètes"); continue
        dehors = [(round(x, 2), round(z, 2)) for x, z in k if abs(x) > W + 0.01 or abs(z) > D + 0.01]
        if dehors:
            erreurs.append(f"{nom} : sort de la pièce (coins {dehors}, pièce ±{W:.2f} × ±{D:.2f})")
        haut = o["position_m"]["y"] + o["dimensions_m"]["hauteur"]
        if haut > H + 0.01:
            erreurs.append(f"{nom} : dépasse le plafond ({haut:.2f} m pour {H:.2f} m)")
        for part in o.get("parties", []):
            if not COULEUR.match(str(part.get("couleur", ""))):
                erreurs.append(f"{nom} / {part.get('nom', '?')} : couleur invalide {part.get('couleur')!r}")
    # chevauchements et passages
    for i, a in enumerate(objets):
        for b in objets[i + 1:]:
            try:
                ya0, yb0 = a["position_m"]["y"], b["position_m"]["y"]
                ya1, yb1 = ya0 + a["dimensions_m"]["hauteur"], yb0 + b["dimensions_m"]["hauteur"]
                ca, cb = coins(a), coins(b)
            except (KeyError, TypeError):
                continue
            if ya0 < yb1 - 0.005 and yb0 < ya1 - 0.005 and se_chevauchent(ca, cb):
                erreurs.append(f"{a['id']} et {b['id']} se chevauchent")
            elif (ya0 < 0.05 and yb0 < 0.05 and grand(a) and grand(b)
                  and not se_chevauchent(ca, cb) and se_chevauchent(ca, cb, marge=0.89)):
                # seulement entre GRANDS meubles posés au sol : là où quelqu'un doit passer (une plante contre un
                # mur, un podium contre l'arche sont voulus) ; vu le 08/12 : 0,73 m derrière un comptoir, trop juste
                alertes.append(f"{a['id']} et {b['id']} : moins de 0,90 m entre eux (passage étroit ?)")
    # la visite
    v = f.get("visite", [])
    if not 4 <= len(v) <= 6:
        alertes.append(f"visite : {len(v)} arrêts (4 à 6 attendus)")
    for s in v:
        if s.get("objet_vise") not in ids:
            erreurs.append(f"visite, arrêt {s.get('ordre')} : « {s.get('objet_vise')} » n'existe pas dans les objets")
        ph = s.get("phrase_hotesse", "")
        if len(ph.split()) > 15:
            alertes.append(f"visite, arrêt {s.get('ordre')} : phrase de {len(ph.split())} mots (15 au plus)")
        if PROMESSES.search(ph):
            erreurs.append(f"visite, arrêt {s.get('ordre')} : promesse de résultat interdite dans « {ph} »")
    if v and v[-1].get("action") not in ("commander", "prendre_rdv"):
        alertes.append("visite : le dernier arrêt ne mène ni à commander ni à prendre rendez-vous")
    estimes = sum(1 for o in objets if o.get("estime")) + (1 if P.get("estime") else 0)
    print(f"Fiche « {P.get('nom', '?')} » : {len(objets)} objets, {len(f.get('lumieres', []))} lumières, "
          f"{len(v)} arrêts, {estimes} valeur(s) estimée(s)")
    for e in erreurs: print("⛔", e)
    for a in alertes: print("⚠️ ", a)
    print("✅ fiche bonne" if not erreurs else f"⛔ {len(erreurs)} erreur(s) à corriger (renvoyer à ChatGPT)")
    sys.exit(1 if erreurs else 0)


if __name__ == "__main__":
    main()
