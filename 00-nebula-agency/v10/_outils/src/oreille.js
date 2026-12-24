// L'oreille de Karaba. Deux chemins, le même résultat (une phrase, '' si rien, null si le micro est impossible) :
//   1. la reconnaissance du navigateur (Chrome, Android) : les mots s'écrivent pendant qu'on parle, rien à télécharger ;
//   2. le micro enregistré quelques secondes et transcrit par /api/ecoute : iPhone (la reconnaissance de Safari se tait après un son, et dans
//      TikTok, Facebook ou Instagram elle existe mais ne répond jamais), Firefox, et tout navigateur dont la reconnaissance tombe en panne.
export function oreille({ son, niveau, mots, etat, choisir }) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), enregistre = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder && window.isSecureContext);
  let direct = !!SR && !ios, occupee = false, stop = null, clore = null, refus = false, anim = 0;
  const permis = () => (navigator.permissions?.query ? navigator.permissions.query({ name: 'microphone' }).then(p => p.state, () => 'prompt') : Promise.resolve('prompt'));

  function parNavigateur(etatMicro) { return new Promise(fin => {
    const s = new SR(); let fini = false, parti = false, texte = '', meilleur = '', chien = 0, bruit = 0, force = .12; const bout = v => { if (fini) return; fini = true; clearTimeout(chien); cancelAnimationFrame(anim); try { s.abort(); } catch { } fin(v); };
    s.lang = 'fr-FR'; s.interimResults = true; s.maxAlternatives = 3; s.continuous = false; stop = () => bout(''); clore = () => { try { s.stop(); } catch { bout(texte); } setTimeout(() => bout(meilleur || texte), 1200); };
    const garde = ms => { clearTimeout(chien); chien = setTimeout(() => bout(texte || (parti ? '' : 'PANNE')), ms); }; garde(etatMicro === 'granted' ? 3500 : 25000);
    s.onstart = s.onaudiostart = () => { if (!parti) { parti = true; etat('pret'); garde(9000); const pas = () => { bruit += (force - bruit) * .12; force += (.12 - force) * .04; niveau(bruit); anim = requestAnimationFrame(pas); }; pas(); } }; s.onspeechstart = () => { force = .8; garde(14000); };
    s.onresult = e => { const R = [...e.results]; let t = ''; for (const x of R) { const m = x[0].transcript.trim(); t = m.toLowerCase().startsWith(t.toLowerCase()) ? m : t + ' ' + m; } texte = t.trim(); mots(texte); force = .95; garde(5000); const d = R[R.length - 1]; if (d.isFinal) { meilleur = R.length === 1 && d.length > 1 ? choisir([...d].map(a => a.transcript.trim())) : texte; bout(meilleur); } };
    s.onerror = e => { if (e.error === 'not-allowed' && etatMicro !== 'granted') { refus = true; bout(null); } else if (e.error === 'no-speech' || e.error === 'aborted') bout(texte); else bout(texte || 'PANNE'); }; s.onend = () => bout(meilleur || texte || (parti ? '' : 'PANNE')); try { s.start(); } catch { bout('PANNE'); } }); }

  async function parServeur() {
    let flux; son.micro(true); try { flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 } }); } catch (e) { son.micro(false); refus = /NotAllowed|Security/.test(e.name); return null; }
    const lacher = () => { flux.getTracks().forEach(t => t.stop()); son.micro(false); };
    try {
      const x = son.contexte(); if (x && x.state !== 'running') await Promise.race([x.resume().catch(() => { }), new Promise(r => setTimeout(r, 400))]); const genre = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find(g => MediaRecorder.isTypeSupported?.(g)), m = new MediaRecorder(flux, { ...(genre ? { mimeType: genre } : {}), audioBitsPerSecond: 32000 }), bouts = [];
      m.ondataavailable = e => e.data.size && bouts.push(e.data); const arrete = new Promise(r => { m.onstop = r; }); let annule = false, parle = 0; etat('pret'); m.start(250);
      await new Promise(fin => { const a = x?.createAnalyser(), src = a && x.createMediaStreamSource(flux), t0 = performance.now(); let fond = .012, tenu = 0, dernier = t0, avant = t0, doux = 0, tranquille = 0; if (a) { a.fftSize = 1024; src.connect(a); } const d = new Float32Array(1024); let h = 0; const bout = () => { clearInterval(h); src?.disconnect(); fin(); }; stop = () => { annule = true; bout(); }; clore = () => { parle ||= 1; bout(); };
        h = setInterval(() => { const t = performance.now(), dt = t - avant; avant = t; let v = 0; if (a) { a.getFloatTimeDomainData(d); for (const y of d) v += y * y; v = Math.sqrt(v / d.length); } doux += (Math.min(1, v * 9) - doux) * .45; niveau(doux);
          if (t - t0 < 250) { tranquille++; fond += (Math.min(.03, v) - fond) / tranquille; return; } const fort = v > Math.max(.014, fond * 2.4); if (fort) { tenu += dt; dernier = t; if (tenu > 140) parle = 1; } else { tenu = Math.max(0, tenu - dt * .5); fond += (Math.min(.04, v) - fond) * .02; }
          if (parle && t - dernier > 1150 || !parle && t - t0 > 7000 || t - t0 > 16000) bout(); }, 40); });
      if (m.state !== 'inactive') m.stop(); await arrete; lacher(); if (annule || !parle) return ''; etat('cherche'); const b = new Blob(bouts, { type: m.mimeType || 'audio/webm' }), non = new AbortController(), g = setTimeout(() => non.abort(), 14000); stop = () => non.abort();
      try { const r = await fetch('/api/ecoute', { method: 'POST', body: b, headers: { 'content-type': b.type }, signal: non.signal }); if (!r.ok) return 'PANNE'; return ((await r.json()).t || '').trim(); } catch { return non.signal.aborted ? '' : 'PANNE'; } finally { clearTimeout(g); }
    } catch { lacher(); return 'PANNE'; } }

  return { get occupee() { return occupee; }, get possible() { return direct || enregistre; }, get refus() { return refus; }, arreter: () => stop?.(), finir: () => clore?.(),
    async entendre() { if (occupee) return ''; occupee = true; refus = false; etat('ouvre'); let t = 'PANNE'; try { if (direct) { t = await parNavigateur(await permis()); if (t === 'PANNE') direct = false; } if (t === 'PANNE' && enregistre) { t = await parServeur(); if (t === 'PANNE') t = null; } if (t === 'PANNE') t = null; } finally { occupee = false; stop = clore = null; niveau(0); cancelAnimationFrame(anim); } return t; } };
}
