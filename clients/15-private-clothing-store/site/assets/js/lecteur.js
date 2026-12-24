// PCS. · le fil à part : il lit les chaussures (voir forme.js) et ouvre leurs images, en points nus prêts à monter sur la carte
const outils = import('./forme.js' + self.location.search); let deux = null;
// l'image est ouverte par le processeur seul : passer par un canevas ferait attendre la carte graphique, occupée à dessiner la scène
async function points(url, signal) {
  const o = await (await fetch(url, { signal })).blob(); signal.throwIfAborted();
  if (self.ImageDecoder) try { const d = new ImageDecoder({ data: o.stream(), type: o.type || 'image/webp', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), { image: v } = await d.decode(), l = v.displayWidth, h = v.displayHeight, px = new Uint8Array(l * h * 4); await v.copyTo(px, { format: 'RGBA', layout: [{ offset: 0, stride: l * 4 }] }); v.close(); d.close(); return { l, h, px }; } catch { }
  const m = await createImageBitmap(o, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), l = m.width, h = m.height, c = new OffscreenCanvas(l, h).getContext('2d', { willReadFrequently: true });
  c.drawImage(m, 0, 0); m.close(); return { l, h, px: new Uint8Array(c.getImageData(0, 0, l, h).data.buffer) };
}
const cours = new Map();
onmessage = async ({ data: { n, base, version, gauche, url, paire, stop } }) => { if (stop) { cours.get(n)?.abort(); return; } const c = new AbortController(); cours.set(n, c); try {
  if (url) { const f = await points(url, c.signal); postMessage({ n, f }, [f.px.buffer]); return; }
  if (paire) { const f = await (await (deux ??= import('./paire.js' + self.location.search))).lirePaire(paire, version); postMessage({ n, f }, f.flatMap(p => [p.P, p.M, p.U, p.A, p.I, p.loin, p.sil.P, p.sil.I]).map(a => a.buffer)); return; }
  const f = await (await outils).preparer(base, version, gauche, c.signal); postMessage({ n, f }, [f.pos, f.nor, f.uv, f.ua, f.ao, ...f.idx, f.sil.P, f.sil.I].map(a => a.buffer)); } catch (e) { postMessage({ n, e: String(e) }); } finally { cours.delete(n); } };
