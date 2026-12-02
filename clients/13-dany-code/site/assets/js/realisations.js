// LES RÉALISATIONS : le mur vivant. Ses photos et ses vidéos en trois colonnes qui glissent à des vitesses
// différentes (la profondeur sans 3D), les vidéos jouent quand on les voit, et la visionneuse montre la photo en
// pleine définition (agrandie 2x, jusqu'à 3840 × 5120) ou la vidéo en 1080 à 60 i/s.
import { MEDIAS, mobile, calme, haut, pied, appliquerLangue, surLangue, t, langue, photo, affiche, brancherSon } from "./commun.js?v=20261202a";

haut("realisations");
pied();
const son = brancherSon();

const FAMILLES = ["tout", "clips", "coulisses", "portraits", "evenements"];
const filtres = document.querySelector(".filtres");
filtres.innerHTML = FAMILLES.map((f) => `<button type="button" data-f="${f}" aria-pressed="${f === "tout"}" data-t="f.${f}"></button>`).join("");
const mur = document.querySelector(".mur");
const nCol = mobile ? 2 : 3;
const cols = Array.from({ length: nCol }, () => { const c = document.createElement("div"); c.className = "col"; mur.append(c); return c; });
// une répartition qui équilibre les hauteurs des colonnes
const hauteurs = new Array(nCol).fill(0);
for (const m of MEDIAS) {
  const k = hauteurs.indexOf(Math.min(...hauteurs)); hauteurs[k] += m.h / m.w;
  const b = document.createElement("button");
  b.type = "button"; b.className = "case"; b.dataset.id = m.id; b.dataset.famille = m.famille;
  const ratio = `width="${Math.round(m.w / 4)}" height="${Math.round(m.h / 4)}"`;
  b.innerHTML = (m.type === "video"
    ? `<video muted loop playsinline preload="none" poster="${affiche(m)}?v=20261202a" ${ratio} data-src="assets/videos/${m.id}-m.mp4"></video>`
    : `<img src="${photo(m, "-m")}?v=20261202a" alt="" loading="lazy" decoding="async" ${ratio}>`)
    + `<span class="etiquette">${m.type === "video" ? "<i></i>" : ""}<span class="legende-media"></span></span>`;
  cols[k].append(b);
}
function legendes() {
  const l = langue();
  mur.querySelectorAll(".case").forEach((c) => {
    const m = MEDIAS.find((x) => x.id === c.dataset.id);
    c.querySelector(".legende-media").textContent = m[l];
    c.setAttribute("aria-label", m[l]);
  });
}
surLangue(legendes);
appliquerLangue();

filtres.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  filtres.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
  const f = b.dataset.f;
  mur.querySelectorAll(".case").forEach((c) => c.classList.toggle("cachee", f !== "tout" && c.dataset.famille !== f));
  son.plateau.jouer("declencheur");
});

// les vidéos du mur : chargées et jouées seulement quand elles sont à l'écran
const io = new IntersectionObserver((es) => es.forEach((e) => {
  const v = e.target;
  if (e.isIntersecting) { if (!v.getAttribute("src")) v.src = v.dataset.src; v.play().catch(() => {}); } else v.pause();
}), { threshold: .2 });
if (!calme) mur.querySelectorAll("video").forEach((v) => io.observe(v));

// la profondeur : les colonnes glissent à des vitesses différentes (une seule écriture par image, si la valeur change)
const VITESSES = mobile ? [0, -.07] : [.05, -.06, .02];
let demande = false, y = scrollY;
const ecrites = [];
function glisser() {
  demande = false;
  cols.forEach((c, i) => { const v = Math.round(y * VITESSES[i]); if (ecrites[i] !== v) { c.style.transform = `translate3d(0,${v}px,0)`; ecrites[i] = v; } });
}
if (!calme) addEventListener("scroll", () => { y = scrollY; if (!demande) { demande = true; requestAnimationFrame(glisser); } }, { passive: true });

// la visionneuse : la photo en pleine définition, la vidéo en 1080
const vis = document.querySelector(".visionneuse"), scene = vis.querySelector(".scene"), titre = vis.querySelector("p");
mur.addEventListener("click", (e) => {
  const c = e.target.closest(".case"); if (!c) return;
  const m = MEDIAS.find((x) => x.id === c.dataset.id);
  scene.innerHTML = m.type === "video"
    ? `<video src="assets/videos/${m.id}${mobile ? "-m" : ""}.mp4" autoplay muted loop playsinline controls></video>`
    : `<img src="${photo(m)}?v=20261202a" alt="${m[langue()]}">`;
  titre.textContent = m[langue()];
  vis.classList.add("ouverte"); vis.querySelector(".fermer").focus();
  son.plateau.jouer("declencheur");
});
const fermer = () => { vis.classList.remove("ouverte"); scene.innerHTML = ""; };
vis.querySelector(".fermer").addEventListener("click", fermer);
vis.addEventListener("click", (e) => { if (e.target === vis) fermer(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") fermer(); });
