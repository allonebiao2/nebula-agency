// LE CHARGEMENT « LE CONTACT » : la nuit, un compte-tours dont l'aiguille suit le VRAI chargement ; à 100 %, le bouton
// START s'allume. Un appui : le démarreur, les phares qui balaient, la porte du garage qui se lève sur la salle
// d'exposition. Cet appui est aussi le geste qui débloque le son. Les pages suivantes : un contact court, sans START.
import { debloquer, jouer } from "./son.js";

const NS = "http://www.w3.org/2000/svg";
const A0 = -120, A1 = 120;                                   // le cadran balaie 240 degrés
const angle = (p) => A0 + (A1 - A0) * p;
const pt = (a, r) => [Math.sin(a * Math.PI / 180) * r, -Math.cos(a * Math.PI / 180) * r];

function cadran() {
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "-210 -210 420 420"); s.setAttribute("class", "compte"); s.setAttribute("aria-hidden", "true");
  let h = `<defs><linearGradient id="arc" x1="0" x2="1"><stop offset="0" stop-color="#2a6ea8"/><stop offset="1" stop-color="#78d4ff"/></linearGradient>
    <filter id="flou"><feGaussianBlur stdDeviation="4"/></filter></defs>
    <circle r="196" fill="none" stroke="rgba(185,200,214,.12)" stroke-width="2"/>`;
  const arc = (a, b, r) => { const [x0, y0] = pt(a, r), [x1, y1] = pt(b, r); return `M${x0} ${y0} A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
  h += `<path d="${arc(A0, A1, 170)}" fill="none" stroke="rgba(185,200,214,.15)" stroke-width="10" stroke-linecap="round"/>`;
  h += `<path class="jauge" d="${arc(A0, A1, 170)}" fill="none" stroke="url(#arc)" stroke-width="10" stroke-linecap="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>`;
  h += `<path d="${arc(angle(.81), A1, 152)}" fill="none" stroke="#78d4ff" stroke-width="5" opacity=".7"/>`;
  for (let i = 0; i <= 40; i++) {
    const a = angle(i / 40), long = i % 5 === 0, [x0, y0] = pt(a, long ? 136 : 144), [x1, y1] = pt(a, 156);
    h += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="${long ? "#e8f3fb" : "rgba(232,243,251,.45)"}" stroke-width="${long ? 3 : 1.5}"/>`;
    if (long) { const [tx, ty] = pt(a, 114); h += `<text x="${tx}" y="${ty + 7}" text-anchor="middle" fill="#cfe2f0" font-size="20" font-family="Anybody" font-weight="700">${i / 5}</text>`; }
  }
  h += `<text x="0" y="74" text-anchor="middle" fill="rgba(207,226,240,.55)" font-size="12" letter-spacing="3" font-family="Figtree">x1000 tr/min</text>`;
  h += `<g class="aiguille"><line x1="0" y1="18" x2="0" y2="-150" stroke="#ff6a3d" stroke-width="5" stroke-linecap="round" filter="url(#flou)" opacity=".7"/>
    <line x1="0" y1="18" x2="0" y2="-150" stroke="#ffd2c2" stroke-width="2.5" stroke-linecap="round"/></g>
    <circle r="16" fill="#0b1626" stroke="#2f4f6e" stroke-width="3"/>`;
  s.innerHTML = h;
  return s;
}

export function contact({ court = false } = {}) {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div");
  el.id = "contact";
  el.innerHTML = `<div class="marque-contact"><img src="assets/images/logo.webp" alt="CarEasy 229" width="160" height="46"></div>
    <div class="cadran"><div class="lecture" aria-live="polite"><div><b>0 %</b><small>La salle d'exposition s'allume</small></div></div>
      <button type="button" class="start" aria-label="Démarrer et entrer dans la salle d'exposition"><div><b>START</b><span>ENGINE</span></div></button></div>
    <p class="consigne">Appuyez sur START pour démarrer.<br><button type="button" class="sans-son">Entrer sans le son</button></p>
    <div class="phares"></div><div class="porte" aria-hidden="true">${"<i></i>".repeat(14)}</div>`;
  el.querySelector(".cadran").prepend(cadran());
  document.body.prepend(el);
  document.documentElement.style.overflow = "hidden";
  const aiguille = el.querySelector(".aiguille"), jauge = el.querySelector(".jauge"), lecture = el.querySelector(".lecture b");
  let cible = 0, affiche = 0, fini = false, regime = null, ok, avant = performance.now();
  const termine = new Promise((r) => (ok = r));

  function dessiner(p) {
    aiguille.setAttribute("transform", `rotate(${angle(p)})`);
    jauge.setAttribute("stroke-dashoffset", String(1 - Math.min(1, p)));
  }
  function boucle(t = performance.now()) {
    if (fini) return;
    const dt = Math.min(.25, (t - avant) / 1000); avant = t;
    if (regime) { affiche = regime(); }
    else { affiche += (cible - affiche) * (1 - Math.exp(-dt * 7)); if (cible >= 1 && affiche > .995) affiche = 1; lecture.textContent = Math.round(affiche * 100) + " %"; }
    dessiner(affiche);
    if (!regime && affiche >= 1 && !el.classList.contains("pret")) pret();
    requestAnimationFrame(boucle);
  }
  requestAnimationFrame(boucle);

  function pret() {
    if (court) { ouvrir(false); return; }
    el.classList.add("pret");
    el.querySelector(".start").focus({ preventScroll: true });
  }
  async function ouvrir(avecSon) {
    if (el.classList.contains("demarre")) return;
    el.classList.add("demarre");
    if (avecSon) { debloquer(); jouer("contact"); }
    // le moteur prend des tours, puis retombe au ralenti
    const t0 = performance.now();
    regime = () => { const t = (performance.now() - t0) / 1000; return t < .45 ? .08 + t * 1.6 : t < 1.1 ? Math.max(.12, .8 - (t - .45) * 1.2) : .12 + Math.sin(t * 22) * .006; };
    await new Promise((r) => setTimeout(r, court || calme ? 250 : 1250));
    el.classList.add("porte-baissee");
    await new Promise((r) => setTimeout(r, calme ? 0 : 120));
    el.classList.add("ouvre");
    ok({ son: avecSon });
    await new Promise((r) => setTimeout(r, calme ? 50 : 1950));
    fini = true; el.remove(); document.documentElement.style.overflow = "";
    try { sessionStorage.setItem("careasy-entre", "1"); } catch (e) {}
  }
  el.querySelector(".start").addEventListener("click", () => ouvrir(true));
  el.querySelector(".sans-son").addEventListener("click", () => ouvrir(false));
  return { progres(p) { cible = Math.max(cible, Math.min(1, p)); }, termine };
}

// suivre le vrai chargement : chaque promesse résolue fait avancer l'aiguille de son poids
export function suivre(taches, onProgres) {
  const total = taches.reduce((s, t) => s + (t.poids || 1), 0);
  let fait = 0;
  return Promise.all(taches.map((t) => Promise.resolve(t.p).catch(() => null).then((r) => { fait += t.poids || 1; onProgres(fait / total); return r; })));
}
