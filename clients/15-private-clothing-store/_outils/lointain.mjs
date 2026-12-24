// PCS. · la version « de loin » de chaque chaussure : quand la paire pend au cordon elle fait 400 points de large, 12 000 triangles suffisent (au lieu de 52 000 à 111 000).
//   node _outils/lointain.mjs [triangles]      écrit site/assets/3d/<paire>/loin.bin (hue et man : loin-hue.bin, loin-man.bin). À relancer après chaussure.py ou modele.py.
// On ne garde que des sommets existants : loin.bin est une simple liste de triangles, le reste est partagé avec la forme complète.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { pathToFileURL, fileURLToPath } from 'node:url';
const C = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), D = path.join(C, 'site/assets/3d'), BUT = +(process.argv[2] || 12000), js = f => import(pathToFileURL(path.join(C, f)).href);
const { MeshoptSimplifier: S } = await js('_sources/_outils-node/node_modules/meshoptimizer/meshopt_simplifier.js'); await S.ready;
globalThis.fetch = async u => new Response(fs.readFileSync(String(u).replace(/\?.*$/, '')));
const { lire } = await js('site/assets/js/forme.js'), P = await js('site/assets/js/paire.js');
function ecrire(nom, pos, nor, plan, x) {
  const n = pos.length / 3, A = new Float32Array(n * 5); for (let i = 0; i < n; i++) { for (let c = 0; c < 3; c++) A[i * 5 + c] = nor[i * 3 + c] / 127; A[i * 5 + 3] = plan[i * 2]; A[i * 5 + 4] = plan[i * 2 + 1]; }
  const [I, e] = S.simplifyWithAttributes(x, pos, 3, A, 5, [.03, .03, .03, .012, .012], null, BUT * 3, .02, []), m = I.length, d = new Uint8Array(4 + m * 3); new DataView(d.buffer).setUint32(0, m, true);
  // les sommets se suivent mieux si les triangles gardent l'ordre d'origine : écarts en zigzag, trois plans d'octets
  let s = 0; for (let i = 0; i < m; i++) { const v = I[i] - s, z = v < 0 ? -2 * v - 1 : 2 * v; s = I[i]; d[4 + i] = z & 255; d[4 + m + i] = z >> 8 & 255; d[4 + 2 * m + i] = z >> 16; }
  const b = zlib.gzipSync(d, { level: 9 }); fs.writeFileSync(path.join(D, nom), b); console.log(nom.padEnd(26), x.length / 3, '->', m / 3, 'écart', (e * 100).toFixed(2) + ' %', (b.length / 1024 | 0) + ' Ko');
}
for (const q of fs.readdirSync(D)) if (fs.existsSync(path.join(D, q, 'forme.bin')) && q !== 'paire') { const f = await lire(path.join(D, q, 'forme.bin')), u = Float32Array.from(f.ua, v => v / 65535); ecrire(q + '/loin.bin', f.pos, f.nor, u, f.idx[0]); }
{ const f = await P.lire(path.join(D, 'paire/forme.bin')); for (const pied of ['hue', 'man']) { const g = P.assembler([f, await P.lire(path.join(D, `paire/${pied}.bin`))], 0); ecrire(`paire/loin-${pied}.bin`, g.P, g.M, g.U, g.I); } }
