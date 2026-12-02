// L'ACCUEIL de DANY CODE STUDIO : la mise au point (chargement), puis le voyage dans l'objectif. Chaque section donne
// sa pose à la caméra ; la géométrie des sections est mesurée une fois et tenue à jour par un observateur, le
// défilement ne fait que noter scrollY et demander UN calcul par image (leçons CarEasy, 29/11).
import { creerObjectif, Z_ANNEAUX } from "./objectif.js?v=20261202a";
import { MEDIAS, mobile, calme, haut, pied, appliquerLangue, surLangue, t, parcours, wa, brancherSon, V } from "./commun.js?v=20261202a";

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lisse = (x) => x * x * (3 - 2 * x);
const doux = (x) => (x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

haut("voyage");
pied();
appliquerLangue();
const enTete = document.querySelector(".haut");

// ---------- la mise au point : le logo flou devient net avec la vraie progression ----------
const mp = document.getElementById("mise-au-point");
const lecture = mp.querySelector(".mp-lecture b");
const echelle = mp.querySelector(".echelle");
const PAS = ["0.3", "0.5", "0.7", "1", "1.5", "2", "3", "5", "10", "∞"];
echelle.innerHTML = PAS.map((p) => `<span>${p}</span>`).join("");
let cible = 0, affiche = 0, fini = false;
(function boucle() {
  if (fini) return;
  affiche += (cible - affiche) * .14; if (cible >= 1 && affiche > .99) affiche = 1;
  mp.style.setProperty("--flou", (1 - affiche).toFixed(3));
  mp.style.setProperty("--decale", `${(affiche * (PAS.length - 1) * 70).toFixed(1)}px`);
  lecture.textContent = `${Math.round(affiche * 100)} %`;
  if (affiche >= 1 && !mp.classList.contains("pret")) pret();
  requestAnimationFrame(boucle);
})();
const progres = (p) => (cible = Math.max(cible, Math.min(1, p)));

let sonSite = null;
const creerSon = () => (sonSite ||= brancherSon());
const dejaEntre = (() => { try { return sessionStorage.getItem("dany-entre") === "1"; } catch (e) { return false; } })();
if (dejaEntre) creerSon();
function pret() {
  if (dejaEntre) { entrer(); return; }
  mp.classList.add("pret");
  mp.querySelector(".btn-rec").focus({ preventScroll: true });
}
let entre = false;
function entrer(avecSon) {
  if (entre) return; entre = true;
  if (avecSon) setTimeout(() => sonSite && sonSite.plateau.jouer("rec"), 260);
  mp.classList.add("parti"); fini = true;
  document.body.classList.add("entre"); document.documentElement.style.overflow = "";
  hud.classList.remove("cache");
  try { sessionStorage.setItem("dany-entre", "1"); } catch (e) {}
  setTimeout(() => mp.remove(), 1000);
}
// « REC » crée le son au doigt posé : la musique part sur le même geste ; « sans le son » le crée déjà coupé
mp.querySelector(".btn-rec").addEventListener("pointerdown", () => { try { localStorage.setItem("nebula-son", "oui"); } catch (e) {} creerSon(); }, { capture: true });
mp.querySelector(".btn-rec").addEventListener("click", () => { creerSon(); entrer(true); });
mp.querySelector(".sans-son").addEventListener("click", () => { try { localStorage.setItem("nebula-son", "non"); } catch (e) {} creerSon(); entrer(false); });
document.documentElement.style.overflow = "hidden";

// ---------- le moniteur : coins de visée, REC, timecode, étape ----------
const hud = document.createElement("div");
hud.className = "hud cache"; hud.setAttribute("aria-hidden", "true");
hud.innerHTML = `<i class="coin hg"></i><i class="coin hd"></i><i class="coin bg"></i><i class="coin bd"></i>
  <div class="rec"><i></i><span class="tcode">00:00:00:00</span></div><div class="etape"></div>`;
document.body.append(hud);
const tcode = hud.querySelector(".tcode"), etapeEl = hud.querySelector(".etape");
const timecode = (s) => { const f = Math.floor((s % 1) * 25), x = Math.floor(s); return [Math.floor(x / 3600), Math.floor(x / 60) % 60, x % 60, f].map((n) => String(n).padStart(2, "0")).join(":"); };

// ---------- le monde ----------
await document.fonts.ready;                                  // les gravures des anneaux sont écrites dans la police du moniteur
progres(.12);
const monde = creerObjectif(document.getElementById("objectif"), { medias: MEDIAS, mobile, calme });
monde.demarrer();
// le chargement n'attend que le premier anneau ; le reste suit en arrière-plan, une texture par image
const premiers = monde.precharger(["cadrer"], (k) => progres(.12 + k * .88));
premiers.then(() => { progres(1); monde.prechauffer(); monde.precharger(["eclairer", "tourner"]).then(() => monde.precharger(["monter", "livrer"])); });

// ---------- les sections ----------
const plans = [...document.querySelectorAll("[data-pose]")];
const yM = mobile ? -1.3 : 0;                                // au téléphone, les images montent : la légende est en bas
const Z = Z_ANNEAUX;
const POSES = {
  ouverture: (p) => { const e = doux(p), x = mobile ? 0 : -5.2 * (1 - e); return { pos: [x, mobile ? -4.6 * (1 - e) : 0, 30 - 24 * e], regard: [x, yM * e + (mobile ? -4.6 * (1 - e) : 0), -30] }; },
  cadrer: (p) => { const e = doux(p); return { pos: [mobile ? 0 : -.6 * e, .3 * e, 6 + (Z[1] - 20 - 6) * e], regard: [mobile ? 0 : -.2 * e, yM + .2 * e, Z[1] - 24 - 8 * (1 - e)] }; },
  eclairer: (p, el) => { el.style.setProperty("--expo", `${Math.round(clamp(p * 1.25) * 100)}%`); monde.geste("eclairer", p);
    const e = doux(p); return { pos: [mobile ? 0 : .6 * e, .3, Z[1] - 20 + (Z[2] - 20 - (Z[1] - 20)) * e], regard: [mobile ? 0 : .2 * e, yM + .3, Z[2] - 24 - 8 * (1 - e)] }; },
  tourner: (p, el) => { tcSection && (tcSection.textContent = timecode(p * 14)); const e = doux(p);
    return { pos: [mobile ? 0 : -.6 * e, .3, Z[2] - 20 + (Z[3] - 20 - (Z[2] - 20)) * e], regard: [mobile ? 0 : -.2 * e, yM + .3, Z[3] - 24 - 8 * (1 - e)] }; },
  monter: (p, el) => {
    const a = doux(clamp(p / .35)), b = doux(clamp((p - .3) / .7));
    monde.geste("monter", b); el.style.setProperty("--tete", `${Math.round(b * 100)}%`);
    const x = -4.6 + 9.2 * b;
    return { pos: [x * a, mobile ? -.4 : .6, Z[3] - 20 + (Z[4] - 6 - (Z[3] - 20)) * a], regard: [x * a, mobile ? -.6 : .6, Z[4] - 20] };
  },
  livrer: (p, el) => { const e = doux(p), lumiere = clamp((p - .55) / .4); el.querySelector(".legende").style.opacity = (1 - clamp(lumiere * 1.6)).toFixed(2); return { pos: [0, .5, Z[4] - 6 + (Z[5] - 40 - (Z[4] - 6)) * e], regard: [0, yM + .8, Z[5] - 30], expo: clamp((p - .55) / .4) }; },
  coupez: () => ({ pos: [0, 0, 24], regard: [0, 0, -20] }),
};
const tcSection = document.querySelector("[data-geste='tourner'] .tc");
monde.pose(POSES.ouverture(0)); monde.sauter();                    // la première image : l'objectif entier
const NOMS = { cadrer: 1, eclairer: 2, tourner: 3, monter: 4, livrer: 5 };

let geo = [];
function mesurer() { const y = scrollY; geo = plans.map((el) => { const r = el.getBoundingClientRect(); return { haut: r.top + y, h: r.height }; }); }
mesurer();
let yCache = scrollY, hCache = innerHeight, demande = false, actifAvant = -1, yAvant = scrollY, vitesse = 0;
new ResizeObserver(() => { yCache = scrollY; hCache = innerHeight; mesurer(); calculer(); }).observe(document.body);
function surDefilement() { yCache = scrollY; if (!demande) { demande = true; requestAnimationFrame(() => { demande = false; calculer(); }); } }
const finPage = () => Math.max(1, document.documentElement.scrollHeight - hCache);
function calculer() {
  const mid = hCache * .5, y = yCache;
  let actif = 0;
  geo.forEach((g, i) => { const h0 = g.haut - y; if (h0 <= mid && h0 + g.h > mid) actif = i; });
  const el = plans[actif], g = geo[actif], top = g.haut - y;
  const p = g.h > hCache * 1.05 ? clamp(-top / (g.h - hCache)) : clamp((mid - top) / g.h);
  const nom = el.dataset.pose, f = POSES[nom];
  monde.geste("section", nom);
  if (f) { const ps = f(p, el); if (ps) monde.pose(ps); }
  tcode.textContent = timecode(y / finPage() * 92);
  const n = NOMS[el.dataset.geste];
  hud.classList.toggle("tourne", !!n);
  if (actif !== actifAvant) {
    actifAvant = actif;
    etapeEl.innerHTML = n ? `<b>0${n}/05</b> · ${t(el.dataset.geste + ".v")}` : "";
  }
}
addEventListener("scroll", surDefilement, { passive: true });
addEventListener("resize", () => { yCache = scrollY; hCache = innerHeight; mesurer(); calculer(); });
surLangue(() => { actifAvant = -1; calculer(); });
// la vitesse du défilement : la caméra prend de l'élan (le champ s'élargit)
(function elan() {
  vitesse += (Math.abs(yCache - yAvant) - vitesse) * .12; yAvant = yCache;
  if (vitesse > 2) monde.elan(vitesse / 90);
  requestAnimationFrame(elan);
})();

// les légendes apparaissent (verbe qui se dévoile comme un obturateur, phrase, timeline)
const voir = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("vu", e.isIntersecting)), { threshold: .12 });
document.querySelectorAll(".anneau, .portes, .coupez").forEach((s) => voir.observe(s));

// la section claire couvre l'écran : la 3D se repose, le moniteur et la barre passent en encre
const couvre = new Set();
new IntersectionObserver((es) => {
  es.forEach((e) => (e.intersectionRect.height >= innerHeight - 2 ? couvre.add(e.target) : couvre.delete(e.target)));
  monde.pause(couvre.size > 0);
}, { threshold: [0, .5, .9, .98, 1] }).observe(document.querySelector(".portes"));
new IntersectionObserver((es) => es.forEach((e) => {
  const clair = e.isIntersecting && e.boundingClientRect.top < 70 && e.boundingClientRect.bottom > 70;
  enTete.classList.toggle("clair", clair); hud.classList.toggle("cache", clair || !entre);   // le moniteur ne se pose pas sur la page claire
}), { threshold: Array.from({ length: 21 }, (_, i) => i / 20) }).observe(document.querySelector(".portes"));

// les bruitages du voyage : le déclencheur à chaque anneau traversé, le clap à « Coupez ! »
monde.surAnneau((i) => { if (i > 0 && sonSite) sonSite.plateau.jouer("declencheur"); });
new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting && sonSite) sonSite.plateau.jouer("clap"); }), { threshold: .55 })
  .observe(document.querySelector(".coupez"));

// ---------- les trois portes : le parcours suit le visiteur jusqu'à la demande ----------
function majParcours() {
  const choisi = parcours();
  document.querySelectorAll(".porte-btn").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.parcours === choisi)));
  document.querySelectorAll(".porte").forEach((p) => p.classList.toggle("choisie", p.dataset.parcours === choisi));
  document.querySelectorAll("[data-wa-parcours]").forEach((a) => {
    const quoi = a.dataset.waParcours;
    a.href = `devis?pour=${quoi}`;
  });
  document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(t("wa.bonjour"))));
}
document.querySelectorAll(".porte-btn").forEach((b) => b.addEventListener("click", () => {
  parcours(b.dataset.parcours); majParcours();
  if (sonSite) sonSite.plateau.jouer("declencheur");
  const cadrer = document.querySelector("[data-geste='cadrer']");
  scrollTo({ top: cadrer.offsetTop + innerHeight * .2, behavior: calme ? "auto" : "smooth" });
}));
surLangue(majParcours); majParcours();
surDefilement();

// diagnostic : ?mesure affiche la définition rendue et les images par seconde réelles (pour le vrai téléphone)
if (/[?&]mesure\b/.test(location.search)) {
  const m = document.createElement("div");
  m.style.cssText = "position:fixed;left:8px;top:70px;z-index:99;padding:6px 10px;border-radius:8px;background:rgba(0,0,0,.75);color:#e9f7d0;font:600 12px/1.4 ui-monospace,monospace;white-space:pre;pointer-events:none";
  document.body.append(m);
  setInterval(() => { const [w, h] = monde.rendu; m.textContent = `${w} × ${h}${w * h >= 3840 * 2160 * .98 ? " (4K)" : ""} · ×${monde.ratio}\n${monde.ips || "…"} images/s`; }, 1000);
}
window.__dany = { monde, V };
