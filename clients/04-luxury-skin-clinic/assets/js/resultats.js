/* NOS RÉSULTATS · les avant / après des patientes de Mme Sabrina (vague B du 30/11).
   Mongazi : « super immersif, que les personnes puissent vraiment se retrouver dedans et avoir plus envie de faire
   confiance à Sabrina ». Sabrina : « catégorie par catégorie ».
   On choisit sa catégorie, puis ce qui nous gêne ; chaque patiente apparaît dans un grand comparateur qu'on fait
   glisser. Une seule animation qu'on n'a pas demandée : le premier passage du fil, quand la scène entre dans l'écran.
   Les données sont LUES dans le bloc `resultats-donnees` de la page (écrit par `_outils/_resultats.py`), jamais
   recopiées ici. Aucune bibliothèque. */
(function () {
  "use strict";
  var racine = document.getElementById("resultats");
  var bloc = document.getElementById("resultats-donnees");
  if (!racine || !bloc) return;
  var D;
  try { D = JSON.parse(bloc.textContent); } catch (e) { return; }
  if (!D || !D.cas || !D.cas.length) return;

  var DOSSIER = "assets/images/resultats/";
  var NUM = window.WHATSAPP_NUM || "2290167975626";
  var reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var son = function (n) { try { if (window.LCSons) window.LCSons.jouer(n); } catch (e) { /* le son n'est jamais bloquant */ } };
  var $ = function (s) { return racine.querySelector(s); };

  var cats = Object.keys(D.cats).filter(function (c) { return D.cas.some(function (x) { return x.cat === c; }); });
  var etat = { cat: cats[0], souci: null, i: 0, x: 50, touche: false };

  /* ---------- les catégories et les soucis ---------- */
  function soucisDe(cat) {
    return Object.keys(D.soucis).filter(function (k) {
      return D.soucis[k].cat === cat && D.cas.some(function (x) { return x.souci === k; });
    });
  }
  function liste() { return D.cas.filter(function (x) { return x.souci === etat.souci; }); }

  function dessinerCats() {
    $(".res-cats").innerHTML = cats.map(function (c) {
      var n = D.cas.filter(function (x) { return x.cat === c; }).length;
      return '<button type="button" role="tab" data-cat="' + esc(c) + '" aria-selected="' + (c === etat.cat) + '">' +
        esc(D.cats[c]) + '<span>' + n + '</span></button>';
    }).join("");
  }
  function dessinerSoucis() {
    $(".res-soucis").innerHTML = soucisDe(etat.cat).map(function (k) {
      var n = D.cas.filter(function (x) { return x.souci === k; }).length;
      return '<button type="button" data-souci="' + esc(k) + '" aria-pressed="' + (k === etat.souci) + '">' +
        esc(D.soucis[k].nom) + '<span>' + n + (n > 1 ? " patientes" : " patiente") + '</span></button>';
    }).join("");
  }
  function dessinerBande() {
    var l = liste();
    $(".res-bande").innerHTML = l.map(function (c, k) {
      return '<button type="button" role="listitem" data-i="' + k + '" aria-current="' + (k === etat.i) + '" aria-label="' +
        esc(c.titre + ", " + c.avant + " puis " + c.apres) + '"><img src="' + DOSSIER + esc(c.id) + '-mini.webp" alt="" loading="lazy" decoding="async"></button>';
    }).join("");
    $(".res-bande").hidden = l.length < 2;
  }

  /* ---------- le comparateur ---------- */
  var comp = $(".res-comp"), poignee = $(".res-poignee"), imgAv = $(".res-avant"), imgAp = $(".res-apres");
  function poser(x) {
    etat.x = Math.max(0, Math.min(100, x));
    comp.style.setProperty("--x", etat.x + "%");
    poignee.setAttribute("aria-valuenow", Math.round(etat.x));
    poignee.setAttribute("aria-valuetext", etat.x > 60 ? "On voit surtout l'avant" : etat.x < 40 ? "On voit surtout l'après" : "Moitié avant, moitié après");
  }
  function montrer(k, depuis) {
    var l = liste();
    if (!l.length) return;
    etat.i = (k + l.length) % l.length;
    var c = l[etat.i];
    comp.classList.add("change");
    var fini = function () {
      comp.style.aspectRatio = c.w + " / " + c.h;
      imgAv.src = DOSSIER + c.id + "-avant.webp";
      imgAp.src = DOSSIER + c.id + "-apres.webp";
      imgAv.alt = c.titre + " : " + c.avant;
      imgAp.alt = c.titre + " : " + c.apres;
      $(".res-lab-av").textContent = c.avant;
      $(".res-lab-ap").textContent = c.apres;
      var sc = $(".res-sceau");
      sc.textContent = c.duree || "";
      sc.hidden = !c.duree;
      $(".res-compte").textContent = (l.length > 1 ? (etat.i + 1) + " sur " + l.length + " · " : "") + D.soucis[c.souci].nom;
      $(".res-nom").textContent = c.titre;
      $(".res-phrase").textContent = c.phrase || "";
      $(".res-phrase").hidden = !c.phrase;
      var m = $(".res-marque");
      m.textContent = c.marque ? "Avec la gamme " + c.marque : "";
      m.hidden = !c.marque;
      var voir = $(".res-voir");
      voir.hidden = !c.fiche;
      var quand = c.duree ? " (en " + c.duree + ")" : (c.avant !== "Avant" ? " (" + c.avant + ", puis " + c.apres + ")" : "");
      var msg = "Bonjour Mme Sabrina ✨\nJ'ai vu sur votre site le résultat « " + c.titre + " »" + quand + ".\n" +
        "J'ai le même souci : " + D.soucis[c.souci].nom.toLowerCase() + ". J'aimerais votre avis sur le soin qui me conviendrait.";
      $(".res-wa").href = "https://wa.me/" + NUM + "?text=" + encodeURIComponent(msg);
      [].forEach.call(racine.querySelectorAll(".res-bande [data-i]"), function (b) { b.setAttribute("aria-current", String(+b.dataset.i === etat.i)); });
      var actif = racine.querySelector('.res-bande [aria-current="true"]');
      if (actif && actif.scrollIntoView && depuis !== "init") {
        var bd = $(".res-bande");
        bd.scrollTo({ left: actif.offsetLeft - bd.clientWidth / 2 + actif.clientWidth / 2, behavior: reduit ? "auto" : "smooth" });
      }
      poser(50);
      comp.classList.remove("change");
      precharger(l[(etat.i + 1) % l.length]);
    };
    if (reduit || depuis === "init") fini(); else setTimeout(fini, 180);
    if (depuis && depuis !== "init") son("page");
  }
  function precharger(c) {
    if (!c) return;
    var f = function () { new Image().src = DOSSIER + c.id + "-avant.webp"; new Image().src = DOSSIER + c.id + "-apres.webp"; };
    // requestIdleCallback prend des OPTIONS en second argument, pas un délai : l'erreur arrêtait le démarrage (30/11)
    if (window.requestIdleCallback) window.requestIdleCallback(f, { timeout: 1500 }); else setTimeout(f, 600);
  }

  /* le glissé : à la souris, au doigt (le défilement vertical reste libre : touch-action pan-y) */
  var tire = false;
  function versX(e) { var r = comp.getBoundingClientRect(); return ((e.clientX - r.left) / r.width) * 100; }
  comp.addEventListener("pointerdown", function (e) {
    tire = true; arreterIntro();
    if (!etat.touche) { etat.touche = true; son("goutte"); }
    try { comp.setPointerCapture(e.pointerId); } catch (er) { /* rien */ }
    poser(versX(e));
  });
  comp.addEventListener("pointermove", function (e) { if (tire) poser(versX(e)); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (t) { comp.addEventListener(t, function () { tire = false; }); });
  poignee.addEventListener("keydown", function (e) {
    var pas = e.shiftKey ? 20 : 5, k = e.key;
    if (k === "ArrowLeft" || k === "ArrowDown") poser(etat.x - pas);
    else if (k === "ArrowRight" || k === "ArrowUp") poser(etat.x + pas);
    else if (k === "Home") poser(0);
    else if (k === "End") poser(100);
    else return;
    e.preventDefault(); arreterIntro();
  });

  /* le premier passage du fil : une fois, quand la scène entre dans l'écran */
  var intro = 0;
  function arreterIntro() { if (intro) { cancelAnimationFrame(intro); intro = 0; } }
  function jouerIntro() {
    if (reduit) return;
    var t0 = performance.now(), pts = [50, 84, 16, 50], dur = 2100;
    var pas = function (t) {
      var k = Math.min(1, (t - t0) / dur), seg = k * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(seg)), f = seg - i;
      var e = f * f * (3 - 2 * f);
      poser(pts[i] + (pts[i + 1] - pts[i]) * e);
      intro = k < 1 ? requestAnimationFrame(pas) : 0;
    };
    intro = requestAnimationFrame(pas);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { io.disconnect(); setTimeout(jouerIntro, 350); } });
    }, { threshold: 0.6 });
    io.observe(comp);
  }

  /* ---------- la fiche complète, telle qu'elle l'a publiée ---------- */
  var dlg = racine.querySelector(".res-dlg");
  function ouvrirFiche() {
    var c = liste()[etat.i];
    if (!c || !c.fiche || !dlg) return;
    var im = dlg.querySelector("img");
    im.src = DOSSIER + c.id + "-fiche.webp"; im.alt = "La fiche « " + c.titre + " » de Luxury Skin Clinic";
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    son("tinte");
  }
  if (dlg) {
    dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest(".res-dlg-fermer")) { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); } });
  }

  /* ---------- les touchers ---------- */
  racine.addEventListener("click", function (e) {
    var b;
    if ((b = e.target.closest("[data-cat]"))) {
      if (b.dataset.cat === etat.cat) return;
      etat.cat = b.dataset.cat; etat.souci = soucisDe(etat.cat)[0];
      dessinerCats(); dessinerSoucis(); dessinerBande(); montrer(0, "cat"); return;
    }
    if ((b = e.target.closest("[data-souci]"))) {
      if (b.dataset.souci === etat.souci) return;
      etat.souci = b.dataset.souci; dessinerSoucis(); dessinerBande(); montrer(0, "souci"); return;
    }
    if ((b = e.target.closest(".res-bande [data-i]"))) { montrer(+b.dataset.i, "bande"); return; }
    if (e.target.closest(".res-prec")) { montrer(etat.i - 1, "nav"); return; }
    if (e.target.closest(".res-suiv")) { montrer(etat.i + 1, "nav"); return; }
    if (e.target.closest(".res-voir")) { ouvrirFiche(); return; }
    if (e.target.closest(".res-wa")) son("cloche");
  });

  etat.souci = soucisDe(etat.cat)[0];
  dessinerCats(); dessinerSoucis(); dessinerBande(); montrer(0, "init");
  racine.dataset.pret = "1";
})();
