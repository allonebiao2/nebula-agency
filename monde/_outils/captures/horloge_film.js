/* L'HORLOGE DE TOURNAGE (2026-12-09, TikTok du salon d'Hillary).
   Injectée AVANT le salon : la page croit que le temps avance exactement du pas qu'on lui donne, quelle que soit la durée
   réelle d'une image (une seconde et plus sur ce PC en 1080 × 1920). Résultat : des images parfaitement régulières,
   comme si l'appareil tenait la cadence.
   Ce qui passe sous l'horloge : performance.now, Date.now, setTimeout / setInterval, requestAnimationFrame,
   les animations et transitions CSS (Web Animations), et les VIDÉOS (Hillary) : elles ne jouent plus d'elles-mêmes,
   chaque pas les place à leur instant exact (et attend que l'image soit décodée).
   Le son n'est pas filmé : il se pose au montage. */
(() => {
  const vraiNow = performance.now.bind(performance);
  const vraiSetTimeout = window.setTimeout.bind(window), vraiClearTimeout = window.clearTimeout.bind(window);
  let vnow = vraiNow();
  const base = Date.now() - vnow;
  performance.now = () => vnow;
  Date.now = () => base + vnow;

  let num = 1;
  const minuteries = new Map();
  window.setTimeout = (fn, d = 0, ...a) => { const i = num++; minuteries.set(i, { t: vnow + Math.max(0, +d || 0), fn, a, n: i }); return i; };
  window.clearTimeout = (i) => { minuteries.delete(i); };
  window.setInterval = (fn, d = 0, ...a) => { const i = num++; const r = Math.max(1, +d || 0); minuteries.set(i, { t: vnow + r, fn, a, r, n: i }); return i; };
  window.clearInterval = window.clearTimeout;

  let rnum = 1;
  let images = new Map();
  window.requestAnimationFrame = (fn) => { const i = rnum++; images.set(i, fn); return i; };
  window.cancelAnimationFrame = (i) => { images.delete(i); };

  /* LES VIDÉOS : play() ne lance plus rien, il marque la vidéo « en lecture » ; chaque pas avance son instant */
  const P = HTMLMediaElement.prototype;
  const vraiPlay = P.play, vraiPause = P.pause;
  const dPaused = Object.getOwnPropertyDescriptor(P, 'paused'), dEnded = Object.getOwnPropertyDescriptor(P, 'ended');
  const videos = new Set();
  const estVideo = (el) => el instanceof HTMLVideoElement;
  P.play = function () {
    if (!estVideo(this)) return vraiPlay.call(this);
    videos.add(this);
    if (!this.__joue) { this.__joue = true; this.__fin = false; queueMicrotask(() => { this.dispatchEvent(new Event('play')); this.dispatchEvent(new Event('playing')); }); }
    return Promise.resolve();
  };
  P.pause = function () {
    if (!estVideo(this)) return vraiPause.call(this);
    vraiPause.call(this);
    if (this.__joue) { this.__joue = false; queueMicrotask(() => this.dispatchEvent(new Event('pause'))); }
  };
  Object.defineProperty(P, 'paused', { configurable: true, get() { return estVideo(this) ? !this.__joue : dPaused.get.call(this); } });
  Object.defineProperty(P, 'ended', { configurable: true, get() {
    if (!estVideo(this)) return dEnded.get.call(this);
    return !!this.__fin && this.currentTime >= (this.duration || 0) - 0.05;
  } });

  const placer = (v, t) => new Promise((ok) => {
    if (Math.abs(v.currentTime - t) < 1e-4) { ok(); return; }
    const fini = () => { vraiClearTimeout(garde); v.removeEventListener('seeked', fini); ok(); };
    const garde = vraiSetTimeout(fini, 3000);
    v.addEventListener('seeked', fini);
    try { v.currentTime = t; } catch (e) { fini(); }
  });

  async function avancerVideos(dt) {
    const attentes = [];
    for (const v of videos) {
      if (!v.__joue || v.readyState < 1) continue;
      const d = v.duration || 0;
      let t = v.currentTime + dt * (v.playbackRate || 1);
      if (d && t >= d) {
        if (v.loop) t = t % d;
        else { t = Math.max(0, d - 0.001); v.__joue = false; v.__fin = true; queueMicrotask(() => { v.dispatchEvent(new Event('pause')); v.dispatchEvent(new Event('ended')); }); }
      }
      attentes.push(placer(v, t));
    }
    await Promise.all(attentes);
  }

  function texturesVideo() {
    const m = window.__monde; if (!m || !m.moteur) return;
    m.moteur.scene.traverse((o) => {
      const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const mat of mats) {
        if (mat.map && mat.map.isVideoTexture) mat.map.needsUpdate = true;
        if (mat.uniforms) for (const k in mat.uniforms) { const v = mat.uniforms[k] && mat.uniforms[k].value; if (v && v.isVideoTexture) v.needsUpdate = true; }
      }
    });
  }

  const vues = new WeakSet();
  window.__film = {
    get t() { return vnow; },
    /* avancer d'un pas (ms) : minuteries dans l'ordre, vidéos, images du moteur, puis animations CSS */
    async pas(dtms, { videos: avecVideos = true } = {}) {
      const cible = vnow + dtms;
      for (let garde = 0; garde < 5000; garde++) {
        let m = null;
        for (const x of minuteries.values()) if (x.t <= cible && (!m || x.t < m.t || (x.t === m.t && x.n < m.n))) m = x;
        if (!m) break;
        vnow = Math.max(vnow, m.t);
        if (m.r) m.t += m.r; else minuteries.delete(m.n);
        try { if (typeof m.fn === 'function') m.fn(...m.a); } catch (e) { console.error(e); }
        await null;
      }
      vnow = cible;
      if (avecVideos) await avancerVideos(dtms / 1000);
      const f = [...images.values()]; images.clear();
      for (const cb of f) { try { cb(vnow); } catch (e) { console.error(e); } }
      texturesVideo();
      for (const a of document.getAnimations()) {
        if (!vues.has(a)) { vues.add(a); try { a.pause(); a.currentTime = 0; } catch (e) { /* rien */ } }
        else { try { a.currentTime = (a.currentTime || 0) + dtms; } catch (e) { /* rien */ } }
      }
      await null;
    },
  };
})();
