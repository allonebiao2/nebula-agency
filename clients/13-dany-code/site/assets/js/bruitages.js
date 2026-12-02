// Les bruitages du studio (Mongazi, 02/12 : « des bruitages adaptés quand on glisse, touche, clique ») :
//   · GLISSER : la bobine d'un projecteur de film tourne tant qu'on fait défiler, plus fort quand on va vite ;
//   · TOUCHER (ailleurs que sur un bouton) : le déclic d'un déclencheur d'appareil photo ;
//   · CLIQUER (un bouton, un lien) : le bip de la caméra qui lance l'enregistrement ;
//   · les moments : le déclencheur à chaque anneau traversé, le clap à « Coupez ! ».
// Vrais sons pris sur Pixabay (_outils/sons_pixabay.py), décodés après le premier geste (rien ne pèse sur le premier
// écran) ; tant qu'ils ne sont pas prêts, un équivalent synthétisé prend le relais. Ils ne jouent que si le son du site
// est allumé (le bouton du module son.js du socle), dont la session audio iPhone « lecture » couvre aussi ce contexte.
const V = "20261202b";
const LAISSER = "a,button,input,textarea,select,label,[role=button],.nb-son";

export function bruitages(sonAllume) {
  let c = null, maitre = null;
  const tampons = {};
  function ouvrir() {
    if (c) { if (c.state === "suspended") c.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    c = new AC(); maitre = c.createGain(); maitre.gain.value = 0.9; maitre.connect(c.destination);
    for (const n of ["declencheur", "clap", "projecteur"]) {
      fetch(`assets/son/sfx-${n}.mp3?v=${V}`).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).then((t) => (tampons[n] = t)).catch(() => {});
    }
  }
  ["pointerdown", "touchend", "keydown"].forEach((e) => addEventListener(e, ouvrir, { passive: true, capture: true }));

  // ---------- les synthèses de secours ----------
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
  function echantillon(nom, t, gain = 1, vitesse = 1) {
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = tampons[nom]; s.playbackRate.value = vitesse; g.gain.value = gain;
    s.connect(g).connect(maitre); s.start(t);
  }
  const SONS = {
    rec(t) { note(t, 1320, 1320, 0.07, 0.07); note(t + 0.1, 1760, 1760, 0.09, 0.06); },
    declencheur(t, g = 1) {
      if (tampons.declencheur) echantillon("declencheur", t, .8 * g, .96 + Math.random() * .08);
      else { bruit(t, 0.035, 0.5 * g, 3200, 1.4); note(t, 180, 90, 0.05, 0.25 * g, "triangle"); bruit(t + 0.07, 0.05, 0.35 * g, 2200, 1.8); }
    },
    clap(t) {
      if (tampons.clap) echantillon("clap", t, 1);
      else { bruit(t, 0.12, 0.9, 1500, 0.9); note(t, 240, 120, 0.09, 0.45, "triangle"); }
    },
    cran(t) { bruit(t, 0.012, 0.18, 5200, 3); },
  };
  let dernierCran = 0;
  const pret = () => sonAllume() && c && c.state === "running";
  function jouer(nom, g) {
    if (!pret() || !SONS[nom]) return;
    if (nom === "cran") { const n = performance.now(); if (n - dernierCran < 55) return; dernierCran = n; }
    SONS[nom](c.currentTime + 0.005, g);
  }

  // ---------- toucher et cliquer ----------
  addEventListener("pointerdown", (e) => {
    if (!e.isPrimary) return;
    const cible = e.target.closest && e.target.closest(LAISSER);
    if (cible && cible.classList.contains("nb-son")) return;      // le bouton du son a déjà le sien
    setTimeout(() => (cible ? jouer(cible.dataset.son || "rec") : jouer("declencheur", .55)), 0);
  }, { passive: true });

  // ---------- glisser : la bobine du projecteur, au rythme du défilement ----------
  let bobine = null, gainBobine = null, yAvant = scrollY, tAvant = performance.now(), repos = 0;
  addEventListener("scroll", () => {
    const n = performance.now(), dt = Math.max(8, n - tAvant), v = Math.abs(scrollY - yAvant) / dt;
    yAvant = scrollY; tAvant = n;
    if (!pret() || !tampons.projecteur) return;
    if (!bobine) {
      gainBobine = c.createGain(); gainBobine.gain.value = 0; gainBobine.connect(maitre);
      bobine = c.createBufferSource(); bobine.buffer = tampons.projecteur; bobine.loop = true; bobine.connect(gainBobine); bobine.start();
    }
    const cible = Math.min(1, v / 2.2) * .6;
    gainBobine.gain.setTargetAtTime(cible, c.currentTime, .06);
    bobine.playbackRate.setTargetAtTime(.85 + Math.min(1, v / 3) * .35, c.currentTime, .1);
    clearTimeout(repos);
    repos = setTimeout(() => {
      if (!gainBobine) return;
      gainBobine.gain.setTargetAtTime(0, c.currentTime, .18);
      // trois secondes sans glisser : la bobine s'arrête vraiment (plus aucun calcul)
      repos = setTimeout(() => { try { bobine.stop(); } catch (e) {} bobine = null; gainBobine = null; }, 3000);
    }, 140);
  }, { passive: true });

  return { jouer };
}
