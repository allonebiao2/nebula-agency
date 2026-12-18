// LE CATALOGUE DE MARYSE : la seule source des produits. La page, la 3D, le panier et le message WhatsApp le LISENT.
//
// ⚠️ Tant que `exemple: true`, le produit est une FORME D'ATTENTE (aucune photo de Maryse reçue) : la page l'annonce
// comme tel. À chaque produit reçu : ses vrais nom, prix, parfum, contenant, phrase ; ses photos dans
// _sources/photos/<id>/ (hors git) puis `python _outils/produits.py` (détourage, galerie, corps 3D), et `exemple: false`.
// ⛔ Jamais un prix inventé : `prix: null` affiche « Prix sur demande » et le message le dit.
// ⛔ Aucune photo générée présentée comme un produit de Maryse.

import { MEDIAS } from "./medias.js?v=20261218b";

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

// LES DEUX VERRES (message de Maryse du 16/12/2026) : « le verre givré avec couvercle en bois à 12 000 F et le verre
// transparent à 7 000 F. […] Les deux contiennent le même parfum et offrent la même expérience ainsi que les mêmes effets
// recherchés. La différence se situe essentiellement au niveau du contenant et de la présentation. »
// Chaque parfum se vend dans les deux : `formats` donne, PAR PARFUM, le prix de chaque verre (toujours givré d'abord,
// l'ordre de son message), et `verre` dit lequel ses photos montrent. Un parfum à un autre prix = sa propre liste.
// Ses photos du 18/12 CONFIRMENT : Douce Vanille givrée 12 000 F et transparente 7 000 F, Évasion Passion givrée 12 000 F,
// Nuit Divine transparente 7 000 F. ⚠️ Encore à lui faire confirmer : Évasion Passion en verre transparent (7 000 F) et
// Nuit Divine en verre givré (12 000 F, le verre de son coffret), qui découlent de sa règle, pas d'une photo.
export const VERRES = {
  givre: { nom: "Verre givré avec couvercle en bois", court: "verre givré, couvercle en bois", bref: "Givré, couvercle en bois" },
  clair: { nom: "Verre transparent", court: "verre transparent", bref: "Transparent" },
};
const DEUX_VERRES = [{ verre: "givre", prix: 12000 }, { verre: "clair", prix: 7000 }];
export const MEME_PARFUM = "Même parfum, même expérience, mêmes effets : seuls le contenant et la présentation changent.";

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
    phrase: "Laisse la douceur t'envelopper et réchauffer ton cœur.", formats: DEUX_VERRES,
    verre: "givre", couvercle: true, rose: "#ea6f95", posRose: [-0.05, -0.42], meches: [[-0.3, 0.12], [0.3, 0.16]],
    icones: ["gousse", "goutte", "pot"],
    teinte: "#dcc095", profond: "#6e4a20", matiere: "#f4ecdc" },
  { id: "evasion-passion", famille: "bougies", forme: "pot", exemple: false,
    nom: "Évasion Passion", senteur: "Fruits de passion", couleur: "Blanc crème", contenant: "Verre givré avec couvercle en bois",
    phrase: "Évade-toi, respire et savoure l'instant présent.", formats: DEUX_VERRES,
    verre: "givre", couvercle: true, rose: "#f07ca3", posRose: [0.26, -0.36], meches: [[-0.2, 0.2]],
    icones: ["passion", "goutte", "pot"],
    teinte: "#dcb5a0", profond: "#73392b", matiere: "#f4ecdc" },
  { id: "nuit-divine", famille: "bougies", forme: "pot", exemple: false,
    nom: "Nuit Divine", senteur: "Lavande", couleur: "Blanc crème", contenant: "Verre transparent",
    phrase: "Que la nuit t'enveloppe de douceur et t'offre un sommeil paisible.", formats: DEUX_VERRES,
    verre: "clair", couvercle: false, rose: "#d6ccad", posRose: [0.28, -0.36], meches: [[-0.32, 0.1], [0.04, 0.34]],
    icones: ["lavande", "goutte", "pot"],
    teinte: "#cbb8ae", profond: "#523e48", matiere: "#f4ecdc" },
  // Le COFFRET : ses trois bougies en verre givré avec couvercle en bois, dans une boîte blanche (photos et prix du 12/12).
  // ⚠️ Pas de nom donné par Maryse : nom descriptif en attendant le sien.
  { id: "coffret-trois-bougies", famille: "bougies", forme: "coffret", exemple: false,
    trio: ["douce-vanille", "evasion-passion", "nuit-divine"], verresCoffret: "givre",
    nom: "Coffret 3 bougies", senteur: "Vanille, fruits de passion, lavande",
    phrase: "Trois bougies, une pour chaque humeur.", prix: 30600,
    teinte: "#d2b78e", profond: "#664624", matiere: "#f4ecdc" },
  // La bougie PERSONNALISÉE (son vocal du 12/12 : « personnalisé pour telle occasion, pour une soutenance, pour un
  // mariage… ça dépend de la quantité ») : le pot de sa Douce Vanille, l'étiquette écrite avec le texte du client
  // (perso.js, sur son étiquette vierge). ⛔ Le prix dépend du nombre de bougies : Maryse le donne, jamais la page.
  { id: "bougie-personnalisee", famille: "bougies", forme: "pot", exemple: false, perso: true, modele: "douce-vanille",
    nom: "Bougie personnalisée", senteur: "Vanille, fruits de passion ou lavande", couleur: "Blanc crème",
    contenant: "Verre givré avec couvercle en bois", phrase: "Mariage, soutenance, anniversaire : votre texte sur l'étiquette.",
    prix: null, surDevis: true, verre: "givre", couvercle: true, rose: "#ea6f95",
    icones: ["fleur", "goutte", "pot"], teinte: "#dfc9a6", profond: "#6c4a24", matiere: "#f4ecdc" },
  { id: "savon-rose", famille: "savons", forme: "savon", exemple: true,
    nom: "Rose poudrée", senteur: "Rose et lait", contenance: "120 g", dims: { h: 3, l: 9 },
    notes: { tete: "Pétale de rose", coeur: "Lait", fond: "Musc" },
    prix: null, teinte: "#dcb4a7", profond: "#723834", matiere: "#f1c9cc" },
  { id: "savon-lavande", famille: "savons", forme: "savon", exemple: true,
    nom: "Lavande douce", senteur: "Lavande et karité", contenance: "120 g", dims: { h: 3, l: 9 },
    notes: { tete: "Lavande", coeur: "Karité", fond: "Bois blanc" },
    prix: null, teinte: "#c8b9bd", profond: "#503e4e", matiere: "#d3c7ea" },
  { id: "savon-coco", famille: "savons", forme: "savon", exemple: true,
    nom: "Coco lacté", senteur: "Coco et vanille", contenance: "120 g", dims: { h: 3, l: 9 },
    notes: { tete: "Coco", coeur: "Lait", fond: "Vanille" },
    prix: null, teinte: "#dccdb6", profond: "#5f4a32", matiere: "#f6f1e6" },
  { id: "parfum-jasmin", famille: "parfums", forme: "flacon", exemple: true,
    nom: "Jasmin blanc", senteur: "Jasmin et musc", contenance: "50 ml", dims: { h: 11, l: 6 },
    notes: { tete: "Poire", coeur: "Jasmin", fond: "Musc blanc" },
    prix: null, teinte: "#d9cba3", profond: "#5d5228", matiere: "#f4e6b0" },
  { id: "parfum-ambre", famille: "parfums", forme: "flacon", exemple: true,
    nom: "Ambre d'or", senteur: "Ambre et épices", contenance: "50 ml", dims: { h: 11, l: 6 },
    notes: { tete: "Safran", coeur: "Rose", fond: "Ambre" },
    prix: null, teinte: "#dbb986", profond: "#714416", matiere: "#d99a3e" },
  { id: "parfum-musc", famille: "parfums", forme: "flacon", exemple: true,
    nom: "Musc poudré", senteur: "Musc et iris", contenance: "50 ml", dims: { h: 11, l: 6 },
    notes: { tete: "Aldéhydes", coeur: "Iris", fond: "Musc" },
    prix: null, teinte: "#d1b8b8", profond: "#613c4a", matiere: "#f0d9e2" },
];

// Le produit du héros (la bougie qui s'allume) : la première bougie en pot.
export const VEDETTE = PRODUITS.find((p) => p.forme === "pot");

// les verres d'un parfum, complets (nom, prix) ; `prix` reste celui du verre de ses photos (le héros, les anciens paniers)
PRODUITS.filter((p) => p.formats).forEach((p) => {
  p.formats = p.formats.map((f) => ({ ...f, ...VERRES[f.verre] }));
  p.prix = (p.formats.find((f) => f.verre === p.verre) || p.formats[0]).prix;
});
export const plusieursVerres = (p) => (p.formats || []).length > 1;
export const formatDe = (p, v) => (p.formats || []).find((f) => f.verre === v) || null;
export const prixDe = (p, v) => formatDe(p, v)?.prix ?? p.prix;
export const montant = (n) => n.toLocaleString("fr-FR").replace(/[\u00a0\u202f]/g, " ") + " F";
// « Dès 7 000 F » : un parfum a plusieurs prix (un par verre), le plus doux d'abord
export const prixTexte = (p) => (p.surDevis ? "Prix selon la quantité" : p.prix == null ? "Prix sur demande"
  : plusieursVerres(p) ? `Dès ${montant(Math.min(...p.formats.map((f) => f.prix)))}` : montant(p.prix));

// Les bougies d'un coffret, dans l'ordre où il les range.
export const contenu = (p) => (p.trio || []).map((id) => PRODUITS.find((x) => x.id === id)).filter(Boolean);
PRODUITS.forEach((p) => Object.assign(p, MEDIAS[p.id] || {}));          // photos détourées, corps déroulé
PRODUITS.filter((p) => p.trio).forEach((p) => { p.cires = contenu(p).map((b) => b.matiere); });
// la bougie personnalisée prend le corps de son modèle, sur son étiquette VIERGE (perso.js y écrit, la 3D la lit)
PRODUITS.filter((p) => p.modele).forEach((p) => {
  const m = PRODUITS.find((x) => x.id === p.modele);
  if (m?.corps) { p.corps = { ...m.corps, cire: m.corps.vierge || m.corps.cire }; p.photos = []; p.detourees = true; }
});

// ── CE QUE LA PAGE AFFICHE, dit une seule fois ici ─────────────────────────────────────────────────────────────────
const NOMS_NOTES = [["tete", "Tête"], ["coeur", "Cœur"], ["fond", "Fond"]];
const bas = (x) => x.charAt(0).toLowerCase() + x.slice(1);
// les trois notes (le héros, la fiche détail)
export function notesDe(p) {
  if (p.trio) return contenu(p).map((b) => ["Bougie", b.nom]);
  if (p.perso) return [["Occasion", "La vôtre"], ["Texte", "Le vôtre"], ["Parfum", "Au choix"]];
  if (p.notes) return NOMS_NOTES.map(([k, n]) => [n, p.notes[k]]);
  return [["Parfum", p.senteur], ["Couleur", p.couleur], ["Verre", plusieursVerres(p) ? "Givré ou transparent" : p.verre === "givre" ? "Givré" : "Transparent"]];
}
// les deux étiquettes posées sur le produit, dans la vitrine
export function etiquettesDe(p) {
  if (p.trio) return [["Coffret", `${contenu(p).length} bougies`], ["Verres", "Givrés, couvercles en bois"]];
  if (p.perso) return [["Sur mesure", "Votre texte sur l'étiquette"], ["Parfum", "Vanille, passion ou lavande"]];
  if (p.exemple) return [["Senteur", p.senteur], [p.duree ? "Contenance · flamme" : "Contenance", p.duree ? `${p.contenance} · ${p.duree}` : p.contenance]];
  if (plusieursVerres(p)) return [["Parfum", p.senteur], ["Deux verres", "Givré ou transparent"]];
  return [["Parfum", p.senteur], ["Verre", p.contenant.replace(/^Verre /, "")]];
}
// la ligne sous le nom (fiche courte)
export function ligneDe(p) {
  if (p.trio) return contenu(p).map((b) => b.nom).join(" · ");
  if (p.perso) return "Mariage, soutenance, anniversaire, baptême…";
  if (p.exemple) return `${p.senteur} · ${p.contenance}`;
  return `Parfum ${bas(p.senteur)} · ${plusieursVerres(p) ? "verre givré ou transparent" : bas(p.contenant)}`;
}
// ce qui suit le nom dans le panier et le message WhatsApp (`v` = le verre choisi)
export function courtDe(p, v = null) {
  if (p.trio) return `${contenu(p).length} bougies`;
  if (p.perso) return "sur mesure";
  if (p.exemple) return p.contenance;
  const f = formatDe(p, v || p.verre);
  return `${bas(p.senteur)}, ${f ? f.court : bas(p.contenant)}`;
}
// les informations de la fiche détail (en plus des notes)
export function infosDe(p) {
  if (p.trio) return [["Verres", "Givrés, avec couvercle en bois"]];
  if (p.perso) return [["Contenant", p.contenant], ["Prix", "Selon le nombre de bougies"], ["Fabrication", "Au Bénin"]];
  if (p.exemple) {
    const dims = p.dims ? (p.dims.d ? `${p.dims.h} cm de haut · ${p.dims.d} cm de diamètre` : `${p.dims.h} × ${p.dims.l} cm`) : null;
    return [["Contenance", p.contenance], ["Durée de flamme", p.duree], ["Dimensions", dims]].filter(([, x]) => x);
  }
  // les deux verres se choisissent dans la fiche (son sélecteur) : ici, le verre que montrent les photos
  if (plusieursVerres(p)) return [["En photo", VERRES[p.verre]?.nom || p.contenant], ["Fabrication", "Au Bénin"]];
  return [["Contenant", p.contenant], ["Fabrication", "Au Bénin"]];
}
