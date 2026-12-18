// LA COMMANDE de MARYSE : plusieurs produits, les quantités, la fiche complète (prénom, téléphone, adresse, date,
// emballage cadeau et petit mot), puis UN seul message WhatsApp qui récapitule tout. Rien n'est payé sur la page.
// Les prix viennent du catalogue ; un prix absent s'écrit « prix à confirmer », jamais deviné.
// Le panier et la fiche restent dans le navigateur du visiteur (une commodité, jamais une vérité).
// LES VERRES (16/12) : une ligne = un produit ET son verre (`v`) ; Douce Vanille givrée et transparente font deux lignes,
// chacune à son prix. Un ancien panier sans verre prend celui des photos.

import { svgProduit } from "./dessins.js?v=20261218b";
import { courtDe, plusieursVerres, formatDe, prixDe } from "./catalogue.js?v=20261218b";

const fmt = (n) => n.toLocaleString("fr-FR").replace(/ | /g, " ");
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const CLE = "maryse:commande", CLE_FICHE = "maryse:fiche";

export function commande({ maison, produits, son = null, surChangement = () => {} }) {
  const racine = document.getElementById("panier");
  const liste = racine.querySelector(".panier-liste"), vide = racine.querySelector(".panier-vide"), total = racine.querySelector(".panier-total");
  const form = racine.querySelector(".panier-fiche"), erreur = racine.querySelector(".panier-erreur");
  const mot = form.querySelector(".mot");
  const parId = Object.fromEntries(produits.map((p) => [p.id, p]));
  let lignes = [];
  // le verre d'une ligne : celui demandé s'il existe, sinon celui des photos ; aucun pour un produit à un seul prix
  const verre = (p, v) => (plusieursVerres(p) ? (formatDe(p, v) ? v : p.verre) : null);
  const prixLigne = (l) => { const p = parId[l.id]; return p.prix == null ? null : prixDe(p, l.v); };
  try {
    lignes = JSON.parse(localStorage.getItem(CLE) || "[]").filter((l) => parId[l.id] && l.q > 0)
      .map((l) => ({ id: l.id, v: verre(parId[l.id], l.v), q: l.q }));
  } catch (e) { lignes = []; }
  try { const f = JSON.parse(localStorage.getItem(CLE_FICHE) || "{}"); ["prenom", "tel", "adresse"].forEach((n) => { if (f[n]) form.elements[n].value = f[n]; }); } catch (e) { /* rien */ }
  const dateMin = new Date(); form.elements.date.min = dateMin.toISOString().slice(0, 10);

  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(lignes)); } catch (e) { /* navigation privée */ } };
  const nombre = () => lignes.reduce((a, l) => a + l.q, 0);

  function peindre() {
    liste.innerHTML = lignes.map((l, i) => {
      const p = parId[l.id], px = prixLigne(l);
      return `<li data-i="${i}"><span class="vignette" style="--c:${p.teinte}">${svgProduit(p)}</span>
        <div><b>${esc(p.nom)}</b><small>${esc(courtDe(p, l.v))} · ${px == null ? "prix sur demande" : fmt(px * l.q) + " F"}</small></div>
        <div class="qte" role="group" aria-label="Quantité de ${esc(p.nom)}${l.v ? `, ${esc(formatDe(p, l.v).court)}` : ""}"><button type="button" data-moins aria-label="Moins">−</button><output>${l.q}</output><button type="button" data-plus aria-label="Plus">+</button></div></li>`;
    }).join("");
    vide.hidden = lignes.length > 0;
    const connus = lignes.filter((l) => prixLigne(l) != null);
    const somme = connus.reduce((a, l) => a + prixLigne(l) * l.q, 0);
    total.hidden = !lignes.length;
    total.textContent = !lignes.length ? "" : connus.length === lignes.length ? `Total : ${fmt(somme)} F`
      : connus.length ? `Sous-total connu : ${fmt(somme)} F · le reste sur demande` : "Prix confirmés par Maryse sur WhatsApp";
    surChangement(nombre());
  }

  liste.addEventListener("click", (e) => {
    const li = e.target.closest("li"); if (!li) return;
    const l = lignes[+li.dataset.i]; if (!l) return;
    if (e.target.closest("[data-plus]")) l.q = Math.min(99, l.q + 1);
    else if (e.target.closest("[data-moins]")) l.q -= 1;
    else return;
    lignes = lignes.filter((x) => x.q > 0); garder(); peindre();
  });

  function message(f) {
    const L = ["Bonjour Maryse 🌸", "", "Je souhaite commander :"];
    let somme = 0, tousConnus = true;
    lignes.forEach((l) => {
      const p = parId[l.id], px = prixLigne(l);
      if (px == null) { tousConnus = false; L.push(`• ${l.q} × ${p.nom} (${courtDe(p, l.v)}) : prix à confirmer`); }
      else { somme += px * l.q; L.push(`• ${l.q} × ${p.nom} (${courtDe(p, l.v)}) : ${fmt(px * l.q)} F`); }
    });
    L.push(tousConnus ? `Total : ${fmt(somme)} F` : somme ? `Sous-total connu : ${fmt(somme)} F (le reste à confirmer)` : "Pouvez-vous me confirmer les prix ?");
    L.push("", `Prénom : ${f.prenom}`, `Téléphone : ${f.tel}`, `Livraison : ${f.adresse}`);
    if (f.date) {
      const d = new Date(f.date + "T12:00:00");
      L.push(`Date souhaitée : ${d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}`);
    }
    if (f.cadeau) L.push("Emballage cadeau : oui" + (f.mot ? ` · petit mot : « ${f.mot} »` : ""));
    L.push("", "Merci !");
    return L.join("\n");
  }

  function telValide(t) {   // les numéros béninois : 01 XX XX XX XX (10 chiffres), ou international
    const c = t.replace(/[^\d+]/g, "");
    return /^(\+?229)?01\d{8}$/.test(c) || /^\+?\d{8,15}$/.test(c);
  }

  form.elements.cadeau.addEventListener("change", () => { mot.hidden = !form.elements.cadeau.checked; });
  form.addEventListener("input", (e) => { if (e.target.getAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid"); erreur.textContent = ""; });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!lignes.length) { erreur.textContent = "Ajoutez au moins un produit à votre commande."; return; }
    const f = { prenom: form.elements.prenom.value.trim(), tel: form.elements.tel.value.trim(), adresse: form.elements.adresse.value.trim(),
      date: form.elements.date.value, cadeau: form.elements.cadeau.checked, mot: form.elements.mot.value.trim() };
    const manque = [];
    if (!f.prenom) manque.push(["prenom", "votre prénom"]);
    if (!telValide(f.tel)) manque.push(["tel", "un numéro de téléphone valide"]);
    if (!f.adresse) manque.push(["adresse", "l'adresse de livraison"]);
    form.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
    if (manque.length) {
      manque.forEach(([n]) => form.elements[n].setAttribute("aria-invalid", "true"));
      erreur.textContent = "Il manque " + manque.map((m) => m[1]).join(", ") + ".";
      form.elements[manque[0][0]].focus(); return;
    }
    try { localStorage.setItem(CLE_FICHE, JSON.stringify({ prenom: f.prenom, tel: f.tel, adresse: f.adresse })); } catch (er) { /* rien */ }
    son?.jouer("cristal");
    window.open("https://wa.me/" + maison.whatsapp + "?text=" + encodeURIComponent(message(f)), "_blank", "noopener");
    dispatchEvent(new Event("maryse:commande"));   // 18/12 : la conseillère cesse de proposer d'envoyer ce qui est parti
  });

  let dernierFocus = null;
  function ouvrir() {
    dernierFocus = document.activeElement;
    racine.hidden = false; requestAnimationFrame(() => racine.classList.add("ouvert"));
    document.documentElement.style.overflow = "hidden";
    setTimeout(() => racine.querySelector(".det-fermer").focus(), 60);
  }
  function fermer() {
    racine.classList.remove("ouvert"); document.documentElement.style.overflow = "";
    setTimeout(() => { racine.hidden = true; dernierFocus?.focus?.(); }, 420);
  }
  racine.addEventListener("click", (e) => { if (e.target.closest("[data-fermer]")) fermer(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !racine.hidden) fermer(); });

  function ajouter(id, q = 1, v = null) {
    const p = parId[id]; if (!p) return;
    v = verre(p, v);
    const l = lignes.find((x) => x.id === id && x.v === v);
    if (l) l.q = Math.min(99, l.q + q); else lignes.push({ id, v, q });
    garder(); peindre();
  }

  peindre();
  return { ajouter, ouvrir, fermer, nombre, message: (f) => message(f), lignes: () => lignes.map((l) => ({ ...l })) };
}
