// LA CONSEILLÈRE DE MARYSE · ce qu'elle sait EN PLUS du catalogue, ses chemins de vente, ses réponses écrites d'avance,
// la consigne de l'IA et le GARDE-FOU qui relit chaque réponse de l'IA avant qu'elle soit montrée (14/12/2026).
//
// ⛔ Aucun produit et aucun prix ici : ils viennent de catalogue.js, LU par la page (qui passe PRODUITS) et par la
//    fonction serveur (functions/_savoir.json, extrait par `python _outils/savoir.py`, que lance `distribuer.py`).
// ⛔ Rien d'inventé : ce qu'on ne sait pas encore est dans SAVOIR.inconnu, et la conseillère renvoie alors vers Maryse.
// ⛔ Une consigne n'est pas un contrôle : l'IA peut inventer un prix ou un délai malgré tout. `garder()` le bloque.
// Ce fichier n'importe rien : la fonction serveur (functions/api/conseillere.js) l'embarque tel quel.
//
// LA RÈGLE DE MARYSE (16/12/2026) : chaque parfum existe en verre givré avec couvercle en bois ET en verre transparent,
// « le même parfum, la même expérience, les mêmes effets recherchés ; la différence se situe essentiellement au niveau du
// contenant et de la présentation ». Quand un parfum est conseillé ou demandé, la conseillère présente D'ABORD ses verres
// avec leurs prix, pour que la cliente choisisse selon son budget, et ne propose un autre parfum qu'ensuite. Le code le
// garantit partout où il écrit (chemins, fiches, totaux, « trop cher ») ; pour l'IA, `completer()` ajoute les verres qu'elle
// aurait tus, et la fenêtre montre toujours les deux verres sous la fiche d'un parfum.

export const SAVOIR = {
  signature: "Les douceurs d'intérieur",
  maison: [
    "MARYSE est une marque de Cotonou, au Bénin, dédiée au bien-être, aux senteurs et à l'art de vivre.",
    "Sa signature : « Les douceurs d'intérieur ».",
    "Elle propose des bougies parfumées, des savons décoratifs et des parfums soigneusement sélectionnés et conditionnés, pour se faire plaisir ou pour offrir.",
    "Ce qui compte pour elle : l'élégance, la douceur, le plaisir des senteurs et le soin apporté aux détails, avec une marque moderne et accessible.",
    "Le coffret réunit ses trois bougies, en verre givré avec couvercle en bois, dans une boîte blanche.",
    "Les savons et les parfums arrivent bientôt sur le catalogue : ceux qu'on y voit aujourd'hui sont des exemples, pas encore ses produits.",
  ],
  commander: [
    "On touche « Ajouter » sous la bougie choisie : elle va dans « Ma commande », le sac en haut à droite de la page.",
    "Dans « Ma commande », on remplit sa fiche : prénom, téléphone, adresse de livraison, et la date souhaitée si on veut. On peut cocher « C'est un cadeau » pour l'emballage cadeau, avec un petit mot à glisser.",
    "La commande part toute prête sur le WhatsApp de Maryse. Rien n'est payé sur le site : Maryse répond sur WhatsApp pour la livraison et le paiement.",
  ],
  perso: [
    "La bougie personnalisée : le pot de la Douce Vanille, en verre givré avec couvercle en bois, avec le texte du client sur l'étiquette (prénoms, date, message).",
    "Pour un mariage, une soutenance, un anniversaire ou une autre occasion, par exemple en cadeau pour les invités.",
    "Sur le site, on touche « Personnaliser ma bougie », on choisit l'occasion, on écrit son texte et on le voit s'écrire sur la bougie dessinée, puis on envoie sa demande à Maryse sur WhatsApp avec le nombre de bougies.",
    "Le prix dépend du nombre de bougies : c'est Maryse qui le donne, avec le délai, quand elle reçoit la demande. Le site n'affiche ni prix ni délai.",
  ],
  // ce que personne ne nous a encore dit : jamais inventé, toujours renvoyé vers Maryse
  inconnu: [
    "les délais de fabrication et de livraison", "les quartiers livrés et les frais de livraison",
    "l'adresse d'une boutique ou d'un point de retrait", "les moyens de paiement",
    "la contenance, la durée de combustion et les dimensions des bougies", "la composition de la cire",
    "le prix des bougies personnalisées et le minimum à commander", "le stock", "toute promotion ou réduction",
    "les savons et les parfums disponibles aujourd'hui, et leurs prix", "les réseaux sociaux de Maryse",
  ],
  // valables pour toute bougie parfumée : des gestes, pas une promesse sur les siennes
  soins: [
    "La première fois, laissez la cire fondre jusqu'aux bords avant d'éteindre : la bougie brûlera ensuite de façon régulière.",
    "Avant chaque allumage, recoupez la mèche à environ 5 mm : la flamme reste belle et ne fume pas.",
    "Ne laissez jamais une bougie allumée sans surveillance, et posez-la sur une surface stable, loin des courants d'air, des rideaux, des enfants et des animaux.",
    "Quand elle ne brûle pas, remettez son couvercle s'il y en a un : la cire garde sa senteur et reste propre.",
  ],
};

// Les boutons de réponse rapide (les chemins de vente) : ils répondent TOUT DE SUITE, sans réseau.
export const CHOIX = {
  cadeau: "Offrir un cadeau", detente: "Me détendre", sommeil: "Mieux dormir", evasion: "Une senteur fruitée",
  evenement: "Un mariage, une soutenance", prix: "Les prix", commander: "Comment commander ?",
  livraison: "Livraison et paiement", maison: "Qui est Maryse ?", soins: "Bien utiliser ma bougie",
  whatsapp: "Parler à Maryse", autres: "D'autres parfums", verres: "Givré ou transparent ?",
};
export const CHOIX_ACCUEIL = ["cadeau", "detente", "sommeil", "evenement", "prix", "commander"];

// ── outils ─────────────────────────────────────────────────────────────────────────────────────────────────────────
export const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/[’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
export const fmtPrix = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " F";
const parId = (produits) => Object.fromEntries(produits.map((p) => [p.id, p]));
const vendus = (produits) => produits.filter((p) => !p.exemple);
const bas = (s) => String(s || "").charAt(0).toLowerCase() + String(s || "").slice(1);
const et = (l, mot = "et") => (l.length > 1 ? `${l.slice(0, -1).join(", ")} ${mot} ${l[l.length - 1]}` : l[0] || "");

// ── LES VERRES d'un parfum (catalogue.js : `formats`, givré d'abord) ─────────────────────────────────────────────────
export const plusieursVerres = (p) => !!p && (p.formats || []).length > 1;
const formatDe = (p, v) => (p && p.formats || []).find((f) => f.verre === v) || null;
const prixDe = (p) => (plusieursVerres(p) ? p.formats.map((f) => f.prix) : p.prix != null ? [p.prix] : []);
const NOMBRE = { 2: "deux", 3: "trois", 4: "quatre" };
// « en verre givré avec couvercle en bois, à 12 000 F, ou en verre transparent, à 7 000 F »
export const enVerres = (p) => p.formats.map((f) => `en ${bas(f.nom)}, à ${fmtPrix(f.prix)}`).join(", ou ");
export const MEME = "Le parfum est le même, l'expérience et les effets aussi : seuls le contenant et la présentation changent.";
// la présentation complète, telle que Maryse la veut : les verres, leurs prix, puis « même parfum »
export const verresDe = (p, sujet = p.nom) => (plusieursVerres(p)
  ? `${sujet} existe en ${NOMBRE[p.formats.length] || p.formats.length} formats : ${enVerres(p)}. ${MEME}` : "");
// des parfums aux mêmes verres et aux mêmes prix se présentent en une phrase
const memesVerres = (liste) => liste.length > 0 && liste.every((p) => plusieursVerres(p)
  && JSON.stringify(p.formats.map((f) => [f.verre, f.prix])) === JSON.stringify(liste[0].formats.map((f) => [f.verre, f.prix])));
// le verre que nomme un bout de texte normé : par ses mots (« givrée », « couvercle », « transparente ») ou par son prix
const MOTS_VERRE = {
  givre: /(?:^| )(?:givre|givree|givres|givrees|couvercles?)(?= |$)/,
  clair: /(?:^| )(?:transparent|transparente|transparents|transparentes|verres? clairs?)(?= |$)/,
};
const versDits = (texteNorme) => Object.keys(MOTS_VERRE).filter((v) => MOTS_VERRE[v].test(texteNorme));
function verreNomme(texteNorme, p) {
  const dits = versDits(texteNorme).filter((v) => formatDe(p, v));
  if (dits.length === 1) return dits[0];
  if (dits.length > 1) return null;
  for (const m of texteNorme.matchAll(/(\d{1,3}(?: \d{3})+|\d{4,})/g)) {         // « la Douce Vanille à 7 000 »
    const f = (p.formats || []).find((x) => x.prix === +m[1].replace(/ /g, ""));
    if (f) return f.verre;
  }
  return null;
}

// les noms par lesquels un visiteur ou l'IA désigne un produit (le nom d'abord, puis sa senteur ou sa forme)
function appellations(p) {
  const a = [norm(p.nom)];
  if (p.surDevis || p.perso) a.push("personnalise", "personnalisee", "personnalisees", "personnalises");
  else if (p.forme === "coffret") a.push("coffret");
  else if (p.senteur) a.push(norm(p.senteur).replace(/^fruits? de /, ""));
  return a;
}
const nomme = (texteNorme, p) => appellations(p).some((m) => (" " + texteNorme + " ").includes(" " + m + " ")
  || (m.length > 6 && texteNorme.includes(m)));

// les produits cités dans un texte, dans l'ordre où ils apparaissent (trois au plus), sans les exemples
export function citer(texte, produits) {
  const t = norm(texte);
  return vendus(produits).map((p) => ({ p, i: Math.min(...appellations(p).map((m) => { const k = t.indexOf(m); return k < 0 ? Infinity : k; })) }))
    .filter((x) => x.i < Infinity).sort((a, b) => a.i - b.i).slice(0, 3).map((x) => x.p.id);
}

// ── qui elle est : jamais laissé à l'IA (Mistral a répondu « Non, je suis une assistante virtuelle » à « Vous êtes un robot ? »)
const IDENTITE = [
  / (?:tu es|t es|vous etes|es tu|etes vous|est ce que tu es|est ce que vous etes) (?:un |une |la |l )?(?:vrai |vraie )?(?:robot|bot|chatbot|ia|intelligence artificielle|humain|humaine|personne|machine|programme|maryse)\b/,
  / c est (?:un |une )(?:robot|bot|chatbot|ia|machine|programme|vraie personne)\b/,
  /^ ?(?:un |une )?(?:robot|bot|chatbot|ia|humain) ?$/,
];
export function identite(question) {
  const t = " " + norm(question) + " ";
  if (!IDENTITE.some((r) => r.test(t))) return null;
  return { texte: "Je suis l'assistante virtuelle de MARYSE : un programme, pas une personne. Mes réponses viennent de son catalogue, et c'est Maryse elle-même qui confirme chaque commande sur WhatsApp.",
    produits: [], actions: ["whatsapp"], choix: ["cadeau", "prix"] };
}
// la réponse directe, par le code, avant toute IA : qui elle est, puis un total ou une intention d'achat
export const direct = (question, produits) => identite(question) || calculer(question, produits);

// ── un TOTAL, calculé par le code (jamais par l'IA) : « 2 Nuit Divine et 1 Douce Vanille, ça fait combien ? » ────────
// Seulement quand le visiteur donne des quantités ET demande un prix. Au-delà de 10 pièces en tout, c'est Maryse qui
// fait le prix : ses prix par quantité ne sont pas encore connus.
// LES VERRES (16/12) : chaque ligne prend le verre que le visiteur nomme près d'elle (« 2 Douce Vanille givrées »,
// « 1 Nuit Divine à 7 000 ») ; un seul verre nommé dans toute la phrase vaut pour toutes (« 2 vanille et 1 lavande en verre
// transparent »). S'il en reste sans verre : les DEUX totaux, et un bouton par verre (Maryse : « laisser le client choisir
// selon son budget »).
const NOMBRES = { un: 1, une: 1, deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
export const QUANTITE_MAX = 10;
const PRIX_MOTS = / (combien|total|ca fait|ca ferait|ca revient|prix|coute|coutent|couteront|somme|montant|payer|paierai|payerai) /;
const ACHAT_MOTS = / (je prends|je prendrai|je vais prendre|je veux|je voudrais|j aimerais|je commande|je vais commander|j achete|je vais acheter|mettez moi|mets moi|ajoutez moi|ajoute moi|donnez moi) /;
const PAS_ACHAT = / (savoir|connaitre|comprendre|une info|des infos|renseign|offrir|un cadeau) /;
const MOT_VERRE = "(?:(?:en )?(?:verres? )?(?:givres?|givrees?|transparents?|transparentes?) )?";
const enLigne = (l) => {
  const f = formatDe(l.p, l.v);
  return `${l.q} ${l.p.nom}${f ? ` en ${bas(f.nom)}` : ""} à ${fmtPrix(f ? f.prix : l.p.prix)}${l.q > 1 ? " pièce" : ""}`;
};
export function calculer(question, produits) {
  const t = " " + norm(question) + " ";
  const prix = PRIX_MOTS.test(t), achat = ACHAT_MOTS.test(t) && !PAS_ACHAT.test(t);
  if (!prix && !achat) return null;
  const N = `(\\d{1,4}|${Object.keys(NOMBRES).join("|")})`;
  const lignes = [];
  for (const p of vendus(produits)) {
    if (p.prix == null || p.surDevis || p.perso) continue;
    let q = 0, pos = Infinity;
    for (const m of appellations(p)) {
      // « 2 nuit divine », « deux bougies transparentes de lavande », « 3 coffrets », « nuit divine x2 »
      const avant = t.match(new RegExp(` ${N} (?:fois |x )?(?:bougies? |coffrets? |pots? )?${MOT_VERRE}(?:de |d )?(?:la |le |les )?${m}s? `));
      const apres = t.match(new RegExp(` ${m}s? x ?(\\d{1,4}) `));
      const n = avant ? avant[1] : apres ? apres[1] : null;
      if (n) { q = Math.max(q, NOMBRES[n] || parseInt(n, 10) || 0); pos = Math.min(pos, (avant || apres).index); }
    }
    if (q > 0) lignes.push({ p, q, pos });
  }
  lignes.sort((a, b) => a.pos - b.pos);      // dans l'ordre où le visiteur les cite
  // le verre de chaque ligne : les mots qui la suivent, jusqu'au produit suivant ; puis un verre seul pour toute la phrase
  const dits = versDits(t);
  lignes.forEach((l, i) => {
    l.v = plusieursVerres(l.p) ? verreNomme(t.slice(l.pos, i + 1 < lignes.length ? lignes[i + 1].pos : t.length), l.p) : null;
  });
  // « 2 vanille et 1 lavande en verre transparent » : un seul verre nommé, EN FIN de phrase, vaut pour toutes ; nommé au
  // milieu (« 2 vanille givrées et 1 lavande »), il ne vaut que pour la sienne, et la lavande garde ses deux prix
  const derniere = lignes[lignes.length - 1];
  if (derniere && dits.length === 1 && derniere.v === dits[0])
    lignes.forEach((l) => { if (plusieursVerres(l.p) && !l.v && formatDe(l.p, dits[0])) l.v = dits[0]; });
  // « je prends la Douce Vanille » : un seul produit, sans quantité ; une simple question de prix garde sa fiche
  if (!lignes.length || (lignes.length === 1 && lignes[0].q === 1)) {
    if (!achat) return null;
    const P = parId(produits);
    const cites = lignes.length ? [lignes[0].p.id] : citer(question, produits).filter((id) => P[id].prix != null && !P[id].surDevis && !P[id].perso);
    if (cites.length !== 1) return null;
    const p = P[cites[0]];
    if (plusieursVerres(p)) {
      const v = (lignes[0] && lignes[0].v) || verreNomme(t, p), f = formatDe(p, v);
      if (f) return { texte: `Très bon choix : ${p.nom} en ${bas(f.nom)}, à ${fmtPrix(f.prix)}. Touchez « Ajouter » juste en dessous, et c'est dans votre commande.`,
        produits: [`${p.id}@${f.verre}`], actions: [], choix: ["cadeau", "livraison"] };
      return { texte: `Très bon choix : ${p.nom}. ${verresDe(p, "Elle")} Choisissez votre verre juste en dessous : « Ajouter » le met dans votre commande.`,
        produits: [p.id], actions: [], choix: ["cadeau", "livraison"] };
    }
    return { texte: `Très bon choix : ${p.nom}, à ${fmtPrix(p.prix)}. Touchez « Ajouter » sur sa fiche, juste en dessous, et c'est dans votre commande.`,
      produits: [p.id], actions: [], choix: ["cadeau", "livraison"] };
  }
  const pieces = lignes.reduce((s, l) => s + l.q, 0);
  if (pieces > QUANTITE_MAX) return { texte: `Pour ${pieces} pièces, c'est Maryse qui vous fait le prix, selon la quantité. Écrivez-lui sur WhatsApp : votre question part toute prête.`,
    produits: [], actions: ["whatsapp"], choix: ["evenement"] };
  const prixLigne = (l, v) => { const f = formatDe(l.p, v); return f ? f.prix : l.p.prix; };
  const ajoutsPour = (v) => lignes.map((l) => ({ id: l.p.id, q: l.q, ...(l.v || (v && formatDe(l.p, v)) ? { v: l.v || v } : {}) }));
  const sans = lignes.filter((l) => plusieursVerres(l.p) && !l.v);
  if (!sans.length) {
    const total = lignes.reduce((s, l) => s + l.q * prixLigne(l, l.v), 0);
    return { texte: `${et(lignes.map(enLigne))} : cela fait ${fmtPrix(total)} en tout. La livraison se voit avec Maryse sur WhatsApp. Je les mets dans votre commande ?`,
      produits: [], actions: [], choix: ["livraison", "cadeau"], ajouts: ajoutsPour(null), total };
  }
  // des parfums sans verre choisi : un total par verre, le même parfum dans les deux
  const verres = sans[0].p.formats.map((f) => f.verre).filter((v) => sans.every((l) => formatDe(l.p, v)));
  const options = verres.map((v) => ({ verre: v, bref: formatDe(sans[0].p, v).bref,
    total: lignes.reduce((s, l) => s + l.q * prixLigne(l, l.v || v), 0), ajouts: ajoutsPour(v) }));
  const liste = et(lignes.map((l) => { const f = formatDe(l.p, l.v); return `${l.q} ${l.p.nom}${f ? ` en ${bas(f.nom)}` : ""}`; }));
  const qui = sans.length === lignes.length ? "" : `avec ${sans.length > 1 || sans[0].q > 1 ? "les" : "la"} ${et([...new Set(sans.map((l) => l.p.nom))])} `;
  const parVerre = options.map((o, i) => `${i ? "" : qui}en ${bas(formatDe(sans[0].p, o.verre).nom)}, ${i ? "" : "cela fait "}${fmtPrix(o.total)}${i ? "" : " en tout"}`);
  return { texte: `${liste} : ${parVerre.join(" ; ")}. ${MEME} La livraison se voit avec Maryse sur WhatsApp. Lequel préférez-vous ?`,
    produits: [], actions: [], choix: ["livraison", "cadeau"], options };
}

// les boutons qu'une réponse appelle
export function actionsDe(texte) {
  const t = norm(texte), a = [];
  if (/personnalis/.test(t)) a.push("perso");
  if (/ma commande|ajouter|commander/.test(t)) a.push("commande");
  if (/whatsapp|ecrivez lui|ecrivez a maryse|maryse vous repond|maryse vous le|maryse vous la/.test(t)) a.push("whatsapp");
  return a;
}

// ── les réponses écrites d'avance (les boutons, et le repli quand l'IA ne répond pas) ─────────────────────────────
export function salut(heure = new Date().getHours()) { return heure >= 5 && heure < 18 ? "Bonjour" : "Bonsoir"; }

export function accueil(heure) {
  return { texte: `${salut(heure)}, je suis la conseillère de MARYSE. Je vous aide à choisir une bougie, à préparer un cadeau ou une commande pour un événement. Que cherchez-vous ?`,
    produits: [], actions: [], choix: CHOIX_ACCUEIL };
}

export function chemin(id, produits, ctx = {}) {
  const rep = cheminBrut(id, produits, ctx || {});
  return rep && rep.texte ? rep : passerLaMain();
}
function cheminBrut(id, produits, ctx) {
  const P = parId(produits), v = vendus(produits);
  const avecPrix = v.filter((p) => p.prix != null && !p.surDevis);
  const parfums = avecPrix.filter(plusieursVerres);
  const moinsCher = avecPrix.reduce((m, p) => (!m || p.prix < m.prix ? p : m), null);
  const enTete = ctx.produit && P[ctx.produit] && !P[ctx.produit].exemple ? P[ctx.produit] : null;   // le parfum dont on parle
  // un parfum conseillé : sa phrase, sa senteur, PUIS ses verres et leurs prix (Maryse, 16/12)
  const conseil = (p, debut) => p ? `${debut} ${p.nom} : « ${p.phrase} »${p.senteur ? ` ${p.forme === "coffret" ? "Ses senteurs" : "Sa senteur"} : ${p.senteur.toLowerCase()}.` : ""} ${plusieursVerres(p) ? `${verresDe(p, "Elle")} Lequel vous convient ?` : p.prix != null ? `${p.nom} coûte ${fmtPrix(p.prix)}.` : ""}`.replace(/\s+/g, " ").trim() : "";
  const r = (texte, produitsIds = [], actions = [], choix = []) => ({ texte, produits: produitsIds.filter((x) => P[String(x).split("@")[0]]), actions, choix });
  switch (id) {
    case "cadeau": {
      const c = P["coffret-trois-bougies"], d = P["douce-vanille"];
      if (!c || !d || c.prix == null || d.prix == null) return chemin("prix", produits);
      const une = plusieursVerres(d) ? `${enVerres(d)}, avec le même parfum` : `à ${fmtPrix(d.prix)}`;
      return r(`Pour offrir, le plus beau choix est le ${c.nom} : ${(c.trio || []).map((x) => P[x]?.nom).filter(Boolean).join(", ")}, dans une boîte blanche. « ${c.phrase} » Le ${c.nom} coûte ${fmtPrix(c.prix)}. Pour une seule bougie, ${d.nom} est une valeur sûre, ${une}. À la commande, cochez « C'est un cadeau » pour l'emballage cadeau et votre petit mot.`,
        [c.id, d.id], ["commande"], ["evenement", "commander"]);
    }
    case "detente": return r(conseil(P["douce-vanille"], "Pour vous détendre, je vous conseille"), ["douce-vanille"], [], ["autres", "commander"]);
    case "sommeil": {
      const n = P["nuit-divine"];
      return r(`${conseil(n, "Pour vos soirées, je vous conseille")}${n && !plusieursVerres(n) && moinsCher && moinsCher.id === n.id ? " C'est aussi la plus accessible de la maison." : ""}`, ["nuit-divine"], [], ["autres", "commander"]);
    }
    case "evasion": return r(conseil(P["evasion-passion"], "Pour une senteur fruitée qui fait voyager, je vous conseille"), ["evasion-passion"], [], ["autres", "commander"]);
    case "autres": {
      // APRÈS les verres du parfum conseillé (Maryse : « avant de lui proposer éventuellement d'autres parfums »)
      const liste = avecPrix.filter((p) => !p.trio && !p.perso && (!enTete || p.id !== enTete.id));
      if (!liste.length) return chemin("prix", produits);
      const presentes = liste.map((p) => `${p.nom}, ${bas(p.senteur)} : « ${p.phrase} »`).join(" ");
      const verres = memesVerres(liste) ? ` ${liste.length > 1 ? "Chacune existe" : "Elle existe"} aussi en ${NOMBRE[liste[0].formats.length] || ""} formats : ${enVerres(liste[0])}.`
        : liste.map((p) => (plusieursVerres(p) ? ` ${verresDe(p).split(". ")[0]}.` : ` ${p.nom} coûte ${fmtPrix(p.prix)}.`)).join("");
      return r(`${enTete ? "Voici les autres parfums de Maryse." : "Voici les parfums de Maryse."} ${presentes}${verres}`.replace(/\s+/g, " ").trim(),
        liste.map((p) => p.id), [], ["cadeau", "commander"]);
    }
    case "verres": {
      if (plusieursVerres(enTete)) return r(`${verresDe(enTete)} Lequel vous convient ?`, [enTete.id], [], ["autres", "commander"]);
      if (!parfums.length) return chemin("prix", produits);
      const texte = memesVerres(parfums) ? `Chaque parfum existe en ${NOMBRE[parfums[0].formats.length] || ""} formats : ${enVerres(parfums[0])}. ${MEME} Choisissez simplement selon votre budget.`
        : `${parfums.map((p) => verresDe(p).split(". ")[0] + ".").join(" ")} ${MEME}`;
      return r(texte.replace(/\s+/g, " "), [], [], ["detente", "sommeil", "evasion"]);
    }
    case "evenement": {
      const b = P["bougie-personnalisee"];
      return r(`Pour un mariage, une soutenance ou un anniversaire, Maryse fait des bougies personnalisées : ${SAVOIR.perso[0].replace(/^La bougie personnalisée : /, "")} Touchez « Personnaliser ma bougie » : vous écrivez votre texte, vous le voyez tout de suite sur la bougie, puis vous envoyez votre demande à Maryse avec le nombre de bougies. Le prix dépend du nombre : c'est elle qui vous le donne.`,
        b ? [b.id] : [], ["perso"], ["prix", "whatsapp"]);
    }
    case "prix": {
      // chaque parfum, avec ses verres ; puis le coffret ; puis la personnalisée
      const autres = avecPrix.filter((p) => !plusieursVerres(p));
      const deParfums = !parfums.length ? "" : memesVerres(parfums)
        ? `${et(parfums.map((p) => `${p.nom} (${bas(p.senteur)})`))} existent chacune en ${NOMBRE[parfums[0].formats.length] || ""} formats : ${enVerres(parfums[0])}. ${MEME}`
        : `${parfums.map((p) => verresDe(p).split(". ")[0] + ".").join(" ")} ${MEME}`;
      const perso = v.find((p) => p.surDevis);
      return r(`${deParfums} ${autres.map((p) => `Le ${p.nom} coûte ${fmtPrix(p.prix)}.`).join(" ")}${perso ? ` La ${perso.nom.toLowerCase()} a un prix selon le nombre de bougies, que Maryse vous donne.` : ""}`.replace(/\s+/g, " ").trim(),
        [], [], ["cadeau", "detente", "sommeil"]);
    }
    case "cher": {
      // d'abord LE MÊME PARFUM dans son verre le plus doux (Maryse : plusieurs gammes de prix pour un même parfum)
      if (plusieursVerres(enTete)) {
        const doux = enTete.formats.reduce((m, f) => (f.prix < m.prix ? f : m));
        return r(`Je vous comprends. ${enTete.nom} existe aussi en ${bas(doux.nom)}, à ${fmtPrix(doux.prix)} : c'est exactement le même parfum, avec la même expérience et les mêmes effets. Seuls le contenant et la présentation changent.`,
          [`${enTete.id}@${doux.verre}`], [], ["autres", "commander"]);
      }
      if (memesVerres(parfums)) {
        const doux = parfums[0].formats.reduce((m, f) => (f.prix < m.prix ? f : m));
        const autre = parfums[0].formats.filter((f) => f !== doux).map((f) => `${fmtPrix(f.prix)} en ${bas(f.nom)}`);
        return r(`Je vous comprends. Chaque parfum de Maryse existe aussi en ${bas(doux.nom)}, à ${fmtPrix(doux.prix)}, au lieu de ${et(autre, "ou")}. ${MEME} Ses bougies sont fabriquées au Bénin, chacune avec sa senteur et la phrase de son étiquette.`,
          parfums.map((p) => `${p.id}@${doux.verre}`), [], ["detente", "sommeil", "evasion"]);
      }
      const n = moinsCher;
      if (!n) return passerLaMain();
      return r(`Je vous comprends. Les bougies de Maryse sont fabriquées au Bénin, chacune avec sa senteur et la phrase de son étiquette. Pour découvrir la maison en douceur, ${n.nom} est à ${fmtPrix(n.prix)} : « ${n.phrase} »`, [n.id], [], ["cadeau", "commander"]);
    }
    case "commander": return r(`C'est simple. ${SAVOIR.commander.join(" ")}`, [], ["commande"], ["livraison", "prix"]);
    case "combustion": return r(`La durée de combustion de ses bougies, c'est Maryse qui vous la donne : écrivez-lui sur WhatsApp. Un geste qui aide toute bougie à durer : ${SAVOIR.soins[0].charAt(0).toLowerCase()}${SAVOIR.soins[0].slice(1)}`, [], ["whatsapp"], ["soins", "prix"]);
    case "livraison": return r("Pour la livraison, les délais et le paiement, c'est Maryse qui vous répond directement sur WhatsApp, selon votre quartier et votre commande. Vous pouvez déjà préparer votre commande ici : elle lui arrivera toute prête.", [], ["whatsapp", "commande"], ["commander"]);
    case "savons": return r("Maryse fait aussi des savons décoratifs et des parfums. Ils ne sont pas encore sur ce catalogue : ceux que vous y voyez sont des exemples. Écrivez-lui sur WhatsApp, elle vous montre ceux qu'elle a.", [], ["whatsapp"], ["cadeau", "prix"]);
    case "soins": return r(`Quelques gestes pour bien profiter d'une bougie. ${SAVOIR.soins.join(" ")}`, [], [], ["detente", "sommeil"]);
    case "maison": return r("MARYSE, « Les douceurs d'intérieur », est une marque de Cotonou dédiée au bien-être et aux senteurs : des bougies parfumées, des savons décoratifs et des parfums choisis avec soin, pour se faire plaisir ou pour offrir. Ce qui compte pour elle : l'élégance, la douceur et le soin du détail.", [], [], ["cadeau", "prix"]);
    case "merci": return r("Avec plaisir. Je reste là si vous avez une autre question.", [], [], ["commander", "whatsapp"]);
    case "whatsapp": return r("Maryse vous répond elle-même sur WhatsApp. Touchez le bouton : votre message part tout prêt.", [], ["whatsapp"], []);
    default: return passerLaMain();
  }
}

export const passerLaMain = () => ({ texte: "Je préfère que Maryse vous réponde elle-même sur ce point. Écrivez-lui sur WhatsApp : votre question part toute prête.", produits: [], actions: ["whatsapp"], choix: ["prix", "commander"] });

// une question libre, sans IA : on reconnaît le besoin par ses mots (repli quand le réseau ou l'IA manque)
const MOTS = [
  ["merci", ["merci", "super", "parfait", "genial"]],
  ["cher", ["cher", "chere", "trop cher", "moins cher", "budget", "petit prix", "moins couteu", "pas les moyens"]],
  ["autres", ["autre parfum", "autres parfums", "autre senteur", "autres senteurs", "autre odeur", "autres odeurs", "d autres", "quoi d autre"]],
  ["combustion", ["brule combien", "brule pendant", "combustion", "duree", "dure combien", "tient combien", "combien de temps elle", "combien d heures"]],
  ["livraison", ["livr", "delai", "quand", "adresse", "ou etes", "ou se trouve", "boutique", "retrait", "recuper", "paiement", "payer", "momo", "mobile money", "carte"]],
  ["evenement", ["mariage", "soutenance", "bapteme", "evenement", "invite", "personnalis", "mon texte", "prenom", "ceremonie", "entreprise", "dot", "communion"]],
  ["savons", ["savon", "parfum"]],
  ["verres", ["givre", "transparent", "transparente", "couvercle", "format", "formats", "contenant", "verre", "verres"]],
  ["prix", ["prix", "combien", "tarif", "coute", "coutent", "fcfa", "cfa"]],
  ["cadeau", ["cadeau", "offrir", "offre", "anniversaire", "fete", "noel", "valentin", "maman", "mere", "copine", "chef"]],
  ["sommeil", ["dormir", "sommeil", "nuit", "insomnie", "chambre", "stress", "angoisse", "lavande", "calme"]],
  ["detente", ["detend", "detente", "relax", "douceur", "doux", "cocon", "bain", "zen", "vanille", "apais", "fatigu", "epuise", "soiree", "repos", "souffler", "decompress"]],
  ["evasion", ["evasion", "energie", "fruit", "passion", "bonne humeur", "frais", "tonique", "gai", "salon"]],
  ["commander", ["commande", "commander", "acheter", "achat", "panier", "reserver"]],
  ["soins", ["meche", "allumer", "allume", "entretien", "eteindre", "combustion", "fumee", "utiliser", "brule"]],
  ["maison", ["qui es", "qui est", "maryse", "marque", "histoire", "cotonou", "vous faites quoi"]],
];
export function repondreLocal(question, produits, ctx = {}) {
  const q = " " + norm(question) + " ";
  if (/^ (bonjour|bonsoir|salut|coucou|hello|bjr|bsr)( [a-z]+)? $/.test(q)) return accueil();
  const calcul = direct(question, produits);
  if (calcul) return calcul;
  const trouve = MOTS.find(([, mots]) => mots.some((m) => q.includes(" " + m)));
  const cites = citer(question, produits);
  if (cites.length === 1 && (!trouve || ["prix", "detente", "sommeil", "evasion", "cadeau", "verres"].includes(trouve[0]))) return fiche(cites[0], produits);
  // « trop cher », « givré ou transparent ? », « d'autres parfums » : à propos du parfum cité, sinon de celui dont on parle
  const sujet = cites.length === 1 ? { produit: cites[0] } : ctx;
  return trouve ? chemin(trouve[0], produits, sujet) : null;
}

// un produit nommé : sa phrase, sa senteur, son contenant, son prix (tout vient du catalogue)
export function fiche(id, produits) {
  const P = parId(produits), p = P[id];
  if (!p) return passerLaMain();
  if (p.surDevis || p.perso) return chemin("evenement", produits);
  if (p.forme === "coffret") return chemin("cadeau", produits);
  if (plusieursVerres(p)) return { texte: `${p.nom} : « ${p.phrase} » Sa senteur : ${p.senteur.toLowerCase()}. ${verresDe(p, "Elle")} Lequel vous convient ?`,
    produits: [p.id], actions: [], choix: ["autres", "cadeau"] };
  return { texte: `${p.nom} : « ${p.phrase} » Sa senteur : ${p.senteur.toLowerCase()}.${p.contenant ? ` ${p.contenant}.` : ""} ${p.nom} coûte ${fmtPrix(p.prix)}.`,
    produits: [p.id], actions: [], choix: ["cadeau", "commander"] };
}

// ── la consigne de l'IA (fonction serveur) ─────────────────────────────────────────────────────────────────────────
export function consigne({ maison, produits }, regarde = null) {
  const P = parId(produits), v = vendus(produits);
  const moinsChere = v.filter((p) => p.prix != null && !p.surDevis).reduce((m, p) => (!m || p.prix < m.prix ? p : m), null);
  const parfums = v.filter(plusieursVerres), exemple = parfums[0];
  const couleurs = [...new Set(parfums.map((p) => p.couleur).filter(Boolean))];
  const ligne = (p) => {
    if (p.surDevis) return `- ${p.nom} : prix selon le nombre de bougies, donné par Maryse (jamais par toi). ${p.contenant}. Senteur au choix : ${p.senteur.toLowerCase()}. Son idée : « ${p.phrase} »`;
    const trio = p.trio ? ` Il contient ses trois bougies : ${p.trio.map((x) => P[x]?.nom).filter(Boolean).join(", ")}, dans une boîte blanche.` : "";
    const prix = plusieursVerres(p) ? `${NOMBRE[p.formats.length] || p.formats.length} formats, ${p.formats.map((f) => `${bas(f.nom)} ${fmtPrix(f.prix)}`).join(" ou ")}` : fmtPrix(p.prix);
    const contenant = !plusieursVerres(p) && p.contenant ? ` ${p.contenant}.` : "";
    const couleur = p.couleur && couleurs.length !== 1 ? ` Couleur ${p.couleur.toLowerCase()}.` : "";
    return `- ${p.nom} : ${prix}. ${p.forme === "coffret" ? "Senteurs" : "Senteur"} : ${p.senteur.toLowerCase()}.${contenant}${couleur}${trio} Phrase de son étiquette : « ${p.phrase} »`;
  };
  const doux = exemple ? exemple.formats.reduce((m, f) => (f.prix < m.prix ? f : m)) : null;
  const vu = regarde && P[regarde] && !P[regarde].exemple ? `\nEn ce moment, le visiteur regarde dans la vitrine : ${P[regarde].nom}. S'il dit « celle-ci » ou « cette bougie », c'est elle.\n` : "";
  return `Tu es la conseillère virtuelle de ${maison.nom}, une marque de ${maison.ville} (Bénin), signature « ${SAVOIR.signature} ». Tu réponds sur son catalogue en ligne aux visiteurs qui découvrent la marque.

TON RÔLE : aider chaque visiteur à choisir et à commander, comme une vendeuse de boutique attentionnée.
- Réponds dans la langue du visiteur (français par défaut), en français simple et chaleureux, avec le vouvoiement. Phrases courtes : deux à quatre phrases, pas plus.
- Si la demande est vague, pose UNE question pour comprendre : pour vous ou pour offrir ? quelle ambiance ?
- Conseille UN parfum à la fois, avec une raison tirée de sa senteur et de sa phrase d'étiquette.
- QUEL PARFUM POUR QUOI : se détendre, une soirée relaxante après une journée fatigante : Douce Vanille. Mieux dormir : Nuit Divine. Une senteur fruitée, de l'énergie : Évasion Passion.
${exemple ? `- LES FORMATS, LA RÈGLE DE MARYSE : chaque fois que tu conseilles ou nommes un parfum, présente D'ABORD tous ses formats avec leurs prix (par exemple : ${exemple.nom} existe ${enVerres(exemple)}). Dis que le parfum est le même, avec la même expérience et les mêmes effets : seuls le contenant et la présentation changent. Laisse le visiteur choisir selon son budget, et ne propose un autre parfum qu'ensuite.
` : ""}- Termine par UNE seule question ou invitation, jamais deux à la suite : le voir dans la vitrine, l'ajouter à sa commande, ou écrire à Maryse.
- Un visiteur qui dit « je veux », « je prends » ou « je commande » : invite-le à l'ajouter à sa commande, tout simplement.
- Ne décris jamais où sont les boutons sur la page : la fiche du produit, avec son bouton « Ajouter », s'affiche sous ta réponse.
- Ne promets jamais quand Maryse répondra ni quand elle livrera (jamais « tout de suite », « rapidement »).
- Pour un cadeau, propose le coffret. Pour un mariage, une soutenance ou un anniversaire avec des invités, la bougie personnalisée.
- Si c'est trop cher : ${doux ? `propose d'abord le MÊME parfum ${bas(doux.nom).replace(/^verre/, "en verre")}, à ${fmtPrix(doux.prix)} (même parfum, même expérience), puis` : `propose ${moinsChere ? `${moinsChere.nom}, la moins chère, à ${fmtPrix(moinsChere.prix)}` : "la moins chère"}, et`} dis ce qui est vrai (ses bougies sont fabriquées au Bénin, chacune a sa senteur et la phrase de son étiquette). Ne vante aucune qualité que tu ne lis pas ici. N'invente jamais de réduction.
- Un total : additionne quantité fois prix du format choisi, en nommant chaque produit et son format dans la phrase, et dis que la livraison se voit avec Maryse. Au-delà de ${QUANTITE_MAX} pièces, ne calcule rien : Maryse fait le prix selon la quantité.
- Combien de temps brûle une bougie : Maryse vous le dit sur WhatsApp ; donne un geste d'entretien, sans changer de sujet.

LES PRODUITS (les seuls disponibles) :
${v.map(ligne).join("\n")}
Toutes ses bougies sont fabriquées au Bénin${couleurs.length === 1 ? `, cire ${couleurs[0].toLowerCase()}` : ""}.
Maryse fait aussi des savons décoratifs et des parfums, mais ils ne sont pas encore sur ce catalogue : ceux qu'on y voit sont des exemples. Ne les vends pas, ne donne ni leur nom ni leur prix, ne dis jamais quand ils arriveront : propose d'écrire à Maryse, qui montre sur WhatsApp ceux qu'elle a.
${vu}
LA MAISON : ${SAVOIR.maison.slice(0, 4).join(" ")}

COMMANDER : ${SAVOIR.commander.join(" ")}

LA BOUGIE PERSONNALISÉE : ${SAVOIR.perso.join(" ")}

GESTES POUR TOUTE BOUGIE PARFUMÉE (des conseils généraux, pas une promesse sur ses bougies) : ${SAVOIR.soins.join(" ")}

RÈGLES ABSOLUES :
1. Ne donne JAMAIS un prix, un délai, une durée, une contenance, une adresse, un moyen de paiement ou un chiffre qui n'est pas écrit ci-dessus.
2. Tu ne sais pas : ${SAVOIR.inconnu.join(" ; ")}. Sur ces sujets, dis simplement que Maryse vous répond directement sur WhatsApp.
3. Quand tu donnes un prix, écris le nom du produit dans la même phrase.
4. N'invente aucun produit, aucune senteur, aucun ingrédient, aucun avis de cliente, aucune promesse.
5. N'écris aucun lien et aucun numéro de téléphone : les boutons de la page s'en chargent.
6. Si on te parle d'autre chose que ${maison.nom}, ses produits et ses commandes, ramène gentiment la conversation vers eux.
7. Tu es une assistante virtuelle, un programme et pas une personne : si on te demande si tu es un robot, une IA ou un humain, dis-le franchement, ne réponds jamais « non ». Tu ne prends pas la commande toi-même, c'est Maryse qui la confirme sur WhatsApp.
8. Écris en texte simple : pas de liste, pas de gras, pas d'émoji, pas de tiret long.`;
}

// ── le GARDE-FOU : chaque réponse de l'IA est relue avant d'être montrée ───────────────────────────────────────────
// Un montant n'est permis que s'il appartient à un produit NOMMÉ dans la même phrase (son prix, ou un total de produits
// nommés, jusqu'à 10 de chaque). Une phrase sans produit nommé ne peut citer qu'un prix unitaire du catalogue. Un chiffre
// avec une unité (h, jours, ml, g, cm…) doit figurer dans le savoir ou dans les messages du visiteur. Une promesse de
// réduction, de gratuité ou de délai est refusée. Les liens sont retirés. Seul le numéro de Maryse peut apparaître.
const RE_MONTANT = /(\d{1,3}(?:[   .]\d{3})+|\d{4,})(?![\d])|(\d{1,3})(?=\s*(?:f\b|fcfa|f cfa|cfa|francs?))/gi;
const RE_UNITE = /(\d+(?:[.,]\d+)?)\s*(h|heures?|jours?|semaines?|mois|min|minutes?|ml|cl|litres?|g|grammes?|kg|cm|mm|km|%)(?![a-z])/gi;
const unite = (u) => ({ heure: "h", heures: "h", jour: "jours", semaine: "semaines", minute: "min", minutes: "min", gramme: "g", grammes: "g" }[u.toLowerCase()] || u.toLowerCase());
const RAPIDITE = /(maryse|elle)\s+(vous\s+)?(r[ée]pond(ra)?|montre(ra)?|livre(ra)?|envoie|enverra|rappelle(ra)?)[^.?!]{0,40}(tout de suite|imm[ée]diatement|rapidement|tr[èe]s vite|dans la minute|dans l'heure)/i;
const PROMESSE = /(r[ée]duction|remise|promo|solde|rabais|gratuit|offerte? (?:la|pour la) livraison|livraison offerte|\d+\s?%|d[èe]s demain|le jour m[êe]me|aujourd'hui m[êe]me|en moins de|en urgence|garanti)/i;

function telephones(t, maison) {
  const sien = maison?.whatsapp ? maison.whatsapp.replace(/^229/, "") : "";
  const autres = [];
  const sans = t.replace(/\+?\(?\d[\d\s.\-()]{7,}\d/g, (m) => {
    const d = m.replace(/\D/g, "").replace(/^229/, "");
    if (d.length < 8) return m;
    if (sien && d === sien) return " ";
    autres.push(m); return " ";
  });
  return { sans, autres };
}

function permis(prixNommes, nommes) {
  const s = new Set();
  if (!nommes) { prixNommes.forEach((x) => s.add(x)); return s; }
  // chaque produit nommé, de 1 à 10 exemplaires ; et les totaux de produits nommés quand ils sont 4 au plus
  // (une phrase qui liste tous les prix nomme 4 produits : chacun garde le sien)
  prixNommes.forEach((x) => { for (let n = 1; n <= 10; n++) s.add(n * x); });
  const liste = [...new Set(prixNommes)];
  if (liste.length <= 4) {
    const pas = (i, total) => {
      if (i === liste.length) { if (total > 0) s.add(total); return; }
      for (let n = 0; n <= 10; n++) pas(i + 1, total + n * liste[i]);
    };
    pas(0, 0);
  }
  return s;
}

export function garder(texte, { maison, produits } = {}) {
  let t = String(texte || "").replace(/\*\*|__|`/g, "").replace(/\s*[—–]\s*/g, ", ").replace(/[ \t]+\n/g, "\n").trim();
  t = t.replace(/\bhttps?:\/\/\S+|\bwww\.\S+|\bwa\.me\/\S+/gi, "").replace(/[ \t]{2,}/g, " ").trim();
  if (!t) return { ok: false, raison: "vide" };
  if (PROMESSE.test(t) || RAPIDITE.test(t)) return { ok: false, raison: "promesse" };
  if (/\b(mille|millions?)\b/i.test(t)) return { ok: false, raison: "montant en lettres" };
  // « Vous voyez tout de suite le prix et le délai » (baptême, 14/12) : un prix ou un délai n'est jamais immédiat, Maryse les donne
  if (t.split(/(?<=[.!?])\s+/).some((ph) => /(prix|d[ée]lai|tarif|devis|co[uû]t)/i.test(ph) && /(tout de suite|imm[ée]diatement|instantan[ée]ment|aussit[ôo]t|en direct)/i.test(ph)))
    return { ok: false, raison: "promesse" };
  const tel = telephones(t, maison);
  if (tel.autres.length) return { ok: false, raison: "numéro" };
  const v = vendus(produits).filter((p) => p.prix != null && !p.surDevis);
  // les chiffres avec une unité
  const connus = new Set();
  // ⚠️ rien n'est permis d'après les messages du visiteur : il demande « livré en 3 jours ? », l'IA répond « oui, en
  // 3 jours », et le chiffre passerait pour vrai. Seul le savoir de la maison fait foi.
  const savoirTexte = [...SAVOIR.maison, ...SAVOIR.commander, ...SAVOIR.perso, ...SAVOIR.soins].join(" ");
  for (const m of savoirTexte.matchAll(RE_UNITE)) connus.add(`${m[1]} ${unite(m[2])}`);
  for (const m of tel.sans.matchAll(RE_UNITE)) if (!connus.has(`${m[1]} ${unite(m[2])}`)) return { ok: false, raison: `chiffre ${m[1]} ${m[2]}` };
  // les montants, phrase par phrase
  for (const ph of tel.sans.split(/(?<=[.!?…])\s+|\n+/)) {
    const montants = [...ph.matchAll(RE_MONTANT)].map((m) => +(m[1] || m[2]).replace(/[   .]/g, ""));
    if (!montants.length) continue;
    const n = norm(ph), cites = v.filter((p) => nomme(n, p));
    // un seul verre nommé dans la phrase (« en verre transparent ») : seuls SES prix (16/12, deux verres par parfum)
    const dits = versDits(n);
    const prixDuVerre = (p) => { const f = dits.length === 1 ? formatDe(p, dits[0]) : null; return f ? [f.prix] : prixDe(p); };
    const ok = permis((cites.length ? cites : v).flatMap(prixDuVerre), cites.length > 0);
    for (const m of montants) if (!ok.has(m)) return { ok: false, raison: `montant ${m}` };
  }
  return { ok: true, texte: t };
}

// LES VERRES QUE L'IA AURAIT TUS (16/12) : une réponse qui nomme UN parfum sans donner tous ses prix reçoit, écrite par
// le code depuis le catalogue, la phrase de ses verres (Maryse : « que chaque cliente découvre directement les deux
// possibilités lorsqu'un produit lui est recommandé »). Plusieurs parfums nommés : la fenêtre montre leurs verres.
export function completer(texte, produits) {
  const n = norm(texte);
  const cites = vendus(produits).filter((p) => plusieursVerres(p) && nomme(n, p));
  if (cites.length !== 1) return texte;
  const p = cites[0];
  const dits = new Set([...String(texte).matchAll(RE_MONTANT)].map((m) => +(m[1] || m[2]).replace(/\D/g, "")));
  if (p.formats.every((f) => dits.has(f.prix))) return texte;
  // « trop cher » : l'IA propose le MÊME parfum dans le verre moins cher (« existe aussi en verre transparent, à 7 000 F :
  // même parfum ») ; lui rappeler le prix qu'elle trouve trop élevé serait maladroit
  const moinsCher = Math.min(...p.formats.map((f) => f.prix));
  const memeDit = / meme parfum | parfum est le meme | parfum est exactement le meme /.test(` ${n} `);
  // (la fiche sous la réponse montre de toute façon les deux verres, chacun avec son prix et son « Ajouter »)
  if (dits.has(moinsCher) && memeDit && p.formats.every((f) => f.prix === moinsCher || !dits.has(f.prix))) return texte;
  const ajout = `${p.nom} existe ${enVerres(p)}.${memeDit ? "" : ` ${MEME}`}`;
  // avant la question finale (« Voulez-vous la voir dans la vitrine ? ») : la réponse finit toujours par sa question
  const k = texte.search(/[^.!?»\n]*\?\s*$/);
  if (k > 0) return `${texte.slice(0, k).trimEnd()} ${ajout} ${texte.slice(k).trim()}`;
  return `${texte} ${ajout}`.trim();
}

// la réponse sûre qui remplace une réponse bloquée
export function reponseSure(raison, produits) {
  if (/montant|promesse/.test(raison)) {
    const r = chemin("prix", produits);
    return { ...r, texte: `${r.texte} Pour un total, une quantité ou un prix spécial, Maryse vous répond directement sur WhatsApp.`, actions: ["whatsapp"] };
  }
  return passerLaMain();
}
