// DANY CODE STUDIO · ce qui sert à toutes les pages : les textes FR et EN, la langue, WhatsApp, le parcours choisi,
// la barre du haut, le moniteur (coins de visée, REC, timecode) et le son.
import { ambiance } from "./son.js?v=20261225a";
import { bruitages } from "./bruitages.js?v=20261225a";

export const V = "20261225a";
export const NUMERO = "2290196743461";             // +229 01 96 74 34 61 (fiche du 02/12) : on ne retire jamais le 01
export const EMAIL = "danycode2000@gmail.com";
export const TIKTOK = "https://www.tiktok.com/@danycode1";
export const mobile = matchMedia("(max-width: 760px)").matches || matchMedia("(pointer: coarse)").matches;
export const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ses médias : ce qu'ils montrent, jamais un nom d'artiste ou de client inventé
export const MEDIAS = [
  { id: "cadrer-mains", type: "photo", w: 2160, h: 2880, geste: "cadrer", famille: "portraits", fr: "Cadrer à la main", en: "Framing by hand" },
  { id: "cadrer-violet", type: "video", w: 1080, h: 1920, geste: "cadrer", famille: "coulisses", fr: "La caméra sous la lumière violette", en: "The camera under violet light" },
  { id: "portrait-lunettes", type: "photo", w: 2160, h: 2880, geste: "cadrer", famille: "portraits", fr: "Lunettes rouges, contre-plongée", en: "Red glasses, low angle" },
  { id: "eclairer-tube", type: "video", w: 1080, h: 1920, geste: "eclairer", famille: "coulisses", fr: "Tournage de nuit au tube LED", en: "Night shoot with an LED tube" },
  { id: "profondeur-capuche", type: "photo", w: 2160, h: 2880, geste: "eclairer", famille: "portraits", fr: "Premier plan flou, sujet net", en: "Soft foreground, sharp subject" },
  { id: "tourner-nuit-violet", type: "video", w: 1080, h: 1920, geste: "tourner", famille: "clips", fr: "Clip de nuit", en: "Night music video" },
  { id: "tournage-nuit", type: "photo", w: 2900, h: 5152, geste: "tourner", famille: "clips", fr: "Caméra cinéma, de nuit", en: "Cinema camera, at night" },
  { id: "tournage-ecran", type: "photo", w: 2900, h: 5152, geste: "tourner", famille: "clips", fr: "L'artiste devant l'écran de contrôle", en: "The artist at the monitor" },
  { id: "tourner-nuit", type: "video", w: 1080, h: 1920, geste: "tourner", famille: "clips", fr: "Clip de nuit, la voiture", en: "Night music video, the car" },
  { id: "dylan-controle", type: "photo", w: 3840, h: 5120, geste: "monter", famille: "coulisses", fr: "Dylan vérifie l'image", en: "Dylan checks the shot" },
  { id: "coulisses-rue", type: "video", w: 576, h: 1024, geste: "monter", famille: "coulisses", fr: "Coulisses d'un tournage en ville", en: "Behind the scenes, city shoot" },
  { id: "boitier-dany-code", type: "photo", w: 2484, h: 4336, geste: "monter", famille: "coulisses", fr: "Le boîtier DANY CODE", en: "The DANY CODE camera" },
  { id: "portrait-duo-violet", type: "photo", w: 2160, h: 2880, geste: "livrer", famille: "portraits", fr: "Portrait, le bob violet", en: "Portrait, the violet bucket hat" },
  { id: "evenement-ong", type: "photo", w: 3024, h: 4032, geste: "livrer", famille: "evenements", fr: "Événement d'entreprise", en: "Corporate event" },
  { id: "coulisses-skate", type: "video", w: 576, h: 1024, geste: "livrer", famille: "coulisses", fr: "Coulisses d'un clip au skatepark", en: "Behind the scenes, skatepark video" },
];
export const photo = (m, taille = "") => `assets/images/photos/${m.id}${taille}.webp`;
export const video = (m) => `assets/videos/${m.id}${mobile ? "-m" : ""}.mp4`;
export const affiche = (m) => `assets/videos/${m.id}.webp`;

export const TEXTES = {
  fr: {
    "nav.voyage": "Le voyage", "nav.realisations": "Réalisations", "nav.devis": "Devis", "langue": "EN", "langue.aria": "Switch to English",
    "mp.lecture": "Mise au point", "mp.rec": "REC", "mp.rec.aria": "Lancer l'enregistrement et entrer, avec le son", "mp.sanson": "Entrer sans le son",
    "kicker": "Maison de production créative", "titre.1": "On tourne américain,", "titre.2": "partout.",
    "chapo": "Cadrage, réalisation, montage, production. Clips, pubs, films d'entreprise, événements.",
    "porte.artistes": "Je suis artiste", "porte.marques": "Je représente une marque", "porte.particuliers": "C'est pour moi",
    "glisser": "Glissez : on entre dans l'objectif",
    "cadrer.v": "Cadrer", "cadrer.p": "Tout commence dans le rectangle. Je choisis ce qui entre dans l'image, et ce qui reste dehors.",
    "eclairer.v": "Éclairer", "eclairer.p": "La lumière raconte avant les mots. Un tube LED, la nuit, et la scène devient un film.",
    "tourner.v": "Tourner", "tourner.p": "Caméra cinéma, plans pensés avant le jour J, et l'énergie du moment. Rien n'est laissé au hasard.",
    "monter.v": "Monter", "monter.p": "Au montage, chaque coupe tombe au bon moment : le rythme, la couleur, le son.",
    "livrer.v": "Livrer", "livrer.p": "Vous recevez une vidéo finie, prête pour vos réseaux, vos écrans et vos clients.",
    "portes.titre": "Trois portes", "portes.chapo": "Choisissez la vôtre : on vous montre ce qu'on fait pour vous, et la demande s'écrit toute seule.",
    "artistes.t": "Artistes et clips", "artistes.p": "Clip musical, visualizer, contenus pour la sortie, coulisses du tournage.", "artistes.b": "Préparer mon clip",
    "marques.t": "Marques et entreprises", "marques.p": "Publicité, film d'entreprise, couverture d'événement, contenus pour vos réseaux.", "marques.b": "Parler de ma marque",
    "particuliers.t": "Particuliers", "particuliers.p": "Mariage, anniversaire, portrait, un souvenir filmé comme au cinéma.", "particuliers.b": "Filmer mon événement",
    "coupez.t": "Coupez !", "coupez.p": "Votre projet, on le tourne quand ? Dites-nous en deux lignes, on vous répond sur WhatsApp.",
    "ecrire": "Écrire à Dany Code", "composer": "Composer ma demande", "voir": "Voir les réalisations",
    "pied.contact": "Contact", "pied.suivre": "Le suivre", "pied.studio": "Le studio", "pied.ville": "Maison de production créative, à l'international.",
    "pied.credit": "Site réalisé par NEBULA Agency.",
    "wa.bonjour": "Bonjour Dany Code, je viens de votre site.",
    "real.titre": "Ce qu'on a tourné", "real.chapo": "Photos et vidéos de Dany Code : clips, portraits, coulisses, événements. Touchez une image pour la voir en grand.",
    "f.tout": "Tout", "f.clips": "Clips", "f.coulisses": "Coulisses", "f.portraits": "Portraits", "f.evenements": "Événements", "fermer": "Fermer",
    "devis.titre": "Votre demande", "devis.chapo": "Cochez ce qu'il vous faut. Le message WhatsApp s'écrit à droite, vous n'avez plus qu'à l'envoyer.",
    "d.qui": "Vous êtes", "d.quoi": "Ce qu'il vous faut", "d.format": "Le format", "d.quand": "Quand et où", "d.vous": "Vous",
    "s.cadrage": "Cadrage (cadreur)", "s.realisation": "Réalisation", "s.montage": "Montage", "s.production": "Production complète", "s.photo": "Photos",
    "fmt.clip": "Clip musical", "fmt.pub": "Publicité", "fmt.entreprise": "Film d'entreprise", "fmt.evenement": "Événement", "fmt.reseaux": "Contenus réseaux sociaux", "fmt.portrait": "Portrait, shooting",
    "c.date": "Date souhaitée", "c.lieu": "Lieu du tournage", "c.lieu.ph": "Ville, pays", "c.prenom": "Votre prénom", "c.message": "Votre idée en quelques mots (facultatif)",
    "apercu": "Le message qui part", "envoyer": "Envoyer sur WhatsApp", "manque": "Choisissez au moins une prestation et écrivez votre prénom.",
    "m.intro": "Bonjour Dany Code, je viens de votre site.", "m.qui": "Je suis", "m.besoin": "Ce qu'il me faut", "m.format": "Format", "m.date": "Date souhaitée",
    "m.lieu": "Lieu", "m.idee": "Mon idée", "m.prenom": "Prénom", "m.fin": "Pouvez-vous m'envoyer un devis ?",
  },
  en: {
    "nav.voyage": "The journey", "nav.realisations": "Work", "nav.devis": "Quote", "langue": "FR", "langue.aria": "Passer en français",
    "mp.lecture": "Pulling focus", "mp.rec": "REC", "mp.rec.aria": "Start recording and enter, with sound", "mp.sanson": "Enter without sound",
    "kicker": "Creative production house", "titre.1": "Shot like the States,", "titre.2": "anywhere.",
    "chapo": "Camera, directing, editing, production. Music videos, ads, corporate films, events.",
    "porte.artistes": "I'm an artist", "porte.marques": "I represent a brand", "porte.particuliers": "It's personal",
    "glisser": "Scroll: step into the lens",
    "cadrer.v": "Frame", "cadrer.p": "It all starts inside the rectangle. I choose what gets into the shot, and what stays out.",
    "eclairer.v": "Light", "eclairer.p": "Light tells the story before words do. One LED tube at night, and the scene becomes a film.",
    "tourner.v": "Shoot", "tourner.p": "Cinema camera, shots planned before the day, and the energy of the moment. Nothing is left to chance.",
    "monter.v": "Edit", "monter.p": "In the edit, every cut lands on time: rhythm, colour, sound.",
    "livrer.v": "Deliver", "livrer.p": "You receive a finished film, ready for your socials, your screens and your clients.",
    "portes.titre": "Three doors", "portes.chapo": "Pick yours: see what we do for you, and your request writes itself.",
    "artistes.t": "Artists and music videos", "artistes.p": "Music video, visualizer, release content, behind the scenes.", "artistes.b": "Plan my music video",
    "marques.t": "Brands and companies", "marques.p": "Ads, corporate films, event coverage, content for your socials.", "marques.b": "Talk about my brand",
    "particuliers.t": "Private clients", "particuliers.p": "Wedding, birthday, portrait, a memory filmed like a movie.", "particuliers.b": "Film my event",
    "coupez.t": "Cut!", "coupez.p": "When do we shoot your project? Tell us in two lines, we answer on WhatsApp.",
    "ecrire": "Message Dany Code", "composer": "Build my request", "voir": "See the work",
    "pied.contact": "Contact", "pied.suivre": "Follow", "pied.studio": "The studio", "pied.ville": "Creative production house, working internationally.",
    "pied.credit": "Website by NEBULA Agency.",
    "wa.bonjour": "Hello Dany Code, I'm coming from your website.",
    "real.titre": "What we shot", "real.chapo": "Photos and videos by Dany Code: music videos, portraits, behind the scenes, events. Tap a picture to see it full size.",
    "f.tout": "All", "f.clips": "Music videos", "f.coulisses": "Behind the scenes", "f.portraits": "Portraits", "f.evenements": "Events", "fermer": "Close",
    "devis.titre": "Your request", "devis.chapo": "Tick what you need. The WhatsApp message writes itself on the right, you just send it.",
    "d.qui": "You are", "d.quoi": "What you need", "d.format": "The format", "d.quand": "When and where", "d.vous": "You",
    "s.cadrage": "Camera operator", "s.realisation": "Directing", "s.montage": "Editing", "s.production": "Full production", "s.photo": "Photos",
    "fmt.clip": "Music video", "fmt.pub": "Advert", "fmt.entreprise": "Corporate film", "fmt.evenement": "Event", "fmt.reseaux": "Social media content", "fmt.portrait": "Portrait, photo shoot",
    "c.date": "Preferred date", "c.lieu": "Shooting location", "c.lieu.ph": "City, country", "c.prenom": "Your first name", "c.message": "Your idea in a few words (optional)",
    "apercu": "The message you'll send", "envoyer": "Send on WhatsApp", "manque": "Pick at least one service and write your first name.",
    "m.intro": "Hello Dany Code, I'm coming from your website.", "m.qui": "I am", "m.besoin": "What I need", "m.format": "Format", "m.date": "Preferred date",
    "m.lieu": "Location", "m.idee": "My idea", "m.prenom": "First name", "m.fin": "Could you send me a quote?",
  },
};

// la langue : celle du téléphone au premier passage, puis celle qu'on a choisie
export function langue() {
  try { const l = localStorage.getItem("dany-langue"); if (l === "fr" || l === "en") return l; } catch (e) {}
  return /^en\b/i.test(navigator.language || "") ? "en" : "fr";
}
export const t = (cle) => (TEXTES[langue()] || TEXTES.fr)[cle] ?? TEXTES.fr[cle] ?? cle;
const ecouteurs = [];
export const surLangue = (f) => ecouteurs.push(f);
export function appliquerLangue() {
  const l = langue();
  document.documentElement.lang = l;
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  document.querySelectorAll("[data-t-aria]").forEach((el) => el.setAttribute("aria-label", t(el.dataset.tAria)));
  document.querySelectorAll("[data-t-ph]").forEach((el) => el.setAttribute("placeholder", t(el.dataset.tPh)));
  ecouteurs.forEach((f) => f(l));
}
export function changerLangue() {
  try { localStorage.setItem("dany-langue", langue() === "fr" ? "en" : "fr"); } catch (e) {}
  appliquerLangue();
}

// le parcours choisi (artistes, marques, particuliers) : il suit le visiteur de page en page
export function parcours(p) {
  try { if (p) localStorage.setItem("dany-parcours", p); return localStorage.getItem("dany-parcours") || ""; } catch (e) { return p || ""; }
}
export const wa = (texte) => `https://wa.me/${NUMERO}?text=${encodeURIComponent(texte)}`;

export const ICONE_WA = `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.5-.3z"/></svg>`;

// la barre du haut, commune aux pages
export function haut(page) {
  const h = document.createElement("header");
  h.className = "haut";
  h.innerHTML = `<a class="marque" href="./" aria-label="DANY CODE STUDIO"><img src="assets/images/logo/monogramme.webp?v=${V}" alt="" width="28" height="34"><span>DANY CODE</span></a>
    <nav aria-label="Menu"><a href="./" ${page === "voyage" ? 'aria-current="page"' : ""} data-t="nav.voyage"></a>
      <a href="realisations" ${page === "realisations" ? 'aria-current="page"' : ""} data-t="nav.realisations" class="garde"></a>
      <a href="devis" ${page === "devis" ? 'aria-current="page"' : ""} data-t="nav.devis" class="garde"></a></nav>
    <button type="button" class="bouton-langue" data-t="langue" data-t-aria="langue.aria"></button>`;
  document.body.prepend(h);
  h.querySelector(".bouton-langue").addEventListener("click", changerLangue);
  // le bouton WhatsApp flottant, toujours à portée du pouce
  const b = document.createElement("a");
  b.className = "btn btn-wa flottant"; b.target = "_blank"; b.rel = "noopener";
  b.innerHTML = `${ICONE_WA}<span class="txt" data-t="ecrire"></span>`;
  b.setAttribute("aria-label", "WhatsApp");
  const maj = () => (b.href = wa(t("wa.bonjour")));
  surLangue(maj); maj();
  document.body.append(b);
  return h;
}

// le pied de page
export function pied() {
  const f = document.createElement("footer");
  f.className = "pied";
  f.innerHTML = `<div><b data-t="pied.studio"></b>DANY CODE STUDIO<br><span data-t="pied.ville"></span></div>
    <div><b data-t="pied.contact"></b><a href="https://wa.me/${NUMERO}" target="_blank" rel="noopener">WhatsApp +229 01 96 74 34 61</a><br><a href="mailto:${EMAIL}">${EMAIL}</a></div>
    <div><b data-t="pied.suivre"></b><a href="${TIKTOK}" target="_blank" rel="noopener">TikTok @danycode1</a></div>
    <div><b>NEBULA</b><span data-t="pied.credit"></span></div>`;
  document.body.append(f);
}

// le son : la musique du site (module du socle, à -12 LUFS) et les bruitages de plateau
let sonActif = null;
export function brancherSon() {
  const son = ambiance({ musique: "assets/son/musique.mp3?v=20261225a", ton: "bois", volume: mobile ? 0.66 : 0.57, couleur: "#cdbdff",
    fond: "rgba(12,7,24,.82)", sonsAuToucher: false, place: "left:calc(14px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom))" });
  sonActif = son;
  return { son, plateau: bruitages(() => son.actif) };
}
export const sonDuSite = () => sonActif;
