// La page : commande, conseils, réalisations qui défilent de côté, musique. La 3D arrive après le premier écran.
import { ambiance } from './son.js'; import { commande } from './commande.js';
const charge = k => window.CHARGE?.(k) || Promise.resolve(); charge(.36);      // l'écran de chargement avance pour de vrai
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], N = window.NEBULA, html = document.documentElement, corps = document.body;
const nb = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u202f') + '\u00a0F', tel = matchMedia('(max-width:899px)'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
const son = ambiance({ musique: 'assets/son/nebula.mp3?v=' + N.v, bruits: 'assets/son/fx.mp3?v=' + N.v, ton: b => (b.matches('.ligne') ? '' : b.matches('.rail a,.barre nav a,.voix,summary') ? 'inter' : b.id === 'envoyer' ? '' : b.closest('form') && b.type === 'submit' ? '' : 'toucher'), volume: tel.matches ? .6 : .5, couleur: '#fff', fond: '#0e1423', place: '', apres: charge(0) });
$('.barre').insertBefore(son.bouton, $('#ouvrir'));
// ---- les avantages : quatre onglets par service. La 3D les fait avancer, le doigt les choisit, et ils marchent aussi sans elle
const AVS = $$('.etape').map(s => { const c = $('.avs', s); return c && { c, k: 1, main: false, b: $$('[role=tab]', c), p: $$('[role=tabpanel]', c) }; });
const montrer = (i, k, main) => { const a = AVS[i]; if (!a) return; a.k = k; if (main) a.main = true; a.c.classList.toggle('tourne', !a.main); a.b.forEach((b, j) => { const o = j === k - 1; b.setAttribute('aria-selected', o); b.tabIndex = o ? 0 : -1; a.p[j].toggleAttribute('aria-hidden', !o); if (!o) a.p[j].setAttribute('aria-hidden', 'true'); }); if (main) voyage?.reveiller(); };
window.AVANTAGES = { lire: i => AVS[i], suivant: i => montrer(i, AVS[i].k % 4 + 1), choisir: (i, k) => montrer(i, k, true), debut: i => { if (AVS[i]) { AVS[i].main = false; montrer(i, 1); } } };
AVS.forEach((a, i) => a?.b.forEach((b, j) => { b.addEventListener('click', () => montrer(i, j + 1, true)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: 3 }[e.key]; if (!d) return; e.preventDefault(); const k = (j + d) % 4; montrer(i, k + 1, true); a.b[k].focus(); }); }));
// ---- la commande : une seule liste, reprise partout, puis le questionnaire (commande.js, questions.js)
const C = $('#commande'), Q = commande({ N, son, nb, tel, calme, ouvrir }), { pris } = Q;
function ouvrir(d) { d.showModal(); d.scrollTop = 0; corps.classList.add('fige'); }
for (const d of $$('dialog')) d.addEventListener('close', () => { if ($('dialog[open]')) return; corps.classList.remove('fige'); voyage?.reveiller(); });
document.addEventListener('click', e => {
  const s = e.target.closest('[data-savoir]'); if (s) { const d = $('#savoir-' + s.dataset.savoir); ouvrir(d); $('.lire', d).scrollTop = 0; return; }
  const p = e.target.closest('[data-prendre]'); if (p) { const id = p.dataset.prendre; p.closest('dialog')?.close(); if (p.classList.contains('ligne')) { pris.has(id) ? pris.delete(id) : pris.add(id); son.jouer('prendre'); Q.peindre(); Q.garder(); } else { pris.add(id); Q.peindre(); Q.garder(); Q.entrer(); } return; }
  const f = e.target.closest('.fermer'); if (f) { f.closest('dialog')?.close(); return; }
  if (e.target.nodeName === 'DIALOG') { e.target.close(); return; }
  const m = e.target.closest('a[data-monde]'); if (m) { e.preventDefault(); aller(+m.dataset.monde); return; }
  const a = e.target.closest('a[href^="#"]'); if (a) { const c = $(a.getAttribute('href')); if (!c) return; e.preventDefault(); c.dataset.i !== undefined ? aller(+c.dataset.i) : c.scrollIntoView({ behavior: calme ? 'auto' : 'smooth' }); history.replaceState(null, '', a.getAttribute('href')); }
});
$('#ouvrir').onclick = $('#composer').onclick = () => Q.entrer(); $('#guide').onclick = () => conseil().then(c => c.choisir()).catch(() => $('#prix').scrollIntoView());
function marquer(i) { corps.dataset.monde = i; for (const a of $$('.rail a')) a.dataset.monde === String(i) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); entete(); }
let voyage = null; const etapes = $$('.etape');
function aller(i) { if (voyage) return voyage.aller(i); etapes[i].scrollIntoView({ behavior: 'auto' }); }
// ---- Karaba, l'assistante : elle se charge après tout le reste, ou dès qu'on la touche
let venue = null; const conseil = () => venue ||= import(/* hors paquet */ new URL('./conseil.js?v=' + N.v, import.meta.url).href).then(m => m.installer({ son, N, aller, tel, commander: (ids, vend) => { ids.forEach(i => pris.add(i)); Q.dire('metier', vend); Q.peindre(); Q.garder(); Q.entrer(); } })).then(c => (window.CONSEIL = c)).catch(e => { venue = null; console.error(e); throw e; });
$('#conseillere').onclick = () => conseil().then(c => c.ouvrir()).catch(() => { }); const bientot = () => setTimeout(() => conseil().catch(() => { }), 2600); charge(0).then(bientot);
// ---- les réalisations : le doigt descend, les téléphones passent
const R = $('#realisations'), piste = $('.piste'), defile = $('.defile'), tels = $$('.tel'); let trajet = 0;
function mesurer() { if (calme) return; html.classList.toggle('glisse', !tel.matches); if (tel.matches) { defile.style.removeProperty('--trajet'); piste.style.transform = ''; pencher(-defile.scrollLeft); return; } trajet = Math.max(0, piste.scrollWidth - innerWidth); defile.style.setProperty('--trajet', trajet + 'px'); glisser(); }
function glisser() { if (tel.matches) return; const r = defile.getBoundingClientRect(); if (r.bottom < -200 || r.top > innerHeight + 200) return; const h = piste.offsetHeight, haut = parseFloat(getComputedStyle(piste).top) || 0, p = Math.min(1, Math.max(0, (haut - r.top) / Math.max(1, r.height - h))), x = -trajet * p; piste.style.transform = `translate3d(${x}px,0,0)`; pencher(x); }
function pencher(x) { for (const t of tels) { const c = t.offsetLeft + t.offsetWidth / 2 + x, k = Math.max(-1, Math.min(1, (c - innerWidth / 2) / (innerWidth * .6))); t.firstElementChild.style.setProperty('--r', (k * -20).toFixed(1) + 'deg'); } }
new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); for (const i of $$('img', R)) i.loading = 'eager'; } }, { rootMargin: '1800px' }).observe(R);
addEventListener('scroll', glisser, { passive: true }); if (!calme) defile.addEventListener('scroll', () => tel.matches && pencher(-defile.scrollLeft), { passive: true }); addEventListener('resize', mesurer); document.fonts.ready.then(mesurer); addEventListener('load', mesurer);
// ---- l'en-tête sait ce qui est dessous
const D = $$('.dalle,body>footer'); let etat = '';
function entete() { let c = null; for (const d of D) if (d.getBoundingClientRect().top < 50) c = d; const dans = !c && +corps.dataset.monde > 0, k = dans + (c ? c.id || 'pied' : ''); if (k === etat) return; etat = k; corps.dataset.dalle = c ? c.id || 'pied' : ''; $('.rail').classList.toggle('vu', dans); }
addEventListener('scroll', entete, { passive: true }); new MutationObserver(entete).observe(corps, { attributes: true, attributeFilter: ['data-monde'] });
// la version à images fixes : pas de 3D, mouvement réduit, ou en attendant que la 3D soit prête. Rien n'est définitif : dès qu'elle est prête, la 3D prend la place
let guetteur = null, bouge = 0; addEventListener('scroll', () => { bouge = performance.now(); }, { passive: true });
/** on change de version sans perdre sa place : ce qu'on lisait reste sous les yeux */
function basculer(en3d) { const L = [...etapes, ...D], k = L.find(x => x.getBoundingClientRect().bottom > innerHeight * .45) || L[0], h = k.getBoundingClientRect().top, i = etapes.indexOf(k); html.classList.toggle('en3d', en3d); mesurer(); const r = k.getBoundingClientRect(); scrollTo({ top: i === 0 ? 0 : i > 0 ? scrollY + r.top + (en3d ? r.height * .05 : 0) : scrollY + r.top - h, behavior: 'instant' }); }
const fixe = window.FIXE = () => { if (guetteur) return; guetteur = new IntersectionObserver(l => { for (const x of l) if (x.isIntersecting) marquer(x.target.dataset.i); }, { rootMargin: '-45% 0px -45% 0px' }); if (html.classList.contains('en3d')) basculer(false); else mesurer(); html.classList.remove('pret'); $('#accueil').style.setProperty('--fixe', `url(${new URL('assets/images/m-accueil' + (innerWidth < 900 ? '-t' : '') + '.webp?v=' + N.v, location.href)})`); for (const x of $$('.fiche,.embleme,.dire')) x.style.transform = x.style.opacity = ''; etapes.forEach(e => guetteur.observe(e)); document.readyState === 'complete' ? charge(1) : addEventListener('load', () => charge(1), { once: true }); };
/** la 3D est prête : si les images fixes l'avaient remplacée, on attend une seconde de calme, puis on passe de l'une à l'autre en fondu */
window.ENTRER = async () => { if (!guetteur) return; const w = t => new Promise(r => setTimeout(r, t)); while (document.hidden || $('dialog[open]') || !$('#causerie').hidden || performance.now() - bouge < 700) await w(250); html.classList.add('voile'); await w(330); guetteur.disconnect(); guetteur = null; basculer(true); setTimeout(() => html.classList.remove('voile'), 260); };
$('#toile').addEventListener('webglcontextlost', () => { voyage = window.VOYAGE = null; fixe(); });      // le téléphone a repris la carte graphique : les images prennent le relais
if (!html.classList.contains('en3d')) fixe();
if (html.hasAttribute('data-v3')) { const partir = () => import(/* hors paquet */ new URL('./voyage.js?v=' + N.v, import.meta.url).href).then(m => { charge(.6); return m.lancer({ son, N, tel, marquer }); }).then(v => { voyage = v; window.VOYAGE = v; }).catch(e => { console.error(e); fixe(); charge(1); }); requestAnimationFrame(() => setTimeout(partir, 30)); }
