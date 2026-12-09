/* L'UNIVERS NEBULA · passer d'un lieu 3D à un autre (2026-12-09).
   Mongazi : « quand on sort, on doit pouvoir aller dans toutes les boutiques ou salons faits par NEBULA en 3D immersif ;
   jamais vers un site, seulement vers des expériences 3D. Il s'agit là de l'univers virtuel. »
   Une question (« Voulez-vous aller dans une autre boutique ? »), les lieux disponibles, un voile d'or avec le nom du lieu,
   et l'on apparaît devant l'autre porte (chaque lieu commence sur SON trottoir).

   ⚠️ LA MÊME LISTE vit dans la boutique INA (`nebula-apercus/_socle/essais/boutique-ina/index.html`, `UNIVERS`) : un lieu de
   plus, c'est les DEUX listes à mettre à jour. Seuls des espaces 3D faits par NEBULA y entrent (lieux immersifs et visites 3D au
   défilement de Luxury Club 229), jamais un site ordinaire. */
export const UNIVERS = [
  { id: 'hillary', nom: 'Le salon HILLARY M. STYL', sous: 'Maison de couture · Cotonou', vers: 'le salon HILLARY M. STYL',
    url: 'https://salon-hillary.pages.dev/lieux/hillary-m-styl/', img: 'https://salon-hillary.pages.dev/lieux/hillary-m-styl/og.jpg' },
  { id: 'ina', nom: 'La boutique INA Luxury', sous: 'Cosmétiques · Luxury Skin Clinic, Cotonou', vers: 'la boutique INA Luxury',
    url: 'https://luxuryclub229.com/boutique-3d/', img: 'https://luxuryclub229.com/assets/images/ina-luxury/boutique-3d/porte-pc.webp' },
  // (09/12, Mongazi : « les trois univers, tu peux les garder : ce sont aussi des créations 3D, des espaces 3D »)
  { id: 'hall', nom: 'Le hall Luxury Club 229', sous: 'La verrière et ses trois univers, en 3D', vers: 'le hall Luxury Club 229',
    url: 'https://luxuryclub229.com/', img: 'https://luxuryclub229.com/assets/images/og-luxury-club-229.jpg' },
  { id: 'clinique', nom: 'La Luxury Skin Clinic', sous: 'L’institut de Mme Sabrina, en 3D', vers: 'la Luxury Skin Clinic',
    url: 'https://luxuryclub229.com/luxury-skin-clinic', img: 'https://luxuryclub229.com/assets/images/og-luxury-skin-clinic.jpg' },
  { id: 'cabinet', nom: 'Le cabinet d’harmonisation', sous: 'Facial Balancing, Genesis, en 3D', vers: 'le cabinet d’harmonisation',
    url: 'https://luxuryclub229.com/harmonisation-faciale', img: 'https://luxuryclub229.com/assets/images/og-harmonisation.jpg' },
];

const CSS = `
.univ-voile{position:fixed;inset:0;z-index:80;display:none;align-items:flex-end;justify-content:center;background:rgba(6,5,8,.42)}
.univ-voile.ouvert{display:flex}
.univ-feuille{width:100%;max-width:560px;max-height:86vh;overflow:auto;border-radius:24px 24px 0 0;padding:22px max(18px,env(safe-area-inset-right)) max(20px,env(safe-area-inset-bottom)) max(18px,env(safe-area-inset-left));
  background:linear-gradient(165deg,rgba(40,32,26,.9),rgba(14,11,9,.94));border:1px solid rgba(255,255,255,.14);border-bottom:0;box-shadow:0 -20px 60px rgba(0,0,0,.5);color:#f5eee3;
  font:15px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
.univ-feuille h3{margin:0 0 4px;font:italic 400 25px/1.15 Georgia,serif}
.univ-feuille .univ-sous{margin:0 0 14px;color:#c9bba6;font-size:13px}
.univ-lieux{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 14px}
.univ-lieu{display:flex;flex-direction:column;text-align:left;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.04);cursor:pointer;padding:0;color:#f5eee3;min-height:44px;font:inherit}
.univ-lieu img{width:100%;aspect-ratio:1.9;object-fit:cover;display:block;background:#2a2118}
.univ-lieu b{display:block;font:italic 400 16px/1.2 Georgia,serif;padding:9px 11px 2px}
.univ-lieu small{display:block;padding:0 11px 11px;color:#c9bba6;font-size:11.5px;line-height:1.3}
.univ-lieu:active{transform:scale(.98)}
.univ-rester{width:100%;min-height:48px;border-radius:24px;border:0;cursor:pointer;font:700 14px system-ui,sans-serif;color:#f5eee3;background:transparent;box-shadow:inset 0 0 0 1px rgba(245,238,227,.32)}
.univ-depart{position:fixed;inset:0;z-index:90;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity 1.3s ease;
  background:radial-gradient(75% 65% at 50% 50%,#fff4dc 0%,#ebcb90 46%,#2a1f14 100%)}
.univ-depart.part{opacity:1;pointer-events:auto}
.univ-depart p{margin:0;font:italic 400 clamp(24px,5.4vw,38px)/1.25 Georgia,serif;color:#2a1d0e;text-align:center;padding:0 24px;opacity:0;transform:translateY(12px);transition:opacity .9s .45s ease,transform .9s .45s ease}
.univ-depart small{display:block;font:600 11px system-ui;letter-spacing:.32em;color:#7a5a24;margin-bottom:14px;font-style:normal;text-transform:uppercase}
.univ-depart.part p{opacity:1;transform:none}
@media (max-width:420px){.univ-lieux{grid-template-columns:1fr}.univ-lieu{flex-direction:row;align-items:center}.univ-lieu img{width:112px;aspect-ratio:1.3;flex:none}}
@media (prefers-reduced-motion:reduce){.univ-depart,.univ-depart p{transition:none}}`;

/* ici : l'identifiant du lieu où l'on est (il ne se propose pas lui-même) ; rester : revenir dans le lieu ;
   avantDepart : couper le son, etc., au moment où le voile se lève */
export function creerUnivers({ ici, rester = null, avantDepart = null } = {}) {
  const lieux = UNIVERS.filter((l) => l.id !== ici);
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const voile = document.createElement('div'); voile.className = 'univ-voile'; voile.setAttribute('role', 'dialog'); voile.setAttribute('aria-modal', 'true');
  voile.setAttribute('aria-label', 'Aller dans un autre lieu NEBULA');
  voile.innerHTML = `<div class="univ-feuille"><h3>Voulez-vous aller dans une autre boutique&nbsp;?</h3>
    <p class="univ-sous">${lieux.length > 1 ? 'Ou dans un autre lieu en 3D. Touchez celui où vous voulez apparaître.' : 'Un autre lieu en 3D vous attend. Touchez-le pour y apparaître.'}</p>
    <div class="univ-lieux">${lieux.map((l, i) => `<button class="univ-lieu" type="button" data-i="${i}"><img src="${l.img}" alt="" loading="lazy"><span><b>${l.nom}</b><small>${l.sous}</small></span></button>`).join('')}</div>
    <button class="univ-rester" type="button">Revenir à l'intérieur</button></div>`;
  const depart = document.createElement('div'); depart.className = 'univ-depart'; depart.setAttribute('aria-hidden', 'true');
  depart.innerHTML = '<p><small>Un instant</small><span></span></p>';
  document.body.append(voile, depart);
  const fermer = () => voile.classList.remove('ouvert');
  voile.addEventListener('click', (e) => { if (e.target === voile) fermer(); });
  voile.querySelector('.univ-rester').addEventListener('click', () => { fermer(); if (rester) rester(); });
  voile.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => {
    const l = lieux[+b.dataset.i]; fermer();
    depart.querySelector('span').textContent = 'Vers ' + l.vers;
    setTimeout(() => { depart.classList.add('part'); if (avantDepart) avantDepart(); }, 250);
    setTimeout(() => { location.href = l.url; }, 2300);
  }));
  // retour arrière : la page revient telle qu'on l'a quittée, voile levé ; on le retire et l'on rouvre le choix
  addEventListener('pageshow', (e) => { if (e.persisted && depart.classList.contains('part')) { depart.classList.remove('part'); voile.classList.add('ouvert'); } });
  return { lieux, ouvrir: () => { if (lieux.length) voile.classList.add('ouvert'); }, fermer, estOuvert: () => voile.classList.contains('ouvert') };
}
