// Les portes. Chaque univers a la sienne : la grande porte NEBULA, l'écran du téléphone, l'entrée du magasin, l'arche de la scène, un tableau…
// On voit déjà l'univers suivant à travers (deux images dans une, découpées au pochoir), on avance, on franchit le seuil, on y est.
import { AdditiveBlending, AlwaysStencilFunc, BufferAttribute, BufferGeometry, DoubleSide, GLSL3, Group, Mesh, Quaternion, RawShaderMaterial, ReplaceStencilOp, Vector3 } from 'three';
import { lin } from './matiere.js';
import { borne, e, mix } from './mondes.js';
/** le contour d'une ouverture, posée sur y = 0 : en arche ou droite */
export const arche = (l, h, n = 28) => { const r = l / 2, P = [[-r, 0], [r, 0]]; for (let i = 0; i <= n; i++) { const a = Math.PI * i / n; P.push([r * Math.cos(a), h - r + r * Math.sin(a)]); } return P; };
export const cadre = (l, h, c = .02, n = 5) => { const P = []; for (const [sx, sy, d] of [[-1, 0, 180], [1, 0, 270], [1, 1, 0], [-1, 1, 90]]) for (let i = 0; i <= n; i++) { const a = (d + 90 * i / n) * Math.PI / 180; P.push([sx * (l / 2 - c) + c * Math.cos(a), (sy ? h - c : c) + c * Math.sin(a)]); } return P; };
const TETE = 'precision highp float; uniform mat4 modelViewMatrix, projectionMatrix; uniform float uOuv; ';
/** une porte : le trou (au pochoir) et le filet de lumière qui le borde */
export function porte({ forme, c = [0, 0, 0], ry = 0, lueur = '#cfe0ff', large = .5 }) {
  const g = new Group(), n = forme.length, U = { uOuv: { value: 1 }, uI: { value: 0 }, uC: { value: lin(lueur) }, uL: { value: large } }, haut = Math.max(...forme.map(p => p[1])), demi = Math.max(...forme.map(p => p[0]));
  const T = new BufferGeometry(), P = new Float32Array(n * 9); for (let i = 0; i < n; i++) { const a = forme[i], b = forme[(i + 1) % n]; P.set([0, haut / 2, 0, a[0], a[1], 0, b[0], b[1], 0], i * 9); } T.setAttribute('position', new BufferAttribute(P, 3));
  const trou = new Mesh(T, new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: AlwaysStencilFunc, stencilZPass: ReplaceStencilOp, uniforms: U, vertexShader: TETE + 'in vec3 position; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position.x * uOuv, position.yz, 1.); }', fragmentShader: 'precision mediump float; out vec4 s; void main(){ s = vec4(1.); }' }));
  // le filet : deux rubans, l'un vers le dehors (la lueur), l'autre vers le dedans (le trait net)
  const B = new BufferGeometry(), R = [], N = forme.map((p, i) => { const a = forme[(i + n - 1) % n], b = forme[(i + 1) % n], u = [b[1] - a[1], a[0] - b[0]], l = Math.hypot(...u) || 1; return [u[0] / l, u[1] / l]; });
  for (let i = 0; i < n; i++) { const j = (i + 1) % n, q = (k, s) => R.push(forme[k][0], forme[k][1], N[k][0], N[k][1], s); for (const [a, b] of [[-.12, 0], [0, 1]]) { q(i, a); q(i, b); q(j, a); q(j, a); q(i, b); q(j, b); } }
  const D = new Float32Array(R), nb = D.length / 5, p2 = new Float32Array(nb * 3), n2 = new Float32Array(nb * 3); for (let i = 0; i < nb; i++) { p2.set([D[i * 5], D[i * 5 + 1], 0], i * 3); n2.set([D[i * 5 + 2], D[i * 5 + 3], D[i * 5 + 4]], i * 3); } B.setAttribute('position', new BufferAttribute(p2, 3)); B.setAttribute('n', new BufferAttribute(n2, 3));
  const filet = new Mesh(B, new RawShaderMaterial({ glslVersion: GLSL3, side: DoubleSide, transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: U, vertexShader: TETE + 'uniform float uL; in vec3 position, n; out float d; void main(){ d = n.z; vec2 q = vec2(position.x * uOuv, position.y) + n.xy * n.z * uL; gl_Position = projectionMatrix * modelViewMatrix * vec4(q, position.z + .004, 1.); }', fragmentShader: 'precision highp float; in float d; out vec4 s; uniform float uI; uniform vec3 uC; void main(){ float a = d < 0. ? 1. + d / .12 : exp(-d * 5.) * .34 * (1. - d) + exp(-d * 60.) * .8; s = vec4(pow(uC, vec3(.4545)) * a * uI, 1.); }' }));
  trou.layers.set(2); filet.renderOrder = 6; trou.frustumCulled = filet.frustumCulled = false; g.add(trou, filet); g.position.set(...c); g.rotation.y = ry; Object.assign(g, { U, trou, filet, forme, haut, demi });
  /** k : ouverture (0 fermée, 1 grande ouverte) ; i : force du filet de lumière */
  g.ouvrir = (k, i) => { U.uOuv.value = Math.max(k, .0001); U.uI.value = i; filet.visible = i > .003; }; g.ouvrir(0, 0); return g;
}
/** jusqu'où avancer pour que la porte remplisse l'écran, et où se tenir devant elle */
export function seuil(g, L, H, tan) {
  const F = g.forme, sommet = x => { let m = 0; for (let i = 0; i < F.length; i++) { const a = F[i], b = F[(i + 1) % F.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) m = Math.max(m, a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0])); } return m; };
  let d = g.haut / tan, y = g.haut / 2; for (let i = 0; i < 260; i++, d *= .985) { const w = tan * d * L / H, t = w < g.demi ? sommet(w) : 0; if (2 * tan * d <= t * .97 && w <= g.demi * .97) { y = t / 2; break; } }
  return { d, y, x: 0, dy: 0 };                                                                                      // x et dy, par unité de distance, viennent du cadrage
}
const n = new Vector3(), c = new Vector3(), r = new Vector3(), a = new Vector3(), qp = new Quaternion(), qi = new Quaternion(), s = new Vector3();
export const QC = .6;                                                                                                // le moment où l'on franchit le seuil
/** la caméra pendant le passage. A : d'où l'on part (pos, quat) ; g : la porte ; B : où l'on arrive (pos, quat, cible, D). Rend dehors et dedans. */
export function passer(q, A, g, S, B, dehors, dedans) {
  g.updateWorldMatrix(true, false); g.matrixWorld.decompose(c, qp, s); qi.copy(qp).invert(); n.set(0, 0, 1).applyQuaternion(qp); const ech = s.y, df = S.d * ech, u = Math.min(1, q / QC);
  const dA = Math.max(df * 1.05, r.copy(A.pos).sub(c).dot(n)), pente = Math.log(df / dA), d = dA * Math.exp(pente * Math.pow(u, 1.7)), w = e(u, 0, .86), k = B.D * .24 / (g.haut * ech), recul = .24;
  // dehors, dans le repère de la porte : on glisse de l'axe de départ à l'axe de la porte
  a.copy(A.pos).sub(c).applyQuaternion(qi); const ax = a.x * d / dA, ay = mix(S.y * ech, a.y, d / dA); r.set(mix(ax, S.x * d, w), mix(ay, S.y * ech + S.dy * d, w), d);
  dehors.pos.copy(r).applyQuaternion(qp).add(c); dehors.quat.copy(A.quat).slerp(qp, e(u, 0, .8)); dehors.d = d;
  // dedans : la même caméra, vue depuis la porte jumelle ; puis on continue jusqu'à la place d'arrivée
  r.y -= S.y * ech; r.multiplyScalar(k); dedans.quat.copy(B.quat).multiply(qi).multiply(dehors.quat); let z = r.z + B.D * recul;
  if (q > QC) { const v = borne((q - QC) / (1 - QC)), p0 = k * df * pente * 1.7 / QC * (1 - QC), v2 = v * v, v3 = v2 * v; z = (k * df + B.D * recul) * (2 * v3 - 3 * v2 + 1) + p0 * (v3 - 2 * v2 + v); const j = 1 - e(v, 0, 1); r.x *= j; r.y *= j; dedans.quat.copy(B.quat); }
  dedans.pos.set(r.x, r.y, z).applyQuaternion(B.quat).add(B.pos); dedans.d = B.D + z; return q >= QC;
}
// la porte de chaque univers : sa forme, sa place, l'objet qui la porte. battants = de vrais vantaux la cachent tant qu'elle est fermée
export const PORTES = {
  accueil: { forme: cadre(3.2, 5.6, .01), c: [0, .5, -.02], dans: m => m.portail, battants: true, lueur: '#bcd4ff' },
  marche: { forme: cadre(2.17, 3.97, .28), c: [0, -1.985, .335], dans: m => m.o.cadre, large: .3 },
  rue: { forme: arche(1.5, 2.35), c: [0, .1, -.29], large: .35 },
  boutique: { forme: arche(1.9, 3.4), c: [0, .06, -3.36], large: .4, battants: true },
  fete: { forme: arche(4.9, 4.35), c: [0, .42, -2.52], large: .6 },
  jardin: { forme: arche(4.6, 4.6), c: [0, .03, -1.5], large: .5 },
  scene: { forme: cadre(1.5, 1.85, .01), c: [0, -.925, .1], dans: m => m.o.cadre0, large: .2 },
};
