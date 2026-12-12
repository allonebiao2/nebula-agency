// LE CATALOGUE DE MARYSE : la seule source des produits. La page, la 3D, le panier et le message WhatsApp le LISENT.
//
// ⚠️ Tant que `exemple: true`, le produit est une FORME D'ATTENTE (aucune photo de Maryse reçue) : la page l'annonce
// comme tel. À chaque produit reçu : ses vrais nom, prix, contenance, senteur, dimensions, ses photos dans
// assets/images/produits/<id>/, son modèle 3D dans assets/modeles/<id>.glb, et `exemple: false`.
// ⛔ Jamais un prix inventé : `prix: null` affiche « Prix sur demande » et le message le dit.
// ⛔ Aucune photo générée présentée comme un produit de Maryse.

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
  // Ses TROIS senteurs (vocal du 12/12) : vanille, fruit de la passion, lavande (⚠️ « la vente » à l'écoute : à confirmer).
  // Notes, contenance et durée restent des EXEMPLES tant que ses fiches ne sont pas arrivées.
  { id: "bougie-vanille", famille: "bougies", forme: "pot", exemple: true,
    nom: "Vanille", senteur: "Douce, elle enveloppe et réchauffe le cœur", contenance: "200 g", duree: "≈ 40 h", dims: { h: 9, d: 8 },
    notes: { tete: "Lait chaud", coeur: "Fleur de vanille", fond: "Ambre" },
    prix: null, teinte: "#efe1c3", profond: "#8a6a2c", matiere: "#f3e6c8" },
  { id: "bougie-passion", famille: "bougies", forme: "pot", exemple: true,
    nom: "Fruit de la passion", senteur: "Fruitée, elle réveille et fait sourire", contenance: "200 g", duree: "≈ 40 h", dims: { h: 9, d: 8 },
    notes: { tete: "Agrumes", coeur: "Fruit de la passion", fond: "Musc doux" },
    prix: null, teinte: "#f6dcb6", profond: "#8f4a1f", matiere: "#f8d79a" },
  { id: "bougie-lavande", famille: "bougies", forme: "pot", exemple: true,
    nom: "Lavande", senteur: "Apaisante, elle aide à lâcher prise", contenance: "200 g", duree: "≈ 40 h", dims: { h: 9, d: 8 },
    notes: { tete: "Bergamote", coeur: "Lavande", fond: "Bois blanc" },
    prix: null, teinte: "#e6e0ef", profond: "#5b4a7a", matiere: "#e4dcef" },
  // Le COFFRET (vocal du 12/12) : les trois bougies ensemble, « ça dépend de ton humeur ». `trio` = les bougies qu'il
  // contient (lues dans ce catalogue : un nom changé là change ici).
  { id: "coffret-humeurs", famille: "bougies", forme: "coffret", exemple: true, trio: ["bougie-vanille", "bougie-passion", "bougie-lavande"],
    nom: "Le coffret des humeurs", senteur: "Trois bougies, une pour chaque humeur", contenance: "3 bougies",
    notes: null, prix: null, teinte: "#ecdcc4", profond: "#6b4f2a", matiere: "#f3e6c8" },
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
PRODUITS.filter((p) => p.trio).forEach((p) => { p.cires = contenu(p).map((b) => b.matiere); });
