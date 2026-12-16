// LA CONSEILLÈRE DE MARYSE · la fonction serveur (Cloudflare Pages Functions, Workers AI par la liaison `AI` de
// wrangler.toml : aucune clé à garder). POST /api/conseillere { question, historique, regarde } (14/12/2026).
//
// Elle répond avec le SEUL savoir de la maison : le catalogue (functions/_savoir.json, extrait par _outils/savoir.py
// à chaque publication) et site/assets/js/conseil.js. Chaque réponse de l'IA est RELUE par garder() avant d'être
// rendue : un prix, un délai, une promesse ou un numéro que le savoir ne porte pas, et elle est remplacée par une
// réponse sûre écrite d'avance. Si l'IA ne répond pas, la page répond avec ses réponses écrites d'avance.
// ⚠️ Mistral Small d'abord (le plus rapide et le moins cher, mesuré le 14/12 : 1,1 s), Llama 3.3 70B en secours.
import CATALOGUE from "../_savoir.json";
import { consigne, garder, reponseSure, citer, actionsDe, direct, completer } from "../../site/assets/js/conseil.js";

const MODELES = ["@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-3.3-70b-instruct-fp8-fast"];
const LIMITE = { questions: 30, fenetre: 10 * 60 * 1000 };      // par adresse, au mieux (mémoire de l'instance)
const vus = new Map();
const json = (corps, statut = 200) => new Response(JSON.stringify(corps), {
  status: statut, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
const propre = (s, n) => String(s || "").replace(/[\u0000-\u0008\u000b-\u001f\u2028\u2029]/g, " ").trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  const maintenant = Date.now();
  const traces = (vus.get(ip) || []).filter((t) => maintenant - t < LIMITE.fenetre);
  if (traces.length >= LIMITE.questions) return json({ erreur: "trop" }, 429);
  traces.push(maintenant); vus.set(ip, traces);
  if (vus.size > 5000) vus.clear();

  let corps;
  try { corps = await request.json(); } catch { return json({ erreur: "corps" }, 400); }
  const question = propre(corps && corps.question, 600);
  if (!question) return json({ erreur: "vide" }, 400);
  const historique = (Array.isArray(corps.historique) ? corps.historique : []).slice(-8)
    .map((m) => ({ role: m && m.de === "client" ? "user" : "assistant", content: propre(m && m.texte, 700) }))
    .filter((m) => m.content);
  const regarde = typeof corps.regarde === "string" ? corps.regarde.slice(0, 60) : null;
  const calcul = direct(question, CATALOGUE.produits);   // qui elle est, un total, un achat : par le code, jamais par l'IA
  if (calcul) return json({ ...calcul, source: "calcul" });
  if (!env.AI) return json({ erreur: "ia" }, 503);

  const messages = [{ role: "system", content: consigne(CATALOGUE, regarde) }, ...historique, { role: "user", content: question }];
  for (const modele of MODELES) {
    try {
      const r = await env.AI.run(modele, { messages, max_tokens: 380, temperature: 0.35 });
      const brut = String((r && (r.response ?? r.choices?.[0]?.message?.content)) || "").trim();
      if (!brut) continue;
      const verdict = garder(brut, CATALOGUE);
      if (!verdict.ok) {
        console.log(JSON.stringify({ bloque: verdict.raison, modele, question, brut }));
        return json({ ...reponseSure(verdict.raison, CATALOGUE.produits), source: "garde" });
      }
      // un parfum nommé sans tous ses verres : le code ajoute la phrase de ses verres (Maryse, 16/12), depuis le catalogue
      const texte = completer(verdict.texte, CATALOGUE.produits);
      const cites = citer(texte, CATALOGUE.produits);
      return json({ texte, produits: cites.length ? cites : citer(question, CATALOGUE.produits), actions: actionsDe(texte),
        choix: cites.length === 1 ? ["autres", "commander"] : [], source: "ia" });   // ses verres d'abord, les autres parfums ensuite
    } catch (e) {
      console.log(JSON.stringify({ echec: modele, message: String((e && e.message) || e).slice(0, 200) }));
    }
  }
  return json({ erreur: "ia" }, 503);
}
