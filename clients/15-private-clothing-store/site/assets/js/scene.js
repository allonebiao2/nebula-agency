// PCS. · LE VESTIAIRE : un cordon rouge, des pièces qui y pendent pour de vrai (pendules), une paire qu'on détache,
// qu'on tourne, et qui tombe dans le sac. Une seule boucle d'images, calée sur l'écran (60, 90 ou 120 par seconde).
import * as T from '../3d/three.module.min.js';
import { chargerPaire, HAUT } from './paire.js?v=20261223b';

const B = new URL('../3d/', import.meta.url).href;
const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
const lisse = (a, b, x) => { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const vers = (a, b, l, dt) => a + (b - a) * (1 - Math.exp(-l * dt));
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Q = (x, y, z, o = 'XYZ') => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, o));
const SOL = -1.95, MUR = -.85;

// la même forme en 20 fois plus léger : elle ne sert qu'à porter l'ombre (les sommets d'une même case fusionnent)
function silhouette(g, pas = .026) {
  const p = g.attributes.position.array, x = g.index.array, cases = new Map(), de = new Uint32Array(p.length / 3), P = [], I = [];
  for (let i = 0; i < de.length; i++) { const k = Math.round(p[i * 3] / pas) * 1e6 + Math.round(p[i * 3 + 1] / pas) * 1e3 + Math.round(p[i * 3 + 2] / pas); let c = cases.get(k); if (c === undefined) { c = P.length / 3; cases.set(k, c); P.push(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); } de[i] = c; }
  for (let i = 0; i < x.length; i += 3) { const a = de[x[i]], b = de[x[i + 1]], c = de[x[i + 2]]; if (a !== b && b !== c && a !== c) I.push(a, b, c); }
  const s = new T.BufferGeometry(); s.setAttribute('position', new T.Float32BufferAttribute(P, 3)); s.setIndex(I); return s;
}

// un pendule à deux étages : le lien (a), la pièce au bout du lien (b), plus l'avant-arrière (f) et la vrille (t)
class Pendule {
  constructor(L, c = .55) { Object.assign(this, { L, c, m: 1, a: 0, va: 0, b: 0, vb: 0, f: 0, vf: 0, t: 0, vt: 0, dy: 0, vy: 0 }); }
  pas(dt, acc) {
    const aa = -9.8 / this.L * .55 * Math.sin(this.a) - acc * this.m / this.L * .6 * Math.cos(this.a) - this.c * 1.9 * this.va;
    this.va += aa * dt; this.a += this.va * dt; const lim = .34; if (Math.abs(this.a) > lim) { this.va -= (this.a - Math.sign(this.a) * lim) * 150 * dt; this.va *= 1 - 5 * dt; } this.a = borne(this.a, -.55, .55);
    this.vb += (-46 * this.b - 3.4 * this.vb - aa * .42) * dt; this.b = borne(this.b + this.vb * dt, -.6, .6);
    this.vf += (-15 * this.f - 1.5 * this.vf) * dt; this.f += this.vf * dt; this.vt += (-9 * this.t - 1.1 * this.vt) * dt; this.t += this.vt * dt;
    this.vy += (this.dy < 0 ? -150 * this.dy - 12 * this.vy : -14 - 1.2 * this.vy) * dt; this.dy += this.vy * dt;
  }
}

export async function monter(canvas, { progres = () => {}, son = () => {}, calme = false } = {}) {
  const TEL = matchMedia('(pointer:coarse)').matches, essai = document.createElement('canvas').getContext('webgl2'); if (!essai || typeof DecompressionStream === 'undefined') throw new Error('3D indisponible');
  const info = essai.getExtension('WEBGL_debug_renderer_info'), carte = info ? essai.getParameter(info.UNMASKED_RENDERER_WEBGL) : ''; essai.getExtension('WEBGL_lose_context')?.loseContext();
  const FAIBLE = TEL || /Intel|SwiftShader|llvmpipe|Basic Render/i.test(carte), CAPTURE = /[?&]capture/.test(location.search);
  const r = new T.WebGLRenderer({ canvas, antialias: !FAIBLE, powerPreference: 'high-performance', preserveDrawingBuffer: CAPTURE });
  r.toneMapping = T.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.shadowMap.type = FAIBLE ? T.VSMShadowMap : T.PCFShadowMap;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 40); scene.background = new T.Color(0xefefed);
  const tl = new T.TextureLoader(); let faits = 0; const TOTAL = 13;
  const pointe = v => { faits++; progres(faits / TOTAL); return v; };
  const V = new URL(import.meta.url).search; // la version suit celle de ce fichier : une seule marque à changer
  const tex = (f, srgb = true, rep) => tl.loadAsync(B + f + V).then(t => { if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); } return pointe(t); });
  const [PAIRE, tHousse, tPochon, tSacN, tSacB, tCordon, tMot, tTagP, tTagB] = await Promise.all([chargerPaire(T, r, B + 'paire/', { fin: FAIBLE ? 512 : 1024, pas: pointe }), tex('housse.webp'), tex('pochon.webp'), tex('sac-noir.webp'), tex('sac-blanc.webp'),
    tex('cordon.webp', true, [90, 1]), tex('mur.webp', false), tex('tag-paire.webp'), tex('tag-bientot.webp')]);

  // ── la lumière : un studio de panneaux blancs, cuit une fois
  { const s = new T.Scene(); s.background = new T.Color(.30, .30, .31); const p = (i, w, h, x, y, z) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    p(5, 7, 4, 0, 6, 1); p(3.4, 1.6, 7, -6, 1.5, 3); p(2.2, 1.2, 7, 6, 1, 2.4); p(1.3, 6, 2.4, 0, 1, 7); const pm = new T.PMREMGenerator(r); scene.environment = pm.fromScene(s, .02).texture; pm.dispose(); }
  const ciel = new T.HemisphereLight(0xffffff, 0xd9d9dc, 1.0); scene.add(ciel);
  const cle = new T.DirectionalLight(0xffffff, 2.1); cle.position.set(-2.3, 2.6, 5); cle.target.position.set(0, -.9, 0); scene.add(cle, cle.target); cle.castShadow = true;
  const ombre = cle.shadow; ombre.mapSize.set(FAIBLE ? 512 : 2048, FAIBLE ? 512 : 2048); ombre.radius = FAIBLE ? 3.5 : 9; ombre.blurSamples = 8; ombre.intensity = .5; ombre.bias = -.0006; ombre.normalBias = .012; Object.assign(ombre.camera, { left: -2.6, right: 2.6, top: 1.9, bottom: -1.7, near: 1, far: 11 });
  const rouge = new T.PointLight(0xff2338, 0, 7, 1.6); rouge.position.set(1.7, -.2, 1.5); scene.add(rouge);

  // ── le mur et le sol d'un seul tenant, le nom peint dessus, et la vague qui change la lumière
  const uni = { uMot: { value: tMot }, uRect: { value: new T.Vector4(0, -.7, 3, .5) }, uBas: { value: 0 }, uNiv: { value: -9 }, uAmp: { value: 0 }, uT: { value: 0 }, uVoile: { value: 0 }, uC: { value: new T.Vector2(0, -.8) } };
  let mur; { const P = [], N = [], I = [], R = .8, prof = []; for (let i = 0; i <= 6; i++) prof.push([mix(4.5, SOL + R, i / 6), MUR, 0, 1]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; prof.push([SOL + R - Math.sin(a) * R, MUR + R - Math.cos(a) * R, Math.sin(a), Math.cos(a)]); } prof.push([SOL, 6, 1, 0]);
    prof.forEach(([y, z, ny, nz]) => { for (const x of [-9, 9]) { P.push(x, y, z); N.push(0, ny * .22, 1); } }); for (let i = 0; i < prof.length - 1; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setIndex(I);
    const m = new T.MeshLambertMaterial({ color: 0xffffff });
    m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      s.fragmentShader = `varying vec3 vP; uniform sampler2D uMot; uniform vec4 uRect; uniform float uNiv, uAmp, uT, uVoile, uBas; uniform vec2 uC;\n` + s.fragmentShader.replace('#include <color_fragment>', `
        vec2 q = (vP.xy - uRect.xy) / uRect.zw + .5; float lettre = (q.x > 0. && q.x < 1. && q.y > uBas && q.y < 1.) ? texture2D(uMot, q).r : 0.; lettre *= 1. - uVoile;
        float bord = vP.y + (vP.z - ${MUR.toFixed(2)}) * -.35 - uNiv - uAmp * (sin(vP.x * 2.6 + uT * 5.) * .10 + sin(vP.x * 5.9 - uT * 7.) * .045); float nuit = smoothstep(.012, -.012, bord);
        float grain = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - .5; float rond = smoothstep(.4, 3.6, length((vP.xy - uC) * vec2(.8, 1.)) + max(0., vP.z + .5) * .5);
        vec3 jour = mix(vec3(1.12, 1.12, 1.115), vec3(.86, .86, .87), rond); jour = mix(jour, vec3(.006), lettre * .97); vec3 noir = mix(vec3(.030, .030, .033), vec3(.0065, .0065, .008), rond); noir = mix(noir, vec3(1.02, .024, .022) * (1. - rond * .4), lettre);
        vec3 c = mix(jour, noir, nuit); c = mix(c, vec3(1., .025, .023), uAmp * smoothstep(.075, .0, abs(bord - .035)) * step(0., bord + .02)); diffuseColor.rgb = c + grain * .006;`); };
    mur = new T.Mesh(g, m); mur.receiveShadow = true; scene.add(mur); }

  // ── le cordon rouge : il plie là où pend un poids
  const tCordonB = tCordon, NC = 150, RC = 8, LC = 12, gC = new T.BufferGeometry(), pC = new Float32Array((NC + 1) * (RC + 1) * 3), nC = new Float32Array(pC.length), uC2 = [], iC = [];
  for (let i = 0; i <= NC; i++) for (let k = 0; k <= RC; k++) { const a = k / RC * Math.PI * 2, j = (i * (RC + 1) + k) * 3; nC[j + 1] = Math.sin(a); nC[j + 2] = Math.cos(a); uC2.push(i / NC, k / RC); if (i < NC && k < RC) { const q = i * (RC + 1) + k; iC.push(q, q + 1, q + RC + 1, q + 1, q + RC + 2, q + RC + 1); } }
  gC.setAttribute('position', new T.BufferAttribute(pC, 3)); gC.setAttribute('normal', new T.BufferAttribute(nC, 3)); gC.setAttribute('uv', new T.Float32BufferAttribute(uC2, 2)); gC.setIndex(iC);
  const cordon = new T.Mesh(gC, new T.MeshStandardMaterial({ map: tCordonB, color: new T.Color(1.7, 1.5, 1.5), bumpMap: tCordonB, bumpScale: 1.4, roughness: .62 })); cordon.castShadow = true; cordon.frustumCulled = false; scene.add(cordon);
  const vib = { a: 0, v: 0 };
  const hauteurCordon = x => { let y = .02; for (const p of pieces) y -= p.poids * Math.exp(-Math.abs(x - (p.X ?? p.x)) * 1.5) * 1; let choc = 0; for (const p of pieces) choc = Math.max(choc, -p.p.dy * Math.exp(-Math.abs(x - (p.X ?? p.x)) * 1.9)); return y - choc + vib.a * Math.sin(x * 2.2) * .5; }; // le cordon encaisse la chute : il descend avec la pièce

  // ── les pièces
  const pieces = [], chrome = new T.MeshStandardMaterial({ color: 0xd8d8dc, metalness: 1, roughness: .18 }), fil = new T.MeshStandardMaterial({ color: 0xe02020, roughness: .6 });
  const tube = (pts, ray, mat, seg = 40) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), seg, ray, 7), mat); m.castShadow = true; return m; };
  function tissu({ l, h, p, profil, plis, evase = 0 }) {
    const nu = 56, nv = 40, P = [], U = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, t = i / nu * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), [w, d] = profil(v);
      let x = l / 2 * w * (1 + evase * v) * Math.sign(c) * Math.abs(c) ** .78, z = p / 2 * d * Math.sign(s) * Math.abs(s) ** .85; const am = plis * (.2 + .8 * v) * Math.abs(s) ** .5;
      z += am * (Math.sin(x / l * 17 + 1.1 + v * 1.6) * .55 + Math.sin(x / l * 31 - v * 4) * .28 + Math.sin(v * 21 - Math.abs(x / l) * 20) * .32 * Math.exp(-(((v - .22) / .12) ** 2))) * Math.sign(s || 1); x += am * .25 * Math.sin(v * 13 + s * 3) * c;
      P.push(x, -v * h, z); U.push(borne(x / l / (1 + evase) + .5), 1 - v); if (i < nu && j < nv) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 1, a + 1, a + nu + 2, a + nu + 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
  // le fil part de son attache et avance de « d » devant la pièce : l'étiquette pend devant elle, jamais dedans
  function etiquette(t, x, y, z, L, d = 0, e = 0) { const g = new T.Group(), c = new T.Mesh(new T.BoxGeometry(.17, .255, .006), new T.MeshStandardMaterial({ map: t, roughness: .7 })), a = new T.Mesh(new T.TorusGeometry(.0125, .003, 6, 16), fil); c.position.set(e, -L - .1, d); c.castShadow = true; a.position.set(e, -L + .008, d); a.rotation.y = Math.PI / 2; g.add(c, a, tube(d ? [V3(), V3(e * .4, -L * .22, d * .55), V3(e * .86, -L * .55, d * .98), V3(e, -L + .02, d)] : [V3(), V3(.004, -L * .5, .004), V3(0, -L + .02, 0)], .0035, fil, 16)); g.position.set(x, y, z); return g; }
  function piece({ x, z = 0, L, poids, rayon, corps, tag }) { const g = new T.Group(), piv = new T.Group(); g.add(piv); piv.add(corps); scene.add(g); if (tag) corps.add(tag); const p = { x, z, g, piv, corps, tag, poids, rayon, p: new Pendule(L), pt: new Pendule(.16, .8) }; pieces.push(p); return p; }
  const cintre = () => { const g = new T.Group(), a = []; for (let i = 0; i <= 14; i++) { const t = -.35 + i / 14 * Math.PI * 1.28; a.push(V3(Math.sin(t) * .052, Math.cos(t) * .052 - .0245, 0)); } a.push(V3(0, -.10, 0), V3(0, -.19, 0)); g.add(tube(a.reverse(), .0085, chrome, 44)); g.rotation.y = 1.2; return g; };
  const housse = (l, h, x, z, tag) => { const c = new T.Group(), m = new T.Mesh(tissu({ l, h, p: .24, plis: .03, evase: .06, profil: v => [v < .13 ? mix(.12, 1, Math.pow(v / .13, .62)) : 1, (v < .2 ? mix(.3, 1, v / .2) : 1) * (v > .985 ? .5 : 1)] }), new T.MeshStandardMaterial({ map: tHousse, bumpMap: tHousse, bumpScale: .6, roughness: .52, side: T.DoubleSide })); m.position.y = -.14; m.castShadow = m.receiveShadow = true; c.add(m, cintre()); return piece({ x, z, L: 1.05, poids: .045, rayon: 0, corps: c, tag: tag && etiquette(tTagB, .012, -.105, .012, .36, .175, .19) }); };
  const pochon = (l, h, x, z, L, tag) => { const c = new T.Group(), prof = v => { const w = v < .15 ? mix(.62, .26, Math.sqrt(v / .15)) : v < .5 ? mix(.26, 1, Math.sin((v - .15) / .35 * Math.PI / 2)) : v < .8 ? 1 : mix(1, .62, ((v - .8) / .2) ** 2); return [w, w]; };
    const m = new T.Mesh(tissu({ l, h, p: l * .72, plis: .022, profil: prof }), new T.MeshStandardMaterial({ map: tPochon, bumpMap: tPochon, bumpScale: 1, roughness: .9, side: T.DoubleSide })); m.position.y = -L; m.castShadow = m.receiveShadow = true;
    const col = new T.Mesh(new T.TorusGeometry(l * .125, .013, 8, 28), fil); col.rotation.x = Math.PI / 2; col.scale.y = .8; col.position.y = -L - h * .15; const an = new T.Mesh(new T.TorusGeometry(.034, .008, 8, 24), fil); an.rotation.y = Math.PI / 2; an.position.y = -.008;
    c.add(m, col, an, tube([V3(0, -.040, 0), V3(-.035, -L * .6, .02), V3(-l * .1, -L - h * .15, .04)], .008, fil, 16), tube([V3(0, -.040, 0), V3(.035, -L * .6, .02), V3(l * .1, -L - h * .15, .04)], .008, fil, 16)); return piece({ x, z, L: L + h * .6, poids: .035, rayon: 2, corps: c, tag: tag && etiquette(tTagB, l * .06, -L - h * .15, l * .10, .20, l * .345, l * .29) }); };

  // la paire : HUE est le pied droit, MAN le gauche, la même forme en miroir. ATT = le haut du laçage, là où le lacet se noue
  const ATT = V3(-.050, .204, 0), EQ = -.40, RL = .0082, mL = PAIRE.hue.m, gO = silhouette(PAIRE.hue.g), matO = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: T.DoubleSide });
  // un bout de lacet : le même cordon tressé que sur la chaussure (matière 4, mesurée en vraie longueur)
  const lacet = (courbe, seg, nu = 9) => { const g = new T.TubeGeometry(courbe, seg, RL, nu), u = g.attributes.uv, l = courbe.getLength(), am = new Uint8Array(u.count * 2); for (let i = 0; i < u.count; i++) { const a = u.getX(i), b = u.getY(i); u.setXY(i, b, a * l); am[i * 2] = 235; am[i * 2 + 1] = 4; } g.setAttribute('am', new T.BufferAttribute(am, 2)); const m = new T.Mesh(g, mL); m.castShadow = true; return m; };
  class Noeud extends T.Curve { constructor(e) { super(); this.e = e; } getPoint(t, o = V3()) { const a = t * Math.PI * 4, c = 1 + .42 * Math.cos(a * 1.5); return o.set(Math.sin(a * 1.5) * .62, c * Math.sin(a) * .62, c * Math.cos(a)).multiplyScalar(this.e); } }
  function soulier(q, s, x, L, recul) { // s = 1 pour HUE, -1 pour MAN ; recul = de combien le lacet passe derrière l'autre pied
    const m = new T.Mesh(q.g, q.m); m.scale.x = s; m.receiveShadow = true; const o = new T.Mesh(gO, matO); o.scale.x = s; o.castShadow = true; const grp = new T.Group(); grp.add(m, o); scene.add(grp);
    const corps = new T.Group(), attache = new T.Group(), ancre = new T.Object3D(); corps.add(attache); attache.position.y = -L; attache.add(ancre); attache.rotation.z = EQ * s; ancre.position.set(-ATT.x * s, -ATT.y, 0);
    // le lacet fait le tour du cordon rouge (rayon .0175) sans jamais y entrer, se noue dessous, puis ses deux brins descendent en s'enroulant
    const lien = new T.Group(), tour = [], RB = .0175 + RL + .0036, yN = -.066; for (let i = 0; i <= 20; i++) { const a = -.62 + i / 20 * (Math.PI + 1.24); tour.push(V3((i / 20 - .5) * .012, Math.sin(a) * RB, Math.cos(a) * RB)); } tour.unshift(V3(-.006, yN, .009)); tour.push(V3(.006, yN, -.009));
    const haut = new T.Group(); haut.add(lacet(new T.CatmullRomCurve3(tour), 44)); const n = lacet(new Noeud(.0165), 64); n.position.y = yN; haut.add(n); lien.add(haut);
    const brins = [0, Math.PI].map(d => { const pts = [], tours = Math.max(1, L * 3.2); for (let i = 0; i <= 40; i++) { const t = i / 40, a = d + t * tours * Math.PI, e = .0095 + .004 * Math.sin(t * Math.PI), ec = s * .022 * lisse(.45, .8, t) * (1 - lisse(.90, 1, t)); pts.push(V3(Math.sin(a) * e + ec, mix(yN, -L + .004, t), Math.cos(a) * e + recul * lisse(.01, .19, t) * (1 - lisse(.80, .985, t)))); } const b = lacet(new T.CatmullRomCurve3(pts), Math.round(30 + L * 70)); b.userData.n = b.geometry.index.count; lien.add(b); return b; });
    const bas = lacet(new Noeud(.0175), 64); bas.position.y = -L; bas.rotation.set(.3, .5, .4); lien.add(bas); corps.add(lien);
    const p = piece({ x, L: L + .2, poids: .04, rayon: 1, corps, tag: null }); Object.assign(p, { attache, ancre, grp, mat: q.m, s, lien, haut, brins, bas, ech: 1 }); return p; }
  // le lacet se dénoue quand la paire s'en va : les brins remontent, puis la boucle quitte le cordon
  const denouer = (p, d) => { const k = borne(d * 1.6); p.lien.visible = d < .999; p.brins.forEach(b => { b.geometry.setDrawRange(0, Math.floor(b.userData.n / 6 * (1 - k)) * 6); }); p.bas.visible = d < .04; p.haut.scale.setScalar(1 - lisse(.62, 1, d)); };
  const HUE = soulier(PAIRE.hue, 1, .04, .215, 0), MAN = soulier(PAIRE.man, -1, .135, .985, -.285), paire = [HUE, MAN];
  const etq = piece({ x: .57, z: 0, L: .3, poids: 0, rayon: 1, corps: new T.Group(), tag: null }); etq.corps.add(etiquette(tTagP, 0, -.033, 0, .20)); const an = new T.Mesh(new T.TorusGeometry(.027, .0035, 6, 20), fil); an.rotation.y = Math.PI / 2; an.position.y = -.0055; etq.corps.add(an);
  const h1 = housse(.80, 1.14, -2.11, 0, true); housse(.74, 1.0, -1.15, 0, false).guide = h1; const h2 = pochon(.62, .74, 1.3, 0, .34, true); pochon(.46, .54, 1.98, 0, .62, false).guide = h2;
  pieces.forEach(p => { if (p.rayon === 0) { p.p.m = .36; p.p.c = .8; } if (p.rayon === 2) p.p.m = .5; if (p.s) { p.p.m = .5; p.p.c = .7; } });
  pieces.forEach(p => { p.x0 = p.x; });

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
  const rail = { x: 0, v: 0, cible: 0, tire: false, acc: 0 }, etat = { tour: 0, tourL: 0, F: 0, fiche: false, yaw: 0, vyaw: 0, pitch: .12, vp: 0, nuit: 0, nuitC: 0, vague: null, seq: null, visible: true, pret: false, ptr: V3(), px: 0, py: 0 };
  let Hv = 2.3, Wv = 3, portrait = false, dist = 4, ech = 1, esp = 1, ty = -.8, finesse = Math.min(devicePixelRatio || 1, TEL ? 2 : 2, FAIBLE && !TEL ? 1 : 2);
  const CENTRES = [-1.62, 0, 1.6];
  function cadrer() { const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight; r.setPixelRatio(finesse); r.setSize(w, h, false); cam.aspect = w / h; portrait = cam.aspect < .95; Hv = Math.max(2.32, 1.42 / cam.aspect); Wv = Hv * cam.aspect; dist = Hv / 2 / Math.tan(cam.fov * Math.PI / 360); cam.updateProjectionMatrix(); { const o = Math.max(1.9, Wv / 2 + 1.1); Object.assign(ombre.camera, { left: -o, right: o, top: 2.1, bottom: -2.2 }); ombre.camera.updateProjectionMatrix(); } ty = Hv * (.5 - (portrait ? .135 : .15));
    esp = portrait ? 1.12 : borne(Wv / 3.05, 1, 1.9); pieces.forEach(p => { p.x = p === etq ? .56 * Math.max(1, esp * .94) : Math.abs(p.x0) > .5 ? p.x0 * esp : p.x0; }); const rt = tMot.image.width / tMot.image.height, lm = portrait ? Math.min(Wv * .93, 1.9) : Math.min(Wv * .66, 2.6); uni.uRect.value.set(portrait ? 0 : .16, portrait ? -.62 : -.8, lm * 1.13, lm * 1.13 / rt); uni.uBas.value = portrait ? 0 : .22; /* sur ordinateur, la phrase est dans l'en-tête : au mur elle passerait sous le texte */ uni.uC.value.set(0, ty * -1 + (portrait ? .4 : .1)); }
  // ⚠️ ty est la hauteur du centre de l'image SOUS le cordon : le centre regardé est à y = -(ty)
  new ResizeObserver(cadrer).observe(canvas); cadrer();

  // ── lissage des bords sur téléphone et carte Intel : une passe FXAA (Lottes), sans MSAA
  const post = FAIBLE ? (() => { const rt = new T.WebGLRenderTarget(1, 1, { type: T.UnsignedByteType, depthBuffer: true }); rt.texture.colorSpace = T.SRGBColorSpace; rt.isXRRenderTarget = true;
    const mat = new T.ShaderMaterial({ uniforms: { d: { value: rt.texture }, px: { value: new T.Vector2() } }, vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `uniform sampler2D d; uniform vec2 px; varying vec2 u; vec3 lu(vec2 q) { return texture2D(d, q).rgb; } float la(vec3 c) { return dot(c, vec3(.299, .587, .114)); }
void main() { vec3 nw = lu(u + vec2(-1., -1.) * px), ne = lu(u + vec2(1., -1.) * px), sw = lu(u + vec2(-1., 1.) * px), se = lu(u + px), m = lu(u); float a = la(nw), b = la(ne), c = la(sw), e = la(se), f = la(m), mn = min(f, min(min(a, b), min(c, e))), mx = max(f, max(max(a, b), max(c, e)));
  if (mx - mn < .035) { gl_FragColor = vec4(m, 1.); return; } vec2 dir = vec2(-((a + b) - (c + e)), (a + c) - (b + e)); float red = max((a + b + c + e) * .03125, .0078125), rc = 1. / (min(abs(dir.x), abs(dir.y)) + red); dir = clamp(dir * rc, vec2(-8.), vec2(8.)) * px;
  vec3 A = .5 * (lu(u + dir * (1. / 3. - .5)) + lu(u + dir * (2. / 3. - .5))), Bb = A * .5 + .25 * (lu(u - dir * .5) + lu(u + dir * .5)); float l = la(Bb); gl_FragColor = vec4((l < mn || l > mx) ? A : Bb, 1.); }`, depthTest: false, depthWrite: false, toneMapped: false });
    const q = new T.Mesh(new T.PlaneGeometry(2, 2), mat), s = new T.Scene(), o = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), t = new T.Vector2(); q.frustumCulled = false; s.add(q);
    return () => { r.getDrawingBufferSize(t); if (rt.width !== t.x || rt.height !== t.y) { rt.setSize(t.x, t.y); mat.uniforms.px.value.set(1 / t.x, 1 / t.y); } r.setRenderTarget(rt); r.render(scene, cam); r.setRenderTarget(null); r.render(s, o); }; })() : () => r.render(scene, cam);

  // ── les poses de la visite : [position dans l'image, orientation, taille] pour HUE puis MAN, et la hauteur du regard
  const pose = (x, y, z, q, e) => ({ p: V3(x, y, z), q, e });
  function poses(k, s) { const ox = portrait ? 0 : Wv * .19, oy = -ty + (portrait ? Hv * .10 : 0), hue = s > 0, g = portrait ? 1 : 1.12, w = Math.min(1, Wv / 1.5);
    if (k === 1) return hue ? pose(ox - (portrait ? .01 : .10), oy - .02, 1.25, Q(.30, -.52, -.10), (portrait ? 1.24 : 1.42) * w) : pose(ox - .3, oy - Hv * .5 - 1.3, .1, Q(.5, .3, .5), 1);
    if (k === 2) return hue ? pose(ox, oy + .25 * g, .55, Q(Math.PI / 2 - .05, 0, Math.PI, 'ZYX'), 1.16 * g * w) : pose(ox, oy - .27 * g, .55, Q(Math.PI / 2 - .05, 0, 0, 'ZYX'), 1.16 * g * w);
    if (k === 3) return hue ? pose(ox + .275 * g, oy, .95, Q(.42, Math.PI / 2 - .10, 0, 'XYZ'), 1.2 * w) : pose(ox - .275 * g, oy, .95, Q(.42, -Math.PI / 2 + .10, 0, 'XYZ'), 1.2 * w);
    { const e = (portrait ? .94 : 1.05) * w, y = SOL + HAUT * e + .002; return hue ? pose(ox + (portrait ? .03 : .10), y, .75, Q(0, -.42, 0), e) : pose(ox - (portrait ? .06 : .12), y, .10, Q(0, -.62, 0), e); } }
  const REGARD = k => k >= 4 ? SOL + (portrait ? Hv * .05 : .52) : -ty;
  function poseFiche(s) { const c = V3(portrait ? 0 : -Wv * .17, -ty + (portrait ? Hv * .160 : .10), .7), q = Q(etat.pitch, etat.yaw, 0, 'XYZ'), l = s > 0 ? V3(.05, .14, -.245) : V3(-.05, -.15, .245); const e = portrait ? Math.min(1.02, Wv / 1.52) : 1.25; return { p: l.multiplyScalar(e).applyQuaternion(q).add(c), q: s > 0 ? q : q.clone(), e }; }

  const _e = new T.Euler(), _p = V3(), _q = new T.Quaternion(), _p2 = V3(), rebond = { k: 0, v: 0, pose: false };
  function poseSuspendue(p, sortieP, sortieQ) { p.ancre.updateWorldMatrix(true, false); p.ancre.matrixWorld.decompose(sortieP, sortieQ, _p2); }

  function placer(dt) {
    let lib = 0;
    const t = etat.tourL, k = Math.min(3, Math.floor(t)), f = lisse(.16, .84, t - k), K = t >= 4 ? 4 : k, ff = t >= 4 ? 0 : f;
    const deux = paire.map(p => { let P, Qt, E, m = 0, dev = 1; lib = K > 0 || p.seq ? 1 : 0;
      if (K === 0) { poseSuspendue(p, _p, _q); P = _p.clone(); Qt = _q.clone(); E = 1; } else { const a = poses(K, p.s); P = a.p; Qt = a.q.clone(); E = a.e; }
      const aller = (b, d) => { lib = Math.max(lib, borne(d * 7)); P.lerp(b.p, d); Qt.slerp(b.q, d); E = mix(E, b.e, d); m = Math.max(m, Math.sin(d * Math.PI)); };
      if (ff > 0 && K < 4) aller(poses(K + 1, p.s), lisse(0, 1, borne(ff * 1.12 - (p.s < 0 ? .12 : 0))));
      if (etat.F > .001) { aller(poseFiche(p.s), lisse(0, 1, borne(etat.F * 1.1 - (p.s < 0 ? 0 : .1)))); dev = poseFiche(1).p.z > poseFiche(-1).p.z ? 1 : -1; }
      if (p.seq) { P = p.seq.p; Qt = p.seq.q; E = p.seq.e; m = 0; } return { p, P, Qt, E, m, dev, lib }; });
    { const [h, n] = deux, m = Math.max(h.m, n.m); if (m > .001) { const v = h.dev, R = 1.04 * (h.E + n.E) / 2 * Math.min(1, m * 2.6), xy = Math.hypot(h.P.x - n.P.x, h.P.y - n.P.y), a = Math.max(0, Math.sqrt(Math.max(0, R * R - xy * xy)) - (h.P.z - n.P.z) * v); (v > 0 ? h : n).P.z += a * .72; (v > 0 ? n : h).P.z -= a * .28; } }
    for (const { p, P, Qt, E, lib } of deux) {
      p.grp.position.copy(P); p.grp.quaternion.copy(Qt); p.grp.scale.set(E, E, E); if (K >= 3 && !p.seq && etat.F < .5) { const q = t > 3.6 ? rebond.k : 0; p.grp.scale.y *= 1 - q; p.grp.scale.x *= 1 + q * .35; p.grp.position.y -= q * .22; }
      denouer(p, lib); }
    if (t > 3.86 && !rebond.pose) { rebond.pose = true; rebond.v = 3.2; son('pas'); } if (t < 3.5) rebond.pose = false; rebond.v += (-300 * rebond.k - 15 * rebond.v) * dt; rebond.k += rebond.v * dt; rebond.k = borne(rebond.k, -.1, .16);
  }

  // ── la boucle
  const MINI = TEL ? 1.2 : .85, AIR = [0, 1.7, 3.1, 4.4, 5.2, 0.7, 2.2]; let avant = 0, temps = 0, nb = 0, som = 0, serie = 0, vPrec = 0, anim = 0;
  function image(ms) {
    anim = requestAnimationFrame(image); let dt = Math.min(.05, (ms - avant) / 1000 || .016); avant = ms; if (!etat.visible) return; temps += dt; etat.images = (etat.images || 0) + 1;
    // si l'appareil peine (une image sur trois en retard, deux secondes de suite), on allège un peu la définition, jamais au début
    if (etat.pret && !CAPTURE && temps > 4) { if (dt > .0225) som++; if (++nb >= 60) { serie = som > 20 ? serie + 1 : 0; nb = som = 0; if (serie >= 2 && finesse > MINI) { finesse = Math.max(MINI, finesse * .88); serie = 0; cadrer(); } } }
    const n = calme ? 1 : 4, h = dt / n;
    // le rail : au doigt, ou rappelé vers le rayon choisi, avec un vrai ressort
    if (!rail.tire) { const a = 42 * (-rail.cible * esp - rail.x) - 10.5 * rail.v; rail.v += a * dt; rail.x += rail.v * dt; }
    rail.acc = vers(rail.acc, borne((rail.v - vPrec) / dt, -26, 26), 26, dt); vPrec = rail.v; vib.v += (-160 * vib.a - 7 * vib.v) * dt; vib.a += vib.v * dt;
    const large = lisse(0, 1, Math.max(etat.F, borne(etat.tourL * 1.25))), eV = (large - (etat.large || 0)) / dt; etat.large = large;
    pieces.forEach(p => { p.cote = Math.abs(p.x0) > .2 ? Math.sign(p.x0) : 0; p.X = p.x + rail.x + p.cote * large * (Wv * .5 + 1.1); if (!portrait && (p.s || p === etq)) p.X += Math.sign(rail.x) * lisse(.6, 1.5, Math.abs(rail.x) / esp) * .62; }); // la paire se pousse quand on regarde un autre rayon
    pieces.forEach((p, i) => { const air = calme ? 0 : Math.sin(temps * .9 + AIR[i % 7]) * .10 + Math.sin(temps * 1.73 + AIR[i % 7] * 2) * .06; for (let j = 0; j < n; j++) { p.p.pas(h, rail.acc + air + p.cote * borne(eV * 2.4, -9, 9)); p.pt.pas(h, rail.acc - p.p.va * 1.2); }
      if (p.guide) { const a = p.p, h = p.guide.p, d = a.a - h.a; a.va -= d * 30 * dt; a.a = h.a + borne(d, -.05, .05); a.b = h.b; a.t = h.t + borne(a.t - h.t, -.1, .1); a.f = h.f + borne(a.f - h.f, -.05, .05); } // deux voisins se balancent ensemble
      if (p === MAN) { const a = p.p, h = HUE.p, d = a.a - h.a; a.va -= d * 34 * dt; a.a = h.a + borne(d, -.05, .05); a.f = h.f + borne(a.f - h.f, -.03, .03); a.t = h.t + borne(a.t - h.t, -.07, .07); a.dy = h.dy; a.vy = h.vy; } if (p.s) p.p.t = borne(p.p.t, -.4, .4);
      const x = p.X; p.g.position.set(x, hauteurCordon(x) + Math.max(0, p.p.dy), 0); p.piv.rotation.set(p.p.f, p.p.t + (p.s ? 0 : etat.px * .10), p.p.a); if (p.attache) { p.attache.rotation.z = EQ * p.s + p.s * borne(p.s * p.p.b * 1.1, -.06, .24); _e.set(p.p.f, 0, p.p.a * .5); p.haut.quaternion.copy(p.piv.quaternion).invert().multiply(_q.setFromEuler(_e)); } else if (p.corps) p.corps.rotation.z = p.p.b * .22; if (p.tag) p.tag.rotation.z = p.pt.a - p.p.a * .6;
      p.g.visible = Math.abs(x) < Wv / 2 + 1; });
    { const P = pC; for (let i = 0; i <= NC; i++) { const x = (i / NC - .5) * LC, y = hauteurCordon(x); for (let k = 0; k <= RC; k++) { const j = (i * (RC + 1) + k) * 3; P[j] = x; P[j + 1] = y + nC[j + 1] * .0175; P[j + 2] = nC[j + 2] * .0175; } } gC.attributes.position.needsUpdate = true; tCordon.offset.x = -rail.x / LC * 90 % 1; }
    etat.tourL = calme ? etat.tour : vers(etat.tourL, etat.tour, 9, dt); if (Math.abs(etat.tourL - etat.tour) < .0004) etat.tourL = etat.tour; etat.F = vers(etat.F, etat.fiche ? 1 : 0, 6.5, dt); if (!etat.fiche && etat.F < .002) etat.F = 0;
    if (!etat.tourne) { etat.yaw += etat.vyaw * dt; etat.vyaw = vers(etat.vyaw, 0, 1.7, dt); etat.pitch = vers(etat.pitch, .12, 2.2, dt); }
    if (etat.vague) { const v = etat.vague; v.t = Math.min(1, v.t + dt / 1.05); const e = v.t < .5 ? 2 * v.t * v.t : 1 - (2 - 2 * v.t) ** 2 / 2, haut = -ty + Hv * .5 + .5, bas = SOL - 1.4; uni.uNiv.value = v.n ? mix(bas, haut, e) : mix(haut, bas, e); uni.uAmp.value = Math.sin(v.t * Math.PI) ** .5; etat.nuit = v.n ? e : 1 - e; if (v.t >= 1) { uni.uNiv.value = v.n ? 9 : -9; uni.uAmp.value = 0; etat.vague = null; } }
    uni.uT.value = temps; uni.uVoile.value = Math.max(etat.F, borne(etat.tourL * 1.4)) * .86; const N = etat.nuit; ciel.intensity = mix(1.05, .42, N); cle.intensity = mix(2.15, 2.9, N); rouge.intensity = mix(0, 3, N); scene.environmentIntensity = mix(.62, .42, N);
    if (etat.seq) etat.seq(dt); placer(dt); if (sac.g.visible) sac.pas(dt);
    // la caméra respire avec le doigt ou la souris
    const y4 = mix(-ty, REGARD(4), lisse(3.1, 3.9, etat.tourL) * (1 - etat.F)); etat.px = vers(etat.px, etat.ptr.x, 3, dt); etat.py = vers(etat.py, etat.ptr.y, 3, dt); cam.position.set(etat.px * .22, y4 + etat.py * .10 + .05, dist + .1); cam.lookAt(0, y4, 0); r.shadowMap.needsUpdate = !FAIBLE || etat.images % 2 === 0; if (!etat.muet) post();
  }

  // ── ce que la page peut demander
  const api = { etat, rail, pieces, r, T, scene, cle, taille(f) { finesse = f; cadrer(); }, get finesse() { return finesse; },
    entrer() { etat.pret = true; if (calme) return; pieces.forEach((p, i) => { p.p.dy = 2.3 + i * .12; p.p.vy = -1; p.p.va = [.55, 1.5, .8][p.rayon]; p.p.vt = (i % 2 ? -1 : 1) * 1.8; }); vib.v = -1.2; [0, 90, 190].forEach(t => setTimeout(() => son('cintre'), 500 + t)); },
    allerA(i) { rail.cible = CENTRES[i]; }, get rayon() { return CENTRES.indexOf(rail.cible); },
    tirer(dx) { rail.tire = true; const d = dx / (canvas.clientWidth || 1) * Wv, max = 1.95 * esp; rail.x += (Math.abs(rail.x) > max && Math.sign(d) === Math.sign(rail.x)) ? d * .3 : d; }, vitesse(v) { rail.v = v / (canvas.clientWidth || 1) * Wv; },
    lacher() { rail.tire = false; const but = -(rail.x + rail.v * .22) / esp; let m = 0; CENTRES.forEach((c, i) => { if (Math.abs(c - but) < Math.abs(CENTRES[m] - but)) m = i; }); rail.cible = CENTRES[m]; return m; },
    pousser(nx, f = 1) { const x = nx * Wv / 2; pieces.forEach(p => { const d = Math.exp(-(((p.x + rail.x - x) / .5) ** 2)); p.p.va += d * 2.6 * f * (nx > (p.x + rail.x) / (Wv / 2) ? -1 : 1); p.p.vf += d * 1.8 * f; p.p.vt += d * 2.4 * f; p.p.vy -= d * .8 * f; }); vib.v += .8 * f; },
    ficheOuvrir() { etat.fiche = true; etat.yaw = -Math.PI * 1.25; etat.vyaw = 6.3; etat.pitch = .16; vib.v += 1.6; paire.forEach(p => { p.p.va += 2 * p.s; }); }, ficheFermer() { etat.fiche = false; }, tourner(dx, dy) { etat.tourne = true; etat.yaw += dx * .011; etat.pitch = borne(etat.pitch + dy * .006, -.55, 1.25); }, tournerFin(v) { etat.tourne = false; etat.vyaw = borne(v * 11, -9, 9); },
    nuit(n) { etat.nuitC = n ? 1 : 0; if (calme) { uni.uNiv.value = n ? 9 : -9; etat.nuit = n ? 1 : 0; } else etat.vague = { n, t: 0 }; setTimeout(() => sac.theme(n), calme ? 0 : 500); },
    ombres() {}, visible(v) { if (v && !etat.visible) avant = performance.now(); etat.visible = v; },
    pointeur(x, y) { etat.ptr.set(x, y, 0); },
    // LE MOMENT : la paire tombe dans le sac, le sac se ferme et file vers l'icône
    auSac(rect) { return new Promise(fin => { if (etat.seq) return fin(false); const c = canvas.getBoundingClientRect(), nx = ((rect.left + rect.width / 2 - c.left) / c.width) * 2 - 1, ny = -((rect.top + rect.height / 2 - c.top) / c.height) * 2 + 1;
      const y0 = cam.position.y - .05, zS = .9, k = (dist - zS) / dist, base = V3(portrait ? 0 : (etat.fiche ? -Wv * .17 : 0), y0 - Hv * .5 * k + (portrait ? Hv * .30 : .47), zS), icone = V3(nx * Wv / 2 * .72, y0 + ny * Hv / 2 * .72, dist * .28), e0 = (portrait ? Math.min(1, Wv / 1.42) : 1.05) * (portrait ? .74 : .64); let t = 0; const dit = {};
      const PENCHE = .46, une = (n, f) => { if (!dit[n]) { dit[n] = 1; f(); } }, dep = paire.map(p => ({ p: p.grp.position.clone(), q: p.grp.quaternion.clone(), e: p.grp.scale.x })); sac.g.visible = true; sac.g.scale.setScalar(e0); sac.etat.o = .08; sac.g.rotation.set(PENCHE, 0, 0);
      const chute = (i, t0) => { const p = paire[i], u = borne((t - t0) / .62), d = dep[i], axe = V3(0, Math.cos(PENCHE), Math.sin(PENCHE)), haut = base.clone().addScaledVector(axe, (sac.H + .62) * e0).add(V3((i ? .25 : -.25) * e0, 0, 0)), fond = base.clone().addScaledVector(axe, .40 * e0).add(V3((i ? .25 : -.25) * e0, 0, 0)); const E = mix(d.e, .78 * e0, lisse(0, .6, u)), qb = Q(0, i ? .10 : -.10, (i ? 1 : -1) * 1.60, 'YXZ').premultiply(Q(PENCHE, 0, 0)); let P;
        if (u < .58) { const a = lisse(0, 1, u / .58); P = d.p.clone().lerp(haut, a); P.y += Math.sin(a * Math.PI) * .22; P.z += Math.sin(a * Math.PI) * .25; } else { const a = (u - .58) / .42; P = haut.clone().lerp(fond, a * a); }
        p.seq = { p: P, q: d.q.clone().slerp(qb, lisse(.05, .62, u)), e: E }; if (u >= 1) une('b' + i, () => { sac.etat.vk = 3.1; sac.etat.va = i ? 3 : -3; son('sac'); }); };
      etat.seq = dt => { t += dt * (calme ? 3 : 1); const s = sac.g, m = borne(t / .5), ressort = 1 - Math.exp(-7 * m) * Math.cos(m * 9); une('m', () => { sac.etat.va = 4; son('papier'); });
        s.position.set(base.x, mix(base.y - 2.4, base.y, ressort), base.z); sac.etat.o = t < 1.42 ? mix(.08, 1, lisse(.16, .5, t)) : mix(1, .06, lisse(1.42, 1.74, t)); chute(0, .30); chute(1, .56); if (t > 1.42) une('f', () => son('papier')); const kk = sac.etat.k; s.scale.set(e0 * (1 + kk * .22), e0 * (1 - kk * .35), e0 * (1 + kk * .22));
        if (t > 1.7) { une('v', () => { paire.forEach(p => { p.grp.visible = false; }); son('vol'); sac.etat.va = -5; }); const u = borne((t - 1.74) / .62), a = u * u * (3 - 2 * u), pr = V3(base.x, base.y - .10 * Math.sin(borne((t - 1.70) / .12) * Math.PI), base.z); s.position.copy(pr).lerp(icone, a); s.position.y += Math.sin(a * Math.PI) * .30; s.position.x += Math.sin(a * Math.PI) * (nx > 0 ? -.35 : .35); s.scale.multiplyScalar(mix(1, .10, a)); s.rotation.set(PENCHE * (1 - a), a * Math.PI * 2, Math.sin(a * Math.PI) * -.4 * Math.sign(nx || 1)); }
        if (t >= 2.36) { s.visible = false; etat.seq = null; paire.forEach((p, i) => { p.seq = null; p.grp.visible = true; p.p.dy = 2.2 + i * .25; p.p.vy = 0; p.p.va = p.s * 2; p.p.vt = p.s * 2; }); setTimeout(() => son('cintre'), 540); fin(true); } }; }); },
    // la photo d'un rayon sur fond uni, pour les cartes et l'affiche (outil _outils/rayons.py)
    photo(x, y, haut, fond, w = 640, h = 800) { api.avancer(1); const vis = scene.children.filter(o => o.visible); scene.background = new T.Color(fond); mur.visible = false; const c = new T.PerspectiveCamera(20, w / h, .1, 40); c.position.set(x, y, haut / 2 / Math.tan(Math.PI / 18)); c.lookAt(x, y, 0); r.setPixelRatio(1); r.setSize(w, h, false); r.setRenderTarget(null); r.render(scene, c); const d = canvas.toDataURL('image/png'); mur.visible = true; vis.forEach(o => { o.visible = true; }); cadrer(); return d; },
    image(ms) { cancelAnimationFrame(anim); image(ms); cancelAnimationFrame(anim); }, avancer(n) { let t = avant; etat.muet = n > 1; for (let i = 0; i < n; i++) { if (i === n - 1) etat.muet = false; t += 33; api.image(t); } } };
  r.compile(scene, cam); anim = requestAnimationFrame(t => { avant = t; image(t); }); return api;
}
