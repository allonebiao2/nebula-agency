// Karaba, l'assistante : elle vient d'elle-même, elle parle, elle répond à ce qu'on écrit et à ce qu'on dit.
// Ce qu'elle sait de NEBULA est dans savoir.json (conseil/savoir.py), choisi par cerveau.js : tout de suite, sans réseau, prix exacts.
// Le reste (toutes les autres questions) part au serveur : api/karaba.js. S'il se tait, elle répond avec ses fiches. Ici : l'écran, la voix, l'oreille.
import { oreille as ouirDire } from './oreille.js';
import { cerveau } from './cerveau.js';
const $ = (s, r = document) => r.querySelector(s), corps = document.body, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const FL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const SEUIL = .5;      // en dessous, ses fiches n'expliquent pas assez la question
const lire = (m, k) => { try { return m.getItem(k); } catch { return null; } }, noter = (m, k, v) => { try { m.setItem(k, v); } catch { } };

export async function installer({ son, N, aller, commander, tel }) {
  const K = await fetch('assets/js/savoir.json?v=' + N.v).then(r => { if (!r.ok) throw Error('savoir ' + r.status); return r.json(); }), C = cerveau(K), M = C.memoire;
  const lanceur = $('#conseillere'), mot = $('#mot'), P = $('#causerie'), fil = $('.fil', P), puces = $('.puces', P), F = $('form', P), champ = $('input', F), bVoix = $('.voix', P), bMicro = $('.micro', F), zone = $('.oreille', P), entendu = $('p', zone), discret = $('.discret', P);
  let ouvert = false, muette = lire(localStorage, 'nebula-voix') === 'non', derniere = '', jeton = 0;

  // ---- LA VOIX : une phrase = un clip ; la suivante se charge pendant que la première parle
  const tampons = new Map(); let source = null, oreille = null, onde = 0;
  const texteDe = i => (typeof i === 'number' ? K.phrases[i] : i.t);
  const clip = (i, x) => { if (typeof i === 'object') return i.b ||= fetch('/api/voix', { method: 'POST', body: JSON.stringify({ t: i.t, s: i.s }) }).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? new Promise((ok, non) => x.decodeAudioData(b, ok, non)) : null)).catch(() => null); const k = K.voix[i]; if (!k) return Promise.resolve(null); if (!tampons.has(k)) tampons.set(k, fetch(`assets/voix/${k}.mp3?v=${N.v}`).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => (b ? new Promise((ok, non) => x.decodeAudioData(b, ok, non)) : null)).catch(() => { tampons.delete(k); return null; })); return tampons.get(k); };
  function battre() { const d = new Uint8Array(oreille.frequencyBinCount), B = [[2, 5], [5, 9], [9, 16], [16, 28], [28, 46]]; let doux = 0; const suite = () => { if (!source) { onde = 0; corps.style.removeProperty('--voix'); for (const b of document.querySelectorAll('.onde i')) b.style.transform = ''; return; } oreille.getByteFrequencyData(d); let t = 0; const v = B.map(([a, z]) => { let s = 0; for (let j = a; j < z; j++) s += d[j]; s /= (z - a) * 255; t += s; return s; });
      doux += (t / 5 - doux) * .35; corps.style.setProperty('--voix', doux.toFixed(3)); for (const o of document.querySelectorAll('.onde')) [...o.children].forEach((b, j) => { b.style.transform = `scaleY(${(.18 + 1.15 * v[[2, 1, 0, 3, 4][j]]).toFixed(3)})`; }); onde = requestAnimationFrame(suite); }; cancelAnimationFrame(onde); suite(); }
  function taire() { jeton++; try { speechSynthesis?.cancel(); } catch { } if (source) { try { source.onended = null; source.stop(); } catch { } source = null; } corps.classList.remove('parle'); son.baisser(false); for (const s of document.querySelectorAll('.dite')) s.classList.remove('dite'); for (const s of document.querySelectorAll('.enparole')) s.classList.remove('enparole'); }
  async function parler(dit, hote) {
    taire(); const moi = jeton, x = !muette && son.voulu ? son.contexte() : null; if (!x || !dit.some(i => typeof i === 'object' || K.voix[i])) return moi === jeton;
    if (x.state !== 'running') { await Promise.race([x.resume?.().catch(() => { }), new Promise(r => setTimeout(r, 250))]); if (moi !== jeton) return false; if (x.state !== 'running') return true; }
    if (!oreille) { oreille = x.createAnalyser(); oreille.fftSize = 512; oreille.smoothingTimeConstant = .72; oreille.connect(x.destination); }
    for (let j = 0; j < dit.length; j++) { if (dit[j].s === '') continue; const b = await clip(dit[j], x); if (moi !== jeton) return false; if (dit[j + 1] !== undefined) clip(dit[j + 1], x); if (!b && typeof dit[j] !== 'object') continue;
      if (j === 0 || !corps.classList.contains('parle')) { son.baisser(true); corps.classList.add('parle'); }
      const phrases = [...hote.querySelectorAll('[data-p]')]; hote.classList.add('enparole'); phrases.forEach(s => s.classList.toggle('dite', +s.dataset.p === j));
      if (!b) { await appareil(dit[j].t); if (moi !== jeton) return false; continue; }
      await new Promise(fin => { source = x.createBufferSource(); source.buffer = b; source.connect(oreille); source.onended = fin; source.start(x.currentTime + (j ? .1 : .02)); if (!onde) battre(); }); if (moi !== jeton) return false; }
    source = null; taire(); return true;
  }
  // le secours : la voix du téléphone, si le serveur ne donne pas la sienne
  function appareil(t) { return new Promise(fin => { try { const u = new SpeechSynthesisUtterance(t), V = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)); u.lang = 'fr-FR'; u.voice = V.find(v => /female|amelie|amélie|audrey|marie|denise|hortense|google/i.test(v.name)) || V[0] || null; u.rate = 1.02; const g = setTimeout(fin, 1500 + t.length * 95); u.onend = u.onerror = () => { clearTimeout(g); fin(); }; speechSynthesis.speak(u); } catch { fin(); } }); }

  // ---- CE QU'ELLE DIT, ET CE QU'ON PEUT TOUCHER ENSUITE
  const service = id => N.s.find(s => s.id === id), nb = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u202f') + '\u00a0F';
  const wa = () => { const s = service(M.service), L = ['Bonjour NEBULA Agency !']; if (s) L.push(`${s.nom[0].toUpperCase() + s.nom.slice(1)} m'intéresse.`); L.push(derniere ? `Ma question : ${derniere}` : "J'ai une question."); return `https://wa.me/${N.wa}?text=${encodeURIComponent(L.join('\n'))}`; };
  function replier() { if (tel.matches) fermer(false); }
  function action(a) { const [k, id] = a.split(':'), s = service(id); let t, u, f, c = '';
    if (k === 'commander') { t = s ? `Commander · ${s.des ? 'dès ' : ''}${nb(s.prix)}` : 'Composer ma commande'; c = 'fort'; f = () => { fermer(false); commander(id ? [id] : [], vendu); }; }
    else if (k === 'domaine') { t = `Ajouter mon nom de domaine · ${nb(N.domaine)}`; c = 'fort'; f = () => { fermer(false); commander(['domaine'], vendu); }; }
    else if (k === 'monde' && s) { t = 'Voir son monde'; f = () => { replier(); aller(N.s.indexOf(s) + 1); }; }
    else if (k === 'prix' || k === 'realisations') { t = k === 'prix' ? 'Voir tous les prix' : 'Voir nos réalisations'; f = () => { replier(); $('#' + k).scrollIntoView({ behavior: 'smooth' }); }; }
    else if (k === 'guide') { t = "M'aider à choisir"; f = () => dire(C.clic('choisir'), "Aidez-moi à choisir"); }
    else if (k === 'muet') { if (!muette) basculer(); return null; }
    else if (k === 'partager') { t = 'Envoyer la page'; const x = 'Regarde NEBULA Agency : des sites en 3D pour les commerces, avec tous les prix.', l = 'https://www.nebula-agency.online/'; if (navigator.share) f = () => navigator.share({ title: 'NEBULA Agency', text: x, url: l }).catch(() => { }); else u = 'https://wa.me/?text=' + encodeURIComponent(x + ' ' + l); }
    else if (k === 'wa') { t = 'Écrire sur WhatsApp'; c = 'vert'; u = wa(); }
    else if (k === 'lettre') { t = 'Ouvrir Ma lettre à…'; u = 'https://malettre.nebula-agency.online/'; } else if (k === 'partenaire') { t = 'Devenir partenaire'; u = 'https://partenaires.nebula-agency.online/devenir'; }
    else if (k === 'lien' && K.srv[id]?.lien) { t = 'Ouvrir ' + K.srv[id].lien[0]; u = K.srv[id].lien[1]; } else if (k === 'real' && K.real[id]) { u = K.real[id]; t = 'Ouvrir ' + ($(`.tel[href="${u}"] b`)?.textContent || 'cet exemple'); } else return null;
    const b = el(u ? 'a' : 'button', 'geste ' + c); b.innerHTML = '<span></span>' + (u ? FL : ''); b.firstChild.textContent = t; if (u) { b.href = u; b.target = '_blank'; b.rel = 'noopener'; } else { b.type = 'button'; b.onclick = f; } return b; }
  const propre = t => t.replace(/(\d) (?=\d{3}\b|F\b)/g, '$1\u202f').replace(/\u202fF\b/g, '\u00a0F').replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/'/g, '’');
  const phrases = (r, h) => r.dit.forEach((i, j) => { const s = el('span', '', propre(texteDe(i))); s.dataset.p = j; h.append(s, ' '); });
  const bas = () => fil.scrollTo({ top: fil.scrollHeight, behavior: 'smooth' });
  function mettre(r) { puces.replaceChildren(...r.puces.map(p => { const b = el('button', r.guide ? 'large' : '', p.e); b.type = 'button'; b.onclick = () => { const x = C.clic(p.id); if (x) { demandes++; note('u', p.e); suivre(dire(x, p.e)); } }; return b; })); puces.scrollLeft = 0; puces.classList.toggle('guide', !!r.guide); }
  // ce qui s'est dit, pour que le serveur suive la conversation ; et ce qu'il vend, dit avec ses mots
  const tours = []; let vendu = '', demandes = 0, libres = +(lire(sessionStorage, 'nebula-libres') || 0), pat = 0; const note = (r, t) => { tours.push({ r, t: t.slice(0, 320) }); if (tours.length > 12) tours.shift(); };
  const metier = t => { const m = t.match(/(?:je vends?|on vend|nous vendons|je fais|je fabrique|je crée|j['’ ]ai une?|je tiens une?|je gère une?)\s+(?:des |du |de la |de l['’]|un |une |les |mes )?([^.,!?;]{3,60})/i); if (m) { const x = m[1].split(/\s+(?:et (?:je|on|c)|mais|parce|car|alors|donc|à|au|depuis|pour)\s/i)[0].trim(); if (x.length > 2 && !/argent|question|besoin|doute|site|facebook|pas |rien/i.test(x)) vendu = x[0].toUpperCase() + x.slice(1); } };
  async function demander(t) {
    derniere = t; metier(t); const moi = ++demandes, r = C.repondre(t); note('u', t); if (r.sur >= SEUIL || r.ouvre || libres >= 60) return dire(r, t);
    taire(); for (const v of fil.querySelectorAll('.gestes-c')) v.classList.add('passe'); const h = el('div', 'elle pense'), p = el('p'); p.innerHTML = '<i></i><i></i><i></i>'; h.append(p); fil.append(el('p', 'moi', t), h); puces.replaceChildren(); bas();
    let attente = Promise.resolve(); const pa = setTimeout(() => { attente = parler([K.patience[pat++ % K.patience.length]], el('p')); }, 350), l = await libre(t, r); clearTimeout(pa); if (moi !== demandes || !ouvert) { h.remove(); return false; }
    await Promise.race([attente, new Promise(f => setTimeout(f, 1600))]); if (moi !== demandes || !ouvert) { h.remove(); return false; } h.remove(); return dire(l || r); }
  async function libre(t, r) { libres++; noter(sessionStorage, 'nebula-libres', libres); const stop = new AbortController(), g = setTimeout(() => stop.abort(), 12000);
    try { const x = await fetch('/api/karaba', { method: 'POST', signal: stop.signal, body: JSON.stringify({ q: t, fil: tours.slice(-7, -1), piste: r.sur > .3 ? C.texte(r) : '', vend: vendu }) }); if (!x.ok) return null; const j = await x.json(); if (!j.dit?.length) return null; const o = j.offre, fin = j.dit[j.dit.length - 1].t; if (o && /\?\s*$/.test(fin)) C.retenir(o);
      const act = o ? ['commander:' + o, 'monde:' + o] : ['prix', 'realisations', 'wa'].includes(j.geste) ? [j.geste] : [], P = o ? [['Son prix ?', `s:${o}:prix`], ["C'est prêt quand ?", `s:${o}:delai`], ['Voir un exemple', `s:${o}:exemple`]] : [[K.etiq.choisir, 'choisir'], [K.etiq.prix_tous, 'prix_tous']]; return { quoi: 'libre', dit: j.dit, act, puces: P.map(([e, id]) => ({ e, id })) }; } catch { return null; } finally { clearTimeout(g); } }
  function dire(r, demande) { note('a', r.dit.map(texteDe).join(' '));
    if (demande) { fil.append(el('p', 'moi', demande)); } const h = el('div', 'elle'), t = el('p'); phrases(r, t); h.append(t); const A = r.act.map(action).filter(Boolean); if (A.length) { const g = el('div', 'gestes-c'); g.append(...A); h.append(g); }
    for (const v of fil.querySelectorAll('.gestes-c')) v.classList.add('passe'); fil.append(h); while (fil.childElementCount > 40) fil.firstChild.remove(); mettre(r); requestAnimationFrame(() => { const d = h.previousElementSibling || h; fil.scrollTo({ top: Math.min(fil.scrollHeight, (demande ? d : h).offsetTop - 10), behavior: 'smooth' }); });
    const v = parler(r.dit, t); if (r.ouvre) { vocal = false; setTimeout(() => { fermer(false, true); commander(r.ouvre.includes(':') ? [r.ouvre.split(':')[1]] : [], vendu); }, 900); } return v; }

  // ---- LE PANNEAU
  function ouvrir(r, demande) { cacher(); if (!ouvert) { ouvert = true; P.hidden = false; lanceur.setAttribute('aria-expanded', 'true'); corps.classList.add('cause'); son.jouer('ouvre'); requestAnimationFrame(() => P.classList.add('la')); } if (r) { if (demande) note('u', demande); dire(r, demande); } else if (!fil.childElementCount) dire(C.vient(lire(localStorage, 'nebula-conseil') ? 'retour' : 'accueil')); else bas(); noter(localStorage, 'nebula-conseil', '1'); if (!tel.matches) champ.focus({ preventScroll: true }); }
  function fermer(rendre = true, voix = false) { if (!ouvert) return; ouvert = false; vocal = false; demandes++; if (!voix) taire(); ecoute.arreter(); champ.blur(); P.classList.remove('la'); corps.classList.remove('cause'); lanceur.setAttribute('aria-expanded', 'false'); setTimeout(() => { if (!ouvert) P.hidden = true; }, 340); if (rendre) lanceur.focus({ preventScroll: true }); derniereFois = performance.now(); }
  function basculer() { muette = !muette; noter(localStorage, 'nebula-voix', muette ? 'non' : 'oui'); peindre(); if (muette) taire(); }
  function peindre() { bVoix.setAttribute('aria-pressed', String(!muette)); bVoix.setAttribute('aria-label', muette ? 'Remettre sa voix' : 'Couper sa voix'); bVoix.classList.toggle('coupee', muette); }
  peindre(); bVoix.onclick = basculer; $('.fermer', P).onclick = () => fermer();
  lanceur.onclick = () => (ouvert ? fermer() : ouvrir());
  addEventListener('keydown', e => { if (e.key === 'Escape' && ouvert && !$('dialog[open]')) fermer(); });
  F.onsubmit = e => { e.preventDefault(); const t = champ.value.trim().slice(0, 300); if (!t) { champ.focus(); return; } champ.value = ''; ecrit(); son.jouer('envoi'); vocal = false; demander(t); if (tel.matches) champ.blur(); };
  const ecrit = () => P.classList.toggle('ecrit', !!champ.value.trim()); champ.addEventListener('input', ecrit); ecrit();
  // le clavier du téléphone recouvre le bas de l'écran : le panneau remonte d'autant
  if (window.visualViewport) { const v = window.visualViewport, place = () => { const k = Math.max(0, innerHeight - v.height - v.offsetTop); P.style.setProperty('--clavier', (k > 60 && v.scale < 1.1 ? k : 0) + 'px'); P.style.setProperty('--libre', v.height + 'px'); }; v.addEventListener('resize', place); v.addEventListener('scroll', place); place(); }

  // ---- LA CONVERSATION À VOIX HAUTE : on touche le micro une fois, on parle, elle répond, elle réécoute ; un silence ou « c'est tout » l'arrête
  let vocal = false; const barres = [...zone.querySelectorAll('.vagues i')], ecoute = ouirDire({ son, v: N.v, choisir: L => L.map((t, i) => [t, C.clarte(t) - i * .12]).sort((a, b) => b[1] - a[1])[0][0],
    niveau: n => { corps.style.setProperty('--voix', (n * .8).toFixed(3)); barres.forEach((b, i) => { b.style.transform = `scaleY(${(.14 + n * (1 - Math.abs(i - 4) * .16) * (.65 + .35 * Math.sin(performance.now() / 90 + i * 1.7))).toFixed(3)})`; }); }, mots: t => { entendu.textContent = t; }, etat: e => { P.classList.toggle('reflechit', e === 'cherche'); if (e === 'pret') { entendu.textContent = 'Je vous écoute'; son.jouer('inter'); } else if (e === 'cherche') entendu.textContent = 'Je comprends…'; else if (e === 'ouvre') entendu.textContent = 'J’ouvre le micro…'; } });
  const FINI = /^(stop|arr[êe]te[zr]?|c['’ ]?est tout|merci c['’ ]?est tout|c['’ ]?est bon merci|au revoir|termin[ée]|rien|laisse[rz]?)[ .!]*$/i;
  async function ecouter(seule = false) {
    if (ecoute.occupee) { ecoute.finir(); return; } taire(); demandes++; vocal = true; P.classList.add('entend'); zone.hidden = false; discret.hidden = !!lire(localStorage, 'nebula-micro'); champ.blur(); son.baisser('silence');
    const t = await ecoute.entendre(); P.classList.remove('entend', 'reflechit'); zone.hidden = true; corps.style.removeProperty('--voix'); son.baisser(false); if (!ouvert) return;
    if (t === null) { vocal = false; bMicro.hidden = !ecoute.possible; dire({ quoi: 'micro', dit: [{ t: ecoute.refus ? 'Le micro est fermé pour ce site. Ouvrez-le dans les réglages du navigateur, ou écrivez-moi : je réponds pareil.' : 'Ici, le micro ne marche pas. Écrivez-moi, ou touchez le micro de votre clavier.', s: '' }], act: [], puces: [] }); return; }
    if (!t) { vocal = false; if (!seule) dire({ quoi: 'silence', dit: K.oreille.rien, act: [], puces: [] }); return; }
    noter(localStorage, 'nebula-micro', '1'); discret.hidden = true; if (FINI.test(t.trim())) { vocal = false; fil.append(el('p', 'moi', t)); dire({ quoi: 'fin', dit: K.oreille.fin, act: ['wa'], puces: [] }); return; }
    son.jouer('envoi'); suivre(demander(t)); }
  async function suivre(p) { const bout = await p; if (vocal && ouvert && bout && !$('dialog[open]') && !document.hidden) { await new Promise(f => setTimeout(f, muette || !son.voulu ? 1800 : 220)); if (vocal && ouvert && !ecoute.occupee) ecouter(true); } }
  if (ecoute.possible) bMicro.hidden = false; else P.classList.add('muet'); bMicro.onclick = () => ecouter(); $('.stop', zone).onclick = () => { vocal = false; ecoute.arreter(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && ecoute.occupee) { vocal = false; ecoute.arreter(); } });

  // ---- ELLE VIENT D'ELLE-MÊME : trois fois au plus par visite, jamais deux fois au même endroit, et « × » la fait taire pour la visite
  let fois = +(lire(sessionStorage, 'nebula-mots') || 0), fini = lire(sessionStorage, 'nebula-tue') === '1', derniereFois = -1e9, ici = '', depuis = 0, retrait = 0; const dits = new Set(), texteMot = $('p', mot), pucesMot = $('.puces', mot);
  function cacher() { if (mot.hidden) return; clearTimeout(retrait); mot.classList.remove('la'); setTimeout(() => { if (!mot.classList.contains('la')) mot.hidden = true; }, 340); }
  let lieuMot = ''; const lieu = () => corps.dataset.dalle || 'm' + (+corps.dataset.monde || 0);      // sa bulle parle d'un endroit : on le quitte, elle se retire
  function venir(ou, id) { const cle = id || ou; if (fini || ouvert || fois >= 3 || dits.has(cle) || !mot.hidden || $('dialog[open]') || document.hidden) return; dits.add(cle); fois++; lieuMot = lieu(); noter(sessionStorage, 'nebula-mots', fois); derniereFois = performance.now(); const r = C.vient(ou, id);
    texteMot.replaceChildren(); phrases(r, texteMot); pucesMot.replaceChildren(...r.puces.slice(0, tel.matches ? 3 : 2).map(p => { const b = el('button', '', p.e); b.type = 'button'; b.onclick = () => { fil.childElementCount || dire0(r); const x = C.clic(p.id); ouvrir(x, p.e); }; return b; })); if (ecoute.possible) { const b = el('button', 'parler'); b.type = 'button'; b.innerHTML = bMicro.innerHTML + '<span>Lui parler</span>'; b.onclick = () => { fil.childElementCount || dire0(r); mettre(r); ouvrir2(); ecouter(); }; pucesMot.prepend(b); } texteMot.onclick = () => { fil.childElementCount || dire0(r); mettre(r); ouvrir2(); };
    mot.hidden = false; son.jouer('bulle'); requestAnimationFrame(() => mot.classList.add('la')); const m = jeton; parler(r.dit, texteMot).then(() => { }); clearTimeout(retrait); retrait = setTimeout(() => { cacher(); if (!ouvert && jeton <= m + 2) taire(); }, 16000); }
  const dire0 = r => { if (!r.dit.length) return; const h = el('div', 'elle'), t = el('p'); phrases(r, t); h.append(t); fil.append(h); note('a', r.dit.map(texteDe).join(' ')); }, ouvrir2 = () => { ouvrir(null); };
  $('.fermer', mot).onclick = () => { cacher(); taire(); fini = true; noter(sessionStorage, 'nebula-tue', '1'); };
  const debut = performance.now(); setInterval(() => { if (document.hidden) return; const d = corps.dataset.dalle || '', m = +corps.dataset.monde || 0, l = d || 'm' + m, t = performance.now(); if (!mot.hidden && l !== lieuMot && t - derniereFois > 900) { cacher(); taire(); } if (l !== ici) { ici = l; depuis = t; return; }
    const reste = t - depuis; if (!fois && derniereFois < 0 && t - debut > 3200 && reste > 2500) return lire(localStorage, 'nebula-conseil') ? venir('retour') : d ? 0 : m ? venir('mondes', N.s[m - 1].id) : venir('accueil');
    if (t - derniereFois < 24000) return; if (d === 'prix' && reste > 7000) venir('prix'); else if (!d && m && reste > 9000) venir('mondes', N.s[m - 1].id); }, 500);

  return { ouvrir, fermer, taire, choisir: () => ouvrir(C.clic('choisir')), ecouter, etat: () => ({ ouvert, vocal, ecoute: ecoute.occupee, vendu, fois, fini, muette, parle: corps.classList.contains('parle') }), demander: t => { if (!ouvert) { fil.childElementCount || dire0({ dit: [] }); ouvrir(null); } return demander(t); }, venir };
}
