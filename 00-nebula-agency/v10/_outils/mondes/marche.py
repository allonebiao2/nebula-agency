# -*- coding: utf-8 -*-
"""1 · LE MARCHÉ, le matin : le catalogue. Les produits quittent l'étal et se rangent dans le téléphone."""
from _base import *
M = Monde("marche", cle=(.62, 1., .5), rayon=5.)
CO, VI, RO, JA, CY, ME, BO, BF = "#1f3f9a", "#26366e", "#9a5430", "#c8924a", "#6f93c4", "#2c6b50", "#8a6242:bois", "#5c3d28:bois"
M.groupe("ile", ile(4.7, "#3a4560:pierre", CO), sol=True)
X, Z = -1.75, -1.1; E = []
E += [(uni(*[boite(.1, 3.75 if z < 0 else 2.98, .1, .02).t(X + x, 1.87 if z < 0 else 1.49, Z + z) for x in (-1.6, 1.6) for z in (-.86, .86)], *[boite(3.2, .08, .08, .02).t(X, y, Z - .86) for y in (2.1, 3.7)]), BF, .05), (uni(*[boite(.13, .05, .13, .02).t(X + x, .025, Z + z) for x in (-1.6, 1.6) for z in (-.86, .86)]), OR, .04),
      (boite(3.6, .09, 1.96, .03).t(X, 1.205, Z), BO, .06), (boite(3.44, .13, 1.8, .02).t(X, 1.09, Z), BF, .06), (uni(*[boite(.215, .9, .035, .012).t(X - 1.58 + .2433 * i, .56, Z + .84) for i in range(14)]), IVO + ":bois", .05), (uni(*[boite(.03, .9, 1.62, .01).t(X + s * 1.68, .56, Z) for s in (-1, 1)]), IVO + ":bois", .06), (boite(3.4, .06, .07, .02).t(X, .1, Z + .85), OR, .05), (boite(3.36, .9, .03, .01).t(X, .56, Z + .81), "#2a3350", .08), (boite(3.3, .05, 1.6, .02).t(X, .12, Z), BF, .07)]
E += [(carte(.86, .5, .03, .06).rx(-4).t(X - .9, .62, Z + .9), "#12172b:papier", .04), (uni(boite(.5, .05, .012, .004).rx(-4).t(X - .98, .72, Z + .925), boite(.34, .035, .012, .004).rx(-4).t(X - 1.06, .6, Z + .932), boite(.42, .035, .012, .004).rx(-4).t(X - 1.02, .52, Z + .938)), JA, .02, .3)]
E += poser(auvent(4.2, 11, 2.72, CO, IVO, 16), X, 3.84, Z - 1.2)
et = [(boite(3.1, .06, .5, .02).t(X, 2.16, Z - .66), BO, .06)] + [(uni(*[tour([(0, 0), (.13, 0), (.13, .3), (.07, .36), (.07, .44), (0, .44)], .02).t(X - 1.2 + .36 * i, 2.19, Z - .62) for i in range(4)]), CY + ":verre", .04), (uni(*[cyl(.1, .22, .02).t(X - 1.2 + .36 * i, 2.33, Z - .62) for i in range(4)]), JA + ":laque", .04), (uni(*[cyl(.082, .06, .02).t(X - 1.2 + .36 * i, 2.65, Z - .62) for i in range(4)]), OR, .03)]
M.groupe("etal", E + et + poser(pot(IVO, .5), X + .75, 2.19, Z - .62) + poser(feuillage(ME, 9, .5), X + .75, 2.47, Z - .62) + poser([(cyl(.2, .1, .02).t(0, .05), VI + ":laque", .03), (cyl(.2, .1, .02).t(0, .16), RO + ":laque", .03), (cyl(.2, .1, .02).t(0, .27), JA + ":laque", .03)], X + 1.28, 2.19, Z - .62))
def cagette(x, z, fruit, ry=0, g=0, mat="cuir"):
    r = np.random.RandomState(g); la = lambda l, a, s, y: (boite(l, .13, .025, .01).t(0, y, s) if a else boite(.025, .13, l, .01).t(s, y, 0))
    L = [(uni(*[boite(.06, .5, .06, .012).t(a * .53, .26, b * .37) for a in (-1, 1) for b in (-1, 1)], *[la(1.12, 1, s * .4, y) for s in (-1, 1) for y in (.09, .25, .41)], *[la(.8, 0, s * .56, y) for s in (-1, 1) for y in (.09, .25, .41)], *[boite(.2, .025, .78, .008).t(-.45 + .225 * i, .03, 0) for i in range(5)]), BO, .05)]
    F_ = [(-.36 + .24 * (k % 4) + r.uniform(-.02, .02), .4 + r.uniform(-.02, .02), -.22 + .22 * (k // 4)) for k in range(12)] + [(-.24 + .24 * k, .56, r.uniform(-.1, .1)) for k in range(3)]
    return poser(L + [(uni(*[oeuf(.125, .118, .125).t(*p) for p in F_]), fruit + ":" + mat, .05), (uni(*[oeuf(.055, .008, .024).rz(20).ry(40 * i).t(p[0] + .04, p[1] + .125, p[2]) for i, p in enumerate(F_) if i % 3 == 0]), ME, .02)], x, 0, z, ry)
M.groupe("fruits", cagette(-3.15, .95, "#d9752b", 14, 1) + cagette(-1.9, 1.4, "#6d9238", -8, 2) + poser(pot("#a65a3e"), .62, 0, -2.4) + poser(feuillage(ME, 13, 1.15), .62, .56, -2.4))
M.groupe("panier", poser([(tour([(0, 0), (.4, 0), (.55, .62), (.51, .62), (.37, .04), (0, .04)], .02), "#8f6a42:tissu", .045), (uni(tore(.545, .035).t(0, .62), tore(.41, .03).t(0, .03), tore(.48, .018).t(0, .32), fil([(-.54, .6, 0), (-.44, 1.06, 0), (0, 1.26, 0), (.44, 1.06, 0), (.54, .6, 0)], .032)), "#5c3d28:tissu", .035), (uni(*[boule(.15).t(.24 * math.cos(a), .52, .24 * math.sin(a)) for a in np.linspace(0, 5.2, 5)]), "#a3262c:laque", .045), (boule(.16).t(0, .64), JA + ":cuir", .045)], -.5, 0, 1.9, 24))
T = (2.15, 2.12, .15)
M.groupe("telephone", telephone(h=4.1, l=2.3, ep=.34, ecran="#141b36") + [(carte(.95, .15, .02, .05, a=.006).t(-.42, 1.42, .2), VI, .045, .1), (cyl(.11, .02, .006).rx(90).t(.86, 1.42, .2), RO, .03, .1), (carte(1.98, .4, .05, .14).t(0, -1.62, .215), "#158a5c:laque", .05, .2)] + poser(coche(IVO, .4, .1), 0, -1.62, .27), pivot=(0, 0, 0), fixe=False)
for i in range(4): M.groupe(f"case{i}", [(carte(.94, 1.14, .04, .12), IVO + ":laque", .05, .05), (carte(.82, .78, .02, .08, a=.006).t(0, .12, .026), ["#d8d3c8", "#c3cad8", "#d6ccb8", "#c5cfca"][i], .05, .15), (carte(.5, .075, .014, .035, a=.004).t(-.14, -.36, .026), "#1a2038", .03), (carte(.32, .065, .014, .03, a=.004).t(-.23, -.47, .026), [RO, CO, "#a8742c", ME][i], .03, .15), (cyl(.06, .014, .004).rx(90).t(.33, -.42, .026), "#1a2038", .025)], fixe=False)
M.groupe("socle", [(cyl(1.35, .16, .05).t(T[0], .08, T[2]), "#e4ded2:pierre", .08), (cyl(1.36, .035, .01).t(T[0], .16, T[2]), OR, .06), (cyl(1.1, .1, .03).t(T[0], .21, T[2]), VI + ":laque", .07)])
for nom, L in (("sac", sac()), ("flacon", flacon()), ("gateau", gateau()), ("basket", basket())): M.groupe(nom, L, fixe=False)
M.groupe("bulle", bulle("#158a5c:laque", 1.9, 1.05) + poser(coche(IVO, 1.05, .085), 0, .02, .1), fixe=False)
M.cuire()
