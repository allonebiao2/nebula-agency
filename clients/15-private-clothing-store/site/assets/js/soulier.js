// PCS. · LES PAIRES : la forme de chaque modèle (_outils/chaussure.py) et ses matières, calculées par la carte graphique.
// Deux images dessinées par paire (la couleur, le relief et la matière) ; par-dessus, le grain vrai de chaque matière, net à toute distance.
const N = 16;
export const HAUT = .22;

export async function lire(url) {
  const b = await (await fetch(url)).arrayBuffer(), lt = new DataView(b).getUint32(0, true), t = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lt)));
  const d = new Uint8Array(await new Response(new Blob([b.slice(4 + lt)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = t.n; let o = 0;
  const seize = (dim, ecrire) => { for (let c = 0; c < dim; c++) for (let i = 0, s = 0; i < n; i++) { const j = o + c * n + i; s = (s + d[j] + (d[j + dim * n] << 8)) & 65535; ecrire(i, c, s); } o += 2 * dim * n; };
  const g = { pos: new Float32Array(n * 3), nor: new Int8Array(n * 3), uv: new Float32Array(n * 2), ua: new Uint16Array(n * 2), ao: new Uint8Array(n) };
  seize(3, (i, c, x) => { g.pos[i * 3 + c] = t.min[c] + x / 65535 * t.ech; }); for (let c = 0; c < 3; c++) for (let i = 0, s = 0; i < n; i++) { s = (s + d[o + c * n + i]) & 255; g.nor[i * 3 + c] = s; } o += 3 * n;
  seize(2, (i, c, x) => { g.uv[i * 2 + c] = t.uv[c] + x / 65535 * t.uv[2]; }); seize(2, (i, c, x) => { g.ua[i * 2 + c] = x; }); for (let i = 0, s = 0; i < n; i++) { s = (s + d[o + i]) & 255; g.ao[i] = s; } o += n;
  g.idx = t.i.map(m => { const I = new Uint32Array(m); for (let i = 0, s = 0; i < m; i++) { const z = d[o + i] | d[o + m + i] << 8 | d[o + 2 * m + i] << 16; s += z & 1 ? -(z + 1) / 2 : z / 2; I[i] = s; } o += 3 * m; return I; }); return g;
}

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

let motifs = null;
function peindre(T, r, taille) {
  if (motifs && motifs.r === r) return motifs.t;
  const rt = new T.WebGLArrayRenderTarget(taille, taille, N, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping, anisotropy: 8 });
  const m = new T.ShaderMaterial({ uniforms: { uK: { value: 0 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: MOTIFS, depthTest: false, depthWrite: false, toneMapped: false }), q = new T.Mesh(new T.PlaneGeometry(2, 2), m), s = new T.Scene(), c = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q); const avant = r.getRenderTarget();
  for (let k = 0; k < N; k++) { m.uniforms.uK.value = k; r.setRenderTarget(rt, k); r.render(s, c); } r.setRenderTarget(avant); m.dispose(); q.geometry.dispose(); motifs = { r, t: rt.texture }; return rt.texture;
}

export function matiere(T, tuiles, couleur, relief) {
  const m = new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: 1 }); m.userData.U = { uMat: { value: tuiles }, uCo: { value: couleur }, uRe: { value: relief }, uP: { value: MAT.map(a => new T.Vector4(a[0] * p, a[1] * p, a[2], a[3])) }, uQ: { value: MAT.map(a => new T.Vector2(a[4], a[5])) } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, m.userData.U);
    s.vertexShader = 'attribute vec2 ua; attribute float ao; varying vec2 vU, vA; varying float vAo, vGr;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvU = uv; vA = ua; vAo = ao; vGr = length(modelMatrix[1].xyz);');
    s.fragmentShader = `precision highp sampler2DArray; uniform sampler2DArray uMat; uniform sampler2D uCo, uRe; uniform vec4 uP[${N}]; uniform vec2 uQ[${N}]; varying vec2 vU, vA; varying float vAo, vGr;\n` + s.fragmentShader
      .replace('#include <map_fragment>', `ivec2 tR = textureSize(uRe, 0); int k = int(texelFetch(uRe, clamp(ivec2(vA * vec2(tR)), ivec2(0), tR - 1), 0).g * 15.94 + .5); vec4 mP = uP[k]; vec2 mQ = vU / mP.xy, mX = dFdx(vU) / mP.xy, mY = dFdy(vU) / mP.xy; vec3 mM = textureGrad(uMat, vec3(mQ, float(k)), mX, mY).rgb; float mR = texture2D(uRe, vA).r; vec2 aX = dFdx(vA), aY = dFdy(vA);
        float mAo = mix(.5, 1., vAo) * mix(.88, 1.05, mM.g); vec3 mC = texture2D(uCo, vA).rgb; diffuseColor.rgb = mC * (.4 + 1.2 * mM.r) * (1. - .8 * mM.b); float mF = pow(1. - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0., 1.), 2.2); diffuseColor.rgb += (mC * .8 + .05) * mF * uQ[k].y;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mP.w + .25 * mM.b, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = uQ[k].x;')
      .replace('#include <normal_fragment_maps>', `{ float hx = (textureGrad(uMat, vec3(mQ + mX, float(k)), mX, mY).g - mM.g) * mP.z + (texture2D(uRe, vA + aX).r - mR) * .01625, hy = (textureGrad(uMat, vec3(mQ + mY, float(k)), mX, mY).g - mM.g) * mP.z + (texture2D(uRe, vA + aY).r - mR) * .01625; vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx); float dt = dot(sx, r1) * faceDirection; vec3 gr = sign(dt) * (hx * r1 + hy * r2) * vGr; normal = normalize(abs(dt) * normal - gr); }`)
      .replace('#include <aomap_fragment>', 'float mO = mix(.26, 1., vAo) * mix(.82, 1.05, mM.g); vec3 mT = mix(vec3(mO), pow(vec3(mO), vec3(1.) - .45 * diffuseColor.rgb), .8); reflectedLight.indirectDiffuse *= mT; reflectedLight.indirectSpecular *= mO; reflectedLight.directDiffuse *= mAo; reflectedLight.directSpecular *= mAo;'); };
  m.customProgramCacheKey = () => 'soulier'; return m;
}

// une paire prête à poser : le pied droit, et le gauche en miroir (m.scale.x = -1) ; léger = la même forme avec moins de triangles, pour le fond
export async function chargerSoulier(T, r, base, { fin = 512, hd = false, pas = () => {} } = {}) {
  const V = new URL(import.meta.url).search, image = (n, srgb) => new T.TextureLoader().loadAsync(base + n + (hd ? '-hd' : '') + '.webp' + V).then(t => { t.flipY = false; t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace; t.anisotropy = 8; pas(); return t; });
  const [f, co, re] = await Promise.all([lire(base + 'forme.bin' + V).then(x => { pas(); return x; }), image('couleur', true), image('relief', false)]); for (let k = 1; k < f.pos.length; k += 3) f.pos[k] -= HAUT;
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(f.pos, 3)); g.setAttribute('normal', new T.BufferAttribute(f.nor, 3, true)); g.setAttribute('uv', new T.BufferAttribute(f.uv, 2)); g.setAttribute('ua', new T.BufferAttribute(f.ua, 2, true)); g.setAttribute('ao', new T.BufferAttribute(f.ao, 1, true)); g.setIndex(new T.BufferAttribute(f.idx[0], 1)); g.computeBoundingSphere(); g.computeBoundingBox();
  const l = new T.BufferGeometry(); for (const n in g.attributes) l.setAttribute(n, g.attributes[n]); l.setIndex(new T.BufferAttribute(f.idx[1], 1)); l.boundingSphere = g.boundingSphere; l.boundingBox = g.boundingBox; return { g, leger: l, m: matiere(T, peindre(T, r, fin), co, re) };
}
