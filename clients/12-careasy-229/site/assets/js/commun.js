// Les briques communes à toutes les pages : données, barre du haut, menu, barre d'action, pied de page, WhatsApp,
// le tic-tac au toucher, les indications de gestes (on MONTRE le geste, une fois) et le mode d'emploi.
import { tic, basculer, estCoupe } from "./son.js";

export const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
export const prix = (n) => n == null ? null : new Intl.NumberFormat("fr-FR").format(n).replace(/ | /g, " ") + " F";
// le prix de Kanel, par jour, valable à Cotonou et Abomey-Calavi ; certains véhicules ne se louent qu'avec chauffeur
export const tarif = (v) => v.prix_jour || v.prix_jour_chauffeur || null;
export const chauffeurSeul = (v) => v.chauffeur === "obligatoire";
export const pucePrix = (v) => `<li>${tarif(v) ? `<b>${prix(tarif(v))}</b> / jour` : "Prix sur demande"}</li>${chauffeurSeul(v) ? "<li>Avec chauffeur</li>" : ""}`;

let D = null;
export async function donnees() {
  if (D) return D;
  const r = await fetch("data/flotte.json", { cache: "no-cache" });
  D = await r.json();
  return D;
}

export function wa(texte) {
  return `https://wa.me/${D?.maison?.whatsapp || "2290167211132"}?text=${encodeURIComponent(texte)}`;
}

const ICONES = {
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.2.1-.1 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.6a2.7 2.7 0 0 0 1.8-1.3 2.2 2.2 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3Z"/></svg>',
  cle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M14.5 9.5a4 4 0 1 1-5.66 5.66A4 4 0 0 1 14.5 9.5Zm0 0L20 4m-2.5 2.5 2 2m-4.5.5 2 2"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M4 7h16M4 12h16M4 17h10"/></svg>',
  haut: '<svg viewBox="0 0 32 32" aria-hidden="true"><g class="doigt" fill="none" stroke="#78d4ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 25V9"/><path d="M10 14l6-6 6 6"/></g></svg>',
  cote: '<svg viewBox="0 0 32 32" aria-hidden="true"><g class="doigt-cote" fill="none" stroke="#78d4ff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16h20"/><path d="M10 11l-5 5 5 5M22 11l5 5-5 5"/></g></svg>',
  toucher: '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="4" fill="#78d4ff"/><circle cx="16" cy="16" r="10" fill="none" stroke="#78d4ff" stroke-width="2" opacity=".5"/></svg>',
  sonOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
  sonOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};
export { ICONES };

const PAGES = [["index.html", "Accueil"], ["flotte.html", "La flotte"], ["services.html", "Services"], ["contact.html", "Contact"], ["reserver.html", "Réserver"]];

export function cadre({ page, message = "Bonjour CarEasy 229, je voudrais louer une voiture." }) {
  const ici = (h) => (h === page ? ' aria-current="page"' : "");
  const haut = document.createElement("header");
  haut.className = "haut";
  haut.innerHTML = `<a class="marque" href="index.html" aria-label="CarEasy 229, accueil"><img src="assets/images/logo.webp" alt="CarEasy 229" width="140" height="40"></a>
    <nav aria-label="Pages">${PAGES.map(([h, n]) => `<a href="${h}"${ici(h)}${h === "reserver.html" ? ' class="cta"' : ""}>${n}</a>`).join("")}</nav>
    <div class="outils"><button type="button" class="b-aide" aria-label="Comment visiter le site" hidden>?</button><button type="button" class="b-son"></button>
    <button class="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false">${ICONES.menu}</button></div>`;
  const tiroir = document.createElement("div");
  tiroir.className = "tiroir"; tiroir.setAttribute("role", "dialog"); tiroir.setAttribute("aria-label", "Menu");
  tiroir.innerHTML = `<button class="fermer" type="button" aria-label="Fermer le menu">✕</button>${PAGES.map(([h, n]) => `<a href="${h}"${ici(h)}>${n}</a>`).join("")}`;
  const action = document.createElement("div");
  action.className = "action";
  action.innerHTML = `<a class="btn btn-plein" href="reserver.html">${ICONES.cle}Réserver</a>
    <a class="btn btn-wa" href="${wa(message)}" target="_blank" rel="noopener" aria-label="Écrire sur WhatsApp">${ICONES.wa}<span class="sr">WhatsApp</span></a>`;
  document.body.prepend(haut);
  document.body.append(tiroir, action);
  const b = haut.querySelector(".burger");
  const basc = (o) => { tiroir.classList.toggle("ouvert", o); b.setAttribute("aria-expanded", String(o)); };
  b.addEventListener("click", () => basc(true));
  tiroir.querySelector(".fermer").addEventListener("click", () => basc(false));
  // le tic-tac du clignotant à chaque toucher d'un bouton ou d'un lien
  let alterne = false;
  addEventListener("pointerdown", (e) => { if (e.target.closest("a,button,[role=button]")) { tic(alterne); alterne = !alterne; } }, { passive: true });
  // le bouton du son
  const s = haut.querySelector(".b-son");
  const maj = () => { s.innerHTML = estCoupe() ? ICONES.sonOff : ICONES.sonOn; s.setAttribute("aria-label", estCoupe() ? "Remettre le son" : "Couper le son"); };
  maj(); s.addEventListener("click", () => { basculer(); maj(); });
}

export function pied() {
  const m = D.maison;
  const f = document.createElement("footer");
  f.className = "pied";
  f.innerHTML = `<div class="contenu">
    <div><img src="assets/images/logo.webp" alt="CarEasy 229" width="180" height="54"><p>${esc(m.accroche)}.</p></div>
    <div><p><b>Nous joindre</b><br><a href="${wa("Bonjour CarEasy 229")}" target="_blank" rel="noopener">WhatsApp ${esc(m.telephone_affiche)}</a><br>
      <a href="tel:+${m.whatsapp}">Appeler</a><br><a href="mailto:${esc(m.email)}">${esc(m.email)}</a></p></div>
    <div><p><b>Nous trouver</b><br>${esc(m.adresse)}<br><a href="${esc(m.maps)}" target="_blank" rel="noopener">Ouvrir dans Google Maps</a></p>
      <p><a href="https://www.instagram.com/${esc(m.instagram)}/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.tiktok.com/@${esc(m.tiktok)}" target="_blank" rel="noopener">TikTok</a></p></div>
    <p class="credit">Site réalisé par NEBULA Agency.</p></div>`;
  document.body.append(f);
}

// ---------- les indications : on montre le geste, une seule fois par visite ----------
const vus = new Set(JSON.parse(sessionStorage.getItem("careasy-indices") || "[]"));
let bulle = null, courant = null;
// y : la hauteur de la bulle au téléphone (36 % de l'écran par défaut, sur la voiture, là où se fait le geste).
// Mesurée page par page pour ne couvrir aucun texte ; sur PC elle reste en bas.
export function indice(id, { titre, detail = "", geste = "haut", y = "" }) {
  if (vus.has(id) || courant === id) return;
  if (!bulle) { bulle = document.createElement("div"); bulle.className = "indice"; bulle.setAttribute("role", "status"); document.body.append(bulle); }
  bulle.innerHTML = `<span class="geste">${ICONES[geste]}</span><span><b>${esc(titre)}</b>${detail ? `<span>${esc(detail)}</span>` : ""}</span>`;
  if (y) bulle.style.setProperty("--y", y); else bulle.style.removeProperty("--y");
  courant = id; requestAnimationFrame(() => bulle.classList.add("vu"));
}
export function compris(id) {
  if (courant !== id) { vus.add(id); sessionStorage.setItem("careasy-indices", JSON.stringify([...vus])); return; }
  vus.add(id); sessionStorage.setItem("careasy-indices", JSON.stringify([...vus]));
  bulle && bulle.classList.remove("vu"); courant = null;
}

export function cacher(id) {
  if (courant !== id) return;
  bulle && bulle.classList.remove("vu"); courant = null;
}

export function modeEmploi(lignes) {
  const bouton = document.querySelector(".haut .b-aide"); bouton.hidden = false;
  const fond = document.createElement("div");
  fond.className = "mode-emploi"; fond.setAttribute("role", "dialog"); fond.setAttribute("aria-label", "Comment visiter le site");
  fond.innerHTML = `<div class="feuille"><h2 class="titre" style="font-size:32px">Comment visiter</h2>
    <ul>${lignes.map(([g, t, d]) => `<li><span class="geste">${ICONES[g]}</span><span><b>${esc(t)}</b><br><span style="color:var(--acier)">${esc(d)}</span></span></li>`).join("")}</ul>
    <button type="button" class="btn btn-plein" style="width:100%">J'ai compris</button></div>`;
  document.body.append(fond);
  const basc = (o) => fond.classList.toggle("ouvert", o);
  bouton.addEventListener("click", () => basc(true));
  fond.addEventListener("click", (e) => { if (e.target === fond || e.target.closest(".btn")) basc(false); });
}

export function odometre(plans) {
  const o = document.createElement("nav");
  o.className = "odometre"; o.setAttribute("aria-label", "Étapes de la visite");
  o.innerHTML = plans.map((p, i) => `<button type="button" data-i="${i}"><span>${esc(p.dataset.nom)}</span><i></i></button>`).join("");
  document.body.append(o);
  o.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) plans[+b.dataset.i].scrollIntoView({ behavior: "smooth" }); });
  return (i) => o.querySelectorAll("button").forEach((b, k) => b.classList.toggle("ici", k === i));
}
