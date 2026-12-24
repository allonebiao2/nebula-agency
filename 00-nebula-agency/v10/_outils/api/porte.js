// La porte du site chez Cloudflare Pages : /api/* passe ici, tout le reste est servi tel quel (voir _routes.json)
import { traiter } from './karaba.js'; import F from './faits.json';
export default { async fetch(req, env) { return new URL(req.url).pathname.startsWith('/api/') ? traiter(req, env, F) : env.ASSETS.fetch(req); } };
