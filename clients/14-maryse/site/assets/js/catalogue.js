// LE CATALOGUE DE MARYSE : la seule source des produits. La page, la 3D, le panier et le message WhatsApp le LISENT.
//
// ⚠️ Tant que `exemple: true`, le produit est une FORME D'ATTENTE (aucune photo de Maryse reçue) : la page l'annonce
// comme tel. À chaque produit reçu : ses vrais nom, prix, parfum, contenant, phrase ; ses photos dans
// _sources/photos/<id>/ (hors git) puis `python _outils/produits.py` (détourage, galerie, corps 3D), et `exemple: false`.
// ⛔ Jamais un prix inventé : `prix: null` affiche « Prix sur demande » et le message le dit.
// ⛔ Aucune photo générée présentée comme un produit de Maryse.

import { MEDIAS } from "./medias.js?v=20261212f";

export const MAISON = {
  nom: "MARYSE",
  whatsapp: "2290166364444",               // donné dans son formulaire du 12/12/2026
  ville: "Cotonou",
  accroche: "Bougies, savons et parfums de bien-être",
  description:
    "MARYSE est une marque dédiée au bien-être, aux senteurs et à l'art de vivre : des bougies parfumées, des savons " +
    "décoratifs et des parfums soigneusement sélectionnés et conditionnés, pour se faire plaisir ou pour offrir.",
  reseaux: { tiktok: null, instagram: null, facebook: null },   // ⏳ ses liens
  adresse: null,                                                 // ⏳ pour Google Maps
  avis: [],                                                      // ⏳ seulement de vrais avis, avec accord
};

export const FAMILLES = [
  { id: "bougies", nom: "Bougies", phrase: "La flamme qui réveille un parfum" },
  { id: "savons", nom: "Savons", phrase: "Un savon qu'on a envie de garder" },
  { id: "parfums", nom: "Parfums", phrase: "Une goutte, et l'air change" },
];

// `teinte` = la couleur de la senteur (le fond du produit dans la vitrine) ; `profond` = la même, assez sombre pour
// porter le motif du nom et rester lisible ; `matiere` = la couleur de la cire, du savon ou du jus.
export const PRODUITS = [
  // ── SES VRAIES BOUGIES (photos, noms, prix et étiquettes envoyés par Maryse le 12/12/2026) ──────────────────────────
  // `senteur` = le parfum écrit sur son étiquette · `phrase` = la phrase de son étiquette · `contenant` = ses mots.
  // Pour la 3D : `verre` (givre | clair), `couvercle` (bois), `rose` (la rose de cire posée sur le dessus, sa couleur),
  // `meches` (positions sur le dessus, en rayons : x vers la droite, z vers l'avant), `posRose` (idem).
  // Les photos détourées et le corps déroulé (« le tour ») viennent de medias.js, fabriqué par _outils/produits.py.
  { id: "douce-vanille", famille: "bougies", forme: "pot", exemple: false,
    nom: "Douce Vanille", senteur: "Vanille", couleur: "Blanc crème", contenant: "Verre givré avec couvercle en bois",
    phrase: "Laisse la douceur t'envelopper et réchauffer ton cœur.", prix: 12000,
    verre: "givre", couvercle: true, rose: "#ea6f95", posRose: [-0.05, -0.42], meches: [[-0.3, 0.12], [0.3, 0.16]],
    icones: ["gousse", "goutte", "pot"],
    teinte: "#f1e4c6", profond: "#8a6a2c", matiere: "#f4ecdc" },
  { id: "evasion-passion", famille: "bougies", forme: "pot", exemple: false,
    nom: "Évasion Passion", senteur: "Fruits de passion", couleur: "Blanc crème", contenant: "Verre givré avec couvercle en bois",
    phrase: "Évade-toi, respire et savoure l'instant présent.", prix: 12000,
    verre: "givre", couvercle: true, rose: "#f07ca3", posRose: [0.26, -0.36], meches: [[-0.2, 0.2]],
    icones: ["passion", "goutte", "pot"],
    teinte: "#f5d8de", profond: "#8e3a52", matiere: "#f4ecdc" },
  { id: "nuit-divine", famille: "bougies", forme: "pot", exemple: false,
    nom: "Nuit Divine", senteur: "Lavande", couleur: "Blanc crème", contenant: "Verre transparent",
    phrase: "Que la nuit t'enveloppe de douceur et t'offre un sommeil paisible.", prix: 7000,
    verre: "clair", couvercle: false, rose: "#ece2cf", posRose: [0.28, -0.36], meches: [[-0.32, 0.1], [0.04, 0.34]],
    icones: ["lavande", "goutte", "pot"],
    teinte: "#e7e1f0", profond: "#5b4a7a", matiere: "#f4ecdc" },
  // Le COFFRET : ses trois bougies en verre givré avec couvercle en bois, dans une boîte blanche (photos et prix du 12/12).
  // ⚠️ Pas de nom donné par Maryse : nom descriptif en attendant le sien.
  { id: "coffret-trois-bougies", famille: "bougies", forme: "coffret", exemple: false,
    trio: ["douce-vanille", "evasion-passion", "nuit-divine"], verresCoffret: "givre",
    nom: "Coffret 3 bougies", senteur: "Vanille, fruits de passion, lavande",
    phrase: "Trois bougies, une pour chaque humeur.", prix: 30600,
    teinte: "#ece6dc", profond: "#6b5a3a", matiere: "#f4ecdc" },
  { id: "savon-rose", famille: "savons", forme: "savon", exemple: true,
    nom: "Rose poudrée", senteur: "Rose et lait", contenance: "120 g", dims: { h: 3, l: 9 },
    notes: { tete: "Pétale de rose", coeur: "Lait", fond: "Musc" },
    prix: null, teinte: "#f3d2d3", profond: "#8e3f4b", matiere: "#f1c9cc" },
  { id: "savon-lavande", famille: "savons", forme: "savon", exemple: true,
    nom: "Lavande douce", senteur: "Lavande et karité", contenance: "120 g", dims: { h: 3, l: 9 },
    notes: { tete: "Lavande", coeur: "Karité", fond: "Bois blanc" },
    prix: null, teinte: "#ddd4ec", profond: "#5b4a86", matiere: "#d3c7ea" },
  { id: "savon-coco", famille: "savons", forme: "savon", exemple: true,
    nom: "Coco lacté", senteur: "Coco et vanille", contenance: "120 g", dims: { h: 3, l: 9 },
    notes: { tete: "Coco", coeur: "Lait", fond: "Vanille" },
    prix: null, teinte: "#efe9dd", profond: "#6b5a3e", matiere: "#f6f1e6" },
  { id: "parfum-jasmin", famille: "parfums", forme: "flacon", exemple: true,
    nom: "Jasmin blanc", senteur: "Jasmin et musc", contenance: "50 ml", dims: { h: 11, l: 6 },
    notes: { tete: "Poire", coeur: "Jasmin", fond: "Musc blanc" },
    prix: null, teinte: "#f2eedc", profond: "#6e6330", matiere: "#f4e6b0" },
  { id: "parfum-ambre", famille: "parfums", forme: "flacon", exemple: true,
    nom: "Ambre d'or", senteur: "Ambre et épices", contenance: "50 ml", dims: { h: 11, l: 6 },
    notes: { tete: "Safran", coeur: "Rose", fond: "Ambre" },
    prix: null, teinte: "#f0d8b0", profond: "#8a5418", matiere: "#d99a3e" },
  { id: "parfum-musc", famille: "parfums", forme: "flacon", exemple: true,
    nom: "Musc poudré", senteur: "Musc et iris", contenance: "50 ml", dims: { h: 11, l: 6 },
    notes: { tete: "Aldéhydes", coeur: "Iris", fond: "Musc" },
    prix: null, teinte: "#eadde4", profond: "#71455e", matiere: "#f0d9e2" },
];

// Le produit du héros (la bougie qui s'allume) : la première bougie en pot.
export const VEDETTE = PRODUITS.find((p) => p.forme === "pot");

export const prixTexte = (p) => (p.prix == null ? "Prix sur demande" : p.prix.toLocaleString("fr-FR").replace(/ | /g, " ") + " F");

// Les bougies d'un coffret, dans l'ordre où il les range.
export const contenu = (p) => (p.trio || []).map((id) => PRODUITS.find((x) => x.id === id)).filter(Boolean);
PRODUITS.forEach((p) => Object.assign(p, MEDIAS[p.id] || {}));          // photos détourées, corps déroulé
PRODUITS.filter((p) => p.trio).forEach((p) => { p.cires = contenu(p).map((b) => b.matiere); });

// ── CE QUE LA PAGE AFFICHE, dit une seule fois ici ─────────────────────────────────────────────────────────────────
const NOMS_NOTES = [["tete", "Tête"], ["coeur", "Cœur"], ["fond", "Fond"]];
const bas = (x) => x.charAt(0).toLowerCase() + x.slice(1);
// les trois notes (le héros, la fiche détail)
export function notesDe(p) {
  if (p.trio) return contenu(p).map((b) => ["Bougie", b.nom]);
  if (p.notes) return NOMS_NOTES.map(([k, n]) => [n, p.notes[k]]);
  return [["Parfum", p.senteur], ["Couleur", p.couleur], ["Verre", p.verre === "givre" ? "Givré" : "Transparent"]];
}
// les deux étiquettes posées sur le produit, dans la vitrine
export function etiquettesDe(p) {
  if (p.trio) return [["Coffret", `${contenu(p).length} bougies`], ["Verres", "Givrés, couvercles en bois"]];
  if (p.exemple) return [["Senteur", p.senteur], [p.duree ? "Contenance · flamme" : "Contenance", p.duree ? `${p.contenance} · ${p.duree}` : p.contenance]];
  return [["Parfum", p.senteur], ["Verre", p.contenant.replace(/^Verre /, "")]];
}
// la ligne sous le nom (fiche courte)
export function ligneDe(p) {
  if (p.trio) return contenu(p).map((b) => b.nom).join(" · ");
  if (p.exemple) return `${p.senteur} · ${p.contenance}`;
  return `Parfum ${bas(p.senteur)} · ${bas(p.contenant)}`;
}
// ce qui suit le nom dans le panier et le message WhatsApp
export function courtDe(p) {
  if (p.trio) return `${contenu(p).length} bougies`;
  if (p.exemple) return p.contenance;
  return `${bas(p.senteur)}, ${bas(p.contenant)}`;
}
// les informations de la fiche détail (en plus des notes)
export function infosDe(p) {
  if (p.trio) return [["Verres", "Givrés, avec couvercle en bois"]];
  if (p.exemple) {
    const dims = p.dims ? (p.dims.d ? `${p.dims.h} cm de haut · ${p.dims.d} cm de diamètre` : `${p.dims.h} × ${p.dims.l} cm`) : null;
    return [["Contenance", p.contenance], ["Durée de flamme", p.duree], ["Dimensions", dims]].filter(([, x]) => x);
  }
  return [["Contenant", p.contenant], ["Fabrication", "Au Bénin"]];
}
