# -*- coding: utf-8 -*-
"""_afro_3011.py · « Le Hair Spa » devient L’AFRO HEAD SPA (flyers complets de Mme Sabrina, transmis le 30/11).

Ses mots (« C'est dans la catégorie soin capillaire ») et ses flyers : « L'Afro Head Spa · L'art du soin capillaire.
Une approche moderne et complète de l'entretien capillaire. Un soin inspiré des techniques de référence du Japon, de la
Corée et des États-Unis, adapté aux besoins des cheveux texturés. Un soin personnalisé selon l'état de vos cheveux.
Recommandé 2 fois par mois. Pour des cheveux plus sains, forts et durables. » Cinq formules :
  Le multivitaminé 15 000 · L'anti casse 15 000 · L'antipelliculaire 15 000 · Psoriasis solution 20 000 · Le detox 15 000.
C'est la nouvelle version du Hair Spa (même prix de base, même rituel inspiré du Japon) : on le TRANSFORME à sa place,
on n'en ajoute pas un second (deux « spa » à 15 000 F aux fréquences contraires, 1 et 2 fois par mois, se
contrediraient). Son texte détaillé du Hair Spa est gardé, sa fréquence suit le nouveau flyer.
Orthographe des flyers corrigée sur le site : « psioriass » → psoriasis, « du cheveux » → des cheveux, « Detoxifier » →
Détoxifier. ⚠️ Le nom porte une apostrophe TYPOGRAPHIQUE (’) : une apostrophe droite casserait `n:'…'` et les lecteurs.
LES FORMULES = la case `niveaux` (déjà lue partout : fiche, réservation, recherche, menu, 3D, JSON-LD, tarifs), avec un
3e élément, la description : un palier qui a une description s'appelle une FORMULE.
Idempotent. Puis `python _outils/_jsonld.py` et `python _outils/_llms.py`.
"""
import io
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent
try:
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
except Exception:
    pass

NOM = "L’Afro Head Spa"
TETE_ANCIENNE = """  {g:'capillaires',n:'Le Hair Spa',a:'hairspa',tier:'',tierCls:'',p:15000,kind:'book',
   d:"Rituel capillaire & détente profonde — Soin du cuir chevelu • Relaxation intense • Expertise capillaire.",
   c:['cuir-sensible','secs','bienetre'],
   meta:[['1 fois / mois','repeat']],
   det:`<div class="det-h">🌿 Une expérience unique entre bien-être & science capillaire</div>"""
TETE_NOUVELLE = """  {g:'capillaires',n:'L’Afro Head Spa',a:'hairspa',tier:'',tierCls:'',p:15000,kind:'book',
   niveaux:[['Le multivitaminé',15000,'Hydratation et nutrition intense du cuir chevelu et des cheveux'],['L’anti-casse',15000,'Réparation et force capillaire'],['L’antipelliculaire',15000,'Traitement médical des pellicules'],['Psoriasis solution',20000,'Traitement avancé du psoriasis et retrait des plaques'],['Le détox',15000,'Détoxifier et exfolier le cuir chevelu']],
   d:"L’art du soin capillaire : une approche moderne et complète de l’entretien capillaire, adaptée aux besoins des cheveux texturés.",
   c:['cuir-sensible','secs','abimes','bienetre'],
   meta:[['2 fois / mois','repeat'],['Selon l’état de vos cheveux','grid']],
   det:`<div class="det-h">🌿 L’Afro Head Spa</div><p class="det-p">Un soin inspiré des techniques de référence du Japon, de la Corée et des États-Unis, adapté aux besoins des cheveux texturés. Un soin personnalisé selon l’état de vos cheveux, pour des cheveux plus sains, forts et durables.</p><figure class="det-flyers"><img src="assets/images/soins/afro-head-spa.webp" alt="L’Afro Head Spa, Luxury Skin Clinic : une approche moderne et complète de l’entretien capillaire" loading="lazy" decoding="async" width="608" height="1080"><img src="assets/images/soins/afro-head-spa-formules.webp" alt="Les cinq formules de l’Afro Head Spa et leurs tarifs" loading="lazy" decoding="async" width="608" height="1080"></figure><div class="det-h">🌿 Une expérience unique entre bien-être & science capillaire</div>"""
FREQ_ANCIENNE = "<li>1 fois par mois pour des résultats optimaux et durables</li>"
FREQ_NOUVELLE = "<li>2 fois par mois, pour des cheveux plus sains, forts et durables</li>"
PROTO_ANCIEN = """   protocol:{type:'list',h:'Le rituel',items:[
     "Technique japonaise : eau, massage et soins","Analyse du cuir chevelu incluse",
     "Détente profonde et cuir chevelu rééquilibré"]}},"""
PROTO_NOUVEAU = """   protocol:{type:'list',h:'L’esprit du soin',items:[
     "Un soin personnalisé selon l’état de vos cheveux","Recommandé 2 fois par mois",
     "Pour des cheveux plus sains, forts et durables"]}},"""

# la fiche : un palier qui a une description (une FORMULE) s'affiche en ligne, avec son détail
CARTE = [
    ("""  const niv=s.niveaux?`<div class="svc-niv">${s.niveaux.map(n=>`<span><b>${n[0]}</b><em>${fmt(n[1])} <small>FCFA</small></em></span>`).join('')}</div>`:'';""",
     """  const niv=!s.niveaux?'':s.niveaux[0][2]
    ?`<div class="svc-form">${s.niveaux.map(n=>`<div><span><b>${n[0]}</b><small>${n[2]}</small></span><em>${fmt(n[1])} <small>FCFA</small></em></div>`).join('')}</div>`
    :`<div class="svc-niv">${s.niveaux.map(n=>`<span><b>${n[0]}</b><em>${fmt(n[1])} <small>FCFA</small></em></span>`).join('')}</div>`;"""),
    (""".svc-niv em{font-style:normal;}""",
     """.svc-niv em{font-style:normal;}
/* (30/11) les FORMULES (un palier qui a sa description : l’Afro Head Spa) : une ligne chacune */
.svc-form{display:flex;flex-direction:column;margin-top:12px;border-top:1px solid rgba(201,168,76,.3);}
.svc-form>div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;border-bottom:1px solid rgba(201,168,76,.18);}
.svc-form span{display:flex;flex-direction:column;gap:2px;min-width:0;}
.svc-form b{font-family:'Cormorant Garamond',serif;font-size:1.02rem;font-weight:600;color:var(--noir,#1f1e1a);}
.svc-form span small{font-size:.72rem;line-height:1.35;color:var(--gris);}
.svc-form em{font-style:normal;font-family:'Cormorant Garamond',serif;font-size:1.05rem;font-weight:600;white-space:nowrap;color:var(--or-texte,#8a6a2a);}
.svc-form em small{font-family:'Jost',sans-serif;font-size:.5rem;letter-spacing:.06em;color:var(--gris);}
.det-flyers{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 4px;}
.det-flyers img{width:100%;height:auto;border-radius:10px;display:block;}"""),
    # la réservation : « selon la formule » quand ce sont des formules
    ("""  const tarifLine=s.niveaux?`   Tarif : selon le niveau, de""",
     """  const tarifLine=s.niveaux?`   Tarif : selon ${s.niveaux[0][2]?'la formule':'le niveau'}, de"""),
]
MENUS = [("'Consultation Capillaire Premium','Le Hair Spa','Mésothérapie ANAGEN'", "'Consultation Capillaire Premium','L’Afro Head Spa','Mésothérapie ANAGEN'")]


def remplacer(s, a, b, nom):
    if b in s:
        return s, False
    if s.count(a) != 1:
        raise SystemExit(f"{nom} : repère introuvable (ou en double) :\n{a[:150]}")
    return s.replace(a, b), True


def main():
    faits = []
    p = ICI / "luxury-skin-clinic.html"
    s = p.read_text(encoding="utf-8")
    for a, b, nom in [(TETE_ANCIENNE, TETE_NOUVELLE, "fiche"), (FREQ_ANCIENNE, FREQ_NOUVELLE, "fréquence"),
                      (PROTO_ANCIEN, PROTO_NOUVEAU, "protocole")] + [(a, b, "lecteur") for a, b in CARTE] + [(a, b, "menu") for a, b in MENUS]:
        s, ok = remplacer(s, a, b, nom)
        if ok:
            faits.append(nom)
    p.write_text(s, encoding="utf-8")
    for nom in ("index.html", "ina-luxury.html"):
        q = ICI / nom
        t = q.read_text(encoding="utf-8")
        for a, b in MENUS:
            t, ok = remplacer(t, a, b, nom)
            if ok:
                faits.append(nom + " menu")
        q.write_text(t, encoding="utf-8")
    print("luxury-skin-clinic.html :", ", ".join(faits) or "déjà à jour")
    assert "n:'Le Hair Spa'" not in s and s.count("n:'" + NOM + "'") == 1


if __name__ == "__main__":
    main()
