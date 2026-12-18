// LA CONSEILLÈRE DE MARYSE · la fenêtre de conversation (14/12/2026). Chargée à la demande : rien au démarrage.
//
// Les boutons de réponse rapide (les chemins de vente) répondent TOUT DE SUITE, écrits d'avance depuis le catalogue.
// Une question libre part à la fonction serveur (/api/conseillere), qui répond avec le seul savoir de la maison et dont
// chaque réponse est relue par le garde-fou. Sans réseau ou sans réponse : les réponses écrites d'avance, sinon la main
// passe à Maryse sur WhatsApp, la question déjà écrite.
// ⛔ Elle se présente comme une assistante virtuelle et ne prend jamais la commande : c'est Maryse qui la confirme.
// ⛔ Aucun élément `position: fixed` à l'intérieur de la feuille (elle bouge par `transform`).
// LES VERRES (16/12, Maryse) : la fiche d'un parfum montre TOUJOURS ses verres, chacun avec son prix et son « Ajouter »
// (« douce-vanille@clair » met le verre transparent en avant) ; un total sans verre choisi a un bouton par verre.
import { CHOIX, accueil, chemin, fiche, repondreLocal, passerLaMain, direct, plusieursVerres, enVerres, fmtPrix } from "./conseil.js?v=20261218b";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ICONE_ENVOI = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12h13M12.5 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICONE_WA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.7 8.7 0 0 0-7.5 13.1L3.4 20.6l4.4-1.1A8.7 8.7 0 1 0 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.2 8.3c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.7 1.7c.1.2 0 .5-.1.7l-.5.6c-.1.2-.2.3 0 .6.4.7 1 1.4 1.7 1.9.7.5 1 .5 1.2.3l.6-.7c.2-.3.4-.2.7-.1l1.6.8c.3.1.4.2.4.4 0 .5-.2 1.2-.8 1.5-.6.4-1.5.6-2.9 0a9.6 9.6 0 0 1-4.1-3.6c-.6-.9-.9-1.8-.9-2.6 0-.7.2-1.1.3-1.4Z" fill="currentColor"/></svg>`;

export function conseillere({ maison, produits, prix, photo, voir, ajouter, personnaliser, ouvrirCommande, nombre, regarde, son }) {
  const P = Object.fromEntries(produits.map((p) => [p.id, p]));
  const racine = document.createElement("div");
  racine.id = "conseil"; racine.className = "conseil"; racine.hidden = true;
  racine.innerHTML = `
    <div class="cs-voile" data-fermer></div>
    <aside class="cs-feuille" role="dialog" aria-modal="false" aria-labelledby="cs-titre">
      <header class="cs-tete">
        <img class="cs-embleme" src="assets/images/embleme.webp" alt="" width="117" height="172">
        <div class="cs-titres"><h2 id="cs-titre">La conseillère MARYSE</h2><p>Assistante virtuelle · elle vous répond tout de suite</p></div>
        <button type="button" class="cs-fermer" data-fermer aria-label="Fermer la conseillère"></button>
      </header>
      <div class="cs-fil" role="log" aria-live="polite" aria-relevant="additions" tabindex="-1"></div>
      <form class="cs-saisie" novalidate>
        <label class="cs-cache" for="cs-champ">Votre question</label>
        <textarea id="cs-champ" rows="1" maxlength="500" enterkeyhint="send" autocomplete="off" placeholder="Posez votre question…"></textarea>
        <button type="submit" class="cs-envoyer" aria-label="Envoyer la question" disabled>${ICONE_ENVOI}</button>
      </form>
      <p class="cs-note">Ses réponses viennent du catalogue de Maryse. C'est Maryse qui confirme chaque commande.</p>
    </aside>`;
  document.body.appendChild(racine);
  const fil = racine.querySelector(".cs-fil"), form = racine.querySelector(".cs-saisie");
  const champ = racine.querySelector("textarea"), envoyer = racine.querySelector(".cs-envoyer");
  const boutons = [...document.querySelectorAll(".btn-conseil")];
  const tactile = matchMedia("(hover: none)").matches;
  const moins = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const histo = [];
  let ouverte = false, attente = false, derniere = "", rappel = null, minuterieFermeture = 0;
  let sujet = null;      // le parfum dont on parle (le dernier montré seul) : « trop cher », « d'autres parfums » partent de lui
  const contexte = () => ({ produit: sujet || regarde() });
  const bas = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  // « douce-vanille » ou « douce-vanille@clair » (le verre à mettre en avant)
  const lire = (x) => { const [id, v] = String(x).split("@"); return P[id] && !P[id].exemple ? { p: P[id], v: v || null } : null; };

  // ── le clavier du téléphone : la feuille remonte au-dessus de lui ────────────────────────────────────────────
  const vv = window.visualViewport;
  const clavier = () => { if (vv) racine.style.setProperty("--cs-clavier", Math.max(0, Math.round(innerHeight - vv.height - vv.offsetTop)) + "px"); };
  vv?.addEventListener("resize", clavier); vv?.addEventListener("scroll", clavier);

  // ── écrire dans le fil ──────────────────────────────────────────────────────────────────────────────────────
  // UN défilement par image, une fois tout posé : plusieurs défilements doux lancés d'un coup (question, trois points,
  // réponse, choix) se gênaient sous WebKit, et le fil restait sur la question (Safari, 14/12)
  let imageBas = 0;
  const enBas = () => { cancelAnimationFrame(imageBas); imageBas = requestAnimationFrame(() => fil.scrollTo({ top: fil.scrollHeight, behavior: moins ? "auto" : "smooth" })); };
  function bulle(de, html) {
    fil.querySelectorAll(".cs-choix").forEach((c) => c.remove());     // seuls les derniers boutons restent
    const b = document.createElement("div");
    b.className = `cs-msg cs-${de}`; b.innerHTML = html;
    fil.appendChild(b); enBas(); return b;
  }
  // « 36 000 F » ne se coupe jamais en fin de ligne (16/12 : « 36 / 000 F » au téléphone) : espaces insécables à l'affichage
  const texteHtml = (t) => esc(t).replace(/(\d) (?=\d{3}(?!\d))/g, "$1\u00a0").replace(/(\d) F\b/g, "$1\u00a0F").replace(/\n+/g, "<br>");
  function carte(p, choisi = null) {
    const ph = photo(p);
    if (plusieursVerres(p)) {
      // ses verres, l'un sous l'autre : le nom du verre, son prix, son « Ajouter » (Maryse : la cliente choisit selon son budget)
      const n = p.formats.length;
      return `<div class="cs-carte cs-carte-verres">
      ${ph ? `<img${p.detourees ? "" : ' class="entiere"'} src="${esc(ph)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : `<span class="cs-sans-photo" aria-hidden="true"></span>`}
      <div class="cs-carte-texte"><b>${esc(p.nom)}</b><span>Même parfum, ${n === 2 ? "deux" : n} verres</span></div>
      <button type="button" class="cs-voir" data-voir="${esc(p.id)}">Voir</button>
      <div class="cs-verres">${p.formats.map((f) => `<div class="cs-verre${choisi === f.verre ? " choisi" : ""}">
        <span><small>${esc(f.bref)}</small><b>${esc(fmtPrix(f.prix))}</b></span>
        <button type="button" class="cs-mini${!choisi || choisi === f.verre ? " cs-or" : ""}" data-ajouter="${esc(p.id)}" data-verre="${esc(f.verre)}" aria-label="Ajouter ${esc(p.nom)}, ${esc(f.court)}">Ajouter</button></div>`).join("")}</div>
    </div>`;
    }
    const action = p.perso || p.surDevis
      ? `<button type="button" class="cs-mini cs-or" data-perso>Personnaliser</button>`
      : `<button type="button" class="cs-mini cs-or" data-ajouter="${esc(p.id)}">Ajouter</button>`;
    return `<div class="cs-carte">
      ${ph ? `<img${p.detourees ? "" : ' class="entiere"'} src="${esc(ph)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : `<span class="cs-sans-photo" aria-hidden="true"></span>`}
      <div class="cs-carte-texte"><b>${esc(p.nom)}</b><span>${esc(prix(p))}</span></div>
      <div class="cs-carte-actions"><button type="button" class="cs-mini" data-voir="${esc(p.id)}">Voir</button>${action}</div>
    </div>`;
  }
  function lienWhatsApp() {
    const t = `Bonjour Maryse, je viens de votre catalogue en ligne.${derniere ? ` Ma question : ${derniere}` : " J'ai une question."}`;
    return `https://wa.me/${maison.whatsapp}?text=${encodeURIComponent(t)}`;
  }
  function action(a) {
    if (a === "whatsapp") return `<a class="cs-action cs-action-or" href="${lienWhatsApp()}" target="_blank" rel="noopener" data-wa>${ICONE_WA}Écrire à Maryse</a>`;
    if (a === "perso") return `<button type="button" class="cs-action" data-perso>Personnaliser ma bougie</button>`;
    if (a === "commande" && nombre() > 0) return `<button type="button" class="cs-action" data-commande>Voir ma commande (${nombre()})</button>`;
    return "";
  }
  function repondre(r) {
    const cartes = (r.produits || []).map(lire).filter(Boolean);
    if (cartes.length === 1) sujet = cartes[0].p.id;
    const actions = [...new Set(r.actions || [])].map(action).filter(Boolean);
    const tout = (r.ajouts || []).filter((a) => P[a.id] && !P[a.id].exemple);   // un total calculé : tout d'un geste
    if (tout.length) actions.unshift(`<button type="button" class="cs-action cs-action-or" data-tout="${esc(JSON.stringify(tout))}">Tout mettre dans ma commande</button>`);
    // un total sans verre choisi : un bouton par verre, chacun avec son total (le parfum est le même)
    const options = (r.options || []).filter((o) => (o.ajouts || []).every((a) => P[a.id] && !P[a.id].exemple));
    if (options.length) actions.unshift(...options.map((o) => `<button type="button" class="cs-action cs-action-or" data-tout="${esc(JSON.stringify(o.ajouts))}">${esc(o.bref)} · ${esc(fmtPrix(o.total))}</button>`));
    bulle("conseil", `<p>${texteHtml(r.texte)}</p>`
      + (cartes.length ? `<div class="cs-cartes">${cartes.map((c) => carte(c.p, c.v)).join("")}</div>` : "")
      + (actions.length ? `<div class="cs-actions">${actions.join("")}</div>` : ""));
    const choix = (r.choix || []).filter((c) => CHOIX[c]);
    if (choix.length) {
      const c = document.createElement("div");
      c.className = "cs-choix";
      c.innerHTML = choix.map((id) => `<button type="button" data-choix="${id}">${esc(CHOIX[id])}</button>`).join("");
      fil.appendChild(c); enBas();
    }
    histo.push({ de: "conseil", texte: r.texte });
  }
  let ecrit = null;
  const ecriture = (oui) => {
    if (oui && !ecrit) { ecrit = bulle("conseil cs-ecrit", "<i></i><i></i><i></i>"); ecrit.setAttribute("aria-label", "La conseillère écrit"); }
    if (!oui && ecrit) { ecrit.remove(); ecrit = null; }
  };

  // ── questions et réponses ───────────────────────────────────────────────────────────────────────────────────
  async function demander(question) {
    const q = String(question || "").replace(/\s+/g, " ").trim().slice(0, 500);
    if (!q || attente) return;
    derniere = q;
    bulle("client", `<p>${texteHtml(q)}</p>`);
    histo.push({ de: "client", texte: q });
    champ.value = ""; ajuster();
    attente = true; envoyer.disabled = true; ecriture(true);
    let r = direct(q, produits);      // qui elle est, un total, une intention d'achat : ici, exact, sans réseau ni IA
    if (!r) try {
      const ctrl = new AbortController(), arret = setTimeout(() => ctrl.abort(), 15000);
      const rep = await fetch("/api/conseillere", { method: "POST", headers: { "Content-Type": "application/json" }, signal: ctrl.signal,
        body: JSON.stringify({ question: q, historique: histo.slice(-9, -1), regarde: regarde() }) });
      clearTimeout(arret);
      if (rep.ok) { const d = await rep.json(); if (d && d.texte) r = d; }
    } catch { /* hors ligne, fonction absente (aperçu local) ou trop lente : les réponses écrites d'avance */ }
    if (!r) r = repondreLocal(q, produits, contexte()) || passerLaMain();
    ecriture(false); attente = false; ajuster();
    repondre(r); son?.jouer("page");
  }
  function cheminRapide(id, libelle) {
    if (attente) return;
    bulle("client", `<p>${esc(libelle)}</p>`);
    histo.push({ de: "client", texte: libelle });
    derniere = libelle;
    attente = true; ecriture(true);
    const ctx = contexte();
    setTimeout(() => { ecriture(false); attente = false; repondre(chemin(id, produits, ctx)); son?.jouer("page"); }, moins ? 0 : 420);
  }

  // ── ouvrir, fermer ──────────────────────────────────────────────────────────────────────────────────────────
  function ouvrir({ produit = null, question = null, choix = null } = {}) {
    clearTimeout(minuterieFermeture);
    if (!ouverte) {
      rappel = document.activeElement;
      racine.hidden = false; clavier();
      void racine.offsetWidth; racine.classList.add("vue");
      document.documentElement.classList.add("conseil-ouvert");
      boutons.forEach((b) => b.setAttribute("aria-expanded", "true"));
      ouverte = true; son?.jouer("page");
    }
    if (!fil.children.length) repondre(accueil());
    if (produit && P[produit] && !P[produit].exemple) {
      const p = P[produit];
      sujet = p.id;
      // ses verres d'abord, avec leurs prix (Maryse, 16/12)
      const verres = plusieursVerres(p) ? ` Elle existe ${enVerres(p)}, avec le même parfum.` : "";
      bulle("conseil", `<p>${esc(`Que voulez-vous savoir sur ${p.nom} ?${verres} Posez votre question, ou choisissez :`)}</p>`);
      const c = document.createElement("div"); c.className = "cs-choix";
      c.innerHTML = `<button type="button" data-fiche="${esc(p.id)}">${plusieursVerres(p) ? "Sa senteur et ses verres" : "Sa senteur et son prix"}</button>${plusieursVerres(p) ? `<button type="button" data-choix="cher">Un petit budget</button>` : ""}<button type="button" data-choix="cadeau">${esc(CHOIX.cadeau)}</button><button type="button" data-choix="commander">${esc(CHOIX.commander)}</button>`;
      fil.appendChild(c); enBas();
    }
    if (question) demander(question);
    else if (choix && CHOIX[choix]) cheminRapide(choix, CHOIX[choix]);   // 18/12 : un choix touché dans sa bulle
    if (!tactile) setTimeout(() => champ.focus({ preventScroll: true }), moins ? 0 : 320);
    else fil.focus({ preventScroll: true });
  }
  function fermer() {
    if (!ouverte) return;
    ouverte = false;
    racine.classList.remove("vue");
    document.documentElement.classList.remove("conseil-ouvert");
    boutons.forEach((b) => b.setAttribute("aria-expanded", "false"));
    minuterieFermeture = setTimeout(() => { racine.hidden = true; }, moins ? 0 : 420);
    if (rappel && rappel.focus && document.contains(rappel)) rappel.focus({ preventScroll: true });
  }

  // ── les gestes ──────────────────────────────────────────────────────────────────────────────────────────────
  const ajuster = () => {
    champ.style.height = "auto"; champ.style.height = Math.min(champ.scrollHeight, 120) + "px";
    envoyer.disabled = attente || !champ.value.trim();
  };
  champ.addEventListener("input", ajuster);
  champ.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener("submit", (e) => { e.preventDefault(); demander(champ.value); });
  racine.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    if (t.matches("[data-fermer]")) return fermer();
    if (t.dataset.choix) return cheminRapide(t.dataset.choix, t.textContent);
    if (t.dataset.fiche) { bulle("client", `<p>${esc(t.textContent)}</p>`); histo.push({ de: "client", texte: t.textContent }); return repondre(fiche(t.dataset.fiche, produits)); }
    if (t.dataset.voir) { voir(t.dataset.voir); if (tactile || innerWidth < 761) fermer(); return; }
    if (t.dataset.ajouter) {
      const p = P[t.dataset.ajouter]; if (!p) return;
      const f = (p.formats || []).find((x) => x.verre === t.dataset.verre) || null;
      ajouter(p.id, 1, f ? f.verre : null);
      return repondre({ texte: `C'est fait : ${p.nom}${f ? ` en ${bas(f.nom)}` : ""} est dans votre commande. Ouvrez « Ma commande » quand vous voulez : elle part toute prête sur le WhatsApp de Maryse.`,
        produits: [], actions: ["commande"], choix: ["cadeau", "livraison"] });
    }
    if (t.dataset.tout) {
      let liste = []; try { liste = JSON.parse(t.dataset.tout).filter((a) => P[a.id]); } catch { return; }
      if (!liste.length) return;
      liste.forEach((a) => ajouter(a.id, Math.max(1, Math.min(10, a.q | 0)), a.v || null));
      t.closest(".cs-actions")?.querySelectorAll("[data-tout]").forEach((b) => { b.disabled = true; });   // un seul choix
      t.textContent = "C'est dans votre commande";
      const verre = (a) => (P[a.id].formats || []).find((x) => x.verre === a.v);
      const noms = liste.map((a) => `${a.q} ${P[a.id].nom}${verre(a) ? ` en ${bas(verre(a).nom)}` : ""}`);
      return repondre({ texte: `C'est fait : ${noms.length > 1 ? `${noms.slice(0, -1).join(", ")} et ${noms[noms.length - 1]}` : noms[0]}, dans votre commande. Ouvrez « Ma commande » quand vous voulez : elle part toute prête sur le WhatsApp de Maryse.`,
        produits: [], actions: ["commande"], choix: ["cadeau", "livraison"] });
    }
    if (t.matches("[data-perso]")) { fermer(); return personnaliser(); }
    if (t.matches("[data-commande]")) { fermer(); return ouvrirCommande(); }
    if (t.matches("[data-wa]")) t.href = lienWhatsApp();
  });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && ouverte) { e.stopPropagation(); fermer(); } });

  return { ouvrir, fermer, demander, get ouverte() { return ouverte; } };
}
