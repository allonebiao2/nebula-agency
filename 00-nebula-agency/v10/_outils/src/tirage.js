// Le tirage : le monde est peint dans un grand négatif (lissé quatre fois), puis développé à la définition exacte de l'écran.
// La taille du négatif change d'une image à l'autre sans rien réallouer : l'écran, le verre et les textes restent toujours à pleine définition.
import { GLSL3, LinearFilter, Mesh, OrthographicCamera, PlaneGeometry, RawShaderMaterial, Scene, Vector2, WebGLRenderTarget, CustomBlending, OneFactor, OneMinusSrcAlphaFactor } from 'three';
const PLEIN = 'in vec3 position; out vec2 v; void main(){ v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
export function tirage(R, echantillons = 4) {
  const G = R.getContext(), P = R.properties, lis = Math.min(echantillons, G.getParameter(G.MAX_SAMPLES)), rt = o => new WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: LinearFilter, magFilter: LinearFilter, ...o });
  const NEG = rt({ depthBuffer: true, stencilBuffer: true }), NET = rt(), EMB = rt(), oc = new OrthographicCamera(), quad = new PlaneGeometry(2, 2); let fb = null, rc, rd, W = 0, H = 0, w = 64, h = 64;
  const passe = (frag, uniforms, o = {}) => { const s = new Scene(), m = new Mesh(quad, new RawShaderMaterial({ glslVersion: GLSL3, depthTest: false, depthWrite: false, vertexShader: PLEIN, fragmentShader: 'precision highp float; in vec2 v; out vec4 s; ' + frag, uniforms, ...o })); m.frustumCulled = false; s.add(m); return { s, u: uniforms }; };
  // plus petit que l'écran : une courbe de Catmull-Rom et un peu de mordant ; plus grand : la moyenne de ce que couvre chaque point
  const dev = passe(`uniform sampler2D uI; uniform vec2 uK, uT, uN; uniform float uM, uG; float gr(vec2 p){ return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
vec3 t(vec2 q){ return textureLod(uI, clamp(q, uT * .5, uK - uT * .5), 0.).rgb; }
void main(){ vec2 q = v * uK, p = q / uT; vec3 c;
  if (uM > 1.01) { vec2 d = uT * uM * .25; c = (t(q + d) + t(q - d) + t(q + vec2(d.x, -d.y)) + t(q + vec2(-d.x, d.y))) * .25; }
  else if (uM > .99) c = t(q);
  else { vec2 b = floor(p - .5) + .5, f = p - b, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2, o = w2 / w12; vec2 a0 = (b - 1.) * uT, a3 = (b + 2.) * uT, a1 = (b + o) * uT;
    float l = w12.x * w0.y, m = w0.x * w12.y, n = w12.x * w12.y, k = w3.x * w12.y, j = w12.x * w3.y; c = (t(vec2(a1.x, a0.y)) * l + t(vec2(a0.x, a1.y)) * m + t(a1) * n + t(vec2(a3.x, a1.y)) * k + t(vec2(a1.x, a3.y)) * j) / (l + m + n + k + j); }
  if (uG > 0.) { vec2 e = max(uT, uN); vec3 a = t(q + vec2(e.x, 0.)), b = t(q - vec2(e.x, 0.)), d = t(q + vec2(0., e.y)), g = t(q - vec2(0., e.y)), bas = min(min(a, b), min(d, g)), haut = max(max(a, b), max(d, g)); c = clamp(c + (c - (a + b + d + g) * .25) * uG, min(bas, c), max(haut, c)); }
  s = vec4(c + (gr(gl_FragCoord.xy) - .5) / 255., 1.); }`, { uI: { value: null }, uK: { value: new Vector2(1, 1) }, uT: { value: new Vector2(1, 1) }, uN: { value: new Vector2(1, 1) }, uM: { value: 1 }, uG: { value: 0 } });
  const colle = passe('uniform sampler2D uI; uniform vec2 uK; void main(){ s = textureLod(uI, v * uK, 0.); }', { uI: { value: null }, uK: { value: new Vector2(1, 1) } }, { transparent: true, blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor });
  function reserver(l, t) {                                                                    // la place du négatif ; on ne la refait que s'il en manque
    l = Math.ceil(l / 64) * 64; t = Math.ceil(t / 64) * 64; if (fb && l <= W && t <= H && l * t > W * H * .45) return; if (fb) { G.deleteFramebuffer(fb); G.deleteRenderbuffer(rc); G.deleteRenderbuffer(rd); } W = l; H = t; NEG.setSize(W, H); NET.setSize(W, H); EMB.setSize(8, 8);
    fb = G.createFramebuffer(); rc = G.createRenderbuffer(); rd = G.createRenderbuffer(); R.state.bindFramebuffer(G.FRAMEBUFFER, fb); G.bindRenderbuffer(G.RENDERBUFFER, rc); G.renderbufferStorageMultisample(G.RENDERBUFFER, lis, G.RGBA8, W, H); G.framebufferRenderbuffer(G.FRAMEBUFFER, G.COLOR_ATTACHMENT0, G.RENDERBUFFER, rc);
    G.bindRenderbuffer(G.RENDERBUFFER, rd); G.renderbufferStorageMultisample(G.RENDERBUFFER, lis, G.DEPTH24_STENCIL8, W, H); G.framebufferRenderbuffer(G.FRAMEBUFFER, G.DEPTH_STENCIL_ATTACHMENT, G.RENDERBUFFER, rd); G.bindRenderbuffer(G.RENDERBUFFER, null); R.setRenderTargetFramebuffer(NEG, fb); R.initRenderTarget(NET); R.setRenderTarget(null); }
  /** on se place devant le négatif, à la taille voulue pour cette image */
  function ouvrir(l, t) { w = Math.max(2, Math.round(l)); h = Math.max(2, Math.round(t)); if (!fb || w > W || h > H) reserver(w, h); NEG.viewport.set(0, 0, w, h); NEG.scissor.set(0, 0, w, h); NEG.scissorTest = false; R.setRenderTarget(NEG); }
  /** le négatif lissé devient une image simple */
  function fixer(cible = NET) { if (cible === EMB && (EMB.width !== W || EMB.height !== H)) { EMB.setSize(W, H); R.initRenderTarget(EMB); } const f = P.get(cible).__webglFramebuffer; R.state.bindFramebuffer(G.READ_FRAMEBUFFER, fb); R.state.bindFramebuffer(G.DRAW_FRAMEBUFFER, f); G.disable(G.SCISSOR_TEST); R.state.setScissorTest(false); G.blitFramebuffer(0, 0, w, h, 0, 0, w, h, G.COLOR_BUFFER_BIT, G.NEAREST);
    G.invalidateFramebuffer(G.READ_FRAMEBUFFER, [G.COLOR_ATTACHMENT0, G.DEPTH_STENCIL_ATTACHMENT]); R.state.bindFramebuffer(G.READ_FRAMEBUFFER, null); R.setRenderTarget(null); }
  /** un calque à part, sur fond vide ; coller() le pose à l'écran */
  function calque(peindre) { R.setRenderTarget(NEG); G.clearColor(0, 0, 0, 0); G.clear(G.COLOR_BUFFER_BIT | G.DEPTH_BUFFER_BIT); peindre(); fixer(EMB); }
  function coller() { colle.u.uI.value = EMB.texture; colle.u.uK.value.set(w / W, h / H); R.render(colle.s, oc); }
  /** l'image arrive à l'écran, l × t points */
  function developper(l, t) { const u = dev.u, m = w / l; u.uI.value = NET.texture; u.uK.value.set(w / W, h / H); u.uT.value.set(1 / W, 1 / H); u.uN.value.set(w / W / l, h / H / t); u.uM.value = m; u.uG.value = m > 1.25 ? .12 : m > .98 ? .16 : .2 + (1 - m) * .9; R.render(dev.s, oc); }
  /** un dessin en cachette, pour que la carte ait tout préparé avant qu'on le regarde */
  function discret(f) { const [a, b] = [w, h]; ouvrir(a, b); NEG.scissorTest = true; NEG.scissor.set(0, 0, 2, 2); R.setRenderTarget(NEG); f(); NEG.scissorTest = false; R.setRenderTarget(null); }
  return { NET, reserver, ouvrir, fixer, developper, calque, coller, discret, scenes: [dev.s, colle.s], taille: () => [w, h, W, H], lis };
}

// ---- la cadence : l'écran décide (60, 90, 120 images par seconde), la carte dit ce qu'elle peut, et la définition s'ajuste entre les deux
export function cadence(R, { min, max, depart, net = 1, fixe, mesure = true }) {
  const G = R.getContext(), X = mesure && G.getExtension('EXT_disjoint_timer_query_webgl2'), Q = [], etats = { monde: { s: depart, haut: max, T: [], g: 0, calme: 0, essai: null }, passe: { s: Math.min(depart, .9), haut: Math.min(max, 1), T: [], g: 0, calme: 0, essai: null } };
  let per = 1000 / 60, vus = [], quoi = 'monde', reel = depart, encours = null, n = 0, marge = .8, bride = false;
  const borner = (e, k) => { e.s = Math.min(e.haut, Math.max(min * (e === etats.passe ? .85 : 1), k)); };
  /** au début de chaque image : le temps écoulé, et si l'on franchit une porte */
  function image(ms, passe) { quoi = passe ? 'passe' : 'monde'; const e = etats[quoi]; if (fixe) return reel = fixe;
    if (ms > 3 && ms < 120) { vus.push(ms); if (vus.length >= 48) { const t = [...vus].sort((a, b) => a - b), p = t[Math.floor(t.length * .2)]; per = Math.max(6.9, Math.min(1000 / 58, p < 15.5 ? p : 1000 / 60)); vus = vus.slice(24); } e.T.push(ms); if (e.T.length >= 24) juger(e); }
    reel += Math.max(-.05, Math.min(.03, e.s - reel)); if (Math.abs(e.s - reel) < .004) reel = e.s; return Math.abs(reel / net - 1) < .04 ? net : reel; }                       // un point pour un point : c'est là que l'image est la plus nette
  function juger(e) { const t = e.T.sort((a, b) => a - b), m = t.reduce((a, b) => a + b, 0) / t.length, rates = t.filter(x => x > per * 1.5).length / t.length; e.T = [];
    if (X && e.g) {                                                                             // la carte est chronométrée : on vise directement la bonne taille
      if (rates > .12 && e.g > per * .5 && e.g < per * marge) marge = Math.max(.45, marge * .93); else if (rates < .03) marge = Math.min(.84, marge * 1.01);
      const but = (e.g > 11 && per < 12 ? 1000 / 60 : per) * marge, k = e.s * Math.sqrt(Math.max(.3, (but - 1.2) / Math.max(.4, e.g - 1.2))); if (k < e.s * .95) borner(e, Math.max(k, e.s * .7)); else if (k > e.s * 1.06 && (rates < .06 || e.g < per * .4)) borner(e, Math.min(k, e.s * 1.12)); return; }
    if (e.essai) { const a = e.essai; e.essai = null; if (m > a.m * .93) { if (++a.k > 1) { bride = true; borner(e, a.s); return; } e.essai = { ...a }; borner(e, e.s * .86); return; } }                    // réduire n'a rien changé : c'est le téléphone qui limite (économie d'énergie), on garde la netteté
    if (m > per * 1.2) { if (bride) return; e.calme = 0; e.essai = { m, s: e.s, k: 0 }; if (e.monte) { e.haut = Math.max(min, e.s * .95); e.repos = 14; e.monte = false; } borner(e, e.s * .86); }
    else { bride = false; e.monte = false; if (e.repos && !--e.repos) e.haut = e === etats.passe ? Math.min(max, 1) : max; if (m < per * 1.07 && ++e.calme > 1 && e.s < e.haut) { e.calme = 0; e.monte = true; borner(e, e.s * 1.09); } } }
  /** autour du dessin : une image sur trois est chronométrée par la carte elle-même */
  function debut() { if (!X || fixe || n++ % 3 || encours || Q.length > 3) return; const q = G.createQuery(); G.beginQuery(X.TIME_ELAPSED_EXT, q); encours = q; }
  function fin() { if (encours) { G.endQuery(X.TIME_ELAPSED_EXT); Q.push([encours, quoi, reel]); encours = null; } while (Q.length && G.getQueryParameter(Q[0][0], G.QUERY_RESULT_AVAILABLE)) { const [q, k, s] = Q.shift(), t = G.getQueryParameter(q, G.QUERY_RESULT) / 1e6, e = etats[k]; G.deleteQuery(q); if (G.getParameter(X.GPU_DISJOINT_EXT) || t <= 0 || t > 200) continue; const v = 1.2 + (t - 1.2) * (e.s / s) ** 2; e.g = e.g ? e.g + (v - e.g) * .2 : v; } }
  return { image, debut, fin, plus: () => fixe || Math.max(reel, etats.monde.s, etats.passe.s), etat: () => ({ s: reel, per, bride, marge, carte: !!X, g: etats.monde.g, gp: etats.passe.g }) };
}
