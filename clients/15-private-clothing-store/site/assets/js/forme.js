// PCS. · LES FORMES : lire, fermer et alléger une chaussure. Rien ici ne touche à l'écran : tout tourne dans un fil à part (lecteur.js), le cordon ne saccade pas.
export const HAUT = .22;

export async function lire(url, signal) {
  const b = await (await fetch(url, { signal })).arrayBuffer(), lt = new DataView(b).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lt)));
  const d = new Uint8Array(await new Response(new Blob([b.slice(4 + lt)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = t.n; let o = 0;
  const seize = (dim, ecrire) => { for (let c = 0; c < dim; c++) for (let i = 0, s = 0; i < n; i++) { const j = o + c * n + i; s = (s + d[j] + (d[j + dim * n] << 8)) & 65535; ecrire(i, c, s); } o += 2 * dim * n; };
  const g = { pos: new Float32Array(n * 3), nor: new Int8Array(n * 3), uv: new Float32Array(n * 2), ua: new Uint16Array(n * 2), ao: new Uint8Array(n) };
  seize(3, (i, c, x) => { g.pos[i * 3 + c] = t.min[c] + x / 65535 * t.ech; }); for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < n; i++) { s = (s + d[o + c * n + i]) & 255; g.nor[i * 3 + c] = s; } o += 3 * n;
  seize(2, (i, c, x) => { g.uv[i * 2 + c] = t.uv[c] + x / 65535 * t.uv[2]; }); seize(2, (i, c, x) => { g.ua[i * 2 + c] = x; }); for (let i = 0, s = 0; i < n; i++) { s = (s + d[o + i]) & 255; g.ao[i] = s; } o += n;
  g.idx = t.i.map(m => { const I = new Uint32Array(m); for (let i = 0, s = 0; i < m; i++) { const z = d[o + i] | d[o + m + i] << 8 | d[o + 2 * m + i] << 16; s += z & 1 ? -(z + 1) / 2 : z / 2; I[i] = s; } o += 3 * m; return I; }); return g;
}

// la version « de loin » (_outils/lointain.mjs) : une liste de triangles sur les mêmes sommets
export async function lireListe(url, signal) {
  const b = await (await fetch(url, { signal })).blob(), d = new Uint8Array(await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), m = new DataView(d.buffer).getUint32(0, true), I = new Uint32Array(m);
  for (let i = 0, s = 0; i < m; i++) { const z = d[4 + i] | d[4 + m + i] << 8 | d[4 + 2 * m + i] << 16; s += z & 1 ? -(z + 1) / 2 : z / 2; I[i] = s; } return I;
}
// derrière la doublure, un fond ferme la chaussure (tourné vers la pointe : vu du talon, il prend l'ombre de l'intérieur)
export function fermer(f, x) {
  const P = f.pos, I = f.idx[0], K = 128, seg = []; for (let t = 0; t < I.length; t += 3) { const q = []; for (let e = 0; e < 3; e++) { const a = I[t + e] * 3, b = I[t + (e + 1) % 3] * 3, d = P[a] - x, g = P[b] - x; if (d < 0 !== g < 0) { const k = d / (d - g); q.push(P[a + 1] + (P[b + 1] - P[a + 1]) * k, P[a + 2] + (P[b + 2] - P[a + 2]) * k); } } if (q.length === 4) seg.push(q); }
  if (seg.length < 8) return; let bas = 9, haut = -9, z0 = 9, z1 = -9; for (const s of seg) { bas = Math.min(bas, s[0]); haut = Math.max(haut, s[0]); z0 = Math.min(z0, s[1]); z1 = Math.max(z1, s[1]); } const cy = bas + (haut - bas) * .52, cz = (z0 + z1) / 2, R = new Float32Array(K).fill(9);
  for (const [y1, a1, y2, a2] of seg) { const u = y1 - cy, v = a1 - cz, du = y2 - y1, dv = a2 - a1; let t0 = Math.atan2(v, u), t1 = Math.atan2(v + dv, u + du); if (Math.abs(t1 - t0) > Math.PI) t1 += t1 < t0 ? 2 * Math.PI : -2 * Math.PI; if (t1 < t0) [t0, t1] = [t1, t0]; const p = 2 * Math.PI / K; for (let k = Math.ceil(t0 / p - .02); k * p <= t1 + .001; k++) { const c = Math.cos(k * p), s = Math.sin(k * p), den = du * s - dv * c; if (Math.abs(den) < 1e-9) continue; const r = (du * v - dv * u) / den; if (r > .004) { const j = (k % K + K) % K; R[j] = Math.min(R[j], r); } } }
  let av = R.findLast(r => r < 9); if (av === undefined) return; for (let k = 0; k < K; k++) { if (R[k] > 8) R[k] = av; else av = R[k]; } const n = P.length / 3, m = K + 1, gr = (a, k) => { const b = new a.constructor(a.length + m * k); b.set(a); return b; }; f.pos = gr(P, 3); f.nor = gr(f.nor, 3); f.uv = gr(f.uv, 2); f.ua = gr(f.ua, 2); f.ao = gr(f.ao, 1); f.pos.set([x, cy, cz], n * 3); for (let k = 0; k < K; k++) f.pos.set([x, cy + R[k] * Math.cos(2 * Math.PI * k / K), cz + R[k] * Math.sin(2 * Math.PI * k / K)], (n + 1 + k) * 3); for (let k = 0; k < m; k++) f.nor[(n + k) * 3] = 127;
  f.idx = f.idx.map(i => { const b = new Uint32Array(i.length + K * 3); b.set(i); for (let k = 0; k < K; k++) b.set([n, n + 1 + k, n + 1 + (k + 1) % K], i.length + k * 3); return b; });
}

// la même forme en 20 fois plus léger : elle ne sert qu'à porter l'ombre (les sommets d'une même case fusionnent)
export function silhouette(p, x, pas = .026) {
  const cases = new Map(), de = new Uint32Array(p.length / 3), P = [], I = [];
  for (let i = 0; i < de.length; i++) { const k = Math.round(p[i * 3] / pas) * 1e6 + Math.round(p[i * 3 + 1] / pas) * 1e3 + Math.round(p[i * 3 + 2] / pas); let c = cases.get(k); if (c === undefined) { c = P.length / 3; cases.set(k, c); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); } de[i] = c; }
  for (let i = 0; i < x.length; i += 3) { const a = de[x[i]], b = de[x[i + 1]], c = de[x[i + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
  return { P: Float32Array.from(P), I: Uint16Array.from(I) };
}

// les triangles tournés vers le dehors d'abord : la carte ne calcule presque plus ce qui sera caché (l'intérieur, l'autre flanc)
export function trier(p, x) {
  const n = x.length / 3, note = new Float32Array(n), ordre = new Uint32Array(n), s = new Uint32Array(x.length); let cx = 0, cy = 0, cz = 0; for (let i = 0; i < p.length; i += 3) { cx += p[i]; cy += p[i + 1]; cz += p[i + 2]; } const m = p.length / 3; cx /= m; cy /= m; cz /= m;
  for (let t = 0; t < n; t++) { const a = x[t * 3] * 3, b = x[t * 3 + 1] * 3, c = x[t * 3 + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1; note[t] = ((p[a] - cx) * nx + (p[a + 1] - cy) * ny + (p[a + 2] - cz) * nz) / l; }
  // par tranches (64), pour garder ensemble les triangles voisins
  let bas = 1e9, haut = -1e9; for (const v of note) { if (v < bas) bas = v; if (v > haut) haut = v; } const K = 64, e = (K - 1e-4) / (haut - bas || 1), q = new Uint32Array(K + 1), rang = v => K - 1 - Math.floor((v - bas) * e); for (const v of note) q[rang(v) + 1]++; for (let k = 0; k < K; k++) q[k + 1] += q[k]; for (let t = 0; t < n; t++) ordre[q[rang(note[t])]++] = t; for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) s[t * 3 + k] = x[ordre[t] * 3 + k]; return s;
}

// tout ce qu'il faut pour poser une paire : la forme, ses trois finesses, son ombre
export async function preparer(base, version, gauche, signal) {
  const [f, loin] = await Promise.all([lire(base + 'forme.bin' + version, signal), lireListe(base + 'loin.bin' + version, signal)]); signal?.throwIfAborted(); for (let k = 1; k < f.pos.length; k += 3) f.pos[k] -= HAUT; f.idx.push(loin); if (gauche?.fond) fermer(f, gauche.fond);
  f.idx = f.idx.map(i => trier(f.pos, i));
  f.sil = silhouette(f.pos, f.idx[2]); if (f.pos.length / 3 < 65536) f.idx = f.idx.map(i => Uint16Array.from(i)); return f;
}
