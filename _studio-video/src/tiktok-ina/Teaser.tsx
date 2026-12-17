/**
 * TEASER TIKTOK · la boutique 3D INA · « LE TEST DE MINUIT » (2026-12-17, compte NEBULA).
 *
 * L'IDÉE QUI NE RESSEMBLE À RIEN D'AUTRE : une rue de Cotonou à minuit dont les rideaux métalliques claquent un à un.
 * Une seule boutique reste allumée, et sa porte est un téléphone. La mission tient sur un TICKET DE CAISSE qui
 * s'imprime en coin d'écran (la preuve qu'on cherche : « ça vend ? »), et qui se déroule en entier au « Stop ».
 * Le souvenir du marché est dessiné au crayon. À la fin, les boutiques NEBULA s'allument, reliées par des fils de
 * lumière, puis le rideau d'une boutique nouvelle se lève : « la tienne ».
 *
 * TOUT EST VRAI :
 *  - la prise iPhone de Mongazi (17/12, 00:13:41, `iphone.mp4`) : du rayon au panier en 12,9 s, repéré image par
 *    image ; le chrono du ticket EST le temps de cette prise (il s'arrête quand elle s'arrête) ;
 *  - les plans HD de la vraie boutique (`ina-*.mp4`, tournés par `_outils/tourner_ina.py`, horloge virtuelle) ;
 *  - le message WhatsApp est celui que la boutique écrit vraiment (lu dans la page le 17/12) ;
 *  - les trois commentaires cités sont de vrais commentaires de la vidéo INA du 12/12, mot pour mot, sans nom ;
 *  - les mondes reliés sont ceux que propose la sortie de la boutique (salon d'Hillary, hall, clinique, cabinet).
 *
 * Le son est fait à part (`_outils/teaser_ina.py` → `mix-teaser.wav`, -14 LUFS) avec le MÊME minutage
 * (`minutage.json`) : on change la voix, on relance le script, l'image suit.
 * Rendu : `node _outils/rendu_morceaux.mjs tiktok-ina-teaser 150 1 public/tiktok-ina/mix-teaser.wav`
 * ⚠️ Licence Remotion : on livre le MP4, jamais le projet.
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, random, Sequence, spring, staticFile, useCurrentFrame} from 'remotion';
import {loadFont as bigShoulders} from '@remotion/google-fonts/BigShoulders';
import {loadFont as stencil} from '@remotion/google-fonts/BigShouldersStencil';
import {loadFont as spaceMono} from '@remotion/google-fonts/SpaceMono';
import {loadFont as caveatBrush} from '@remotion/google-fonts/CaveatBrush';
import {loadFont as inter} from '@remotion/google-fonts/Inter';
import M from './minutage.json';

const BIG = bigShoulders('normal', {weights: ['800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;
const STENCIL = stencil('normal', {weights: ['900'], subsets: ['latin', 'latin-ext']}).fontFamily;
const MONO = spaceMono('normal', {weights: ['400', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
const MAIN = caveatBrush('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily;
const SANS = inter('normal', {weights: ['500', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const FPS = 30;
export const L = 1080;
export const H = 1920;
export const DUREE = Math.round(M.duree * FPS);
const EV = M.ev as Record<string, number>;
const fr = (s: number) => Math.round(s * FPS);
const E = (k: string) => {
	const v = EV[k];
	if (v === undefined) throw new Error('événement inconnu : ' + k);
	return fr(v);
};
const DIR = 'tiktok-ina/';
const fichier = (src: string) => staticFile(src.includes('/') ? src : DIR + src);
const C = {nuit: '#04051a', or: '#ffcf5a', rose: '#ff8cc0', cyan: '#71e6ff', violet: '#7d5cff', blanc: '#f6f4ef', rouge: '#ff4d4d', papier: '#eceef0'};
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1, ease?: (t: number) => number) =>
	interpolate(f, [a, b], [v0, v1], {...CL, easing: ease});
const entre = (f: number, a: number, b: number) => f >= a && f < b;
const ressort = (f: number, a: number, raide = 190, amorti = 13) =>
	f < a ? 0 : spring({frame: f - a, fps: FPS, config: {stiffness: raide, damping: amorti}});
const zoomCentre = (k: number, cx = L / 2, cy = H / 2) => `translate(${cx}px, ${cy}px) scale(${k}) translate(${-cx}px, ${-cy}px)`;
/* amener le point P de l'image au point Q de l'écran, à l'échelle s (p = avancement 0..1) */
const cadre = (px: number, py: number, qx: number, qy: number, s: number, p: number) => {
	const k = 1 + (s - 1) * p, x = px + (qx - px) * p, y = py + (qy - py) * p;
	return `translate(${x - k * px}px, ${y - k * py}px) scale(${k})`;
};

/* ---------------- LE CHRONO = le temps de la prise iPhone ---------------- */
const AJOUT_SRC = 12.9; // dans la prise, le Baume Pailleté est dans le panier à 12,9 s (repéré image par image)
const R = AJOUT_SRC / (EV.petit - EV.rayons + (EV.ajoute + 0.25 - EV.ce_soir2)); // ≈ 1,23 : la prise un peu accélérée
const SRC_REPRISE = (EV.petit - EV.rayons) * R; // où la prise s'interrompt pour le souvenir
const chrono = (f: number) => {
	const t = f / FPS;
	if (t < EV.rayons) return 0;
	if (t < EV.petit) return (t - EV.rayons) * R;
	if (t < EV.ce_soir2) return SRC_REPRISE;
	return Math.min(AJOUT_SRC, SRC_REPRISE + (t - EV.ce_soir2) * R);
};
const fmt = (s: number) => `00:${(Math.floor(s * 10 + 1e-6) / 10).toFixed(1).padStart(4, '0').replace('.', ',')}`;

/* ---------------- un plan vidéo ---------------- */
const Clip: React.FC<{src: string; de: number; a: number; t0: number; rate?: number; w?: number; h?: number; oy?: number; tf?: string; filtre?: string; fond?: string}> = ({
	src, de, a, t0, rate = 1, w = L, h = H, oy, tf, filtre, fond = '#000',
}) => (
	<Sequence from={de} durationInFrames={Math.max(1, a - de)} layout="none">
		<AbsoluteFill style={{overflow: 'hidden', background: fond}}>
			<div style={{position: 'absolute', left: 0, top: 0, width: L, height: H, transform: tf, transformOrigin: '0 0', filter: filtre}}>
				<OffthreadVideo src={fichier(src)} muted trimBefore={Math.round(t0 * FPS)} playbackRate={rate}
					style={{position: 'absolute', left: (L - w) / 2, top: oy ?? (H - h) / 2, width: w, height: h}} />
			</div>
		</AbsoluteFill>
	</Sequence>
);
/* la prise iPhone (888 × 1920) couvre l'écran : 1080 × 2335, centrée */
const IW = 1080, IH = 2335;
const AJOUTER = {x: 691, y: 1597}; // le bouton « Ajouter · 9 000 F » à l'écran (prise centrée)

/* ---------------- LA RUE DE MINUIT ---------------- */
const SLOTS = [300, 736, 1172, 1608, 2044, 2480, 2916];
const MONDE_W = 3700;
const FW = 400, SIGN_Y = 900, OUV_Y = 1040, OUV_H = 630, SOL_Y = 1712;
type Front = {
	nom: string; fond: string; encre?: string; texte: string; police?: string; img?: string; contenir?: boolean; telephone?: boolean; pointille?: boolean;
	ferme: (f: number) => number; lumiere: (f: number) => number;
};

const chute = (f: number, impact: number) => lin(f, impact - 7, impact, 0, 1, Easing.in(Easing.quad));
const secousse = (f: number, impacts: number[]) => {
	let x = 0, y = 0;
	impacts.forEach((i, n) => {
		const d = f - i;
		if (d >= 0 && d < 12) {
			const a = (n === 0 ? 16 : 9) * Math.exp(-d / 3.2);
			x += Math.sin(d * 2.7) * a;
			y += Math.cos(d * 3.3) * a * 0.8;
		}
	});
	return {x, y};
};

const Rideau: React.FC<{c: number}> = ({c}) => (
	<div style={{position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', overflow: 'hidden'}}>
		<div style={{position: 'absolute', left: 0, right: 0, top: 0, height: OUV_H, transform: `translateY(${(c - 1) * OUV_H}px)`,
			background: 'repeating-linear-gradient(180deg, #6b7287 0px, #4a5064 7px, #2f3444 13px, #23273a 15px)',
			boxShadow: 'inset 0 -14px 0 #1a1d2b, inset 0 6px 18px rgba(0,0,0,.6)'}}>
			<div style={{position: 'absolute', bottom: 22, left: '50%', width: 70, height: 12, marginLeft: -35, borderRadius: 6, background: '#1b1e2c', boxShadow: '0 2px 0 #7d849a'}} />
		</div>
		<div style={{position: 'absolute', left: -6, right: -6, top: -8, height: 30, borderRadius: 14, background: 'linear-gradient(180deg,#3b4052,#151826)'}} />
	</div>
);

const Facade: React.FC<{f: number; b: Front; x: number; video?: React.ReactNode}> = ({f, b, x, video}) => {
	const c = b.ferme(f), lum = b.lumiere(f);
	const vive = b.telephone ? 1 : lum;
	return (
		<div style={{position: 'absolute', left: x - FW / 2, top: 0, width: FW, height: 2600}}>
			{[0, 1].map((r) => [0, 1, 2].map((k) => {
				const allumee = random(`${b.nom}${r}${k}`) > 0.35;
				return (
					<div key={`${r}${k}`} style={{position: 'absolute', left: 52 + k * 112, top: 470 + r * 190, width: 70, height: 110, borderRadius: 4,
						background: allumee ? `rgba(255,196,120,${0.12 + 0.78 * vive})` : '#0c0e1e', boxShadow: allumee && vive > 0.2 ? `0 0 ${30 * vive}px rgba(255,170,90,${0.5 * vive})` : 'none'}} />
				);
			}))}
			{/* l'enseigne peinte */}
			<div style={{position: 'absolute', left: 6, top: SIGN_Y, width: FW - 12, height: 110, background: b.fond, borderRadius: 6, boxSizing: 'border-box',
				border: b.pointille ? `5px dashed ${C.blanc}` : 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center',
				boxShadow: vive > 0.1 ? `0 0 ${46 * vive}px rgba(255,210,140,${0.4 * vive})` : 'none', filter: `brightness(${0.32 + 0.68 * vive})`}}>
				<div style={{fontFamily: b.police ?? STENCIL, fontWeight: 900, fontSize: b.texte.length > 16 ? 38 : 52, lineHeight: 0.95, color: b.encre ?? C.blanc,
					letterSpacing: b.telephone ? '0.18em' : '0.02em', padding: '0 14px'}}>{b.texte}</div>
			</div>
			{/* l'ouverture */}
			<div style={{position: 'absolute', left: 20, top: OUV_Y, width: FW - 40, height: OUV_H, background: '#07080f', overflow: 'hidden'}}>
				{!b.telephone ? (
					<div style={{position: 'absolute', inset: 0, opacity: lum, background: 'radial-gradient(ellipse at 50% 30%, rgba(255,190,110,.9), rgba(120,60,20,.6) 55%, #120a06 100%)'}}>
						{!b.img ? [0, 1, 2].map((k) => <div key={k} style={{position: 'absolute', left: 30, right: 30, top: 150 + k * 140, height: 8, background: 'rgba(40,20,8,.7)'}} />) : null}
					</div>
				) : null}
				{b.img ? <Img src={fichier(b.img)} style={{position: 'absolute', left: 0, width: '100%', top: b.contenir ? 60 : 0, height: b.contenir ? 'auto' : '100%',
					objectFit: 'cover', opacity: lum, boxShadow: b.contenir ? '0 10px 30px rgba(0,0,0,.6)' : undefined}} /> : null}
				{b.telephone ? video : null}
				{!b.telephone ? <Rideau c={c} /> : null}
			</div>
			{/* la lumière qui tombe sur le trottoir */}
			<div style={{position: 'absolute', left: -60, top: SOL_Y, width: FW + 120, height: 520, opacity: vive * (1 - c * 0.92),
				background: b.telephone ? 'radial-gradient(ellipse at 50% 0%, rgba(255,140,190,.55), rgba(255,140,190,0) 70%)' : 'radial-gradient(ellipse at 50% 0%, rgba(255,180,100,.45), rgba(255,180,100,0) 70%)'}} />
		</div>
	);
};

const Ciel: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: 'linear-gradient(180deg, #02030c 0%, #070926 45%, #0c0f33 70%, #05060f 100%)'}}>
		<div style={{position: 'absolute', left: -200, top: -160, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(125,92,255,.28), rgba(125,92,255,0) 65%)'}} />
		<div style={{position: 'absolute', right: -260, top: 120, width: 1000, height: 800, borderRadius: '50%', background: 'radial-gradient(circle, rgba(113,230,255,.16), rgba(113,230,255,0) 65%)'}} />
		{Array.from({length: 46}).map((_, i) => (
			<div key={i} style={{position: 'absolute', left: random(`sx${i}`) * L, top: random(`sy${i}`) * 700, width: 3, height: 3, borderRadius: 2,
				background: '#fff', opacity: 0.25 + 0.6 * Math.abs(Math.sin(f / 23 + i))}} />
		))}
	</AbsoluteFill>
);

type Cam = {cx: number; cy: number; s: number};
const Rue: React.FC<{f: number; cam: Cam; fronts: Front[]; arcs?: React.ReactNode; video?: React.ReactNode; flou?: number}> = ({f, cam, fronts, arcs, video, flou = 0}) => (
	<AbsoluteFill style={{filter: flou ? `blur(${flou}px) brightness(${1 - flou / 30})` : undefined}}>
		<Ciel f={f} />
		<div style={{position: 'absolute', left: 0, top: 0, width: MONDE_W, height: 2800, transformOrigin: '0 0',
			transform: `translate(${L / 2 - cam.s * cam.cx}px, ${H / 2 - cam.s * cam.cy}px) scale(${cam.s})`}}>
			<div style={{position: 'absolute', left: -400, top: 400, width: MONDE_W + 800, height: SOL_Y - 400, background: 'linear-gradient(180deg,#121531,#0d1026 60%,#0a0c1d)'}} />
			<div style={{position: 'absolute', left: -400, top: 380, width: MONDE_W + 800, height: 26, background: '#1b1f40'}} />
			<div style={{position: 'absolute', left: -400, top: SOL_Y, width: MONDE_W + 800, height: 44, background: '#2a2d44'}} />
			<div style={{position: 'absolute', left: -400, top: SOL_Y + 44, width: MONDE_W + 800, height: 1400, background: 'linear-gradient(180deg,#0b0c18,#06070e)'}} />
			{fronts.map((b, i) => <Facade key={i} f={f} b={b} x={SLOTS[i]} video={b.telephone ? video : undefined} />)}
			{arcs}
		</div>
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
	</AbsoluteFill>
);

/* le téléphone-porte : la vraie prise, dans un vrai cadre */
const TEL_W = 286, TEL_H = 618;
const Telephone: React.FC<{de: number; t0: number}> = ({de, t0}) => (
	<div style={{position: 'absolute', left: (FW - 40 - TEL_W) / 2, top: (OUV_H - TEL_H) / 2, width: TEL_W, height: TEL_H, borderRadius: 40, background: '#000',
		boxShadow: '0 0 0 7px #15151b, 0 0 0 9px #3a3a46, 0 0 90px 30px rgba(255,140,190,.55), 0 0 200px 60px rgba(255,200,120,.25)', overflow: 'hidden'}}>
		<Sequence from={de} layout="none">
			<OffthreadVideo src={fichier('iphone.mp4')} muted trimBefore={Math.round(t0 * FPS)} style={{width: TEL_W, height: TEL_H, objectFit: 'cover'}} />
		</Sequence>
	</div>
);

const gen = (nom: string, fond: string, texte: string, impact: number): Front => ({
	nom, fond, texte, ferme: (f) => chute(f, impact), lumiere: (f) => 1 - lin(f, impact - 2, impact + 1),
});
const mur = (nom: string): Front => ({nom, fond: '#1c2033', texte: '', ferme: () => 1, lumiere: () => 0});
const ouvert = (nom: string, fond: string, encre: string, texte: string, img?: string, contenir = false): Front => ({
	nom, fond, encre, texte, img, contenir, police: BIG, ferme: () => 0, lumiere: () => 1,
});

/* ---------------- LE TICKET DE MINUIT ---------------- */
type Ligne = {t: number; txt: string; gras?: boolean; chrono?: boolean; total?: boolean; trait?: boolean};
const LIGNES: Ligne[] = [
	{t: EV.test, txt: 'NEBULA · TICKET DE MINUIT', gras: true},
	{t: EV.test + 0.2, txt: '17/12/2026         00:13'},
	{t: EV.test + 0.4, txt: 'luxuryclub229.com'},
	{t: EV.mission + 0.1, txt: 'MISSION   cadeau de maman', gras: true, trait: true},
	{t: EV.chrono, txt: 'CHRONO', chrono: true},
	{t: EV.pas_appli, txt: 'appli à installer      0'},
	{t: EV.entre, txt: 'entrée boutique      oui'},
	{t: EV.ecrit, txt: 'Baume Pailleté   9 000 F'},
	{t: EV.ajoute + 0.3, txt: 'dans le panier       oui'},
	{t: EV.whatsapp + 0.7, txt: 'WhatsApp : message écrit'},
	{t: EV.stop, txt: 'RAYON → PANIER    12,9 s', gras: true, total: true, trait: true},
];
const DENTS = 'polygon(0 6px, 4% 0, 8% 6px, 12% 0, 16% 6px, 20% 0, 24% 6px, 28% 0, 32% 6px, 36% 0, 40% 6px, 44% 0, 48% 6px, 52% 0, 56% 6px, 60% 0, 64% 6px, 68% 0, 72% 6px, 76% 0, 80% 6px, 84% 0, 88% 6px, 92% 0, 96% 6px, 100% 0, 100% calc(100% - 6px), 96% 100%, 92% calc(100% - 6px), 88% 100%, 84% calc(100% - 6px), 80% 100%, 76% calc(100% - 6px), 72% 100%, 68% calc(100% - 6px), 64% 100%, 60% calc(100% - 6px), 56% 100%, 52% calc(100% - 6px), 48% 100%, 44% calc(100% - 6px), 40% 100%, 36% calc(100% - 6px), 32% 100%, 28% calc(100% - 6px), 24% 100%, 20% calc(100% - 6px), 16% 100%, 12% calc(100% - 6px), 8% 100%, 4% calc(100% - 6px), 0 100%)';
const enMarche = (f: number) => {
	const t = f / FPS;
	return t >= EV.rayons && t < EV.ajoute + 0.25 && !(t >= EV.petit && t < EV.ce_soir2);
};
/* le coin d'écran : le chrono en gros, et les dernières lignes qui s'impriment */
const TicketCoin: React.FC<{f: number}> = ({f}) => {
	const t = f / FPS;
	const vis = LIGNES.filter((l) => t >= l.t && !l.chrono && l !== LIGNES[0]);
	const der = vis.slice(-2);
	const marche = enMarche(f);
	const etat = t < EV.chrono ? '' : t < EV.rayons ? 'PRÊT' : marche ? (f % 20 < 12 ? '●' : '') : t >= EV.ajoute ? 'STOP' : 'PAUSE';
	return (
		<div style={{width: 268, background: C.papier, padding: '16px 18px 18px', fontFamily: MONO, color: '#18181d', clipPath: DENTS, boxShadow: '0 14px 30px rgba(0,0,0,.5)'}}>
			<div style={{fontSize: 14, fontWeight: 700, letterSpacing: '0.04em'}}>TICKET DE MINUIT</div>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 4}}>
				<span style={{fontSize: 44, fontWeight: 700, color: marche ? '#c4142e' : '#18181d', lineHeight: 1.05}}>{t < EV.chrono ? '--:--,-' : fmt(chrono(f))}</span>
				<span style={{fontSize: 15, fontWeight: 700, color: marche ? '#c4142e' : '#18181d'}}>{etat}</span>
			</div>
			<div style={{borderTop: '2px dashed #8a8a92', marginTop: 8, paddingTop: 6, minHeight: 38}}>
				{der.map((l, i) => {
					const n = Math.max(1, Math.round(l.txt.length * Math.min(1, (t - l.t) / 0.3)));
					return <div key={l.txt} style={{fontSize: 14, lineHeight: '19px', whiteSpace: 'pre', fontWeight: l.gras ? 700 : 400, opacity: i === der.length - 1 ? 1 : 0.45}}>{l.txt.slice(0, n)}</div>;
				})}
			</div>
		</div>
	);
};
/* le ticket entier, lisible */
const Ticket: React.FC<{f: number; deroule?: number}> = ({f, deroule = 1}) => {
	const t = f / FPS;
	const vis = LIGNES.filter((l) => t >= l.t);
	return (
		<div style={{clipPath: `inset(0 0 ${(1 - deroule) * 100}% 0)`, filter: 'drop-shadow(0 18px 30px rgba(0,0,0,.55))'}}>
			<div style={{width: 440, background: C.papier, padding: '22px 24px 28px', fontFamily: MONO, color: '#18181d', fontSize: 21, lineHeight: '31px', clipPath: DENTS}}>
				{vis.map((l, i) => {
					const n = Math.max(1, Math.round(l.txt.length * Math.min(1, (t - l.t) / 0.28)));
					return (
						<div key={i} style={{fontWeight: l.gras ? 700 : 400, whiteSpace: 'pre', borderTop: l.trait ? '2px dashed #8a8a92' : undefined,
							marginTop: l.trait ? 8 : 0, paddingTop: l.trait ? 8 : 0, fontSize: l.total ? 24 : 21, color: l.total ? '#b3122a' : undefined}}>
							{l.chrono ? <span>CHRONO{'   '}<span style={{fontWeight: 700, fontSize: 30}}>{fmt(chrono(f))}</span></span> : l.txt.slice(0, n)}
						</div>
					);
				})}
			</div>
		</div>
	);
};

/* ---------------- LES SOUS-TITRES, mot à mot ---------------- */
type Mot = {m: string; d: number; f: number};
type Groupe = {de: number; a: number; mots: Mot[]};
const GROUPES = M.groupes as Groupe[];
const Sous: React.FC<{f: number; y: number; style: 'gros' | 'main' | 'titre'; taille?: number}> = ({f, y, style, taille}) => {
	const t = f / FPS;
	let gi = -1;
	for (let i = 0; i < GROUPES.length; i++) if (GROUPES[i].de - 0.04 <= t) gi = i;
	if (gi < 0) return null;
	const g = GROUPES[gi];
	const fin = Math.min(g.a + 0.45, gi + 1 < GROUPES.length ? GROUPES[gi + 1].de - 0.04 : 1e9);
	if (t > fin) return null;
	const sz = taille ?? (style === 'titre' ? 128 : style === 'main' ? 96 : 94);
	return (
		<div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 24px',
			transform: style === 'main' ? 'rotate(-2deg)' : undefined}}>
			{g.mots.map((w, k) => {
				if (t < w.d - 0.04) return null;
				const p = ressort(f, fr(w.d) - 1, 320, 16);
				const courant = t >= w.d && t < w.f + 0.08;
				const txt = style === 'main' ? w.m.toLowerCase() : w.m.toUpperCase();
				return (
					<span key={k} style={{fontFamily: style === 'main' ? MAIN : BIG, fontWeight: style === 'main' ? 400 : 900, fontSize: sz, lineHeight: 1.02,
						color: style === 'main' ? '#3a2c20' : courant ? C.or : C.blanc, transform: `scale(${0.7 + 0.3 * p}) translateY(${(1 - p) * 26}px)`, display: 'inline-block',
						textShadow: style === 'main' ? 'none' : '0 6px 0 rgba(0,0,0,.85), 0 0 26px rgba(0,0,0,.7)', WebkitTextStroke: style === 'main' ? undefined : '3px #000',
						paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>
						{txt}
					</span>
				);
			})}
		</div>
	);
};

/* ---------------- petits objets graphiques ---------------- */
const Tampon: React.FC<{f: number; a: number; txt: string; couleur: string; x: number; y: number; rot?: number; taille?: number}> = ({f, a, txt, couleur, x, y, rot = -8, taille = 92}) => {
	if (f < a) return null;
	const p = ressort(f, a, 420, 18);
	return (
		<div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${2.2 - 1.2 * p})`, opacity: Math.min(1, p * 1.6),
			border: `8px solid ${couleur}`, color: couleur, borderRadius: 14, padding: '6px 26px', fontFamily: STENCIL, fontWeight: 900, fontSize: taille, whiteSpace: 'nowrap',
			background: 'rgba(0,0,0,.4)', boxShadow: `0 0 30px ${couleur}55`}}>
			{txt}
		</div>
	);
};
const Bulle: React.FC<{f: number; a: number; txt: string; y: number; barre: number}> = ({f, a, txt, y, barre}) => {
	if (f < a) return null;
	const p = ressort(f, a, 260, 16);
	const b = lin(f, barre, barre + 5);
	return (
		<div style={{position: 'absolute', left: 80, top: y, transform: `translateX(${(1 - p) * -600}px)`}}>
			<div style={{position: 'relative', background: '#2b2d38', color: '#f2f2f5', fontFamily: SANS, fontWeight: 700, fontSize: 50, padding: '22px 34px', borderRadius: '30px 30px 30px 6px',
				boxShadow: '0 12px 30px rgba(0,0,0,.5)'}}>
				{txt}
				<div style={{position: 'absolute', left: 16, right: 16, top: '48%', height: 10, borderRadius: 5, background: C.rouge, transform: `scaleX(${b})`, transformOrigin: 'left'}} />
			</div>
		</div>
	);
};
const Commentaire: React.FC<{f: number; a: number; txt: string; y: number; sortie: number}> = ({f, a, txt, y, sortie}) => {
	if (f < a || f > sortie + 9) return null;
	const p = ressort(f, a, 230, 17);
	const s = lin(f, sortie, sortie + 8, 0, 1, Easing.in(Easing.cubic));
	return (
		<div style={{position: 'absolute', left: 60, top: y, width: 880, display: 'flex', gap: 22, alignItems: 'center', opacity: 1 - s,
			transform: `translateX(${(1 - p) * 700 + s * -900}px) rotate(${(1 - p) * 4}deg)`, background: 'rgba(255,255,255,.96)', borderRadius: 26, padding: '22px 26px', boxShadow: '0 14px 40px rgba(0,0,0,.45)'}}>
			<div style={{width: 64, height: 64, borderRadius: 32, flexShrink: 0, background: 'linear-gradient(135deg,#c9cbd6,#8d90a0)'}} />
			<div style={{fontFamily: SANS, fontSize: 40, lineHeight: 1.25, color: '#1a1b22', fontWeight: 500}}>{txt}</div>
		</div>
	);
};
const Cercle: React.FC<{f: number; a: number; cx: number; cy: number; rx: number; ry: number; couleur?: string}> = ({f, a, cx, cy, rx, ry, couleur = C.or}) => {
	if (f < a) return null;
	const p = lin(f, a, a + 9, 0, 1, Easing.out(Easing.cubic));
	return (
		<svg width={L} height={H} style={{position: 'absolute', inset: 0}}>
			<ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={couleur} strokeWidth={9} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={Math.max(0, 1 - p * 1.08)}
				transform={`rotate(-4 ${cx} ${cy})`} style={{filter: `drop-shadow(0 0 12px ${couleur})`}} />
		</svg>
	);
};
const Toucher: React.FC<{f: number; a: number; x: number; y: number}> = ({f, a, x, y}) => {
	if (f < a || f > a + 14) return null;
	const p = lin(f, a, a + 14, 0, 1, Easing.out(Easing.cubic));
	return (
		<>
			<div style={{position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 40, background: 'rgba(255,255,255,.55)', transform: `scale(${1 - 0.4 * p})`, opacity: 1 - p}} />
			<div style={{position: 'absolute', left: x - 40, top: y - 40, width: 80, height: 80, borderRadius: 40, border: '6px solid #fff', transform: `scale(${1 + 2.2 * p})`, opacity: 1 - p}} />
		</>
	);
};
const Cadenas: React.FC = () => (
	<svg width={40} height={48} viewBox="0 0 40 48"><rect x={4} y={20} width={32} height={26} rx={5} fill="#1d8a4a" /><path d="M 11 21 V 14 a 9 9 0 0 1 18 0 V 21" fill="none" stroke="#1d8a4a" strokeWidth={5} /></svg>
);

/* ---------------- LE SOUVENIR, au crayon ---------------- */
const Souvenir: React.FC<{f: number}> = ({f}) => {
	const a = E('petit');
	const trait = (k: number, n = 10) => 1 - lin(f, a + 3 + k * 3, a + 3 + k * 3 + n, 0, 1, Easing.inOut(Easing.quad));
	const S = {fill: 'none', stroke: '#2c2924', strokeWidth: 6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: 1};
	const tomates: [number, number][] = [];
	([[966, 4], [912, 3], [858, 2], [804, 1]] as [number, number][]).forEach(([y, n], r) => {
		for (let i = 0; i < n; i++) tomates.push([250 + r * 33 + i * 66, y]);
	});
	const echo = E('echo');
	const recul = lin(f, echo, echo + 8, 0, 1, Easing.out(Easing.back(2)));
	const tremble = f >= echo && f < echo + 26 ? Math.sin(f * 2.1) * 9 * Math.exp(-(f - echo) / 9) : 0;
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #f1e8d3 0%, #e2d5b8 60%, #b9a782 100%)', transform: `translateX(${tremble}px)`}}>
			<svg width={L} height={H} style={{position: 'absolute', inset: 0}}>
				<defs>
					<filter id="crayon"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={5} /></filter>
					<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={1} seed={7} /><feColorMatrix values="0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0.16 0" /></filter>
				</defs>
				<rect width={L} height={H} filter="url(#grain)" />
				<g filter="url(#crayon)">
					<path d="M 140 470 L 940 470 L 960 560 L 120 560 Z" {...S} strokeDashoffset={trait(0)} />
					<path d={'M 120 560 ' + Array.from({length: 10}).map((_, i) => `Q ${162 + i * 84} 640 ${204 + i * 84} 560`).join(' ')} {...S} strokeDashoffset={trait(1, 14)} />
					{Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${226 + i * 84} 470 L ${214 + i * 86} 560`} {...S} strokeWidth={4} strokeDashoffset={trait(2 + i * 0.3, 6)} />)}
					<path d="M 150 560 L 150 1250 M 930 560 L 930 1250" {...S} strokeDashoffset={trait(3)} />
					<path d="M 170 1000 L 910 1000 L 910 1050 L 170 1050 Z M 205 1050 L 205 1250 M 875 1050 L 875 1250" {...S} strokeDashoffset={trait(4, 12)} />
					{tomates.map(([x, y], i) => <circle key={`t${i}`} cx={x} cy={y} r={31} {...S} strokeDashoffset={trait(5 + i * 0.45, 6)} />)}
					{tomates.map(([x, y], i) => <circle key={`o${i}`} cx={x + 400} cy={y} r={31} {...S} strokeDashoffset={trait(7 + i * 0.45, 6)} />)}
					<g transform={`translate(${recul * 70}, ${recul * 190}) rotate(-24 700 1330)`}>
						<path d="M 640 1320 Q 590 1250 610 1200 Q 625 1160 660 1172 Q 690 1122 720 1150 Q 752 1128 772 1170 Q 798 1182 790 1232 Q 784 1290 742 1322 M 655 1325 L 610 1560 M 742 1322 L 770 1560"
							{...S} strokeWidth={7} strokeDashoffset={trait(10, 14)} />
					</g>
				</g>
			</svg>
			{f >= echo ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1240, textAlign: 'center', fontFamily: MAIN, fontSize: 150, color: '#9e2b25', lineHeight: 1,
					transform: `rotate(-5deg) scale(${0.6 + 0.4 * ressort(f, echo, 380, 12)})`, textShadow: '0 3px 0 rgba(0,0,0,.12)'}}>
					{f >= E('echo_ne') ? 'Ne touche à rien !' : 'Hé !'}
				</div>
			) : null}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(60,40,20,.55) 100%)'}} />
		</AbsoluteFill>
	);
};

/* l'étiquette cadeau, accrochée au produit */
const Etiquette: React.FC<{f: number; a: number}> = ({f, a}) => {
	if (f < a) return null;
	const p = ressort(f, a, 150, 9);
	const balance = Math.sin((f - a) / 5) * 9 * Math.exp(-(f - a) / 22);
	return (
		<div style={{position: 'absolute', left: 470, top: 600, transformOrigin: '30px -60px', transform: `rotate(${-14 + balance}deg) scale(${p})`}}>
			<div style={{position: 'absolute', left: 28, top: -90, width: 3, height: 95, background: '#c9a46a', transform: 'rotate(18deg)'}} />
			<div style={{width: 360, height: 150, background: 'linear-gradient(135deg,#d8b98a,#c49a62)', display: 'flex', alignItems: 'center',
				justifyContent: 'center', paddingLeft: 40, fontFamily: MAIN, fontSize: 64, color: '#3b2716', boxShadow: '0 12px 30px rgba(0,0,0,.45)', clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)'}}>
				pour maman ♡
			</div>
		</div>
	);
};

/* WhatsApp s'ouvre : le message que la boutique écrit vraiment (lu dans la page le 17/12) */
const MESSAGE = 'Bonjour, je voudrais commander (boutique 3D INA Luxury) :\n• 1 × Baume Pailleté\nTotal : 9 000 F';
const Message: React.FC<{f: number; a: number}> = ({f, a}) => {
	if (f < a) return null;
	const p = ressort(f, a, 200, 20);
	const n = Math.round(MESSAGE.length * lin(f, a + 4, a + 26));
	return (
		<AbsoluteFill style={{background: `rgba(3,4,12,${0.6 * p})`}}>
			<div style={{position: 'absolute', left: 60, right: 60, top: 540, transform: `translateY(${(1 - p) * 1300}px)`, borderRadius: 40, overflow: 'hidden', background: '#ece5dd',
				boxShadow: '0 30px 80px rgba(0,0,0,.6)'}}>
				<div style={{background: '#128c5e', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 40, padding: '28px 36px', display: 'flex', alignItems: 'center', gap: 22}}>
					<div style={{width: 64, height: 64, borderRadius: 32, background: '#0d6b48', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24}}>INA</div>
					<div>INA Luxury<div style={{fontWeight: 500, fontSize: 26, opacity: 0.85}}>WhatsApp · message déjà écrit</div></div>
				</div>
				<div style={{padding: '40px 32px 34px', display: 'flex', alignItems: 'flex-end', gap: 18}}>
					<div style={{flex: 1, background: '#fff', borderRadius: 30, padding: '24px 28px', fontFamily: SANS, fontSize: 37, lineHeight: 1.35, color: '#1d1f24', whiteSpace: 'pre-wrap', minHeight: 150}}>
						{MESSAGE.slice(0, n)}
					</div>
					<div style={{width: 92, height: 92, borderRadius: 46, background: '#128c5e', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<svg width={44} height={44} viewBox="0 0 24 24"><path d="M3 20 L21 12 L3 4 L5 12 Z" fill="#fff" /></svg>
					</div>
				</div>
			</div>
		</AbsoluteFill>
	);
};

/* les fils de lumière entre les boutiques reliées */
const ARC_Y = 880;
const arc = (i: number, j: number) => {
	const x1 = SLOTS[i], x2 = SLOTS[j], h = 150 + 85 * Math.abs(i - j), cx = (x1 + x2) / 2, cy = ARC_Y - h * 2;
	return {d: `M ${x1} ${ARC_Y} Q ${cx} ${cy} ${x2} ${ARC_Y}`, p: (t: number) => ({x: (1 - t) ** 2 * x1 + 2 * (1 - t) * t * cx + t * t * x2, y: (1 - t) ** 2 * ARC_Y + 2 * (1 - t) * t * cy + t * t * ARC_Y})};
};
const PAIRES: [number, number][] = [[3, 2], [3, 4], [2, 1], [4, 5], [1, 3], [2, 4], [3, 5], [1, 4], [2, 5], [1, 5]];
const Fils: React.FC<{f: number}> = ({f}) => {
	const a = E('reliees'), b = E('nimporte'), c = E('tu_sors');
	const debut = (k: number) => (k < 4 ? a + k * 4 : b + (k - 4) * 5);
	return (
		<svg width={MONDE_W} height={2800} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
			{PAIRES.map(([i, j], k) => {
				const p = lin(f, debut(k), debut(k) + 12, 0, 1, Easing.out(Easing.cubic));
				if (p <= 0) return null;
				const col = k % 2 ? C.cyan : C.violet;
				return <path key={k} d={arc(i, j).d} fill="none" stroke={col} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray={1}
					strokeDashoffset={1 - p} opacity={0.9} style={{filter: `drop-shadow(0 0 18px ${col})`}} />;
			})}
			{PAIRES.map(([i, j], k) => {
				const d0 = debut(k) + 12;
				if (f < d0) return null;
				const q = arc(i, j).p(((f - d0) / 40 + k * 0.13) % 1);
				return <circle key={`p${k}`} cx={q.x} cy={q.y} r={15} fill="#fff" style={{filter: 'drop-shadow(0 0 14px #fff)'}} />;
			})}
			{f >= c ? (() => {
				const q = arc(3, 2).p(lin(f, c, c + 20, 0, 1, Easing.inOut(Easing.cubic)));
				return <circle cx={q.x} cy={q.y} r={36} fill={C.or} style={{filter: `drop-shadow(0 0 30px ${C.or})`}} />;
			})() : null}
		</svg>
	);
};

/* =================================================================================================== */
export const Teaser: React.FC = () => {
	const f = useCurrentFrame();

	/* ---- les plans ---- */
	const P = {
		crochetFin: E('une_fin') + 8,
		lent: E('on_ma_dit'), test: E('ce_soir'), mission: E('mission'), adresse: E('tape'), charge: E('ca_charge'), entre: E('et_jentre') - 8,
		rayonsHD: E('et_jentre') + 10, prise: E('rayons'), souvenir: E('petit'), reprise: E('ce_soir2'), wa: E('whatsapp') - 3, message: fr(EV.whatsapp + 0.68),
		stop: E('stop'), sortie: E('pas_quune'), monde: E('monde_virtuel'), rue: E('toutes2'), hillary: E('tu_entres') + 2, debat: E('alors2'), abonne: E('abonne'),
		finRue: E('prochaine'),
	};

	/* ---- la rue de l'accroche : quatre commerces de quartier, et la porte-téléphone ---- */
	const IMPACTS = [7, E('toutes'), E('cotonou'), E('fermees')];
	const porteTel: Front = {nom: 'ina', fond: '#140f0b', encre: C.or, texte: 'INA LUXURY', police: BIG, telephone: true, ferme: () => 0, lumiere: () => 1};
	const frontsCrochet: Front[] = [
		mur('m0'), gen('q', '#1d8a4a', 'QUINCAILLERIE', IMPACTS[2]), gen('a', '#1f5fbf', 'ALIMENTATION GÉNÉRALE', IMPACTS[0]), porteTel,
		gen('c', '#b8322a', 'COUTURE', IMPACTS[1]), gen('k', '#d9a417', 'COIFFURE MIXTE', IMPACTS[3]), mur('m6'),
	];
	const frontsNuit = frontsCrochet.map((b) => (b.telephone ? b : {...b, ferme: () => 1, lumiere: () => 0}));
	/* ---- la rue des mondes NEBULA, reliés ---- */
	const fin = E('tienne');
	const frontsMonde: Front[] = [
		mur('m0'),
		ouvert('cl', '#f3efe8', '#2b2620', 'LUXURY SKIN CLINIC', 'int-clinique.jpg', true),
		ouvert('hms', '#e6007e', C.blanc, 'HILLARY M. STYL', 'int-hillary.jpg'),
		ouvert('ina', '#140f0b', '#e8c37a', 'INA LUXURY', 'int-ina.jpg'),
		ouvert('hall', '#0d0d10', '#d9b36a', 'LUXURY CLUB 229', 'int-hall.jpg', true),
		ouvert('cab', '#5b3b8c', C.blanc, "CABINET D'HARMONISATION"),
		{nom: 'toi', fond: 'rgba(255,255,255,.04)', texte: 'TA BOUTIQUE ?', pointille: true, police: BIG,
			ferme: (ff) => 1 - lin(ff, fin - 18, fin + 4, 0, 1, Easing.out(Easing.cubic)), lumiere: (ff) => lin(ff, fin - 6, fin + 8)},
	];

	/* caméra de l'accroche : la rue recule pendant que les rideaux tombent, puis on plonge dans le téléphone */
	let cam: Cam = {cx: 1608, cy: 1290, s: 0.92};
	if (f < P.crochetFin) {
		const recul = lin(f, 10, E('fermees') + 4, 0.92, 0.55, Easing.inOut(Easing.quad));
		const plonge = lin(f, E('une'), P.crochetFin, 0, 1, Easing.in(Easing.cubic));
		const sFin = 1080 / TEL_W;
		cam = {cx: 1608, cy: 1290 + plonge * (OUV_Y + OUV_H / 2 - 1290), s: recul + (sFin - recul) * plonge};
	}
	const sec = secousse(f, IMPACTS);
	const flash = (a: number, d = 6) => (f >= a && f < a + d ? 1 - (f - a) / d : 0);

	/* où vivent les sous-titres, plan par plan */
	const ySous = entre(f, P.lent, P.test) ? 1300 : entre(f, P.test, P.mission) ? 1270 : entre(f, E('le_prix'), E('ajoute') + 2) ? 1330
		: entre(f, P.wa, P.message) ? 1450 : entre(f, P.message, P.stop) ? 1130 : entre(f, P.stop, P.sortie) ? 1420 : entre(f, P.rue, P.hillary) ? 1330 : 1240;

	return (
		<AbsoluteFill style={{background: C.nuit, fontFamily: BIG}}>
			{/* ===== 1. L'ACCROCHE : la rue qui s'éteint, un téléphone allumé ===== */}
			{f < P.crochetFin ? (
				<AbsoluteFill style={{transform: `translate(${sec.x}px, ${sec.y}px) scale(1.03)`}}>
					<Rue f={f} cam={cam} fronts={frontsCrochet} video={<Telephone de={0} t0={1.0} />} />
				</AbsoluteFill>
			) : null}

			{/* ===== 2. 16 000 vues, « c'est beau » : la vraie boutique ===== */}
			<Clip src="ina-rayons.mp4" de={P.crochetFin} a={P.lent} t0={2.0} rate={0.65} filtre="brightness(.55) saturate(1.1)"
				tf={zoomCentre(1 + lin(f, P.crochetFin, P.lent, 0, 0.08))} />

			{/* ===== 3. « c'était lent » : le vrai chargement ===== */}
			<Clip src="ina-chargement.mp4" de={P.lent} a={P.test} t0={0} rate={0.58} filtre="brightness(.5)" />

			{/* ===== 4. LE TEST : l'horloge de son iPhone, 00:14 ===== */}
			<Clip src="iphone.mp4" de={P.test} a={P.mission} t0={1.0} rate={0.25} w={IW} h={IH} oy={0} filtre="brightness(.85)"
				tf={cadre(182, 61, 540, 640, 3.4, Math.min(lin(f, P.test, P.test + 8, 0.55, 1, Easing.out(Easing.cubic)), 1 - lin(f, E('lit') + 2, P.mission, 0, 1, Easing.in(Easing.cubic))))} />

			{entre(f, P.test, P.mission) ? <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 38%, rgba(4,5,26,.72) 62%, rgba(4,5,26,.72) 100%)'}} /> : null}

			{/* ===== 5. MISSION : la rue éteinte, le téléphone seul allumé ===== */}
			{entre(f, P.mission, P.charge) ? (
				<Rue f={f} cam={{cx: 1608, cy: 1330, s: lin(f, P.mission, P.charge, 0.82, 1.08)}} fronts={frontsNuit}
					video={<Telephone de={P.mission} t0={4.0} />} flou={f >= P.adresse ? lin(f, P.adresse, P.adresse + 6, 0, 14) : 0} />
			) : null}

			{/* ===== 6. ça charge… et j'entre : le vrai chargement, la vraie porte ===== */}
			<Clip src="ina-chargement.mp4" de={P.charge} a={P.entre} t0={1.1} />
			<Clip src="ina-porte.mp4" de={P.entre} a={P.rayonsHD} t0={3.6} tf={zoomCentre(1 + lin(f, P.entre, P.rayonsHD, 0, 0.25), 540, 950)} />
			<Clip src="ina-rayons.mp4" de={P.rayonsHD} a={P.prise} t0={0.2} />

			{/* ===== 7. la prise iPhone : le chrono tourne ===== */}
			<Clip src="iphone.mp4" de={P.prise} a={P.souvenir} t0={0} rate={R} w={IW} h={IH}
				tf={zoomCentre(1 + 0.05 * Math.max(...['rayons', 'vrais_produits', 'vrais_prix'].map((k) => (f >= E(k) ? Math.exp(-(f - E(k)) / 5) : 0))))} />

			{/* ===== 8. le souvenir ===== */}
			{entre(f, P.souvenir, P.reprise) ? (
				<AbsoluteFill style={{opacity: lin(f, P.souvenir, P.souvenir + 7) * (1 - lin(f, P.reprise - 7, P.reprise))}}>
					<Souvenir f={f} />
				</AbsoluteFill>
			) : null}

			{/* ===== 9. ce soir, je touche à tout : la prise reprend ===== */}
			<Clip src="iphone.mp4" de={P.reprise} a={P.wa} t0={SRC_REPRISE} rate={R} w={IW} h={IH}
				filtre={`saturate(${lin(f, P.reprise, P.reprise + 10, 0.3, 1)})`}
				tf={cadre(AJOUTER.x, AJOUTER.y, 540, 1060, 1.75, lin(f, E('le_prix'), E('le_prix') + 9, 0, 1, Easing.out(Easing.cubic)) * (1 - lin(f, E('ajoute') + 2, E('ajoute') + 10, 0, 1, Easing.inOut(Easing.cubic))))} />

			{/* ===== 10. WhatsApp s'ouvre : le vrai panier, puis le message écrit ===== */}
			<Clip src="ina-panier.mp4" de={P.wa} a={P.sortie} t0={0.1} rate={0.8} oy={-500} filtre={f >= P.stop ? 'brightness(.35)' : undefined} />
			{entre(f, P.wa, P.message) ? <Toucher f={f} a={P.message - 9} x={590} y={1187} /> : null}
			{entre(f, P.message, P.sortie) ? <Message f={f} a={P.message} /> : null}

			{/* ===== 11. STOP ===== */}
			{entre(f, P.stop, P.sortie) ? <AbsoluteFill style={{background: `rgba(2,3,10,${lin(f, P.stop, P.stop + 5, 0, 0.7)})`}} /> : null}

			{/* ===== 12. ce n'est pas qu'une boutique : la vraie sortie, le vrai choix des mondes ===== */}
			<Clip src="ina-sortie.mp4" de={P.sortie} a={P.monde} t0={4.5} />
			<Clip src="ina-sortie.mp4" de={P.monde} a={P.rue} t0={9.45} />

			{/* ===== 13. la rue des boutiques reliées ===== */}
			{entre(f, P.rue, P.hillary) ? (() => {
				const plonge = lin(f, E('tu_sors') + 14, P.hillary, 0, 1, Easing.in(Easing.cubic));
				const c0: Cam = {cx: 1608, cy: 1060, s: lin(f, P.rue, E('tu_sors'), 0.62, 0.5, Easing.out(Easing.cubic))};
				const c1: Cam = {cx: SLOTS[2], cy: OUV_Y + OUV_H / 2, s: 2.9};
				return <Rue f={f} cam={{cx: c0.cx + (c1.cx - c0.cx) * plonge, cy: c0.cy + (c1.cy - c0.cy) * plonge, s: c0.s + (c1.s - c0.s) * plonge}} fronts={frontsMonde} arcs={<Fils f={f} />} />;
			})() : null}

			{/* ===== 14. le salon de couture d'à côté (le vrai salon d'Hillary, sans personne à l'image) ===== */}
			<Clip src="tiktok-hillary/entree.mp4" de={P.hillary} a={P.debat} t0={2.5} rate={1.6} />

			{/* ===== 15. ça vend, ou c'est juste beau ? ===== */}
			{entre(f, P.debat, P.abonne) ? (
				<AbsoluteFill style={{background: C.nuit}}>
					<Clip src="ina-rayons.mp4" de={P.debat} a={P.abonne} t0={4.0} filtre="brightness(.8)" tf="translateY(950px)" fond="transparent" />
					<div style={{position: 'absolute', left: 0, top: 0, width: L, height: 950, overflow: 'hidden', background: 'radial-gradient(circle at 50% 60%, #1a1560, #070826 70%)'}}>
						<div style={{position: 'absolute', left: 318, top: 330, transform: 'rotate(-3deg)'}}><Ticket f={E('stop') + 20} /></div>
						<div style={{position: 'absolute', left: 0, right: 0, top: 110, textAlign: 'center', fontFamily: BIG, fontWeight: 900, fontSize: 160, color: C.or,
							transform: `scale(${ressort(f, E('ca_vend') - 3, 300, 15)})`, textShadow: '0 8px 0 rgba(0,0,0,.8)'}}>ÇA VEND ?</div>
					</div>
					<div style={{position: 'absolute', left: 0, right: 0, top: 944, height: 12, background: C.blanc, transform: `scaleX(${lin(f, P.debat, P.debat + 8)})`}} />
					<div style={{position: 'absolute', left: 0, right: 0, top: 1040, textAlign: 'center', fontFamily: BIG, fontWeight: 900, fontSize: 104, color: C.rose,
						transform: `scale(${ressort(f, E('juste_beau') - 3, 300, 15)})`, textShadow: '0 8px 0 rgba(0,0,0,.85)', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill'}}>OU C'EST JUSTE BEAU ?</div>
					{f >= E('dis_le') ? (
						<div style={{position: 'absolute', left: 90, right: 90, top: 1280, transform: `scale(${ressort(f, E('dis_le'), 260, 14)})`, background: '#fff', borderRadius: 34,
							padding: '26px 30px', fontFamily: SANS, fontWeight: 700, fontSize: 54, color: '#15161c', textAlign: 'center', boxShadow: '0 18px 50px rgba(0,0,0,.55)'}}>
							Écris <span style={{color: '#c98a00'}}>VEND</span> ou <span style={{color: '#d6337a'}}>BEAU</span>
						</div>
					) : null}
				</AbsoluteFill>
			) : null}

			{/* ===== 16. abonne-toi ===== */}
			{entre(f, P.abonne, P.finRue) ? (
				<AbsoluteFill style={{background: 'radial-gradient(circle at 50% 42%, #1a1560 0%, #070826 55%, #03040f 100%)', alignItems: 'center', justifyContent: 'center'}}>
					<div style={{transform: `scale(${ressort(f, P.abonne, 220, 14)})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 30}}>
						<Img src={staticFile('nebula30/logo/marque.png')} style={{height: 230}} />
						<Img src={staticFile('nebula30/logo/nebula.png')} style={{height: 92}} />
						<div style={{fontFamily: BIG, fontWeight: 900, fontSize: 116, color: C.blanc, marginTop: 30}}>ABONNE-TOI</div>
						<div style={{fontFamily: MONO, fontSize: 42, color: C.cyan}}>@nebula__agency</div>
					</div>
				</AbsoluteFill>
			) : null}

			{/* ===== 17. la prochaine… c'est peut-être la tienne ===== */}
			{f >= P.finRue ? (() => {
				const p = lin(f, P.finRue, E('ce_monde') + 10, 0, 1, Easing.inOut(Easing.cubic));
				return <Rue f={f} cam={{cx: 2044 + (SLOTS[6] - 2044) * p, cy: 1240 + 60 * p, s: 0.55 + 0.4 * p}} fronts={frontsMonde} />;
			})() : null}

			{/* ===== LE TICKET : au coin pendant la mission, en entier au « Stop » ===== */}
			{entre(f, E('test'), P.sortie) && !entre(f, P.souvenir, P.reprise) ? (() => {
				const rs = E('regarde_chrono') - 4;
				const v = lin(f, rs, rs + 10, 0, 1, Easing.inOut(Easing.cubic));
				const entree = ressort(f, E('test'), 200, 18);
				const pouls = 1 + 0.16 * Math.max(...['chrono', 'rayons', 'ajoute'].map((k) => (f >= E(k) ? Math.exp(-(f - E(k)) / 4) : 0)));
				return (
					<div style={{position: 'absolute', left: 30, top: 170, transformOrigin: '0 0', transform: `translateX(${(1 - entree) * -340}px) scale(${(1 + 0.6 * v) * pouls})`, opacity: (1 - v) * (1 - lin(f, P.stop, P.stop + 6))}}>
						<TicketCoin f={f} />
					</div>
				);
			})() : null}
			{entre(f, E('regarde_chrono') - 4, P.sortie) ? (() => {
				const a = E('regarde_chrono') - 4;
				const k = 1.42;
				const out = lin(f, P.sortie - 8, P.sortie, 0, 1, Easing.in(Easing.cubic));
				return (
					<div style={{position: 'absolute', left: 540 - (440 * k) / 2, top: 540 - out * 1500, transformOrigin: '50% 0',
						transform: `scale(${k * (0.8 + 0.2 * ressort(f, a, 200, 16))}) rotate(${-2 + 2 * ressort(f, a, 120, 10)}deg)`}}>
						<Ticket f={f} deroule={lin(f, a, a + 14, 0.1, 1, Easing.out(Easing.cubic))} />
					</div>
				);
			})() : null}

			{/* ===== LES GRAPHISMES ===== */}
			{/* 16 000 vues, et trois vrais commentaires (mot pour mot, sans nom) */}
			{entre(f, E('seize') - 4, E('moi')) ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', transformOrigin: '50% 0',
					transform: `translateY(${lin(f, E('tout_le_monde'), E('tout_le_monde') + 8, 0, -90)}px) scale(${lin(f, E('tout_le_monde'), E('tout_le_monde') + 8, 1, 0.6)})`}}>
					<div style={{fontFamily: BIG, fontWeight: 900, fontSize: 250, color: C.or, lineHeight: 0.9, textShadow: '0 10px 0 rgba(0,0,0,.8)'}}>
						{Math.round(lin(f, E('seize') - 4, E('vues') + 2, 0, 16000, Easing.out(Easing.cubic))).toLocaleString('fr-FR').replace(/\s/g, ' ')}
					</div>
					<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 52, color: C.blanc, letterSpacing: '0.2em'}}>VUES</div>
				</div>
			) : null}
			<Commentaire f={f} a={E('tout_le_monde')} y={560} sortie={E('moi') - 4} txt="C'est la première fois que je vois une boutique virtuelle comme ça" />
			<Commentaire f={f} a={E('tout_le_monde') + 9} y={800} sortie={E('moi') - 2} txt="Il maîtrise" />
			<Commentaire f={f} a={E('tout_le_monde') + 17} y={960} sortie={E('moi')} txt="vite vite pour l'App" />
			{entre(f, E('moi'), P.lent) ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', fontFamily: BIG, fontWeight: 900, fontSize: 168, lineHeight: 0.95, color: C.blanc,
					transform: `scale(${ressort(f, E('moi'), 260, 14)})`, textShadow: '0 10px 0 rgba(0,0,0,.85)'}}>
					MAIS…<br /><span style={{color: C.or}}>ÇA VEND ?</span>
				</div>
			) : null}

			{/* LENT → RÉPARÉ */}
			{entre(f, P.lent, P.test) ? (() => {
				const ok = f >= E('repare');
				const plein = ok ? lin(f, E('repare'), E('repare') + 6, 0.37, 1, Easing.out(Easing.cubic)) : 0.37 + 0.01 * Math.sin(f / 4);
				return (
					<>
						{f >= E('lent') - 2 ? (
							<div style={{position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', fontFamily: STENCIL, fontWeight: 900, fontSize: 240, color: ok ? 'rgba(255,77,77,.35)' : C.rouge,
								textShadow: '0 10px 0 rgba(0,0,0,.8)', transform: `scale(${ressort(f, E('lent') - 2, 300, 11)}) translateX(${ok ? 0 : Math.sin(f * 1.7) * 4}px)`}}>
								LENT
								{ok ? <div style={{position: 'absolute', left: 260, right: 260, top: 128, height: 18, background: C.blanc, transform: `rotate(-6deg) scaleX(${lin(f, E('repare'), E('repare') + 5)})`}} /> : null}
							</div>
						) : null}
						<div style={{position: 'absolute', left: 140, right: 140, top: 860, height: 40, borderRadius: 20, background: 'rgba(255,255,255,.15)', overflow: 'hidden'}}>
							<div style={{width: `${plein * 100}%`, height: '100%', borderRadius: 20, background: ok ? C.cyan : C.rouge}} />
						</div>
						<Tampon f={f} a={E('vrai')} txt="C'ÉTAIT VRAI." couleur={C.or} x={540} y={1060} rot={-7} taille={84} />
						<Tampon f={f} a={E('repare')} txt="RÉPARÉ · 16/12" couleur={C.cyan} x={540} y={400} rot={5} taille={92} />
					</>
				);
			})() : null}

			{/* LE TEST */}
			{entre(f, E('test') - 2, P.mission) ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 1000, textAlign: 'center', fontFamily: STENCIL, fontWeight: 900, fontSize: 190, color: C.blanc,
					transform: `scale(${ressort(f, E('test') - 2, 300, 14)})`, textShadow: '0 10px 0 rgba(0,0,0,.85)'}}>LE TEST</div>
			) : null}

			{/* MISSION */}
			{entre(f, P.mission, P.adresse) ? (
				<>
					<div style={{position: 'absolute', left: 0, right: 0, top: 620, textAlign: 'center', fontFamily: STENCIL, fontWeight: 900, fontSize: 220, color: C.or,
						transform: `scale(${1.6 - 0.6 * ressort(f, P.mission, 420, 16)})`, textShadow: '0 10px 0 rgba(0,0,0,.85)'}}>MISSION</div>
					{f >= E('cadeau') - 4 ? <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: MAIN, fontSize: 110, color: C.blanc,
						transform: `rotate(-3deg) scale(${ressort(f, E('cadeau') - 4, 240, 14)})`, textShadow: '0 6px 0 rgba(0,0,0,.8)'}}>le cadeau de maman</div> : null}
				</>
			) : null}

			{/* l'adresse tapée */}
			{entre(f, P.adresse, P.charge) ? (() => {
				const url = 'luxuryclub229.com';
				const n = Math.max(0, Math.min(url.length, Math.floor((f - P.adresse - 4) / 3.2)));
				return (
					<>
						<div style={{position: 'absolute', left: 70, right: 70, top: 620, height: 140, borderRadius: 70, background: C.blanc, display: 'flex', alignItems: 'center', padding: '0 46px', gap: 24,
							transform: `scale(${ressort(f, P.adresse, 260, 16)})`, boxShadow: '0 0 60px rgba(113,230,255,.35)'}}>
							<Cadenas />
							<span style={{fontFamily: MONO, fontWeight: 700, fontSize: 60, color: '#111'}}>{url.slice(0, n)}<span style={{opacity: f % 16 < 8 ? 1 : 0}}>|</span></span>
						</div>
						<Tampon f={f} a={E('pas_appli')} txt="0 APPLI" couleur={C.cyan} x={330} y={920} rot={-9} taille={104} />
						<Tampon f={f} a={E('rien')} txt="RIEN À INSTALLER" couleur={C.or} x={600} y={1075} rot={6} taille={76} />
					</>
				);
			})() : null}

			{/* « regarde bien les prix » : le prix entouré, dans la vraie boutique */}
			{entre(f, E('comprendre') - 6, P.prise) ? <Cercle f={f} a={E('comprendre') - 6} cx={672} cy={246} rx={138} ry={46} /> : null}

			{/* pour elle */}
			{entre(f, E('pour_elle'), E('le_prix')) ? <Etiquette f={f} a={E('pour_elle')} /> : null}

			{/* le prix est écrit : pas d'inbox */}
			{entre(f, E('le_prix'), E('ajoute') + 2) ? (
				<>
					<AbsoluteFill style={{background: `linear-gradient(180deg, rgba(4,5,26,${0.8 * lin(f, E('inbox') - 6, E('inbox'))}) 0%, rgba(4,5,26,${0.7 * lin(f, E('inbox') - 6, E('inbox'))}) 42%, rgba(4,5,26,0) 50%)`}} />
					<Cercle f={f} a={E('le_prix') + 8} cx={540} cy={1060} rx={540} ry={120} couleur={C.or} />
					<Bulle f={f} a={E('inbox') - 3} txt="Prix en inbox" y={420} barre={E('inbox') + 4} />
					<Bulle f={f} a={E('on_discute') - 3} txt="On discute ?" y={640} barre={E('on_discute') + 7} />
					<Tampon f={f} a={E('inbox') + 4} txt="PAS D'INBOX" couleur={C.rouge} x={760} y={470} rot={-8} taille={74} />
					<Tampon f={f} a={E('on_discute') + 7} txt="PRIX ÉCRIT" couleur={C.or} x={740} y={690} rot={6} taille={74} />
				</>
			) : null}
			{entre(f, E('ajoute') - 6, E('ajoute') + 10) ? <Toucher f={f} a={E('ajoute') - 6} x={600} y={1060} /> : null}

			{/* STOP : le temps, en grand */}
			{entre(f, P.stop, P.sortie) ? (
				<div style={{position: 'absolute', left: 0, right: 0, top: 150, textAlign: 'center', transform: `scale(${ressort(f, P.stop, 380, 15)})`, opacity: 1 - lin(f, P.sortie - 8, P.sortie)}}>
					<div style={{fontFamily: BIG, fontWeight: 900, fontSize: 290, color: C.or, lineHeight: 0.85, textShadow: '0 12px 0 rgba(0,0,0,.85)'}}>12,9 s</div>
					<div style={{fontFamily: MONO, fontWeight: 700, fontSize: 36, color: C.blanc, marginTop: 14}}>du rayon au panier · prise réelle</div>
				</div>
			) : null}

			{/* flashs */}
			<AbsoluteFill style={{background: '#fff', opacity: Math.max(flash(P.mission, 5), flash(E('le_prix'), 4) * 0.7, flash(P.stop, 5) * 0.8, flash(P.crochetFin - 1, 5) * 0.6), pointerEvents: 'none'}} />

			{/* ===== LES SOUS-TITRES ===== */}
			{f < P.crochetFin ? <Sous f={f} y={250} style="titre" taille={f >= E('sauf') - 2 ? 190 : 124} /> : null}
			{f >= P.crochetFin && !entre(f, P.souvenir, P.reprise - 2) && !entre(f, P.debat, P.finRue) ? (
				f >= P.finRue ? <Sous f={f} style="gros" y={300} taille={104} /> : <Sous f={f} style="gros" y={ySous} />
			) : null}
			{entre(f, P.souvenir, P.reprise - 2) ? <Sous f={f} style="main" y={1240} /> : null}

			<Audio src={fichier('mix-teaser.wav')} />
		</AbsoluteFill>
	);
};
