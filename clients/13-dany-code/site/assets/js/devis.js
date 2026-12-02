// LA DEMANDE COMPOSÉE (décision de Mongazi, 02/12 : sur devis, aucun prix inventé). Le visiteur coche, le message
// WhatsApp s'écrit à côté, dans sa langue, et part en un geste. Le parcours choisi à l'accueil est déjà coché.
import { haut, pied, appliquerLangue, surLangue, t, parcours, wa, brancherSon } from "./commun.js?v=20261202b";

haut("devis");
pied();
const son = brancherSon();
const f = document.getElementById("demande");
const PARCOURS = { artistes: "porte.artistes", marques: "porte.marques", particuliers: "porte.particuliers" };
const SERVICES = ["cadrage", "realisation", "montage", "production", "photo"];
const FORMATS = ["clip", "pub", "entreprise", "evenement", "reseaux", "portrait"];
const choix = (nom, valeurs, prefixe, type = "checkbox") => valeurs.map((v) =>
  `<label><input type="${type}" name="${nom}" value="${v}"><span data-t="${prefixe}${v}"></span></label>`).join("");
f.querySelector("[data-choix=qui]").innerHTML = Object.entries(PARCOURS).map(([v, cle]) =>
  `<label><input type="radio" name="qui" value="${v}"><span data-t="${cle}"></span></label>`).join("");
f.querySelector("[data-choix=quoi]").innerHTML = choix("quoi", SERVICES, "s.");
f.querySelector("[data-choix=format]").innerHTML = choix("format", FORMATS, "fmt.");

// le parcours : celui de l'adresse (?pour=…), sinon celui choisi à l'accueil ; il présélectionne des formats parlants
const pour = new URLSearchParams(location.search).get("pour");
const p = PARCOURS[pour] ? parcours(pour) : parcours();
if (PARCOURS[p]) {
  f.querySelector(`input[name=qui][value=${p}]`).checked = true;
  const defaut = { artistes: ["clip"], marques: ["pub"], particuliers: ["evenement"] }[p];
  defaut.forEach((v) => (f.querySelector(`input[name=format][value=${v}]`).checked = true));
}
appliquerLangue();

const apercu = document.getElementById("message"), envoyer = document.getElementById("envoyer"), erreur = document.getElementById("erreur");
function message() {
  const coches = (n) => [...f.querySelectorAll(`input[name=${n}]:checked`)].map((i) => i.nextElementSibling.textContent);
  const qui = coches("qui"), quoi = coches("quoi"), format = coches("format");
  const date = f.date.value ? new Date(f.date.value + "T12:00").toLocaleDateString(document.documentElement.lang === "en" ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : "";
  const lignes = [t("m.intro"), ""];
  if (qui.length) lignes.push(`${t("m.qui")} : ${qui[0]}`);
  if (quoi.length) lignes.push(`${t("m.besoin")} : ${quoi.join(", ")}`);
  if (format.length) lignes.push(`${t("m.format")} : ${format.join(", ")}`);
  if (date) lignes.push(`${t("m.date")} : ${date}`);
  if (f.lieu.value.trim()) lignes.push(`${t("m.lieu")} : ${f.lieu.value.trim()}`);
  if (f.idee.value.trim()) lignes.push(`${t("m.idee")} : ${f.idee.value.trim()}`);
  if (f.prenom.value.trim()) lignes.push(`${t("m.prenom")} : ${f.prenom.value.trim()}`);
  lignes.push("", t("m.fin"));
  return { texte: lignes.join("\n"), complet: quoi.length > 0 && f.prenom.value.trim().length > 0 };
}
function maj() {
  const m = message();
  apercu.textContent = m.texte;
  envoyer.href = wa(m.texte);
  const flottant = document.querySelector(".flottant"); if (flottant) flottant.href = wa(m.texte);   // le pouce trouve le même message
  envoyer.setAttribute("aria-disabled", String(!m.complet));
  if (m.complet) erreur.hidden = true;
}
f.addEventListener("input", maj); f.addEventListener("change", (e) => { maj(); if (e.target.type === "checkbox" || e.target.type === "radio") son.plateau.jouer("cran"); });
f.addEventListener("submit", (e) => e.preventDefault());
envoyer.addEventListener("click", (e) => {
  const m = message();
  if (!m.complet) { e.preventDefault(); erreur.hidden = false; erreur.textContent = t("manque"); return; }
  const q = f.querySelector("input[name=qui]:checked"); if (q) parcours(q.value);
  son.plateau.jouer("clap");
});
surLangue(maj);
maj();
