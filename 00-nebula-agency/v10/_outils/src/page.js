// La page : commande, conseils, réalisations qui défilent de côté, musique. La 3D arrive après le premier écran.
import { ambiance } from './son.js';
const charge = k => window.CHARGE?.(k) || Promise.resolve(); charge(.36);      // l'écran de chargement avance pour de vrai
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], N = window.NEBULA, html = document.documentElement, corps = document.body;
const nb = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u202f') + '\u00a0F', tel = matchMedia('(max-width:899px)'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const son = ambiance({ musique: 'assets/son/nebula.mp3?v=' + N.v, bruits: 'assets/son/fx.mp3?v=' + N.v, ton: b => (b.matches('.ligne') ? '' : b.matches('.rail a,.barre nav a,.voix,summary') ? 'inter' : b.id === 'envoyer' ? '' : b.closest('form') && b.type === 'submit' ? '' : 'toucher'), volume: tel.matches ? .6 : .5, couleur: '#fff', fond: '#141b33', place: '' });
$('.barre').insertBefore(son.bouton, $('#ouvrir'));
// ---- la commande : une seule liste, reprise partout
const pris = new Set(), C = $('#commande'), cases = $$('.choix input');
const total = () => { let t = 0, des = false; for (const id of pris) { if (id === 'domaine') t += N.domaine; else { const s = N.s.find(x => x.id === id); t += s.prix; des ||= s.des; } } return [t, des]; };
const QUOI = { vitrine: 'Votre métier', evenement: 'Votre événement', 'faire-part': 'Les prénoms des mariés', portfolio: 'Votre art, votre métier', 'avis-google': 'Le nom de votre commerce' };      // la question suit ce qui est choisi
const texte = () => { const [t, des] = total(), nom = $('#c-nom').value.trim(), quoi = $('#c-metier').value.trim(), num = $('#c-tel').value.trim(), L = [...pris].map(id => id === 'domaine' ? `• un nom de domaine : ${nb(N.domaine)}` : (s => `• ${s.nom} : ${s.des ? 'dès ' : ''}${nb(s.prix)}`)(N.s.find(x => x.id === id)));
  return `Bonjour NEBULA Agency, je suis ${nom || '…'} (${quoi || '…'}).\n\nJe veux :\n${L.join('\n') || '…'}\n\nTotal : ${des ? 'dès ' : ''}${nb(t)}\n${num ? `Mon numéro : ${num}\n` : ''}\nOn commence quand ?`; };
const ecrit = () => { $('#apercu').textContent = tel.matches ? texte().replace(/\n\n/g, '\n') : texte(); };
let affiche = 0, monte = 0; function compter(t, des) { cancelAnimationFrame(monte); const d = affiche, t0 = performance.now(), pas = m => { const k = calme || !C.open ? 1 : Math.min(1, (m - t0) / 420), v = d + (t - d) * (1 - (1 - k) ** 3); affiche = v; $('#total').textContent = (des ? 'dès ' : '') + nb(k < 1 ? Math.round(v / 500) * 500 : t); if (k < 1) monte = requestAnimationFrame(pas); }; pas(t0); }
function peindre() { const [t, des] = total(); for (const c of cases) c.checked = pris.has(c.value); for (const l of $$('.ligne')) { const o = pris.has(l.dataset.prendre); l.classList.toggle('pris', o); l.setAttribute('aria-pressed', o); }
  compter(t, des); $('#moities').classList.toggle('vide', !t); $('#m1').textContent = des ? 'La moitié' : nb(t / 2); $('#m2').textContent = des ? 'Le reste' : nb(t / 2); $('#note').textContent = !t ? 'Touchez au moins un service.' : des ? 'Le prix exact se fixe ensemble. Rien n’est payé ici.' : 'Rien n’est payé ici.';
  $('#c-quoi').textContent = QUOI[[...pris].filter(x => x !== 'domaine').pop()] || 'Ce que vous vendez'; ecrit();
  const b = $('#ouvrir'); b.hidden = !pris.size; $('#combien').textContent = pris.size; $('#ecrire').hidden = !!pris.size && tel.matches; corps.classList.toggle('charge', !!pris.size); $('#composer').textContent = pris.size ? `Envoyer ma commande · ${des ? 'dès ' : ''}${nb(t)}` : 'Composer ma commande'; }
function ouvrir(d) { d.showModal(); d.scrollTop = 0; corps.classList.add('fige'); }
C.addEventListener('close', () => { corps.classList.remove('fige'); voyage?.reveiller(); });
for (const c of cases) c.addEventListener('change', () => { c.checked ? pris.add(c.value) : pris.delete(c.value); son.jouer('prendre'); $('#erreur').textContent = ''; peindre(); });
document.addEventListener('click', e => {
  const p = e.target.closest('[data-prendre]'); if (p) { const id = p.dataset.prendre; if (p.classList.contains('ligne')) { pris.has(id) ? pris.delete(id) : pris.add(id); son.jouer('prendre'); peindre(); } else { pris.add(id); peindre(); ouvrir(C); } return; }
  const f = e.target.closest('.fermer'); if (f) { f.closest('dialog')?.close(); return; }
  if (e.target.nodeName === 'DIALOG') { e.target.close(); return; }
  const m = e.target.closest('a[data-monde]'); if (m) { e.preventDefault(); aller(+m.dataset.monde); return; }
  const a = e.target.closest('a[href^="#"]'); if (a) { const c = $(a.getAttribute('href')); if (!c) return; e.preventDefault(); c.dataset.i !== undefined ? aller(+c.dataset.i) : c.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); }
});
$('#ouvrir').onclick = $('#composer').onclick = () => ouvrir(C); $('#guide').onclick = () => conseil().then(c => c.choisir()).catch(() => $('#prix').scrollIntoView());
function marquer(i) { corps.dataset.monde = i; for (const a of $$('.rail a')) a.dataset.monde === String(i) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }
let voyage = null; const etapes = $$('.etape');
function aller(i) { if (voyage) return voyage.aller(i); etapes[i].scrollIntoView({ behavior: 'auto' }); }
// le prospect part aussi au Bureau, sans jamais faire attendre WhatsApp (l'envoi survit au changement d'application)
function auBureau(d) { const u = 'https://partenaires.nebula-agency.online/api/site-lead', c = JSON.stringify(d); try { if (navigator.sendBeacon?.(u, new Blob([c], { type: 'text/plain' }))) return; } catch {} try { fetch(u, { method: 'POST', headers: { 'content-type': 'text/plain' }, body: c, keepalive: true }).catch(() => {}); } catch {} }
function manque(t, champ) { $('#erreur').textContent = t; if (t) son.jouer('toucher'); for (const x of $$('.champ input')) x.toggleAttribute('data-manque', x === champ); champ?.setAttribute('aria-invalid', 'true'); champ?.focus(); }
C.addEventListener('input', e => { if (!e.target.matches('.champ input')) return; e.target.removeAttribute('data-manque'); e.target.removeAttribute('aria-invalid'); $('#erreur').textContent = ''; ecrit(); });
$('form', C).addEventListener('submit', e => { e.preventDefault(); const nom = $('#c-nom').value.trim(), metier = $('#c-metier').value.trim(), num = $('#c-tel').value.trim();
  if (!pris.size) return manque('Touchez au moins un service.'); if (!nom) return manque('Il manque votre prénom.', $('#c-nom')); if (!metier) return manque(`Il manque : ${$('#c-quoi').textContent.toLowerCase()}.`, $('#c-metier')); manque('');
  const m = texte(); son.jouer('caisse'); if (num) auBureau({ nom, numero: num, service: [...pris].join(', '), message: m }); window.open(`https://wa.me/${N.wa}?text=${encodeURIComponent(m)}`, '_blank', 'noopener'); $('#note').textContent = 'WhatsApp s’ouvre : il ne reste qu’à appuyer sur Envoyer.'; });
peindre();
// ---- Karaba, l'assistante : elle se charge après tout le reste, ou dès qu'on la touche
let venue = null; const conseil = () => venue ||= import(/* hors paquet */ new URL('./conseil.js?v=' + N.v, import.meta.url).href).then(m => m.installer({ son, N, aller, tel, commander: (ids, vend) => { ids.forEach(i => pris.add(i)); if (vend && !$('#c-metier').value) $('#c-metier').value = vend; peindre(); if (!C.open) ouvrir(C); } })).then(c => (window.CONSEIL = c)).catch(e => { venue = null; console.error(e); throw e; });
$('#conseillere').onclick = () => conseil().then(c => c.ouvrir()).catch(() => { }); const bientot = () => setTimeout(() => conseil().catch(() => { }), 2600); charge(0).then(bientot);
// ---- le Nouvel An, compté pour de vrai
{ const d = new Date(), a = new Date(d.getFullYear() + 1, 0, 1), j = Math.ceil((a - d) / 864e5), e = $('#nouvelan'); if (e && j < 40) e.textContent = j > 1 ? `Le Nouvel An est dans ${j} jours.` : 'Le Nouvel An, c\u2019est demain.'; }
// ---- les réalisations : le doigt descend, les téléphones passent
const R = $('#realisations'), piste = $('.piste'), defile = $('.defile'), tels = $$('.tel'); let trajet = 0;
function mesurer() { if (calme) return; html.classList.toggle('glisse', !tel.matches); if (tel.matches) { defile.style.removeProperty('--trajet'); piste.style.transform = ''; pencher(-defile.scrollLeft); return; } trajet = Math.max(0, piste.scrollWidth - innerWidth); defile.style.setProperty('--trajet', trajet + 'px'); glisser(); }
function glisser() { if (tel.matches) return; const r = defile.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const h = piste.offsetHeight, haut = parseFloat(getComputedStyle(piste).top) || 0, p = Math.min(1, Math.max(0, (haut - r.top) / Math.max(1, r.height - h))), x = -trajet * p; piste.style.transform = `translate3d(${x}px,0,0)`; pencher(x); }
function pencher(x) { for (const t of tels) { const c = t.offsetLeft + t.offsetWidth / 2 + x, k = Math.max(-1, Math.min(1, (c - innerWidth / 2) / (innerWidth * .6))); t.firstElementChild.style.setProperty('--r', (k * -30).toFixed(1) + 'deg'); t.firstElementChild.style.setProperty('--z', (k * 3).toFixed(1) + 'deg'); } }
new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); for (const i of $$('img', R)) i.loading = 'eager'; } }, { rootMargin: '1800px' }).observe(R);
addEventListener('scroll', glisser, { passive: true }); if (!calme) defile.addEventListener('scroll', () => tel.matches && pencher(-defile.scrollLeft), { passive: true }); addEventListener('resize', mesurer); document.fonts.ready.then(mesurer); addEventListener('load', mesurer);
// ---- l'en-tête sait ce qui est dessous
const D = $$('.dalle,footer'); let etat = '';
function entete() { let c = null; for (const d of D) if (d.getBoundingClientRect().top < 50) c = d; const dans = !c && +corps.dataset.monde > 0, k = dans + (c ? c.id || 'pied' : ''); if (k === etat) return; etat = k; corps.dataset.dalle = c ? c.id || 'pied' : ''; $('.rail').classList.toggle('vu', dans); }
addEventListener('scroll', entete, { passive: true }); new MutationObserver(entete).observe(corps, { attributes: true, attributeFilter: ['data-monde'] });
// la version à images fixes : pas de 3D, mouvement réduit, ou réseau trop lent pour l'attendre
let posee = false; const fixe = window.FIXE = () => { if (posee) return; posee = true; html.classList.remove('en3d', 'pret'); const o = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) marquer(x.target.dataset.i); }, { rootMargin: '-45% 0px -45% 0px' }); etapes.forEach(e => o.observe(e)); mesurer(); document.readyState === 'complete' ? charge(1) : addEventListener('load', () => charge(1), { once: true }); };
if (!html.classList.contains('en3d')) fixe();
else { const partir = () => import(/* hors paquet */ new URL('./voyage.js?v=' + N.v, import.meta.url).href).then(m => { charge(.6); return m.lancer({ son, N, tel, marquer }); }).then(v => { voyage = v; window.VOYAGE = v; }).catch(e => { if (!posee) console.error(e); fixe(); charge(1); }); requestAnimationFrame(() => setTimeout(partir, 30)); }
