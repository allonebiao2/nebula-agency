// L'ŒIL : cherche une main dans l'image et rend ses 21 points. Tourne dans un ouvrier à part (la 3D ne l'attend jamais), ou dans la page si le téléphone ne sait pas.
// Tout se calcule sur l'appareil : l'image n'est ni gardée ni envoyée.
const VER = self.__VER || (self.location.search || '').slice(1), MP = '/assets/mp/';
async function lire(url, avance) { const r = await fetch(url); if (!r.ok) throw Error(url + ' ' + r.status); if (!r.body) { const b = new Uint8Array(await r.arrayBuffer()); avance(b.length); return b; }
  const l = r.body.getReader(), m = []; let n = 0; for (;;) { const { done, value } = await l.read(); if (done) break; m.push(value); n += value.length; avance(value.length); } const b = new Uint8Array(n); let i = 0; for (const x of m) { b.set(x, i); i += x.length; } return b; }
async function ouvrirOeil(dire, force) {
  const { FilesetResolver, HandLandmarker } = await import(MP + 'vision_bundle.mjs'), f = await FilesetResolver.forVisionTasks(MP + 'wasm'); let recu = 0; const TOTAL = 7819105 + 14466654, plus = n => { recu += n; dire(Math.min(1, recu / TOTAL)); };
  const [modele, wasm] = await Promise.all([lire(MP + 'hand_landmarker.task', plus), lire(f.wasmBinaryPath, plus)]), url = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }));
  const faire = delegate => HandLandmarker.createFromOptions({ ...f, wasmBinaryPath: url }, { baseOptions: { modelAssetBuffer: modele.slice(), delegate }, runningMode: 'VIDEO', numHands: 1, minHandDetectionConfidence: .5, minHandPresenceConfidence: .5, minTrackingConfidence: .5 }); // le processeur : prêt en 2 s. La carte graphique analyse plus vite mais met 9 s à démarrer et se dispute avec la 3D
  const o = await faire(force || 'CPU'); URL.revokeObjectURL(url);
  if (typeof OffscreenCanvas !== 'undefined') { const c = new OffscreenCanvas(256, 256); c.getContext('2d').fillRect(0, 0, 256, 256); o.detectForVideo(c, performance.now()); } // un premier tour à vide : la vraie main n'attend pas la mise en route
  return (img, t) => { const r = o.detectForVideo(img, t); return r.landmarks[0] ? r.landmarks[0].map(p => [p.x, p.y]) : null; };
}
if (typeof document === 'undefined') { let voir = null; self.onmessage = async e => { const d = e.data; try { if (d.ouvrir) { voir = await ouvrirOeil(p => postMessage({ p }), d.force); postMessage({ pret: 1 }); } else { const t0 = performance.now(), m = voir(d.img, d.t); d.img.close(); postMessage({ vu: 1, m, ms: performance.now() - t0 }); } } catch (x) { postMessage({ erreur: String(x && x.message || x), pendant: d.ouvrir ? 'ouvrir' : 'voir' }); } }; }
else self.ouvrirOeil = ouvrirOeil;
