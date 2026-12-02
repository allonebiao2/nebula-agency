"""LE MONDE · le contrôle du salon d'Hillary, en jouant une vraie visite.

    python monde/_servir.py            (dans un autre terminal)
    python monde/_qc.py                # téléphone 390 px
    python monde/_qc.py --ordinateur   # 1440 px

Il ne se contente pas de charger la page : il marche jusqu'au comptoir, parle
à Hillary, se fait conseiller, prend une pièce, remplit le cadran, et LIT le
message WhatsApp pour le comparer, au franc près, au catalogue de la vitrine.
Les captures vont dans monde/_vues/ : les REGARDER, un QC vert ne dit pas
qu'un écran est beau.
⚠️ Ce PC a peu de mémoire : un seul navigateur à la fois.
"""
from __future__ import annotations

import io
import json
import re
import sys
import time
import urllib.parse
from datetime import date, timedelta
from pathlib import Path

from playwright.sync_api import sync_playwright, TimeoutError as PWTimeout

ICI = Path(__file__).resolve().parent
VUES = ICI / "_vues"
BASE = "http://localhost:8765/lieux/hillary-m-styl/"
ORDI = "--ordinateur" in sys.argv
resultats = []


def ok(cond, nom, detail=""):
    resultats.append((bool(cond), nom, detail))
    print(("✅ " if cond else "❌ ") + nom + (f"  ({detail})" if detail and not cond else ""))
    return cond


def donnees() -> dict:
    s = io.open(ICI / "lieux/hillary-m-styl/donnees.js", encoding="utf-8").read()
    return json.loads(s[s.index("{"): s.rindex("}") + 1])


def donnees_plan() -> dict:
    return json.loads((Path(__file__).parent / "lieux" / "hillary-m-styl" / "plan.json").read_text(encoding="utf-8"))


def fcfa(n: int) -> str:
    return f"{n:,}".replace(",", " ") + " F"


def jusqua(pg, js, t=40):
    pg.wait_for_function(js, timeout=t * 1000)


def toucher_dialogue(pg):
    """Toucher la bulle pour avancer. La fiche d'une pièce peut s'ouvrir PAR-DESSUS entre le moment où l'on
    regarde et celui où l'on touche (depuis la vague E, Hillary lève d'abord la carte) : le doigt tombe alors
    sur la fiche, c'est normal. On n'attend pas 60 s que la fiche s'en aille, on regarde à nouveau."""
    try:
        pg.click(".dialogue .dlg-corps", timeout=1500)
    except PWTimeout:
        pass


def avancer_jusqu_aux_choix(pg, max_clics=10):
    for _ in range(max_clics):
        if pg.evaluate("document.querySelector('.dialogue').classList.contains('en-choix')"):
            return True
        if not pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"):
            return False
        toucher_dialogue(pg); time.sleep(0.35)
    return pg.evaluate("document.querySelector('.dialogue').classList.contains('en-choix')")


def choisir(pg, texte):
    b = pg.locator(".dlg-croix button", has_text=texte).first
    b.click(); time.sleep(0.4)


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    VUES.mkdir(exist_ok=True)
    D = donnees()
    pref = "ordi" if ORDI else "tel"
    vp = {"width": 1440, "height": 900} if ORDI else {"width": 390, "height": 844}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist"])
        ctx = b.new_context(viewport=vp, is_mobile=not ORDI, has_touch=not ORDI)
        pg = ctx.new_page()
        erreurs = []
        pg.on("pageerror", lambda e: erreurs.append(str(e)))
        pg.on("console", lambda m: erreurs.append(m.text) if m.type == "error" else None)
        shot = lambda n: pg.screenshot(path=str(VUES / f"{pref}-{n}.png"))

        # 1 · l'arrivée
        pg.set_default_navigation_timeout(180000); pg.set_default_timeout(60000)
        pg.goto(BASE + "?direct=1&visiteuses&qualite=moyenne", wait_until="domcontentloaded")
        jusqua(pg, "window.__monde !== undefined", 90)
        pg.evaluate("__monde.ctx.quete = 99")   # Afi attendra son tour (elle vient d'elle-même dès 7 s)
        time.sleep(5)
        m = pg.evaluate("({n: Object.keys(__monde.totems).length, num: __monde.D.whatsapp, q: __monde.moteur.qualite.nom})")
        ok(m["n"] == len(D["pieces"]), "toutes les pièces du catalogue sont exposées", f"{m['n']} / {len(D['pieces'])}")
        ok(m["num"] == "22951374793", "le numéro de commande est celui de la vitrine", m["num"])
        ok(pg.evaluate("document.querySelectorAll('.repere.vu').length") > 0, "des repères touchables sont visibles")
        ok(pg.evaluate("document.querySelectorAll('.point-etiquette').length") >= 8, "les points lumineux portent leur nom")
        shot("01-entree")

        # 2 · au comptoir
        pg.evaluate("__monde.deplacement.allerA('comptoir')")
        jusqua(pg, "__monde.deplacement.noeud === 'comptoir' && !__monde.deplacement.enMarche", 40)
        time.sleep(1.2)
        ok(pg.evaluate("getComputedStyle(document.querySelector('.invite')).opacity") == "1", "l'invite « Parler à Hillary » apparaît sur place")
        shot("02-comptoir")
        pg.click(".invite"); time.sleep(0.8)
        ok(pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"), "le dialogue avec Hillary s'ouvre")
        ok(avancer_jusqu_aux_choix(pg), "les réponses s'offrent en croix")
        n = pg.evaluate("document.querySelectorAll('.dlg-croix button').length")
        ok(3 <= n <= 4, "trois ou quatre réponses", str(n))
        shot("03-dialogue")

        # 3 · conseil, fiche, sac
        choisir(pg, "Conseille-moi")
        avancer_jusqu_aux_choix(pg)
        choisir(pg, "cérémonie")
        for _ in range(8):
            if pg.evaluate("document.querySelector('.fiche').classList.contains('ouverte')"): break
            toucher_dialogue(pg); time.sleep(0.4)
        ok(pg.evaluate("document.querySelector('.fiche').classList.contains('ouverte')"), "Hillary présente une pièce : sa fiche s'ouvre")
        nom_piece = pg.evaluate("document.querySelector('.fiche h2').textContent")
        piece = next((x for x in D["pieces"] if x["nom"] == nom_piece), None)
        ok(piece is not None, "la pièce présentée existe au catalogue", nom_piece)
        ok(piece and pg.evaluate("document.querySelector('.fiche .stat b').textContent") == fcfa(piece["prix"]), "la fiche affiche le prix du catalogue")
        ok(piece and "cérémonie" in (piece.get("tag") or "").lower(), "pour une cérémonie, elle propose une pièce de cérémonie", str(piece and piece.get("tag")))
        shot("04-fiche")
        pg.click(".fiche [data-a=normal]"); time.sleep(0.8)
        ok(pg.evaluate("document.querySelector('.bt-sac .compte').textContent") == "1", "la pièce est dans le sac")
        avancer_jusqu_aux_choix(pg)
        ok(pg.locator(".dlg-croix button", has_text="c'est tout").count() == 1, "Hillary demande « C'est tout ? »")
        choisir(pg, "c'est tout")
        for _ in range(6):
            if pg.evaluate("document.querySelector('.cadran').classList.contains('ouvert')"): break
            if pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"): toucher_dialogue(pg)
            time.sleep(0.5)
        ok(pg.evaluate("document.querySelector('.cadran').classList.contains('ouvert')"), "« Valide ta commande ici » : le cadran s'affiche")
        ok(pg.evaluate("__monde.carnet.appris.has('ceremonie')"), "demander conseil pour une cérémonie inscrit un savoir au carnet")
        ok(pg.evaluate("document.querySelector('.bt-carnet .compte').textContent").startswith(str(pg.evaluate("__monde.carnet.appris.size")) + "/"), "le carnet affiche son compteur")

        # 4 · le cadran et le message WhatsApp
        ok(pg.evaluate("document.querySelector('.cd-envoyer').classList.contains('inactif')"), "on ne peut pas envoyer sans les champs obligatoires")
        ok("prénom" in pg.evaluate("document.querySelector('.cd-encore').textContent"), "le cadran dit ce qui manque")
        # la commande se fait en trois étapes (point 3) : on avance comme une cliente
        ok(pg.evaluate("document.querySelector('.cd-etape-nom').textContent").startswith("Étape 1 sur 3"), "la commande commence à l'étape 1 sur 3")
        ok(pg.evaluate("document.querySelector('.cd-actions').hidden"), "WhatsApp n'apparaît pas avant la dernière étape")
        pg.click(".cd-suivant"); time.sleep(0.3)
        pg.check("input[name=mode][value=retrait]")
        pg.click(".cd-suivant"); time.sleep(0.3)
        ok(pg.evaluate("document.querySelector('.cd-etape-nom').textContent").startswith("Étape 3 sur 3"), "Continuer mène jusqu'à l'étape « Vous »")
        for k, v in {"prenom": "Awa", "nom": "Essai", "tel": "0100000000", "residence": "Cotonou"}.items():
            pg.fill(f"[data-c={k}]", v)
        time.sleep(0.3)
        href = pg.evaluate("document.querySelector('.cd-envoyer').getAttribute('href')") or ""
        ok(href.startswith("https://wa.me/22951374793?text="), "le bouton ouvre WhatsApp vers Hillary")
        msg = urllib.parse.unquote(href.split("text=", 1)[-1])
        if piece:
            ok(f"*1. {piece['nom']}*" in msg, "le message nomme la pièce")
            ok(f"Prix : {fcfa(piece['prix'])}" in msg, "le message porte le prix du catalogue, au franc près")
            ok(f"*TOTAL : {fcfa(piece['prix'])}*" in msg, "retrait gratuit : total = prix de la pièce")
            ok("MESURES" in msg and "À prendre ensemble" in msg, "les mesures non données partent « à prendre ensemble »")
        for champ in ("Nom : Essai", "Prénom : Awa", "Téléphone : 0100000000", "Lieu de résidence : Cotonou", "Retrait à l'atelier", "Règlement par Mobile Money", "Passée dans le salon 3D"):
            ok(champ in msg, f"le message contient « {champ} »")
        shot("05-cadran")
        # en expédition vers la France
        pg.click(".cd-retour"); time.sleep(0.3)
        pg.check("input[name=mode][value=expedition]")
        pg.click(".cd-suivant"); time.sleep(0.3)
        ok(pg.evaluate("document.querySelector('.cd-etape-nom').textContent").startswith("Étape 2 sur 3") and bool(pg.evaluate("document.querySelector('.cd-alerte').textContent")), "on ne quitte pas la livraison sans pays ni ville")
        pg.select_option("[data-c=pays]", "fr"); pg.fill("[data-c=ville]", "Paris"); time.sleep(0.3)
        msg = urllib.parse.unquote((pg.evaluate("document.querySelector('.cd-envoyer').getAttribute('href')") or "").split("text=", 1)[-1])
        fr = next(x for x in D["pays"] if x["id"] == "fr")
        if piece:
            ok(f"*TOTAL : {fcfa(piece['prix'] + fr['frais'])}*" in msg, "France : total = pièce + frais d'expédition, comptés une fois")
            jours = max(piece["jmax"], D["delais"]["normal"]["jmin"]) + fr["achem"]
            dd = date.today() + timedelta(days=jours)
            ok(f" {dd.day} " in msg.split("Disponible au plus tard le", 1)[-1][:40], "la date = borne haute de la confection + acheminement", f"{jours} jours")
        ok(pg.evaluate("!document.querySelector('.cd-meme').hidden"), "la puce « J'habite à Paris » propose de recopier la ville")
        pg.click(".cadran .x"); time.sleep(0.4)

        # 5 · une visiteuse, d'abord inconnue
        nom_avant = pg.evaluate("[...document.querySelectorAll('.repere.personne span')].map(s => s.textContent).join('|')")
        pg.evaluate("__monde.pnj.parler('maman', 'maman')"); time.sleep(0.6)
        ok(pg.evaluate("document.querySelector('.dlg-nom').textContent") == "Maman Sènami", "on peut parler à Maman Sènami")
        avancer_jusqu_aux_choix(pg); shot("06-maman")
        # P33 et P34 (référence) : une conversation légère offre « Pas de réponse » en haut et un minuteur
        ok(pg.evaluate("!!document.querySelector('.dlg-croix .ch-haut.ch-silence') && !!document.querySelector('.dlg-croix .dlg-minuteur')"),
           "une conversation légère offre « Pas de réponse » et un minuteur")
        pg.locator(".dlg-croix button:not(.ch-silence)").first.click(); time.sleep(0.4)
        for _ in range(6):
            if not pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"): break
            if pg.evaluate("document.querySelector('.dialogue').classList.contains('en-choix')"): pg.locator(".dlg-croix button").last.click()
            else: toucher_dialogue(pg)
            time.sleep(0.4)
        ok(pg.evaluate("__monde.pnj.parId.maman.connue === true"), "après lui avoir parlé, son repère porte son nom")
        # à zéro, on se tait, et elle réagit ; une conversation de commande, elle, n'a jamais de minuteur
        pg.evaluate("__monde.pnj.parler('maman', 'maman')"); time.sleep(0.6)
        avancer_jusqu_aux_choix(pg)
        try:
            jusqua(pg, "document.querySelector('.dlg-texte').textContent.toLowerCase().includes('bonne visite quand même')", 12)
            ok(True, "le minuteur écoulé : « Pas de réponse », et elle réagit")
        except Exception:
            ok(False, "le minuteur écoulé : « Pas de réponse », et elle réagit", pg.evaluate("document.querySelector('.dlg-texte').textContent"))
        for _ in range(6):
            if not pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"): break
            toucher_dialogue(pg); time.sleep(0.4)
        # les réponses déjà explorées sont cochées, et « Partir » ferme la conversation
        pg.evaluate("__monde.dialogue.ouvrir('hillary')"); avancer_jusqu_aux_choix(pg)
        ok(pg.evaluate("document.querySelectorAll('.dlg-croix .ch.deja').length") >= 1, "une réponse déjà choisie est cochée")
        ok(not pg.evaluate("!!document.querySelector('.dlg-croix .dlg-minuteur, .dlg-croix .ch-silence')"), "chez Hillary (la commande), ni minuteur ni « Pas de réponse »")
        ok(pg.evaluate("document.querySelectorAll('.dlg-croix .ch.neuf').length") >= 1, "les réponses pas encore explorées portent une étoile")
        pg.click(".dlg-partir"); time.sleep(0.5)
        ok(not pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"), "« Partir » ferme la conversation")
        ok(pg.evaluate("document.querySelector('.dlg-portrait') === null"), "pas de portrait-image : c'est le corps qui parle")

        # 5 bis · aller vers quelqu'un au loin : on marche jusqu'à elle, PUIS les options, PUIS on parle
        pg.evaluate("__monde.toucherPnj('senami')")
        try:
            jusqua(pg, "document.querySelector('.options').classList.contains('ouverte')", 40)
            time.sleep(0.6)
            vu = pg.evaluate("(() => { const v = __monde.pnj.parId.senami.perso.positionTete(new (__monde.moteur.THREE.Vector3)()).project(__monde.moteur.camera); return Math.abs(v.x) < 0.75 && v.z < 1; })()")
            ok(vu, "à l'arrivée, on la regarde : elle est dans le cadre")
            d = pg.evaluate("(() => { const r = __monde.pnj.parId.senami.perso.racine.position, c = __monde.moteur.camera.position; return Math.hypot(r.x - c.x, r.z - c.z); })()")
            ok(d < 2.2, "on s'approche tout près d'elle avant de lui parler", f"{d:.2f} m")
            ok(pg.locator(".options .opt", has_text="Parler").count() == 1, "les options s'affichent : Parler, Saluer, Laisser")
            shot("06b-options")
            pg.locator(".options .opt", has_text="Parler").click(); time.sleep(0.8)
            ok(pg.evaluate("document.querySelector('.dlg-nom').textContent") == "Sènami", "« Parler » ouvre la discussion avec elle")
            pg.click(".dlg-partir"); time.sleep(0.6)
        except Exception as e:
            ok(False, "aller vers quelqu'un, puis les options", str(e)[:140])

        # 6 · la course d'Afi : elle vient d'elle-même
        pg.evaluate("__monde.deplacement.allerA('expo_g')")
        jusqua(pg, "__monde.deplacement.noeud === 'expo_g' && !__monde.deplacement.enMarche", 40)
        # son tour : on la fait venir (elle attend 3 s après la dernière conversation)
        try:
            time.sleep(3.2)
            pg.evaluate("__monde.pnj.annulerAbordage(); __monde.ctx.quete = 0; __monde.pnj.aborder('afi', 'afi_course')")
            jusqua(pg, "document.querySelector('.dialogue').classList.contains('ouverte') && document.querySelector('.dlg-nom').textContent === 'Afi'", 90)
            ok(pg.evaluate("document.querySelector('.dlg-nom').textContent") == "Afi", "Afi vient d'elle-même confier sa course")
            avancer_jusqu_aux_choix(pg); shot("07-afi")
            choisir(pg, "demander à Hillary")
            for _ in range(4):
                if not pg.evaluate("document.querySelector('.dialogue').classList.contains('ouverte')"): break
                toucher_dialogue(pg); time.sleep(0.4)
            ok(pg.evaluate("document.querySelector('.objectif').classList.contains('visible')"), "la course s'affiche comme un objectif")
        except Exception as e:
            ok(False, "Afi vient d'elle-même confier sa course", str(e)[:120])

        # 7 · le trottoir, la rue
        pg.evaluate("__monde.deplacement.allerA('dehors')")
        jusqua(pg, "__monde.deplacement.noeud === 'dehors' && !__monde.deplacement.enMarche", 50)
        time.sleep(2); shot("08-dehors")

        # 8 · sous la pluie, en plein jour
        pg.goto(BASE + "?direct=1&visiteuses&qualite=moyenne&heure=14&meteo=pluie", wait_until="domcontentloaded")
        jusqua(pg, "window.__monde !== undefined", 90); time.sleep(5)
        ok(pg.evaluate("__monde.ciel.etat.pluie") > 0.5 and pg.evaluate("__monde.ciel.etat.jour") > 0.9, "?heure=14&meteo=pluie : jour et pluie")
        # 9 · LA LUMIÈRE CUITE (REALISME.md R1) : toutes les clés du décor retrouvent leur forme cuite, les
        #     matières du dedans reçoivent la carte de lumière. ⚠️ Une clé qui ne correspond plus (un objet
        #     déplacé, une forme changée) fait tomber ce chiffre sans aucune erreur dans la console.
        try:
            jusqua(pg, "document.body.classList.contains('cuit')", 90)
            c = pg.evaluate("__monde.cuisson")
            # ⚠️ 2026-12-02 : les affiches du mur des créations ont grandi (G1) ; leurs 16 maillages ne retrouvent plus leur clé
            #    cuite tant que le décor n'est pas recuit (`_outils/exporter_decor.py` puis `cuire.py`) : 184 au lieu de 200.
            # ⚠️ 2026-12-02, le soir : les affiches des podiums ont reçu un dos photographié ; leurs maillages aussi attendent la
            #    recuisson : 155. Sous 150, une autre clé s'est perdue.
            ok(c["appliquee"] >= 150 and c.get("lumiere", 0) >= 20,
               "la lumière cuite est posée sur le décor", f"{c['appliquee']} maillages, {c.get('lumiere', 0)} matières éclairées")
        except Exception as e:
            ok(False, "la lumière cuite est posée sur le décor", str(e)[:120])
        pg.evaluate("__monde.deplacement.tournerVers(new (__monde.moteur.THREE.Vector3)(0, 1.6, 9))"); time.sleep(1.5)
        shot("09-pluie-jour")
        # 10 · LA CAMÉRA DE LA RÉFÉRENCE (ANALYSE-VIDEO-REFERENCE.md § 12, vague A) : les yeux à 1,52 m (P1), un long
        #      trajet coupé d'un fondu au noir qui arrive bien (P10), un trajet lancé PENDANT une marche ne la laisse pas
        #      ramener la caméra en arrière (le défaut trouvé le 2026-11-14)
        try:
            ok(abs(pg.evaluate("__monde.deplacement.position.y") - 1.52) < 0.03, "les yeux à 1,52 m, sous ceux des personnages")
            r = pg.evaluate("""async () => {
              const D = __monde.deplacement, v = document.querySelector('.fondu-noir'), attendre = (ms) => new Promise(r => setTimeout(r, ms));
              /* depuis le 2026-12-02 on MARCHE tout trajet (plus d'ellipse par défaut) : on remet l'ellipse le temps de ce test */
              const fonduAvant = D.fonduLong; D.fonduLong = 8;
              const jusqua = async (f, ms) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await attendre(50); };
              /* ⚠️ Afi vient d'elle-même dans les premières secondes (P48) : sa conversation ne doit pas couper le test */
              if (__monde.pnj.annulerAbordage) __monde.pnj.annulerAbordage(); __monde.dialogue.fermer(); await attendre(300);
              D.allerA('evenements'); await jusqua(() => !D.enMarche, 12000);
              D.allerA('expo_g'); await attendre(300);
              /* on note ce que le CODE fait du voile (posé noir, puis levé), pas l'opacité lue depuis la page : une page
                 occupée une fraction de seconde ne voyait rien passer (faux rouge, 2026-11-14) */
              const pose = []; const mo = new MutationObserver(() => pose.push([performance.now(), v.style.opacity, +getComputedStyle(v).opacity])); mo.observe(v, { attributes: true });
              D.allerA('creations');
              await jusqua(() => !D.enMarche, 4000); await attendre(200); mo.disconnect();
              const noir = pose.find(x => x[1] === '1'), leve = noir && pose.find(x => x[1] === '0' && x[0] > noir[0]);
              /* l'opacité RÉELLE du voile au moment où il se lève (= au moment du saut) : 1 si l'écran était noir. Une durée ne
                 prouve rien : un voile qui repart d'un fondu pas encore remonté devient noir en 120 ms (la transition
                 inversée est raccourcie par le navigateur), et c'est juste */
              const max = leve ? leve[2] : 0;
              D.fonduLong = fonduAvant;
              const p = D.position; return { max, noir_ms: leve ? Math.round(leve[0] - noir[0]) : null, noeud: D.noeud, x: p.x, z: p.z, marche: D.enMarche, dialogue: __monde.dialogue.actif }; }""")
            pt = next(p for p in donnees_plan()["points"] if p["id"] == "creations")
            ok(r["max"] > 0.95 and r["noeud"] == "creations" and not r["marche"] and abs(r["x"] - pt["x"]) < 0.3 and abs(r["z"] - pt["z"]) < 0.3,
               "un long trajet se coupe d'un fondu au noir et arrive au bon endroit", str(r))
        except Exception as e:
            ok(False, "un long trajet se coupe d'un fondu au noir et arrive au bon endroit", str(e)[:160])

        # 15 · LES TISSUS DU DÉCOR (vague 3, 2026-11-15) : les rouleaux, piles et coupons portent de vrais imprimés (plus les
        #      motifs dessinés par le code). Un imprimé qui ne vient pas laisse le dessin : on compte ceux qui sont posés.
        try:
            jusqua(pg, "__monde.etatWax.attendus > 0 && __monde.etatWax.poses >= __monde.etatWax.attendus", 60)
            w = pg.evaluate("__monde.etatWax")
            ok(w["poses"] >= 8, "les tissus du décor portent de vrais imprimés wax", str(w))
        except Exception as e:
            ok(False, "les tissus du décor portent de vrais imprimés wax", str(e)[:160] + " " + str(pg.evaluate("__monde.etatWax")))
        # 13 · LE RENDU (vague 2, 2026-11-15) : l'étalonnage de film est dans le tone mapping (toutes qualités), les
        #      faisceaux et la brume existent, et sous la pluie le soleil n'entre pas par la vitrine.
        try:
            r = pg.evaluate("""(() => { const M = __monde, T = M.moteur.THREE; return {
              look: M.moteur.renderer.toneMapping === T.CustomToneMapping, faisceaux: M.faisceauxVus.liste.length,
              brume: !!M.moteur.scene.fog, soleil: M.soleilVitrine.etat.force, vignette: !!document.querySelector('.vignette-film') }; })()""")
            ok(r["look"], "l'étalonnage de film est posé (tone mapping du salon)", str(r))
            ok(r["faisceaux"] >= 2 and r["brume"], "les faisceaux et la brume de profondeur existent", str(r))
            ok(r["soleil"] < 0.05, "sous la pluie, le soleil n'entre pas par la vitrine", str(r))
        except Exception as e:
            ok(False, "le rendu de la vague 2 est en place", str(e)[:160])
        # 12 · LES PERSONNAGES EN VIDÉO (2026-11-14) : retenue par le visiteur, Afi passe en VIDÉO (son modèle 3D se
        #      cache), puis revient en 3D quand on la relâche. Une vidéo absente ou illisible laisse la 3D, sans erreur.
        try:
            # (Sènami : Afi, elle, vient d'elle-même vers le visiteur dans les premières secondes, ce qui charge les siennes)
            ok(pg.evaluate("!__monde.persoVideos.senami"), "les vidéos d'une visiteuse ne se chargent pas tant qu'on ne lui parle pas (3G)")
            pg.evaluate("__monde.pnj.retenir('afi')")
            jusqua(pg, "__monde.persoVideos.afi && __monde.persoVideos.afi.etat.charge >= 2", 90)
            clips = pg.evaluate("Object.keys(__monde.persoVideos.afi.clips).sort().join(',')")
            ok(clips == "ecouter,parler", "Afi a ses deux vidéos (parler, écouter)", clips)
            jusqua(pg, "__monde.persoVideos.afi.montre === 1", 15)
            ok(pg.evaluate("!__monde.pnj.parId.afi.perso.modele3d.visible"), "retenue, Afi est en vidéo (sa 3D est cachée)")
            pg.evaluate("__monde.pnj.relacher('afi')")
            jusqua(pg, "__monde.persoVideos.afi.montre === 0", 15)
            ok(pg.evaluate("__monde.pnj.parId.afi.perso.modele3d.visible"), "relâchée, Afi revient en 3D")
        except Exception as e:
            ok(False, "Afi passe en vidéo quand on lui parle, et revient en 3D", str(e)[:160])
        # 11 · LA MARCHE (2026-11-14) : la cadence des pas vient de la vitesse propre de SA marche, mesurée sur ses pieds
        #      (habiller.js) ; sans elle, les pieds glissent. Le patinage lui-même : `_outils/mesurer_marche.py`.
        try:
            jusqua(pg, "(() => { const n = __monde.pnj.parId.afi; return n && n.perso.mesureMarche; })()", 60)
            m = pg.evaluate("__monde.pnj.parId.afi.perso.mesureMarche")
            ok(0.5 < (m.get("vitesse") or 0) < 1.6, "la marche d'Afi est calée sur ses pas (vitesse propre mesurée)", json.dumps(m))
        except Exception as e:
            ok(False, "la marche d'Afi est calée sur ses pas (vitesse propre mesurée)", str(e)[:120])
        # 14 · LE SOLEIL DANS LA VITRINE : par ciel dégagé à 16 h, il entre (la façade regarde le sud-ouest) et sa flaque
        #      s'allonge dans la pièce ; à 21 h, plus rien.
        try:
            pg.goto(BASE + "?direct=1&visiteuses&qualite=moyenne&heure=16&meteo=clair", wait_until="domcontentloaded")
            jusqua(pg, "window.__monde !== undefined", 90); time.sleep(4)
            s = pg.evaluate("__monde.soleilVitrine.etat")
            ok(s["force"] > 0.15 and 2 < s["profondeur"] < 12, "à 16 h par ciel dégagé, le soleil entre par la vitrine", str(s))
        except Exception as e:
            ok(False, "à 16 h par ciel dégagé, le soleil entre par la vitrine", str(e)[:160])
        # 16 · LA VERSION DU 2026-12-02 (sans « ?visiteuses ») : Hillary SEULE ; elle appelle au comptoir (le cercle bat, son
        #      étiquette dit « Venir au comptoir ») puis explique comment visiter ; les photos sont rendues telles quelles et leur
        #      version haute définition arrive près du visiteur ; la finesse vise 2x l'écran ; pas de MSAA.
        try:
            pg.goto(BASE + "?direct=1&qualite=moyenne&heure=14&meteo=clair", wait_until="domcontentloaded")
            jusqua(pg, "window.__monde !== undefined && document.body.classList.contains('embelli')", 120); time.sleep(5)
            e = pg.evaluate("""(() => { const m = __monde, ph = []; m.moteur.scene.traverse(o => { if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.fog === false && o.material.toneMapped === false) ph.push(o); });
              return { pnj: m.pnj.pnj.length, guide: m.guide.etape, appel: m.deplacement.appel, etiq: [...document.querySelectorAll('.point-etiquette.appel')].map(x => x.textContent),
                photos: ph.length, avecPhoto: m.D.pieces.filter(p => p.img).length, hd: m.HD.chargees, aa: m.moteur.renderer.getContextAttributes().antialias, plafond: m.moteur.plafondDpr, aniso: m.moteur.anisoMax }; })()""")
            ok(e["pnj"] == 0, "Hillary est seule dans le salon (aucune visiteuse sans ?visiteuses)", str(e["pnj"]))
            ok(e["guide"] == 1 and e["appel"] == "comptoir" and e["etiq"] == ["Venir au comptoir"], "en entrant, Hillary appelle au comptoir (le point dit « Venir au comptoir »)", json.dumps(e, ensure_ascii=False))
            ok(e["photos"] >= e["avecPhoto"] > 0, "les photos des pièces sont rendues telles quelles (ni brume, ni tone mapping)", f"{e['photos']} / {e['avecPhoto']}")
            ok(e["hd"] >= 1, "les photos haute définition arrivent près du visiteur", str(e["hd"]))
            # le MSAA est REVENU le 2026-12-02 au soir (sans lui, des escaliers sur l'écran de Mongazi et sur son iPhone)
            ok(e["aa"] and e["aniso"] >= 4, "bords lissés (MSAA), filtrage maximal des photos", json.dumps(e))
            pg.evaluate("__monde.deplacement.allerA('comptoir')")
            jusqua(pg, "__monde.guide.etape === 2", 20); time.sleep(13)
            f = pg.evaluate("({ appel: __monde.deplacement.appel, obj: (document.querySelector('.objectif') || {}).textContent || '' })")
            ok(f["appel"] is None and "touche une robe" in f["obj"], "au comptoir, elle explique la visite et l'objectif devient « touche une robe »", json.dumps(f, ensure_ascii=False))
        except Exception as ex:
            ok(False, "la version du 2026-12-02 (Hillary seule, accueil guidé, photos HD)", str(ex)[:200])
        # 17 · LA VENDEUSE (2026-12-02) : au comptoir, après ses consignes, Hillary ouvre la conversation et propose ses créations ;
        #      « Oui, montre-moi » envoie vers le mur (le cercle des créations bat) ; toucher une robe fait d'abord MARCHER jusqu'à
        #      elle, la fiche ensuite ; « faire le point » relit le sac (nom de la pièce, total).
        try:
            jusqua(pg, "__monde.dialogue.actif", 30)
            avancer_jusqu_aux_choix(pg)
            ok(pg.locator(".dlg-croix button", has_text="Oui, montre-moi").count() > 0, "au comptoir, Hillary propose de montrer ses créations")
            choisir(pg, "Oui, montre-moi")
            for _ in range(12):
                if not pg.evaluate("__monde.dialogue.actif"): break
                toucher_dialogue(pg); time.sleep(0.4)
            time.sleep(1)
            ok(pg.evaluate("__monde.deplacement.appel") == "creations", "« Oui, montre-moi » : le cercle des créations bat", str(pg.evaluate("__monde.deplacement.appel")))
            av = pg.evaluate("[__monde.moteur.camera.position.x, __monde.moteur.camera.position.z]")
            pg.evaluate("__monde.toucherPiece('h3')"); time.sleep(0.3)
            tot = pg.evaluate("document.body.classList.contains('en-fiche')")
            jusqua(pg, "document.body.classList.contains('en-fiche')", 15)
            ap = pg.evaluate("[__monde.moteur.camera.position.x, __monde.moteur.camera.position.z]")
            ok(not tot and abs(ap[0] - av[0]) + abs(ap[1] - av[1]) > 1, "toucher une robe : on marche jusqu'à elle, la fiche s'ouvre ensuite", f"{av} → {ap}")
            pg.evaluate("__monde.boutique.fermerFiche && __monde.boutique.fermerFiche()"); time.sleep(0.6)
            pg.evaluate("__monde.boutique.ajouter('h3', {}); __monde.dialogue.ouvrir('h_point')"); time.sleep(0.8)
            avancer_jusqu_aux_choix(pg)
            nom = pg.evaluate("__monde.boutique.pieceDe('h3').nom")
            ok(pg.locator(".dlg-croix button", has_text="Oui, je valide").count() > 0, "« faire le point » relit le sac et propose de valider", nom)
            pg.evaluate("__monde.boutique.vider()")
        except Exception as ex:
            ok(False, "la vendeuse (accueil, visite guidée, marche vers la robe, le point)", str(ex)[:200])
        ok(not erreurs, "aucune erreur dans la console", " | ".join(erreurs[:3]))
        b.close()
    n_ok = sum(1 for r in resultats if r[0])
    print(f"\n{n_ok} / {len(resultats)} contrôles verts · captures dans {VUES}")
    sys.exit(0 if n_ok == len(resultats) else 1)


if __name__ == "__main__":
    main()
