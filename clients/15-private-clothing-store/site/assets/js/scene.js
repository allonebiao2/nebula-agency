// PCS. · LE VESTIAIRE : un cordon rouge, seize paires qui y pendent pour de vrai (pendules), une paire qu'on détache,
// qu'on tourne, et qui tombe dans le sac. Une seule boucle d'images, calée sur l'écran (60, 90 ou 120 par seconde).
import * as T from '../3d/three.module.min.js';
import { chargerPaire, HAUT } from './paire.js?v=20261224j';
import { chargerSoulier, preparer, affiner, relacher, etiqueter, reperes, liberer, matiere } from './soulier.js?v=20261224j';

const B = new URL('../3d/', import.meta.url).href;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const lisse = (a, b, x) => { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const vers = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = (x, y, z, o = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, o));
const SOL = -1.95, MUR = -.85;


// un pendule à deux étages : le lien (a), la pièce au bout du lien (b), plus l'avant-arrière (f) et la vrille (t)
class Pendule {
  constructor(L, c = .55) { Object.assign(this, { L, c, m: 1, a: 0, va: 0, b: 0, vb: 0, f: 0, vf: 0, t: 0, vt: 0, dy: 0, vy: 0 }); }
  pas(dt, acc) {
    const aa = -9.8 / this.L * .55 * Math.sin(this.a) - acc * this.m / this.L * .6 * Math.cos(this.a) - this.c * 1.9 * this.va;
    this.va += aa * dt; this.a += this.va * dt; const lim = .34; if (Math.abs(this.a) > lim) { this.va -= (this.a - Math.sign(this.a) * lim) * 150 * dt; this.va *= 1 - 5 * dt; } this.a = borne(this.a, -.55, .55);
    this.vb += (-46 * this.b - 3.4 * this.vb - aa * .42) * dt; this.b = borne(this.b + this.vb * dt, -.6, .6);
    const df = Math.abs(this.f) - .2, dt2 = Math.abs(this.t) - .2; this.vf += (-15 * this.f - 1.5 * this.vf - (df > 0 ? Math.sign(this.f) * df * 420 + this.vf * 9 : 0)) * dt; this.f += this.vf * dt; this.vt += (-9 * this.t - 1.1 * this.vt - (dt2 > 0 ? Math.sign(this.t) * dt2 * 420 + this.vt * 9 : 0)) * dt; this.t += this.vt * dt;
    this.vy += (this.dy < 0 ? -150 * this.dy - 12 * this.vy : -14 - 1.2 * this.vy) * dt; this.dy += this.vy * dt;
  }
}

export async function monter(canvas, { paires, salles = [], progres = () => {}, son = () => {}, calme = false, arrivee = () => {} } = {}) {
  const TEL = matchMedia('(pointer:coarse)').matches, essai = document.createElement('canvas').getContext('webgl2'); if (!essai || typeof DecompressionStream === 'undefined') throw new Error('3D indisponible');
  const info = essai.getExtension('WEBGL_debug_renderer_info'), carte = info ? essai.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''; essai.getExtension('WEBGL_lose_context')?.loseContext();
  const FAIBLE = TEL || /Intel|SwiftShader|llvmpipe|Basic Render/i.test(carte), CAPTURE = /[?&]capture/.test(location.search), IPHONE = /iPhone|iPad/.test(navigator.userAgent), MEMOIRE = navigator.deviceMemory || 8;
  const r = new T.WebGLRenderer({ canvas, antialias: !FAIBLE, powerPreference: 'high-performance', preserveDrawingBuffer: CAPTURE });
  r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = !FAIBLE; r.shadowMap.autoUpdate = false; r.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 40); scene.background = new T.Color(0xefefed);
  const tl = new T.TextureLoader(); let faits = 0; const TOTAL = 12;
  const pointe = v => { faits++; progres(faits / TOTAL); return v; };
  const V = new URL(import.meta.url).search; // la version suit celle de ce fichier : une seule marque à changer
  const tex = (f, srgb = true, rep) => tl.loadAsync(B + f + V).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return pointe(t); });
  const images = [tex('housse.webp'), tex('pochon.webp'), tex('sac-noir.webp'), tex('sac-blanc.webp'), tex('cordon.webp', true, [90, 1]), tex('mur.webp', false), tex('tag-bientot.webp')];
  // ── la lumière : un studio de panneaux blancs, cuit une fois
  { const s = new T.Scene(); s.background = new T.Color(.30, .30, .31); const p = (i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    p(5, 7, 4, 0, 6, 1); p(3.4, 1.6, 7, -6, 1.5, 3); p(2.2, 1.2, 7, 6, 1, 2.4); p(1.3, 6, 2.4, 0, 1, 7); const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(s, .02).texture; pm.dispose(); }
  const pairePrete = chargerPaire(T, r, B + 'paire/', { fin: FAIBLE ? 512 : 1024, pas: pointe }), motifs = preparer(T, r, FAIBLE ? 512 : 1024);
  const [PAIRE, tHousse, tPochon, tSacN, tSacB, tCordon, tMot, tTagB, M0] = await Promise.all([pairePrete, ...images, motifs]);

  // ── les lumières
  const ciel = new T.HemisphereLight(0xffffff, 0xd9d9dc, 1.0); scene.add(ciel);
  const cle = new T.DirectionalLight(0xffffff, 2.1); cle.position.set(-2.3, 2.6, 5); cle.target.position.set(0, -.9, 0); scene.add(cle, cle.target); cle.castShadow = !FAIBLE;
  const ombre = cle.shadow; ombre.mapSize.set(2048, 2048); ombre.radius = 9; ombre.intensity = .5; ombre.bias = -.0006; ombre.normalBias = .012; Object.assign(ombre.camera, { left: -2.6, right: 2.6, top: 1.9, bottom: -1.7, near: 1, far: 11 });
  const rouge = new T.PointLight(0xff2338, 0, 7, 1.6); rouge.position.set(1.7, -.2, 1.5); scene.add(rouge);

  // téléphone et carte Intel : tout pend DEVANT le mur, donc son ombre est une simple silhouette vue de la lampe, adoucie, posée sur le mur (une petite image de 320 points au lieu d'une vraie carte d'ombre)
  const portee = FAIBLE ? (() => { const a = new T.WebGLRenderTarget(320, 272, { depthBuffer: false, generateMipmaps: false }), b = a.clone(), c = ombre.camera, m = new T.Matrix4(), blanc = new T.MeshBasicMaterial({ color: 0xffffff, side: T.DoubleSide, toneMapped: false, depthTest: false, depthWrite: false }), jumelle = new T.Scene(); jumelle.children = scene.children; jumelle.matrixWorldAutoUpdate = false; jumelle.overrideMaterial = blanc; jumelle.background = new T.Color(0);
    const flou = new T.ShaderMaterial({ uniforms: { d: { value: a.texture } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D d; varying vec2 u; void main() { vec2 p = 1. / vec2(320., 272.); float s = texture2D(d, u).r * 4.; for (int i = 0; i < 8; i++) { float a = float(i) * .7853982; s += texture2D(d, u + vec2(cos(a), sin(a)) * p * (i % 2 == 0 ? 1.5 : 2.6)).r * (i % 2 == 0 ? 2. : 1.); } gl_FragColor = vec4(vec3(s / 16.), 1.); }', depthTest: false, depthWrite: false, toneMapped: false }), q = new T.Mesh(new T.PlaneGeometry(2, 2), flou), s = new T.Scene(), o = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); q.frustumCulled = false; s.add(q); c.layers.set(3);
    return { tex: b.texture, m, viser() { c.position.copy(cle.position); c.lookAt(cle.target.position); c.updateMatrixWorld(); m.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse); },
      dessiner() { r.setRenderTarget(a); r.render(jumelle, c); r.setRenderTarget(b); r.render(s, o); } }; })() : null;
  const porter = o => { if (portee) o.traverse(q => { if (q.isMesh && q.castShadow && !(q.geometry.type === 'TubeGeometry' && q.geometry.parameters.radius < .01)) { /* les fils et les lacets sont trop fins pour marquer le mur */ if (q.material.colorWrite === false) q.layers.set(3); else q.layers.enable(3); } }); return o; };

  // ── le mur et le sol d'un seul tenant, le nom peint dessus, et la vague qui change la lumière
  const uni = { uMA: { value: tMot }, uMB: { value: tMot }, uRA: { value: new T.Vector4(0, -.7, 3, .5) }, uRB: { value: new T.Vector4(0, -.7, 3, .5) }, uSal: { value: new T.Vector2() }, uLim: { value: 99 }, uRail: { value: 0 }, uBas: { value: new T.Vector2() }, uAl: { value: 1 }, uNiv: { value: -9 }, uAmp: { value: 0 }, uT: { value: 0 }, uVoile: { value: 0 }, uC: { value: new T.Vector2(0, -.8) } };
  let mur, murs; { const P = [], N = [], I = [], R = .8, prof = []; for (let i = 0; i <= 6; i++) prof.push([mix(4.5, SOL + R, i / 6), MUR, 0, 1]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push([SOL + R - Math.sin(a) * R, MUR + R - Math.cos(a) * R, Math.sin(a), Math.cos(a)]); } prof.push([SOL, 6, 1, 0]);
    prof.forEach(([y, z, ny, nz]) => { for (const x of [-9, 9]) { P.push(x, y, z); N.push(0, ny * .22, 1); } }); for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I);
    // la lumière du mur est comptée ici (ciel, clé avec son ombre, lampe rouge la nuit) : trois fois moins de calcul que la matière toute faite, pour la même image
    const dirL = cle.position.clone().sub(cle.target.position).normalize(); Object.assign(uni, { uCiel: { value: 1 }, uCle: { value: 2 }, uDir: { value: dirL }, uSolC: { value: ciel.groundColor }, uRouge: { value: new T.Vector3() }, uRP: { value: rouge.position } });
    if (portee) Object.assign(uni, { uOm: { value: portee.tex }, uOmM: { value: portee.m } });
    const ecrit = defines => new T.ShaderMaterial({ lights: !portee, defines: portee ? { ...defines, PORTEE: 1 } : defines, uniforms: portee ? { ...uni } : { ...T.UniformsUtils.clone(T.UniformsLib.lights), ...uni }, vertexShader: `uniform float uCiel, uCle; uniform vec3 uDir, uSolC; varying vec3 vP, vH, vN; varying float vD;
#include <common>
#ifdef PORTEE
uniform mat4 uOmM; varying vec2 vO;
#else
#include <shadowmap_pars_vertex>
#endif
void main() { vP = position; vN = normalize(normal); vH = mix(uSolC, vec3(1.), .5 * vN.y + .5) * uCiel * RECIPROCAL_PI; vD = uCle * max(0., dot(vN, uDir)) * RECIPROCAL_PI;
#include <beginnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
#include <project_vertex>
#ifdef PORTEE
  vO = (uOmM * vec4(position, 1.)).xy;
#else
#include <worldpos_vertex>
#include <shadowmap_vertex>
#endif
}`, fragmentShader: `varying vec3 vP, vH, vN; varying float vD; uniform vec3 uRouge, uRP; uniform sampler2D uMA, uMB; uniform vec4 uRA, uRB; uniform float uNiv, uAmp, uT, uVoile, uLim, uRail, uAl; uniform vec2 uC, uSal, uBas;
#include <common>
#ifdef PORTEE
uniform sampler2D uOm; varying vec2 vO; float ombre() { return 1. - .5 * texture2D(uOm, vO).r; }
#else
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float ombre() { return getShadowMask(); }
#endif
float ligne(float x, float l, float w) { float d = abs(fract(x) - .5); return 1. - smoothstep(l, l + w * 1.4, .5 - d); }
// le décor de chaque salle, peint sur le mur et le sol : 1 la piste, 2 les casiers, 3 le damier, 4 la ligne basse
float decor(float s, vec2 p, vec2 wp) { if (s < .5) return 1.; if (s < 1.5) { return p.y > -1.28 ? 1. : .925 + .13 * ligne((p.y + 1.28) / .235, .045, wp.y / .235); }
  if (s < 2.5) { if (p.y < -1.62) return .94; float h = smoothstep(-1.62, -1.60, p.y), f = fract(p.x / .62), ev = step(.30, f) * step(f, .70) * step(-.34, p.y) * step(p.y, -.10) * smoothstep(.30, .20, abs(fract(p.y / .048) - .5)); return mix(.94, 1. - .17 * ligne(p.x / .62, .010, wp.x / .62) - .045 * (1. - smoothstep(.0, .22, f)) - .11 * ev, h); }
  if (s < 3.5) { if (p.y > -1.02) return 1.; vec2 q = p / .30, w = wp / .30 * .75, i = 2. * (abs(fract((q - .5 * w) * .5) - .5) - abs(fract((q + .5 * w) * .5) - .5)) / w; return 1. - .185 * (.5 - .5 * i.x * i.y) * smoothstep(-1.02, -1.62, p.y); }
  return p.y > -1.33 ? 1. : .905; }
void main() {
  bool droite = vP.x > uLim; vec4 R = droite ? uRB : uRA; vec2 q = (vP.xy - R.xy) / R.zw + .5, wq = fwidth(vP.xy) / R.zw, pm = vec2(vP.x - uRail, vP.y - (vP.z - (${MUR.toFixed(2)}))), wp = fwidth(pm); float lettre = 0.;
  if (uVoile < .995 && q.x > 0. && q.x < 1. && q.y > (droite ? uBas.y : uBas.x) && q.y < 1.) { float l = log2(max(wq.x * float(textureSize(uMA, 0).x), wq.y * float(textureSize(uMA, 0).y)) + 1e-6) - .25; lettre = (droite ? textureLod(uMB, q, l).r : textureLod(uMA, q, l).r * uAl) * (1. - uVoile); }
  float sal = droite ? uSal.y : uSal.x, dec = decor(sal, pm, wp), arete = 0.; if (uLim < 50.) arete = (droite ? exp(-(vP.x - uLim) * 7.) * .13 : 0.) + (1. - smoothstep(.004, .010, abs(vP.x - uLim))) * .42;
  float bord = 1., nuit = 0.;
#ifdef NUIT
  if (uNiv > 8.) nuit = 1.; else if (uNiv > -8.) { bord = vP.y + (vP.z - ${MUR.toFixed(2)}) * -.35 - uNiv - uAmp * (sin(vP.x * 2.6 + uT * 5.) * .10 + sin(vP.x * 5.9 - uT * 7.) * .045); nuit = smoothstep(.012, -.012, bord); }
#endif
  float grain = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) - .5, rond = smoothstep(.4, 3.6, length((vP.xy - uC) * vec2(.8, 1.)) + max(0., vP.z + .5) * .5), filet = sal > 3.5 ? 1. - smoothstep(.006, .011, abs(pm.y + 1.33)) : 0.;
  vec3 lum = vH + vD, c = vec3(0.);
  if (nuit < 1.) { c = mix(vec3(1.12, 1.12, 1.115), vec3(.86, .86, .87), rond) * dec * (1. - arete); c = mix(c, vec3(.93, .025, .023), filet); c = mix(c, vec3(.006), lettre * .97); }
#ifdef NUIT
  if (nuit > 0.) { vec3 n = mix(vec3(.030, .030, .033), vec3(.0065, .0065, .008), rond) * (1. + (1. - dec) * 5.) * (1. - arete * .8); n = mix(n, vec3(.62, .016, .015), filet); n = mix(n, vec3(1.02, .024, .022) * (1. - rond * .4), lettre); c = mix(c, n, nuit); }
  if (uRouge.x > 0.) { vec3 v = uRP - vP; float d = length(v), k = d / 7.; k = clamp(1. - k * k * k * k, 0., 1.); lum += uRouge * max(0., dot(normalize(vN), v / d)) * k * k / max(pow(d, 1.6), .01) * RECIPROCAL_PI; }
  c = mix(c, vec3(1., .025, .023), uAmp * smoothstep(.075, .0, abs(bord - .035)) * step(0., bord + .02));
#endif
  gl_FragColor = vec4((c + grain * .006) * lum, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#ifndef FOND
  gl_FragColor.rgb *= pow((vH.g + vD * ombre()) / (vH.g + vD), .4545);
#endif
}` });
    // quand rien ne bouge derrière, le mur est dessiné une fois sans ombre (fond), puis seulement recollé avec l'ombre du moment
    const jour = ecrit({}), nuitM = ecrit({ NUIT: 1 }), fJour = ecrit({ FOND: 1 }), fNuit = ecrit({ FOND: 1, NUIT: 1 }), colle = ecrit({}); colle.uniforms.uF = { value: null }; colle.toneMapped = false;
    colle.fragmentShader = `varying vec3 vP, vH, vN; varying float vD; uniform sampler2D uF;
#include <common>
#ifdef PORTEE
uniform sampler2D uOm; varying vec2 vO; float ombre() { return 1. - .5 * texture2D(uOm, vO).r; }
#else
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
float ombre() { return getShadowMask(); }
#endif
void main() { gl_FragColor = vec4(texelFetch(uF, ivec2(gl_FragCoord.xy), 0).rgb * pow((vH.g + vD * ombre()) / (vH.g + vD), .4545), 1.); }`;
    murs = { jour, nuit: nuitM, fJour, fNuit, colle };
    mur = new T.Mesh(g, murs.nuit); mur.receiveShadow = true; mur.renderOrder = 5; /* dessiné en dernier : rien n'est calculé derrière une paire */ scene.add(mur); }

  // ── le cordon rouge : il plie là où pend un poids
  const tCordonB = tCordon, NC = 150, RC = 8, LC = 12, gC = new T.BufferGeometry(), pC = new Float32Array((NC + 1) * (RC + 1) * 3), nC = new Float32Array(pC.length), uC2 = [], iC = [];
  for (let i = 0; i <= NC; i++) for (let k = 0; k <= RC; k++) { const a = k / RC * Math.PI * 2, j = (i * (RC + 1) + k) * 3; nC[j + 1] = Math.sin(a); nC[j + 2] = Math.cos(a); uC2.push(i / NC, k / RC); if (i < NC && k < RC) { const q = i * (RC + 1) + k; iC.push(q, q + 1, q + RC + 1, q + 1, q + RC + 2, q + RC + 1); } }
  gC.setAttribute('position', new T.BufferAttribute(pC, 3)); gC.setAttribute('normal', new T.BufferAttribute(nC, 3)); gC.setAttribute('uv', new T.Float32BufferAttribute(uC2, 2)); gC.setIndex(iC);
  const cordon = new T.Mesh(gC, new T.MeshStandardMaterial({ map: tCordonB, color: new T.Color(1.7, 1.5, 1.5), bumpMap: tCordonB, bumpScale: 1.4, roughness: .62 })); cordon.castShadow = true; cordon.frustumCulled = false; scene.add(cordon);
  const vib = { a: 0, v: 0 };
  let pres = []; const hauteurCordon = x => { let y = .02; for (const p of pres) y -= p.poids * Math.exp(-Math.abs(x - (p.X ?? p.x)) * 1.5); let choc = 0; for (const p of pres) if (p.p.dy < 0) choc = Math.max(choc, -p.p.dy * Math.exp(-Math.abs(x - (p.X ?? p.x)) * 1.9)); return y - choc + vib.a * Math.sin(x * 2.2) * .5; }; // le cordon encaisse la chute : il descend avec la pièce

  // ── les pièces
  const souder = (l, mat) => { const n = [], X = []; let v = 0; const A = {}; for (const m of l) { let o = m; m.updateMatrix(); const M = m.matrix.clone(); while ((o = o.parent)) { o.updateMatrix(); M.premultiply(o.matrix); } const g = m.geometry.clone().applyMatrix4(M); n.push(g); for (const i of g.index.array) X.push(i + v); v += g.attributes.position.count; }
    const g = new T.BufferGeometry(); for (const k in n[0].attributes) { const a = n[0].attributes[k], b = new a.array.constructor(v * a.itemSize); let o = 0; for (const q of n) { b.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(b, a.itemSize, a.normalized)); } g.setIndex(X); n.forEach(q => q.dispose()); const m = new T.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = !FAIBLE; return m; };
  const dormir = g => { g.updateMatrixWorld = function (f) { if (this.visible) T.Object3D.prototype.updateMatrixWorld.call(this, f); }; return g; }; // ce qui ne se voit pas ne se calcule pas
  const pieces = [], chrome = new T.MeshStandardMaterial({ color: 0xd8d8dc, metalness: 1, roughness: .18 }), fil = new T.MeshStandardMaterial({ color: 0xe02020, roughness: .6 });
  const tube = (pts, ray, mat, seg = 40) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, ray, 7), mat); m.castShadow = true; return m; };
  function tissu({ l, h, p, profil, plis, evase = 0 }) {
    const nu = 56, nv = 40, P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, t = i / nu * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), [w, d] = profil(v);
      let x = l / 2 * w * (1 + evase * v) * Math.sign(c) * Math.abs(c) ** .78, z = p / 2 * d * Math.sign(s) * Math.abs(s) ** .85; const am = plis * (.2 + .8 * v) * Math.abs(s) ** .5;
      z += am * (Math.sin(x / l * 17 + 1.1 + v * 1.6) * .55 + Math.sin(x / l * 31 - v * 4) * .28 + Math.sin(v * 21 - Math.abs(x / l) * 20) * .32 * Math.exp(-(((v - .22) / .12) ** 2))) * Math.sign(s || 1); x += am * .25 * Math.sin(v * 13 + s * 3) * c;
      P.push(x, -v * h, z); U.push(borne(x / l / (1 + evase) + .5), 1 - v); if (i < nu && j < nv) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  // le fil part de son attache et avance de « d » devant la pièce : l'étiquette pend devant elle, jamais dedans
  function etiquette(t, x, y, z, L, d = 0, e = 0) { const g = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.17, .255, .006), new T.MeshStandardMaterial({ map: t, roughness: .7 })), a = new T.Mesh(new T.TorusGeometry(.0125, .003, 6, 16), fil); c.position.set(e, -L - .1, d); c.castShadow = true; c.updateMatrix(); c.matrixAutoUpdate = false; a.position.set(e, -L + .008, d); a.rotation.y = Math.PI / 2; g.add(c, souder([a, tube(d ? [V3(), V3(e * .4, -L * .22, d * .55), V3(e * .86, -L * .55, d * .98), V3(e, -L + .02, d)] : [V3(), V3(.004, -L * .5, .004), V3(0, -L + .02, 0)], .0035, fil, 16)], fil)); g.position.set(x, y, z); return g; }
  function piece({ x, z = 0, L, poids, rayon, corps, tag }) { const g = dormir(new T.Group()), piv = new T.Group(); g.add(piv); piv.add(corps); scene.add(g); if (tag) corps.add(tag); const p = { x, z, g, piv, corps, tag, poids, rayon, p: new Pendule(L), pt: new Pendule(.16, .8) }; pieces.push(p); return p; }
  const cintre = () => { const g = new T.Group(), a = []; for (let i = 0; i <= 14; i++) { const t = -.35 + i / 14 * Math.PI * 1.28; a.push(V3(Math.sin(t) * .052, Math.cos(t) * .052 - .0245, 0)); } a.push(V3(0, -.10, 0), V3(0, -.19, 0)); g.add(tube(a.reverse(), .0085, chrome, 44)); g.rotation.y = 1.2; return g; };
  const housse = (l, h, x, z, tag) => { const c = new T.Group(), m = new T.Mesh(tissu({ l, h, p: .24, plis: .03, evase: .06, profil: v => [v < .13 ? mix(.12, 1, Math.pow(v / .13, .62)) : 1, (v < .2 ? mix(.3, 1, v / .2) : 1) * (v > .985 ? .5 : 1)] }), new T.MeshStandardMaterial({ map: tHousse, bumpMap: tHousse, bumpScale: .6, roughness: .52, side: T.DoubleSide })); m.position.y = -.14; m.castShadow = m.receiveShadow = true; c.add(m, cintre()); return piece({ x, z, L: 1.05, poids: .045, rayon: 0, corps: c, tag: tag && etiquette(tTagB, .012, -.105, .012, .36, .175, .19) }); };
  const pochon = (l, h, x, z, L, tag) => { const c = new T.Group(), prof = v => { const w = v < .15 ? mix(.62, .26, Math.sqrt(v / .15)) : v < .5 ? mix(.26, 1, Math.sin((v - .15) / .35 * Math.PI / 2)) : v < .8 ? 1 : mix(1, .62, ((v - .8) / .2) ** 2); return [w, w]; };
    const m = new T.Mesh(tissu({ l, h, p: l * .72, plis: .022, profil: prof }), new T.MeshStandardMaterial({ map: tPochon, bumpMap: tPochon, bumpScale: 1, roughness: .9, side: T.DoubleSide })); m.position.y = -L; m.castShadow = m.receiveShadow = true;
    const col = new T.Mesh(new T.TorusGeometry(l * .125, .013, 8, 28), fil); col.rotation.x = Math.PI / 2; col.scale.y = .8; col.position.y = -L - h * .15; const an = new T.Mesh(new T.TorusGeometry(.034, .008, 8, 24), fil); an.rotation.y = Math.PI / 2; an.position.y = -.008;
    c.add(m, col, an, tube([V3(0, -.040, 0), V3(-.035, -L * .6, .02), V3(-l * .1, -L - h * .15, .04)], .008, fil, 16), tube([V3(0, -.040, 0), V3(.035, -L * .6, .02), V3(l * .1, -L - h * .15, .04)], .008, fil, 16)); return piece({ x, z, L: L + h * .6, poids: .035, rayon: 2, corps: c, tag: tag && etiquette(tTagB, l * .06, -L - h * .15, l * .10, .20, l * .345, l * .29) }); };

  // les paires : le pied droit, et le gauche en miroir. L'attache est le haut du laçage, là où le lacet se noue ; l'inclinaison est celle du poids
  const RL = .0082, matO = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide }), tTresse = tCordon.clone(); tTresse.repeat.set(1, 1);
  // un bout de lacet : le même cordon tressé que sur la chaussure (matière 4, mesurée en vraie longueur)
  const lacet = (mL, courbe, seg, nu = 9) => { const g = new T.TubeGeometry(courbe, seg, RL, nu), u = g.attributes.uv, l = courbe.getLength(); if (!mL.userData.tresse) { for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * l / .07); const m = new T.Mesh(g, mL); m.castShadow = true; return m; } const am = new Uint8Array(u.count * 2); for (let i = 0; i < u.count; i++) { const a = u.getX(i), b = u.getY(i); u.setXY(i, b, a * l); am[i * 2] = 235; am[i * 2 + 1] = 4; } g.setAttribute('am', new T.BufferAttribute(am, 2)); const m = new T.Mesh(g, mL); m.castShadow = true; return m; }; PAIRE.hue.m.userData.tresse = 1;
  class Noeud extends T.Curve { constructor(e) { super(); this.e = e; } getPoint(t, o = V3()) { const a = t * Math.PI * 4, c = 1 + .42 * Math.cos(a * 1.5); return o.set(Math.sin(a * 1.5) * .62, c * Math.sin(a) * .62, c * Math.cos(a)).multiplyScalar(this.e); } }
  function soulier(lot, q, s, x, L, recul, gO, mL) { // s = 1 pour le pied droit, -1 pour le gauche ; recul = de combien le lacet passe derrière l'autre pied
    const { att, eq } = lot.d.pend, m = new T.Mesh(q.loin, q.m); m.scale.x = s; m.receiveShadow = !FAIBLE; const o = new T.Mesh(gO, matO); o.scale.x = s; o.castShadow = true; const grp = dormir(new T.Group()); grp.add(m, o); scene.add(grp);
    const corps = new T.Group(), attache = new T.Group(), ancre = new T.Object3D(); corps.add(attache); attache.position.y = -L; attache.add(ancre); attache.rotation.z = eq * s; ancre.position.set(-att[0] * s, -att[1], 0);
    // le lacet fait le tour du cordon rouge (rayon .0175) sans jamais y entrer, se noue dessous, puis ses deux brins descendent en s'enroulant
    const lien = new T.Group(), tour = [], RB = .0175 + RL + .0036, yN = -.066; for (let i = 0; i <= 20; i++) { const a = -.62 + i / 20 * (Math.PI + 1.24); tour.push(V3((i / 20 - .5) * .012, Math.sin(a) * RB, Math.cos(a) * RB)); } tour.unshift(V3(-.006, yN, .009)); tour.push(V3(.006, yN, -.009));
    const haut = new T.Group(); { const n = lacet(mL, new Noeud(.0165), 64); n.position.y = yN; haut.add(souder([lacet(mL, new T.CatmullRomCurve3(tour), 44), n], mL)); } lien.add(haut);
    const brins = [0, Math.PI].map(d => { const pts = [], tours = Math.max(1, L * 3.2); for (let i = 0; i <= 40; i++) { const t = i / 40, a = d + t * tours * Math.PI, e = .0095 + .004 * Math.sin(t * Math.PI), ec = s * .022 * lisse(.45, .8, t) * (1 - lisse(.90, 1, t)); pts.push(V3(Math.sin(a) * e + ec, mix(yN, -L + .004, t), Math.cos(a) * e + recul * lisse(.01, .19, t) * (1 - lisse(.85, .99, t)))); } const b = lacet(mL, new T.CatmullRomCurve3(pts), Math.round(30 + L * 70)); b.userData.n = b.geometry.index.count; lien.add(b); return b; });
    const bas = lacet(mL, new Noeud(.0175), 64); bas.position.y = -L; bas.rotation.set(.3, .5, .4); lien.add(bas); const tout = souder([...brins, bas], mL); lien.add(tout); corps.add(lien);
    const p = piece({ x, L: L + .2, poids: .04, rayon: 1, corps, tag: null }); Object.assign(p, { attache, ancre, grp, mesh: m, q, mat: q.m, s, eq, lien, haut, brins, bas, tout, lot, dx: x, ph: (s > 0 ? 5 : 6) + lot.i * 1.3 }); p.p.m = .5; p.p.c = .7; return p; }
  // le lacet se dénoue quand la paire s'en va : les brins remontent, puis la boucle quitte le cordon
  const denouer = (p, d) => { const k = borne(d * 1.6); p.lien.visible = d < .999; const noue = d < .001; p.tout.visible = noue; if (noue) { p.bas.visible = false; p.haut.scale.setScalar(1); for (const b of p.brins) b.visible = false; return; } p.brins.forEach(b => { b.visible = true; b.geometry.setDrawRange(0, Math.floor(b.userData.n / 6 * (1 - k)) * 6); }); p.bas.visible = d < .04; p.haut.scale.setScalar(1 - lisse(.62, 1, d)); };
  // l'étiquette de chaque paire est écrite ici, d'après le catalogue : son vrai nom, sa pointure, son prix
  function ecrire(d) { const c = document.createElement('canvas'), x = c.getContext('2d'), L = 320, H = 480, G = 34, l = L - 2 * G; c.width = L * 2; c.height = H * 2; x.scale(2, 2); x.fillStyle = '#f5f5f3'; x.fillRect(0, 0, L, H); x.strokeStyle = '#ee2a2a'; x.lineWidth = 6; x.strokeRect(13, 13, L - 26, H - 26); x.fillStyle = '#ee2a2a'; x.beginPath(); x.arc(L / 2, 48, 15, 0, 7); x.fill();
    const E = .74, pol = (g, t) => { x.font = `${g} ${t}px Anybody, Impact, sans-serif`; }, dire = (s, px, y, coul) => { x.save(); x.fillStyle = coul; x.translate(px, y); x.scale(E, 1); x.fillText(s, 0, 0); x.restore(); }, large = s => x.measureText(s).width * E, tenir = (s, g, t) => { do pol(g, t); while (large(s) > l && (t -= 1) > 14); return t; };
    let m = d.marque.split(' × '); m = m.length > 1 && m.join(' ').length > 16 ? m[0] : m.join(' '); tenir(m, 700, 30); dire(m, G, 112, '#5d5d61'); const mots = d.nom.replace('« ', '«\u00a0').replace(' »', '\u00a0»').split(' '); let t = 58, r;
    for (;; t -= 2) { pol(900, t); r = ['']; for (const w of mots) { const k = r.length - 1, s = r[k] ? r[k] + ' ' + w : w; if (r[k] && large(s) > l) r.push(w); else r[k] = s; } if (t <= 26 || (r.length * t < 178 && r.every(s => large(s) <= l))) break; } r.forEach((s, i) => dire(s, G, 124 + t * (.84 + i), '#0d0d0e'));
    x.fillStyle = '#ee2a2a'; x.fillRect(G, 322, l, 6); const px = d.prix ? d.prix.toLocaleString('fr-FR').replace(/\s/g, '\u00a0') + '\u00a0F' : 'WhatsApp'; const tp = tenir(px, 900, 86); dire(px, G, 332 + tp * .86, '#d3161c'); const po = d.pointures.length ? 'Pointure ' + d.pointures.join(', ') : 'Pointure à confirmer'; tenir(po, 700, 32); dire(po, G, 446, '#0d0d0e');
    const e = new T.CanvasTexture(c); e.colorSpace = T.SRGBColorSpace; e.anisotropy = 8; return e; }
  await Promise.all(['900 46px Anybody', '700 26px Anybody'].map(f => document.fonts.load(f))).catch(() => {});
  const lots = paires.map((d, i) => ({ d, i, paire: null, etat: 'vide', nait: 1 })), N = lots.length; let actif = 0, arret = 1;
  for (const lot of lots) { const e = piece({ x: .57, L: .3, poids: 0, rayon: 1, corps: new T.Group(), tag: null }), an = new T.Mesh(new T.TorusGeometry(.027, .0035, 6, 20), fil); e.corps.add(etiquette(ecrire(lot.d), 0, -.033, 0, .20), an); an.rotation.y = Math.PI / 2; an.position.y = -.0055; Object.assign(e, { lot, etq: true, dx: .57, ph: lot.i * 1.7 }); lot.etq = e; }
  // les salles : à l'entrée de chaque catégorie, une enseigne pend au cordon ; son nom est peint en grand sur le mur
  const etire = (x, s, g, st, L, l, h, y, pen = 0) => { x.font = `${st} ${g} 300px Anybody, Impact, sans-serif`; const m = x.measureText(s), hv = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; x.save(); x.translate(L / 2, y); x.transform(l / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) , 0, -pen, h / hv, 0, 0); x.fillText(s, m.actualBoundingBoxLeft - (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 2, 0); x.restore(); };
  const MOTS = { running: ['condensed', 330, 470, .20], montantes: ['ultra-condensed', 560, 600, 0], damiers: ['ultra-condensed', 610, 625, 0], basses: ['ultra-expanded', 215, 610, 0] };
  function motMural(c) { const k = document.createElement('canvas'), x = k.getContext('2d'), W = 1024, H = 640, fin = FAIBLE ? 1 : 2, [st, h, y, pen] = MOTS[c.id] || MOTS.running; k.width = W * fin; k.height = H * fin; x.scale(fin, fin); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; etire(x, c.nom.toUpperCase(), 900, st, W, W * .94 - pen * h, h, y, pen); if (c.id === 'damiers') { x.fillStyle = '#1c1c1c'; x.globalCompositeOperation = 'multiply'; const n = 40; for (let i = 0; i < W / n; i++) for (let j = 0; j < H / n; j++) if ((i + j) % 2 && j * n > y - h * .56) x.fillRect(i * n, j * n, n, n); }
    const e = new T.CanvasTexture(k); e.format = T.RedFormat; e.anisotropy = 4; return e; }
  function enseigne(c) { const k = document.createElement('canvas'), x = k.getContext('2d'); k.width = 640; k.height = 300; x.fillStyle = '#111113'; x.fillRect(0, 0, 640, 300); x.fillStyle = '#ee2a2a'; x.fillRect(0, 288, 640, 12); x.fillStyle = '#f6f6f4'; etire(x, c.nom, 900, 'normal', 640, Math.min(540, c.nom.length * 72), 112 + (/[gpqyj]/.test(c.nom) ? 26 : 0), 160, 0); x.fillStyle = '#ff5a55'; x.font = '700 54px Anybody, Impact, sans-serif'; x.textAlign = 'center'; x.fillText(`${c.nombre} paire${c.nombre > 1 ? 's' : ''}`, 320, 248); const e = new T.CanvasTexture(k); e.colorSpace = T.SRGBColorSpace; e.anisotropy = 8;
    const g = new T.Group(), dos = new T.MeshStandardMaterial({ color: 0x111113, roughness: .5 }), bg = new T.BoxGeometry(.52, .244, .014), b = new T.Mesh(bg, [dos, new T.MeshStandardMaterial({ map: e, roughness: .55 })]), an = new T.Mesh(new T.TorusGeometry(.029, .0048, 8, 24), fil); { const i = [...bg.index.array]; bg.setIndex([...i.slice(0, 24), ...i.slice(30), ...i.slice(24, 30)]); bg.clearGroups(); bg.addGroup(0, 30, 0); bg.addGroup(30, 6, 1); } b.position.y = -.35; b.castShadow = true; b.updateMatrix(); b.matrixAutoUpdate = false; an.rotation.y = Math.PI / 2; an.position.y = -.008; g.add(b, souder([an, ...[1, -1].map(s => tube([V3(0, -.036, 0), V3(s * .105, -.133, .001), V3(s * .212, -.236, .002)], .0052, fil, 6))], fil));
    const p = piece({ x: 0, L: .42, poids: .014, rayon: 1, corps: g, tag: null }); return Object.assign(p, { salle: c, ph: c.debut * 1.9 + .6 }); }
  const SALLES = salles.map((c, k) => ({ c, k, mot: motMural(c), ens: enseigne(c) })), salleDe = i => { let k = 0; salles.forEach((c, j) => { if (i >= c.debut) k = j; }); return k; };
  // on pend une paire : les deux pieds, l'un sous l'autre, tenus par leurs lacets
  // les deux lacets partent de deux points du cordon, mais la paire tourne d'un seul bloc : le lacet de derrière s'incline et s'étire de quelques millimètres pour que les pieds gardent leur écart
  const _s = V3(); function suivre(p) { const e = p.dx - p.frere.dx, L = p.L0; _q.setFromEuler(p.piv.rotation).invert(); _s.set(-e, 0, 0).applyQuaternion(_q); _s.x += e; p.attache.position.set(_s.x, _s.y - L, _s.z); const m = p.lien.matrix.elements; m[4] = -_s.x / L; m[5] = 1 - _s.y / L; m[6] = -_s.z / L; p.lien.matrixWorldNeedsUpdate = true; }
  function pendre(lot, q) { const { L, lacet: c } = lot.d.pend, gO = q.droit.sil, mL = c ? new T.MeshStandardMaterial({ color: c, bumpMap: tTresse, bumpScale: 1.1, roughness: .88 }) : q.droit.m;
    const a = soulier(lot, q.droit, 1, .04, L[0], 0, gO, mL), b = soulier(lot, q.gauche, -1, .135, L[1], -.285, gO, mL); b.frere = a; b.L0 = L[1]; b.lien.matrixAutoUpdate = false; lot.paire = [a, b]; for (const p of lot.paire) { porter(p.g); porter(p.grp); } Object.assign(lot, { q, gO, mL, etat: 'la' }); placerX(); return lot; }
  // le chargement suit le regard : la paire devant vous, puis ses voisines ; les lointaines rendent leur mémoire
  const PORTEE = TEL ? 1 : 2, cadre = () => new Promise(q => requestAnimationFrame(q)), guet = new Map(); let enCours = null;
  const souffle = async () => { for (let i = 0; i < 70 && (rail.tire || Math.abs(rail.v) > .5 || etat.seq); i++) await cadre(); await cadre(); };
  const voulus = () => { const l = []; for (let k = 0; k <= PORTEE; k++) for (const s of k ? [1, -1] : [1]) if (lots[actif + k * s]) l.push(lots[actif + k * s]); return l; };
  // en attendant sa 3D, la paire pend déjà au cordon : sa propre image, sur une carte qui se balance pareil. La 3D prend sa place quand elle est prête
  const gCarte = new T.PlaneGeometry(1.238, 1.96); { const u = gCarte.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); }
  const matCarte = t => { t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; t.needsUpdate = true; return new T.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }); };
  async function attendre(lot) { if (lot.carte || lot.etat === 'la' || !lot.d.image) return; const c = lot.carte = { o: 0 }; let t;
    try { const m = await createImageBitmap(await (await fetch(lot.d.image)).blob()); t = new T.Texture(m); } catch { if (lot.carte === c) lot.carte = null; return; } if (lot.carte !== c || lot.etat === 'la') { t.image.close?.(); if (lot.carte === c) lot.carte = null; return; }
    const m = c.m = matCarte(t), o = new T.Mesh(gCarte, m), g = new T.Group(); o.position.set(.062, -.945, .02); g.add(o);
    c.p = piece({ x: .04, L: .9, poids: .04, rayon: 1, corps: g, tag: null }); Object.assign(c.p, { lot, dx: .04, ph: lot.i * 1.3 + 5 }); const e = lot.etq.p; Object.assign(c.p.p, { a: e.a * .5, va: e.va * .4 }); placerX(); }
  function decarter(l) { const c = l.carte; l.carte = null; if (!c?.p) return; scene.remove(c.p.g); pieces.splice(pieces.indexOf(c.p), 1); c.m.map.image.close?.(); c.m.map.dispose(); c.m.dispose(); }
  async function pourvoir() { for (const l of lots) { const d = Math.abs(l.i - actif); if (d <= PORTEE + 1) attendre(l); else if (d > PORTEE + 2) decarter(l); }
    if (enCours) { if (!voulus().includes(enCours)) enCours.ctl.abort(); return; }
    for (let lot; (lot = voulus().find(l => l.etat === 'vide'));) { enCours = lot; lot.etat = 'charge'; lot.ctl = new AbortController(); let q;
      try { q = await chargerSoulier(T, r, B + lot.d.id + '/', { fin: FAIBLE ? 512 : 1024, rapide: FAIBLE, signal: lot.ctl.signal, gauche: lot.d.gauche, souffle }); if (lot.ctl.signal.aborted) throw new Error('plus demandée'); pendre(lot, { droit: q, gauche: q }); lot.paire.forEach(p => { p.grp.visible = p.g.visible = false; p.attend = true; }); await r.compileAsync(lot.paire[0].grp, cam, scene); await souffle();
        const vue = etat.F > .2 || etat.tourL > .1; lot.nait = vue && lot === lots[actif] ? 0 : 1; lot.paire.forEach((p, i) => { p.attend = false; if (lot.carte?.o > .3) { const e = lot.carte.p.p, [l0, l1] = lot.d.pend.L; Object.assign(p.p, { a: e.a, va: e.va, f: e.f, t: e.t, dy: -Math.max(0, Math.min(.3, 1.655 - l1 * 2 + l0)), vy: 0 }); } else if (!calme && !vue) { p.p.dy = 2.1 + i * .1; p.p.vy = -1; p.p.va = .8 * p.s; p.p.vt = 1.4 * p.s; } }); if (!vue && !lot.carte && etat.pret && Math.abs(lot.i - actif) < 1) setTimeout(() => son('cintre'), 480); arrivee(lot.i); guet.get(lot.i)?.forEach(f => f()); guet.delete(lot.i); }
      catch (e) { if (q && lot.etat !== 'la') liberer(q); lot.etat = lot.ctl.signal.aborted ? 'vide' : 'rate'; if (lot.etat === 'rate') { console.info('paire non chargée :', lot.d.id); setTimeout(() => { if (lot.etat === 'rate') { lot.etat = 'vide'; pourvoir(); } }, 6000); } } enCours = null; }
    for (const l of lots) if (l.paire && l.i && Math.abs(l.i - actif) > PORTEE + 1) rendre(l); }
  function rendre(l) { for (const p of l.paire) { scene.remove(p.g, p.grp); pieces.splice(pieces.indexOf(p), 1); p.lien.traverse(o => o.geometry?.dispose()); } l.gO.dispose(); l.mL.dispose(); liberer(l.q.droit); l.paire = l.q = null; l.fin = false; l.etat = 'vide'; }
  const h1 = housse(.80, 1.14, -2.11, 0, true), h1b = housse(.74, 1.0, -1.15, 0, false), h2 = pochon(.62, .74, 1.3, 0, .34, true), h2b = pochon(.46, .54, 1.98, 0, .62, false); h1b.guide = h1; h2b.guide = h2; [h1, h1b, h2, h2b].forEach((p, i) => { p.ph = [0, 1.7, 3.1, 4.4][i]; p.bout = i < 2 ? -1 : 1; });
  pieces.forEach(p => { if (p.rayon === 0) { p.p.m = .36; p.p.c = .8; } if (p.rayon === 2) p.p.m = .5; p.x0 = p.x; });

  // ── le sac
  const sac = (() => { const g = new T.Group(), L = .96, H = 1.08, P = .46, faces = []; let o0 = -1;
    const dehors = new T.MeshStandardMaterial({ map: tSacN, color: new T.Color(2.1, 2.1, 2.1), roughness: .55, envMapIntensity: 2.2 }), cote = new T.MeshStandardMaterial({ color: 0x2a2a2d, roughness: .55, envMapIntensity: 2.2 }), dedans = new T.MeshStandardMaterial({ color: 0xb30716, roughness: .9, side: T.BackSide });
    const grille = (nx, ny, f, mat) => { const gg = new T.PlaneGeometry(1, 1, nx, ny), uv = gg.attributes.uv, pos = gg.attributes.position; const a = new T.Mesh(gg, mat), b = new T.Mesh(gg, dedans); a.castShadow = a.receiveShadow = true; g.add(a, b); faces.push(o => { for (let i = 0; i < pos.count; i++) pos.setXYZ(i, ...f(uv.getX(i), uv.getY(i), o)); pos.needsUpdate = true; gg.computeVertexNormals(); gg.computeBoundingSphere(); }); };
    const d = (v, o) => P / 2 * mix(1, o, v ** 1.15), creux = (v, o) => (1 - d(v, o) / (P / 2)) * .19 + .02 * v;
    grille(10, 10, (u, v, o) => [(u - .5) * L, v * H, d(v, o) + Math.sin(u * Math.PI) * (.018 + .05 * o * v)], dehors); grille(10, 10, (u, v, o) => [(.5 - u) * L, v * H, -d(v, o) - Math.sin(u * Math.PI) * (.018 + .05 * o * v)], dehors);
    for (const c of [1, -1]) { grille(3, 10, (u, v, o) => [c * (L / 2 - creux(v, o) * (c > 0 ? u : 1 - u)), v * H, d(v, o) * (c > 0 ? 1 - u : u)], cote); grille(3, 10, (u, v, o) => [c * (L / 2 - creux(v, o) * (c > 0 ? 1 - u : u)), v * H, -d(v, o) * (c > 0 ? u : 1 - u)], cote); }
    const fond = new T.Mesh(new T.PlaneGeometry(L, P), cote); fond.rotation.x = Math.PI / 2; g.add(fond); const anses = [1, -1].map(c => { const a = new T.Group(), pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; pts.push(V3(Math.cos(t) * .19 * (1 + .12 * Math.sin(t)), Math.sin(t) * .34, 0)); } a.add(tube(pts, .0155, cordon.material.clone(), 40)); a.children[0].material.map = tCordon.clone(); a.children[0].material.map.repeat.set(12, 1); a.children[0].material.bumpMap = null; g.add(a); a.userData.c = c; return a; });
    g.visible = false; scene.add(g); const etat = { o: .1, a: 0, va: 0, k: 0, vk: 0 };
    return { g, etat, H, theme(n) { dehors.map = n ? tSacB : tSacN; dehors.color.setScalar(n ? 1 : 2.1); dehors.needsUpdate = true; cote.color.set(n ? 0xe2e2de : 0x2a2a2d); }, pas(dt) { etat.va += (-70 * etat.a - 5 * etat.va) * dt; etat.a += etat.va * dt; etat.vk += (-260 * etat.k - 13 * etat.vk) * dt; etat.k += etat.vk * dt;
      if (Math.abs(etat.o - o0) > .002) { o0 = etat.o; faces.forEach(f => f(o0)); } anses.forEach(a => { const c = a.userData.c; a.position.set(0, H * .925, c * (d(.925, etat.o) + .03)); a.rotation.x = c * (.04 + etat.o * (c > 0 ? 1.25 : .30)) + etat.a; }); } }; })();

  // ── l'état
  const rail = { x: 0, v: 0, tire: false, acc: 0 }, etat = { tour: 0, tourL: 0, F: 0, fiche: false, yaw: 0, vyaw: 0, pitch: .12, vp: 0, nuit: 0, nuitC: 0, vague: null, seq: null, visible: true, pret: false, ptr: V3(), px: 0, py: 0 };
  let Hv = 2.3, Wv = 3, portrait = false, dist = 4, ech = 1, esp = 1, ty = -.8, finesse = Math.min(devicePixelRatio || 1, TEL ? (IPHONE ? 3 : MEMOIRE >= 6 ? 2.5 : 2) : FAIBLE ? 1 : 2);
  // au repos, dans la main, une seule image bien plus fine (3 points par point sur téléphone, 2 sur ordinateur) : c'est elle qu'on regarde de près
  const NET = CAPTURE && /[?&]brut/.test(location.search) ? 0 : TEL ? Math.max(finesse, Math.min(devicePixelRatio || 1, 3)) : Math.max(2, finesse); let net = false, repos = 0, refaire = 3;
  let PAS = 1.5; const mural = { pcs: [0, 0, 1, 1, 0], salle: [0, 0, 1, 1, 0] }; // d'une paire à la suivante ; la place des mots peints
  // le mur suit le cordon : le mot d'une salle reste devant vous, et la limite de la salle suivante le pousse
  function peindreMur() { let m = 0, d = 1e9; for (let k = 0; k <= salles.length; k++) { const e = Math.abs(xLimite(k) + rail.x); if (e < d) { d = e; m = k; } } const X = ecarter(xLimite(m) + rail.x); uni.uLim.value = X; uni.uAl.value = portrait ? 1 : lisse(-1.12, -.5, X); uni.uRail.value = rail.x; [[m, uni.uRA, uni.uMA, -1], [m + 1, uni.uRB, uni.uMB, 1]].forEach(([s, R, M, c], i) => { const la = SALLES[s - 1], q = la ? mural.salle : mural.pcs, bord = X + c * (q[2] / 2 + .05); R.value.set(c < 0 ? Math.min(q[0], bord) : Math.max(q[0], bord), q[1] + (la && la.c.id === 'damiers' ? (portrait ? .15 : .07) : 0), q[2], q[3]); M.value = la ? la.mot : tMot; uni.uSal.value.setComponent(i, la ? la.k + 1 : 0); uni.uBas.value.setComponent(i, q[4]); }); }
  let VOISIN = .3, ECART = .6; const xp = i => i * PAS + salleDe(i) * ECART, xLimite = k => k < salles.length ? xp(salles[k].debut) - (PAS + ECART) / 2 : xp(N - 1) + .82 * esp; // la place d'une paire, et l'entrée de chaque salle
  const ecarter = x => portrait ? x : x - .40 * lisse(.45, 1.7, -x);
  const xArret = s => s < 1 ? -1.62 * esp - ECART : s > N ? xp(N - 1) + 1.6 * esp : xp(s - 1);
  function placerX() { for (const p of pieces) p.x = p.lot ? xp(p.lot.i) + p.dx : p.salle ? xLimite(salles.indexOf(p.salle)) : p.x0 * esp + (p.bout > 0 ? xp(N - 1) : -ECART); }
  function viser(s, sec) { arret = s; if (s >= 1 && s <= N) etat.actif = actif = s - 1; if (sec) { rail.x = -xArret(s); rail.v = 0; etat.tourL = etat.tour; } pourvoir(); }
  function cadrer() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; r.setPixelRatio(net ? NET : finesse); r.setSize(w, h, false); refaire = 3; cam.aspect = w / h; portrait = cam.aspect < .95; Hv = Math.max(2.58, 1.42 / cam.aspect); Wv = Hv * cam.aspect; dist = Hv / 2 / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); { const o = Math.max(1.9, Wv / 2 + 1.1); Object.assign(ombre.camera, { left: -o, right: o, top: 2.1, bottom: -2.2 }); ombre.camera.updateProjectionMatrix(); portee?.viser(); } ty = Hv * (.5 - (portrait ? .122 : .13));
    esp = portrait ? 1.12 : borne(Wv / 3.05, 1, 1.9); VOISIN = portrait ? .1 : .3; PAS = portrait ? 1.34 : borne(Wv * .37, 1.45, 1.8); ECART = portrait ? .64 : .60; placerX(); if (!rail.tire) { rail.x = -xArret(arret); rail.v = 0; } const rt = tMot.image.width / tMot.image.height, lm = portrait ? Math.min(Wv * .93, 1.9) : Math.min(Wv * .66, 2.6); mural.pcs = [portrait ? 0 : .16, portrait ? -.62 : -.8, lm * 1.13, lm * 1.13 / rt, portrait ? 0 : .22]; mural.salle = [portrait ? 0 : .10, portrait ? -.66 : -.74, portrait ? Math.min(Wv * .97, 2) : Math.min(Wv * .60, 2.5), 0, 0]; mural.salle[3] = mural.salle[2] * 640 / 1024; /* sur ordinateur, la phrase est dans l'en-tête : au mur elle passerait sous le texte */ uni.uC.value.set(0, ty * -1 + (portrait ? .4 : .1)); }
  // ⚠️ ty est la hauteur du centre de l'image SOUS le cordon : le centre regardé est à y = -(ty)
  new ResizeObserver(cadrer).observe(canvas); pendre(lots[0], { droit: PAIRE.hue, gauche: PAIRE.man }); cadrer();

  // ── lissage des bords sur téléphone et carte Intel : une passe FXAA (Lottes), sans MSAA
  const post = FAIBLE ? (() => { const rt = new T.WebGLRenderTarget(1, 1, { type: T.UnsignedByteType, depthBuffer: true }); rt.texture.colorSpace = T.SRGBColorSpace; rt.isXRRenderTarget = true;
    const mat = new T.ShaderMaterial({ uniforms: { d: { value: rt.texture }, px: { value: new T.Vector2() }, seuil: { value: .035 } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D d; uniform vec2 px; uniform float seuil; varying vec2 u; vec3 lu(vec2 q) { return texture2D(d, q).rgb; } float la(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
void main() { vec3 nw = lu(u + vec2(-1., -1.) * px), ne = lu(u + vec2(1., -1.) * px), sw = lu(u + vec2(-1., 1.) * px), se = lu(u + px), m = lu(u); float a = la(nw), b = la(ne), c = la(sw), e = la(se), f = la(m), mn = min(f, min(min(a, b), min(c, e))), mx = max(f, max(max(a, b), max(c, e)));
  if (mx - mn < max(seuil, mx * seuil * 2.)) { gl_FragColor = vec4(m, 1.); return; } vec2 dir = vec2(-((a + b) - (c + e)), (a + c) - (b + e)); float red = max((a + b + c + e) * .03125, .0078125), rc = 1. / (min(abs(dir.x), abs(dir.y)) + red); dir = clamp(dir * rc, vec2(-8.), vec2(8.)) * px;
  vec3 A = .5 * (lu(u + dir * (1. / 3. - .5)) + lu(u + dir * (2. / 3. - .5))), Bb = A * .5 + .25 * (lu(u - dir * .5) + lu(u + dir * .5)); float l = la(Bb); gl_FragColor = vec4((l < mn || l > mx) ? A : Bb, 1.); }`, depthTest: false, depthWrite: false, toneMapped: false });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), mat), s = new T.Scene(), o = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), t = new T.Vector2(); q.frustumCulled = false; s.add(q);
    const fond = new T.WebGLRenderTarget(1, 1, { type: T.UnsignedByteType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }), sMur = new T.Scene(); fond.texture.colorSpace = T.SRGBColorSpace; fond.isXRRenderTarget = true; murs.colle.uniforms.uF.value = fond.texture; let cle0 = [], calmeDepuis = 0, bon = false;
    const etatMur = () => [cam.position.x, cam.position.y, uni.uRail.value, uni.uLim.value, uni.uRA.value.x, uni.uRA.value.y, uni.uRB.value.x, uni.uVoile.value, uni.uNiv.value, uni.uAmp.value * 99, uni.uAl.value, uni.uCle.value, uni.uCiel.value, uni.uSal.value.x, uni.uSal.value.y, t.x, t.y, cam.projectionMatrix.elements[0], cam.projectionMatrix.elements[8], cam.projectionMatrix.elements[9]];
    return () => { r.getDrawingBufferSize(t); if (rt.width !== t.x || rt.height !== t.y) { rt.setSize(t.x, t.y); fond.setSize(t.x, t.y); mat.uniforms.px.value.set(1 / t.x, 1 / t.y); mat.uniforms.seuil.value = r.getPixelRatio() >= 2 ? .09 : .035; bon = false; }
      const c = etatMur(), pareil = c.every((v, i) => Math.abs(v - cle0[i]) < 3e-4), sombre = uni.uNiv.value > -8; if (pareil) calmeDepuis++; else { cle0 = c; calmeDepuis = 0; bon = false; }
      if (calmeDepuis >= 2 && !bon) { mur.material = sombre ? murs.fNuit : murs.fJour; sMur.add(mur); r.setRenderTarget(fond); r.render(sMur, cam); scene.add(mur); bon = true; } mur.material = bon ? murs.colle : sombre ? murs.nuit : murs.jour; scene.updateMatrixWorld(); portee.dessiner(); scene.matrixWorldAutoUpdate = false;
      r.setRenderTarget(rt); r.render(scene, cam); scene.matrixWorldAutoUpdate = true; r.setRenderTarget(null); r.render(s, o); }; })() : () => { mur.material = uni.uNiv.value > -8 ? murs.nuit : murs.jour; r.render(scene, cam); };

  // ── les poses de la visite : [position dans l'image, orientation, taille] pour HUE puis MAN, et la hauteur du regard
  const pose = (x, y, z, q, e) => ({ p: V3(x, y, z), q, e });
  function poses(k, s) { const ox = portrait ? 0 : Wv * .19, oy = -ty + (portrait ? Hv * .10 : 0), hue = s > 0, g = portrait ? 1 : 1.12, w = Math.min(1, Wv / 1.5);
    if (k === 1) return hue ? pose(ox - (portrait ? .01 : .10), oy - .02, 1.25, Q(.30, -.52, -.10), (portrait ? 1.24 : 1.42) * w) : pose(Wv * .5 + 1, oy - .3, .1, Q(.5, .3, .5), 1); /* le second pied attend hors champ, à droite : jamais sous le sol */
    if (k === 2) return hue ? pose(ox, oy + .25 * g, .55, Q(Math.PI / 2 - .05, 0, Math.PI, 'ZYX'), 1.16 * g * w) : pose(ox, oy - .27 * g, .55, Q(Math.PI / 2 - .05, 0, 0, 'ZYX'), 1.16 * g * w);
    if (k === 3) return hue ? pose(ox + .275 * g, oy, .95, Q(.42, Math.PI / 2 - .10, 0, 'XYZ'), 1.2 * w) : pose(ox - .275 * g, oy, .95, Q(.42, -Math.PI / 2 + .10, 0, 'XYZ'), 1.2 * w);
    { const e = (portrait ? .94 : 1.05) * w, y = SOL + HAUT * e + .002; return hue ? pose(ox + (portrait ? .03 : .10), y, .75, Q(0, -.42, 0), e) : pose(ox - (portrait ? .06 : .12), y, .10, Q(0, -.62, 0), e); } }
  const REGARD = k => k >= 4 ? SOL + (portrait ? Hv * .05 : .52) : -ty;
  // LA LOUPE : on s'approche comme avec un objectif (z), autour du milieu de la fiche, décalé de u ; k = combien on tient un point précis de la paire (pt) au milieu ; j = les deux talons côte à côte
  const loupe = { z: 1, zc: 1, u: new T.Vector2(), uc: new T.Vector2(), k: 0, kc: 0, pt: V3(), ptc: V3(), j: 0, jc: 0, but: null, c: V3() }, _f = V3(), EC = s => s > 0 ? V3(.05, .14, -.245) : V3(-.05, -.15, .245);
  // la place libre de la fiche (entre l'en-tête et les boutons), mesurée par la page, en part de la hauteur
  let zone = null; const vueH = () => Hv * (dist - .6) / dist, zoneDe = () => zone || (portrait ? [.15, .52] : [.16, .84]), libre = () => (zoneDe()[1] - zoneDe()[0]) * vueH(), milieu = () => V3(portrait ? 0 : -Wv * .17, -ty + .03 + (.5 - (zoneDe()[0] + zoneDe()[1]) / 2) * vueH(), .7), grandeur = () => Math.min(portrait ? Math.min(1.02, Wv / 1.46) : 1.25, libre() / .92);
  function lentille(dt) { const l = loupe, v = 7; l.z = vers(l.z, l.zc, v, dt); l.k = vers(l.k, l.kc, v, dt); l.j = vers(l.j, l.jc, 5, dt); l.u.x = vers(l.u.x, l.uc.x, v + 3, dt); l.u.y = vers(l.u.y, l.uc.y, v + 3, dt); l.pt.lerp(l.ptc, 1 - Math.exp(-v * dt)); for (const [a, b] of [['z', 'zc'], ['k', 'kc'], ['j', 'jc']]) if (Math.abs(l[a] - l[b]) < .0008) l[a] = l[b];
    cam.updateProjectionMatrix(); if (Math.abs(l.z - 1) > .0005) { const m = cam.projectionMatrix.elements, c = _f.copy(milieu()).project(cam), ox = c.x * (1 - l.z) + l.u.x, oy = c.y * (1 - l.z) + l.u.y; m[0] *= l.z; m[5] *= l.z; m[8] = m[8] * l.z - ox; m[9] = m[9] * l.z - oy; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); } }
  const sansLoupe = () => { cam.updateProjectionMatrix(); return cam; };
  const tenirU = () => { const l = loupe, x = (l.zc - 1) * .95, y = (l.zc - 1) * .6; l.uc.x = borne(l.uc.x, -x, x); l.uc.y = borne(l.uc.y, -y, y); };
  // les étiquettes de la paire regardée, de la plus grande à la plus petite
  function etiquettesDe(lot) { if (lot.reperes) return lot.reperes; const q = lot.q?.droit; if (!q) return []; if (lot.i) return lot.reperes = reperes(q.g, lot.d.fines || []); const f = (g, s) => { const P = g.attributes.position, M = g.attributes.am, U = g.attributes.uv, a = V3(9, 9, 9), b = V3(-9, -9, -9); for (let i = 0; i < P.count; i++) if (M.getY(i) === 7 && Math.abs(U.getX(i)) < .10) { _f.fromBufferAttribute(P, i); a.min(_f); b.max(_f); } return { p: [(a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2], d: [-1, 0, 0], l: Math.max(.2, b.z - a.z), h: b.y - a.y, s }; }; return lot.reperes = [f(lot.q.droit.g, 1), f(lot.q.gauche.g, -1)]; }
  const face = d => ({ yaw: Math.atan2(-d.x, d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) });
  function vers3(nom, rang = 0) { const l = loupe, e = grandeur(), LX = (portrait ? Wv * .9 : Wv * .52) / e, HX = libre() / e; l.uc.set(0, 0); l.jc = 0; etat.vyaw = 0; let but = null;
    if (nom === 'etiquette') { const E = etiquettesDe(lots[actif]); if (!E.length) return 0; const t = E[rang % E.length], pose = s => { const d = V3(t.d[0] * s, t.d[1], t.d[2]).normalize(), a = face(d); a.pitch = borne(a.pitch, -.5, 1.25); const o = V3().copy(EC(s)).applyQuaternion(Q(a.pitch, a.yaw, 0, 'XYZ')); return { ...a, s, z: o.z }; }, c = t.s ? pose(t.s) : [pose(1), pose(-1)].sort((x, y) => y.z - x.z)[0]; l.ptc.copy(EC(c.s)).add(_f.set(t.p[0] * c.s, t.p[1], t.p[2])); l.kc = 1; l.zc = borne(Math.min(LX * .74 / t.l, HX * .62 / t.h), 1.7, 5.5); but = { yaw: c.yaw, pitch: c.pitch }; }
    else { l.kc = nom === 'derriere' ? 1 : 0; l.ptc.set(0, 0, 0); if (nom === 'derriere') { l.jc = 1; l.zc = borne(Math.min(LX * .96 / .90, HX * .92 / .62), 1, 2.4); but = { yaw: Math.PI / 2 - .10, pitch: .20 }; } else if (nom === 'dessus') { l.zc = borne(Math.min(LX * .98 / 1.04, HX * .96 / .98), .7, 2); but = { yaw: -.06, pitch: 1.18 }; } else { l.zc = 1; but = { yaw: -.22, pitch: .12 }; } }
    but.yaw = etat.yaw + Math.atan2(Math.sin(but.yaw - etat.yaw), Math.cos(but.yaw - etat.yaw)); l.but = but; etat.pitchC = but.pitch; return nom === 'etiquette' ? etiquettesDe(lots[actif]).length : 1; }
  const lacherLoupe = () => { Object.assign(loupe, { zc: 1, kc: 0, jc: 0, but: null }); loupe.uc.set(0, 0); etat.pitchC = .12; };
  function poseFiche(s) { const e = grandeur(), c = milieu(), q = Q(etat.pitch, etat.yaw, 0, 'XYZ'), l = EC(s), J = loupe.j; let qs = q; if (J > 0) { l.lerp(s > 0 ? V3(0, 0, -.245) : V3(0, 0, .245), J); if (s < 0) qs = q.clone().multiply(Q(0, Math.PI * J, 0)); } if (loupe.k > 0) c.sub(_f.copy(loupe.pt).multiplyScalar(e * loupe.k).applyQuaternion(q)); return { p: l.multiplyScalar(e).applyQuaternion(q).add(c), q: s > 0 ? q : qs.clone(), e }; }

  const _e = new T.Euler(), _p = V3(), _q = new T.Quaternion(), _p2 = V3(), rebond = { k: 0, v: 0, pose: false };
  function poseSuspendue(p, sortieP, sortieQ) { p.ancre.updateWorldMatrix(true, false); p.ancre.matrixWorld.decompose(sortieP, sortieQ, _p2); }

  function placer(dt) {
    const lot = lots[actif], paire = lot.paire; let lib = 0; for (const l of lots) if (l.paire && l !== lot) for (const p of l.paire) if ((p.grp.visible = p.g.visible && !p.attend)) { poseSuspendue(p, p.grp.position, p.grp.quaternion); p.grp.scale.setScalar(1); p.mesh.geometry = p.q.loin; denouer(p, 0); }
    if (!paire || paire[0].attend) return; lot.nait = lot.nait > .995 ? 1 : vers(lot.nait, 1, 7, dt); const loin = etat.F > .02 || etat.tourL > .02 || !!etat.seq; for (const p of paire) { p.grp.visible = !p.cache && (loin || p.g.visible); p.mesh.geometry = loin ? (FAIBLE && !(etat.fiche && etat.F > .9) && p.q.leger) || p.q.g : FAIBLE ? p.q.loin : p.q.leger || p.q.g; }
    const t = etat.tourL, k = Math.min(3, Math.floor(t)), f = lisse(.16, .84, t - k), K = t >= 4 ? 4 : k, ff = t >= 4 ? 0 : f;
    const deux = paire.map(p => { let P, Qt, E, m = 0, dev = 1; lib = K > 0 ? 1 : 0;
      if (K === 0) { poseSuspendue(p, _p, _q); P = _p.clone(); Qt = _q.clone(); E = 1; } else { const a = poses(K, p.s); P = a.p; Qt = a.q.clone(); E = a.e; }
      const aller = (b, d) => { lib = Math.max(lib, borne(d * 7)); P.lerp(b.p, d); Qt.slerp(b.q, d); E = mix(E, b.e, d); m = Math.max(m, Math.sin(d * Math.PI)); };
      if (ff > 0 && K < 4) aller(poses(K + 1, p.s), lisse(0, 1, borne(ff * 1.12 - (p.s < 0 ? .12 : 0))));
      if (etat.F > .001) { aller(poseFiche(p.s), lisse(0, 1, borne(etat.F * 1.1 - (p.s < 0 ? 0 : .1)))); dev = poseFiche(1).p.z > poseFiche(-1).p.z ? 1 : -1; if (loupe.j > 0 && loupe.j < 1) { m = Math.max(m, Math.sin(loupe.j * Math.PI)); dev = -1; } }
      if (lot.nait < 1) E *= mix(.55, 1, 1 - (1 - lot.nait) ** 3); if (p.seq) { P = p.seq.p; Qt = p.seq.q; E = p.seq.e; m = 0; lib = Math.max(lib, p.seq.lib); } return { p, P, Qt, E, m, dev, lib }; });
    { const [h, n] = deux, m = Math.max(h.m, n.m); if (m > .001) { const v = h.dev, R = 1.04 * (h.E + n.E) / 2 * Math.min(1, m * 2.6), xy = Math.hypot(h.P.x - n.P.x, h.P.y - n.P.y), a = Math.max(0, Math.sqrt(Math.max(0, R * R - xy * xy)) - (h.P.z - n.P.z) * v); (v > 0 ? h : n).P.z += a * .72; (v > 0 ? n : h).P.z -= a * .28; } }
    for (const { p, P, Qt, E, lib } of deux) {
      p.grp.position.copy(P); p.grp.quaternion.copy(Qt); p.grp.scale.set(E, E, E); if (K >= 3 && !p.seq && etat.F < .5) { const q = t > 3.6 ? rebond.k : 0; p.grp.scale.y *= 1 - q; p.grp.scale.x *= 1 + q * .35; p.grp.position.y -= q * .22; }
      denouer(p, lib); }
    if (t > 3.86 && !rebond.pose) { rebond.pose = true; rebond.v = 3.2; son('pas'); } if (t < 3.5) rebond.pose = false; rebond.v += (-300 * rebond.k - 15 * rebond.v) * dt; rebond.k += rebond.v * dt; rebond.k = borne(rebond.k, -.1, .16);
  }

  // ── la boucle
  // la paire regardée reçoit sa version la plus fine : d'abord les étiquettes (petites), puis les images de 3 072 points ; une seule paire à la fois les garde
  let soignee = null; const FIN = MEMOIRE >= 3;
  let prevenu = null; function soigner() { const l = lots[actif], pret = etat.fiche && l.q ? l : null; if (pret !== prevenu) { prevenu = pret; if (pret) dispatchEvent(new Event('etiquettes')); } const pres = etat.fiche || etat.tour > .1; if (soignee && soignee !== l && !etat.seq) { const p = soignee; soignee = null; p.fin = false; if (p.q) relacher(p.q.droit.m); } if (!pres || !l.i || !l.paire || l.fin || l.paire[0].attend) return; l.fin = true; soignee = l; const m = l.q.droit.m, b = B + l.d.id + '/', la = () => { refaire = 3; };
    etiqueter(T, r, b, m, l.d.fines, souffle).then(la).then(() => FIN && soignee === l ? affiner(T, r, b, m, souffle).then(la) : 0).catch(() => { if (l.fin) setTimeout(() => { l.fin = false; }, 4000); }); }
  const MINI = TEL ? 1.5 : .85; let avant = 0, temps = 0, nb = 0, som = 0, serie = 0, vPrec = 0, anim = 0;
  function image(ms) {
    anim = requestAnimationFrame(image); let dt = Math.min(.05, (ms - avant) / 1000 || .016); avant = ms; if (!etat.visible) return; temps += dt; etat.images = (etat.images || 0) + 1;
    // si l'appareil peine (une image sur trois en retard, deux secondes de suite), on allège un peu la définition, jamais au début
    if (etat.pret && !CAPTURE && temps > 4 && !net) { if (dt > .0225) som++; if (++nb >= 60) { serie = som > 20 ? serie + 1 : 0; nb = som = 0; if (serie >= 2 && finesse > MINI) { finesse = Math.max(MINI, finesse * .88); serie = 0; cadrer(); } } }
    const n = calme ? 1 : 4, h = dt / n;
    // le rail : au doigt, ou rappelé vers le rayon choisi, avec un vrai ressort
    if (!rail.tire) { const a = 42 * (-xArret(arret) - rail.x) - 10.5 * rail.v; rail.v += a * dt; rail.x += rail.v * dt; }
    rail.acc = vers(rail.acc, borne((rail.v - vPrec) / dt, -26, 26), 26, dt); vPrec = rail.v; vib.v += (-160 * vib.a - 7 * vib.v) * dt; vib.a += vib.v * dt;
    const large = lisse(0, 1, Math.max(etat.F, borne(etat.tourL * 1.25))), eV = (large - (etat.large || 0)) / dt; etat.large = large;
    const bordG = lisse(.6, 1.5, (rail.x - ECART) / esp) * .62, bordD = lisse(.6, 1.5, (-rail.x - xp(N - 1)) / esp) * .62; pieces.forEach(p => { p.cote = p.lot ? Math.sign(p.lot.i - actif) || (p.etq ? 1 : 0) : p.salle ? (p.salle.debut > actif ? 1 : -1) : p.bout; p.X = p.x + rail.x + p.cote * large * (Wv * .5 + 1.1); if (!portrait) { if (p.lot || p.salle) p.X += bordG - bordD; { const d = p.dx || 0; p.X = ecarter(p.X - d) + d; } } }); pres = pieces.filter(p => Math.abs(p.X) < Wv / 2 + 2.2 && !p.attend); // les paires se poussent quand on regarde un autre rayon
    for (const l of lots) if (l.carte?.p) { const c = l.carte, la = l.paire && !l.paire[0].attend; c.o = vers(c.o, la ? 0 : 1, 12, dt); if (la && c.o < .02) { decarter(l); continue; } c.m.opacity = c.o; c.m.color.setScalar(mix(1, .5, etat.nuit)); }
    // deux paires voisines : celle qui part vers l'autre l'emmène avec elle, elles ne se croisent jamais
    for (let i = 1; i < lots.length; i++) { const l = lots[i - 1].paire, m = lots[i].paire; if (!l || !m) continue; const a = l[0].p, b = m[0].p, d = a.a - b.a - VOISIN; if (d > 0) { a.a -= d / 2; b.a += d / 2; const v = (a.va + b.va) / 2; if (a.va > b.va) a.va = b.va = v; } }
    pieces.forEach(p => { const air = calme ? 0 : Math.sin(temps * .9 + p.ph) * .10 + Math.sin(temps * 1.73 + p.ph * 2) * .06; for (let j = 0; j < n; j++) { p.p.pas(h, rail.acc + air + p.cote * borne(eV * 2.4, -9, 9)); p.pt.pas(h, rail.acc - p.p.va * 1.2); }
      if (p.guide) { const a = p.p, h = p.guide.p, d = a.a - h.a; a.va -= d * 30 * dt; a.a = h.a + borne(d, -.05, .05); a.b = h.b; a.t = h.t + borne(a.t - h.t, -.1, .1); a.f = h.f + borne(a.f - h.f, -.05, .05); } // deux voisins se balancent ensemble
      if (p.frere) { const a = p.p, h = p.frere.p, d = a.a - h.a; a.va -= d * 34 * dt; a.a = h.a + borne(d, -.015, .015); a.f = h.f + borne(a.f - h.f, -.01, .01); a.t = h.t + borne(a.t - h.t, -.03, .03); a.b = h.b; a.dy = h.dy; a.vy = h.vy; } if (p.s) { p.p.a = borne(p.p.a, -.4, .4); p.p.t = borne(p.p.t, -.3, .3); p.p.f = borne(p.p.f, -.3, .3); } });
    // l'étiquette reste du bon côté de sa paire : la chaussure la pousse, elle ne la traverse jamais
    for (const { i, etq, paire } of lots) if (etq && paire) { const m = lots[i + 1]?.paire, g = etq.p, h = paire[0].p, b = Math.max(h.a, paire[1].p.a), a = b + .29 * lisse(0, .14, b + Math.max(0, h.b) * .4), f = Math.min(h.f, paire[1].p.f); if (g.a < a) { g.a = a; g.va = Math.max(g.va, h.va); } g.a = Math.min(g.a, a + .14, m && portrait ? Math.max(a, m[0].p.a + .06) : 9); if (g.f > f) { g.f = f; g.vf = Math.min(g.vf, h.vf); } g.f = Math.max(g.f, f - .16); }
    pieces.forEach(p => {
      const x = p.X; p.g.position.set(x, hauteurCordon(x) + Math.max(0, p.p.dy), 0); p.piv.rotation.set(p.p.f, p.p.t + (p.s ? 0 : etat.px * .10), p.p.a); if (p.frere) suivre(p); if (p.attache) { p.attache.rotation.z = p.eq * p.s + p.s * borne(p.s * p.p.b * 1.1, -.06, .24); _e.set(p.p.f, 0, p.p.a * .5); p.haut.quaternion.copy(p.piv.quaternion).invert().multiply(_q.setFromEuler(_e)); } else if (p.corps) p.corps.rotation.z = p.p.b * .22; if (p.tag) p.tag.rotation.z = p.pt.a - p.p.a * .6;
      p.g.visible = Math.abs(x) < Wv / 2 + 1 && !p.attend && !p.cache; });
    { const P = pC; for (let i = 0; i <= NC; i++) { const x = (i / NC - .5) * LC, y = hauteurCordon(x); for (let k = 0; k <= RC; k++) { const j = (i * (RC + 1) + k) * 3; P[j] = x; P[j + 1] = y + nC[j + 1] * .0175; P[j + 2] = nC[j + 2] * .0175; } } gC.attributes.position.needsUpdate = true; tCordon.offset.x = -rail.x / LC * 90 % 1; }
    etat.tourL = calme ? etat.tour : vers(etat.tourL, etat.tour, 9, dt); if (Math.abs(etat.tourL - etat.tour) < .0004) etat.tourL = etat.tour; etat.F = vers(etat.F, etat.fiche ? 1 : 0, 6.5, dt); if (!etat.fiche && etat.F < .002) etat.F = 0;
    if (!etat.tourne) { etat.yaw += etat.vyaw * dt; etat.vyaw = vers(etat.vyaw, 0, 1.7, dt); const b = loupe.but; if (b) { etat.vyaw = 0; etat.yaw = vers(etat.yaw, b.yaw, 6, dt); etat.pitch = vers(etat.pitch, b.pitch, 6, dt); if (Math.abs(etat.yaw - b.yaw) + Math.abs(etat.pitch - b.pitch) < .0012) { etat.yaw = b.yaw; etat.pitch = b.pitch; loupe.but = null; } } else { if (Math.abs(etat.vyaw) < .05) etat.vyaw = 0; if (loupe.zc < 1.02 && loupe.zc > .98) { etat.pitch = vers(etat.pitch, etat.pitchC ?? .12, 2.2, dt); if (Math.abs(etat.pitch - (etat.pitchC ?? .12)) < .002) etat.pitch = etat.pitchC ?? .12; } } }
    if (etat.vague) { const v = etat.vague; v.t = Math.min(1, v.t + dt / 1.05); const e = v.t < .5 ? 2 * v.t * v.t : 1 - (2 - 2 * v.t) ** 2 / 2, haut = -ty + Hv * .5 + .5, bas = SOL - 1.4; uni.uNiv.value = v.n ? mix(bas, haut, e) : mix(haut, bas, e); uni.uAmp.value = Math.sin(v.t * Math.PI) ** .5; etat.nuit = v.n ? e : 1 - e; if (v.t >= 1) { uni.uNiv.value = v.n ? 9 : -9; uni.uAmp.value = 0; etat.vague = null; } }
    peindreMur(); uni.uT.value = temps; uni.uVoile.value = Math.max(etat.F, borne(etat.tourL * 1.4)) * .86; const nn = etat.nuit; ciel.intensity = mix(1.05, .42, nn); cle.intensity = mix(2.15, 2.9, nn); rouge.intensity = mix(0, 3, nn); uni.uCiel.value = ciel.intensity; uni.uCle.value = cle.intensity; uni.uRouge.value.set(rouge.color.r, rouge.color.g, rouge.color.b).multiplyScalar(rouge.intensity); scene.environmentIntensity = mix(.62, .42, nn);
    if (etat.seq) etat.seq(dt); placer(dt); soigner(); if (sac.g.visible) sac.pas(dt);
    // la caméra respire avec le doigt ou la souris
    const y4 = mix(-ty, REGARD(4), lisse(3.1, 3.9, etat.tourL) * (1 - etat.F)); etat.px = vers(etat.px, etat.fiche ? 0 : etat.ptr.x, 3, dt); etat.py = vers(etat.py, etat.fiche ? 0 : etat.ptr.y, 3, dt); if (etat.fiche && Math.abs(etat.px) + Math.abs(etat.py) < .002) etat.px = etat.py = 0; cam.position.set(etat.px * .22, y4 + etat.py * .10 + .05, dist + .1); cam.lookAt(0, y4, 0); cam.updateMatrixWorld(); lentille(dt); r.shadowMap.needsUpdate = true;
    // au repos dans la main : on attend un quart de seconde, on dessine une image très fine, et on la garde tant que rien ne bouge
    const l = loupe, immobile = NET && etat.fiche && etat.F > .985 && !etat.tourne && !etat.seq && !etat.vague && !l.but && !etat.vyaw && !etat.px && l.z === l.zc && l.k === l.kc && l.j === l.jc && Math.abs(l.u.x - l.uc.x) + Math.abs(l.u.y - l.uc.y) < .002 && (l.zc > 1.02 || l.zc < .98 || etat.pitch === (etat.pitchC ?? .12)) && !sac.g.visible; repos = immobile ? repos + dt : 0; const v = repos > .25; if (v !== net) { net = v; if (NET !== finesse) cadrer(); refaire = 3; lentille(0); } if (etat.muet || (net && refaire <= 0)) return; refaire--; post();
  }

  // deux chaussures tête-bêche dans un sac : la largeur qu'il faut, d'après leur vrai profil (dessus de l'une + dessus de l'autre, à chaque hauteur)
  function largeurTeteBeche(lot) { if (lot.tb) return lot.tb; const n = 40, h = new Float32Array(n).fill(-.22), a = (lot.q.droit.leger || lot.q.droit.g).attributes.position.array; for (let i = 0; i < a.length; i += 3) { const k = Math.round((a[i] + .55) / 1.1 * (n - 1)); if (k >= 0 && k < n) h[k] = Math.max(h[k], a[i + 1]); } let m = 0; for (let k = 0; k < n; k++) for (const e of [-1, 0, 1]) m = Math.max(m, h[k] + (h[n - 1 - k + e] ?? -.22)); return lot.tb = m + .44; }

  // ── ce que la page peut demander
  const api = { etat, rail, pieces, lots, r, T, scene, cle, cam, get actif() { return actif; }, get arret() { return arret; }, get PAS() { return PAS; }, xp, salles: SALLES, salleDe, mural: uni, sac, mur, get paire() { return lots[actif].paire; }, N, taille(f) { finesse = f; cadrer(); }, get finesse() { return finesse; },
    entrer() { etat.pret = true; if (calme) return; pieces.forEach((p, i) => { p.p.dy = 2.3 + (i % 7) * .12; p.p.vy = -1; p.p.va = [.55, 1.5, .8][p.rayon]; p.p.vt = (i % 2 ? -1 : 1) * 1.8; }); vib.v = -1.2; [0, 90, 190].forEach(t => setTimeout(() => son('cintre'), 500 + t)); },
    allerA(s, sec) { viser(borne(s, 0, N + 1), sec); }, prete(i) { return lots[i].etat === 'la' ? Promise.resolve() : new Promise(f => guet.set(i, [...(guet.get(i) || []), f])); },
    // ce qui pend sous le doigt : le numéro de la paire touchée, ou -1
    toucher(nx) { const x = nx * Wv / 2; let m = -1, d = .62; lots.forEach(l => { const e = Math.abs(xp(l.i) + rail.x + .06 - x); if ((l.paire || l.carte) && e < d) { d = e; m = l.i; } }); return m; },
    tirer(dx) { rail.tire = true; const d = dx / (canvas.clientWidth || 1) * Wv, g = -xArret(0) + .33 * esp, f = -xArret(N + 1) - .33 * esp; rail.x += (rail.x > g && d > 0) || (rail.x < f && d < 0) ? d * .3 : d; }, vitesse(v) { rail.v = v / (canvas.clientWidth || 1) * Wv; },
    lacher() { rail.tire = false; const but = -(rail.x + rail.v * .22); let m = 0; for (let i = 1; i <= N + 1; i++) if (Math.abs(xArret(i) - but) < Math.abs(xArret(m) - but)) m = i; viser(m); return m; },
    pousser(nx, f = 1) { const x = nx * Wv / 2; pieces.forEach(p => { const d = Math.exp(-(((p.X - x) / .5) ** 2)); p.p.va += d * 2.6 * f * (nx > p.X / (Wv / 2) ? -1 : 1); p.p.vf += d * 1.8 * f; p.p.vt += d * 2.4 * f; p.p.vy -= d * .8 * f; }); vib.v += .8 * f; },
    ficheOuvrir() { etat.fiche = true; etat.yaw = -Math.PI * 1.25; etat.vyaw = 6.3; etat.pitch = .16; lacherLoupe(); loupe.z = 1; loupe.k = loupe.j = 0; vib.v += 1.6; lots[actif].paire?.forEach(p => { p.p.va += 2 * p.s; }); }, ficheFermer() { etat.fiche = false; lacherLoupe(); }, tourner(dx, dy) { etat.tourne = true; loupe.but = null; const f = 1 / Math.max(1, loupe.z * .7); etat.yaw += dx * .011 * f; etat.pitch = borne(etat.pitch + dy * .006 * f, -.55, 1.25); etat.pitchC = .12; }, tournerFin(v) { etat.tourne = false; etat.vyaw = loupe.zc > 1.6 ? 0 : borne(v * 11, -9, 9); },
    // la loupe : une vue toute prête (cote, derriere, dessus, etiquette), ou s'approcher du doigt (x, y de -1 à 1)
    vue(nom, rang = 0) { return vers3(nom, rang); }, loupe, placeFiche(h, b) { zone = b - h > .12 ? [h, b] : null; refaire = 3; repos = 0; }, approcher(f, x, y, dx = 0, dy = 0) { const l = loupe, z = borne(l.zc * f, 1, 6), g = z / l.zc, c = _f.copy(milieu()).project(sansLoupe()), ux = x - c.x, uy = y - c.y; l.uc.set(ux * (1 - g) + l.uc.x * g + dx, uy * (1 - g) + l.uc.y * g + dy); l.zc = z; l.but = null; if (z < 1.02) { lacherLoupe(); } tenirU(); return z; }, etiquettes: () => etiquettesDe(lots[actif]).length,
    zoom(z, sec) { loupe.zc = z; loupe.kc = 0; loupe.uc.set(0, 0); if (sec) { loupe.z = z; loupe.k = 0; loupe.u.set(0, 0); } }, get net() { return net; },
    nuit(n) { etat.nuitC = n ? 1 : 0; if (calme) { uni.uNiv.value = n ? 9 : -9; etat.nuit = n ? 1 : 0; } else etat.vague = { n, t: 0 }; setTimeout(() => sac.theme(n), calme ? 0 : 500); },
    ombres() {}, visible(v) { if (v && !etat.visible) avant = performance.now(); etat.visible = v; },
    pointeur(x, y) { etat.ptr.set(x, y, 0); },
    // LE MOMENT : la paire se lève, le sac monte dessous une fois la place libre, un pied entre talon en bas, puis l'autre pointe en bas (dans cet ordre, le second passe sans toucher le premier) ; le sac se resserre et file vers l'icône.
    // Tout se compte dans le repère du sac : rien ne traverse le papier (contrôle : _outils/ensac.py)
    auSac(rect) { lacherLoupe(); return new Promise(fin => { const paire = lots[actif].paire; if (etat.seq || !paire || paire[0].attend) return fin(false); const c = canvas.getBoundingClientRect(), nx = ((rect.left + rect.width / 2 - c.left) / c.width) * 2 - 1, ny = -((rect.top + rect.height / 2 - c.top) / c.height) * 2 + 1;
      const y0 = cam.position.y - .05, zS = .95, k = (dist - zS) / dist, demi = Hv * .5 * k, e0 = portrait ? Math.min(.80, Wv * k * .66) : .86, base = V3(portrait ? 0 : (etat.fiche ? -Wv * .17 : 0), y0 - demi + (portrait ? demi * .47 : .10), zS), icone = V3(nx * Wv / 2 * .72, y0 + ny * Hv / 2 * .72, dist * .28), PENCHE = .24, HS = sac.H, kS = Math.min(.90, .745 / largeurTeteBeche(lots[actif])); let t = 0; const dit = {}, une = (n, f) => { if (!dit[n]) { dit[n] = 1; f(); } };
      const dep = paire.map(p => ({ p: p.grp.position.clone(), q: p.grp.quaternion.clone(), e: p.grp.scale.x })), M = new T.Matrix4(), M0 = new T.Matrix4(), qP = Q(PENCHE, 0, 0); sac.g.visible = true; sac.etat.o = .10; sac.etat.va = 5; vib.v += 1.4; M0.compose(base, qP, V3(e0, e0, e0));
      // les places dans le repère du sac : semelle contre un côté, talon en bas pour le premier, pointe en bas pour le second
      const bord = .385 - .22 * kS, devant = dep[0].p.z >= dep[1].p.z - .02 ? 0 : 1, DANS = paire.map((p, i) => ({ x: -p.s * bord, q: i !== devant ? Q(0, 0, -p.s * Math.PI / 2) : Q(0, 0, p.s * Math.PI / 2).multiply(Q(Math.PI, 0, 0)) })), yF = .045 + .53 * kS, yH = HS + .17 + .53 * kS, T1 = .74, T2 = 1.24, CH = .34, FERME = 1.74, PART = 2.10, VOL = .66;
      etat.seq = dt => { t += dt * (calme ? 3 : 1); const s = sac.g, kk = sac.etat.k; une('l', () => son('leve'));
        // le sac : il monte quand la paire est partie de là, s'ouvre, encaisse chaque pied, puis se resserre autour d'eux
        const um = borne((t - .24) / .50), monte = 1 - (1 - um) ** 3 * (1 - .55 * um), poids = kk * .42; if (t > .24) une('m', () => son('papier')); if (t > FERME) une('f', () => { son('ferme'); sac.etat.va = -3; });
        sac.etat.o = t < FERME ? mix(.10, 1, lisse(.34, .70, t)) : mix(1, .60, lisse(FERME, FERME + .26, t)); s.position.set(base.x, base.y - (1 - monte) * 2.3 - poids, base.z); s.quaternion.copy(qP); let ev = 1; s.visible = t > .24;
        if (t > PART) { une('v', () => { son('vol'); sac.etat.va = -6; }); const u = borne((t - PART) / VOL), elan = Math.sin(borne(u / .22) * Math.PI) * .07, a = lisse(.12, 1, u) ** 1.15, arc = Math.sin(a * Math.PI); ev = mix(1, .09, a); s.position.lerp(icone, a); s.position.y += arc * .26 - elan; s.position.x -= arc * .30 * Math.sign(nx || 1); s.quaternion.copy(Q(PENCHE * (1 - a), 0, -arc * .34 * Math.sign(nx || 1))); }
        s.scale.set(e0 * ev * (1 + kk * .22), e0 * ev * (1 - kk * .30), e0 * ev * (1 + kk * .22)); M.compose(s.position, s.quaternion, V3(e0 * ev, e0 * ev, e0 * ev));
        let leve = 0; paire.forEach((p, i) => { const d = dep[i], second = i !== devant, T0 = second ? T2 : T1, D = DANS[i]; let P, q, e; const lib = borne(t / .16);
          if (t < T0) { // la main la lève et la tourne, juste au-dessus de l'ouverture ; la seconde attend son tour derrière
            const a = lisse(0, .62, t), w = second ? 1 - lisse(T1 + .12, T2 - .02, t) : 0; P = V3(D.x + w * .34 * Math.sign(D.x), yH + w * .16, -w * .62).applyMatrix4(M0); q = qP.clone().multiply(D.q); P = d.p.clone().lerp(P, a); leve = Math.max(leve, Math.sin(a * Math.PI)); e = mix(d.e, kS * e0, a); q = d.q.clone().slerp(q, a); }
          else { const u = borne((t - T0) / CH), y = mix(yH, yF, u * u), m = t < T0 + CH ? M0 : M; P = V3(D.x, y, 0).applyMatrix4(m); q = (m === M ? s.quaternion : qP).clone().multiply(D.q); e = kS * e0 * (m === M ? ev : 1); if (u > .30) une('g' + i, () => son('glisse')); if (u >= 1) une('b' + i, () => { sac.etat.vk = second ? 2.5 : 3; sac.etat.va = second ? 4 : -4; son(second ? 'sac2' : 'sac'); }); }
          p.seq = { p: P, q, e, lib }; });
        if (leve > .001) { const f = paire[devant].seq, a = paire[1 - devant].seq, R = 1.12 * (f.e + a.e) / 2 * Math.min(1, leve * 8), xy = Math.hypot(f.p.x - a.p.x, f.p.y - a.p.y), z = Math.max(0, Math.sqrt(Math.max(0, R * R - xy * xy)) - (f.p.z - a.p.z)); f.p.z += z * .55; a.p.z -= z * .45; } // pendant qu'elles tournent, les deux chaussures se tiennent à distance
        if (t >= PART + VOL) { son('arrive'); s.visible = false; etat.seq = null; paire.forEach((p, i) => { p.seq = null; p.cache = false; p.grp.visible = true; p.p.dy = 2.2 + i * .25; p.p.vy = 0; p.p.va = p.s * 2; p.p.vt = p.s * 2; }); setTimeout(() => son('cintre'), 540); fin(true); } }; }); },
    // la photo d'un rayon sur fond uni, pour les cartes et l'affiche (outil _outils/rayons.py)
    photo(x, y, haut, fond, w = 640, h = 800) { api.avancer(1); const vis = scene.children.filter(o => o.visible); scene.background = new T.Color(fond); mur.visible = false; const c = new T.PerspectiveCamera(20, w / h, .1, 40); c.position.set(x, y, haut / 2 / Math.tan(Math.PI / 18)); c.lookAt(x, y, 0); r.setPixelRatio(1); r.setSize(w, h, false); r.setRenderTarget(null); r.render(scene, c); const d = canvas.toDataURL('image/png'); mur.visible = true; vis.forEach(o => { o.visible = true; }); cadrer(); return d; },
    image(ms) { cancelAnimationFrame(anim); image(ms); cancelAnimationFrame(anim); }, avancer(n) { let t = avant; etat.muet = n > 1; for (let i = 0; i < n; i++) { if (i === n - 1) etat.muet = false; t += 33; api.image(t); } } };
  // tout ce que la carte graphique devra savoir faire, elle l'apprend pendant que la porte est fermée : aucune saccade ensuite
  porter(scene);
  { const blanc = new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1); blanc.needsUpdate = true; const temoin = new T.Mesh(PAIRE.hue.sil, matiere(T, M0, blanc, blanc, { rapide: FAIBLE })); temoin.receiveShadow = !FAIBLE; temoin.frustumCulled = false; temoin.scale.setScalar(.001); scene.add(temoin); const tresse = new T.Mesh(PAIRE.hue.sil, new T.MeshStandardMaterial({ color: 0, bumpMap: tTresse })); scene.add(tresse); const carte = new T.Mesh(gCarte, matCarte(new T.DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1))); carte.frustumCulled = false; carte.scale.setScalar(.001); scene.add(carte); etat.temoins = [temoin, tresse, carte];
    scene.traverse(o => { for (const m of [o.material].flat()) for (const t of [m?.map, m?.bumpMap]) if (t?.image) r.initTexture(t); }); SALLES.forEach(s => r.initTexture(s.mot));
    // les écritures du mur : le fond se dessine dans une scène sans lampe, le reste dans la vraie
    const essais = [['jour', 'nuit', 'colle'], ['fJour', 'fNuit']].map(l => { const g = new T.Group(); l.forEach(k => g.add(new T.Mesh(mur.geometry, murs[k]))); return g; }); await Promise.all([r.compileAsync(scene, cam), r.compileAsync(essais[0], cam, scene), r.compileAsync(essais[1], cam)]);
    const caches = []; scene.traverse(o => { if (!o.visible) { caches.push(o); o.visible = true; } }); r.shadowMap.needsUpdate = true; for (const n of [0, 0, 0, -9, -9, -9]) { uni.uNiv.value = n; post(); } caches.forEach(o => { o.visible = false; }); scene.remove(temoin, tresse, carte); }
  pourvoir(); anim = requestAnimationFrame(t => { avant = t; image(t); }); return api;
}
