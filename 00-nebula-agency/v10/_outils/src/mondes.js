// Les sept services, posés dans l'espace profond. Chacun est un vrai écran qui s'ouvre en couches ; chaque couche est un avantage.
// Ici : leur ciel, leur cadrage, et la façon dont leurs couches s'écartent (jamais la même).
export const borne = x => x < 0 ? 0 : x > 1 ? 1 : x, e = (p, a, b) => { const x = borne((p - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
/** l'élan : dépasse à peine, revient */
export const saute = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.4 * x) * Math.cos(5 * x) * (1 - x * x * x);
const PI = Math.PI, ciel = o => ({ haut: '#02040d', bas: '#050b20', espace: '#01020a', nuit: 1, neb: .66, halo: '#a9c4ff', teinte: '#1a3680', nuee: '#1b3cc0', gal: [-.12, .72, .3, 1.02, -.35, .62], galT: [.5, .64, .16, .95, -.5, .6], ...o });
/** place d'une feuille : x, y, z, puis ses angles ; ox et oy sont sa place dans l'écran fermé */
const mettre = (f, x, y, z, ry = 0, rx = 0, rz = 0, k = 1) => { f.position.set(x, y, z); f.rotation.set(rx, ry, rz); f.scale.setScalar(k); };
/** la pile : les couches s'écartent vers nous */
const pile = (pas, dx, pousse) => (f, o, a, t, g) => { const c = f.c, z = mix(c * .012, (c - 1.9) * pas, o) + a * .42; mettre(f, f.ox + (dx * (c - 2) * g + pousse * f.dev * mix(.4, 1, g)) * o, f.oy + o * .035 * Math.sin(t * .7 + c), z); };
/** l'éventail : les pages tournent autour de leur bord gauche */
const eventail = pas => (f, o, a, t) => { const c = f.c, q = o * (c * pas + a * .03) + o * .008 * Math.sin(t * .6 + c), r = f.W / 2 + f.ox, z0 = c * .012 + o * (c * .24 - .7) + a * .3; mettre(f, -f.W / 2 + r * Math.cos(q), f.oy, z0 + r * Math.sin(q), -q); };
/** des cartes posées chacune à sa place (ordinateur, puis téléphone), qui viennent de l'écran fermé */
const places = (P, T) => (f, o, a, t, g) => { const [x, y, z, ry = 0, rx = 0, k = 1] = (g ? P : T)[f.nom]; mettre(f, mix(f.ox, x, o), mix(f.oy, y, o) + o * .03 * Math.sin(t * .8 + f.c * 1.7), mix(f.c * .012, z, o) + a * .4, ry * o, rx * o, 0, mix(1, k, o)); };
/** les étages : des plateaux couchés, l'un au-dessus de l'autre ; celui qu'on lit se redresse */
const etages = (pas, phi) => (f, o, a, t) => { const c = f.c, k = a * o; mettre(f, f.ox, mix(mix(f.oy, (c - 1.75) * pas + f.oy * Math.cos(phi) + .035 * Math.sin(t * .7 + c), o), f.oy * .7 + .15, k), mix(mix(c * .012, -f.oy * Math.sin(phi), o), 1.9, k), 0, -phi * o * (1 - a)); };
/** l'enveloppe : fermée tant qu'on parle d'elle (ses initiales sont sur le sceau) ; puis le rabat s'ouvre, la carte monte, le reste vient se poser devant */
const enveloppe = (f, o, a, t, g, W, q) => { const s = .03 * Math.sin(t * .8) * o, lu = Math.max(borne((W[2] + W[3] + W[4]) * 1.15), e(q, 0, .16)), r = e(o * lu, 0, .55), c = e(o * lu, .25, 1), ferme = o * (1 - r), y = f.oy + s + 1.05 * ferme, z = -.35 * o + 2 * ferme, n = f.nom;
  if (n === 'dos') { f.ordre = 20; return mettre(f, f.ox, y, z); } if (n === 'devant') { f.ordre = 22; return mettre(f, f.ox, y, z + .16 + a * .12 * r); }
  if (n === 'rabat') { const h = f.f.h, p = PI * .97 * r; f.ordre = r > .5 ? 20.5 : 23; return mettre(f, f.ox, y + h - h * Math.cos(p), z + mix(.18, 0, r) + h * Math.sin(p) * .9, 0, -p); }
  if (n === 'carte') { f.ordre = 21; return mettre(f, f.ox, mix(-.86 + 1.05 * ferme, 1.02, c) + s + a * .06, z + .08 + a * .05, 0, 0, 0, mix(.57, 1, c)); }
  const [x, h, p, ry] = n === 'lieu' ? [g ? 1.72 : 1.2, g ? -.35 : -.8, 1.5, -.26] : [g ? -1.75 : -1.05, g ? -1.05 : -1.75, 1.9, .24]; f.ordre = n === 'lieu' ? 24 : 25; f.vis = e(c, .15, .6); mettre(f, mix(0, x, c), mix(-.6, h, c) + s, z + mix(.3, p, c) + a * .4, ry * c, 0, 0, mix(.5, 1, c)); };
const ECRANS = {
  accueil: ciel({ neb: .8, gal: [.0, .02, .5, 1.0, -.3, .85], galT: [.0, .04, .42, .9, -.5, .8] }),
  catalogue: ciel({ ech: .0061, L: 7.9, Lt: 5.3, H: 5.4, x: .55, az: [-28, -22], el: [11, 8], vitre: ['photos', 'prix', 'bouton'], r: { fond: 20, message: 16 }, poser: pile(1.05, .5, .95), devant: .4 }),
  vitrine: ciel({ ech: .0062, L: 8.2, Lt: 7.6, H: 5.3, x: .3, gros: { adresse: .24, rendezvous: .3 }, az: [-24, -16], el: [11, 8], vitre: ['accueil', 'services'], r: { fond: 20, adresse: 16, rendezvous: 16 }, poser: eventail(.2), devant: .22, teinte: '#22357e', nuee: '#2b2f9a' }),
  boutique: ciel({ ech: .0062, L: 8.3, H: 5.5, x: .3, xT: 0, Lt: 5.9, Ht: 6.8, az: [-24, -14], el: [10, 7], r: { lieu: 20, rayon: 16, panier: 16 }, poser: places({ lieu: [.1, .35, -2.1, 0, 0, 1.12], rayon: [-1.45, .25, -.2, .1, 0, 1], produit: [1.35, -.15, 1.35], panier: [2.75, -.7, 2.3, -.12] }, { lieu: [0, 1.35, -1.7, 0, 0, 1], rayon: [-1.05, 1.2, -.3, .06, 0, .92], produit: [1.35, -.45, .9, 0, 0, 1.02], panier: [-1.15, -1.62, 1.4, .1, 0, 1.1] }), devant: .7 }),
  evenement: ciel({ ech: .0058, L: 5.2, Lt: 4.3, H: 5.7, y: .2, az: [30, 24], el: [13, 10], gros: { programme: .42, reponses: .5 }, vitre: ['compte'], r: { fond: 20, affiche: 20, programme: 16, reponses: 16 }, poser: etages(.92, 1.02), devant: .3, teinte: '#2b2a86', nuee: '#3a2fa8' }),
  'faire-part': ciel({ compose: 1, ech: .0064, L: 6.2, H: 6.5, Lt: 5.3, y: .5, az: [-16, -8], el: [8, 6], r: { dos: 8, carte: 5, lieu: 16, reponse: 16 }, poser: enveloppe, devant: .86, base: 'carte', teinte: '#24408f' }),
  portfolio: ciel({ ech: .0062, L: 8.7, H: 5.7, x: .3, y: -.1, xT: 0, yT: -.35, Lt: 6.1, Ht: 6.7, az: [30, 22], el: [8, 6], vitre: [], r: { fond: 20, oeuvre1: 6, oeuvre2: 6, oeuvre3: 6, demande: 16, qr: 14 }, poser: places({ fond: [0, 0, -1.7, 0, 0, 1.1], oeuvre1: [-2.35, .62, -.6, .1], oeuvre2: [-.15, .55, .35, .02], oeuvre3: [1.95, .5, 1.05, -.06], histoire: [-1.25, -1.78, 1.2, 0, 0, 1.3], demande: [2.35, -1.72, 2, -.06], qr: [3.05, .55, 2.3, -.2, 0, .82] }, { fond: [.1, .75, -1.7, 0, 0, .98], oeuvre1: [-1.85, 1.35, -.7, .1, 0, .92], oeuvre2: [0, 1.2, .1, .02, 0, .98], oeuvre3: [1.75, 1.05, .8, -.06, 0, .92], histoire: [-.75, -1.15, 1.1, 0, 0, 1.3], demande: [-1.2, -2.5, 1.5, .05, 0, 1.05], qr: [1.6, -2.1, 1.7, -.12, 0, .95] }), devant: .8, teinte: '#1b4a86', nuee: '#15608f' }),
  'avis-google': ciel({ compose: 1, ech: .0064, L: 7.2, H: 6.1, Lt: 5.7, Ht: 6.4, az: [-20, -10], el: [8, 6], r: { chevalet: 16, scan: 38, etoiles: 16, carte: 16 }, poser: places({ chevalet: [-1.75, .1, -.9, .3], scan: [.25, -.25, .5, .08], etoiles: [1.95, 1.05, .9, -.22], carte: [2.1, -1.25, 1.7, -.26] }, { chevalet: [-1.35, 1.1, -.6, .16, 0, .95], scan: [1.35, 1.2, 0, -.08, 0, 1], etoiles: [-1.12, -1.6, .9, .08, 0, .92], carte: [1.28, -1.75, 1.2, -.1, 0, .9] }), devant: .92, teinte: '#2b3f8f' }),
};
export const MONDES = ECRANS;
// le couloir de l'accueil : la taille des cadres, et les écrans suspendus le long du chemin [écran, x, y, z, angle, taille] (ordinateur, puis téléphone)
export const COULOIR = {
  pc: { l: 15.4, h: 9.2, n: 8, pas: 6, z0: 15, porte: -28, y: .3, ecrans: [['boutique', 5.1, .35, 4, -.52, 1.12], ['catalogue', -4.1, -.2, -2, .5, 1.3], ['vitrine', 5.4, .3, -9.5, -.5, 1.2], ['portfolio', -5.2, .3, -12, .5, 1.2], ['evenement', 4.6, -.1, -19, -.46, 1.4]] },
  tel: { l: 7.4, h: 9.6, n: 8, pas: 6, z0: 13, porte: -30, y: 0, ecrans: [['catalogue', 2.35, -.2, 1, -.5, 1.02], ['boutique', -2.5, .1, -5, .62, .92], ['evenement', 2.5, 0, -11, -.5, 1.15], ['vitrine', -2.6, .2, -16, .62, 1.0], ['portfolio', 2.6, .2, -22, -.6, 1.0]] },
};
