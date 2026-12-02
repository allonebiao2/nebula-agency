// L'ACCUEIL : le voyage dans la salle d'exposition de CarEasy 229.
// Le contact (chargement) -> la porte se lève sur trois voitures -> l'une tourne sous le doigt -> Confort, Sécurité,
// Liberté dans le grand hall -> les services en chapitres -> on longe toute la flotte -> les bornes de la réservation ->
// les voyants au vert -> la nuit tombe, les phares s'allument, on réserve.
import { creerMonde, taille, vueEntiere } from "./monde.js?v=20261202a";
import { contact, suivre } from "./contact.js?v=20261202a";
import { ecouterPremierGeste, jouer } from "./son.js?v=20261202a";
import { donnees, cadre, pied, indice, compris, cacher, modeEmploi, odometre, wa, esc, prix, tarif, chauffeurSeul, pucePrix, ICONES } from "./commun.js?v=20261202a";

const mobile = matchMedia("(max-width: 760px)").matches;
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const dejaEntre = (() => { try { return sessionStorage.getItem("careasy-entre") === "1"; } catch (e) { return false; } })();
const ch = contact({ court: dejaEntre });
if (dejaEntre) ecouterPremierGeste();
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lisse = (t) => t * t * (3 - 2 * t);

const D = await donnees();
ch.progres(.08);
const V = (s) => D.vehicules.find((v) => v.slug === s);
cadre({ page: "index.html" });
pied();
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa)));

let yRail;
const badge = document.querySelector(".badge-entree");
// Chaque largeur NEUVE d'une police variable coûte ~20 ms la première fois (mesuré le 02/12 sur le PC de Mongazi) : le nom
// s'étire désormais par crans de 3 % (14 largeurs, contre 77 au demi-pour-cent), toutes préparées derrière l'écran du contact.
if (badge && !calme) (async () => {
  for (let e = 111; e <= 150; e += 3) { badge.style.setProperty("--etire", `${e}%`); badge.offsetWidth; await new Promise((r) => setTimeout(r, 16)); }
  badge.style.removeProperty("--etire");
})();
const monde = creerMonde(document.getElementById("monde"), { surVoiture: (slug) => (location.href = `vehicule.html?v=${slug}`) });

// ---------- le trio de l'entrée, et la voiture qui tourne ----------
const TRIO = [
  ["changan-x5-plus", 0, 0, "avant-34-droit"],
  ["range-rover-velar", mobile ? -2.9 : -6.6, mobile ? -8 : -3, "face"],
  ["mercedes-classe-c", mobile ? 3.1 : 6.6, mobile ? -8 : -3, "avant-34-droit"],
].filter(([s]) => V(s));
const chargements = TRIO.map(([s, x, z, vue]) => ({ p: monde.poser(V(s), { x, z, vue: vueEntiere(V(s), vue) }), poids: 3 }));
chargements.push({ p: import("./vendor/three.module.min.js"), poids: 2 });
chargements.push({ p: document.fonts.ready, poids: 1 });
const [centre, gauche, droite] = await suivre(chargements, (p) => ch.progres(.08 + p * .92));
monde.tournante = centre;
monde.pose({ pos: [0, 2.4, mobile ? 16.5 : 15.5], regard: [0, mobile ? 1.6 : 1.9, -2] });
monde.sauter();
monde.demarrer();
const feux = [];
if (gauche && gauche.v.slug === "range-rover-velar") feux.push(...monde.phares(gauche, [[.205, .5], [.795, .5]]));

// ---------- la fiche vivante de la voiture qui tourne ----------
function puces(v) {
  const l = [];
  if (v.places) l.push(`<li><b>${v.places}</b> places</li>`);
  if (v.boite) l.push(`<li>Boîte ${esc(v.boite)}</li>`);
  if (v.couleur) l.push(`<li>${esc(v.couleur)}</li>`);
  l.push(pucePrix(v));
  return `<ul class="puces">${l.join("")}</ul>`;
}
const vc = centre.v;
document.getElementById("fiche-tour").innerHTML = `<p class="badge-voiture" style="margin:0;font-size:clamp(20px,4.6vw,34px);line-height:1">${esc(vc.nom)}</p>
  ${mobile ? "" : `<p style="margin:0;color:var(--acier)">${esc(vc.description)}</p>`}${puces(vc)}
  <div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-plein" href="reserver.html?v=${vc.slug}">Réserver celle-ci</a>
  <a class="btn btn-wa" href="vehicule.html?v=${vc.slug}">Voir sa fiche</a></div>`;
monde.surTour = () => compris("tourner");

// ---------- le manifeste : des intérieurs réels flottent dans le grand hall ----------
const INTERIEURS = [["range-rover-velar", "sieges-avant", -4.2, 3.2, -16], ["changan-x5-plus", "interieur", 4.6, 2.6, -21],
  ["changan-uni-z-max", "toit-panoramique", -4.8, 3.6, -27], ["bestune-t90", "interieur", 4.2, 3.4, -33], ["gmc-yukon-xl", "banquette", -3.8, 2.8, -38]];
const flottantes = INTERIEURS.filter(([s, p]) => V(s) && V(s).photos.some((q) => q.nom === p))
  .map(([s, p, x, y, z]) => monde.photo(`assets/images/photos/${s}/${p}-m.webp`, { x: mobile ? x * .55 : x, y, z, w: mobile ? 2.2 : 3.2 }));

// ---------- les services en chapitres (photos réelles de la flotte, écran coupé en deux) ----------
const CHAPITRES = [
  ["Chauffeur", "Avec chauffeur", "Vous vous asseyez à l'arrière, on s'occupe de la route, des embouteillages et du stationnement.", "range-rover-velar", "banquette", "chauffeur", true],
  ["Volant", "Sans chauffeur", "Les clés sont à vous. Vous partez quand vous voulez, vous rentrez quand vous voulez.", "changan-x5-plus", "interieur", "sans-chauffeur", false],
  ["Livraison", "Livrée chez vous", "La voiture vous attend devant votre porte ou à votre hôtel, le plein fait.", "toyota-rav4", "avant-34", "livraison", true],
  ["Aéroport", "Accueil à l'aéroport", "On vous attend à l'arrivée, 7 jours sur 7, et vos bagages montent avec vous.", "mercedes-classe-v", "avant-34", "aeroport", false],
  ["Cortège", "Mariages et cortèges", "Une berline blanche pour les mariés, le bus de 45 places pour les invités.", "mercedes-classe-c", "avant-34-droit", "mariage", true],
  ["Entreprises", "Pour les entreprises", "Des véhicules pour vos équipes, vos invités et vos délégations, avec ou sans chauffeur.", "gmc-yukon-xl", "arriere-34", "entreprise", false],
];
const zoneChap = document.getElementById("services-chapitres");
zoneChap.innerHTML = CHAPITRES.filter((c) => V(c[3])).map(([mot, titre, texte, s, p, opt, sombre], i) => {
  const ph = V(s).photos.find((q) => q.nom === p) || V(s).photos[0];
  return `<section class="plan chapitre${sombre ? " sombre" : ""}${i % 2 ? " inverse" : ""}" data-opaque>
    <div class="coupe"><div class="texte"><p class="grand-mot" aria-hidden="true" style="--n:${mot.length}"><span>${esc(mot)}</span></p>
      <h2 class="titre" style="font-size:clamp(26px,4vw,44px)">${esc(titre)}</h2><p class="chapo">${esc(texte)}</p>
      <p><a class="btn ${sombre ? "btn-clair" : "btn-plein"}" href="reserver.html?option=${opt}">Réserver ${esc(titre.toLowerCase())}</a></p></div>
    <div class="photo"><img src="assets/images/photos/${s}/${ph.nom}-m.webp" srcset="assets/images/photos/${s}/${ph.nom}-m.webp 720w, assets/images/photos/${s}/${ph.nom}.webp ${ph.w}w"
      sizes="(min-width:900px) 50vw, 100vw" alt="${esc(V(s).nom)}" loading="lazy" decoding="async" width="${ph.w}" height="${ph.h}"></div></div></section>`;
}).join("");
const voir = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("vu")), { threshold: .35 });
zoneChap.querySelectorAll(".chapitre").forEach((c) => voir.observe(c));
// la scène se met en pause quand un chapitre opaque couvre tout l'écran (batterie)
const couvre = new Set();
const ioCouvre = new IntersectionObserver((es) => {
  es.forEach((e) => (e.intersectionRect.height >= innerHeight - 2 ? couvre.add(e.target) : couvre.delete(e.target)));
  monde.pause(couvre.size > 0);
}, { threshold: [0, .25, .5, .75, .9, .95, 1] });
zoneChap.querySelectorAll("[data-opaque]").forEach((c) => ioCouvre.observe(c));

// ---------- la flotte, en rang, qu'on longe de côté ----------
const Z_RAIL = -50, ECART = 3;
let rang = [], filtre = "tout";
const objetsRail = new Map();
const vueRail = (v) => vueEntiere(v);
const largeurRail = (v) => taille(v, v.vues.find((q) => q.nom === vueRail(v))).W;
function positions(liste) {
  let x = 0;
  return liste.map((v, i) => { if (i) x += (largeurRail(liste[i - 1]) + largeurRail(v)) / 2 + ECART; return x; });
}
// La galerie du rang : une salle plus large que le hall, sans aucune lame dans le passage des voitures (avant le 02/12,
// la rangée de lames x = 15 coupait le GMC en deux et la caméra la traversait). Son fond, percé au centre pour que la
// route continue, donne un deuxième plan qui glisse moins vite que les voitures : la parallaxe.
const xs0 = positions(D.vehicules), xFin = xs0[xs0.length - 1] + largeurRail(D.vehicules[D.vehicules.length - 1]) / 2;
monde.salle({ murs: [[22, -28], [-74, -168]], galeries: [{ z0: -28, z1: -72, x0: -22, x1: Math.ceil(xFin + 18), fond: -72, passage: 9 }] });
async function placerRang() {
  const liste = D.vehicules.filter((v) => filtre === "tout" || v.cat === filtre);
  const xs = positions(liste);
  await Promise.all(liste.map(async (v) => {
    if (!objetsRail.has(v.slug)) objetsRail.set(v.slug, monde.poser(v, { x: 0, z: Z_RAIL, vue: vueRail(v) }));
    return objetsRail.get(v.slug);
  }));
  rang = await Promise.all(liste.map(async (v, i) => { const o = await objetsRail.get(v.slug); o.g.position.x = xs[i]; return { v, o, x: xs[i] }; }));
  for (const [s, p] of objetsRail) monde.opacite(await p, liste.some((v) => v.slug === s) ? 1 : 0);
  majCarte(0, true);
}
const filtres = document.querySelector(".filtres");
const cats = [{ id: "tout", nom: "Toutes" }, ...D.categories.filter((c) => D.vehicules.some((v) => v.cat === c.id))];
filtres.innerHTML = cats.map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === "tout"}">${esc(c.nom)}</button>`).join("");
filtres.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  filtre = b.dataset.cat; filtres.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  placerRang(); jouer("verrouillage", .25);
});
const carte = document.getElementById("carte-rail");
let indexCarte = -1;
function majCarte(i, force) {
  if (!rang.length || (i === indexCarte && !force)) return; indexCarte = i;
  const { v } = rang[i];
  carte.innerHTML = `<span class="compteur">${String(i + 1).padStart(2, "0")} / ${String(rang.length).padStart(2, "0")}</span>
    <p class="nom">${esc(v.nom)}</p>${v.finition ? `<p style="margin:0;color:var(--acier)">${esc(v.finition)}</p>` : ""}${puces(v)}
    <div class="ligne"><a class="btn btn-plein" href="reserver.html?v=${v.slug}">Réserver</a><a class="btn btn-wa" href="vehicule.html?v=${v.slug}">Voir la fiche</a></div>`;
}

// ---------- la route et ses bornes, les voyants ----------
[1, 2, 3].forEach((n) => monde.borne(n, { x: mobile ? 2.2 : 3.4, z: -86 - (n - 1) * 9 }));
const VOYANTS = [["Assurance incluse", "Chaque location est assurée.", "M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"],
  ["Avec ou sans chauffeur", "Vous choisissez, voiture par voiture.", "M5 17h14M7 17l1.5-5h7L17 17M8 12l1-3h6l1 3"],
  ["Aéroport 7 jours sur 7", "Accueil à l'arrivée, même le dimanche.", "M2 16l20-6-2-2-7 2-5-5-2 1 3 5-5 2-2-1-1 1 3 3z"]];
const zv = document.getElementById("voyants");
zv.innerHTML = VOYANTS.map(([t, d, p]) => `<div class="voyant"><i><svg viewBox="0 0 24 24"><path d="${p}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg></i><div><b>${t}</b><span>${d}</span></div></div>`).join("");
new IntersectionObserver((es, io) => es.forEach((e) => {
  if (!e.isIntersecting) return; io.disconnect();
  zv.querySelectorAll(".voyant").forEach((v, i) => setTimeout(() => v.classList.add("allume"), 300 + i * 420));
}), { threshold: .4 }).observe(zv);

// ---------- l'heure de Cotonou ----------
const heure = +new Intl.DateTimeFormat("fr-FR", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Porto-Novo" }).format(new Date());
const soir = heure >= 19 || heure < 6 ? .38 : heure >= 18 ? .18 : 0;

// ---------- le défilement : chaque section donne sa pose à la caméra ----------
const plans = [...document.querySelectorAll("[data-pose]")];
const marquer = odometre(plans);
const POSES = {
  ouverture: (p) => ({ pos: [0, 2.4 + p * .4, (mobile ? 16.5 : 15.5) - p * 3], regard: [0, mobile ? 1.6 : 1.9, -2], nuit: soir }),
  tour: (p) => { monde.tourner(centre, p * (centre.vues.length - 1)); if (p > .02 && p < .9) indice("tourner", { titre: "Faites tourner la voiture", detail: mobile ? "Glissez sur elle, de gauche à droite" : "Cliquez sur elle et glissez", geste: "cote" });
    return { pos: [Math.sin(p * Math.PI) * 1.4, mobile ? 2.6 : 1.5, mobile ? 11 : 8.8], regard: [0, mobile ? -.9 : 1.15, 0], nuit: soir }; },
  manifeste: (p) => {
    document.querySelectorAll(".manifeste .mot").forEach((m, i) => {   // même règle : n'écrire que ce qui change
      const q = clamp((p - .3) / .2 - i), fs = `${Math.round(60 + lisse(q) * 50)}%`, op = (.18 + q * .82).toFixed(2);
      if (m.style.fontStretch !== fs) m.style.fontStretch = fs;
      if (m.style.opacity !== op) m.style.opacity = op;
    });
    flottantes.forEach((f, k) => (f.material.opacity = clamp(p * 6 - k * .25) * (1 - clamp((p - .22) * 7)) * .95));
    return { pos: [0, 3 + p * 1.8, -4 - p * 34], regard: [0, 2.6, -70], nuit: soir };
  },
  chapitres: () => ({ pos: [0, 4, -42], regard: [0, 1.5, Z_RAIL], nuit: soir }),
  rail: (p) => {
    if (!rang.length) return null;
    const xs = rang.map((r) => r.x), x = xs[0] + (xs[xs.length - 1] - xs[0]) * lisse(clamp((p - .04) / .92));
    let i = 0; xs.forEach((xx, k) => { if (Math.abs(xx - x) < Math.abs(xs[i] - x)) i = k; });
    majCarte(i);
    // au téléphone, la bulle se pose juste sous les filtres, sur les voitures (mesuré une fois, l'écran est collant)
    if (p > .03) indice("rail", { titre: "Continuez : on longe toute la flotte", detail: "Touchez une voiture pour ouvrir sa fiche", geste: "toucher",
      y: (yRail ??= `${Math.round(document.querySelector(".rail .filtres").getBoundingClientRect().bottom + 10)}px`) });
    if (p > .28) compris("rail");
    const d = mobile ? 0 : -3.4, recul = Math.max(mobile ? 11 : 10.5, Math.min(15, rang[i].o.W * 2.4));
    return { pos: [x + d, mobile ? 2.6 : 1.8, Z_RAIL + recul], regard: [x + d, mobile ? -.8 : 1.3, Z_RAIL], nuit: soir };
  },
  route: (p) => ({ pos: [0, 2.6, -74 - p * 26], regard: [mobile ? 1.2 : 2, .9, -110], nuit: Math.max(soir, p * .3) }),
  voyants: (p) => ({ pos: [0, 2.4, -104 - p * 8], regard: [0, 2.2, -160], nuit: .3 + p * .3 }),
  final: (p) => { feux.forEach((f) => (f.material.opacity = clamp(p * 2.2) * .95)); monde.tourner(centre, 0); /* elle se présente de face, pas de dos */ return { pos: [0, 1.9, mobile ? 12 : 13.5], regard: [0, mobile ? 2 : 1.5, 0], nuit: .65 + p * .35 }; },
};
let dernierY = scrollY, vitesse = 0;
// La géométrie des sections est mesurée une fois, puis tenue à jour par un observateur (tailles, polices, images) :
// la relire à chaque cran de défilement forçait la mise en page juste après nos propres écritures (mesuré le 29/11 :
// 1,6 s d'images longues sur un défilement de 14 s). Et un seul calcul par image, même si le défilement en envoie plus.
let geo = [];
function mesurer() { const y = scrollY; geo = plans.map((el) => { const r = el.getBoundingClientRect(); return { haut: r.top + y, h: r.height }; }); }
mesurer();
new ResizeObserver(() => { yCache = scrollY; hCache = innerHeight; mesurer(); calculer(); }).observe(document.body);
// scrollY et innerHeight sont lus UNE fois, dans l'événement (la page y est stable) : les relire dans les boucles
// d'image, après nos écritures, forçait encore une mise en page par image (etirer : 411 ms mesurés)
let demande = false, yCache = scrollY, hCache = innerHeight;
function surDefilement() { yCache = scrollY; if (!demande) { demande = true; requestAnimationFrame(() => { demande = false; calculer(); }); } }
function calculer() {
  const mid = hCache * .5, y = yCache;
  let actif = 0;
  geo.forEach((g, i) => { const haut = g.haut - y; if (haut <= mid && haut + g.h > mid) actif = i; });
  const el = plans[actif], r = { top: geo[actif].haut - y, height: geo[actif].h };
  const total = Math.max(1, r.height - hCache);
  const p = r.height > hCache * 1.05 ? clamp(-r.top / total) : clamp((mid - r.top) / r.height);
  const pose = POSES[el.dataset.pose] && POSES[el.dataset.pose](p);
  if (pose) monde.pose(pose);
  marquer(actif);
  const nomPlan = el.dataset.pose;
  if (nomPlan !== "tour") cacher("tourner");
  if (nomPlan !== "rail") cacher("rail");
  if (nomPlan !== "manifeste") flottantes.forEach((f) => (f.material.opacity = 0));
  if (y > 60) compris("defiler");
}
addEventListener("scroll", surDefilement, { passive: true });
addEventListener("resize", () => { yCache = scrollY; hCache = innerHeight; mesurer(); calculer(); });
// la vitesse étire les lettres du nom, comme un badge de calandre qui prend de l'élan
// Changer la largeur d'une police oblige le navigateur à refaire la mise en page du titre : on n'écrit que si la valeur
// bouge vraiment (au demi-pour-cent) et seulement quand le titre est à l'écran (mesuré : 8 i/s sur une petite carte).
let etireEcrit = -1;
(function etirer() {
  vitesse += (Math.abs(yCache - dernierY) - vitesse) * .12; dernierY = yCache;
  if (vitesse > 2) monde.elan(vitesse / 80);                       // défiler vite élargit le champ de la caméra
  if (badge && !calme && yCache < hCache * 1.2) {
    const e = Math.round(Math.min(150, 112 + vitesse * 1.6) / 3) * 3;
    if (e !== etireEcrit) { badge.style.setProperty("--etire", `${e}%`); etireEcrit = e; }
  }
  requestAnimationFrame(etirer);
})();

await placerRang();
monde.prechauffer();                                               // tout est posé : on compile maintenant, pas au premier passage
surDefilement();
modeEmploi([["haut", "Avancer", mobile ? "Glissez vers le haut, comme sur une route." : "Faites défiler avec la molette ou le pavé."],
  ["cote", "Faire tourner une voiture", "Glissez sur elle de gauche à droite."],
  ["toucher", "Ouvrir une voiture", "Touchez-la : ses photos, ses équipements, ses prix."],
  ["haut", "Réserver à tout moment", "Le bouton bleu, toujours en bas de l'écran."]]);

await ch.termine;
setTimeout(() => indice("defiler", { titre: mobile ? "Glissez vers le haut pour avancer" : "Faites défiler pour avancer", detail: "La visite se fait en roulant.", geste: "haut", y: "70svh" }), 1700);
// on charge le reste de la flotte après l'entrée (le premier écran reste léger)
