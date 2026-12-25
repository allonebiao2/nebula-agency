// La commande : une liste de services, puis un questionnaire en petits écrans, puis un message WhatsApp déjà écrit.
import { ECRANS, lire, pose } from './questions.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const OU = 'nebula:commande', JOUR = 864e5, net = t => String(t).replace(/\s+/g, ' ').trim();

export function commande({ N, son, nb, tel, calme, ouvrir }) {
  const C = $('#commande'), F = $('form', C), zone = $('#demandes'), choix = $('.choix', C), pris = new Set(), R = {}; let ici = 0, loin = 0, vue = [];
  // ---- le brouillon reste sur l'appareil de la personne, une semaine : on ne remplit pas deux fois
  try { const b = JSON.parse(localStorage.getItem(OU)); if (b && Date.now() - b.t < 7 * JOUR) { b.pris.forEach(i => pris.add(i)); Object.assign(R, b.r); } else localStorage.removeItem(OU); } catch { }
  let t0 = 0; const garder = (age = 0) => { clearTimeout(t0); t0 = setTimeout(() => { try { localStorage.setItem(OU, JSON.stringify({ t: Date.now() - age, pris: [...pris], r: R })); } catch { } }, 250); };
  // ---- le prix
  const total = () => { let t = 0, des = false; for (const id of pris) { if (id === 'domaine') t += N.domaine; else { const s = N.s.find(x => x.id === id); if (!s) { pris.delete(id); continue; } t += s.prix; des ||= s.des; } } return [t, des]; };
  let affiche = 0, monte = 0; function compter(t, des) { cancelAnimationFrame(monte); const d = affiche, t0 = performance.now(), pas = m => { const k = calme || !C.open ? 1 : Math.min(1, (m - t0) / 420), v = d + (t - d) * (1 - (1 - k) ** 3); affiche = v; $('#total').textContent = (des ? 'dès ' : '') + nb(k < 1 ? Math.round(v / 500) * 500 : t); if (k < 1) monte = requestAnimationFrame(pas); }; pas(t0); }
  // ---- ce qui est rempli
  const vals = q => { const v = R[q.id]; if (q.genre === 'plus' || q.genre === 'un') { const o = lire(q.o, pris).map(x => x.replace(/^!/, '')); return (Array.isArray(v) ? v : []).filter(x => o.includes(x)); } return net(typeof v === 'string' ? v : ''); };
  const defaut = q => { const v = vals(q); if (!v.length) return q.libre ? '' : q.genre === 'un' ? 'Touchez une réponse.' : q.genre === 'plus' ? 'Touchez au moins une réponse.' : 'Écrivez votre réponse.'; return q.faux?.(v) || ''; };
  const ecrans = () => ECRANS.map((e, i) => ({ ...e, nom: lire(e.nom, pris), titre: lire(e.titre, pris), i, q: pose(e, pris) })).filter(e => !pris.size || !e.i || e.i === ECRANS.length - 1 || e.q.length);
  const texte = () => { const [t, des] = total(), v = id => { const q = vue.flatMap(e => e.q).find(q => q.id === id); return q ? vals(q) : ''; }, d = [];
    d.push('*NOUVELLE COMMANDE · NEBULA AGENCY*', '', `Bonjour, je suis ${v('nom') || '…'}${v('ville') ? ', à ' + v('ville') : ''}.`); v('tel') && d.push(`WhatsApp : ${v('tel')}`); v('commerce') && d.push(`Mon commerce : ${v('commerce')}`); v('metier') && d.push(`Je vends : ${v('metier')}`.replace('Je vends', pris.has('catalogue') || pris.has('boutique') || !(pris.has('vitrine') || pris.has('portfolio')) ? 'Je vends' : 'Mon métier')); v('fete') && d.push(`Mon événement : ${v('fete')}`); v('maries') && d.push(`Les mariés : ${v('maries')}`); v('genre').length && d.push(`Genre : ${v('genre')[0]}`);
    d.push('', '*JE COMMANDE*', ...[...pris].map(id => id === 'domaine' ? `• un nom de domaine : ${nb(N.domaine)}` : (s => `• ${s.nom} : ${s.des ? 'dès ' : ''}${nb(s.prix)}`)(N.s.find(x => x.id === id))), `Total : ${des ? 'dès ' : ''}${nb(t)}`);
    for (const e of vue) { if (!e.m) continue; const L = e.q.map(q => [lire(q.m, pris), vals(q)]).filter(x => x[1].length).map(([m, r]) => `• ${m} : ${Array.isArray(r) ? r.join(' · ') : r}`); L.length && d.push('', `*${e.m}*`, ...L); }
    return [...d, '', 'On commence quand ?'].join('\n'); };
  // ---- l'écran
  const el = (n, c, t) => { const x = document.createElement(n); if (c) x.className = c; if (t) x.textContent = t; return x; };
  const TEINTES = q => q.teintes || {};
  function dessiner(q) { const id = 'c-' + q.id, t = lire(q.t, pris), v = R[q.id];
    if (q.genre === 'mot' || q.genre === 'texte') { const b = el('div', q.genre === 'mot' && !q.libre ? 'q court' : 'q'), l = el('label', '', t), x = el(q.genre === 'mot' ? 'input' : 'textarea'); l.htmlFor = id; if (q.libre) l.append(' ', el('i', '', 'facultatif')); x.id = id; x.name = q.id; x.maxLength = q.genre === 'mot' ? 120 : 400; x.value = typeof v === 'string' ? v : ''; if (q.ex) x.placeholder = lire(q.ex, pris); x.setAttribute('aria-describedby', id + '-e');
      if (q.genre === 'mot') { x.type = q.tel ? 'tel' : 'text'; x.enterKeyHint = 'next'; } else x.rows = 3; x.autocomplete = q.plein || 'off'; if (q.maj) x.autocapitalize = 'words'; b.append(l, x, Object.assign(el('p', 'oubli'), { id: id + '-e' })); b.dataset.q = q.id; return b; }
    const f = el('fieldset', 'q'), l = el('legend', '', t); if (q.libre) l.append(' ', el('i', '', 'facultatif')); else if (q.genre === 'plus') l.append(' ', el('i', '', 'plusieurs choix')); f.dataset.q = q.id; f.append(l); const g = el('div', q.teintes ? 'reps teintes' : 'reps'); const a = vals(q);
    lire(q.o, pris).forEach(o => { const seul = o[0] === '!', n = o.replace(/^!/, ''), c = el('label'), x = el('input'); x.type = q.genre === 'un' ? 'radio' : 'checkbox'; x.name = q.id; x.value = n; x.checked = a.includes(n); if (seul) x.dataset.seul = ''; c.append(x); if (TEINTES(q)[n]) { const p = el('span', 'teinte'); p.style.background = TEINTES(q)[n]; c.append(p); } c.append(el('span', '', n)); g.append(c); });
    f.append(g, el('p', 'oubli')); return f; }
  const pas = $('.jalons', C);
  function progres() { pas.replaceChildren(...vue.map((e, k) => { const li = el('li'), b = el('button'); b.type = 'button'; b.append(el('span', '', e.nom)); b.setAttribute('aria-label', `Écran ${k + 1} sur ${vue.length} : ${e.nom}`); b.classList.toggle('fait', k < ici); if (k === ici) b.setAttribute('aria-current', 'step'); b.disabled = k > loin; b.onclick = () => montrer(k); li.append(b); return li; })); }
  function montrer(k, focus = true) { vue = ecrans(); ici = Math.max(0, Math.min(vue.length - 1, k)); loin = Math.max(loin, ici); const e = vue[ici], fin = ici === vue.length - 1; progres(); $('#ou').textContent = `${ici + 1} sur ${vue.length}`; $('#ctitre').textContent = e.titre; F.dataset.ecran = fin ? 'envoi' : e.i ? 'questions' : 'choix';
    choix.hidden = !!e.i; $('.relire', C).hidden = !fin; $('#erreur').textContent = ''; for (const x of $$('.q', zone)) x.remove(); zone.append(...e.q.map(dessiner)); if (fin) $('#apercu').replaceChildren(...texte().split(/^\*(.+)\*$/m).map((x, k) => k % 2 ? el('b', '', x) : x));
    $('#avant').hidden = !ici; $('#suite').hidden = fin; $('#envoyer').hidden = !fin; $('#rouvrir').hidden = true; zone.classList.remove('entre'); void zone.offsetWidth; zone.classList.add('entre'); zone.scrollTop = 0; peindre(); if (focus && C.open) $('#ctitre').focus({ preventScroll: true }); }
  function manquent(e, dire) { if (!e.i) { if (pris.size) return 0; dire && ($('#erreur').textContent = 'Touchez au moins un service.'); return 1; } const M = e.q.filter(defaut); if (!dire) return M.length; for (const q of e.q) { const b = $(`[data-q="${q.id}"]`, zone), d = defaut(q); if (!b) continue; b.classList.toggle('manque', !!d); $('.oubli', b).textContent = d; $('input,textarea', b).toggleAttribute('aria-invalid', !!d); }
    if (M.length) { $('#erreur').textContent = M.length === 1 ? 'Il reste une réponse à donner.' : `Il reste ${M.length} réponses à donner.`; const b = $(`[data-q="${M[0].id}"]`, zone); b.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); $('input,textarea', b).focus({ preventScroll: true }); son.jouer('toucher'); } return M.length; }
  function peindre() { const [t, des] = total(); for (const c of $$('input', choix)) c.checked = pris.has(c.value); for (const l of $$('.ligne')) { const o = pris.has(l.dataset.prendre); l.classList.toggle('pris', o); l.setAttribute('aria-pressed', o); }
    compter(t, des); $('#moities').classList.toggle('vide', !t); $('#m1').textContent = des ? 'La moitié' : nb(t / 2); $('#m2').textContent = des ? 'Le reste' : nb(t / 2); $('#note').textContent = des ? 'Le prix exact se fixe ensemble. Rien n’est payé ici.' : 'Rien n’est payé ici.';
    const b = $('#ouvrir'); b.hidden = !pris.size; $('#combien').textContent = pris.size; $('#ecrire').hidden = !!pris.size && tel.matches; document.body.classList.toggle('charge', !!pris.size); $('#composer').textContent = pris.size ? `Continuer ma commande · ${des ? 'dès ' : ''}${nb(t)}` : 'Composer ma commande'; }
  // ---- les gestes
  choix.addEventListener('change', e => { const c = e.target; c.checked ? pris.add(c.value) : pris.delete(c.value); son.jouer('prendre'); $('#erreur').textContent = ''; vue = ecrans(); progres(); peindre(); garder(); });
  zone.addEventListener('input', e => { const x = e.target, b = x.closest('.q'); if (!b) return; if (x.type === 'radio' || x.type === 'checkbox') { if (x.checked && x.type === 'checkbox') for (const o of $$('input', b)) if (o !== x && ('seul' in x.dataset || 'seul' in o.dataset)) o.checked = false; R[b.dataset.q] = $$('input:checked', b).map(o => o.value); son.jouer('prendre'); } else R[b.dataset.q] = x.value;
    if (b.classList.contains('manque')) { b.classList.remove('manque'); $('.oubli', b).textContent = ''; for (const o of $$('[aria-invalid]', b)) o.removeAttribute('aria-invalid'); $('#erreur').textContent = ''; } garder(); });
  $('#avant').onclick = () => montrer(ici - 1);
  // le prospect part aussi au Bureau, sans jamais faire attendre WhatsApp (l'envoi survit au changement d'application)
  function auBureau(d) { const u = 'https://partenaires.nebula-agency.online/api/site-lead', c = JSON.stringify(d); try { if (navigator.sendBeacon?.(u, new Blob([c], { type: 'text/plain' }))) return; } catch { } try { fetch(u, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: c, keepalive: true }).catch(() => { }); } catch { } }
  F.addEventListener('submit', e => { e.preventDefault(); if (ici < vue.length - 1) { if (!manquent(vue[ici], true)) montrer(ici + 1); return; }
    const trou = vue.findIndex(x => manquent(x)); if (trou >= 0 && trou < vue.length - 1) { montrer(trou, false); manquent(vue[ici], true); return; }
    const m = texte(), u = `https://wa.me/${N.wa}?text=${encodeURIComponent(m)}`; son.jouer('caisse'); auBureau({ nom: net(R.nom), numero: net(R.tel), service: [...pris].join(', '), message: m }); window.open(u, '_blank', 'noopener'); garder(6 * JOUR);
    $('#note').textContent = 'WhatsApp s’ouvre : il ne reste qu’à appuyer sur Envoyer.'; const r = $('#rouvrir'); r.href = u; r.hidden = false; });
  // on arrive : si un service est déjà choisi, on passe tout de suite aux questions ; si on avait commencé, on reprend où on en était
  function entrer() { vue = ecrans(); if (!C.open) ouvrir(C); let k = pris.size ? vue.findIndex(e => manquent(e)) : 0; if (k < 0) k = vue.length - 1; loin = Math.max(loin, k); montrer(k); }
  peindre(); return { pris, peindre, entrer, garder, dire: (id, v) => { if (v && !R[id]) R[id] = v; } };
}
