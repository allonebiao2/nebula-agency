// RÉSERVER : un formulaire court, un récapitulatif qui se calcule en direct, et la voiture choisie qui s'allume sur sa
// plaque derrière. Le message part sur WhatsApp, entièrement rédigé. Le prix ne vient jamais du navigateur : si Kanel
// n'a pas encore posé de tarif, la page dit « prix envoyé sur WhatsApp ».
import { creerMonde } from "./monde.js?v=20261202a";
import { contact } from "./contact.js?v=20261202a";
import { ecouterPremierGeste, jouer } from "./son.js?v=20261202a";
import { donnees, cadre, pied, wa, esc, prix, tarif, chauffeurSeul } from "./commun.js?v=20261202a";

const mobile = matchMedia("(max-width: 760px)").matches;
const ch = contact({ court: true });
ecouterPremierGeste();
const D = await donnees();
cadre({ page: "reserver.html" });
pied();
const q = new URLSearchParams(location.search);
const $ = (id) => document.getElementById(id);
const sel = $("vehicule");
sel.innerHTML = D.categories.map((c) => {
  const vs = D.vehicules.filter((v) => v.cat === c.id); if (!vs.length) return "";
  return `<optgroup label="${esc(c.nom)}">${vs.map((v) => `<option value="${v.slug}">${esc(v.nom)}${v.places ? `, ${v.places} places` : ""}</option>`).join("")}</optgroup>`;
}).join("") + ((D.autres || []).length ? `<optgroup label="Aussi disponibles (photo à venir)">${D.autres.map((v) => `<option value="${v.slug}">${esc(v.nom)}${v.places ? `, ${v.places} places` : ""}</option>`).join("")}</optgroup>` : "");
const TOUS = [...D.vehicules, ...(D.autres || [])];
if (q.get("v") && TOUS.some((v) => v.slug === q.get("v"))) sel.value = q.get("v");
const opt = q.get("option");
if (opt === "chauffeur" || opt === "mariage" || opt === "entreprise") document.querySelector('input[name=formule][value=avec]').checked = true;
if (opt === "livraison") document.querySelector('input[name=lieu][value=livraison]').checked = true;
if (opt === "aeroport") document.querySelector('input[name=lieu][value=aeroport]').checked = true;
if (opt === "mariage" && D.vehicules.some((v) => v.slug === "mercedes-classe-c") && !q.get("v")) sel.value = "mercedes-classe-c";

const iso = (d) => d.toISOString().slice(0, 10);
const demain = new Date(Date.now() + 864e5), apres = new Date(Date.now() + 4 * 864e5);
$("debut").value = iso(demain); $("fin").value = iso(apres); $("debut").min = iso(new Date());

const V = () => TOUS.find((v) => v.slug === sel.value);
const val = (n) => (document.querySelector(`input[name=${n}]:checked`) || {}).value;
function jours() {
  const a = new Date(`${$("debut").value}T${$("hdebut").value || "09:00"}`), b = new Date(`${$("fin").value}T${$("hfin").value || "09:00"}`);
  const n = Math.ceil((b - a) / 864e5); return isFinite(n) ? n : 0;
}
const LIEUX = { agence: "À l'agence (Bidossèsi)", livraison: "Livrée à domicile", aeroport: "À l'aéroport" };
const dateFr = (s) => s ? new Date(s + "T12:00").toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long" }) : "";

function recap() {
  const v = V();
  // un véhicule qui ne se loue qu'avec chauffeur : la formule s'impose
  const sans = document.querySelector('input[name=formule][value=sans]');
  sans.disabled = chauffeurSeul(v);
  if (chauffeurSeul(v)) document.querySelector('input[name=formule][value=avec]').checked = true;
  const j = jours(), avec = val("formule") === "avec", lieu = val("lieu");
  $("champ-adresse").hidden = lieu !== "livraison"; $("champ-vol").hidden = lieu !== "aeroport";
  // la caution et les pièces ne concernent que la location sans chauffeur (Kanel, 29/11)
  $("aide-pieces").hidden = avec;
  $("recap-img").hidden = !v.hero;
  if (v.hero) { $("recap-img").src = `assets/images/flotte/${v.slug}/${v.hero}-m.webp`; $("recap-img").alt = v.nom; }
  $("recap-nom").textContent = v.nom;
  const lignes = [["Formule", avec ? "Avec chauffeur" : "Sans chauffeur"], ["Départ", `${dateFr($("debut").value)}, ${$("hdebut").value}`],
    ["Retour", `${dateFr($("fin").value)}, ${$("hfin").value}`], ["Durée", j > 0 ? `${j} jour${j > 1 ? "s" : ""}` : "à corriger"], ["Remise", LIEUX[lieu]]];
  if ($("horsville").checked) lignes.push(["Trajet", "Hors de Cotonou"]);
  $("recap-dl").innerHTML = lignes.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join("");
  const pj = avec ? v.prix_jour_chauffeur : v.prix_jour;
  $("recap-total").innerHTML = pj && j > 0 ? `<p style="margin:0;color:var(--acier)">Location seule</p><p class="total" style="margin:0">${prix(pj * j)}</p><p class="aide-champ" style="margin:0">Les options vous sont chiffrées sur WhatsApp.</p>`
    : `<p class="aide-champ" style="margin:0">Le prix exact, options comprises, vous est envoyé sur WhatsApp.</p>`;
  const err = $("err-dates"); err.hidden = j > 0; err.textContent = j > 0 ? "" : "La date de retour doit venir après le départ.";
  scene(v);
}
document.getElementById("formulaire").addEventListener("input", recap);
document.getElementById("formulaire").addEventListener("change", recap);

document.getElementById("formulaire").addEventListener("submit", (e) => {
  e.preventDefault();
  const v = V(), j = jours(), avec = val("formule") === "avec", lieu = val("lieu");
  const tel = $("tel").value.replace(/\D/g, ""), manque = [];
  if (!$("prenom").value.trim()) manque.push("votre prénom");
  if (!$("nomf").value.trim()) manque.push("votre nom");
  if (tel.length < 8) manque.push("un numéro WhatsApp");
  if (j <= 0) manque.push("des dates dans le bon ordre");
  if (lieu === "livraison" && !$("adresse").value.trim()) manque.push("l'adresse de livraison");
  const err = $("err-vous");
  if (manque.length) { err.hidden = false; err.textContent = `Il manque ${manque.join(", ")}.`; err.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
  err.hidden = true;
  const m = [`Bonjour CarEasy 229, je voudrais réserver :`, ``, `Véhicule : ${v.nom}`, `Formule : ${avec ? "avec chauffeur" : "sans chauffeur"}`,
    `Départ : ${dateFr($("debut").value)} à ${$("hdebut").value}`, `Retour : ${dateFr($("fin").value)} à ${$("hfin").value} (${j} jour${j > 1 ? "s" : ""})`,
    `Remise : ${LIEUX[lieu]}${lieu === "livraison" ? `, ${$("adresse").value.trim()}` : ""}${lieu === "aeroport" && $("vol").value.trim() ? `, vol ${$("vol").value.trim()}` : ""}`];
  if ($("horsville").checked) m.push("Je sors de Cotonou.");
  m.push(``, `Nom : ${$("prenom").value.trim()} ${$("nomf").value.trim()}`, `WhatsApp : ${$("tel").value.trim()}`);
  if (!avec) m.push(``, `J'envoie mon permis et ma pièce d'identité en photo juste après.`);
  m.push(``, `Merci de me confirmer le prix et la disponibilité.`);
  jouer("verrouillage"); setTimeout(() => jouer("portiere"), 650);
  $("fait").classList.add("vu");
  window.open(wa(m.join("\n")), "_blank", "noopener");
});

// la scène : la voiture choisie, seule sur sa plaque
const monde = creerMonde(document.getElementById("monde"));
const poses = new Map();
let actuelle = null;
async function scene(v) {
  if (actuelle && actuelle.v.slug === v.slug) return;
  if (actuelle) monde.opacite(actuelle, 0);
  if (!v.vues || !v.vues.length) { actuelle = null; return; }        // pas de photo : pas de voiture 3D inventée
  let o = poses.get(v.slug);
  if (!o) { o = await monde.poser(v, { vue: v.hero }); poses.set(v.slug, o); }
  monde.opacite(o, 1); actuelle = o; monde.tournante = o;
  cadrer();
}
// la caméra recule devant un grand véhicule (le bus), sinon il dépassait du cadre
function cadrer() {
  const k = actuelle ? actuelle.recul : 1;
  monde.pose({ pos: [mobile ? 0 : -3.2 * k, 2 * k, (mobile ? 11 : 10) * k], regard: [mobile ? 0 : -3.2 * k, (mobile ? 1 : 1.5) * k, 0] });
}
await scene(V());   // la plaque reste vide pour un véhicule sans photo
recap();
ch.progres(1);
cadrer();
monde.sauter(); monde.demarrer();
