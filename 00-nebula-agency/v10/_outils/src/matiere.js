// Les matières : laque, métal, verre, cuir, tissu, bois, pierre… éclairées par un studio photo calculé. Et le lecteur des mondes (.bin).
import { BufferAttribute, BufferGeometry, Color, CustomBlending, DataTexture, DataUtils, GLSL3, HalfFloatType, LinearFilter, LinearMipmapLinearFilter, Mesh, OneFactor, OneMinusSrcAlphaFactor, RawShaderMaterial, RepeatWrapping, ClampToEdgeWrapping, RGBAFormat, Sphere, Texture, Vector3 } from 'three';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
const V = new URL(import.meta.url).search, lisse = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const lin = h => { const c = new Color(h); return new Vector3(c.r, c.g, c.b); };
// ---- deux textures fabriquées ici : les reliefs fins (cuir, toile) et les nuances (bois, marbre, feuillage)
function reliefs(n = 256) {
  let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, d = (a, b) => { let x = Math.abs(a - b); return Math.min(x, n - x); };
  const G = 26, pas = n / G, P = []; for (let i = 0; i < G * G; i++) P.push([(i % G + .15 + r() * .7) * pas, (Math.floor(i / G) + .15 + r() * .7) * pas]);
  const cuir = new Float32Array(n * n), toile = new Float32Array(n * n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let a = 9e9, b = 9e9; const gx = Math.floor(x / pas), gy = Math.floor(y / pas); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const p = P[((gy + j + G) % G) * G + (gx + i + G) % G], q = Math.hypot(d(x, p[0]), d(y, p[1])); if (q < a) { b = a; a = q; } else if (q < b) b = q; } cuir[y * n + x] = Math.min(1, (b - a) / 3.6); const u = x / n * 6.2832 * 32, v = y / n * 6.2832 * 32, o = Math.sin(u) * Math.sin(v) > 0; toile[y * n + x] = o ? Math.abs(Math.sin(v)) : .75 * Math.abs(Math.sin(u)); }
  const e = new Uint8Array(n * n * 4), k = (h, x, y) => h[((y + n) % n) * n + (x + n) % n]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) e.set([cuir, toile].flatMap(h => [128 + (k(h, x + 1, y) - k(h, x - 1, y)) * 110, 128 + (k(h, x, y + 1) - k(h, x, y - 1)) * 110]), (y * n + x) * 4); return e;
}
function nuances(n = 256) {
  let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, oct = (f) => { const g = Array.from({ length: f * f }, r); return (x, y) => { const u = x / n * f, v = y / n * f, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b), q = (p, w) => g[((w % f) + f) % f * f + ((p % f) + f) % f]; return (q(i, j) * (1 - A) + q(i + 1, j) * A) * (1 - B) + (q(i, j + 1) * (1 - A) + q(i + 1, j + 1) * A) * B; }; };
  const O = [4, 8, 16, 32, 64].map(oct), F = [40, 80].map(oct), e = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0, a = .5; for (const o of O) { v += o(x, y) * a; a *= .5; } const f = F[0](x, y) * .6 + F[1](x, y) * .4; e.set([v / .97 * 255, f * 255, r() * 255, Math.pow(1 - Math.min(1, Math.abs(v / .97 - .5) * 9), 2) * 255], (y * n + x) * 4); } return e;
}
const tuile = (d, n = 256) => { const t = new DataTexture(d, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
let RE, NU; export const commun = { uTemps: { value: 0 } };
// ---- le studio : un dôme de couleur et des boîtes à lumière, qui se reflètent dans tout
export function studio(l, w = 256, h = 128) {
  const cl = new Vector3(...l.cle).normalize(), az = Math.atan2(cl.z, cl.x), el = Math.asin(cl.y), H = lin(l.ciel), B = lin(l.sol), M = lin(l.halo ?? l.ciel), S = lin(l.soleil), I = lin(l.contre ?? '#ffd7ef'), D = new Uint16Array(w * h * 4), tour = a => Math.abs(((a + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI);
  const boites = [[az, el, .62, .34, 5.2, S], [az + 2.5, .42, .13, .62, 4.2, H], [az - 1.75, .3, .16, .7, 3.4, I], [az + 1.3, .95, .5, .1, 2.6, S], [az + 3.6, .12, .5, .07, 1.8, M]];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const t = (.5 - (y + .5) / h) * Math.PI, a = ((x + .5) / w - .5) * 6.28318, c = [0, 0, 0], k = lisse(-.35, .5, Math.sin(t)), m = Math.exp(-Math.pow(t / .32, 2)) * .55; const d = ['x', 'y', 'z'].map(q => (B[q] * .34 * (1 - k) + H[q] * .52 * k) * (1 - m) + M[q] * .8 * m);
    for (const [A, E, W, K, f, C] of boites) { const u = tour(a - A) * Math.cos(t), v = Math.abs(t - E), g = lisse(W, W * .82, u) * lisse(K, K * .82, v) * f * (.75 + .25 * lisse(K, 0, v)); d[0] += C.x * g; d[1] += C.y * g; d[2] += C.z * g; } for (let j = 0; j < 3; j++) D[(y * w + x) * 4 + j] = DataUtils.toHalfFloat(d[j]); D[(y * w + x) * 4 + 3] = DataUtils.toHalfFloat(1); }
  const e = new DataTexture(D, w, h, RGBAFormat, HalfFloatType); e.wrapS = RepeatWrapping; e.wrapT = ClampToEdgeWrapping; e.minFilter = LinearMipmapLinearFilter; e.magFilter = LinearFilter; e.generateMipmaps = true; e.needsUpdate = true; return e;
}
const SOMMET = `precision highp float; precision highp int;
uniform mat4 modelMatrix, viewMatrix, projectionMatrix; in vec4 position; in vec4 normal; in vec4 color;
out vec3 vN, vM, vL, vNl; out vec4 vC; out vec2 vO; flat out int vT;
void main(){ vec3 p = position.xyz * ${(12 / 32767).toExponential(9)}; vL = p; vNl = normal.xyz; vec4 m = modelMatrix * vec4(p, 1.); vM = m.xyz; mat3 k = mat3(modelMatrix); float t = floor(position.w / 1000. + .001); vT = int(t);
  vN = k * (normal.xyz / vec3(dot(k[0], k[0]), dot(k[1], k[1]), dot(k[2], k[2]))); vC = color; vO = vec2(normal.w, (position.w - t * 1000.) / 900.); gl_Position = projectionMatrix * viewMatrix * m; }`;
const FOND = `precision highp float; precision highp int; precision highp sampler2D;
in vec3 vN, vM, vL, vNl; in vec4 vC; in vec2 vO; flat in int vT; out vec4 sortie;
uniform vec3 uCle, uCleC, uHaut, uSol, uBrume, uOeil, uLueur, uTeinte; uniform float uBlanc, uForce, uFeux, uLoin, uR, uVoile, uTemps, uVerre; uniform sampler2D uStudio, uRelief, uNuance;
#ifdef SOL
uniform sampler2D uCarte; uniform vec3 uTaches[6];
#endif
//                              satin laque verre metal tissu bois cuir papier feuille ecran pierre grille creme
const float RUDE[13] = float[13](.36,  .07,  .03,  .2,  .92,  .42, .46,  .95,   .52,   .06,  .4,   .34,   .5);
const float VERNIS[13] = float[13](.35, 1.,  1.,   0.,  0.,   .4,  .22,  0.,    .22,   1.,   .3,   0.,    .15);
vec3 env(vec3 d, float r){ return textureLod(uStudio, vec2(atan(d.z, d.x) * .1591549 + .5, acos(clamp(d.y, -1., 1.)) * .3183099), r).rgb; }
vec3 ton(vec3 c){ float x = min(c.r, min(c.g, c.b)), o = x < .08 ? x - 6.25 * x * x : .04; c -= o; float p = max(c.r, max(c.g, c.b)); if (p < .74) return c; float d = .26, n = 1. - d * d / (p + d - .74); c *= n / p; return mix(vec3(n), c, 1. / (.13 * (p - n) + 1.)); }
void main(){
  vec3 n = normalize(vN), v = normalize(uOeil - vM); float ao = vC.a, om = clamp(vO.x, 0., 1.); int T = vT;
  vec3 al = mix(pow(vC.rgb, vec3(2.2)), vec3(.8), uBlanc) * uTeinte; float ru = RUDE[T], ve = VERNIS[T], me = T == 3 || T == 11 ? 1. : 0., so = 0.;
  if (T >= 4 || T == 0) { vec3 a = abs(normalize(vNl)); vec2 q; vec3 t, b; if (a.y > a.x && a.y > a.z) { q = vL.xz; t = vec3(1., 0., 0.); b = vec3(0., 0., 1.); } else if (a.x > a.z) { q = vL.zy; t = vec3(0., 0., 1.); b = vec3(0., 1., 0.); } else { q = vL.xy; t = vec3(1., 0., 0.); b = vec3(0., 1., 0.); }
    if (T == 4) { vec2 e = texture(uRelief, q * 1.5).ba - .5; n = normalize(n - (t * e.x + b * e.y) * 1.1); so = .5; al *= .93 + .14 * texture(uNuance, q * 1.2).g; }
    else if (T == 6) { vec2 e = texture(uRelief, q * 1.7).rg - .5; n = normalize(n - (t * e.x + b * e.y) * .85); al *= .92 + .16 * texture(uNuance, q * .6).r; }
    else if (T == 5) { float g = texture(uNuance, vec2(q.x * .32, q.y * 3.1) + texture(uNuance, q * .2).r * .16).r, f = texture(uNuance, vec2(q.x * .8, q.y * 9.)).g; al *= mix(.62, 1.16, smoothstep(.25, .72, g)) * (.9 + .2 * f); ru += .1 * f; }
    else if (T == 8) { float g = texture(uNuance, q * .85).r, f = texture(uNuance, q * 2.4).g; al *= .72 + .45 * g + .25 * f; }
    else if (T == 10) { float w = texture(uNuance, q * .16 + texture(uNuance, q * .1).r * .3).a, z = texture(uNuance, q * .5).r; al = mix(al * (.94 + .1 * z), al * vec3(.52, .5, .6), w * .5); }
    else if (T == 11) { vec2 g = abs(fract(q * 13.) - .5); float w = fwidth(q.x * 13.) + fwidth(q.y * 13.), k = smoothstep(.22, .34, max(g.x, g.y)); al *= mix(mix(.12, 1., k), .72, clamp(w * 1.4, 0., 1.)); }
    else if (T == 0) al *= .985 + .03 * texture(uNuance, q * 3.).b; }
#ifdef SOL
  if (vNl.y > .8 && vL.y > -.12) { vec3 c = texture(uCarte, vL.xz / (2. * uR) + .5).rgb; ao = c.r; om = c.g; for (int i = 0; i < 6; i++) { float d = length(vM.xz - uTaches[i].xy) / max(uTaches[i].z, .01); om *= mix(.4, 1., smoothstep(.1, 1., d)); ao *= mix(.66, 1., smoothstep(0., .9, d)); } om = mix(1., om, uVoile); ao = mix(1., ao, uVoile); }
#endif
  if (dot(n, v) < 0.) n = normalize(n - 1.04 * dot(n, v) * v);
  float nv = max(dot(n, v), 0.), fr = pow(1. - nv, 5.), l = dot(n, uCle), enr = T == 12 ? .3 : T == 8 ? .28 : T == 4 ? .12 : .02, d = clamp((l + enr) / (1. + enr), 0., 1.) * mix(.04, 1., om);
  vec3 r = reflect(-v, n), h = normalize(uCle + v); float nh = max(dot(n, h), 0.);
#ifdef VERRE
  float bord = pow(1. - nv, 2.2), al2 = clamp(mix(.09, .62, bord) * uVerre, 0., 1.); vec3 ir = .5 + .5 * cos(6.2832 * (vec3(0., .33, .67) + nv * 1.25 + n.y * .35 + n.x * .2));
  vec3 g = al * (uHaut * .5 + uCleC * .28 * (.4 + .6 * om)) * al2 + env(r, .8) * (.05 + .95 * fr) * 1.15 + ir * bord * .24 * (uHaut + .4) + uCleC * (pow(nh, 260.) * 2.6 + pow(nh, 40.) * .1) * om; g += al * vO.y * uFeux;
  g *= uForce; float w = clamp((length(vM - uOeil) - uLoin) / 60., 0., .9) * .6; sortie = vec4(pow(ton(g), vec3(1. / 2.2)), clamp(al2 + max(g.r, max(g.g, g.b)) * .3, 0., 1.)) * (1. - w); return;
#endif
  vec3 amb = mix(uSol, uHaut, n.y * .5 + .5) * (.35 + .65 * ao) * ao + env(n, 5.6) * .3 * ao;
  vec3 dif = al * (amb + uCleC * d * mix(.7, 1., ao)); if (T == 12 || T == 8) dif += al * al * uCleC * .3 * clamp(.5 - l, 0., 1.) * om;
  vec3 f0 = mix(vec3(.04), pow(al, vec3(.8)) * 1.08, me), F = f0 + (max(vec3(1. - ru), f0) - f0) * fr; float occ = clamp(pow(nv + ao, 1. + ru) - 1. + ao, 0., 1.) * mix(.45, 1., om);
  float x = 2. / max(ru * ru * ru * ru, .0009) - 2.; vec3 sp = env(r, ru * 6.4) * F * occ + F * uCleC * min(pow(nh, x) * (x + 2.) * .06, 6.) * om * step(0., l);
  vec3 c = dif * (1. - me * .4) + sp * mix(1., 1.42, me) + me * al * uCleC * .1 * ao + so * al * pow(1. - nv, 3.) * (uHaut + uCleC * .3) * ao;
  if (ve > 0.) { float fv = ve * (.04 + .96 * fr); c = c * (1. - fv) + env(r, T == 10 ? 4.2 : .7) * fv * occ + ve * uCleC * pow(nh, 420.) * 1.6 * om * step(0., l); }
  if (T == 9) c = al * 1.02 * mix(.12, 1., uFeux) + env(r, .9) * (.035 + .9 * fr) * .8; else c = mix(c, al * uLueur * 1.7, vO.y * uFeux);
  c = ton(c * uForce); c = mix(c, uBrume, clamp((length(vM - uOeil) - uLoin) / 60., 0., .9));
  sortie = vec4(pow(clamp(c, 0., 1.), vec3(1. / 2.2)), 1.); }`;
/** verre : true = vitre */
export function matiere(l, carte, R, verre) {
  RE ||= tuile(reliefs()); NU ||= tuile(nuances()); l.studio ||= studio(l); const cle = new Vector3(...l.cle).normalize();
  const u = { uCle: { value: cle }, uCleC: { value: lin(l.soleil).multiplyScalar(l.fs ?? 1.02) }, uHaut: { value: lin(l.ciel).multiplyScalar(l.fc ?? .5) }, uSol: { value: lin(l.sol).multiplyScalar(l.fb ?? .3) }, uBrume: { value: lin(l.brume ?? l.ciel) }, uLueur: { value: lin(l.lueur ?? '#fff2cf') }, uStudio: { value: l.studio }, uRelief: { value: RE }, uNuance: { value: NU },
    uForce: { value: l.force ?? 1 }, uFeux: { value: 1 }, uTemps: commun.uTemps, uTeinte: { value: new Vector3(1, 1, 1) }, uBlanc: { value: l.blanc ?? 0 }, uLoin: { value: l.loin ?? 34 }, uR: { value: R || 1 }, uOeil: { value: new Vector3() }, uVoile: { value: 1 }, uVerre: { value: l.verre ?? 1 } };
  if (carte) { u.uCarte = { value: carte }; u.uTaches = { value: Array.from({ length: 6 }, () => new Vector3(999, 999, .01)) }; }
  return new RawShaderMaterial({ glslVersion: GLSL3, vertexShader: SOMMET, fragmentShader: FOND, uniforms: u, defines: { ...(carte ? { SOL: 1 } : {}), ...(verre ? { VERRE: 1 } : {}) }, ...(verre ? { transparent: true, depthWrite: false, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } : {}) });
}
export async function lireMonde(nom, base = 'assets/3d/') {
  await MeshoptDecoder.ready; const b = await (await fetch(base + nom + '.bin' + V)).arrayBuffer(), n = new DataView(b).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n;
  const L = [[t.nv, 8, 'V'], [t.nv, 8, 'V'], [t.nv, 4, 'V'], [t.ni, 2, 'I']].map(([k, s, q], i) => { const d = new Uint8Array(k * s + (4 - (k * s) % 4) % 4), src = new Uint8Array(b, o, t.tailles[i]); o += t.tailles[i]; q === 'V' ? MeshoptDecoder.decodeVertexBuffer(d.subarray(0, k * s), k, s, src) : MeshoptDecoder.decodeIndexBuffer(d.subarray(0, k * s), k, s, src); return d.buffer; });
  const G = {}, vitres = []; for (const g of t.groupes) { const e = new BufferGeometry();
    e.setAttribute('position', new BufferAttribute(new Int16Array(L[0], g.v * 8, g.nv * 4), 4)); e.setAttribute('normal', new BufferAttribute(new Int16Array(L[1], g.v * 8, g.nv * 4), 4, true)); e.setAttribute('color', new BufferAttribute(new Uint8Array(L[2], g.v * 4, g.nv * 4), 4, true));
    e.setIndex(new BufferAttribute(new Uint16Array(L[3], g.i * 2, g.ni), 1)); e.boundingSphere = new Sphere(new Vector3(), g.r); const q = { geo: e, pivot: g.pivot, sol: g.sol, r: g.r }; g.nom.endsWith('~v') ? vitres.push([g.nom.slice(0, -2), q]) : G[g.nom] = q; }
  for (const [k, q] of vitres) G[k] ? G[k].vitre = q : G[k] = Object.assign(q, { seul: true });                 // le verre suit l'objet qui le porte
  return { ...t, G };
}
/** un objet et ses vitres ; mv = la matière du verre */
export function objet(g, mat, mv) { const m = new Mesh(g.geo, g.seul ? mv : mat); m.position.set(...g.pivot); if (g.seul) m.renderOrder = 3; if (g.vitre && mv) { const w = new Mesh(g.vitre.geo, mv); w.renderOrder = 3; m.add(w); } return m; }
export function boite(g) { if (g.boite) return g.boite; const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], z = 12 / 32767; for (const q of [g, g.vitre]) if (q) { const a = q.geo.attributes.position.array; for (let k = 0; k < a.length; k += 4) for (let j = 0; j < 3; j++) { lo[j] = Math.min(lo[j], a[k + j]); hi[j] = Math.max(hi[j], a[k + j]); } } return g.boite = { c: new Vector3((lo[0] + hi[0]) / 2 * z, (lo[1] + hi[1]) / 2 * z, (lo[2] + hi[2]) / 2 * z), r: Math.max(hi[0] - lo[0], hi[1] - lo[1]) / 2 * z }; }
export const image = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => { const t = new Texture(i); t.flipY = false; t.minFilter = LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; ok(t); }; i.onerror = non; i.src = src + V; });
