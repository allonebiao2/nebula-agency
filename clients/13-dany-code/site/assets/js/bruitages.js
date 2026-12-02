// Les bruitages du plateau, synthétisés (Web Audio : aucun fichier, aucun poids) : le bip REC, le déclencheur, le clap,
// la bague de mise au point. Ils ne jouent que si le son du site est allumé (le bouton du module son.js du socle), et
// la session audio de l'iPhone est déjà réglée en « lecture » par ce module : le mode silencieux ne les coupe pas.
export function bruitages(sonAllume) {
  let c = null, maitre = null;
  const ouvrir = () => {
    if (c) { if (c.state === "suspended") c.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    c = new AC(); maitre = c.createGain(); maitre.gain.value = 0.9; maitre.connect(c.destination);
  };
  ["pointerdown", "touchend", "keydown"].forEach((e) => addEventListener(e, ouvrir, { passive: true }));

  function bruit(t, duree, gain, freq, q, type = "bandpass") {
    const n = Math.ceil(c.sampleRate * duree), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = c.createBufferSource(); s.buffer = b;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.value = gain;
    s.connect(f).connect(g).connect(maitre); s.start(t);
  }
  function note(t, f0, f1, duree, gain, forme = "sine") {
    const o = c.createOscillator(), g = c.createGain();
    o.type = forme; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + duree);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    o.connect(g).connect(maitre); o.start(t); o.stop(t + duree + 0.02);
  }
  const SONS = {
    // le bip de la caméra quand l'enregistrement part : deux notes pures et brèves
    rec(t) { note(t, 1320, 1320, 0.09, 0.12); note(t + 0.13, 1760, 1760, 0.12, 0.1); },
    // le déclencheur : le rideau qui claque, puis le miroir qui retombe
    declencheur(t) { bruit(t, 0.035, 0.5, 3200, 1.4); note(t, 180, 90, 0.05, 0.25, "triangle"); bruit(t + 0.07, 0.05, 0.35, 2200, 1.8); },
    // le clap : deux planchettes de bois qui se referment, avec un peu de pièce
    clap(t) { bruit(t, 0.12, 0.9, 1500, 0.9); note(t, 240, 120, 0.09, 0.45, "triangle"); bruit(t + 0.01, 0.4, 0.12, 900, 0.5, "lowpass"); },
    // la bague de mise au point : un petit cran
    cran(t) { bruit(t, 0.012, 0.18, 5200, 3); },
  };
  let dernierCran = 0;
  return {
    jouer(nom) {
      if (!sonAllume() || !c || c.state !== "running" || !SONS[nom]) return;
      if (nom === "cran") { const n = performance.now(); if (n - dernierCran < 55) return; dernierCran = n; }
      SONS[nom](c.currentTime + 0.005);
    },
  };
}
