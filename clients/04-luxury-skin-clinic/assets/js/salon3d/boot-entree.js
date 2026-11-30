// Démarrage du HALL de l'entrée (index.html, vague A du 30/11).
// Le premier écran est la porte, en HTML : rien de lourd. three.js ne se charge qu'au premier geste, ou quand le
// navigateur est libre après le chargement. Les trois univers sont LUS dans les cartes du hub (.brand), jamais recopiés.
// Le son : la musique de l'entrée (la 417 Hz) est celle de la page ; ici, seulement les vrais bruitages de la maison.
import { bruit, mouvement } from "./son.js";

const racine = document.getElementById("hall");
const CLES = { "ina-luxury.html": ["ina", "Entrer dans la boutique"], "luxury-skin-clinic.html": ["clinique", "Entrer dans la clinique"],
  "harmonisation-faciale.html": ["harmo", "Entrer dans le cabinet"] };
const COULEURS = { ina: "#1a140b", clinique: "#eef3ef", harmo: "#0c0a07" };

const univers = [...document.querySelectorAll(".brand[data-href]")].map((b) => {
  const href = b.dataset.href, c = CLES[href];
  if (!c) return null;
  const txt = (s) => (b.querySelector(s) || {}).textContent?.trim() || "";
  return { cle: c[0], cta: c[1], href, nom: txt("h2"), kicker: txt(".brand-kicker"), desc: txt(".brand-desc") };
}).filter(Boolean);

const salut = () => { const h = new Date().getHours(); return h >= 18 || h < 4 ? "Bonsoir" : "Bonjour"; };
const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (racine && univers.length === 3) {
  const porte = racine.querySelector(".s3d-porte");
  const sEnseigne = porte.querySelector(".ent-salut-porte");
  if (sEnseigne) sEnseigne.textContent = `${salut()}, et bienvenue.`;
  let ouverte = false, moteurP = null;
  const lien = {};

  const ouvrir = () => {
    if (ouverte) return;
    ouverte = true;
    porte.classList.add("ouverte");
    porte.setAttribute("aria-hidden", "true");
    bruit.porte();
    demarrer();
  };
  porte.addEventListener("click", ouvrir);
  porte.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(); } });
  addEventListener("scroll", () => { if (scrollY > 8 && racine.getBoundingClientRect().top < 40) ouvrir(); }, { passive: true });
  addEventListener("wheel", ouvrir, { passive: true, once: true });
  addEventListener("touchmove", ouvrir, { passive: true, once: true });

  function demarrer() {
    if (!moteurP) moteurP = charger().catch((e) => { console.warn("[salon3d]", e); racine.classList.add("s3d-sans"); });
    return moteurP;
  }
  const libre = window.requestIdleCallback || ((f) => setTimeout(f, 900));
  if (document.readyState === "complete") libre(demarrer);
  else addEventListener("load", () => libre(demarrer), { once: true });

  // ---------- l'heure : le texte de la verrière et la couleur des fiches suivent la lumière ----------
  function surHeure(inf) {
    const ph = inf.phase;
    racine.dataset.lumiere = ph.claire ? "claire" : "sombre";
    racine.dataset.heure = ph.nom;
    const p = racine.querySelector(".ent-phrase"), b = racine.querySelector(".ent-btn-heure");
    const deux = (n) => String(n).padStart(2, "0");
    if (p) p.textContent = inf.apercu
      ? `Aperçu de la maison : ${ph.phrase}. Touchez encore l'anneau, ou revenez à votre heure.`
      : `Il est ${inf.hh} h ${deux(inf.mm)} : ${ph.phrase}. Touchez l'anneau du bassin pour voir la maison à une autre heure.`;
    if (b) {
      if (inf.apercu) { b.textContent = "Revenir à mon heure"; b.removeAttribute("data-heure-suivante"); b.setAttribute("data-heure-reelle", ""); }
      else { b.textContent = "Voir la maison à une autre heure"; b.removeAttribute("data-heure-reelle"); b.setAttribute("data-heure-suivante", ""); }
    }
    const s = racine.querySelector(".ent-salut");
    if (s) s.textContent = `${salut()}. Entrez, la maison est ouverte.`;
  }

  // ---------- entrer dans un univers : un fondu de sa couleur, puis la page ----------
  const voile = racine.querySelector(".ent-depart");
  function partir(cle, href) {
    bruit.laiton();
    if (reduit || !voile) { location.href = href; return; }
    voile.style.background = COULEURS[cle] || "#0c0a07";
    voile.classList.add("part");
    setTimeout(() => { location.href = href; }, 520);
  }
  // en revenant par le bouton « retour », la page peut sortir du cache avec le voile encore posé
  addEventListener("pageshow", () => voile && voile.classList.remove("part"));

  racine.addEventListener("click", (e) => {
    const en = e.target.closest("[data-entrer]");
    if (en) { e.preventDefault(); partir(en.dataset.entrer, en.getAttribute("href")); return; }
    const al = e.target.closest("[data-aller]");
    if (al && lien.moteur) { lien.moteur.aller(+al.dataset.aller); bruit.laiton(); return; }
    if (e.target.closest("[data-heure-suivante]") && lien.heure) { lien.heure.suivante(); bruit.bol(); return; }
    if (e.target.closest("[data-heure-reelle]") && lien.heure) { lien.heure.reelle(); bruit.bol(); }
  });

  async function charger() {
    const [{ lancer }, { entree }] = await Promise.all([import("./moteur.js"), import("./monde-entree.js")]);
    const monde = entree({
      univers, lien,
      quand: {
        heure: surHeure,
        entrer: (u) => partir(u.cle, u.href),
        anneau: () => bruit.bol(),
        eau: () => bruit.goutte(),
      },
    });
    // (30/11, Mongazi : « deux musiques qui se chevauchent ») aucun son à l'arrivée sur une étape : le bol tibétain
    // résonnait 4,5 s à chaque étape et chantait par-dessus la musique. Les bruitages restent sur les TOUCHERS.
    const m = await lancer({ racine, monde, surStation: null, surMouvement: mouvement, surSurvol: () => bruit.tinte() });
    if (!m) return;
    lien.moteur = m;
    racine.s3d = lien;
    racine.classList.add("ent-pret");
    if (lien.heure) surHeure(lien.heure.info());
  }
}
