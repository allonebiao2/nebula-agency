/**
 * TIKTOK · « La boutique d'Hillary, dans ton téléphone » (2026-12-09, compte de NEBULA, preuve).
 *
 * Tout ce qu'on voit est TOURNÉ dans le vrai salon 3D (salon-hillary.pages.dev), image par image, sous horloge
 * virtuelle : `monde/_outils/captures/tourner_tiktok.py` (prises « entree », « robes », « mur »).
 * Les phrases d'Hillary sont SES répliques du salon (le guide d'accueil), à l'instant où elle les dit ; les robes et
 * les prix sont ceux de son catalogue (les fiches du salon les lisent dans sa vitrine). Rien d'inventé.
 * Son : le lounge du salon (Pixabay, AtlasAudio) et les bruitages du salon (Kenney, CC0).
 * ⚠️ Hillary est une personne réelle : les clips (`public/tiktok-hillary/`) ne vont JAMAIS dans git. Accord : `_partage/…/hillary/ACCORD.md`.
 * ⚠️ Licence Remotion : on livre le MP4, jamais le projet.
 */
import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {loadFont as bodoni} from '@remotion/google-fonts/BodoniModa';
import {loadFont as manrope} from '@remotion/google-fonts/Manrope';

const BODONI = bodoni('normal', {weights: ['700', '800', '900'], subsets: ['latin', 'latin-ext']}).fontFamily;
const BODONI_I = bodoni('italic', {weights: ['600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
const MANROPE = manrope('normal', {weights: ['600', '700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const FPS = 30;
export const L = 1080;
export const H = 1920;
const MAGENTA = '#E6007E';
const NEB = {encre: '#060713', violet: '#9333ea', bleu: '#4f6fff', cyan: '#22d3ee', lavande: '#c9d2ff'};
const DEGRADE = `linear-gradient(100deg, ${NEB.violet}, ${NEB.bleu} 60%, ${NEB.cyan})`;
const f = (s: number) => Math.round(s * FPS);
const DIR = 'tiktok-hillary/';

/** les plans : prise, de, à (secondes de la prise), vitesse */
type Plan = {src: string; de: number; a: number; v: number};
const PLANS: Plan[] = [
	{src: 'entree', de: 1.6, a: 7.6, v: 2}, //       la rue de nuit, l'enseigne
	{src: 'entree', de: 7.7, a: 12.2, v: 1.25}, //   les portes, on entre, les projecteurs
	{src: 'entree', de: 15.2, a: 18.2, v: 1}, //     Hillary appelle depuis le comptoir
	{src: 'entree', de: 18.2, a: 22.5, v: 1.75}, //  on traverse le salon
	{src: 'entree', de: 22.5, a: 26.8, v: 1}, //     au comptoir : elle salue
	{src: 'robes', de: 0.3, a: 6.5, v: 1.35}, //     on touche la Robe de cérémonie, sa fiche
	{src: 'mur', de: 1.9, a: 4.2, v: 1}, //          la Robe Soleil, la Robe Sirène
	{src: 'mur', de: 5.6, a: 10.6, v: 1.15}, //      le mur des créations, la fiche de la Robe Émeraude
];
const DUREES = PLANS.map((p) => f((p.a - p.de) / p.v));
const DEBUTS = DUREES.reduce<number[]>((acc, d, i) => [...acc, i ? acc[i - 1] + DUREES[i - 1] : 0], []);
const FIN_DEBUT = DEBUTS[DEBUTS.length - 1] + DUREES[DUREES.length - 1];
const FIN_DUREE = f(3.8);
export const DUREE = FIN_DEBUT + FIN_DUREE;
/** l'instant du film (en images) qui correspond à l'instant `s` de la prise du plan `i` */
const dans = (i: number, s: number) => DEBUTS[i] + f((s - PLANS[i].de) / PLANS[i].v);

/** LES TEXTES : de, à (images du film), quoi, où */
type Texte = {de: number; a: number; genre: 'accroche' | 'hillary' | 'recit'; l1: string; l2?: string};
const TEXTES: Texte[] = [
	{de: f(0.15), a: DEBUTS[1] + f(0.4), genre: 'accroche', l1: 'Entre chez Hillary', l2: 'sans sortir de chez toi'},
	{de: dans(2, 15.53), a: dans(2, 17.7), genre: 'hillary', l1: 'Bonne arrivée chez HILLARY M. STYL !'},
	{de: dans(2, 17.75), a: DEBUTS[4] + f(0.3), genre: 'hillary', l1: 'Avancez, s’il vous plaît : venez jusqu’au comptoir.'},
	{de: dans(4, 24.6), a: DEBUTS[5], genre: 'hillary', l1: 'Bonne arrivée ! Moi c’est Hillary.'},
	{de: DEBUTS[5] + f(0.2), a: dans(5, 3.9), genre: 'recit', l1: 'Tu touches une robe…'},
	{de: dans(5, 3.9), a: DEBUTS[6], genre: 'recit', l1: '…tu vois son prix', l2: 'et tous ses détails'},
	{de: DEBUTS[6] + f(0.1), a: DEBUTS[7] + f(1.2), genre: 'recit', l1: 'Ses vraies créations'},
	{de: dans(7, 8.9), a: FIN_DEBUT, genre: 'recit', l1: 'Dans le sac…', l2: 'et commande sur WhatsApp'},
];

/** LES BRUITAGES : instant (images du film), fichier, volume */
const pas = (de: number, a: number, cadence: number) => {
	const r: [number, string, number][] = [];
	for (let t = de, k = 0; t < a; t += f(cadence), k++) r.push([t, `pas-${(k % 3) + 1}.mp3`, 0.22]);
	return r;
};
const BRUITS: [number, string, number][] = [
	[f(0.12), 'clic-1.mp3', 0.35],
	[dans(1, 7.95), 'porte-ouvre.mp3', 0.6],
	...pas(dans(1, 8.9), DEBUTS[2], 0.36),
	...pas(DEBUTS[3], DEBUTS[4] - f(0.2), 0.3),
	...pas(DEBUTS[5] + f(0.1), dans(5, 3.7), 0.34),
	[dans(5, 3.95), 'ouvrir-1.mp3', 0.55],
	...pas(DEBUTS[7], dans(7, 8.6), 0.36),
	[dans(7, 9.0), 'ouvrir-1.mp3', 0.55],
	[dans(7, 9.9), 'sac-1.mp3', 0.45],
	[FIN_DEBUT + f(0.05), 'tissu-2.mp3', 0.35],
];

const entree = (fr: number, de: number, duree = 9) => spring({frame: fr - de, fps: FPS, durationInFrames: duree * 2, config: {damping: 14, stiffness: 180}});

const Accroche: React.FC<{t: Texte}> = ({t}) => {
	const fr = useCurrentFrame();
	const a = entree(fr, t.de), b = entree(fr, t.de + 6);
	const sortie = interpolate(fr, [t.a - 6, t.a], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', top: 250, left: 60, right: 60, textAlign: 'center', opacity: sortie}}>
			<div style={{fontFamily: BODONI, fontWeight: 900, fontSize: 112, lineHeight: 1.02, color: '#fff', letterSpacing: -1,
				textShadow: '0 6px 30px rgba(0,0,0,.65)', transform: `translateY(${(1 - a) * 40}px) scale(${0.85 + 0.15 * a})`, opacity: a}}>
				{t.l1}
			</div>
			<div style={{marginTop: 26, display: 'inline-block', fontFamily: MANROPE, fontWeight: 800, fontSize: 46, color: '#fff',
				background: MAGENTA, padding: '14px 34px', borderRadius: 999, boxShadow: '0 12px 40px rgba(230,0,126,.45)',
				transform: `translateY(${(1 - b) * 30}px)`, opacity: b}}>
				{t.l2}
			</div>
		</div>
	);
};

const Hillary: React.FC<{t: Texte}> = ({t}) => {
	const fr = useCurrentFrame();
	const a = entree(fr, t.de, 7);
	const sortie = interpolate(fr, [t.a - 5, t.a], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', bottom: 330, left: 70, right: 70, display: 'flex', flexDirection: 'column', alignItems: 'center',
			opacity: Math.min(a, sortie), transform: `translateY(${(1 - a) * 30}px)`}}>
			<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', background: MAGENTA,
				padding: '8px 22px', borderRadius: 999, marginBottom: -16, zIndex: 1}}>
				HILLARY
			</div>
			<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 52, lineHeight: 1.22, color: '#1a1014', textAlign: 'center',
				background: 'rgba(255,250,246,.96)', padding: '34px 40px 28px', borderRadius: 34, boxShadow: '0 18px 50px rgba(0,0,0,.4)'}}>
				{t.l1}
			</div>
		</div>
	);
};

const Recit: React.FC<{t: Texte}> = ({t}) => {
	const fr = useCurrentFrame();
	const a = entree(fr, t.de), b = entree(fr, t.de + 5);
	const sortie = interpolate(fr, [t.a - 5, t.a], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
	return (
		<div style={{position: 'absolute', top: 150, left: 50, right: 50, textAlign: 'center', opacity: sortie}}>
			<div style={{fontFamily: BODONI_I, fontWeight: 700, fontSize: 92, lineHeight: 1.05, color: '#fff',
				textShadow: '0 4px 24px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.6)', opacity: a, transform: `translateY(${(1 - a) * 34}px)`}}>
				{t.l1}
			</div>
			{t.l2 ? (
				<div style={{marginTop: 18, display: 'inline-block', fontFamily: MANROPE, fontWeight: 800, fontSize: 48, color: '#fff',
					background: MAGENTA, padding: '12px 32px', borderRadius: 999, boxShadow: '0 12px 40px rgba(230,0,126,.45)',
					opacity: b, transform: `translateY(${(1 - b) * 26}px)`}}>
					{t.l2}
				</div>
			) : null}
		</div>
	);
};

/** LA FIN : le salon flouté sous la nuit de NEBULA, « Ta boutique aussi, en 3D », le logo, le numéro */
const Fin: React.FC = () => {
	const fr = useCurrentFrame();
	const a = entree(fr, 2), b = entree(fr, 14), c = entree(fr, 26), d = entree(fr, 40);
	const zoom = interpolate(fr, [0, FIN_DUREE], [1.08, 1.0]);
	return (
		<AbsoluteFill style={{background: NEB.encre}}>
			<Img src={staticFile(DIR + 'fond-fin.jpg')} style={{position: 'absolute', inset: -40, width: L + 80, height: H + 80, objectFit: 'cover',
				filter: 'blur(18px) saturate(1.1)', transform: `scale(${zoom})`, opacity: 0.55}} />
			<AbsoluteFill style={{background: `radial-gradient(ellipse 80% 60% at 50% 45%, rgba(79,111,255,.28), rgba(6,7,19,.92) 75%)`}} />
			<div style={{position: 'absolute', top: 300, left: 60, right: 60, textAlign: 'center'}}>
				<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 96, lineHeight: 1.05, color: '#fff', opacity: a, transform: `translateY(${(1 - a) * 40}px)`}}>
					Ta boutique aussi,
				</div>
				<div style={{marginTop: 22, display: 'inline-block', fontFamily: MANROPE, fontWeight: 800, fontSize: 104, color: '#fff',
					background: DEGRADE, padding: '10px 48px 18px', borderRadius: 999, boxShadow: '0 20px 70px rgba(79,111,255,.5)',
					opacity: b, transform: `scale(${0.7 + 0.3 * b})`}}>
					en 3D.
				</div>
			</div>
			<div style={{position: 'absolute', top: 860, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: c, transform: `scale(${0.85 + 0.15 * c})`}}>
				<Img src={staticFile('nebula30/logo/marque.png')} style={{width: 420}} />
				<Img src={staticFile('nebula30/logo/nebula.png')} style={{width: 560, marginTop: 34}} />
				<Img src={staticFile('nebula30/logo/agency.png')} style={{width: 190, marginTop: 22}} />
			</div>
			<div style={{position: 'absolute', top: 1520, left: 0, right: 0, textAlign: 'center', opacity: d, transform: `translateY(${(1 - d) * 30}px)`}}>
				<div style={{fontFamily: MANROPE, fontWeight: 700, fontSize: 40, color: NEB.lavande}}>Écris-nous sur WhatsApp</div>
				<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 70, color: '#fff', marginTop: 8, letterSpacing: 2}}>01 96 74 07 32</div>
			</div>
		</AbsoluteFill>
	);
};

export const Film: React.FC = () => {
	const {durationInFrames} = useVideoConfig();
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{PLANS.map((p, i) => (
				<Sequence key={i} from={DEBUTS[i]} durationInFrames={DUREES[i]}>
					<OffthreadVideo src={staticFile(DIR + p.src + '.mp4')} muted trimBefore={f(p.de)} playbackRate={p.v} style={{width: L, height: H}} />
				</Sequence>
			))}
			<Sequence from={FIN_DEBUT} durationInFrames={FIN_DUREE}>
				<Fin />
			</Sequence>
			{TEXTES.map((t, i) => (
				<Sequence key={'t' + i} from={0} durationInFrames={t.a + 1}>
					{t.genre === 'accroche' ? <Accroche t={t} /> : t.genre === 'hillary' ? <Hillary t={t} /> : <Recit t={t} />}
				</Sequence>
			))}
			<Audio src={staticFile(DIR + 'salon-lounge.mp3')}
				volume={(fr) => 0.55 * interpolate(fr, [0, 8, durationInFrames - 25, durationInFrames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)})} />
			{BRUITS.map(([t, son, v], i) => (
				<Sequence key={'b' + i} from={t} durationInFrames={f(2)}>
					<Audio src={staticFile(DIR + son)} volume={v} />
				</Sequence>
			))}
		</AbsoluteFill>
	);
};
