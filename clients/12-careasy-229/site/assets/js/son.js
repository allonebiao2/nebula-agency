// LE SON de CarEasy 229 : le démarreur et le ralenti au bouton START, le tic-tac du clignotant au toucher, le bip de
// verrouillage quand on réserve, la portière qui claque à la confirmation, et une musique douce.
// Aucun son avant un vrai geste (règle des navigateurs). Sur iPhone, le volume d'une <audio> ne se règle pas : la
// musique passe donc par Web Audio (un gain). Coupure mémorisée. La musique reprend là où elle était d'une page à l'autre.
const CLE = "careasy-son", CLE_T = "careasy-musique-t";
const mobile = matchMedia("(max-width: 760px)").matches || matchMedia("(pointer: coarse)").matches;
let ctx = null, maitre = null, gainMusique = null, audio = null, coupe = false, debloque = false;
const tampons = {};
try { coupe = localStorage.getItem(CLE) === "non"; } catch (e) {}

async function charger(nom) {
  if (tampons[nom]) return tampons[nom];
  const r = await fetch(`assets/sons/${nom}.mp3`);
  tampons[nom] = await ctx.decodeAudioData(await r.arrayBuffer());
  return tampons[nom];
}

export function debloquer() {
  if (debloque) return; debloque = true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -18; comp.ratio.value = 3;
  maitre = ctx.createGain(); maitre.gain.value = coupe ? 0 : 1; maitre.connect(comp).connect(ctx.destination);
  // iOS : un tampon muet joué dans le geste ouvre la sortie
  const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0);
  if (ctx.state === "suspended") ctx.resume();
  audio = new Audio("assets/sons/musique.mp3"); audio.loop = true; audio.preload = "auto"; audio.crossOrigin = "anonymous";
  try { audio.currentTime = parseFloat(sessionStorage.getItem(CLE_T) || "0") || 0; } catch (e) {}
  const src = ctx.createMediaElementSource(audio); gainMusique = ctx.createGain(); gainMusique.gain.value = 0;
  src.connect(gainMusique).connect(maitre);
  audio.play().then(() => {
    const t = ctx.currentTime; gainMusique.gain.setValueAtTime(0, t);
    gainMusique.gain.linearRampToValueAtTime(mobile ? .66 : .57, t + 3.2);
  }).catch(() => {});
  ["contact", "verrouillage", "portiere"].forEach((n) => charger(n).catch(() => {}));
  addEventListener("pagehide", () => { try { sessionStorage.setItem(CLE_T, String(audio.currentTime || 0)); } catch (e) {} });
}

export async function jouer(nom, volume = 1) {
  if (!ctx || coupe) return;
  try {
    const b = await charger(nom), s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = b; g.gain.value = volume; s.connect(g).connect(maitre); s.start();
    if (nom === "contact" && gainMusique) {             // la musique s'efface derrière le moteur, puis revient
      const t = ctx.currentTime; gainMusique.gain.cancelScheduledValues(t); gainMusique.gain.setValueAtTime(0.0001, t);
      gainMusique.gain.linearRampToValueAtTime(mobile ? .66 : .57, t + 6);
    }
  } catch (e) {}
}

// le tic-tac du clignotant : un relais qui claque, synthétisé (aucun fichier)
export function tic(tac = false) {
  if (!ctx || coupe) return;
  const t = ctx.currentTime, n = Math.ceil(ctx.sampleRate * .03), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * .12));
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = b; f.type = "bandpass"; f.frequency.value = tac ? 1900 : 2700; f.Q.value = 4; g.gain.value = .55;
  s.connect(f).connect(g).connect(maitre); s.start(t);
  const o = ctx.createOscillator(), og = ctx.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(tac ? 520 : 760, t);
  o.frequency.exponentialRampToValueAtTime(140, t + .05); og.gain.setValueAtTime(.18, t); og.gain.exponentialRampToValueAtTime(.0001, t + .06);
  o.connect(og).connect(maitre); o.start(t); o.stop(t + .08);
}

export function estCoupe() { return coupe; }
export function basculer() {
  coupe = !coupe;
  try { localStorage.setItem(CLE, coupe ? "non" : "oui"); } catch (e) {}
  if (maitre) maitre.gain.setTargetAtTime(coupe ? 0 : 1, ctx.currentTime, .08);
  if (!coupe && audio && audio.paused) audio.play().catch(() => {});
  return coupe;
}

// sur les pages suivantes : le premier geste débloque et la musique reprend où elle en était
export function ecouterPremierGeste() {
  const ev = ["pointerdown", "touchstart", "keydown", "click"];
  const f = () => { debloquer(); ev.forEach((e) => removeEventListener(e, f, true)); };
  ev.forEach((e) => addEventListener(e, f, { capture: true, passive: true }));
}
