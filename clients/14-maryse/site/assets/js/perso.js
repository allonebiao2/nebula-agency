// LA BOUGIE PERSONNALISÉE de MARYSE. Son vocal du 12/12/2026 : « certaines demandent que ce soit personnalisé, pour un
// événement… pour une soutenance, pour un mariage… ça dépend de la quantité ». Le visiteur choisit l'occasion et écrit
// son texte : l'étiquette s'écrit en même temps sur l'aperçu et sur la bougie 3D de la vitrine. Puis UN message
// WhatsApp à Maryse, avec tout. Le PRIX dépend de la quantité : c'est elle qui le donne, jamais la page.
// ⛔ Aucun prix, aucun minimum, aucun délai inventés (⏳ ses réponses, à lui demander).
// L'étiquette a la taille de la bande déroulée du pot (cire.webp) : le devant au milieu, le film imprimé sur ±54°.

export const OCCASIONS = ["Mariage", "Soutenance", "Anniversaire", "Baptême", "Entreprise", "Autre"];
export const PARFUMS = ["Vanille", "Fruits de passion", "Lavande"];
// l'exemple montré tant que le visiteur n'a rien écrit (et dans la section « Sur mesure »)
export const EXEMPLE = { occasion: "Mariage", texte: "Awa & Koffi", date: "2027-02-14", mot: "Merci d'être à nos côtés", parfum: "Vanille" };
const W = 1536, H = 384, CX = W / 2;
const BRUN = "#86662a", ENCRE = "#5a4728";

const charger = (url) => { const im = new Image(); im.decoding = "async"; im.src = url; return im; };
const pret = (im) => im && im.complete && im.naturalWidth > 0;
const dateCourte = (iso) => { if (!iso) return ""; const [a, m, j] = iso.split("-"); return `${j} · ${m} · ${a}`; };

// des lettres espacées (le letterSpacing du canvas n'existe pas partout)
function espace(g, texte, y, ecart) {
  const ls = [...texte], larg = ls.reduce((a, c) => a + g.measureText(c).width, 0) + ecart * (ls.length - 1);
  let x = CX - larg / 2; g.textAlign = "left";
  for (const c of ls) { g.fillText(c, x, y); x += g.measureText(c).width + ecart; }
  g.textAlign = "center";
}
function deuxLignes(g, texte, max) {
  const out = [""];
  for (const m of texte.split(/\s+/).filter(Boolean)) {
    const t = out[out.length - 1] ? `${out[out.length - 1]} ${m}` : m;
    if (g.measureText(t).width <= max || !out[out.length - 1]) out[out.length - 1] = t; else out.push(m);
  }
  return out.slice(0, 2);
}
function or(g, y0, y1) {   // l'or de ses étiquettes : plus clair en haut de la lettre
  const d = g.createLinearGradient(0, y0, 0, y1);
  d.addColorStop(0, "#d6ae55"); d.addColorStop(0.55, "#b48b34"); d.addColorStop(1, "#8d6a22");
  return d;
}
function coeur(g, x, y, s, couleur) {
  g.save(); g.strokeStyle = couleur; g.lineWidth = 1.6; g.beginPath();
  g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.3, y, x - s * 0.7, y - s * 0.9, x, y - s * 0.2);
  g.bezierCurveTo(x + s * 0.7, y - s * 0.9, x + s * 1.3, y, x, y + s * 0.9); g.stroke(); g.restore();
}

// L'ÉTIQUETTE, à plat. `prog` (0 → 1) : l'écriture qui avance, ligne après ligne, de gauche à droite.
export function dessinerEtiquette(g, fond, d, prog = 1) {
  g.save();
  if (pret(fond)) g.drawImage(fond, 0, 0, W, H); else { g.fillStyle = "#ece8df"; g.fillRect(0, 0, W, H); }
  g.textAlign = "center"; g.textBaseline = "alphabetic";
  const lignes = [];
  lignes.push(() => { coeur(g, CX, 14, 6, BRUN); g.fillStyle = BRUN; g.font = "600 15px 'Albert Sans'"; espace(g, (d.occasion || "").toUpperCase(), 44, 4.5); });
  const texte = (d.texte || "").trim();
  if (texte) lignes.push(() => {
    let t = 60; g.font = `${t}px Gloock`;
    while (g.measureText(texte).width > 400 && t > 24) { t -= 2; g.font = `${t}px Gloock`; }
    g.fillStyle = or(g, 106 - t * 0.75, 108); g.fillText(texte, CX, 106);
  });
  if (d.date) lignes.push(() => { g.fillStyle = BRUN; g.font = "500 19px 'Albert Sans'"; espace(g, dateCourte(d.date), 146, 5); });
  lignes.push(() => {
    g.strokeStyle = or(g, 162, 176); g.fillStyle = or(g, 162, 176); g.lineWidth = 1.6; g.beginPath();
    g.moveTo(CX - 78, 170); g.lineTo(CX - 12, 170); g.moveTo(CX + 12, 170); g.lineTo(CX + 78, 170); g.stroke();
    g.beginPath(); g.moveTo(CX, 163); g.lineTo(CX + 6, 170); g.lineTo(CX, 177); g.lineTo(CX - 6, 170); g.closePath(); g.fill();
  });
  const mot = (d.mot || "").trim();
  if (mot) lignes.push(() => {
    g.fillStyle = ENCRE; g.font = "italic 25px Gloock";
    deuxLignes(g, mot, 390).forEach((l, i) => g.fillText(l, CX, 218 + i * 32));
  });
  if (d.parfum) lignes.push(() => { g.fillStyle = BRUN; g.font = "600 14px 'Albert Sans'"; espace(g, `PARFUM : ${d.parfum.toUpperCase()}`, 306, 3); });
  lignes.push(() => { g.fillStyle = "#7d6b4d"; g.font = "500 12px 'Albert Sans'"; g.fillText("Made in Bénin", CX - 6, 350); coeur(g, CX + 44, 345, 3.5, "#b0412f"); });
  const n = lignes.length;
  lignes.forEach((f, i) => {
    const local = Math.min(1, Math.max(0, prog * n - i));
    if (local <= 0) return;
    g.save(); g.beginPath(); g.rect(CX - 215, 0, 430 * local, H); g.clip(); f(); g.restore();
  });
  g.restore();
}

// LE POT, en aperçu 2D : la bande d'étiquette enroulée (chaque colonne de l'écran va chercher sa colonne d'étiquette,
// θ = asin(x / r)), son logo au-dessus, le verre givré, le couvercle de bambou, le modelé du cylindre.
// Les proportions sont celles de la 3D (FORMES.givre, la bande de 0,049 à 0,625, le logo de 0,48 × 0,244).
export function dessinerPot(c, etiq, im, corps = {}) {
  const g = c.getContext("2d"), w = c.width, h = c.height;
  const basBande = corps.bas ?? 0.049, hautBande = corps.haut ?? 0.625, niveau = corps.niveau ?? 0.655;
  const logoL = corps.logoL ?? 0.48, logoH = corps.logoH ?? 0.2444;
  g.clearRect(0, 0, w, h);
  const u = h * 0.72, cx = w / 2, pied = h * 0.93;
  const Y = (k) => pied - k * u, R = (k) => (0.374 + 0.021 * k) * u, ar = 0.035 * u;
  // l'ombre posée
  const om = g.createRadialGradient(cx, pied, 0, cx, pied, R(0) * 1.25);
  om.addColorStop(0, "rgba(70,50,30,.32)"); om.addColorStop(1, "rgba(70,50,30,0)");
  g.save(); g.translate(cx, pied); g.scale(1, 0.16); g.translate(-cx, -pied); g.fillStyle = om;
  g.beginPath(); g.arc(cx, pied, R(0) * 1.25, 0, Math.PI * 2); g.fill(); g.restore();
  // le corps du pot (coins du bas arrondis)
  const corpsPot = new Path2D();
  corpsPot.moveTo(cx - R(1), Y(1)); corpsPot.lineTo(cx - R(0) , Y(0) - ar); corpsPot.quadraticCurveTo(cx - R(0), Y(0), cx - R(0) + ar, Y(0));
  corpsPot.lineTo(cx + R(0) - ar, Y(0)); corpsPot.quadraticCurveTo(cx + R(0), Y(0), cx + R(0), Y(0) - ar); corpsPot.lineTo(cx + R(1), Y(1)); corpsPot.closePath();
  g.save(); g.clip(corpsPot);
  const givre = g.createLinearGradient(cx - R(1), 0, cx + R(1), 0);
  givre.addColorStop(0, "#dedad2"); givre.addColorStop(0.3, "#f6f4f0"); givre.addColorStop(0.7, "#f1eee8"); givre.addColorStop(1, "#d8d3ca");
  g.fillStyle = givre; g.fillRect(0, 0, w, h);
  // la cire au-dessus de la bande, puis le verre vide jusqu'au bord (plus clair)
  g.fillStyle = "rgba(240,234,222,.9)"; g.fillRect(0, Y(niveau), w, Y(hautBande) - Y(niveau) + 1);
  g.fillStyle = "rgba(255,255,255,.35)"; g.fillRect(0, Y(1), w, Y(niveau) - Y(1));
  // la bande, enroulée
  if (etiq) {
    const r = (R(basBande) + R(hautBande)) / 2, y0 = Y(hautBande), y1 = Y(basBande);
    for (let x = -Math.floor(r) + 1; x < r; x++) {
      const th = Math.asin(Math.max(-0.999, Math.min(0.999, x / r)));
      const larg = Math.max(1, W / (2 * Math.PI) / (r * Math.cos(th)));
      g.drawImage(etiq, CX + (th / (2 * Math.PI)) * W - larg / 2, 0, larg, H, cx + x, y0, 1.6, y1 - y0);
    }
  }
  // son logo au-dessus de la bande
  if (pret(im.entete)) { const lw = logoL * u * 0.985, lh = logoH * u; g.drawImage(im.entete, cx - lw / 2, Y(hautBande + logoH), lw, lh); }
  // le modelé du cylindre : les bords plus sombres, un reflet vertical de la fenêtre
  const mod = g.createLinearGradient(cx - R(1), 0, cx + R(1), 0);
  mod.addColorStop(0, "rgba(80,62,40,.30)"); mod.addColorStop(0.16, "rgba(80,62,40,.06)"); mod.addColorStop(0.5, "rgba(80,62,40,0)");
  mod.addColorStop(0.84, "rgba(80,62,40,.07)"); mod.addColorStop(1, "rgba(80,62,40,.34)");
  g.fillStyle = mod; g.fillRect(0, 0, w, h);
  const ref = g.createLinearGradient(cx - R(1) * 0.78, 0, cx - R(1) * 0.58, 0);
  ref.addColorStop(0, "rgba(255,255,255,0)"); ref.addColorStop(0.5, "rgba(255,255,255,.42)"); ref.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = ref; g.fillRect(0, Y(1), w, Y(0) - Y(1));
  g.restore();
  g.strokeStyle = "rgba(90,70,45,.18)"; g.lineWidth = 1; g.stroke(corpsPot);
  // le couvercle de bambou : le chant, puis le dessus vu d'un peu haut
  const rc = R(1) + 0.006 * u, ep = 0.082 * u, yc = Y(1);
  const bois = pret(im.bambou) ? g.createPattern(im.bambou, "repeat") : "#cdb184";
  g.save(); g.fillStyle = bois; g.beginPath(); g.roundRect(cx - rc, yc - ep, rc * 2, ep, 0.012 * u); g.fill();
  const chant = g.createLinearGradient(cx - rc, 0, cx + rc, 0);
  chant.addColorStop(0, "rgba(70,45,20,.35)"); chant.addColorStop(0.3, "rgba(255,240,210,.12)"); chant.addColorStop(1, "rgba(70,45,20,.4)");
  g.fillStyle = chant; g.fill();
  g.beginPath(); g.ellipse(cx, yc - ep, rc, 0.03 * u, 0, 0, Math.PI * 2);
  g.fillStyle = pret(im.bambouDessus) ? g.createPattern(im.bambouDessus, "repeat") : "#dcc395"; g.fill();
  g.fillStyle = "rgba(255,248,230,.18)"; g.fill();
  g.restore();
}

// LA FENÊTRE « Bougie personnalisée » : le formulaire, l'aperçu qui s'écrit, le message WhatsApp
export function perso({ maison, produit, son = null, surEtiquette = () => {} }) {
  const dlg = document.getElementById("perso"), form = dlg.querySelector(".perso-fiche"), erreur = dlg.querySelector(".perso-erreur");
  const corps = produit.corps || {};
  const im = { fond: charger(corps.vierge), entete: charger(corps.logo || "assets/images/entete-etiquette.webp"),
    bambou: charger("assets/images/bambou-cote.webp"), bambouDessus: charger("assets/images/bambou-dessus.webp") };
  const toile = document.createElement("canvas"); toile.width = W; toile.height = H;
  const g = toile.getContext("2d");
  const potDlg = dlg.querySelector(".perso-pot");
  let d = { ...EXEMPLE };
  form.elements.date.min = new Date().toISOString().slice(0, 10);
  try { const f = JSON.parse(localStorage.getItem("maryse:fiche") || "{}"); ["prenom", "tel"].forEach((k) => { if (f[k]) form.elements[k].value = f[k]; }); } catch (e) { /* rien */ }

  function lire() {
    const e = form.elements;
    return { occasion: e.occasion.value, texte: e.texte.value.trim(), date: e.date.value, mot: e.mot.value.trim(), parfum: e.parfum.value,
      quantite: e.quantite.value.trim(), prenom: e.prenom.value.trim(), tel: e.tel.value.trim(), precisions: e.precisions.value.trim() };
  }
  // tant que rien n'est écrit, l'exemple ; dès la première lettre, son texte à lui
  function peindre() {
    const f = lire(), ecrit = f.texte || f.mot;
    d = ecrit ? { occasion: f.occasion, texte: f.texte, date: f.date, mot: f.mot, parfum: f.parfum } : { ...EXEMPLE, occasion: f.occasion, parfum: f.parfum || EXEMPLE.parfum };
    dessinerEtiquette(g, im.fond, d);
    if (potDlg) dessinerPot(potDlg, toile, im, corps);
    surEtiquette();
  }
  Object.values(im).forEach((x) => x.addEventListener("load", peindre));
  document.fonts?.ready.then(peindre);
  ["60px Gloock", "italic 25px Gloock", "600 15px 'Albert Sans'"].forEach((f) => document.fonts?.load(f).then(peindre).catch(() => {}));

  function telValide(t) {   // les numéros béninois : 01 XX XX XX XX (10 chiffres), ou international
    const c = t.replace(/[^\d+]/g, "");
    return /^(\+?229)?01\d{8}$/.test(c) || /^\+?\d{8,15}$/.test(c);
  }
  function message(f) {
    const L = ["Bonjour Maryse 🌸", "", "Je voudrais des bougies personnalisées :", `• Occasion : ${f.occasion}`, `• Texte sur l'étiquette : ${f.texte}`];
    if (f.mot) L.push(`• Petit mot : « ${f.mot} »`);
    if (f.date) L.push(`• Date de l'événement : ${new Date(f.date + "T12:00:00").toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}`);
    L.push(`• Nombre de bougies : ${f.quantite}`, `• Parfum : ${f.parfum || "à voir avec vous"}`);
    if (f.precisions) L.push("", `Précisions : ${f.precisions}`);
    L.push("", `Prénom : ${f.prenom}`, `Téléphone : ${f.tel}`, "", "Pouvez-vous me faire un devis ? Merci !");
    return L.join("\n");
  }
  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid")) e.target.removeAttribute("aria-invalid");
    erreur.textContent = "";
    if (["texte", "mot", "date", "parfum", "occasion"].includes(e.target.name)) peindre();
  });
  form.addEventListener("change", (e) => { if (e.target.name === "occasion" || e.target.name === "parfum") { son?.jouer("page"); peindre(); } });
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const f = lire(), manque = [];
    const q = Number(f.quantite);
    if (!f.texte) manque.push(["texte", "le texte de l'étiquette"]);
    if (!Number.isInteger(q) || q < 1) manque.push(["quantite", "le nombre de bougies"]);
    if (!f.prenom) manque.push(["prenom", "votre prénom"]);
    if (!telValide(f.tel)) manque.push(["tel", "un numéro de téléphone valide"]);
    form.querySelectorAll("[aria-invalid]").forEach((x) => x.removeAttribute("aria-invalid"));
    if (manque.length) {
      manque.forEach(([n]) => form.elements[n].setAttribute("aria-invalid", "true"));
      erreur.textContent = "Il manque " + manque.map((m) => m[1]).join(", ") + ".";
      form.elements[manque[0][0]].focus(); return;
    }
    try {
      const prev = JSON.parse(localStorage.getItem("maryse:fiche") || "{}");
      localStorage.setItem("maryse:fiche", JSON.stringify({ ...prev, prenom: f.prenom, tel: f.tel }));
    } catch (er) { /* rien */ }
    son?.jouer("cristal");
    window.open("https://wa.me/" + maison.whatsapp + "?text=" + encodeURIComponent(message({ ...f, quantite: String(q) })), "_blank", "noopener");
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("[data-fermer]")) dlg.close(); });
  function ouvrir() { peindre(); if (!dlg.open) dlg.showModal(); setTimeout(() => form.elements.texte.focus({ preventScroll: true }), 80); }

  // la section « Sur mesure » : le même pot, son étiquette d'exemple s'écrit à l'or quand on arrive dessus
  const potSection = document.querySelector(".evenements-pot");
  if (potSection) {
    const t2 = document.createElement("canvas"); t2.width = W; t2.height = H;
    const g2 = t2.getContext("2d");
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let prog = calme ? 1 : 0, parti = false;
    const dessine = () => { dessinerEtiquette(g2, im.fond, EXEMPLE, prog); dessinerPot(potSection, t2, im, corps); };
    Object.values(im).forEach((x) => x.addEventListener("load", dessine));
    document.fonts?.ready.then(dessine);
    dessine();
    new IntersectionObserver((es, ob) => es.forEach((e) => {
      if (!e.isIntersecting || parti) return;
      parti = true; ob.disconnect();
      if (calme) return;
      const t0 = performance.now();
      const pas = (t) => { prog = Math.min(1, (t - t0) / 3200); dessine(); if (prog < 1) requestAnimationFrame(pas); };
      requestAnimationFrame(pas);
    }), { threshold: 0.45 }).observe(potSection);
  }
  peindre();
  return { toile, ouvrir, peindre };
}
