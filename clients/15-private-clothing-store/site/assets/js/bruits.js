// PCS. · les bruits du vestiaire, synthétisés (aucun fichier) : le cintre, le papier du sac, la chute, le vol, le déclic.
let c = null, m = null;
const pret = () => { if (!c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch {} c = new A(); const k = c.createDynamicsCompressor(); k.threshold.value = -12; k.ratio.value = 6; m = c.createGain(); m.gain.value = matchMedia('(pointer:coarse)').matches ? 2 : 1.4; m.connect(k).connect(c.destination); } if (c.state !== 'running') c.resume().catch(() => {}); return c; };
const env = (g, t, v, d, a = .004) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); };
const note = (t, f0, f1, d, v, type = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d); o.connect(g).connect(m); o.start(t); o.stop(t + d + .05); };
const souffle = (t, d, v, f0, f1, q = 1, a = .02) => { const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); env(g, t, v, d, a); s.connect(f).connect(g).connect(m); s.start(t); };
const SONS = {
  cintre: t => { const f = 2300 + Math.random() * 900; note(t, f, f * .995, .5, .05); note(t, f * 2.74, f * 2.73, .28, .022); souffle(t, .05, .08, 5200, 3000, 2, .002); },
  papier: t => { for (let i = 0; i < 6; i++) souffle(t + i * .035 + Math.random() * .02, .05 + Math.random() * .06, .10 + Math.random() * .08, 3800 + Math.random() * 2600, 2200, .9, .004); },
  sac: t => { note(t, 120, 52, .20, .55); souffle(t, .16, .24, 900, 320, .8, .003); souffle(t + .03, .12, .10, 4200, 2600, 1, .004); },
  pas: t => { note(t, 150, 60, .16, .5); souffle(t, .09, .2, 700, 300, .7, .002); note(t + .17, 130, 62, .10, .16); },
  vol: t => souffle(t, .62, .12, 500, 3600, 1.4, .3),
  declic: t => { note(t, 1900, 1300, .03, .12, 'square'); note(t + .05, 900, 700, .04, .10, 'square'); },
  pilule: t => note(t, 620, 880, .07, .10, 'triangle'),
  noeud: t => { souffle(t, .28, .10, 1400, 2800, 1.6, .1); note(t + .26, 880, 1320, .22, .10); note(t + .34, 1320, 1320, .4, .07); },
};
export const jouer = (n, ok = true) => { if (!ok || !SONS[n] || !pret() || c.state !== 'running') return; SONS[n](c.currentTime + .005); };
export const reveiller = () => pret();
