// LA FICHE D'UNE VOITURE : elle est seule sur sa plaque, au centre de la salle. On la fait tourner au doigt ou en
// défilant (ses vraies vues, l'une après l'autre), puis ses photos, ce qu'il y a à bord, et le devis.
import { creerMonde } from "./monde.js?v=20261202a";
import { contact } from "./contact.js?v=20261202a";
import { ecouterPremierGeste } from "./son.js?v=20261202a";
import { donnees, cadre, pied, indice, compris, cacher, modeEmploi, wa, esc, prix, tarif, chauffeurSeul, pucePrix } from "./commun.js?v=20261202a";

const mobile = matchMedia("(max-width: 760px)").matches;
const ch = contact({ court: true });
ecouterPremierGeste();
const D = await donnees();
const slug = new URLSearchParams(location.search).get("v");
const v = D.vehicules.find((x) => x.slug === slug) || D.vehicules[0];
const cat = D.categories.find((c) => c.id === v.cat);
document.title = `${v.nom} · location ${v.boite ? `boîte ${v.boite}` : ""} · CarEasy 229`;
document.querySelector('meta[name="description"]').content = `${v.nom} à louer avec ou sans chauffeur à Cotonou et Abomey-Calavi. ${v.description}`;
cadre({ page: "flotte.html", message: `Bonjour CarEasy 229, je suis intéressé par la ${v.nom}.` });
pied();
ch.progres(.3);

document.getElementById("cat").textContent = cat ? cat.nom : "";
document.getElementById("nom").textContent = v.nom;
document.getElementById("lien-reserver").href = `reserver.html?v=${v.slug}`;
const l = [];
if (v.places) l.push(`<li><b>${v.places}</b> places</li>`);
if (v.boite) l.push(`<li>Boîte ${esc(v.boite)}</li>`);
if (v.couleur) l.push(`<li>${esc(v.couleur)}</li>`);
l.push(pucePrix(v));
document.getElementById("resume").innerHTML = `${v.finition ? `<p style="margin:0;font-weight:700">${esc(v.finition)}</p>` : ""}<p style="margin:0;color:var(--acier)">${esc(v.description)}</p>
  <ul class="puces">${l.join("")}</ul><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-plein" href="reserver.html?v=${v.slug}">Réserver</a>
  <a class="btn btn-wa" href="${wa(`Bonjour CarEasy 229, je suis intéressé par la ${v.nom}. Est-elle disponible ?`)}" target="_blank" rel="noopener">Est-elle libre ?</a></div>`;

// les photos réelles, intérieur d'abord
const gal = document.getElementById("galerie");
gal.innerHTML = v.photos.map((p) => `<button type="button" data-src="assets/images/photos/${v.slug}/${p.nom}.webp" aria-label="Agrandir la photo">
  <img src="assets/images/photos/${v.slug}/${p.nom}-m.webp" alt="${esc(v.nom)}, ${p.interieur ? "intérieur" : "extérieur"}" loading="lazy" decoding="async" width="${p.w}" height="${p.h}"></button>`).join("");
const vis = document.getElementById("visionneuse");
gal.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  let img = vis.querySelector("img"); if (!img) { img = document.createElement("img"); vis.prepend(img); }
  img.src = b.dataset.src; img.alt = b.querySelector("img").alt; vis.showModal();
});
vis.querySelector("button").onclick = () => vis.close();
vis.addEventListener("click", (e) => { if (e.target === vis) vis.close(); });
document.getElementById("desc").textContent = v.description;
document.getElementById("equip").innerHTML = (v.equipements || []).map((x) => `<li>${esc(x)}</li>`).join("");

// le devis
let chauffeur = false;
function devis() {
  const j = Math.max(1, Math.min(90, +document.getElementById("jours").value || 1));
  const pj = chauffeur ? v.prix_jour_chauffeur : v.prix_jour;
  document.getElementById("calcul").innerHTML = pj ? `<p class="total">${prix(pj * j)}</p><p style="margin:0;color:var(--acier)">${j} jour${j > 1 ? "s" : ""} × ${prix(pj)}${chauffeur ? ", chauffeur compris" : ""}</p>`
    : `<p style="margin:0;color:var(--acier)">Le prix exact vous est envoyé sur WhatsApp, avec le détail de chaque option.</p>`;
  document.getElementById("note-devis").textContent = chauffeur ? "Prix pour Cotonou et Abomey-Calavi. Avec chauffeur, pas de caution." : "Prix pour Cotonou et Abomey-Calavi. Sans chauffeur, une caution est demandée au départ.";
  document.getElementById("envoyer-devis").href = wa(`Bonjour CarEasy 229, je voudrais un devis pour la ${v.nom} : ${j} jour${j > 1 ? "s" : ""}, ${chauffeur ? "avec" : "sans"} chauffeur.${pj ? ` Total affiché sur le site : ${prix(pj * j)}.` : ""}`);
}
document.getElementById("jours").addEventListener("input", devis);
document.querySelector(".bascule").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; chauffeur = b.dataset.ch === "oui";
  document.querySelectorAll(".bascule button").forEach((x) => x.setAttribute("aria-pressed", String(x === b))); devis(); });
if (chauffeurSeul(v)) {   // ce véhicule ne se loue qu'avec chauffeur (Kanel, 29/11)
  chauffeur = true;
  const [non, oui] = document.querySelectorAll(".bascule button");
  non.disabled = true; non.textContent = "Sans chauffeur : non"; non.setAttribute("aria-pressed", "false"); oui.setAttribute("aria-pressed", "true");
}
devis();
document.getElementById("autres-grille").innerHTML = D.vehicules.filter((x) => x.slug !== v.slug).slice(0, 8).map((x) => `<a class="carte" href="vehicule.html?v=${x.slug}" style="background:#fff;border:1px solid var(--ligne);border-radius:18px;padding:12px;text-decoration:none;display:grid;gap:8px">
  <img src="assets/images/flotte/${x.slug}/${x.hero}-m.webp" srcset="assets/images/flotte/${x.slug}/${x.hero}-m.webp 720w, assets/images/flotte/${x.slug}/${x.hero}-t.webp 1200w" sizes="(max-width: 760px) 45vw, 300px" alt="${esc(x.nom)}" loading="lazy" style="aspect-ratio:16/9;object-fit:contain"><b>${esc(x.nom)}</b></a>`).join("");

// le balisage pour Google et les assistants : la voiture, et son prix s'il est connu
const ld = { "@context": "https://schema.org", "@type": "Car", name: v.nom, brand: v.nom.split(" ")[0], color: v.couleur || undefined,
  vehicleSeatingCapacity: v.places || undefined, vehicleTransmission: v.boite || undefined, description: v.description,
  image: `assets/images/flotte/${v.slug}/${v.hero}.webp`,
  offers: tarif(v) ? { "@type": "Offer", priceCurrency: "XOF", price: tarif(v), unitText: "jour", seller: { "@type": "AutoRental", name: "CarEasy 229" } } : undefined };
const s = document.createElement("script"); s.type = "application/ld+json"; s.textContent = JSON.stringify(ld); document.head.append(s);

// la scène : la voiture seule, sur sa plaque
const monde = creerMonde(document.getElementById("monde"));
const o = await monde.poser(v, { vue: v.vues[0].nom });
monde.tournante = o;
monde.surTour = () => compris("tourner-fiche");
ch.progres(1);
const k = o.recul;                                                   // le bus : la caméra recule pour le voir en entier
monde.pose({ pos: [0, 2.2 * k, (mobile ? 14 : 9.5) * k], regard: [0, (mobile ? 1.1 : 1.3) * k, 0] });
monde.sauter(); monde.demarrer();
const scene = document.querySelector(".scene-fiche");
function defile() {
  const r = { top: geoScene.haut - yCache, height: geoScene.h, bottom: geoScene.haut - yCache + geoScene.h };
  const innerHeight = hCache, p = Math.max(0, Math.min(1, -r.top / Math.max(1, r.height - innerHeight)));
  if (!monde.tournante || !o.glisse) monde.tourner(o, p * (o.vues.length - 1));
  monde.pose({ pos: [Math.sin(p * Math.PI) * 1.6 * k, (2.1 - p * .4) * k, ((mobile ? 14 : 9.5) - p * 1.5) * k], regard: [0, (mobile ? 1.1 : 1.2) * k, 0] });
  if (r.bottom < innerHeight * .6) cacher("tourner-fiche");
}
// la géométrie lue une fois, puis tenue à jour : la relire à chaque cran forçait une mise en page (même règle que l'accueil)
let geoScene = { haut: 0, h: 1 }, yCache = scrollY, hCache = innerHeight, demande = false;
const mesurerScene = () => { const r = scene.getBoundingClientRect(); geoScene = { haut: r.top + scrollY, h: r.height }; yCache = scrollY; hCache = innerHeight; };
mesurerScene();
new ResizeObserver(() => { mesurerScene(); defile(); }).observe(document.body);
addEventListener("scroll", () => { yCache = scrollY; if (!demande) { demande = true; requestAnimationFrame(() => { demande = false; defile(); }); } }, { passive: true });
await ch.termine;
if (o.vues.length > 1) indice("tourner-fiche", { titre: "Faites-la tourner", detail: mobile ? "Glissez sur elle, ou descendez" : "Glissez sur elle, ou faites défiler", geste: "cote", y: "max(36svh, 254px)" });  // sous le nom, mesuré en 375×667
modeEmploi([["cote", "Faire tourner la voiture", "Glissez sur elle de gauche à droite."], ["haut", "Voir ses photos et son prix", "Descendez : photos, équipements, devis."], ["toucher", "Réserver", "Le bouton bleu, toujours en bas."]]);
