// L'ambiance sonore d'une réalisation NEBULA (règle de Mongazi, 19/11 : musique douce, son au toucher, bruitages, partout).
//
//   import { ambiance } from "./son.js";
//   const son = ambiance({ musique: "son/musique.mp3", bruits: "son/fx.mp3", volume: 0.3, couleur: "#1f3d2b", fond: "rgba(248,243,231,.92)" });
//   son.jouer("cristal");              // un bruitage au bon moment
//
// Ce que les navigateurs imposent (mesuré, voir la mémoire « autoplay ») : aucun son avant un vrai geste. Le défilement au
// doigt laissé au navigateur ne débloque PAS sur Android ; sur iPhone, le doigt qui se pose suffit (comme Angy Art). On écoute donc ces gestes à
// chaque fois, et on ne retire l'écoute qu'après une lecture réussie. Au téléphone, le premier glissé est pris à la main
// pour devenir un tel geste (voir « LE PREMIER GLISSÉ »). Au PC, la molette ne débloque jamais : le premier clic ou la
// première touche. La musique se télécharge après le premier écran (3G de Cotonou).
// SANS MUSIQUE : `musique: null` quand le client la refuse (Quesiah, 03/12) ; les sons au toucher restent, le bouton
// les coupe, il ne pulse plus et le premier glissé reste au navigateur.
// Les sons au toucher et les bruitages sont de VRAIES PRISES (Mongazi, 24/12 : « enlève tes sons génériques, mets de vrais bruitages »).

import MARQUES from './fx.js';

// LES BRUITAGES : de vraies prises de son (sons.py, SONS.md), toutes dans un seul fichier. Plusieurs prises pour un même geste,
// jamais deux fois la même de suite. Tant que le fichier n'est pas là, un petit choc de verre calculé le remplace.
const FX = { toucher: [.55, 'toucher'], inter: [.55, 'inter1', 'inter2', 'inter3'], prendre: [.6, 'prendre1', 'prendre2'], passage: [.34, 'passage1', 'passage2'], porte: [.8, 'porte'], poser: [.85, 'poser1', 'poser2'], cristal: [.8, 'cristal'], lueur: [.75, 'lueur'],
  page: [.9, 'page1', 'page2'], applaus: [.8, 'applaus'], projo: [1, 'projo'], photo: [.6, 'photo'], caisse: [.4, 'caisse'], clochette: [.6, 'clochette'], envoi: [.35, 'envoi'], bulle: [.4, 'bulle'], ouvre: [.4, 'prendre1'] };

// une vitre : un choc d'une demi-milliseconde, cinq modes inharmoniques dont les aigus meurent plus vite, deux jumeaux qui battent
const VITRES = [], hz = x => (Math.random() * 2 - 1) * x;
function vitre(c, t, v, ton = 1) {
  const x = c.ctx, sr = x.sampleRate; if (VITRES.length < 6) { const n = Math.ceil(sr * .32), d = new Float32Array(n), k = 1 + hz(.025), mode = (f, tau, a) => { const w = 6.2832 * f / sr, r = Math.exp(-1 / (tau * sr)), q = 2 * r * Math.cos(w), r2 = r * r; let y0 = 0, y1 = a * r * Math.sin(w); d[1] += y1; for (let j = 2; j < n; j++) { const y = q * y1 - r2 * y0; d[j] += y; y0 = y1; y1 = y; } };
    [[1, .06, 1], [1.47, .038, .6], [2.09, .024, .42], [2.83, .016, .25], [3.71, .01, .15]].forEach(([m, tau, a], i) => { const f = 3150 * m * k * (1 + hz(.006)); mode(f, tau, a); if (i < 2) mode(f * (1 + .004 * (i + 1)), tau * .9, a * .45); });
    const tb = sr * .00045; let p = 0; for (let i = 0; i < tb * 7; i++) { const u = Math.random() * 2 - 1; d[i] += .9 * (u - p) * Math.exp(-i / tb); p = u; } const e1 = Math.round(sr * .0071), e2 = Math.round(sr * .0129), b = x.createBuffer(1, n, sr), o = b.getChannelData(0); let m1 = 0, m2 = 0, pic = 0; for (let i = 0; i < n; i++) { m1 += ((i >= e1 ? d[i - e1] : 0) - m1) * .35; m2 += ((i >= e2 ? d[i - e2] : 0) - m2) * .25; let y = d[i] + m1 * .16 + m2 * .1; if (i < 14) y *= i / 14; if (i > n - 380) y *= (n - i) / 380; o[i] = y; pic = Math.max(pic, Math.abs(y)); } for (let i = 0; i < n; i++) o[i] /= pic || 1; VITRES.push(b); }
  const s = x.createBufferSource(), g = x.createGain(); s.buffer = VITRES[Math.floor(Math.random() * VITRES.length)]; s.playbackRate.value = ton * (1 + hz(.015)); g.gain.value = v; s.connect(g); g.connect(c.maitre); s.start(t);
}
const ICONE_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const ICONE_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M17 9.5l5 5M22 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';

export function ambiance({ musique, bruits = null, ton = () => 'toucher', volume = 0.3, couleur = "#fff", fond = "rgba(0,0,0,.5)",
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
    audio = new Audio(); audio.loop = true; audio.preload = "auto"; audio.volume = 0; if (audio.volume > .5) audio.dataset.fixe = "1";
    audio.setAttribute("playsinline", ""); audio.hidden = true; audio.src = musique;
    audio.addEventListener("playing", reussi);
    document.body.appendChild(audio);
    try { audio.load(); } catch (e) {}
  }
  // la musique se télécharge une fois le premier écran affiché (3G de Cotonou), sans jouer
  if (document.readyState === "complete") setTimeout(charger, 300);
  else addEventListener("load", () => setTimeout(charger, 300), { once: true });

  let marche = 0;
  function fondu(vers, duree = 1200) {
    if (!audio) return; cancelAnimationFrame(marche);
    if (document.hidden) { audio.volume = vers; return; }      // rAF ne tourne pas dans un onglet caché
    const de = audio.volume, t0 = performance.now();
    const pas = (t) => { const k = Math.min(1, (t - t0) / duree); audio.volume = Math.max(0, Math.min(1, de + (vers - de) * k)); if (k < 1) marche = requestAnimationFrame(pas); };
    marche = requestAnimationFrame(pas);
  }

  // quelqu'un parle : la musique s'efface, elle revient quand la voix se tait
  // « silence » = on l'écoute, le micro ne doit entendre que lui. Sur iPhone, `audio.volume` ne se règle pas (il relit toujours 1) : on met en pause.
  let parle = false; const niveau = () => volume * (parle === 'silence' ? 0 : parle ? .16 : 1), sourd = () => audio && audio.dataset.fixe === '1';
  let reprise = 0;      // elle ne revient qu'après un vrai silence, jamais une demi-seconde entre deux phrases
  function baisser(o) { if (parle === o) return; parle = o; clearTimeout(reprise); if (!joue || !voulu) return; if (sourd()) { if (o) audio.pause(); else reprise = setTimeout(() => { if (!parle && voulu && joue && !document.hidden) audio.play().catch(() => {}); }, 800); } else if (o) fondu(niveau(), 260); else reprise = setTimeout(() => fondu(niveau(), 900), 450); }
  // iPhone range le son en « lecture » (voir contexte) : là, le micro reste muet. Le temps d'écouter, on passe en « conversation ».
  function micro(o) { try { if (navigator.audioSession) navigator.audioSession.type = o ? 'play-and-record' : 'playback'; } catch (e) {} }

  function reussi() { if (parle && sourd()) setTimeout(() => { if (parle) audio.pause(); }, 0);
    if (joue || !voulu) return;                               // deux chemins y mènent : un seul agit
    joue = true; fondu(niveau()); peindre();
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
    if (document.hidden) audio.pause(); else if (voulu && joue && !(parle && sourd())) audio.play().catch(() => {});
  });

  // le fichier des bruitages arrive après la musique ; il se décode au premier geste, quand le contexte existe
  let brut = null, prises = null, dernierePrise = {}; const chercher = () => bruits && fetch(bruits).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => { brut = b; if (c.ctx) decoder(); }).catch(() => {});
  function decoder() { if (!brut || prises) return; const b = brut; brut = null; c.ctx.decodeAudioData(b, x => { prises = x; }, () => {}); }
  if (document.readyState === "complete") setTimeout(chercher, 1500); else addEventListener("load", () => setTimeout(chercher, 1500), { once: true });
  function jouer(nom, force = 1) {
    if (!voulu || !FX[nom]) return;
    const ctx = contexte(); if (!ctx || ctx.state !== "running") return; decoder();
    const [gain, ...L] = FX[nom]; if (!prises) { if (nom !== "passage") vitre(c, ctx.currentTime + .01, force * .3); return; }
    const k = dernierePrise[nom] = L.length < 2 ? 0 : ((dernierePrise[nom] ?? -1) + 1 + Math.floor(Math.random() * (L.length - 1))) % L.length, [d, l] = MARQUES[L[k]], s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = prises; s.playbackRate.value = 1 + (Math.random() - .5) * .05; g.gain.value = gain * force; s.connect(g).connect(c.maitre); s.start(ctx.currentTime + .005, d, l + .06);
  }
  // le son au toucher : au lâcher et pas au contact, sinon chaque défilement commencé sur un bouton ferait « clic »
  if (sonsAuToucher) addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("a,button,[role=button],summary"); if (b && !b.closest(".nb-son")) { const n = ton(b); if (n) jouer(n, 1); }
  }, { capture: true });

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
  return { jouer, bouton, baisser, micro, contexte: () => contexte(), get voulu() { return voulu; }, get actif() { return voulu && joue; } };
}
