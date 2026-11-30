// LA FLOTTE : une plaque tournante. Les voitures sont posées en cercle ; on fait tourner la plaque au doigt, aux
// flèches, au clavier ou en défilant, et la voiture qui arrive devant s'allume. Les filtres (catégorie, places, boîte)
// changent les voitures posées sur la plaque, et la grille du dessous suit.
import { creerMonde } from "./monde.js?v=20261130a";
import { contact } from "./contact.js?v=20261130a";
import { ecouterPremierGeste, jouer } from "./son.js?v=20261130a";
import { donnees, cadre, pied, indice, compris, cacher, modeEmploi, esc, prix, tarif, chauffeurSeul, pucePrix, wa } from "./commun.js?v=20261130a";

const mobile = matchMedia("(max-width: 760px)").matches;
const ch = contact({ court: true });
ecouterPremierGeste();
const D = await donnees();
ch.progres(.3);
cadre({ page: "flotte.html" });
pied();
const monde = creerMonde(document.getElementById("monde"), { surVoiture: (s) => (location.href = `vehicule.html?v=${s}`) });

const objets = new Map();
let liste = [], tour = 0, cibleTour = 0;
const R = mobile ? 13 : 16;
const f = { cat: "tout", places: 0, boite: "" };

function puces(v, court = false) {
  const l = [];
  if (v.places) l.push(`<li><b>${v.places}</b> places</li>`);
  if (v.boite) l.push(`<li>${court ? esc(v.boite[0].toUpperCase() + v.boite.slice(1)) : `Boîte ${esc(v.boite)}`}</li>`);
  l.push(pucePrix(v));
  return `<ul class="puces">${l.join("")}</ul>`;
}
const garde = (v) => (f.cat === "tout" || v.cat === f.cat) && (!f.places || (v.places || 0) >= f.places) && (!f.boite || v.boite === f.boite);

async function poserTout() {
  liste = D.vehicules.filter(garde);
  for (const v of liste) if (!objets.has(v.slug)) objets.set(v.slug, await monde.poser(v, { vue: v.hero }));
  for (const [s, o] of objets) monde.opacite(o, liste.some((v) => v.slug === s) ? 1 : 0);
  cibleTour = Math.round(cibleTour); if (cibleTour >= liste.length) cibleTour = 0;
  grille(); majCarte(true);
}
let courant = -1;
function majCarte(force) {
  const carte = document.getElementById("carte-rail");
  document.querySelector(".fleches").hidden = !liste.length;
  if (!liste.length) { carte.innerHTML = `<p class="vide">Aucune voiture ne correspond. <button type="button" class="btn btn-wa" id="raz">Tout afficher</button></p>`;
    document.getElementById("raz").onclick = () => { f.cat = "tout"; f.places = 0; f.boite = ""; synchro(); poserTout(); }; return; }
  const i = ((Math.round(tour) % liste.length) + liste.length) % liste.length;
  if (i === courant && !force) return; courant = i;
  const v = liste[i];
  carte.innerHTML = `<span class="compteur">${String(i + 1).padStart(2, "0")} / ${String(liste.length).padStart(2, "0")}</span>
    <p class="nom">${esc(v.nom)}</p>${v.finition ? `<p class="finition" style="margin:0;color:var(--acier)">${esc(v.finition)}</p>` : ""}${puces(v, mobile)}
    <div class="ligne"><a class="btn btn-plein" href="reserver.html?v=${v.slug}">Réserver</a><a class="btn btn-wa" href="vehicule.html?v=${v.slug}">Voir la fiche</a></div>`;
  cadrer(v);
}

// La caméra. Sur PC, une pose fixe. Au téléphone, elle cadre la voiture de devant au milieu de l'espace libre entre
// les filtres et la carte, et recule si la voiture est trop haute pour y tenir : sur un petit écran (375 × 667), la
// pose fixe la mettait juste derrière la carte. Le champ vertical est fixe (50°), le calcul est donc exact.
const T = Math.tan(25 * Math.PI / 180);
let zone = null;
function cadrer(v) {
  if (!mobile) {
    // grand écran : la voiture se centre dans l'espace à droite de la carte (champ vertical 38°, voiture à 10 de la caméra)
    let x = 0;
    if (innerWidth >= 980) {
      const droite = document.getElementById("carte-rail").getBoundingClientRect().right;  // la carte, pas son conteneur (pleine largeur)
      x = -((droite + innerWidth) / innerWidth - 1) * 10 * Math.tan(19 * Math.PI / 180) * innerWidth / innerHeight;
    }
    monde.pose({ pos: [x, 2.4, 10], regard: [x, 1.4, -2], nuit: 0 }); return;
  }
  const o = v && objets.get(v.slug);
  const H = innerHeight, haut = document.getElementById("boite").getBoundingClientRect().bottom;
  const bas = document.querySelector(".bloc-carte").getBoundingClientRect().top;
  zone = { haut, bas };
  const h = o ? o.couches[0].m.scale.y : 2.2, libre = Math.max(90, bas - haut - 12), voulu = (haut + bas) / 2;
  let cz = 9.5;
  if (h / (cz * T) * H / 2 > libre * .88) cz = Math.min(20, h * H / 2 / (libre * .88 * T));
  const tz = -2, af = Math.atan2(.4, cz - tz);                           // la caméra regarde un peu vers le bas
  const rel = Math.atan(-(1 - 2 * voulu / H) * T);                       // angle voulu sous l'axe de visée
  const cy = Math.max(.7, h / 2 + cz * Math.tan(af + rel));
  monde.pose({ pos: [0, cy, cz], regard: [0, cy - .4, tz], nuit: 0 });
}
addEventListener("resize", () => { courant = -1; majCarte(true); });
function grille() {
  const g = document.getElementById("grille");
  g.innerHTML = liste.length ? liste.map((v) => `<a class="carte" href="vehicule.html?v=${v.slug}">
    <div class="vitrine"><img src="assets/images/flotte/${v.slug}/${v.hero}-m.webp" srcset="assets/images/flotte/${v.slug}/${v.hero}-m.webp 720w, assets/images/flotte/${v.slug}/${v.hero}-t.webp 1200w" sizes="(max-width: 760px) 90vw, 360px" alt="${esc(v.nom)}" loading="lazy" decoding="async"></div>
    <h3>${esc(v.nom)}</h3>${puces(v)}</a>`).join("") : `<p class="vide">Aucune voiture ne correspond à ces filtres.</p>`;
}

// les véhicules cités par Kanel sans photo d'extérieur : une ligne avec leur prix, aucune image inventée
if ((D.autres || []).length) {
  document.getElementById("autres").hidden = false;
  document.getElementById("autres-liste").innerHTML = D.autres.map((v) => `<li><h3>${esc(v.nom)}</h3>
    <ul class="puces">${v.places ? `<li><b>${v.places}</b> places</li>` : ""}${pucePrix(v)}</ul>
    <div class="ligne"><a class="btn btn-plein" href="reserver.html?v=${v.slug}">Réserver</a>
    <a class="btn btn-wa" href="${wa(`Bonjour CarEasy 229, pouvez-vous m'envoyer des photos du ${v.nom} ?`)}" target="_blank" rel="noopener">Voir des photos</a></div></li>`).join("");
}

// les filtres
const cats = [{ id: "tout", nom: "Toutes" }, ...D.categories.filter((c) => D.vehicules.some((v) => v.cat === c.id))];
const zc = document.getElementById("cats");
function synchro() {
  zc.innerHTML = cats.map((c) => `<button type="button" data-cat="${c.id}" aria-pressed="${c.id === f.cat}">${esc(c.nom)}</button>`).join("");
  document.getElementById("places").value = String(f.places); document.getElementById("boite").value = f.boite;
}
synchro();
zc.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; f.cat = b.dataset.cat; synchro(); poserTout(); jouer("verrouillage", .25); });
document.getElementById("places").onchange = (e) => { f.places = +e.target.value; poserTout(); };
document.getElementById("boite").onchange = (e) => { f.boite = e.target.value; poserTout(); };
const q = new URLSearchParams(location.search).get("cat"); if (q && cats.some((c) => c.id === q)) { f.cat = q; synchro(); }

// tourner la plaque : flèches, clavier, glisser, défiler
const pas = (d) => { cibleTour = Math.round(cibleTour) + d; compris("plaque"); };
document.getElementById("prec").onclick = () => pas(-1);
document.getElementById("suiv").onclick = () => pas(1);
addEventListener("keydown", (e) => { if (e.key === "ArrowRight") pas(1); if (e.key === "ArrowLeft") pas(-1); });
let glisse = null;
const toile = document.getElementById("monde");
toile.addEventListener("pointerdown", (e) => (glisse = { x: e.clientX, t: cibleTour }));
addEventListener("pointermove", (e) => { if (glisse) cibleTour = glisse.t - (e.clientX - glisse.x) / (mobile ? 140 : 260); });
addEventListener("pointerup", () => { if (glisse) { cibleTour = Math.round(cibleTour); glisse = null; compris("plaque"); } });

await poserTout();
ch.progres(1);
monde.demarrer();
(function boucle() {
  tour += (cibleTour - tour) * .09;
  const n = liste.length || 1;
  liste.forEach((v, i) => {
    const o = objets.get(v.slug), a = ((i - tour) / n) * Math.PI * 2;
    o.g.position.set(Math.sin(a) * R, 0, -R + Math.cos(a) * R);
    const devant = Math.max(0, Math.cos(a));
    monde.opacite(o, .25 + devant * .75);
  });
  majCarte();
  requestAnimationFrame(boucle);
})();
monde.sauter();
await ch.termine;
indice("plaque", { titre: "Faites tourner la plaque", detail: mobile ? "Glissez de côté, ou les flèches" : "Glissez, les flèches ou le clavier", geste: "cote", y: zone ? `${Math.round(zone.haut + 10)}px` : "" });  // sur la voiture, sous les filtres
modeEmploi([["cote", "Changer de voiture", "Glissez de côté, ou les flèches ‹ ›."], ["toucher", "Ouvrir une voiture", "Touchez celle qui est devant."], ["haut", "Voir toute la flotte", "Descendez : la grille complète."]]);

addEventListener("scroll", () => { if (scrollY > innerHeight * .5) cacher("plaque"); }, { passive: true });
