// Allège et range un monde : _brut/<nom>.brut devient site/assets/3d/<nom>.bin.   node compresser.mjs [nom …]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { MeshoptSimplifier as Si, MeshoptEncoder as En } from 'meshoptimizer';
const ici = path.dirname(fileURLToPath(import.meta.url)), src = path.join(ici, '_brut'), dst = path.join(ici, '../site/assets/3d');
await Si.ready; await En.ready; Si.useExperimentalFeatures = true; const Q = 32767 / 12;                      // 12 unités de chaque côté, précision 0,0004
const noms = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(src).filter(f => f.endsWith('.brut')).map(f => f.slice(0, -5)); let total = 0;
// quatre degrés de finesse [erreur, poids de la rondeur, poids de l'ombre] : on prend le premier qui tient dans le budget (l'erreur reste sous un pixel)
const DEGRES = [[.0035, .5, .55], [.005, .24, .28], [.007, .13, .17], [.0095, .08, .12], [.012, .05, .09]], BUDGET = +process.env.BUDGET || 80000;
for (const nom of noms) for (let deg = 0; deg < DEGRES.length; deg++) {
  const b = fs.readFileSync(path.join(src, nom + '.brut')), ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.length), n = new Uint32Array(ab, 0, 1)[0], t = JSON.parse(new TextDecoder().decode(new Uint8Array(ab, 4, n)));
  let o = Math.ceil((4 + n) / 4) * 4; const P = [], N = [], C = [], I = []; let nv = 0, ni = 0; const groupes = []; let avant = 0;
  const lire = (T, k) => { const a = new T(ab, o, k); o += k * 4; return a; };
  for (const g of t.groupes) {
    const p = lire(Float32Array, g.nv * 3), no = lire(Float32Array, g.nv * 3), c = lire(Float32Array, g.nv * 3), a = lire(Float32Array, g.nv * 2), m = lire(Float32Array, g.nv), idx = lire(Uint32Array, g.nt * 3); avant += g.nt;
    // les ombres cuites et la rondeur comptent autant que la forme
    const at = new Float32Array(g.nv * 5); for (let i = 0; i < g.nv; i++) { at[i * 5] = no[i * 3]; at[i * 5 + 1] = no[i * 3 + 1]; at[i * 5 + 2] = no[i * 3 + 2]; at[i * 5 + 3] = a[i * 2]; at[i * 5 + 4] = a[i * 2 + 1]; }
    const [er, wn, wo] = DEGRES[g.nt > 1500 ? deg : 0], w = g.sol ? [.35, .35, .35, 0, 0] : [wn, wn, wn, wo, wo], [r] = Si.simplifyWithAttributes(idx, p, 3, at, 5, w, null, 0, g.sol ? .002 : er, ['ErrorAbsolute']);
    const ind = new Uint32Array(r), garde = new Uint8Array(g.nv); for (const k of r) garde[k] = 1; const [remap, u] = En.reorderMesh(ind, true, true);
    const V = new Int16Array(u * 4), Nn = new Int16Array(u * 4), Cc = new Uint8Array(u * 4); let R = 0;
    for (let i = 0; i < g.nv; i++) { if (!garde[i]) continue; const k = remap[i];     /* un point retiré porte 0, pas « rien » : il écrasait le premier */
      const x = p[i * 3], y = p[i * 3 + 1], z = p[i * 3 + 2]; R = Math.max(R, Math.hypot(x, y, z));
      V.set([x * Q, y * Q, z * Q, m[i]], k * 4); Nn.set([...[0, 1, 2].map(j => Math.round(no[i * 3 + j] * 1023) * 32), Math.round(a[i * 2 + 1] * 127) * 256], k * 4); Cc.set([c[i * 3] * 255, c[i * 3 + 1] * 255, c[i * 3 + 2] * 255, a[i * 2] * 255], k * 4); }
    if (u > 65535) throw Error(`${nom}/${g.nom} : ${u} points, trop`);
    groupes.push({ nom: g.nom, pivot: g.pivot, sol: g.sol || undefined, v: nv, nv: u, i: ni, ni: ind.length, r: +R.toFixed(3) }); P.push(V); N.push(Nn); C.push(Cc); I.push(new Uint16Array(ind)); nv += u; ni += ind.length;
  }
  if (ni / 3 > BUDGET && deg < DEGRES.length - 1) continue;
  const colle = (T, L) => { const r = new T(L.reduce((s, x) => s + x.length, 0)); let k = 0; for (const x of L) { r.set(x, k); k += x.length; } return new Uint8Array(r.buffer); };
  const blocs = [En.encodeVertexBuffer(colle(Int16Array, P), nv, 8), En.encodeVertexBuffer(colle(Int16Array, N), nv, 8), En.encodeVertexBuffer(colle(Uint8Array, C), nv, 4), En.encodeIndexBuffer(colle(Uint16Array, I), ni, 2)];
  const tete = Buffer.from(JSON.stringify({ rayon: t.rayon, cle: t.cle, nv, ni, tailles: blocs.map(x => x.length), groupes })), long = Buffer.alloc(4); long.writeUInt32LE(tete.length);
  const f = Buffer.concat([long, tete, ...blocs]); fs.mkdirSync(dst, { recursive: true }); fs.writeFileSync(path.join(dst, nom + '.bin'), f); total += f.length;
  if (process.env.DETAIL) console.log('   ', [...groupes].sort((a, b) => b.ni - a.ni).slice(0, 7).map(g => `${g.nom} ${(g.ni / 3000).toFixed(1)}k`).join(' · '));
  console.log(`${nom.padEnd(10)} ${String(avant).padStart(7)} -> ${String(ni / 3).padStart(6)} triangles, ${nv} points, ${(f.length / 1024).toFixed(0)} Ko · degré ${deg}`); break;
}
console.log('total', (total / 1024).toFixed(0), 'Ko');
