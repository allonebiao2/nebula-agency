# -*- coding: utf-8 -*-
"""_soins_3011.py · la VITAMINOTHÉRAPIE entre à la Luxury Skin Clinic (message de Mme Sabrina, transmis le 30/11).

Ses mots : « VITAMINOTHÉRAPIE · cocktails de vitamines et d'antioxydants commercialisés pour la beauté de la peau.
(Perfusion) · NIVEAU 1 : 70.000fr · Niveau 2 : 90.000fr · Niveau 3 : 120.000fr », puis « Toujours dans luxury skin
clinic ». Rangée dans les Soins du corps (le couloir des soins du VISAGE porte un caisson 3D par soin : un 9e casserait
sa disposition ; et c'est la peau entière qu'elle vise).

⛔ TROIS PRIX POUR UN SOIN : une NOTION NEUVE, donc une CASE NEUVE (`niveaux`), jamais un prix aplati. `p` garde le
plus bas (les lecteurs anciens lisent `p:(\\d+)`), et CHAQUE lecteur apprend `niveaux` ici même :
  · la fiche (svcCard) : « Dès 70 000 FCFA » + les trois niveaux, LUS dans `niveaux` ;
  · la réservation (message WhatsApp et récapitulatif) : la fourchette et les trois niveaux ;
  · la recherche commune (clinique ET INA) : « dès » devant le prix ;
  · le menu (`assets/js/menu.js`) et la visite 3D (`monde-clinique.js`) : « dès 70 000 F » ;
  · `_jsonld.py` (une offre par niveau) et `_llms.py` (llms.txt, tarifs.md) : à relancer après ce script.
Sa photo (une patiente sous perfusion) n'est PAS intégrée : origine inconnue et un visage (même règle que
consultation-peau.jpg). Le soin porte un croquis au trait, comme les autres.
Idempotent : un changement déjà fait n'est pas refait. Refuse d'écrire si un repère manque.
"""
import io
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent.parent
try:
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")
except Exception:
    pass

VITAMINO = """  {g:'corps',n:'Vitaminothérapie',a:'vitamino',tier:'',tierCls:'',p:70000,kind:'book',
   niveaux:[['Niveau 1',70000],['Niveau 2',90000],['Niveau 3',120000]],
   d:"Cocktails de vitamines et d'antioxydants pour la beauté de la peau, en perfusion.",
   c:['eclat'],
   meta:[['En perfusion','grid']],
   det:`<div class="det-h">🌿 La vitaminothérapie</div><p class="det-p">Des cocktails de vitamines et d'antioxydants, administrés en perfusion, pour la beauté de la peau.</p><p class="det-p">Trois niveaux de cocktail sont proposés : le tarif dépend du niveau.</p>`},
"""
ANCRE_GOMMAGE = "       ['Modelage','Modelage final pour une peau sublimée.']]}]}},\n"

CROQUIS = ("vitamino:'<svg viewBox=\"0 0 208 100\" fill=\"none\" stroke=\"#c9a84c\" stroke-linecap=\"round\" "
           "stroke-linejoin=\"round\"><path d=\"M104 5v7\" stroke-width=\"1.4\" opacity=\".7\"/>"
           "<path d=\"M90 13h28a4 4 0 0 1 4 4v24a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14V17a4 4 0 0 1 4-4z\" "
           "stroke-width=\"1.7\" fill=\"#c9a84c\" fill-opacity=\".08\"/>"
           "<path d=\"M86 31c6 3 12 3 18 0s12-3 18 0v10a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z\" stroke=\"none\" "
           "fill=\"#c9a84c\" fill-opacity=\".2\"/><path d=\"M95 21h10M95 26h6\" stroke-width=\"1.1\" opacity=\".5\"/>"
           "<path d=\"M104 55v7\" stroke-width=\"1.5\"/>"
           "<path d=\"M104 65c2.6 3.2 4 5.4 4 7.2a4 4 0 0 1-8 0c0-1.8 1.4-4 4-7.2z\" stroke-width=\"1.4\" "
           "fill=\"#c9a84c\" fill-opacity=\".35\"/><path d=\"M104 80c0 6 6 8 14 8h30\" stroke-width=\"1.4\" opacity=\".6\"/>"
           "<g stroke-width=\"1.2\" opacity=\".7\"><circle cx=\"66\" cy=\"30\" r=\"3\"/><circle cx=\"56\" cy=\"46\" r=\"2.2\"/>"
           "<circle cx=\"142\" cy=\"24\" r=\"2.6\"/></g>"
           "<path d=\"M158 46l1.8 5 5 1.8 -5 1.8 -1.8 5 -1.8 -5 -5 -1.8 5 -1.8z\" stroke-width=\"1.2\" fill=\"#c9a84c\" "
           "fill-opacity=\".45\"/><path d=\"M48 66l1.44 4 4 1.44 -4 1.44 -1.44 4 -1.44 -4 -4 -1.44 4 -1.44z\" "
           "stroke-width=\"1.2\" fill=\"#c9a84c\" fill-opacity=\".45\"/></svg>',\n")
ANCRE_CROQUIS = "capillaire:'<svg"

# (repère exact, remplacement) : chaque repère doit exister la première fois, et le remplacement le rend introuvable
CLINIQUE = [
    # la fiche : le prix d'en-tête
    ("""  const price=s.p===0?`<div class="svc-price free">Offert</div>`
    :`<div class="svc-price">${fmt(s.p)} <small>FCFA</small></div>`;""",
     """  const price=s.niveaux?`<div class="svc-price"><small>Dès</small> ${fmt(Math.min(...s.niveaux.map(n=>n[1])))} <small>FCFA</small></div>`
    :s.p===0?`<div class="svc-price free">Offert</div>`
    :`<div class="svc-price">${fmt(s.p)} <small>FCFA</small></div>`;
  /* (30/11) un soin à NIVEAUX : chaque niveau et son prix, lus dans s.niveaux, jamais recopiés */
  const niv=s.niveaux?`<div class="svc-niv">${s.niveaux.map(n=>`<span><b>${n[0]}</b><em>${fmt(n[1])} <small>FCFA</small></em></span>`).join('')}</div>`:'';"""),
    ("""      <p class="svc-d">${s.d}</p>
      <div class="svc-concerns">""",
     """      <p class="svc-d">${s.d}</p>${niv}
      <div class="svc-concerns">"""),
    # la réservation : la ligne du message et le récapitulatif
    ("""  const tarifLine=(s.p>0)?`   Tarif : ${fmt(s.p)} FCFA`:`   Tarif : sur devis`;""",
     """  const tarifLine=s.niveaux?`   Tarif : selon le niveau, de ${fmt(Math.min(...s.niveaux.map(n=>n[1])))} à ${fmt(Math.max(...s.niveaux.map(n=>n[1])))} FCFA\\n   (${s.niveaux.map(n=>n[0]+' : '+fmt(n[1])+' FCFA').join(' · ')})`
    :(s.p>0)?`   Tarif : ${fmt(s.p)} FCFA`:`   Tarif : sur devis`;"""),
    ("""  const tarifTxt=(s.p>0)?fmt(s.p)+' FCFA':'Sur devis';""",
     """  const tarifTxt=s.niveaux?fmt(Math.min(...s.niveaux.map(n=>n[1])))+' à '+fmt(Math.max(...s.niveaux.map(n=>n[1])))+' FCFA'
    :(s.p>0)?fmt(s.p)+' FCFA':'Sur devis';"""),
    # la recherche commune
    ("""  else priceHtml=`<span class="search-result-price">${item.price.toLocaleString('fr-FR')} FCFA</span>`;""",
     """  else priceHtml=`<span class="search-result-price">${item.raw&&item.raw.niveaux?'dès ':''}${item.price.toLocaleString('fr-FR')} FCFA</span>`;"""),
    # le style des niveaux, posé juste après celui des repères
    (""".svc-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px;}""",
     """.svc-meta{display:flex;flex-wrap:wrap;gap:7px;margin-top:13px;}
.svc-niv{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:12px;}
.svc-niv span{display:flex;flex-direction:column;gap:2px;padding:8px 9px;border:1px solid rgba(201,168,76,.35);border-radius:10px;
  font-family:'Cormorant Garamond',serif;font-size:1.02rem;font-weight:600;color:var(--or-texte,#8a6a2a);white-space:nowrap;}
.svc-niv b{font-family:'Jost',sans-serif;font-size:.56rem;font-weight:500;letter-spacing:.1em;text-transform:uppercase;color:var(--gris);}
.svc-niv em{font-style:normal;}
.svc-niv small{font-family:'Jost',sans-serif;font-size:.5rem;font-weight:500;letter-spacing:.06em;color:var(--gris);}"""),
    # la famille
    ("""intro:"Exfoliation, modelage et bien-être pour une peau sublimée."},""",
     """intro:"Exfoliation, modelage et vitaminothérapie pour une peau sublimée."},"""),
]
INA = [
    ("""  else priceHtml=`<span class="search-result-price">${item.price.toLocaleString('fr-FR')} FCFA</span>`;""",
     """  else priceHtml=`<span class="search-result-price">${item.raw&&item.raw.niveaux?'dès ':''}${item.price.toLocaleString('fr-FR')} FCFA</span>`;"""),
]
MENUS = [
    ("{n:'Soins du corps',subs:['Gommage Luxury']}", "{n:'Soins du corps',subs:['Gommage Luxury','Vitaminothérapie']}"),
    ("{label:'Soins Corps',items:['Gommage Luxury']}", "{label:'Soins Corps',items:['Gommage Luxury','Vitaminothérapie']}"),
]
MENU_JS = [
    ("""            '<span class="lm-px">' + (x.s.p ? fcfa(x.s.p) : 'Sur devis') + '</span></button>';""",
     """            '<span class="lm-px">' + (x.s.niveaux ? 'dès ' + fcfa(Math.min.apply(null, x.s.niveaux.map(function (n) { return n[1]; })))
              : x.s.p ? fcfa(x.s.p) : 'Sur devis') + '</span></button>';"""),
]
MONDE = [
    ("""const fcfa = (n) => (n || 0).toLocaleString("fr-FR").replace(/\\u202f|\\u00a0/g, " ") + " F";""",
     """const fcfa = (n) => (n || 0).toLocaleString("fr-FR").replace(/\\u202f|\\u00a0/g, " ") + " F";
// (30/11) un soin à NIVEAUX (la Vitaminothérapie) n'a pas UN prix : « dès » le plus bas, lu dans s.niveaux
const tarif = (s) => (s.niveaux ? "dès " + fcfa(Math.min(...s.niveaux.map((n) => n[1]))) : fcfa(s.p));"""),
    ("""<small>${esc(duree(s))}</small></span><em>${fcfa(s.p)}</em>""",
     """<small>${esc(duree(s))}</small></span><em>${tarif(s)}</em>"""),
    ("""<div class="s3d-prix"><span>Tarif<b>${fcfa(s.p)}</b></span>${duree(s)""",
     """<div class="s3d-prix"><span>Tarif<b>${tarif(s)}</b></span>${duree(s)"""),
    ("""<h3>Exfolier, modeler, apaiser.</h3>""", """<h3>Exfolier, nourrir, sublimer.</h3>"""),
]


def appliquer(chemin, regles, faits):
    s = chemin.read_text(encoding="utf-8")
    for a, b in regles:
        if b in s:
            continue
        if a not in s:
            raise SystemExit(f"{chemin.name} : repère introuvable :\n{a[:160]}")
        s = s.replace(a, b)
        faits.append(f"{chemin.name} : {a.strip()[:50]}…")
    return s


def main():
    faits = []
    p = ICI / "luxury-skin-clinic.html"
    s = appliquer(p, CLINIQUE + [MENUS[0]], faits)
    if "n:'Vitaminothérapie'" not in s:
        if s.count(ANCRE_GOMMAGE) != 1:
            raise SystemExit("fin du Gommage Luxury introuvable (ou en double)")
        s = s.replace(ANCRE_GOMMAGE, ANCRE_GOMMAGE + VITAMINO, 1)
        faits.append("Vitaminothérapie ajoutée à SERVICES")
    if "vitamino:'<svg" not in s:
        if s.count(ANCRE_CROQUIS) != 1:
            raise SystemExit("croquis : repère introuvable")
        s = s.replace(ANCRE_CROQUIS, CROQUIS + ANCRE_CROQUIS, 1)
        faits.append("croquis de la Vitaminothérapie")
    p.write_text(s, encoding="utf-8")

    for nom, regles in (("ina-luxury.html", INA + [MENUS[1]]), ("index.html", [MENUS[0]])):
        q = ICI / nom
        q.write_text(appliquer(q, regles, faits), encoding="utf-8")
    for rel, regles in (("assets/js/menu.js", MENU_JS), ("assets/js/salon3d/monde-clinique.js", MONDE)):
        q = ICI / rel
        q.write_text(appliquer(q, regles, faits), encoding="utf-8")

    print("\n".join("  · " + f for f in faits) or "  déjà à jour")
    # contrôle : la liste des soins telle qu'elle est maintenant
    import re
    m = re.search(r"const SERVICES=\[(.*?)\n\];", s, re.S)
    for x in re.finditer(r"\{g:'([a-z]+)',n:'([^']+)'.*?p:(\d+),kind:'book',(\n\s*niveaux:(\[.*?\]\]))?", m.group(1), re.S):
        niv = (" niveaux " + x.group(5)) if x.group(5) else ""
        print(f"  {x.group(1):12} {x.group(2):36} {int(x.group(3)):>9,} F{niv}".replace(",", " "))


if __name__ == "__main__":
    main()
