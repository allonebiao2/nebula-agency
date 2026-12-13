// MARYSE · le chef d'orchestre : le défilement (le héros, puis la vitrine), le glissé, la rotation au doigt, la fiche,
// la commande, le son. UNE seule boucle d'images pour toute la page.

import { MAISON, FAMILLES, PRODUITS, VEDETTE, prixTexte, notesDe, etiquettesDe, ligneDe, infosDe } from "./catalogue.js?v=20261213e";
import { svgProduit } from "./dessins.js?v=20261213e";
import { commande } from "./commande.js?v=20261213e";
import { perso } from "./perso.js?v=20261213e";
import { ambiance } from "./son.js?v=20261213e";

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const etape = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const moinsDeMouvement = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MESURE = new URLSearchParams(location.search).has("mesure");
const NOM_FAMILLE = { bougies: "Bougie", savons: "Savon", parfums: "Parfum" };

// ── l'état ────────────────────────────────────────────────────────────────────────────────────────────────────────
const etat = { famille: "bougies", courant: 0, vedette: VEDETTE, p: 0, t: 0, rotation: 0, prise: false, teinte: null };
const liste = () => PRODUITS.filter((p) => p.famille === etat.famille);
const actuel = () => liste()[etat.courant];
let scene = null;   // la 3D, chargée après le premier écran

// ── le chargement : son logo en dorure monte, la mèche se consume ─────────────────────────────────────────────────────────────────────────
(() => {
  const ch = $("#chargement");
  const deja = sessionStorage.getItem("maryse:vu");
  const duree = moinsDeMouvement ? 0 : deja ? 500 : 1700;
  sessionStorage.setItem("maryse:vu", "1");
  setTimeout(() => ch.classList.add("fini"), duree);
})();

// ── le son (Jazz lounge choisi par Mongazi le 12/12) ───────────────────────────────────────────────────────────────
const son = ambiance({ musique: "assets/son/musique.mp3?v=20261213e", ton: "goutte", volume: matchMedia("(hover: none)").matches ? 0.66 : 0.57,
  couleur: "#7a5a1e", fond: "rgba(247,243,236,.94)", place: "right:14px;top:calc(var(--barre) + 12px + env(safe-area-inset-top))", laisser: "a,button,input,textarea,select,label,[role=button],[role=dialog],.nb-son,.prise" });

// ── la commande ──────────────────────────────────────────────────────────────────────────────────────────────────
const compte = $(".btn-panier .compte");
const cmd = commande({ maison: MAISON, produits: PRODUITS, son, surChangement: (n) => { compte.hidden = !n; compte.textContent = n; } });
// la bougie personnalisée : son étiquette (un canvas) est AUSSI la texture de sa bougie 3D, réécrite à chaque lettre
const PERSO = PRODUITS.find((p) => p.perso);
const pers = PERSO ? perso({ maison: MAISON, produit: PERSO, son, surEtiquette: () => scene?.majEtiquette?.() }) : null;
if (PERSO && pers) PERSO.corps = { ...PERSO.corps, toile: pers.toile };
$(".btn-panier").addEventListener("click", () => cmd.ouvrir());
function ajouterAuPanier(p, q = 1) {
  cmd.ajouter(p.id, q); son.jouer("cristal");
  const b = $(".btn-panier"); b.classList.remove("secousse"); void b.offsetWidth; b.classList.add("secousse");
}

// ── les textes de la maison ─────────────────────────────────────────────────────────────────────────────────────
$("#maison-texte").textContent = MAISON.description;
$("#contact-wa").href = "https://wa.me/" + MAISON.whatsapp + "?text=" + encodeURIComponent("Bonjour Maryse 🌸, je viens de voir votre catalogue et j'aimerais des renseignements.");
const RES = { tiktok: "TikTok", instagram: "Instagram", facebook: "Facebook" };
$(".reseaux").innerHTML = Object.entries(MAISON.reseaux).filter(([, u]) => u)
  .map(([k, u]) => `<a class="bouton bouton-ligne" href="${esc(u)}" target="_blank" rel="noopener">${RES[k]}</a>`).join("");
if (MAISON.adresse) { const c = $("#carte"); c.hidden = false;
  c.innerHTML = `<iframe title="Plan" loading="lazy" src="https://www.google.com/maps?q=${encodeURIComponent(MAISON.adresse)}&output=embed"></iframe>`; }
if (MAISON.avis.length) { $("#avis").hidden = false;
  $(".avis-liste").innerHTML = MAISON.avis.map((a) => `<figure><blockquote>${esc(a.texte)}</blockquote><figcaption>${esc(a.nom)}</figcaption></figure>`).join(""); }

// ── le héros : les senteurs (les bougies) et la bougie dessinée en attendant la 3D ────────────────────────────────
const bougies = PRODUITS.filter((p) => p.forme === "pot" && !p.perso);   // les senteurs du héros (ni le coffret, ni la personnalisée)
const pastilles = $(".pastilles");
pastilles.innerHTML = bougies.map((p) => `<button type="button" class="pastille" role="radio" aria-checked="${p === etat.vedette}" data-id="${p.id}" style="--c:${p.matiere}">
  <i></i><span>${esc(p.nom)}<small>${esc(p.senteur)}</small></span></button>`).join("");
pastilles.addEventListener("click", (e) => {
  const b = e.target.closest(".pastille"); if (!b) return;
  etat.vedette = PRODUITS.find((p) => p.id === b.dataset.id);
  $$(".pastille", pastilles).forEach((x) => x.setAttribute("aria-checked", x === b));
  if (etat.famille === "bougies") choisir(liste().indexOf(etat.vedette), { silence: true });
  peindreNotes(); dessin2dHeros();
});
let flamme2d = false;
function dessin2dHeros() { $(".produit-2d").innerHTML = svgProduit(etat.vedette, { flamme: flamme2d }); }
dessin2dHeros();

const notesEl = $(".notes");
let notesMes = [];
function peindreNotes() {
  notesEl.innerHTML = notesDe(etat.vedette).map(([n, x]) => `<div class="note"><b></b><span><em>${esc(n)}</em>${esc(x)}</span></div>`).join("");
  notesMes = $$(".note", notesEl).map((e) => ({ e, l: e.offsetWidth }));
}
peindreNotes();

// ── la vitrine : le monde de couleur de chaque produit (les bulles qui s'étendent, comme FOLIA) ─────────────────────
document.body.insertAdjacentHTML("beforeend", `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="bulles">${"<circle r='0'/>".repeat(7)}</clipPath><clipPath id="entree">${"<circle r='0'/>".repeat(7)}</clipPath></defs></svg>`);
const cerclesBulles = $$("#bulles circle"), cerclesEntree = $$("#entree circle");
const GRAINES = [[0, 0, 1], [-0.32, -0.22, 0.55], [0.3, -0.28, 0.6], [-0.36, 0.26, 0.5], [0.34, 0.3, 0.58], [0.05, -0.42, 0.45], [-0.05, 0.44, 0.48]];
function bulles(cercles, k) {
  const L = innerWidth, H = innerHeight, m = Math.min(L, H), R = Math.hypot(L, H) * 0.95;
  const cx = L / 2, cy = H * (L < 760 ? 0.46 : 0.47);
  cercles.forEach((c, i) => {
    const [ox, oy, s] = GRAINES[i], d = i * 0.07, kk = etape(d, d + 0.62, k);
    c.setAttribute("cx", cx + ox * m); c.setAttribute("cy", cy + oy * m);
    c.setAttribute("r", (i === 0 ? kk * R : kk * m * 0.42 * s * (1 + k * 1.6)).toFixed(1));
  });
}
const monde = $(".monde"), base = $(".monde-base"), neuf = $(".monde-neuf");
function remplir(couche, p) {
  const rang = Array(7).fill(p.nom.toUpperCase()).join(" · ");
  couche.style.setProperty("--teinte", p.teinte);
  couche.style.color = p.profond;
  couche.innerHTML = `<div class="rangs">${Array.from({ length: 11 }, () => `<div class="rang">${esc(rang)}</div>`).join("")}</div>`;
}
let changement = null;   // { debut } pendant que les bulles s'étendent
function mondeVers(p, anime) {
  document.documentElement.style.setProperty("--profond", p.profond);
  document.documentElement.style.setProperty("--teinte", p.teinte);
  etat.teinte = p.teinte;   // la 3D y fond les produits voisins (la brume du lointain)
  if (!anime || moinsDeMouvement) { remplir(base, p); neuf.innerHTML = ""; bulles(cerclesBulles, 0); changement = null; return; }
  remplir(neuf, p); bulles(cerclesBulles, 0); changement = { debut: performance.now(), p };
}

// ── la fiche courte, les points, les étiquettes ────────────────────────────────────────────────────────────────
const fiche = { famille: $("#fiche-famille"), rang: $("#fiche-rang"), nom: $("#fiche-nom"), senteur: $("#fiche-senteur"), prix: $("#fiche-prix"), exemple: $("#fiche-exemple") };
const points = $(".points");
const etiquettesEl = $(".etiquettes");
let etiqMesures = [];
function peindreFiche() {
  const p = actuel(), n = liste().length;
  fiche.famille.textContent = (p.forme === "coffret" ? "Coffret" : NOM_FAMILLE[p.famille]); fiche.rang.textContent = `${etat.courant + 1}/${n}`;
  fiche.nom.textContent = p.nom; fiche.senteur.textContent = ligneDe(p);
  fiche.prix.textContent = prixTexte(p); fiche.exemple.hidden = !p.exemple;
  $("#fiche-ajouter").textContent = p.perso ? "Personnaliser" : "Ajouter";
  points.innerHTML = liste().map((x, i) => `<button type="button" role="tab" aria-selected="${i === etat.courant}" aria-label="${esc(x.nom)}" data-i="${i}"></button>`).join("");
  const fam = FAMILLES.find((f) => f.id === etat.famille);
  $("#vitrine-famille").textContent = fam.nom; $("#vitrine-phrase").textContent = fam.phrase;
  $(".produits-2d").innerHTML = svgProduit(p, { flamme: p.forme !== "savon" && p.forme !== "flacon" });
  etiquettesEl.innerHTML = etiquettesDe(p).map(([t, x], i) => `<div class="etiquette ${i === 0 ? "gauche" : "droite"}"><b></b><i></i><span><em>${t}</em>${esc(x)}</span></div>`).join("");
  etiqMesures = $$(".etiquette", etiquettesEl).map((e) => ({ e, l: e.offsetWidth, h: e.offsetHeight }));
  $$(".onglets button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.famille === etat.famille));
}
points.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) choisir(+b.dataset.i); });

function choisir(i, { silence = false } = {}) {
  const n = liste().length; i = (i + n) % n;
  if (i === etat.courant && !silence) return;
  etat.courant = i; etat.rotation = 0; vitesse = 0;
  peindreFiche(); mondeVers(actuel(), etat.t > 0.95);
  if (!silence) son.jouer("page");
  if (actuel().forme === "pot" && !actuel().perso && etat.t > 0.5) etat.vedette = actuel();
}
function famille(f, { aller = true } = {}) {
  if (f !== etat.famille) { etat.famille = f; etat.courant = 0; etat.rotation = 0; peindreFiche(); mondeVers(actuel(), etat.t > 0.95); son.jouer("page"); }
  if (aller) allerVitrine();
}
$$(".onglets button").forEach((b) => b.addEventListener("click", () => famille(b.dataset.famille)));
$(".fleche-prec").addEventListener("click", () => choisir(etat.courant - 1));
$(".fleche-suiv").addEventListener("click", () => choisir(etat.courant + 1));
$("#fiche-ajouter").addEventListener("click", () => (actuel().perso ? pers?.ouvrir() : ajouterAuPanier(actuel())));
$("#fiche-details").addEventListener("click", () => (actuel().perso ? pers?.ouvrir() : ouvrirDetails(actuel())));
// « Personnaliser ma bougie » (section Sur mesure) : la vitrine se met sur la bougie personnalisée, la fenêtre s'ouvre
document.querySelectorAll("[data-perso]").forEach((b) => b.addEventListener("click", () => {
  if (!PERSO) return;
  if (etat.famille !== "bougies") famille("bougies", { aller: false });
  choisir(liste().indexOf(PERSO), { silence: true });
  pers?.ouvrir();
}));
$$("[data-aller='vitrine']").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); allerVitrine(); }));
function allerVitrine() {
  const v = $("#vitrine"); const y = v.getBoundingClientRect().top + scrollY;
  scrollTo({ top: y, behavior: moinsDeMouvement ? "auto" : "smooth" });
}
addEventListener("keydown", (e) => {
  if (etat.t < 0.9 || e.target.closest("input,textarea,dialog") || !$("#panier").hidden) return;
  if (e.key === "ArrowLeft") choisir(etat.courant - 1); else if (e.key === "ArrowRight") choisir(etat.courant + 1);
});

// ── le doigt : glisser = changer de produit · glisser SUR le produit = le faire tourner · toucher = la fiche ─────────
const prise = $(".prise");
let geste = null, vitesse = 0, dernierToucher = 0, boite = null;
prise.addEventListener("pointerdown", (e) => {
  const surProduit = boite && Math.hypot(e.clientX - boite.x, e.clientY - boite.y) < boite.r;
  geste = { x: e.clientX, y: e.clientY, t: performance.now(), dx: 0, mode: surProduit ? "tourner" : "glisser", decide: false, id: e.pointerId };
  prise.setPointerCapture(e.pointerId); prise.classList.add("tient");
});
prise.addEventListener("pointermove", (e) => {
  if (!geste || e.pointerId !== geste.id) return;
  const dx = e.clientX - geste.x, dy = e.clientY - geste.y;
  if (!geste.decide) { if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return; geste.decide = true; if (Math.abs(dy) > Math.abs(dx)) { geste = null; return; } }
  if (geste.mode === "tourner") { const d = dx - geste.dx; etat.rotation += d * 0.011; vitesse = d * 0.011; etat.prise = true; dernierToucher = performance.now(); }
  geste.dx = dx;
});
function lacher(e) {
  prise.classList.remove("tient");
  if (!geste) return;
  const dt = performance.now() - geste.t, dx = geste.dx;
  if (!geste.decide && dt < 350) { if (geste.mode === "tourner") ouvrirDetails(actuel()); }
  else if (geste.mode === "glisser" && (Math.abs(dx) > 50 || Math.abs(dx) / dt > 0.4)) choisir(etat.courant + (dx < 0 ? 1 : -1));
  etat.prise = false; geste = null;
}
prise.addEventListener("pointerup", lacher); prise.addEventListener("pointercancel", lacher);

// ── la fiche détail ─────────────────────────────────────────────────────────────────────────────────────────────
const det = $("#details");
let detP = null, detQ = 1;
function ouvrirDetails(p) {
  detP = p; detQ = 1;
  $(".det-visuel").style.setProperty("--teinte", p.teinte);   // la couleur seule : la cire et les ombres de l'alcôve restent
  peindreGalerie(p, 0);
  $("#det-famille").textContent = (p.forme === "coffret" ? "Coffret" : NOM_FAMILLE[p.famille]); $("#det-nom").textContent = p.nom; $("#det-senteur").textContent = p.phrase || p.senteur;
  $("#det-notes").innerHTML = notesDe(p).map(([n, x]) => `<div><small>${esc(n)}</small><span>${esc(x)}</span></div>`).join("");
  $("#det-infos").innerHTML = infosDe(p)
    .map(([t, x]) => `<dt>${t}</dt><dd>${esc(x)}</dd>`).join("");
  $("#det-prix").textContent = prixTexte(p); $("#det-qte").textContent = 1; $("#det-exemple").hidden = !p.exemple;
  det.showModal();
}
// la galerie : ses vraies photos détourées (une grande, les vignettes dessous) ; sinon le dessin d'attente
function peindreGalerie(p, i) {
  const vis = $(".det-visuel");
  if (!p.photos?.length) { vis.innerHTML = svgProduit(p, { flamme: p.forme !== "savon" && p.forme !== "flacon" }); return; }
  vis.innerHTML = `<img class="det-photo${p.detourees ? "" : " entiere"}" src="${esc(p.photos[i])}" alt="${esc(p.nom)}, photo ${i + 1} sur ${p.photos.length}">` +
    (p.photos.length > 1 ? `<div class="det-vignettes" role="tablist" aria-label="Photos">${p.photos.map((f, k) =>
      `<button type="button" role="tab" aria-selected="${k === i}" aria-label="Photo ${k + 1}" data-i="${k}"><img src="${esc(f)}" alt="" loading="lazy"></button>`).join("")}</div>` : "");
}
$(".det-visuel").addEventListener("click", (e) => {
  const b = e.target.closest(".det-vignettes button"); if (!b || !detP) return;
  peindreGalerie(detP, +b.dataset.i);
});
det.addEventListener("click", (e) => {
  if (e.target === det || e.target.closest(".det-fermer")) det.close();
  const q = e.target.closest("[data-qte]"); if (q) { detQ = clamp(detQ + +q.dataset.qte, 1, 99); $("#det-qte").textContent = detQ; }
});
$("#det-ajouter").addEventListener("click", () => { ajouterAuPanier(detP, detQ); det.close(); cmd.ouvrir(); });

// ── les apparitions des sections ────────────────────────────────────────────────────────────────────────────────
const vu = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("vu"); vu.unobserve(e.target); } }), { threshold: 0.3 });
$$(".piliers li, .cachet").forEach((x) => vu.observe(x));

// ── la 3D (chargée après le premier écran) ──────────────────────────────────────────────────────────────────────
const toileEl = $("#scene");
// (scene : déclarée en haut, la bougie personnalisée la prévient dès le départ)
function webgl() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch (e) { return false; } }
async function chargerScene() {
  if (!webgl()) return;
  const faible = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  try {
    const { creerScene } = await import("./scene.js?v=20261213e");
    scene = await creerScene({ canvas: toileEl, produits: PRODUITS, faible });
    scene.taille(toileEl.clientWidth, toileEl.clientHeight);
    toileEl.classList.add("pret"); document.body.classList.add("cache-2d");
  } catch (e) { console.warn("3D indisponible, les dessins restent", e); }
}
if (document.readyState === "complete") setTimeout(chargerScene, 60); else addEventListener("load", () => setTimeout(chargerScene, 60));
addEventListener("resize", () => { scene?.taille(toileEl.clientWidth, toileEl.clientHeight); cle = "";
  etiqMesures.forEach((m) => { m.l = m.e.offsetWidth; m.h = m.e.offsetHeight; }); notesMes.forEach((m) => { m.l = m.e.offsetWidth; }); });

// ── la profondeur au défilement (13/12) ─────────────────────────────────────────────────────────────────────────
// Quelques plans glissent moins vite que le texte : la lumière de la maison, le pot du sur-mesure, le cachet. On mesure
// le CONTENEUR (data-profondeur), jamais l'objet déplacé, sinon la mesure suit le décalage et tremble.
const plans = $$("[data-profondeur]").map((e) => ({ e, k: parseFloat(e.dataset.profondeur) || 0 }));
let yPlans = null;
function profondeurDom(vh) {
  if (moinsDeMouvement || scrollY === yPlans) return;
  yPlans = scrollY;
  // toutes les LECTURES d'abord, puis les écritures : lire après avoir écrit forcerait une mise en page par plan.
  // Au pixel entier : un logo déplacé d'une fraction de pixel se lit flou.
  const vus = [];
  for (const m of plans) {
    const r = m.e.getBoundingClientRect();
    if (r.bottom < -vh * 0.5 || r.top > vh * 1.5) continue;
    vus.push([m.e, Math.round((r.top + r.height / 2 - vh / 2) * m.k)]);
  }
  for (const [e, d] of vus) e.style.setProperty("--prof", d + "px");
}
let murLisse = 0, murVu = null;   // le mur du nom glisse d'un trentième de sa largeur par produit : il est loin derrière

// ── LA boucle ────────────────────────────────────────────────────────────────────────────────────────────────────
const herosEl = $("#heros"), vitrineEl = $("#vitrine"), geant = $(".geant"), glisser = $(".glisser"), aide = $(".aide-360");
const accroche = $(".verre-accroche"), senteurs = $(".verre-senteurs");
let avant = performance.now(), dejaAllume = false, compteur = null, ipsMoy = 60, cle = "", clipEntree = false;
if (MESURE) { compteur = document.createElement("div"); compteur.style.cssText = "position:fixed;right:8px;bottom:8px;z-index:200;font:12px monospace;background:#201913;color:#f7f3ec;padding:6px 8px;border-radius:8px"; document.body.appendChild(compteur); }

function boucle(maintenant) {
  const dt = Math.min(0.05, (maintenant - avant) / 1000); avant = maintenant;
  const vh = innerHeight;
  const rh = herosEl.getBoundingClientRect(), rv = vitrineEl.getBoundingClientRect();
  etat.p = clamp(-rh.top / (rh.height - vh));
  etat.t = clamp(1 - rv.top / vh);
  const visible = rv.bottom > 0;
  profondeurDom(vh);   // ses lectures AVANT toute écriture de cette image (sinon : mise en page forcée)

  // la bougie s'allume (une fois par passage)
  if (etat.p > 0.1 && etat.t < 0.5 && !dejaAllume) { dejaAllume = true; son.jouer("feu"); flamme2d = true; dessin2dHeros(); }
  if (etat.p < 0.06 && dejaAllume) { dejaAllume = false; flamme2d = false; dessin2dHeros(); }

  // le fond : le grand nom monte et s'efface, le monde de couleur s'ouvre en bulles (rien n'est réécrit si rien ne bouge)
  const cleNeuve = etat.p.toFixed(4) + "|" + etat.t.toFixed(4) + "|" + innerWidth;
  if (cleNeuve !== cle) {
    cle = cleNeuve;
    geant.style.transform = `translate3d(0, ${(-etat.p * 6 - etat.t * 18).toFixed(2)}vh, 0)`;
    const telG = innerWidth < 760;   // au téléphone, le grand nom laisse le haut de l'écran aux notes
    geant.style.opacity = ((1 - etape(0.05, 0.6, etat.t)) * (telG ? 1 - 0.9 * etape(0.12, 0.28, etat.p) : 1)).toFixed(3);
    monde.style.opacity = etat.t > 0.01 ? 1 : 0;
    if (etat.t < 0.999) { if (!clipEntree) { monde.style.clipPath = "url(#entree)"; clipEntree = true; } bulles(cerclesEntree, etape(0.08, 0.95, etat.t)); }
    else if (clipEntree) { monde.style.clipPath = ""; clipEntree = false; }
    // les panneaux laissent la scène aux notes (puis à la vitrine)
    const hors = Math.max(etape(0.13, 0.26, etat.p), etape(0.0, 0.35, etat.t));
    const tel = innerWidth < 760;
    accroche.style.opacity = senteurs.style.opacity = (1 - hors).toFixed(3);
    accroche.style.translate = tel ? `0 ${(hors * 36).toFixed(1)}px` : `${(-hors * 40).toFixed(1)}px 0`;
    senteurs.style.translate = tel ? `0 ${(hors * 36).toFixed(1)}px` : `${(hors * 40).toFixed(1)}px 0`;
    accroche.style.visibility = senteurs.style.visibility = hors > 0.98 ? "hidden" : "";
    glisser.style.opacity = (1 - etape(0.02, 0.12, etat.p)).toFixed(3);
  }
  murLisse += (etat.courant - murLisse) * (1 - Math.exp(-dt * 7.5));
  const murNeuf = moinsDeMouvement ? 0 : -murLisse * 3.2;
  if (murVu === null || Math.abs(murNeuf - murVu) > 0.004) { murVu = murNeuf; monde.style.setProperty("--mur", murNeuf.toFixed(3) + "%"); }
  if (changement) {
    const k = clamp((maintenant - changement.debut) / 800);
    bulles(cerclesBulles, k);
    if (k >= 1) { remplir(base, changement.p); neuf.innerHTML = ""; bulles(cerclesBulles, 0); changement = null; }
  }
  // le doigt lâché : l'élan, puis l'étiquette revient face à soi
  if (!etat.prise) {
    if (Math.abs(vitesse) > 0.0005) { etat.rotation += vitesse; vitesse *= Math.pow(0.04, dt); }
    else if (maintenant - dernierToucher > 2500) { const front = Math.round(etat.rotation / (Math.PI * 2)) * Math.PI * 2; etat.rotation += (front - etat.rotation) * (1 - Math.exp(-dt * 2.5)); }
  }

  if (scene && visible) {
    const r = scene.rendre(dt, etat);
    boite = etat.t > 0.9 ? r.boite : null;
    // les notes du héros
    const cadreHaut = rh.top > 0 ? rh.top : Math.min(0, rh.bottom - vh), Lv = innerWidth;
    notesMes.forEach(({ e: n, l }, i) => {
      const s = r.notes[i]; if (!s) return;
      const vis = s.a * (1 - etape(0, 0.12, etat.t));   // l'étiquette part avant son dessin : jamais d'étiquettes empilées
      n.style.opacity = vis.toFixed(3);
      if (vis < 0.01) return;
      let gauche = s.cote === "gauche";
      let x = gauche ? s.x + 24 - l : s.x - 24;
      if (gauche && x < 8 && s.x - 24 + l < Lv - 8) { gauche = false; x = s.x - 24; }
      else if (!gauche && x + l > Lv - 8 && s.x + 24 - l > 8) { gauche = true; x = s.x + 24 - l; }
      x = clamp(x, 8, Lv - 8 - l);
      n.style.flexDirection = gauche ? "row-reverse" : "row";
      n.style.transform = `translate3d(${x.toFixed(1)}px, ${(s.y - 14 - cadreHaut).toFixed(1)}px, 0)`;
    });
    // les étiquettes du produit du centre
    const montrer = etat.t > 0.92 && !changement && r.etiquettes.length;
    const Lv2 = innerWidth;
    etiqMesures.forEach((m, i) => {
      const a = r.etiquettes[i]; m.e.classList.toggle("vue", !!montrer);
      if (!a) return;
      const gauche = m.e.classList.contains("gauche");
      const x = clamp(gauche ? a.x - m.l + 4 : a.x - 4, 6, Lv2 - 6 - m.l);
      m.e.style.transform = `translate3d(${x.toFixed(1)}px, ${(a.y - m.h / 2 - rv.top).toFixed(1)}px, 0)`;
    });
  }
  aide.style.opacity = etat.t > 0.92 && scene && !changement ? 0.85 : 0;

  if (compteur) { ipsMoy += (1 / Math.max(dt, 0.001) - ipsMoy) * 0.05; compteur.textContent = `${ipsMoy.toFixed(0)} i/s · finesse ${scene ? scene.ratio.toFixed(2) : "2D"} · p ${etat.p.toFixed(2)} · t ${etat.t.toFixed(2)}`; }
  requestAnimationFrame(boucle);
}

// ── le départ ────────────────────────────────────────────────────────────────────────────────────────────────────
peindreFiche(); mondeVers(actuel(), false);
requestAnimationFrame(boucle);
window.__maryse = { etat, cmd, choisir, famille, PRODUITS, pers, get scene() { return scene; } };
