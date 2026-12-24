// PCS. · LA PAIRE : la forme construite pièce par pièce (_outils/modele.py), et ses matières calculées par la carte graphique.
// Rien n'est une photo étirée : la maille, la mousse, le cordon et la broderie sont des motifs qui se répètent, nets à toute distance.
import { lireListe, silhouette, trier } from './forme.js?v=20261224b';
import { cuire, auFil } from './soulier.js?v=20261224b';
const N = 11, DEG = Math.PI / 180;

export async function lire(url) {
  const b = await (await fetch(url)).arrayBuffer(), lt = new DataView(b).getUint32(0, true), tete = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lt)));
  const d = new Uint8Array(await new Response(new Blob([b.slice(4 + lt)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let nv = 0, ni = 0; for (const p of tete.pieces) { nv += p.n; ni += p.i; } const g = { pos: new Float32Array(nv * 3), nor: new Int8Array(nv * 3), uv: new Float32Array(nv * 2), am: new Uint8Array(nv * 2), idx: new Uint32Array(ni), nv, ni };
  let o = 0, v0 = 0, i0 = 0; const seize = (n, dim, ecrire) => { for (let c = 0; c < dim; c++) for (let i = 0, s = 0; i < n; i++) { const j = o + c * n + i; s = (s + d[j] + (d[j + dim * n] << 8)) & 65535; ecrire(i, c, s / 65535); } o += 2 * dim * n; };
  for (const p of tete.pieces) { const n = p.n;
    seize(n, 3, (i, c, x) => { g.pos[(v0 + i) * 3 + c] = tete.min[c] + x * tete.ech; });
    for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < n; i++) { s = (s + d[o + c * n + i]) & 255; g.nor[(v0 + i) * 3 + c] = s; } o += 3 * n;
    seize(n, 2, (i, c, x) => { g.uv[(v0 + i) * 2 + c] = p.uv[c] + x * p.uv[2]; });
    for (let i = 0, s = 0; i < n; i++) { s = (s + d[o + i]) & 255; g.am[(v0 + i) * 2] = s; g.am[(v0 + i) * 2 + 1] = p.m; } o += n;
    for (let i = 0, s = 0; i < p.i; i++) { const z = d[o + i] | d[o + p.i + i] << 8 | d[o + 2 * p.i + i] << 16; s += z & 1 ? -(z + 1) / 2 : z / 2; g.idx[i0 + i] = s + v0; } o += 3 * p.i; v0 += n; i0 += p.i; }
  return g;
}

export function assembler(l, haut) {
  const nv = l.reduce((a, g) => a + g.nv, 0), ni = l.reduce((a, g) => a + g.ni, 0), P = new Float32Array(nv * 3), M = new Int8Array(nv * 3), U = new Float32Array(nv * 2), A = new Uint8Array(nv * 2), I = new Uint32Array(ni); let v = 0, i = 0;
  for (const g of l) { P.set(g.pos, v * 3); M.set(g.nor, v * 3); U.set(g.uv, v * 2); A.set(g.am, v * 2); for (let k = 0; k < g.ni; k++) I[i + k] = g.idx[k] + v; v += g.nv; i += g.ni; }
  for (let k = 1; k < P.length; k += 3) P[k] -= haut; return { P, M, U, A, I };
}

// ── les motifs : rouge = nuance, vert = relief, bleu = seconde couleur. Chacun se répète sans couture sur son carreau.
const MOTIFS = `precision highp float; precision highp int; uniform int uK; varying vec2 u;
float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec2 h2(vec2 p) { return vec2(h1(p + 3.1), h1(p + 17.7)); }
float br(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, per), b = mod(i + 1., per); return mix(mix(h1(a), h1(vec2(b.x, a.y)), f.x), mix(h1(vec2(a.x, b.y)), h1(b), f.x), f.y); }
float brume(vec2 p, vec2 per) { return br(p, per) * .55 + br(p * 2., per * 2.) * .3 + br(p * 4., per * 4.) * .15; }
vec3 cellules(vec2 p, float n) { vec2 per = n > 0. ? vec2(n) : vec2(11., 14.); vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = mod(i + g, per), o = g + .5 + (h2(c) - .5) * .86 - f; float d = dot(o, o); if (d < a) { b = a; a = d; id = c; } else b = min(b, d); } return vec3(sqrt(a), sqrt(b), h1(id + 5.)); }
void main() { vec3 c = vec3(.5, .5, 0.); vec2 q = u;
  if (uK == 0 || uK == 8) { // la maille : des trous en quinconce, un fil qui tourne autour
    vec2 n = vec2(8., 10.), p = q * n; p.x += mod(floor(p.y), 2.) * .5; vec2 f = fract(p) - .5; float d = length(f * vec2(1., .866)); float trou = smoothstep(.30, .215, d); float fil = .5 + .5 * sin((q.x * 8. + q.y * 10.) * 6.2832 * 2.) * sin((q.x * 8. - q.y * 10.) * 6.2832 * 2.);
    float br_ = brume(q * 48., vec2(48.)); c = vec3(.47 + .16 * (br_ - .5) + .10 * (fil - .5), smoothstep(.20, .46, d) * (.86 + .14 * fil), trou); }
  else if (uK == 1) { // la mousse : des grains gonflés, serrés les uns contre les autres
    vec2 w = vec2(brume(q * 12., vec2(12.)), brume(q * 12. + 40., vec2(12.))) - .5; vec3 g = cellules(q * vec2(11., 14.) + w * 1.5, 0.); float b = g.y - g.x, bomb = 1. - exp(-b * 3.2); c = vec3(.47 + .04 * (g.z - .5) + .06 * bomb, bomb * (.78 + .22 * g.z) + .05 * (brume(q * 64., vec2(64.)) - .5), (1. - smoothstep(0., .22, b)) * .55); }
  else if (uK == 2) { float b = brume(q * 40., vec2(40.)); c = vec3(.5 + .04 * (b - .5), .5 + .3 * (b - .5), 0.); }
  else if (uK == 3) { float b = brume(q * 64., vec2(64.)), g = br(q * 256., vec2(256.)); c = vec3(.5 + .10 * (b - .5), .5 + .35 * (g - .5) + .2 * (b - .5), 0.); }
  else if (uK == 4) { // le cordon : une tresse en chevrons, deux files de points noirs
    float A = q.x * 10., L = q.y * 14.; vec2 e = vec2(A + L, L - A) * .5; vec2 f = fract(e * 2.) - .5; float pair = mod(floor(e.x * 2.) + floor(e.y * 2.), 2.); float m = pair > .5 ? abs(f.x) : abs(f.y), lg = pair > .5 ? abs(f.y) : abs(f.x); float b = (1. - smoothstep(.30, .52, m)) * (1. - .35 * smoothstep(.25, .5, lg));
    float s1 = abs(fract(q.x * 2. + q.y * 2.) - .5) , t = fract(q.y * 7. + step(.5, fract(q.x * 1. + q.y * 1.)) * .5); float pt = step(s1, .085) * smoothstep(.0, .06, t) * smoothstep(.40, .34, t); c = vec3(.46 + .10 * b + .06 * (br(q * vec2(60., 90.), vec2(60., 90.)) - .5), b, pt * .94); }
  else if (uK == 5) { // la broderie : des fils serrés, posés en travers
    float L = q.x * 12., i = floor(L), f = fract(L) - .5; float dec = h1(vec2(i, 3.)); float b = sqrt(max(0., 1. - f * f * 3.6)); float fibre = br(vec2(L * 6., (q.y + dec) * 10.), vec2(72., 10.)); c = vec3(.44 + .10 * b + .05 * (fibre - .5), b * .9 + .1 * fibre, (1. - b) * .55); }
  else if (uK == 6) { // le biais : des côtes fines, et sa piqûre
    float L = q.x * 26., f = fract(L) - .5, b = sqrt(max(0., 1. - f * f * 3.4)); float ondul = brume(vec2(q.x * 26., q.y * 30.), vec2(26., 30.)); float pq = smoothstep(.012, .004, abs(q.y - .115)) * smoothstep(.1, .2, fract(q.x * 9.)) * smoothstep(.9, .8, fract(q.x * 9.)); c = vec3(.46 + .10 * (b - .6) + .14 * (ondul - .5), b * .75 + .25 * ondul - pq * .5, pq * .7 + (1. - b) * .25); }
  else if (uK == 7) { vec3 g = cellules(q * 34., 34.); float b = 1. - exp(-(g.y - g.x) * 5.); c = vec3(.5, .7 * b + .3 * brume(q * 20., vec2(20.)), 0.); }
  else if (uK == 9) { // le dessous : des losanges qui accrochent
    vec2 e = vec2(q.x + q.y, q.x - q.y) * 3.; vec2 f = abs(fract(e) - .5); float d = max(f.x, f.y), l = 1. - smoothstep(.36, .44, d); c = vec3(.5, l, (1. - l) * .7); }
  else { float b = brume(q * 32., vec2(32.)); c = vec3(.5 + .1 * (b - .5), b, 0.); }
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`;

//               couleur          creux ou 2e couleur   carreau (x, y)      relief   grain
const MATIERES = [['#f0801c', '#7a2e05', .0632, .0684, .00085, .88], ['#f4f4f1', '#cfcfc9', .200, .200, .00420, .74], ['#f1f1ec', '#f1f1ec', .060, .060, .00006, .55], ['#1b1c1f', '#1b1c1f', .050, .050, .00010, .56], ['#d98f12', '#17130d', 1, .0520, .00110, .74],
  ['#f7f6f2', '#c9c7c0', .0420, .0420, .00070, .62], ['#d8841f', '#8a4a0c', .0600, 1, .00050, .92], ['#ffffff', '#ffffff', .050, .050, .00012, .50], ['#c4620f', '#5a2204', .0632, .0684, .0007, .95], ['#eceae4', '#cfcdc6', .120, .120, .0030, .60], ['#3a2c26', '#3a2c26', .08, .08, .0003, .95]];


export function matiere(T, motifs, cuir) {
  const lin = h => new T.Color(h), U = { uMat: { value: motifs }, uCuir: { value: cuir }, uA: { value: MATIERES.map(m => lin(m[0])) }, uB: { value: MATIERES.map(m => lin(m[1])) }, uP: { value: MATIERES.map(m => new T.Vector4(m[2], m[3], m[4], m[5])) } };
  const m = new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: 1 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = 'attribute vec2 am; varying vec2 vU; varying float vAo, vGr; flat varying float vK;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv; vAo = am.x / 255.; vK = am.y; vGr = length(modelMatrix[1].xyz);');
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uMat; uniform sampler2D uCuir; uniform vec3 uA[${N}], uB[${N}]; uniform vec4 uP[${N}]; varying vec2 vU; varying float vAo, vGr; flat varying float vK;\n` + s.fragmentShader
      .replace('#include <map_fragment>', `int k = int(vK + .5); vec4 mP = uP[k]; vec2 mQ = vU / mP.xy, mX = dFdx(mQ), mY = dFdy(mQ); vec3 mM = texture(uMat, vec3(mQ, float(k))).rgb; vec2 eQ = vec2(vU.x / .54 + .5, 1. - (vU.y - .018) / .132), eX = dFdx(eQ), eY = dFdy(eQ);
        vec3 mC = mix(uA[k], uB[k], mM.b); if (k == 7) mC = textureGrad(uCuir, eQ, eX, eY).rgb; float mAo = mix(.52, 1., vAo) * mix(.86, 1.06, mM.g); diffuseColor.rgb = mC * (.4 + 1.2 * mM.r);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mP.w;')
      .replace('#include <normal_fragment_maps>', `{ float hx = texture(uMat, vec3(mQ + mX, float(k))).g - mM.g, hy = texture(uMat, vec3(mQ + mY, float(k))).g - mM.g; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection; vec3 gr = sign(dt) * (hx * r1 + hy * r2) * mP.z * vGr; normal = normalize(abs(dt) * normal - gr); }`)
      .replace('#include <aomap_fragment>', 'float mO = mix(.30, 1., vAo) * mix(.80, 1.05, mM.g); vec3 mT = mix(vec3(mO), pow(vec3(mO), vec3(1.) - .45 * diffuseColor.rgb), .8); reflectedLight.indirectDiffuse *= mT; reflectedLight.indirectSpecular *= mO; reflectedLight.directDiffuse *= mAo; reflectedLight.directSpecular *= mAo;'); };
  m.customProgramCacheKey = () => 'paire'; return m;
}

// la paire prête à poser : la forme de chaque pied, sa matière, et la hauteur retirée pour que l'origine soit au milieu
export const HAUT = .22;
// lire et assembler les deux pieds : du calcul pur, fait dans le fil à part (lecteur.js)
export async function lirePaire(base, V) {
  const [f, lh, lm, l1, l2] = await Promise.all([lire(base + 'forme.bin' + V), lire(base + 'hue.bin' + V), lire(base + 'man.bin' + V), lireListe(base + 'loin-hue.bin' + V), lireListe(base + 'loin-man.bin' + V)]);
  return [[lh, l1], [lm, l2]].map(([l, x]) => { const g = assembler([f, l], HAUT); return { ...g, I: trier(g.P, g.I), loin: trier(g.P, x), sil: silhouette(g.P, x) }; });
}
export async function chargerPaire(T, r, base, { fin = 512, pas = () => {} } = {}) {
  const V = new URL(import.meta.url).search, abs = new URL(base, location.href).href, image = n => new T.TextureLoader().loadAsync(base + n + V).then(t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; pas(); return t; });
  const pieds = auFil({ paire: abs, version: V }).catch(() => lirePaire(abs, V)).then(p => { pas(); pas(); pas(); return p; }), [[h, m], ch, cm, motifs] = await Promise.all([pieds, image('cuir-hue.webp'), image('cuir-man.webp'), cuire(T, r, fin, N, MOTIFS)]);
  const pied = (d, cuir) => { const g = new T.BufferGeometry(), at = (n, a, k, norme) => g.setAttribute(n, new T.BufferAttribute(a, k, norme)); at('position', d.P, 3); at('normal', d.M, 3, true); at('uv', d.U, 2); at('am', d.A, 2); g.setIndex(new T.BufferAttribute(d.I, 1)); g.computeBoundingSphere(); g.computeBoundingBox();
    const lo = new T.BufferGeometry(); for (const n in g.attributes) lo.setAttribute(n, g.attributes[n]); lo.setIndex(new T.BufferAttribute(d.loin, 1)); lo.boundingSphere = g.boundingSphere; lo.boundingBox = g.boundingBox; const o = new T.BufferGeometry(); o.setAttribute('position', new T.BufferAttribute(d.sil.P, 3)); o.setIndex(new T.BufferAttribute(d.sil.I, 1)); return { g, loin: lo, sil: o, m: matiere(T, motifs, cuir) }; };
  return { hue: pied(h, ch), man: pied(m, cm) };
}
