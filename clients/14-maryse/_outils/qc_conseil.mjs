// Le banc de la conseillère (14/12/2026), lancé par qc.py : le garde-fou, les chemins de vente, les réponses écrites
// d'avance et la consigne du serveur, sans navigateur ni réseau.
//
//     node _outils/qc_conseil.mjs <conseil.mjs> <functions/_savoir.json>
//
// qc.py copie conseil.js en .mjs (le site n'a pas de package.json) et lit chaque ligne « OK|nom » ou « KO|nom|détail ».
import fs from "node:fs";
import { pathToFileURL } from "node:url";

const [cheminModule, cheminSavoir] = process.argv.slice(2);
const { garder, chemin, repondreLocal, consigne, accueil, fiche, calculer, identite, direct, completer, CHOIX, CHOIX_ACCUEIL } = await import(pathToFileURL(cheminModule).href);
const C = JSON.parse(fs.readFileSync(cheminSavoir, "utf8"));
const vendus = C.produits.filter((p) => !p.exemple && p.prix);
const dire = (ok, nom, detail = "") => console.log([ok ? "OK" : "KO", nom, detail.replace(/\s+/g, " ").slice(0, 300)].join("|"));

// 1. le garde-fou : chaque montant appartient à un produit nommé, rien n'est promis, aucun autre numéro
const cas = [
  ["Douce Vanille coûte 12 000 F.", true],
  ["Je vous conseille Nuit Divine, à 7000 FCFA.", true],
  ["Deux Douce Vanille font 24 000 F.", true],
  ["Douce Vanille et Nuit Divine : 19 000 F en tout.", true],
  ["Voici les prix : Douce Vanille 12 000 F, Évasion Passion 12 000 F, Nuit Divine 7 000 F, et le Coffret 3 bougies 30 600 F.", true],
  ["Nos bougies vont de 7 000 F à 12 000 F.", true],
  ["Recoupez la mèche à environ 5 mm avant chaque allumage.", true],
  ["Écrivez à Maryse au 01 66 36 44 44.", true],
  ["Voir https://exemple.com pour plus d'infos sur Douce Vanille.", true],
  ["Je vous conseille Douce Vanille — une senteur de vanille.", true],
  ["Le Coffret 3 bougies est à 25 000 F.", false],
  ["La livraison coûte 1 000 F.", false],
  ["Livraison en 48 h à Cotonou.", false],
  ["Elle brûle pendant 40 heures.", false],
  ["Profitez de -10 % ce week-end sur Douce Vanille.", false],
  ["La livraison est gratuite.", false],
  ["Appelez le 97 00 00 00 pour commander.", false],
  ["Elle coûte douze mille francs.", false],
  ["Maryse vous répond tout de suite sur WhatsApp.", false],
  ["Elle vous livre rapidement à Cotonou.", false],
  ["Vous écrivez votre texte et vous l'envoyez à Maryse. Vous voyez tout de suite le prix et le délai.", false],
];
const faux = cas.filter(([t, attendu]) => garder(t, C).ok !== attendu).map(([t]) => t);
dire(!faux.length, `le garde-fou laisse passer les vrais prix et bloque les inventions (${cas.length} cas)`, faux.join(" · "));
const nettoye = garder("Voir https://exemple.com pour plus d'infos sur Douce Vanille — une senteur.", C);
dire(nettoye.ok && !/https?:|—/.test(nettoye.texte), "le garde-fou retire les liens et les tirets longs", nettoye.texte || nettoye.raison);

// 2. les chemins de vente écrits d'avance passent eux-mêmes le garde-fou, et ne montrent que des produits vendus
const ids = [...new Set([...Object.keys(CHOIX), ...CHOIX_ACCUEIL, "evasion", "combustion", "merci", "whatsapp"])];
const recales = [], sansTexte = [], horsCatalogue = [];
for (const id of ids) {
  const r = chemin(id, C.produits);
  if (!r || !r.texte) { sansTexte.push(id); continue; }
  const g = garder(r.texte, C); if (!g.ok) recales.push(`${id} (${g.raison})`);
  for (const p of r.produits || []) if (!C.produits.find((x) => x.id === String(p).split("@")[0] && !x.exemple)) horsCatalogue.push(`${id} → ${p}`);
}
dire(!recales.length && !sansTexte.length, `les ${ids.length} chemins de vente passent le garde-fou`, [...recales, ...sansTexte].join(" · "));
dire(!horsCatalogue.length, "les chemins ne proposent que des produits vendus (jamais un exemple)", horsCatalogue.join(" · "));
const a = accueil();
dire(a.texte && (a.choix || []).length >= 4, "l'accueil propose au moins quatre choix", JSON.stringify(a.choix));
const cadeau = chemin("cadeau", C.produits);
dire((cadeau.produits || []).length >= 1, "le chemin « cadeau » montre au moins une bougie", JSON.stringify(cadeau.produits));

// 3. les réponses écrites d'avance (aperçu local, quota épuisé, réseau coupé) trouvent le bon sujet
const local = [
  ["c'est combien la bougie lavande ?", (t) => /Nuit Divine/.test(t) && /7\s?000/.test(t)],
  ["vous livrez à Calavi ?", (t) => /WhatsApp/.test(t)],
  ["je veux 50 bougies pour mon mariage", (t) => /personnalis/i.test(t)],
  ["ça brûle combien de temps ?", (t) => /m[èe]che|br[ûu]l/i.test(t)],
  ["c'est trop cher", (t) => t.length > 40],
];
const rates = local.filter(([q, bon]) => { const r = repondreLocal(q, C.produits); return !r || !bon(r.texte) || !garder(r.texte, C).ok; }).map(([q]) => q);
dire(!rates.length, `les réponses écrites d'avance trouvent le bon sujet (${local.length} questions)`, rates.join(" · "));
const fNuit = fiche("nuit-divine", C.produits);
dire(fNuit && /Nuit Divine/.test(fNuit.texte) && garder(fNuit.texte, C).ok, "la fiche d'un produit passe le garde-fou", fNuit?.texte);

// 4. la consigne du serveur : tout le catalogue vendu, et pas un roman (le quota gratuit se compte en jetons)
const s = consigne(C, "nuit-divine");
const montant = (n) => new RegExp(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "[\\s\\u00a0\\u202f.]?"));
const absents = vendus.filter((p) => !s.includes(p.nom) || !montant(p.prix).test(s));
dire(!absents.length, "la consigne porte chaque produit vendu, avec son prix", absents.map((p) => p.nom).join(", "));
dire(s.length < 8000, "la consigne reste sous 8 000 caractères (environ 100 questions gratuites par jour)", `${s.length} caractères`);

// 5. les totaux : calculés par le code, exacts, dans l'ordre du visiteur, jamais au-delà de 10 pièces
// (16/12) chaque ligne a son verre : nommé près d'elle, par son prix, ou une seule fois en fin de phrase pour toutes
const totaux = [
  ["2 Nuit Divine transparentes et 1 Douce Vanille givrée, ça fait combien ?", 26000, [["nuit-divine", 2, "clair"], ["douce-vanille", 1, "givre"]]],
  ["deux bougies transparentes de lavande et un coffret, combien ?", 44600, [["nuit-divine", 2, "clair"], ["coffret-trois-bougies", 1, null]]],
  ["Douce Vanille x3 en verre givré, quel prix ?", 36000, [["douce-vanille", 3, "givre"]]],
  ["Je prends 3 Évasion Passion transparentes, je paierai combien ?", 21000, [["evasion-passion", 3, "clair"]]],
  ["2 Nuit Divine et 1 Douce Vanille en verre transparent, combien ?", 21000, [["nuit-divine", 2, "clair"], ["douce-vanille", 1, "clair"]]],
  ["2 Douce Vanille à 7 000, ça fait combien ?", 14000, [["douce-vanille", 2, "clair"]]],
];
const fauxTotaux = totaux.filter(([q, total, ajouts]) => {
  const r = calculer(q, C.produits);
  return !r || r.total !== total || JSON.stringify((r.ajouts || []).map((a) => [a.id, a.q, a.v || null])) !== JSON.stringify(ajouts) || !garder(r.texte, C).ok;
}).map(([q]) => q);
dire(!fauxTotaux.length, `les totaux sont exacts, dans l'ordre du visiteur, et passent le garde-fou (${totaux.length} cas)`, fauxTotaux.join(" · "));
const sansCalcul = ["c'est combien la Nuit Divine ?", "je veux 50 bougies pour mon mariage", "vous avez des savons ?", "1 Douce Vanille, combien ?"]
  .filter((q) => calculer(q, C.produits));
dire(!sansCalcul.length, "aucun calcul sans quantités (une question de prix simple garde sa fiche)", sansCalcul.join(" · "));
const gros = calculer("50 Douce Vanille, ça fait combien ?", C.produits);
dire(gros && !gros.total && !/\d\s?000/.test(gros.texte) && (gros.actions || []).includes("whatsapp"),
  "au-delà de 10 pièces : aucun montant, Maryse fait le prix sur WhatsApp", gros?.texte);
const viaLocal = repondreLocal("2 Nuit Divine transparentes et 1 Douce Vanille givrée, ça fait combien ?", C.produits);
dire(viaLocal && viaLocal.total === 26000, "le repli local calcule aussi les totaux", viaLocal?.texte);
// sans verre nommé : les DEUX totaux, un bouton par verre, et aucun total unique (Maryse : la cliente choisit selon son budget)
const deux = calculer("2 Nuit Divine et 1 Douce Vanille, ça fait combien ?", C.produits);
dire(deux && !deux.total && JSON.stringify((deux.options || []).map((o) => [o.verre, o.total])) === '[["givre",36000],["clair",21000]]'
  && /36 000 F/.test(deux.texte) && /21 000 F/.test(deux.texte) && /m[êe]me/.test(deux.texte) && garder(deux.texte, C).ok,
  "sans verre nommé : les deux totaux (36 000 F givré, 21 000 F transparent), un bouton par verre", deux?.texte);
const moitie = calculer("2 Douce Vanille givrées et 1 Nuit Divine, combien ?", C.produits);
dire(moitie && JSON.stringify((moitie.options || []).map((o) => [o.verre, o.total, o.ajouts.map((a) => a.v)])) === '[["givre",36000,["givre","givre"]],["clair",31000,["givre","clair"]]]'
  && garder(moitie.texte, C).ok, "un verre nommé au milieu ne vaut que pour sa ligne : la Nuit Divine garde ses deux prix", moitie?.texte);

// 6. qui elle est (jamais laissé à l'IA) et l'intention d'achat, par le code
const qui = ["Vous êtes un robot ?", "Êtes-vous Maryse ?", "c'est une IA ?", "tu es humain ?"].filter((q) => !/pas une personne/.test(identite(q)?.texte || ""));
const pasQui = ["c'est Maryse qui livre ?", "Maryse fait des savons ?", "une personnalisée pour mon mariage"].filter((q) => identite(q));
dire(!qui.length && !pasQui.length, "« Vous êtes un robot ? » : une réponse franche, écrite d'avance (et seulement à cette question)", [...qui, ...pasQui].join(" · "));
const achat = direct("Je prends la Douce Vanille", C.produits);
dire(achat && JSON.stringify(achat.produits) === '["douce-vanille"]' && !achat.ajouts && garder(achat.texte, C).ok
  && /12 000 F/.test(achat.texte) && /7 000 F/.test(achat.texte),
  "« Je prends la Douce Vanille » : ses deux verres et leurs prix, sa fiche et ses boutons Ajouter, tout de suite", achat?.texte);
const achatVerre = direct("Je prends la Douce Vanille transparente", C.produits);
dire(achatVerre && JSON.stringify(achatVerre.produits) === '["douce-vanille@clair"]' && /7 000 F/.test(achatVerre.texte) && !/12 000/.test(achatVerre.texte)
  && garder(achatVerre.texte, C).ok, "« Je prends la Douce Vanille transparente » : ce verre-là, à son prix, mis en avant", achatVerre?.texte);
const pasAchat = ["je veux savoir le prix de la Nuit Divine", "je veux un cadeau pour ma mère", "Je veux Douce Vanille ou Nuit Divine, laquelle ?"]
  .filter((q) => direct(q, C.produits));
dire(!pasAchat.length, "une simple question ou un choix à faire restent à la conversation", pasAchat.join(" · "));
const trois = direct("Je prends 3 Douce Vanille", C.produits);
dire(trois && JSON.stringify((trois.options || []).map((o) => [o.total, o.ajouts[0].q])) === "[[36000,3],[21000,3]]",
  "« Je prends 3 Douce Vanille » : un total par verre, et un bouton par verre pour tout mettre dans la commande", trois?.texte);

// 7. LA RÈGLE DE MARYSE (16/12) : un parfum conseillé ou demandé arrive TOUJOURS avec ses verres et leurs prix, puis
// « même parfum, même expérience » ; les autres parfums ne viennent qu'ensuite
const parfums = C.produits.filter((p) => !p.exemple && (p.formats || []).length > 1);
const ecrit = (n) => new RegExp(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, "[\\s\\u00a0\\u202f]?") + "\\s?F");
const presente = (r, p) => r && r.texte && p.formats.every((f) => ecrit(f.prix).test(r.texte)) && /m[êe]me parfum|parfum est le m[êe]me/i.test(r.texte)
  && /contenant/.test(r.texte) && garder(r.texte, C).ok;
const sansVerres = [];
for (const p of parfums) if (!presente(fiche(p.id, C.produits), p)) sansVerres.push(`fiche ${p.nom}`);
for (const [id, pid] of [["detente", "douce-vanille"], ["sommeil", "nuit-divine"], ["evasion", "evasion-passion"]]) {
  const r = chemin(id, C.produits), p = parfums.find((x) => x.id === pid);
  if (p && (!presente(r, p) || !(r.choix || []).includes("autres") || parfums.some((x) => x.id !== pid && r.texte.includes(x.nom)))) sansVerres.push(id);
}
dire(parfums.length >= 3 && !sansVerres.length, `chaque parfum conseillé arrive avec ses verres, leurs prix et « même parfum », sans autre parfum (${parfums.length} parfums)`, sansVerres.join(" · "));
const fatigue = repondreLocal("J'ai passé une journée fatigante et je voudrais une bougie pour passer une soirée relaxante", C.produits);
dire(presente(fatigue, parfums.find((p) => p.id === "douce-vanille")) && JSON.stringify(fatigue.produits) === '["douce-vanille"]',
  "l'exemple de Maryse : « journée fatigante, soirée relaxante » → Douce Vanille, givré 12 000 F et transparent 7 000 F", fatigue?.texte);
const cher = repondreLocal("c'est trop cher", C.produits, { produit: "douce-vanille" });
dire(cher && JSON.stringify(cher.produits) === '["douce-vanille@clair"]' && /7 000 F/.test(cher.texte) && /m[êe]me parfum/.test(cher.texte) && garder(cher.texte, C).ok,
  "« trop cher » : le MÊME parfum en verre transparent d'abord (même parfum, même expérience)", cher?.texte);
const autres = chemin("autres", C.produits, { produit: "douce-vanille" });
dire(autres && !(autres.produits || []).includes("douce-vanille") && ["evasion-passion", "nuit-divine"].every((x) => autres.produits.includes(x)) && garder(autres.texte, C).ok,
  "« D'autres parfums » : les autres, après celui dont on parlait", JSON.stringify(autres?.produits));
const complete = completer("Je vous conseille Douce Vanille, à 12 000 F.", C.produits);
dire(/7 000 F/.test(complete) && /12 000 F/.test(complete) && garder(complete, C).ok && completer("Douce Vanille : 12 000 F en verre givré, 7 000 F en verre transparent.", C.produits).length < 80,
  "une réponse de l'IA qui tait un verre est complétée par le code (et une réponse complète reste telle quelle)", complete);
const avantQuestion = completer("Je vous conseille Douce Vanille, à 12 000 F. Voulez-vous la voir dans la vitrine ?", C.produits);
dire(/7 000 F[^?]*Voulez-vous la voir dans la vitrine \?$/.test(avantQuestion) && garder(avantQuestion, C).ok,
  "le complément se place AVANT la question finale (la réponse finit toujours par sa question)", avantQuestion);
const cherIA = "Douce Vanille existe aussi en verre transparent, à 7 000 F. C'est le même parfum, avec la même expérience et les mêmes effets.";
const cherIA2 = "Douce Vanille existe aussi en verre transparent, à 7 000 F. Le parfum est le même, avec la même expérience et les mêmes effets : seul le contenant change. Voudriez-vous la voir ?";
const cherIA3 = "Douce Vanille existe en verre transparent, à 7 000 F. C'est le même parfum, avec la même expérience et les mêmes effets : seul le contenant change.";
dire(completer(cherIA, C.produits) === cherIA && completer(cherIA2, C.produits) === cherIA2 && completer(cherIA3, C.produits) === cherIA3, "« trop cher » : la réponse qui propose le même parfum en verre transparent n'est pas surchargée du prix trop élevé", "");
const fatigueIA = consigne(C, null);
dire(/soir[ée]e relaxante[^.]*: Douce Vanille/.test(fatigueIA), "la consigne dit à l'IA : soirée relaxante après une journée fatigante → Douce Vanille (l'exemple de Maryse)", "");
const verresGarde = [
  ["Douce Vanille en verre transparent coûte 12 000 F.", false],
  ["En verre transparent, c'est 12 000 F.", false],
  ["Évasion Passion en verre transparent : 7 000 F.", true],
  ["Nuit Divine en verre givré avec couvercle en bois : 12 000 F.", true],
  ["Le Coffret 3 bougies, en verre givré avec couvercle en bois, coûte 30 600 F.", true],
];
const fauxVerres = verresGarde.filter(([x, attendu]) => garder(x, C).ok !== attendu).map(([x]) => x);
dire(!fauxVerres.length, `le garde-fou attache chaque prix à SON verre (${verresGarde.length} cas)`, fauxVerres.join(" · "));
const lesPrix = chemin("prix", C.produits);
dire(parfums.every((p) => p.formats.every((f) => ecrit(f.prix).test(lesPrix.texte))) && /contenant/.test(lesPrix.texte) && garder(lesPrix.texte, C).ok,
  "« Les prix » : chaque verre et son prix, et ce qui change (le contenant)", lesPrix.texte);
const consigneVerres = consigne(C, null);
dire(/D'ABORD/.test(consigneVerres) && /seuls le contenant et la pr[ée]sentation/.test(consigneVerres) && parfums.every((p) => p.formats.every((f) => ecrit(f.prix).test(consigneVerres))),
  "la consigne de l'IA porte la règle de Maryse et le prix de chaque verre", `${consigneVerres.length} caractères`);
