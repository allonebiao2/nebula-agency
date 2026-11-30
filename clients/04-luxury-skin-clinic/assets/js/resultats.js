/* NOS RÉSULTATS · ses avant / après, onglet par onglet (vocaux de Mme Sabrina, 30/11 au soir).
   « Je préfère que tu mettes juste les images, juste à défiler […] le plus minimaliste et simple possible, pour qu'il ne
   se prenne pas la tête […] comme s'il défilait des messages. » Donc : quatre onglets, et sous chacun SES fiches telles
   qu'elle les a envoyées, l'une sous l'autre. Rien à faire glisser. Les images arrivent au fil du défilement (la 3G).
   Les données sont LUES dans le bloc `resultats-donnees` (écrit par `_outils/_resultats.py`). Aucune bibliothèque. */
(function () {
  "use strict";
  var racine = document.getElementById("resultats");
  var bloc = document.getElementById("resultats-donnees");
  if (!racine || !bloc) return;
  var D;
  try { D = JSON.parse(bloc.textContent); } catch (e) { return; }
  if (!D || !D.cas || !D.cas.length) return;

  var DOSSIER = "assets/images/resultats/";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var son = function (n) { try { if (window.LCSons) window.LCSons.jouer(n); } catch (e) { /* jamais bloquant */ } };
  var cats = Object.keys(D.cats).filter(function (c) { return D.cas.some(function (x) { return x.cat === c; }); });
  var onglets = racine.querySelector(".res-cats"), fil = racine.querySelector(".res-fil");
  var actuelle = cats[0];

  function dessinerOnglets() {
    onglets.innerHTML = cats.map(function (c) {
      var n = D.cas.filter(function (x) { return x.cat === c; }).length;
      return '<button type="button" role="tab" data-cat="' + esc(c) + '" aria-selected="' + (c === actuelle) + '" aria-controls="resFil">' +
        esc(D.cats[c]) + '<span>' + n + '</span></button>';
    }).join("");
  }
  function dessinerFil() {
    var liste = D.cas.filter(function (x) { return x.cat === actuelle; });
    fil.innerHTML = liste.map(function (c, k) {
      // la première image de l'onglet vient tout de suite ; les suivantes, au fil du défilement
      return '<figure class="res-fiche"><img src="' + DOSSIER + esc(c.id) + '.webp" width="' + c.w + '" height="' + c.h + '" alt="' +
        esc("Résultat avant / après : " + c.titre + " (" + c.avant + ", puis " + c.apres + ")") + '"' +
        (k ? ' loading="lazy"' : "") + ' decoding="async"></figure>';
    }).join("");
  }

  onglets.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]");
    if (!b || b.dataset.cat === actuelle) return;
    actuelle = b.dataset.cat;
    dessinerOnglets(); dessinerFil(); son("page");
    // on revient au DÉBUT du nouveau fil (les onglets collent en haut : leur place ne dit pas où l'on est, le bloc oui)
    var haut = racine.getBoundingClientRect().top;
    if (haut < 0) window.scrollTo({ top: Math.max(0, haut + window.scrollY - 70), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  dessinerOnglets(); dessinerFil();
  racine.dataset.pret = "1";
})();
