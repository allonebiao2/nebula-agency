// Les pages de contenu (services, contact) : la salle d'exposition reste en fond, une voiture de la flotte sur sa
// plaque (data-voiture sur <body>), et la caméra tourne doucement autour d'elle quand on descend.
import { creerMonde } from "./monde.js?v=20261129e";
import { contact } from "./contact.js?v=20261129e";
import { ecouterPremierGeste } from "./son.js?v=20261129e";
import { donnees, cadre, pied, wa, esc } from "./commun.js?v=20261129e";

const mobile = matchMedia("(max-width: 760px)").matches;
const ch = contact({ court: true });
ecouterPremierGeste();
const D = await donnees();
const page = location.pathname.split("/").pop() || "index.html";
cadre({ page });
pied();
document.querySelectorAll("[data-wa]").forEach((a) => (a.href = wa(a.dataset.wa)));
const v = D.vehicules.find((x) => x.slug === document.body.dataset.voiture) || D.vehicules[0];
const monde = creerMonde(document.getElementById("monde"), { surVoiture: (s) => (location.href = `vehicule.html?v=${s}`) });
const o = await monde.poser(v, { vue: v.hero, x: mobile ? 0 : 4.2, z: mobile ? -7 : 0 });
monde.tournante = o;
ch.progres(1);
const pose = (p) => monde.pose({ pos: [(mobile ? 0 : 1.6) + Math.sin(p * Math.PI * 1.2) * 2.2, 2.1 + p * .8, (mobile ? 9 : 11) - p * 1.5],
  regard: [mobile ? 0 : 1.6, mobile ? 3.2 : 1.6, mobile ? -7 : 0], nuit: p > .92 ? (p - .92) * 6 : 0 });
pose(0); monde.sauter(); monde.demarrer();
let course = 1, demande = false;
new ResizeObserver(() => (course = Math.max(1, document.documentElement.scrollHeight - innerHeight))).observe(document.body);
addEventListener("scroll", () => { const y = scrollY; if (!demande) { demande = true; requestAnimationFrame(() => { demande = false; pose(Math.min(1, y / course)); }); } }, { passive: true });

// le formulaire de contact écrit un message WhatsApp, il ne soumet rien
const f = document.getElementById("form-contact");
if (f) f.addEventListener("submit", (e) => {
  e.preventDefault();
  const nom = f.nom.value.trim(), msg = f.message.value.trim();
  if (!nom || !msg) { f.querySelector(".erreur").hidden = false; return; }
  window.open(wa(`Bonjour CarEasy 229, je suis ${nom}.\n\n${msg}`), "_blank", "noopener");
});
