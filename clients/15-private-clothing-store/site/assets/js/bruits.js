// PCS. · les bruits du vestiaire, synthétisés (aucun fichier) : le cintre, le papier du sac, la chute, le vol, le déclic.
let c = null, m = null, bruit = null;
// tout se fabrique derrière la porte (le son lui-même attend le premier toucher) : le premier geste ne coûte rien
export const monter = () => { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} c = new A(); const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 6; m = c.createGain(); m.gain.value = matchMedia('(pointer:coarse)').matches ? 2 : 1.4; m.connect(k).connect(c.destination); bruit = c.createBuffer(1, c.sampleRate * 3, c.sampleRate); const x = bruit.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } return c; };
const pret = () => { if (!monter()) return null; if (c.state !== 'running') c.resume().catch(() => {}); return c; };
const env = (g, t, v, d, a = .004) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
const note = (t, f0, f1, d, v, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d); o.connect(g).connect(m); o.start(t); o.stop(t + d + .05); };
const souffle = (t, d, v, f0, f1, q = 1, a = .02) => { const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = bruit; s.loop = true; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d, a); s.connect(f).connect(g).connect(m); s.start(t, Math.random() * 2.5); s.stop(t + d + .05); };
// du papier qu'on froisse : des dizaines de petits craquements au hasard, plus ou moins serrés
const froisse = (t, d, v, serre = 90, f0 = 2600, f1 = 5200) => { const R = c.sampleRate, n = Math.ceil(R * d), b = c.createBuffer(1, n, R), x = b.getChannelData(0); for (let k = 0; k < d * serre; k++) { const i0 = Math.random() ** 1.25 * n | 0, l = R * (.002 + Math.random() * .010) | 0, a = (.25 + Math.random() ** 3) * (1 - i0 / n * .6); for (let i = 0; i < l * 5 && i0 + i < n; i++) x[i0 + i] += (Math.random() * 2 - 1) * a * Math.exp(-i / l); } const s = c.createBufferSource(), h = c.createBiquadFilter(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; h.type = 'highpass'; h.frequency.value = 700; f.type = 'peaking'; f.gain.value = 9; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + d); g.gain.value = v; s.connect(h).connect(f).connect(g).connect(m); s.start(t); };
// une semelle qui touche le fond : le coup sourd, le carton qui résonne, le papier qui suit
const coup = (t, f, v) => { note(t, f, f * .42, .24, v); note(t, f * 2.6, f * 1.9, .09, v * .30, 'triangle'); souffle(t, .13, v * .55, 760, 260, .7, .002); froisse(t + .012, .20, v * .34, 130); };
const SONS = {
  leve: t => { souffle(t, .46, .13, 420, 1900, 1.1, .16); froisse(t + .02, .16, .05, 60, 3800, 5600); },
  glisse: t => { souffle(t, .20, .15, 3400, 1300, .8, .05); froisse(t, .22, .13, 150); },
  sac2: t => coup(t, 148, .56),
  ferme: t => { froisse(t, .36, .30, 190, 2200, 4600); souffle(t + .05, .24, .08, 1500, 3200, .9, .08); note(t + .30, 420, 300, .05, .09, 'triangle'); },
  arrive: t => { note(t, 660, 640, .05, .16, 'triangle'); note(t + .015, 1175, 1175, .34, .10); note(t + .105, 1760, 1760, .62, .095); note(t + .105, 3520, 3520, .30, .018); },
  cintre: t => { const f = 2300 + Math.random() * 900; note(t, f, f * .995, .5, .05); note(t, f * 2.74, f * 2.73, .28, .022); souffle(t, .05, .08, 5200, 3000, 2, .002); },
  papier: t => { froisse(t, .42, .26, 150, 2000, 5200); souffle(t, .30, .07, 700, 2600, .9, .10); },
  sac: t => coup(t, 122, .66),
  pas: t => { note(t, 150, 60, .16, .5); souffle(t, .09, .2, 700, 300, .7, .002); note(t + .17, 130, 62, .10, .16); },
  vol: t => { souffle(t, .66, .15, 380, 3400, 1.3, .34); souffle(t + .08, .5, .06, 1800, 5200, 2.2, .26); },
  declic: t => { note(t, 1900, 1300, .03, .12, 'square'); note(t + .05, 900, 700, .04, .10, 'square'); },
  pilule: t => note(t, 620, 880, .07, .10, 'triangle'),
  noeud: t => { souffle(t, .28, .10, 1400, 2800, 1.6, .1); note(t + .26, 880, 1320, .22, .10); note(t + .34, 1320, 1320, .4, .07); },
};
export const jouer = (n, ok = true) => { if (!ok || !SONS[n] || !pret() || c.state !== 'running') return; SONS[n](c.currentTime + .005); };
export const reveiller = () => pret();
