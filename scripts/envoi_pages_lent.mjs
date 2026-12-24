/* Envoi vers Cloudflare Pages quand la connexion est lente (mesurée à 27 Ko/s à Cotonou le 24/12/2026).
   `wrangler pages deploy` fait TROIS gros paquets envoyés ensemble : à ce débit ils expirent tous et rien ne reste
   (« Uploading... (0/153) », puis « fetch failed » ou « Connect Timeout »). Ici : les mêmes étapes que wrangler 3, sur le même projet,
   mais par petits lots. Ce qui est arrivé reste chez Cloudflare : on relance, ça reprend. Ce script NE PUBLIE RIEN :
   quand il dit « tout est arrivé », `wrangler pages deploy` n'a plus aucun fichier à envoyer et publie en quelques secondes.

     set -a && . secrets/cloudflare.env && set +a
     node scripts/envoi_pages_lent.mjs <dossier _dist> <projet> [secondes=540] [envois à la fois=3]
     puis : wrangler pages deploy <dossier _dist> --project-name <projet> --branch <branche> --commit-dirty=true

   Sortie 0 : tout est arrivé. Sortie 2 : temps écoulé, il en reste, relancer la même commande. */
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, relative, sep } from "node:path";

const [dossier, projet, secondes = "540", ensemble = "3"] = process.argv.slice(2);
const { CLOUDFLARE_ACCOUNT_ID: compte, CLOUDFLARE_API_TOKEN: jeton } = process.env;
if (!dossier || !projet || !compte || !jeton) { console.error("usage : voir l'en-tête du script (et charger secrets/cloudflare.env)"); process.exit(1); }

const modules = createRequire(join(execSync("npm root -g").toString().trim(), "wrangler", "package.json"));
const { hash } = modules("blake3-wasm"), mime = modules("mime");
const API = "https://api.cloudflare.com/client/v4", FIN = Date.now() + Number(secondes) * 1000, LOT = 250 * 1024;
const IGNORES = new Set(["_worker.js", "_redirects", "_headers", "_routes.json", "functions"]);

const fichiers = [];
(function parcourir(d) {
  for (const f of readdirSync(d)) {
    const chemin = join(d, f), nom = relative(dossier, chemin).split(sep).join("/");
    if (IGNORES.has(nom) || [".DS_Store", "node_modules", ".git"].includes(f)) continue;
    if (statSync(chemin).isDirectory()) { parcourir(chemin); continue; }
    const contenu = readFileSync(chemin).toString("base64");
    fichiers.push({ nom, chemin, poids: contenu.length, type: mime.getType(nom) || "application/octet-stream",
      cle: hash(contenu + extname(chemin).substring(1)).toString("hex").slice(0, 32) });
  }
})(dossier);

const pause = (ms) => new Promise((r) => setTimeout(r, ms));
async function appel(chemin, { corps, cle = jeton, delai = 45000 } = {}) {
  const r = await fetch(API + chemin, { method: corps ? "POST" : "GET", signal: AbortSignal.timeout(delai),
    headers: { Authorization: `Bearer ${cle}`, ...(corps && { "Content-Type": "application/json" }) }, body: corps && JSON.stringify(corps) });
  const j = await r.json();
  if (!j.success) throw new Error(`${r.status} ${JSON.stringify(j.errors).slice(0, 200)}`);
  return j.result;
}
async function tenace(faire, essais = 5) {
  for (let i = 1; ; i++) { try { return await faire(); } catch (e) { if (i >= essais || Date.now() > FIN) throw e; await pause(1500 * i); } }
}
let passe; const renouveler = async () => { passe = (await tenace(() => appel(`/accounts/${compte}/pages/projects/${projet}/upload-token`))).jwt; };
await renouveler();
const cles = fichiers.map((f) => f.cle);
const manquants = new Set(await tenace(() => appel("/pages/assets/check-missing", { corps: { hashes: cles }, cle: passe })));
const reste = [...new Map(fichiers.filter((f) => manquants.has(f.cle)).map((f) => [f.cle, f])).values()].sort((a, b) => a.poids - b.poids);

const lots = [];
for (const f of reste) { const l = lots.at(-1); if (l && l.poids + f.poids <= LOT) { l.f.push(f); l.poids += f.poids; } else lots.push({ f: [f], poids: f.poids }); }
const total = reste.reduce((s, f) => s + f.poids, 0); let parti = 0, rates = 0; const debut = Date.now();
console.log(`${fichiers.length} fichiers, déjà là ${fichiers.length - reste.length}, à envoyer ${reste.length} (${(total / 1048576).toFixed(1)} Mo en ${lots.length} lots)`);

async function ouvrier() {
  while (lots.length && Date.now() < FIN) {
    const l = lots.shift();
    try {
      await tenace(async () => {
        try {
          await appel("/pages/assets/upload", { cle: passe, delai: 60000 + Math.ceil(l.poids / 5), // au pire 5 Ko/s
            corps: l.f.map((f) => ({ key: f.cle, value: readFileSync(f.chemin).toString("base64"), metadata: { contentType: f.type }, base64: true })) });
        } catch (e) { if (/^401|^403|8000013|expired/i.test(e.message)) await renouveler(); throw e; }
      }, 3);
      // sans cette confirmation, Cloudflare redemande tout au prochain passage (vu le 24/12 : 34 Mo arrivés, « déjà là 0 »)
      await tenace(() => appel("/pages/assets/upsert-hashes", { corps: { hashes: l.f.map((f) => f.cle) }, cle: passe }));
      parti += l.poids;
      console.log(`${(parti / 1048576).toFixed(1)} / ${(total / 1048576).toFixed(1)} Mo · ${(parti / 1024 / ((Date.now() - debut) / 1000)).toFixed(0)} Ko/s · ${l.f.at(-1).nom}`);
    } catch (e) { rates++; console.log("raté, à reprendre :", l.f.at(-1).nom, String(e.cause?.code || e.message).slice(0, 120)); }
  }
}
await Promise.all(Array.from({ length: Number(ensemble) }, ouvrier));
if (lots.length || rates) { console.log(`⏳ il reste environ ${((total - parti) / 1048576).toFixed(1)} Mo : relancer la même commande`); process.exit(2); }
console.log("✅ tout est arrivé : lancer `wrangler pages deploy`");
