// PCS. · LES PAIRES : la forme de chaque modèle (_outils/chaussure.py) et ses matières, calculées par la carte graphique.
// Deux images dessinées par paire (la couleur, le relief et la matière) ; par-dessus, le grain vrai de chaque matière, net à toute distance.
const N = 16;
import { HAUT, preparer as preparerForme } from './forme.js?v=20261224j';
export { HAUT };
const VERSION = new URL(import.meta.url).search;
// la lecture se fait dans un fil à part ; s'il n'existe pas sur l'appareil, on lit ici
const fils = [null, null], attente = new Map(); let suivant = 0; // un fil pour les formes, un pour les images : elles s'ouvrent en même temps
export function auFil(m, signal) {
  const k = m.url ? 1 : 0; if (fils[k] === null) try { const w = fils[k] = new Worker(new URL('./lecteur.js' + VERSION, import.meta.url), { type: 'module' }); w.onmessage = ({ data: { n, f, e } }) => { const a = attente.get(n); if (!a) return; attente.delete(n); f ? a.ok(f) : a.non(new Error(e)); }; w.onerror = () => { fils[k] = false; attente.forEach((a, n) => { if (a.k === k) { a.non(new Error('fil')); attente.delete(n); } }); }; } catch (e) { fils[k] = false; }
  return new Promise((ok, non) => { if (!fils[k]) return non(new Error('fil')); const n = ++suivant; attente.set(n, { ok, non, k }); fils[k].postMessage({ n, ...m });
    signal?.addEventListener('abort', () => { if (attente.delete(n)) { non(signal.reason); fils[k] && fils[k].postMessage({ n, stop: true }); } }, { once: true }); }); // plus demandée : le téléchargement s'arrête aussitôt, la place est libre pour la suivante
}
const forme = (base, version, gauche, signal) => auFil({ base: new URL(base, location.href).href, version, gauche: gauche && { fond: gauche.fond } }, signal).catch(e => { signal?.throwIfAborted(); return preparerForme(base, version, gauche, signal); });

// ── les motifs : rouge = nuance, vert = relief, bleu = creux sombre. Chacun se répète sans couture sur son carreau.
const MOTIFS = `precision highp float; precision highp int; uniform int uK; varying vec2 u;
float h1(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
vec2 h2(vec2 p) { return vec2(h1(p + 3.1), h1(p + 17.7)); }
float br(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, per), b = mod(i + 1., per); return mix(mix(h1(a), h1(vec2(b.x, a.y)), f.x), mix(h1(vec2(a.x, b.y)), h1(b), f.x), f.y); }
float brume(vec2 p, vec2 per) { return br(p, per) * .55 + br(p * 2., per * 2.) * .3 + br(p * 4., per * 4.) * .15; }
vec3 cellules(vec2 p, vec2 per) { vec2 i = floor(p), f = fract(p); float a = 9., b = 9.; vec2 id = vec2(0.); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)), c = mod(i + g, per), o = g + .5 + (h2(c) - .5) * .86 - f; float d = dot(o, o); if (d < a) { b = a; a = d; id = c; } else b = min(b, d); } return vec3(sqrt(a), sqrt(b), h1(id + 5.)); }
vec3 tisse(vec2 q, float n, float fin) { vec2 p = q * n, i = floor(p), f = fract(p) - .5; float pair = mod(i.x + i.y, 2.), a = pair > .5 ? f.x : f.y, l = pair > .5 ? f.y : f.x; float rond = sqrt(max(0., 1. - a * a * 3.7)), arc = sqrt(max(0., 1. - l * l * 2.6)); float fil = br(pair > .5 ? vec2(p.x * 5., p.y * 1.5) : vec2(p.x * 1.5, p.y * 5.), pair > .5 ? vec2(n * 5., n * 1.5) : vec2(n * 1.5, n * 5.)); float n1 = h1(mod(pair > .5 ? vec2(i.x, 1.) : vec2(2., i.y), n) + 7.); float b = rond * arc; return vec3(.5 + .10 * (b - .6) + fin * (fil - .5) + .07 * (n1 - .5), b * (.86 + .14 * fil), (1. - smoothstep(.1, .62, b)) * .55); }
void main() { vec3 c = vec3(.5, .5, 0.); vec2 q = u;
  if (uK == 0) { vec3 g = cellules(q * 46., vec2(46.)); float b = 1. - exp(-(g.y - g.x) * 6.); c = vec3(.5 + .02 * (g.z - .5), .55 + .3 * b + .15 * brume(q * 24., vec2(24.)), (1. - b) * .10); }
  else if (uK == 1) c = tisse(q, 16., .16);
  else if (uK == 2) { float a = brume(q * 90., vec2(90.)), b = br(q * 256., vec2(256.)), g = brume(q * 10., vec2(10.)); c = vec3(.5 + .20 * (a - .5) + .12 * (g - .5) + .08 * (b - .5), .4 * a + .4 * b + .1, 0.); }
  else if (uK == 3) { vec2 w = vec2(brume(q * 9., vec2(9.)), brume(q * 9. + 40., vec2(9.))) - .5; vec3 g = cellules(q * 26. + w * 1.6, vec2(26.)), g2 = cellules(q * 64., vec2(64.)); float b = 1. - exp(-(g.y - g.x) * 5.), b2 = 1. - exp(-(g2.y - g2.x) * 5.); c = vec3(.5 + .03 * (g.z - .5), .72 * b + .16 * b2 + .12 * g.z, (1. - b) * .16); }
  else if (uK == 4) { float b = brume(q * 40., vec2(40.)), g = br(q * 200., vec2(200.)); c = vec3(.5 + .03 * (b - .5), .5 + .3 * (b - .5) + .2 * (g - .5), 0.); }
  else if (uK == 5) { vec2 e = vec2(q.x + q.y, q.x - q.y) * 2., f = abs(fract(e) - .5); float d = max(f.x, f.y), l = smoothstep(.36, .43, d); c = vec3(.5, l, (1. - l) * .8); }
  else if (uK == 6) { float A = q.x * 9., L = q.y * 9.; vec2 e = vec2(A + L, L - A), f = fract(e) - .5; float pair = mod(floor(e.x) + floor(e.y), 2.), m = pair > .5 ? abs(f.x) : abs(f.y), lg = pair > .5 ? abs(f.y) : abs(f.x), b = sqrt(max(0., 1. - m * m * 3.6)) * (1. - .5 * lg); c = vec3(.5 + .10 * (b - .6), b, (1. - smoothstep(.2, .6, b)) * .35); }
  else if (uK == 7) { vec2 p = q * vec2(26., 30.); p.x += mod(floor(p.y), 2.) * .5; vec2 f = fract(p) - .5; float d = length(f * vec2(1., .9)); float b = smoothstep(.55, .1, d); c = vec3(.5 + .08 * (brume(q * 30., vec2(30.)) - .5), b, (1. - b) * .18); }
  else if (uK == 8) { vec2 n = vec2(12., 14.), p = q * n; p.x += mod(floor(p.y), 2.) * .5; vec2 f = fract(p) - .5; float d = length(f * vec2(1., .9)), trou = smoothstep(.31, .20, d); c = vec3(.5, smoothstep(.18, .48, d), trou * .9); }
  else if (uK == 9) c = vec3(.5, .5 + .2 * (br(q * vec2(200., 4.), vec2(200., 4.)) - .5), 0.);
  else if (uK == 10) { vec2 w = vec2(brume(q * 8., vec2(8.)), brume(q * 8. + 30., vec2(8.))) - .5; vec3 g = cellules(q * vec2(17., 21.) + w * 2.2, vec2(17., 21.)), g2 = cellules(q * vec2(44., 40.) + w * 3., vec2(44., 40.)); float b = 1. - exp(-(g.y - g.x) * 7.), f = smoothstep(.80, .95, h1(vec2(g.z * 91., 3.))); c = vec3(.5 + .34 * (g.z - .5) + .14 * (g2.z - .5) + .12 * (brume(q * 70., vec2(70.)) - .5), .75 * b + .25 * g2.z - .5 * f, clamp((1. - b) * .30 + f * .55 * smoothstep(.3, .8, g2.z) + smoothstep(.965, 1., g2.z) * .8, 0., 1.)); }
  else if (uK == 11) c = vec3(.5, .5, 0.);
  else if (uK == 12) { float x = abs(fract(q.x * 2.) - .5) * 2., y = fract(q.y * 6. + x * 1.4), l = smoothstep(.30, .40, abs(y - .5)); c = vec3(.5, l, (1. - l) * .7); }
  else if (uK == 13) c = tisse(q, 32., .08);
  else if (uK == 14) { vec3 t = tisse(q, 22., .20); c = vec3(t.r, t.g, t.b * 1.1); }
  else { float b = brume(q * 60., vec2(60.)), g = br(q * 220., vec2(220.)); c = vec3(.5 + .03 * (b - .5), .5 + .4 * (b - .5) + .3 * (g - .5), 0.); }
  gl_FragColor = vec4(clamp(c, 0., 1.), 1.); }`;

//               carreau (px → unité)  relief  rugosité  métal  duvet
const p = 1 / 1600, MAT = [[70, 70, .00012, .46, 0, 0], [66, 66, .00075, .88, 0, .10], [80, 80, .00020, .97, 0, .42], [95, 95, .00055, .50, 0, 0], [120, 120, .00007, .56, 0, 0], [92, 92, .0040, .62, 0, 0], [1000, 40, .0007, .84, 0, .10], [70, 70, .0008, .95, 0, .15],
  [62, 62, .0011, .82, 0, .08], [60, 60, .00005, .30, .92, 0], [330, 330, .0011, .80, 0, 0], [100, 100, 0, .22, 0, 0], [110, 110, .0038, .62, 0, 0], [56, 56, .00030, .62, 0, .06], [60, 60, .0006, .40, .62, 0], [90, 90, .00012, .72, 0, 0]];

// un petit calcul par motif, préparés tous ensemble par la carte pendant que la page vit (un seul gros calcul la bloquait plusieurs secondes)
export async function cuire(T, r, taille, n, source) {
  const rt = new T.WebGLArrayRenderTarget(taille, taille, n, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 });
  const g = new T.PlaneGeometry(2, 2), s = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), src = source.replace('uniform int uK;', ''), l = Array.from({ length: n }, (_, k) => { const q = new T.Mesh(g, new T.ShaderMaterial({ defines: { uK: k }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: src, depthTest: false, depthWrite: false, toneMapped: false })); q.frustumCulled = false; s.add(q); return q; });
  const avant = r.getRenderTarget(); r.setRenderTarget(rt, 0); const prets = r.compileAsync(s, c); r.setRenderTarget(avant); await prets;
  const la = r.getRenderTarget(); l.forEach((q, k) => { l.forEach(x => { x.visible = x === q; }); r.setRenderTarget(rt, k); r.render(s, c); }); r.setRenderTarget(la); l.forEach(q => q.material.dispose()); g.dispose(); return rt.texture;
}
let motifs = null;
// les motifs se dessinent une fois pour toutes, pendant que la porte est fermée
export const preparer = (T, r, taille) => motifs ??= cuire(T, r, taille, N, MOTIFS);

// mots : ce qui se lit (étiquettes, logos écrits). Sur le pied gauche, en miroir, chaque mot est repris à l'endroit (_outils/gauche.py).
// L'envers des pièces (l'intérieur de la chaussure) prend la teinte de la doublure et s'assombrit vers la pointe.
// L : les étiquettes très fines (_outils/fines.py), dans une image à part : leur place dans l'image de la paire, puis dans la leur.
const NM = 9, NL = 16;
export function matiere(T, tuiles, couleur, relief, { mots = [], doublure = '#222', rapide = false } = {}) {
  const m = new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: 1, side: T.DoubleSide, shadowSide: T.BackSide }); m.userData.U = { uNl: { value: 0 }, uEt: { value: couleur }, uL: { value: Array.from({ length: NL * 2 }, () => new T.Vector4(9, 9, 1, 1)) }, uNe: { value: Math.min(NM, mots.length) }, uD: { value: new T.Color(doublure) }, uE: { value: Array.from({ length: NM * 6 }, (_, i) => new T.Vector3(...(mots[i / 6 | 0] || []).slice(i % 6 * 3, i % 6 * 3 + 3))) }, uMat: { value: tuiles }, uCo: { value: couleur }, uRe: { value: relief }, uP: { value: MAT.map(a => new T.Vector4(a[0] * p, a[1] * p, a[2], a[3])) }, uQ: { value: MAT.map(a => new T.Vector2(a[4], a[5])) } };
  const lit = (t, p, g, l) => rapide ? `textureLod(${t}, ${p}, ${l})` : `textureGrad(${t}, ${p}, ${g})`;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.U);
    s.vertexShader = 'attribute vec2 ua; attribute float ao; varying vec2 vU, vA; varying float vAo, vGr, vG, vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv; vA = ua; vAo = ao; vGr = length(modelMatrix[1].xyz); vG = determinant(mat3(modelMatrix)) < 0. ? 1. : 0.; vL = position.x;');
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uMat; uniform sampler2D uCo, uRe, uEt; uniform int uNl; uniform vec4 uL[${NL * 2}]; uniform vec4 uP[${N}]; uniform vec2 uQ[${N}]; uniform int uNe; uniform vec3 uE[${NM * 6}]; uniform vec3 uD; varying vec2 vU, vA; varying float vAo, vGr, vG, vL;\n` + s.fragmentShader
      .replace('#include <clipping_planes_fragment>', `if (!gl_FrontFacing) { gl_FragColor = vec4(mix(uD * .42, uD * .03, smoothstep(-.12, .20, vL)), 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\nreturn; }\n#include <clipping_planes_fragment>`)
      .replace('#include <map_fragment>', `vec2 A = vA, aX = dFdx(vA), aY = dFdy(vA); if (vG > .5) { vec3 h = vec3(vA, 1.); for (int i = 0; i < uNe; i++) { vec3 l1 = uE[i * 6], l2 = uE[i * 6 + 1]; vec2 e = vec2(dot(l1, h), dot(l2, h)); if (max(abs(e.x), abs(e.y)) < 1.) { vec3 t1 = uE[i * 6 + 2], t2 = uE[i * 6 + 3], q1 = uE[i * 6 + 4], q2 = uE[i * 6 + 5], c = vec3(e, 1.), d = vec3(e.x * e.x, e.x * e.y, e.y * e.y); A = vec2(dot(t1, c) + dot(q1, d), dot(t2, c) + dot(q2, d)); vec2 j1 = t1.xy + vec2(2. * q1.x * e.x + q1.y * e.y, q1.y * e.x + 2. * q1.z * e.y), j2 = t2.xy + vec2(2. * q2.x * e.x + q2.y * e.y, q2.y * e.x + 2. * q2.z * e.y), x = vec2(dot(l1.xy, aX), dot(l2.xy, aX)), y = vec2(dot(l1.xy, aY), dot(l2.xy, aY)); aX = vec2(dot(j1, x), dot(j2, x)); aY = vec2(dot(j1, y), dot(j2, y)); break; } } }
        int eK = -1; for (int i = 0; i < uNl; i++) { vec2 z = (A - uL[i * 2].xy) / uL[i * 2].zw; if (z.x > 0. && z.y > 0. && z.x < 1. && z.y < 1.) { eK = i; break; } }
        ivec2 tR = textureSize(uRe, 0); int k = int(texelFetch(uRe, clamp(ivec2(A * vec2(tR)), ivec2(0), tR - 1), 0).g * 15.94 + .5); vec4 mP = uP[k]; vec2 mQ = vU / mP.xy, mX = dFdx(vU) / mP.xy, mY = dFdy(vU) / mP.xy; ${rapide ? `float lM = .5 * log2(max(1e-9, length(mX) * length(mY))) + log2(float(textureSize(uMat, 0).x)), lA = .5 * log2(max(1e-12, length(aX) * length(aY))), lR = lA + log2(float(tR.x)), lC = lA + log2(float(textureSize(uCo, 0).x));` : ''} vec3 mM = ${lit('uMat', 'vec3(mQ, float(k))', 'mX, mY', 'lM')}.rgb; float mR = ${lit('uRe', 'A', 'aX, aY', 'lR')}.r;
        float mAo = mix(.5, 1., vAo) * mix(.88, 1.05, mM.g); vec3 mC; if (eK >= 0) { vec4 z = uL[eK * 2], d = uL[eK * 2 + 1]; vec2 h = d.zw / z.zw; mC = textureGrad(uEt, d.xy + (A - z.xy) * h, aX * h, aY * h).rgb; } else mC = ${lit('uCo', 'A', 'aX, aY', 'lC')}.rgb; diffuseColor.rgb = mC * (.4 + 1.2 * mM.r) * (1. - .8 * mM.b); float mF = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 2.2); diffuseColor.rgb += (mC * .8 + .05) * mF * uQ[k].y;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mP.w + .25 * mM.b, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = uQ[k].x;')
      .replace('#include <normal_fragment_maps>', `{ float hx = (${lit('uMat', 'vec3(mQ + mX, float(k))', 'mX, mY', 'lM')}.g - mM.g) * mP.z + (${lit('uRe', 'A + aX', 'aX, aY', 'lR')}.r - mR) * .01625, hy = (${lit('uMat', 'vec3(mQ + mY, float(k))', 'mX, mY', 'lM')}.g - mM.g) * mP.z + (${lit('uRe', 'A + aY', 'aX, aY', 'lR')}.r - mR) * .01625; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection; vec3 gr = sign(dt) * (hx * r1 + hy * r2) * vGr; normal = normalize(abs(dt) * normal - gr); }`)
      .replace('#include <aomap_fragment>', 'float mO = mix(.26, 1., vAo) * mix(.82, 1.05, mM.g); vec3 mT = mix(vec3(mO), pow(vec3(mO), vec3(1.) - .45 * diffuseColor.rgb), .8); reflectedLight.indirectDiffuse *= mT; reflectedLight.indirectSpecular *= mO; reflectedLight.directDiffuse *= mAo; reflectedLight.directSpecular *= mAo;'); };
  m.customProgramCacheKey = () => 'soulier' + rapide; return m;
}

// une image ouverte dans le fil à part, puis montée sur la carte par bandes, une par image affichée : le rail ne saccade pas quand une paire arrive
const ouvrir = (url, signal) => { const p = auFil({ url: new URL(url, location.href).href }, signal); p.catch(() => {}); return p; };
async function image(T, r, url, srgb, signal, souffle, budget = 1.1e6, pris = ouvrir(url, signal)) {
  const regler = t => { t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; return t; }; let p;
  try { p = await pris; } catch (e) { signal?.throwIfAborted(); const t = regler(await new T.TextureLoader().loadAsync(url)); await souffle(); r.initTexture(t); return t; }
  await souffle(); signal?.throwIfAborted(); const t = regler(new T.DataTexture(null, p.l, p.h)), g = r.getContext(); t.source.dataReady = false; t.needsUpdate = true; r.initTexture(t);
  const w = r.properties.get(t).__webglTexture, pas = Math.max(16, Math.floor(budget / p.l / 4)), lier = () => { r.state.bindTexture(g.TEXTURE_2D, w); };
  try { for (let y = 0; y < p.h; y += pas) { await new Promise(requestAnimationFrame); signal?.throwIfAborted(); const h = Math.min(pas, p.h - y); lier(); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_ALIGNMENT, 4); g.texSubImage2D(g.TEXTURE_2D, 0, 0, y, p.l, h, g.RGBA, g.UNSIGNED_BYTE, p.px, y * p.l * 4); }
    await souffle(); lier(); g.generateMipmap(g.TEXTURE_2D); return t; } catch (e) { t.dispose(); throw e; }
}

export const ombreDe = (T, s) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(s.P, 3)); g.setIndex(new T.BufferAttribute(s.I, 1)); return g; };
// une paire prête à poser : le pied droit, et le gauche en miroir (m.scale.x = -1) ; léger = la même forme avec moins de triangles, pour le fond
export async function chargerSoulier(T, r, base, { fin = 512, hd = false, rapide = false, gauche, signal, souffle = async () => {}, budget = 1.1e6 } = {}) {
  const s = hd ? '-hd' : '', pf = forme(base, VERSION, gauche, signal), [uc, ur] = ['couleur', 'relief'].map(n => base + n + s + '.webp' + VERSION), pc = ouvrir(uc, signal), pr = ouvrir(ur, signal); pf.catch(() => {}); const co = await image(T, r, uc, true, signal, souffle, budget, pc); let re, f; try { re = await image(T, r, ur, false, signal, souffle, budget, pr); f = await pf; } catch (e) { pf.catch(() => {}); co.dispose(); re?.dispose(); throw e; }
  const M = await preparer(T, r, fin); await souffle(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(f.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(f.nor, 3, true)); g.setAttribute('uv', new T.BufferAttribute(f.uv, 2)); g.setAttribute('ua', new T.BufferAttribute(f.ua, 2, true)); g.setAttribute('ao', new T.BufferAttribute(f.ao, 1, true)); g.setIndex(new T.BufferAttribute(f.idx[0], 1)); g.computeBoundingSphere(); g.computeBoundingBox();
  const [l, lo] = [1, 2].map(k => { const l = new T.BufferGeometry(); for (const n in g.attributes) l.setAttribute(n, g.attributes[n]); l.setIndex(new T.BufferAttribute(f.idx[k], 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; return l; });
  return { g, leger: l, loin: lo, sil: ombreDe(T, f.sil), m: matiere(T, M, co, re, { ...gauche, rapide }) };
}
const jeter = t => { t.dispose(); t.source?.data?.close?.(); };
// la même paire en 3072 px, quand on la regarde de près ; relâcher : elle rend cette mémoire et reprend sa version légère
export async function affiner(T, r, base, m, souffle = async () => {}) {
  const d = m.userData, U = d.U; if (d.hd || d.fini) return; const moi = d.hd = {}, co = await image(T, r, base + 'couleur-hd.webp' + VERSION, true, null, souffle, 3e6); if (d.fini || d.hd !== moi) return jeter(co);
  const re = await image(T, r, base + 'relief-hd.webp' + VERSION, false, null, souffle, 3e6); if (d.fini || d.hd !== moi) { jeter(co); jeter(re); return; } d.base = [U.uCo.value, U.uRe.value]; if (U.uEt.value === U.uCo.value) U.uEt.value = co; U.uCo.value = co; U.uRe.value = re;
}
export function relacher(m) { const d = m.userData, U = d.U; d.hd = null; if (!d.base) return; const a = [U.uCo.value, U.uRe.value]; if (U.uEt.value === a[0]) U.uEt.value = d.base[0]; [U.uCo.value, U.uRe.value] = d.base; d.base = null; a.forEach(jeter); }
// les étiquettes et les logos écrits, nets même collé à la chaussure
export async function etiqueter(T, r, base, m, fines, souffle = async () => {}) {
  const d = m.userData, U = d.U; if (d.et || d.fini || !fines?.length) return; d.et = 1; let t; try { t = await image(T, r, base + 'etiquettes.webp' + VERSION, true, null, souffle, 2e6); } catch (e) { d.et = 0; throw e; } if (d.fini) return jeter(t);
  fines.slice(0, NL).forEach((f, i) => { U.uL.value[i * 2].set(...f.slice(0, 4)); U.uL.value[i * 2 + 1].set(...f.slice(4)); }); U.uEt.value = t; U.uNl.value = Math.min(NL, fines.length);
}
// où se trouve chaque étiquette sur la chaussure : son milieu, vers où elle regarde, sa taille ; deux moitiés d'une même étiquette n'en font qu'une
export function reperes(g, fines) {
  const P = g.attributes.position, N = g.attributes.normal, A = g.attributes.ua, L = fines.map(f => ({ n: 0, p: [0, 0, 0], d: [0, 0, 0], a: [9, 9, 9], b: [-9, -9, -9] }));
  for (let i = 0; i < P.count; i++) { const u = A.getX(i), v = A.getY(i); fines.forEach((f, k) => { if (u < f[0] || v < f[1] || u > f[0] + f[2] || v > f[1] + f[3]) return; const l = L[k], p = [P.getX(i), P.getY(i), P.getZ(i)], n = [N.getX(i), N.getY(i), N.getZ(i)]; l.n++; for (let c = 0; c < 3; c++) { l.p[c] += p[c]; l.d[c] += n[c]; l.a[c] = Math.min(l.a[c], p[c]); l.b[c] = Math.max(l.b[c], p[c]); } }); }
  const F = []; for (const l of L) { if (l.n < 3) continue; const h = Math.hypot(...l.d); if (h / l.n < .55) continue; l.d = l.d.map(x => x / h); l.p = l.a.map((x, c) => (x + l.b[c]) / 2); const o = F.find(q => q.a.every((x, c) => x - l.b[c] < .02 && l.a[c] - q.b[c] < .02) && (q.d[0] * l.d[0] + q.d[1] * l.d[1] + q.d[2] * l.d[2] > .5 || (q.d[0] < -.2 && l.d[0] < -.2))); if (!o) { F.push(l); continue; } for (let c = 0; c < 3; c++) { o.a[c] = Math.min(o.a[c], l.a[c]); o.b[c] = Math.max(o.b[c], l.b[c]); } const d = o.d.map((x, c) => x + l.d[c]), k = Math.hypot(...d); o.d = d.map(x => x / k); o.p = o.a.map((x, c) => (x + o.b[c]) / 2); }
  return F.map(({ p, d, a, b }) => { const t = b.map((x, c) => x - a[c]), h = Math.hypot(d[0], d[2]); return { p, d, l: Math.hypot(t[0] * d[2], t[2] * d[0]) / Math.max(.3, h), h: Math.max(t[1] * h, Math.abs(d[1]) * Math.hypot(t[0], t[2])) }; }).filter(e => e.l < .42 && e.h < .42 && e.l * e.h > .0006).sort((x, y) => y.l * y.h - x.l * x.h);
}
export function liberer({ g, leger, loin, m }) { const d = m.userData, U = d.U; d.fini = true; new Set([U.uCo.value, U.uRe.value, U.uEt.value, ...(d.base || [])]).forEach(jeter); g.dispose(); leger.dispose(); loin.dispose(); m.dispose(); }
