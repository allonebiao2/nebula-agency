// Mesure de la fluidité de CarEasy 229 dans un VRAI Chrome (29/11). Ce qui compte, c'est la carte graphique de
// l'appareil : le navigateur de test sans carte graphique ne dit rien d'utile.
//
// Mode d'emploi (Claude in Chrome, outil javascript, sur http://localhost:8792/<page>) :
//   1. coller ce fichier tel quel : il rend la main tout de suite (l'outil coupe à 45 s, ne jamais attendre dedans) ;
//   2. 14 s plus tard, lire `JSON.stringify(window.__mesure)`.
// La page défile seule de haut en bas en 12 s (courbe douce), on compte :
//   - ips : images par seconde réellement dessinées ;
//   - pireImage : la plus longue image, en ms (au-delà de 50 ms, l'œil voit l'accroc) ;
//   - imagesLongues / msLongues : les Long Animation Frames (images de plus de 50 ms) et leur total ;
//   - parScript : qui a mangé ce temps, fonction par fonction (c'est ce qui a désigné surDefilement le 29/11) ;
//   - ratio : la définition de dessin du moment (__monde.ratio, qualité adaptative).
// Pour comparer à définition fixe : __monde.forcer(1.5) avant, __monde.forcer(null) après.
// Fenêtre visible obligatoire : un onglet masqué ou deux mesures superposées donnent de faux 8 i/s.
(() => {
  const DUREE = 12000;
  const loaf = [];
  let obs = null;
  try {
    obs = new PerformanceObserver((l) => { for (const e of l.getEntries()) loaf.push(e); });
    obs.observe({ type: "long-animation-frame", buffered: false });
  } catch (e) { /* navigateur sans Long Animation Frames : on garde ips et pireImage */ }
  const H = document.documentElement.scrollHeight - innerHeight;
  const t0 = performance.now();
  let n = 0, pire = 0, avant = t0;
  window.__mesure = { enCours: true };
  scrollTo(0, 0);
  function pas(t) {
    const d = t - avant; avant = t; n++;
    if (n > 3) pire = Math.max(pire, d);
    const k = Math.min(1, (t - t0) / DUREE);
    scrollTo(0, H * (0.5 - Math.cos(Math.PI * k) / 2));
    if (k < 1) { requestAnimationFrame(pas); return; }
    if (obs) obs.disconnect();
    const parScript = {};
    for (const e of loaf) for (const s of e.scripts || []) {
      const cle = (s.sourceFunctionName || s.invoker || "?") + " @ " + String(s.sourceURL || "").split("/").pop().split("?")[0];
      parScript[cle] = (parScript[cle] || 0) + s.duration;
    }
    window.__mesure = {
      enCours: false,
      page: location.pathname,
      ips: +(n / (DUREE / 1000)).toFixed(1),
      pireImage: Math.round(pire),
      imagesLongues: loaf.length,
      msLongues: Math.round(loaf.reduce((a, e) => a + e.duration, 0)),
      parScript: Object.entries(parScript).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => [k, Math.round(v)]),
      ratio: window.__monde ? window.__monde.ratio : null,
      ecran: `${innerWidth}x${innerHeight} @${devicePixelRatio}`,
    };
  }
  requestAnimationFrame(pas);
  return `lancé : lire window.__mesure dans ${Math.ceil(DUREE / 1000) + 2} s`;
})();
