// L'ambiance sonore d'une réalisation NEBULA (règle de Mongazi, 19/11 : musique douce, son au toucher, bruitages, partout).
//
//   import { ambiance } from "./son.js";
//   const son = ambiance({ musique: "son/musique.mp3", ton: "goutte", volume: 0.3, couleur: "#1f3d2b", fond: "rgba(248,243,231,.92)" });
//   son.jouer("eclaboussure");          // un bruitage au bon moment (fin de chute, ouverture de l'écrin…)
//
// Ce que les navigateurs imposent (mesuré, voir la mémoire « autoplay ») : aucun son avant un vrai geste. Le défilement au
// doigt laissé au navigateur ne débloque PAS sur Android ; sur iPhone, le doigt qui se pose suffit (comme Angy Art). On écoute donc ces gestes à
// chaque fois, et on ne retire l'écoute qu'après une lecture réussie. Au téléphone, le premier glissé est pris à la main
// pour devenir un tel geste (voir « LE PREMIER GLISSÉ »). Au PC, la molette ne débloque jamais : le premier clic ou la
// première touche. La musique se télécharge après le premier écran (3G de Cotonou).
// SANS MUSIQUE : `musique: null` quand le client la refuse (Quesiah, 03/12) ; les sons au toucher restent, le bouton
// les coupe, il ne pulse plus et le premier glissé reste au navigateur.
// Les sons au toucher et les bruitages sont SYNTHÉTISÉS (Web Audio) : aucun fichier, aucun poids.

const SONS = {
  // une goutte d'eau : une note qui tombe vite, puis un « plic » aigu
  goutte(c, t, v) { note(c, t, 1500, 520, 0.16, v * 0.55, "sine"); note(c, t + 0.035, 2600, 2400, 0.05, v * 0.12, "sine"); },
  // le cristal d'un écrin : trois partiels non harmoniques qui s'éteignent lentement
  cristal(c, t, v) { [[1760, 1], [1760 * 2.76, 0.32], [1760 * 5.4, 0.12]].forEach(([f, a]) => note(c, t, f, f, 1.4, v * 0.22 * a, "sine")); },
  // le sucre : deux clochettes très brèves, comme du sucre glace qui tombe
  sucre(c, t, v) { note(c, t, 2093, 2093, 0.35, v * 0.16, "sine"); note(c, t + 0.06, 3136, 3136, 0.3, v * 0.1, "sine"); bruit(c, t, 0.08, v * 0.05, 7000, 1.2); },
  // le bois d'une cuillère contre une marmite : un coup sourd et court
  bois(c, t, v) { note(c, t, 210, 150, 0.12, v * 0.5, "triangle"); bruit(c, t, 0.05, v * 0.25, 900, 3); },
  // bruitages des moments forts
  eclaboussure(c, t, v) { bruit(c, t, 0.45, v * 0.22, 2600, 0.7, 900); note(c, t, 900, 300, 0.25, v * 0.35, "sine"); SONS.goutte(c, t + 0.12, v * 0.6); },
  ouverture(c, t, v) { bruit(c, t, 0.5, v * 0.08, 1800, 4, 500); SONS.cristal(c, t + 0.35, v * 0.9); },
  vapeur(c, t, v) { bruit(c, t, 1.6, v * 0.16, 1200, 0.6, 300); },
  feu(c, t, v) { for (let k = 0; k < 7; k++) bruit(c, t + Math.random() * 0.9, 0.025, v * (0.1 + Math.random() * 0.15), 3500, 2); },
  page(c, t, v) { bruit(c, t, 0.22, v * 0.06, 2400, 1.4, 1200); },
};

function note(c, t, f0, f1, duree, gain, forme) {
  const o = c.ctx.createOscillator(), g = c.ctx.createGain();
  o.type = forme; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + duree);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(g).connect(c.maitre); o.start(t); o.stop(t + duree + 0.05);
}

function bruit(c, t, duree, gain, freq, q, freqFin) {
  const n = Math.ceil(c.ctx.sampleRate * duree), b = c.ctx.createBuffer(1, n, c.ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = c.ctx.createBufferSource(), f = c.ctx.createBiquadFilter(), g = c.ctx.createGain();
  s.buffer = b; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(freq, t);
  if (freqFin) f.frequency.exponentialRampToValueAtTime(freqFin, t + duree);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.06, duree / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  s.connect(f).connect(g).connect(c.maitre); s.start(t); s.stop(t + duree + 0.05);
}

const ICONE_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICONE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function ambiance({ musique, ton = "goutte", volume = 0.3, couleur = "#fff", fond = "rgba(0,0,0,.5)",
                           place = "left:16px;bottom:calc(16px + env(safe-area-inset-bottom))", sonsAuToucher = true,
                           premierGlisse = true,
                           laisser = "a,button,input,textarea,select,label,[role=button],[role=dialog],.nb-son" } = {}) {
  const cle = "nebula-son";
  let coupe = false;
  try { coupe = localStorage.getItem(cle) === "non"; } catch (e) {}
  const mobile = matchMedia("(max-width:760px)").matches || matchMedia("(pointer:coarse)").matches;
  const c = { ctx: null, maitre: null };
  let audio = null, joue = false, voulu = !coupe;

  // le bouton : il invite tant que la musique n'est pas partie
  const css = document.createElement("style");
  css.textContent = `.nb-son{position:fixed;z-index:60;${place};width:46px;height:46px;border-radius:50%;border:0;display:grid;place-items:center;
    cursor:pointer;color:${couleur};background:${fond};border:1px solid ${couleur}55;box-shadow:0 6px 22px rgba(0,0,0,.18);transition:transform .2s,opacity .3s}
    .nb-son svg{width:22px;height:22px}.nb-son:active{transform:scale(.92)}
    .nb-son.invite{animation:nbInvite 1.8s ease-in-out infinite}
    @keyframes nbInvite{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}
    @media (prefers-reduced-motion:reduce){.nb-son.invite{animation:none}}`;
  document.head.appendChild(css);
  const bouton = document.createElement("button");
  bouton.type = "button"; bouton.className = "nb-son";
  const peindre = () => { bouton.innerHTML = voulu ? ICONE_ON : ICONE_OFF; bouton.setAttribute("aria-label", voulu ? "Couper le son" : "Mettre le son");
    bouton.classList.toggle("invite", !!musique && voulu && !joue); };
  peindre(); document.body.appendChild(bouton);

  function contexte() {
    if (!c.ctx) {
      // ⛔ LES BRUITAGES MUETS SUR IPHONE (Mongazi, 19/11 : « le son marche, mais j'entends pas les bruits des gâteaux »).
      // Web Audio est rangé par iPhone dans la catégorie « ambiante », que le mode silencieux coupe, alors que la musique
      // (une <audio>) passe dans la catégorie « lecture », qu'il ne coupe pas. On range Web Audio avec elle, AVANT de
      // créer le contexte (Safari 17 et plus ; ailleurs la propriété n'existe pas et rien ne change).
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      c.ctx = new AC();
      const comp = c.ctx.createDynamicsCompressor();
      comp.threshold.value = -12; comp.knee.value = 6; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.15;
      // au niveau de la musique (fichier à -12 LUFS joué à 0,66) : plus bas, les bruitages disparaissent sous elle
      c.maitre = c.ctx.createGain(); c.maitre.gain.value = mobile ? 2.4 : 1.6;
      c.maitre.connect(comp).connect(c.ctx.destination);
    }
    try { const b = c.ctx.createBuffer(1, 1, 22050), s = c.ctx.createBufferSource(); s.buffer = b; s.connect(c.ctx.destination); s.start(0); } catch (e) {}
    if (c.ctx.state !== "running") c.ctx.resume().catch(() => {});
    return c.ctx;
  }

  // LE MÊME MOTEUR QU'ANGY ART ET NEBULA AGENCY (Mongazi, 19/11 : « je veux que ce soit comme pour nebula agency et
  // pour angy art ») : une balise <audio> nue, dans la page, téléchargée SANS être jouée (une lecture en sourdine est
  // refusée elle aussi, elle ne télécharge donc rien), et le fondu commandé par l'événement `playing`, celui qui dit
  // « du son sort maintenant », pas par une promesse qui peut se perdre. Une <audio> non routée dans Web Audio joue
  // même iPhone en mode silencieux.
  function charger() {
    if (audio || !musique) return;
    audio = new Audio(); audio.loop = true; audio.preload = "auto"; audio.volume = 0;
    audio.setAttribute("playsinline", ""); audio.hidden = true; audio.src = musique;
    audio.addEventListener("playing", reussi);
    document.body.appendChild(audio);
    try { audio.load(); } catch (e) {}
  }
  // la musique se télécharge une fois le premier écran affiché (3G de Cotonou), sans jouer
  if (document.readyState === "complete") setTimeout(charger, 300);
  else addEventListener("load", () => setTimeout(charger, 300), { once: true });

  function fondu(vers, duree = 1200) {
    if (!audio) return;
    if (document.hidden) { audio.volume = vers; return; }      // rAF ne tourne pas dans un onglet caché
    const de = audio.volume, t0 = performance.now();
    const pas = (t) => { const k = Math.min(1, (t - t0) / duree); audio.volume = Math.max(0, Math.min(1, de + (vers - de) * k)); if (k < 1) requestAnimationFrame(pas); };
    requestAnimationFrame(pas);
  }

  function reussi() {
    if (joue || !voulu) return;                               // deux chemins y mènent : un seul agit
    joue = true; fondu(volume); peindre();
  }
  function lancer() {
    if (!musique || !voulu || joue) return; charger();
    audio.muted = false;
    const p = audio.play();
    if (p && p.then) p.then(reussi).catch(() => {});        // refusé : le fichier est là, le prochain contact partira
    else reussi();
  }

  // LE PREMIER CONTACT, QUEL QU'IL SOIT (comme Angy Art) : le doigt qui se pose (`touchstart`, `pointerdown`), qu'iPhone
  // accepte même au début d'un défilement, le doigt qui se lève, un clic, une touche, et le défilement lui-même (refusé
  // par le navigateur tant qu'il n'y a pas eu de geste, mais sans dommage). La musique d'abord, Web Audio ensuite.
  const GESTES = ["pointerdown", "touchstart", "pointerup", "touchend", "click", "keydown", "scroll"];
  let dernier = 0;
  const geste = (e) => {
    if (e.target && e.target.closest && e.target.closest(".nb-son")) return;
    if (e.type === "scroll") {                                 // le défilement : un essai toutes les 0,4 s, pas plus
      const t = performance.now(); if (t - dernier < 400) return; dernier = t;
    }
    if (voulu && !joue) lancer();
    if (e.type !== "scroll" && (!c.ctx || c.ctx.state !== "running")) contexte();
    if ((joue || !musique) && c.ctx && c.ctx.state === "running") GESTES.forEach((t) => removeEventListener(t, geste, true));
  };
  GESTES.forEach((t) => addEventListener(t, geste, { capture: true, passive: true }));

  // LE PREMIER GLISSÉ DÉCLENCHE LA MUSIQUE (Mongazi, 19/11 : « même le fait de vouloir défiler doit la lancer »).
  // Un défilement laissé au navigateur ne débloque jamais le son (refus `NotAllowedError`, mesuré). Tant que la musique
  // n'est pas partie, on prend donc le glissé à la main : le navigateur n'en fait pas un défilement, son lâcher devient
  // un geste qui débloque le son (mesuré dans Chrome, vrai réglage d'autoplay), et c'est nous qui faisons défiler la
  // page sous le doigt, avec l'élan au lâcher. Dès la première lecture réussie, le défilement est rendu au navigateur.
  const iphone = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (musique && premierGlisse && !iphone && matchMedia("(pointer:coarse)").matches && "ontouchstart" in window) {
    const opts = { capture: true, passive: false };
    let y0 = 0, s0 = 0, yPrec = 0, tPrec = 0, v = 0, pris = false, elan = 0, gestes = 0;
    const rendre = () => { removeEventListener("touchstart", debut, opts); removeEventListener("touchmove", bouge, opts);
      removeEventListener("touchend", fin, opts); removeEventListener("touchcancel", fin, opts); };
    function debut(e) {
      cancelAnimationFrame(elan);
      if (joue || !voulu || gestes >= 4) { rendre(); return; }
      if (e.touches.length > 1 || (e.target.closest && e.target.closest(laisser))) return;   // un bouton reste un bouton
      e.preventDefault();
      pris = true; y0 = yPrec = e.touches[0].clientY; s0 = scrollY; tPrec = performance.now(); v = 0;
    }
    function bouge(e) {
      if (!pris) return;
      e.preventDefault();
      const y = e.touches[0].clientY, t = performance.now(), dt = Math.max(1, t - tPrec);
      v = 0.7 * v + 0.3 * ((yPrec - y) / dt);                        // px/ms, positif = la page descend
      yPrec = y; tPrec = t;
      scrollTo(0, s0 + (y0 - y));
    }
    function fin() {
      if (!pris) return;
      pris = false; gestes++;
      if (performance.now() - tPrec > 90) v = 0;                      // doigt arrêté avant le lâcher : pas d'élan
      v = Math.max(-4, Math.min(4, v));
      let avant = performance.now();
      const glisse = (t) => {
        const dt = Math.min(40, t - avant); avant = t;
        scrollBy(0, v * dt); v *= Math.pow(0.9965, dt);
        if (Math.abs(v) > 0.02) elan = requestAnimationFrame(glisse);
      };
      elan = requestAnimationFrame(glisse);
      setTimeout(() => { if (joue) rendre(); }, 400);
    }
    addEventListener("touchstart", debut, opts); addEventListener("touchmove", bouge, opts);
    addEventListener("touchend", fin, opts); addEventListener("touchcancel", fin, opts);
  }

  bouton.addEventListener("click", () => {
    voulu = !voulu;
    try { localStorage.setItem(cle, voulu ? "oui" : "non"); } catch (e) {}
    if (voulu) lancer(); else if (audio) { fondu(0, 500); setTimeout(() => { if (!voulu && audio) audio.pause(); }, 520); joue = false; }
    contexte();
    peindre();
  });

  // un onglet caché se tait ; il reprend quand on revient
  document.addEventListener("visibilitychange", () => {
    if (!audio) return;
    if (document.hidden) audio.pause(); else if (voulu && joue) audio.play().catch(() => {});
  });

  function jouer(nom, force = 1) {
    if (!voulu || !SONS[nom]) return;
    const ctx = contexte(); if (!ctx || ctx.state !== "running") return;
    SONS[nom](c, ctx.currentTime + 0.01, force);
  }
  // le son au toucher : sur tout ce qui se touche
  if (sonsAuToucher) addEventListener("pointerdown", (e) => {
    if (e.target.closest && e.target.closest("a,button,[role=button],.bouton") && !e.target.closest(".nb-son")) jouer(ton, 1);
  }, { capture: true, passive: true });

  // le diagnostic, pour un téléphone qu'on n'a pas sous la main : ajouter « #son » à l'adresse
  if (location.hash === "#son") {
    const d = document.createElement("pre");
    d.style.cssText = "position:fixed;z-index:99;left:8px;bottom:8px;margin:0;padding:8px 10px;border-radius:10px;font:12px/1.4 monospace;background:rgba(0,0,0,.78);color:#9f9;pointer-events:none;white-space:pre";
    document.body.appendChild(d);
    setInterval(() => {
      d.textContent = `musique : ${audio ? (audio.paused ? "en pause" : "joue") + " · volume " + audio.volume.toFixed(2) : "pas chargée"}
` +
        `bruitages : ${c.ctx ? c.ctx.state : "pas de contexte"} · session ${navigator.audioSession ? navigator.audioSession.type : "absente"}
` +
        `voulu ${voulu} · joue ${joue}`;
    }, 500);
  }
  return { jouer, bouton, get actif() { return voulu && joue; } };
}
