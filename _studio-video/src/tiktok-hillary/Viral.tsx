/**
 * TIKTOK VIRAL · « Cette boutique de Cotonou tient dans ton téléphone » (2026-12-14, compte NEBULA, preuve).
 * Remplace le montage `Film.tsx` du 09/12 (jamais rendu).
 *
 * LA CONSTRUCTION vient des deux références envoyées par Mongazi le 14/12 (décortiquées, rien de repris : ni
 * image, ni texte, ni son) :
 *  - @motionlovee (19 s) : un appareil posé sur un sol miroir ; son écran change À CHAQUE TEMPS et sa lumière
 *    teinte la pièce. → l'accroche et la fin : le téléphone sur le miroir, qui montre le salon.
 *  - troiscoups.fr (2 min) : on ne coupe jamais (raccords qui traversent l'image), une liste numérotée qui tient
 *    jusqu'au bout, chaque mot qui arrive, chaque son sur l'image, et une fin qui rappelle au spectateur ce qu'il
 *    vient de faire. → « 1/3, 2/3, 3/3 », puis « Tu es entré. Tu as touché. Tu as commandé. »
 *
 * Tout ce que montre l'écran est TOURNÉ dans le vrai salon 3D (salon-hillary.pages.dev, prises du 09/12,
 * `monde/_outils/captures/tourner_tiktok.py`). Le doigt et le message « … est dans votre sac » sont refaits au
 * montage, à l'identique de ce que fait le salon (`monde/socle/boutique.js`, `ajouter()`, et `.toast` dans
 * `monde/socle/interface.css`). « 18 créations, toutes sur mesure » = le catalogue lu à la source
 * (`whatsapp-agent/lecteurs/hillary.py` : 19 articles, dont « Création libre »).
 *
 * LE TEMPS : la musique (artissizm, celle de la vidéo de marque NEBULA) bat à 120 temps par minute, donc UN TEMPS
 * = 15 images. Elle part à 92,98 s du morceau : sa chute (95,98 s) tombe au temps 6, quand on entre dans l'écran.
 * Tout est écrit en temps : `T(6)` = 3 s. La fin (temps 56) retombe sur la pose du début : la vidéo boucle.
 *
 * ⚠️ Hillary est une personne réelle : les clips (`public/tiktok-hillary/`) ne vont JAMAIS dans git.
 * ⚠️ Licence Remotion : on livre le MP4, jamais le projet.
 */
import React from 'react';
import {AbsoluteFill, Audio, Img, interpolate, OffthreadVideo, Sequence, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import {loadFont as bodoni} from '@remotion/google-fonts/BodoniModa';
import {loadFont as manrope} from '@remotion/google-fonts/Manrope';

const BODONI_I = bodoni('italic', {weights: ['700'], subsets: ['latin', 'latin-ext']}).fontFamily;
const BODONI = bodoni('normal', {weights: ['700'], subsets: ['latin', 'latin-ext']}).fontFamily;
const MANROPE = manrope('normal', {weights: ['700', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const FPS = 30;
export const L = 1080;
export const H = 1920;
export const TEMPS = 15;
export const T = (b: number) => Math.round(b * TEMPS);
export const DUREE = T(56);
/** l'instant du morceau (s) qui tombe sur l'image 0 */
export const MUSIQUE_DEBUT = 92.98;
const DIR = 'tiktok-hillary/';
const MAGENTA = '#E6007E';
const ROSE = '#ff5cb0';
const NEB = {encre: '#060713', violet: '#9333ea', bleu: '#4f6fff', cyan: '#22d3ee', lavande: '#c9d2ff'};
const DEGRADE = `linear-gradient(100deg, ${NEB.violet}, ${NEB.bleu} 60%, ${NEB.cyan})`;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ------------------------------------------------------------------------------------------------------------
 * LES PLANS DE L'ÉCRAN : de, à (images du film), prise, instant de la prise au début et à la fin (s), lumière
 * que l'écran jette dans la pièce. La vitesse se déduit : (s1 - s0) / durée.
 * ------------------------------------------------------------------------------------------------------------ */
type Prise = 'entree' | 'robes' | 'mur';
type Plan = {de: number; a: number; src: Prise; s0: number; s1: number; lumiere: string};
const P = (b0: number, b1: number, src: Prise, s0: number, s1: number, lumiere: string): Plan => ({de: T(b0), a: T(b1), src, s0, s1, lumiere});
const NUIT = '#ff2e93';
const OR = '#ffb45e';
const BLEU = '#3f6bff';
const PRUNE = '#d0127f';

export const PLANS: Plan[] = [
	// L'ACCROCHE (temps 0 à 4) : l'écran change à chaque temps, la pièce change de couleur avec lui
	P(0, 1, 'entree', 4.6, 5.1, NUIT), //            la rue de nuit, l'enseigne
	P(1, 2, 'entree', 25.0, 25.5, OR), //            Hillary au comptoir
	P(2, 3, 'robes', 2.6, 3.1, BLEU), //             la Robe de cérémonie
	P(3, 4, 'mur', 10.0, 10.5, PRUNE), //            la fiche de la Robe Émeraude
	// LA PLONGÉE (temps 4 à 6), puis 1/3 : ELLE T'ACCUEILLE
	P(4, 6, 'entree', 6.7, 7.7, NUIT), //            on approche des portes
	P(6, 10, 'entree', 7.7, 12.2, OR), //            les portes s'ouvrent, on entre
	P(10, 14, 'entree', 15.2, 18.2, OR), //          Hillary appelle depuis le comptoir
	P(14, 17, 'entree', 18.2, 23.5, OR), //          on traverse le salon, vite
	P(17, 22, 'entree', 23.5, 26.0, OR), //          au comptoir : elle salue
	// 2/3 : TU TOUCHES UNE ROBE, ELLE S'OUVRE (la fiche s'ouvre au temps 27 pile)
	P(22, 30, 'robes', 0.3, 6.14, BLEU),
	// SES CRÉATIONS : un éclat par temps
	P(30, 31, 'robes', 9.0, 9.5, OR), //             Robe Soleil
	P(31, 32, 'mur', 3.5, 4.0, OR), //               Robe Sirène
	P(32, 33, 'robes', 16.5, 17.0, OR),
	P(33, 34, 'robes', 14.0, 14.5, OR),
	P(34, 35, 'mur', 6.0, 6.5, OR), //               le mur des créations
	P(35, 36, 'robes', 7.0, 7.5, OR),
	P(36, 37, 'mur', 7.0, 7.5, OR),
	P(37, 38, 'mur', 8.0, 8.5, OR), //               … et la suite continue sans couture
	// 3/3 : DANS LE SAC, PUIS WHATSAPP
	P(38, 46, 'mur', 8.5, 12.5, PRUNE),
	// ON RESSORT DE L'ÉCRAN, puis l'écran retourne dans la rue, là où l'accroche reprend : la boucle
	P(46, 50, 'mur', 12.5, 14.5, PRUNE), //          la fiche commandée, le message du sac encore là
	P(50, 56, 'entree', 1.6, 4.6, NUIT),
];
const planA = (fr: number) => PLANS.find((p) => fr >= p.de && fr < p.a) ?? PLANS[PLANS.length - 1];

/** LE DÉFILEMENT DE LA FICHE ÉMERAUDE : son bouton « Ajouter au sac » est tout en bas de la prise, là où TikTok
 *  pose sa légende. On fait défiler la fiche de 380 px pour l'amener en vue, comme le ferait un doigt. */
const DEFILE = 380;
const defile = (fr: number) => (fr >= T(38) && fr < T(50) ? interpolate(fr, [T(39.5), T(40.5)], [0, -DEFILE], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 0);
const BOUTON = {x: 540, y: 1885}; // le centre du bouton dans la prise
const TAPE = T(41);

/** L'ÉCRAN : ce que montre le téléphone, en 1080 × 1920, quel que soit l'endroit où on le pose */
const Ecran: React.FC = () => {
	const fr = useCurrentFrame();
	const dy = defile(fr);
	return (
		<AbsoluteFill style={{background: '#24191a', overflow: 'hidden'}}>
			<AbsoluteFill style={{transform: `translateY(${dy}px)`}}>
				{PLANS.map((p, i) => (
					<Sequence key={i} from={p.de} durationInFrames={p.a - p.de} layout="none">
						<OffthreadVideo src={staticFile(DIR + p.src + '.mp4')} muted trimBefore={Math.round(p.s0 * FPS)}
							playbackRate={(p.s1 - p.s0) / ((p.a - p.de) / FPS)} style={{position: 'absolute', inset: 0, width: L, height: H}} />
					</Sequence>
				))}
				<Doigt />
			</AbsoluteFill>
			<Toast />
		</AbsoluteFill>
	);
};

/** le doigt qui appuie sur « Ajouter au sac » (dans les coordonnées de la prise, il défile avec elle) */
const Doigt: React.FC = () => {
	const fr = useCurrentFrame();
	if (fr < TAPE - 8 || fr > TAPE + 16) return null;
	const arrive = interpolate(fr, [TAPE - 8, TAPE - 2], [0, 1], clamp);
	const appui = interpolate(fr, [TAPE - 2, TAPE, TAPE + 3], [1, 0.82, 1], clamp);
	const onde = interpolate(fr, [TAPE, TAPE + 14], [0, 1], clamp);
	const part = interpolate(fr, [TAPE + 8, TAPE + 16], [1, 0], clamp);
	return (
		<>
			<div style={{position: 'absolute', left: 20, right: 20, top: BOUTON.y - 30, height: 60, borderRadius: 16,
				background: `rgba(255,255,255,${0.22 * interpolate(fr, [TAPE, TAPE + 2, TAPE + 8], [0, 1, 0], clamp)})`}} />
			<div style={{position: 'absolute', left: BOUTON.x - 90 * onde, top: BOUTON.y - 90 * onde, width: 180 * onde, height: 180 * onde,
				borderRadius: '50%', border: '5px solid rgba(255,255,255,.8)', opacity: (1 - onde) * part}} />
			<div style={{position: 'absolute', left: BOUTON.x - 38, top: BOUTON.y - 38, width: 76, height: 76, borderRadius: '50%',
				background: 'rgba(255,255,255,.55)', border: '3px solid rgba(255,255,255,.9)', boxShadow: '0 8px 30px rgba(0,0,0,.35)',
				opacity: arrive * part, transform: `scale(${appui * (0.6 + 0.4 * arrive)})`}} />
		</>
	);
};

/** le message du salon, tel qu'il le pose (en haut, au centre, pilule sombre) */
const Toast: React.FC = () => {
	const fr = useCurrentFrame();
	const de = TAPE + 3;
	if (fr < de || fr >= T(50)) return null;
	const e = spring({frame: fr - de, fps: FPS, durationInFrames: 14, config: {damping: 13, stiffness: 200}});
	return (
		<div style={{position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: e}}>
			<div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '24px 40px', borderRadius: 999, background: 'rgba(12,10,14,.92)',
				boxShadow: '0 20px 60px rgba(0,0,0,.45)', fontFamily: MANROPE, fontWeight: 700, fontSize: 36, color: '#fff',
				transform: `translateY(${(1 - e) * -30}px) scale(${0.9 + 0.1 * e})`}}>
				<span style={{width: 46, height: 46, borderRadius: '50%', background: MAGENTA, display: 'grid', placeItems: 'center', fontSize: 28}}>✓</span>
				<span><b style={{fontWeight: 800}}>Robe Émeraude</b> est dans votre sac</span>
			</div>
		</div>
	);
};

/* ------------------------------------------------------------------------------------------------------------
 * LE TÉLÉPHONE SUR LE MIROIR (accroche, plongée, sortie, fin)
 * ------------------------------------------------------------------------------------------------------------ */
const EC_L = 560;
const EC_H = (EC_L * 16) / 9; // l'écran est en 9:16 : plein cadre, il couvre l'image au pixel près
const CADRE = 16;
const TEL_L = EC_L + 2 * CADRE;
const TEL_H = EC_H + 2 * CADRE;
const PLEIN = L / EC_L; // l'échelle où l'écran remplit l'image
type Pose = {x: number; y: number; s: number; ry: number; rx: number; rz: number};
const HERO: Pose = {x: 540, y: 1060, s: 1, ry: -26, rx: 9, rz: -3};
const HERO_2: Pose = {x: 540, y: 1045, s: 1.03, ry: -19, rx: 8, rz: -2};
const BASSE: Pose = {x: 540, y: 1205, s: 0.9, ry: -20, rx: 8, rz: -2};
const BASSE_2: Pose = {x: 540, y: 1195, s: 0.92, ry: -25, rx: 9, rz: -3};
const CENTRE: Pose = {x: 540, y: 960, s: PLEIN, ry: 0, rx: 0, rz: 0};
const mel = (a: Pose, b: Pose, t: number): Pose => ({
	x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, s: a.s + (b.s - a.s) * t,
	ry: a.ry + (b.ry - a.ry) * t, rx: a.rx + (b.rx - a.rx) * t, rz: a.rz + (b.rz - a.rz) * t,
});
const plonge = Easing.bezier(0.72, 0, 0.18, 1);
const ressort = Easing.bezier(0.16, 0.84, 0.3, 1);
/** la pose du téléphone à l'image `fr`, et à quel point il remplit l'image (0 = posé, 1 = plein cadre) */
const pose = (fr: number): {p: Pose; plein: number} => {
	if (fr < T(4)) return {p: mel(HERO, HERO_2, fr / T(4)), plein: 0};
	if (fr < T(6)) {
		const recul = interpolate(fr, [T(4), T(4) + 7], [0, 1], clamp); // il recule d'un souffle avant de plonger
		const avant = {...HERO_2, s: HERO_2.s - 0.04 * Math.sin(recul * Math.PI)};
		const k = plonge(interpolate(fr, [T(4) + 4, T(6)], [0, 1], clamp));
		return {p: mel(avant, CENTRE, k), plein: k};
	}
	if (fr < T(46)) return {p: CENTRE, plein: 1};
	if (fr < T(48)) {
		const k = ressort(interpolate(fr, [T(46), T(48)], [0, 1], clamp));
		return {p: mel(CENTRE, BASSE, k), plein: 1 - k};
	}
	if (fr < T(55)) return {p: mel(BASSE, BASSE_2, (fr - T(48)) / (T(55) - T(48))), plein: 0};
	const k = Easing.inOut(Easing.cubic)(interpolate(fr, [T(55), T(56)], [0, 1], clamp));
	return {p: mel(BASSE_2, HERO, k), plein: 0};
};

const rvb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const melCouleur = (a: string, b: string, t: number) => {
	const x = rvb(a), y = rvb(b);
	return x.map((v, i) => Math.round(v + (y[i] - v) * t));
};

/** la lumière que l'écran jette : couleur du plan, éclat à chaque changement d'image */
const lumiere = (fr: number) => {
	const i = PLANS.indexOf(planA(fr));
	const p = PLANS[i], avant = PLANS[Math.max(0, i - 1)];
	const t = interpolate(fr - p.de, [0, 4], [0, 1], clamp);
	const c = melCouleur(avant.lumiere, p.lumiere, i === 0 ? 1 : t);
	const eclat = 1 + 0.55 * Math.exp(-(fr - p.de) / 5);
	return {c, eclat};
};

const Telephone: React.FC<{p: Pose; plein: number}> = ({p, plein}) => {
	const rayon = 64 * (1 - plein);
	const corps = (reflet: boolean) => (
		<div style={{position: 'absolute', inset: 0, borderRadius: 78 * (1 - plein) + 2, padding: CADRE,
			background: 'linear-gradient(150deg, #3a3a42 0%, #121215 38%, #0a0a0c 62%, #2b2b31 100%)',
			boxShadow: reflet ? 'none' : 'inset 0 0 0 2px rgba(255,255,255,.10), inset 0 0 0 6px rgba(0,0,0,.6)'}}>
			<div style={{position: 'relative', width: EC_L, height: EC_H, borderRadius: rayon, overflow: 'hidden', background: '#000'}}>
				<div style={{position: 'absolute', left: 0, top: 0, width: L, height: H, transform: `scale(${EC_L / L})`, transformOrigin: '0 0'}}>
					<Ecran />
				</div>
				{/* l'île, et le reflet du verre : ils s'effacent quand on plonge */}
				<div style={{position: 'absolute', top: 16, left: EC_L / 2 - 62, width: 124, height: 36, borderRadius: 999, background: '#000', opacity: 1 - plein}} />
				<div style={{position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,.16) 0%, rgba(255,255,255,0) 34%, rgba(255,255,255,0) 70%, rgba(255,255,255,.05) 100%)',
					opacity: 1 - plein}} />
			</div>
		</div>
	);
	return (
		<div style={{position: 'absolute', left: p.x - TEL_L / 2, top: p.y - TEL_H / 2, width: TEL_L, height: TEL_H,
			transform: `perspective(2600px) rotateX(${p.rx}deg) rotateY(${p.ry}deg) rotateZ(${p.rz}deg) scale(${p.s})`, transformStyle: 'preserve-3d'}}>
			{corps(false)}
			{/* le reflet sur le sol : le même téléphone, retourné, qui s'éteint en s'éloignant */}
			<div style={{position: 'absolute', left: 0, top: TEL_H + 8, width: TEL_L, height: TEL_H, transform: 'scaleY(-1)',
				opacity: 1 - plein, filter: 'blur(2px)',
				WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 52%, rgba(0,0,0,.42) 100%)',
				maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 52%, rgba(0,0,0,.42) 100%)'}}>
				{corps(true)}
			</div>
		</div>
	);
};

/** LA PIÈCE : un sol noir miroir, un mur, et la lumière de l'écran qui les teinte */
const Piece: React.FC<{fr: number; p: Pose; plein: number}> = ({fr, p, plein}) => {
	const {c, eclat} = lumiere(fr);
	const k = (1 - plein) * eclat;
	const rgba = (a: number) => `rgba(${c[0]},${c[1]},${c[2]},${Math.min(1, a)})`;
	const solY = p.y + (TEL_H * p.s) / 2 - 10;
	return (
		<AbsoluteFill style={{background: '#050409'}}>
			<AbsoluteFill style={{background: `radial-gradient(ellipse 62% 34% at 50% ${(p.y / H) * 100 - 6}%, ${rgba(0.34 * k)}, rgba(0,0,0,0) 72%)`}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: solY, bottom: 0,
				background: 'linear-gradient(to bottom, #0e0b12 0%, #050407 55%, #020203 100%)'}} />
			<div style={{position: 'absolute', left: 0, right: 0, top: solY - 2, height: 3, background: `linear-gradient(90deg, rgba(0,0,0,0), ${rgba(0.35 * k)}, rgba(0,0,0,0))`}} />
			<div style={{position: 'absolute', left: -200, right: -200, top: solY, height: 520,
				background: `radial-gradient(ellipse 34% 46% at 50% 0%, ${rgba(0.62 * k)}, rgba(0,0,0,0) 78%)`}} />
			{/* une vignette, pour que l'œil aille au téléphone */}
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 52%, rgba(0,0,0,0) 55%, rgba(0,0,0,.6) 100%)'}} />
		</AbsoluteFill>
	);
};

/* ------------------------------------------------------------------------------------------------------------
 * LE PLEIN CADRE (temps 6 à 46) : on ne coupe jamais, les sections se traversent en zoom
 * ------------------------------------------------------------------------------------------------------------ */
const RACCORDS = [T(22), T(30), T(38)];
const pleinStyle = (fr: number): React.CSSProperties => {
	let s = 1, flou = 0, lum = 1;
	for (const c of RACCORDS) {
		const d = fr - c;
		if (d >= -5 && d < 0) {
			const k = (d + 5) / 5;
			s *= 1 + 0.24 * k * k; flou = Math.max(flou, 12 * k); lum = Math.max(lum, 1 + 0.45 * k);
		} else if (d >= 0 && d < 7) {
			const k = 1 - d / 7;
			s *= 1 + 0.24 * k * k; flou = Math.max(flou, 12 * k); lum = Math.max(lum, 1 + 0.45 * k);
		}
	}
	// une poussée lente dans chaque section (rien ne reste immobile)
	if (fr >= T(6) && fr < T(22)) s *= 1 + 0.05 * ((fr - T(6)) / (T(22) - T(6)));
	if (fr >= T(22) && fr < T(30)) s *= 1 + 0.06 * ((fr - T(22)) / (T(30) - T(22)));
	// la chute : l'image cogne quand on entre
	if (fr >= T(6) && fr < T(6) + 12) { const d = fr - T(6); s *= 1 + 0.045 * Math.exp(-d / 3); lum = Math.max(lum, 1 + 0.5 * Math.exp(-d / 2.5)); }
	// les portes, au rythme
	if (fr >= T(6) && fr < T(10)) { const d = (fr - T(6)) % TEMPS; s *= 1 + 0.014 * Math.exp(-d / 3); }
	// la fiche qui s'ouvre
	if (fr >= T(27) && fr < T(27) + 12) { const d = fr - T(27); s *= 1 + 0.05 * Math.exp(-d / 3); lum = Math.max(lum, 1 + 0.25 * Math.exp(-d / 3)); }
	// les créations : un coup à chaque temps
	if (fr >= T(30) && fr < T(38)) { const d = (fr - T(30)) % TEMPS; s *= 1 + 0.08 * Math.exp(-d / 3); lum = Math.max(lum, 1 + 0.32 * Math.exp(-d / 2.5)); }
	return {transform: `scale(${s})`, filter: flou > 0.2 || lum > 1.005 ? `blur(${flou.toFixed(2)}px) brightness(${lum.toFixed(3)})` : undefined};
};

/* ------------------------------------------------------------------------------------------------------------
 * LES MOTS : chacun arrive à son instant (un temps, ou entre deux), et repart en s'envolant
 * ------------------------------------------------------------------------------------------------------------ */
const arrivee = (fr: number, de: number, d = 8) => spring({frame: fr - de, fps: FPS, durationInFrames: d * 2, config: {damping: 13, stiffness: 190}});
const depart = (fr: number, a: number) => interpolate(fr, [a - 5, a], [0, 1], clamp);

const Mot: React.FC<{de: number; a: number; style: React.CSSProperties; children: React.ReactNode; punch?: boolean}> = ({de, a, style, children, punch}) => {
	const fr = useCurrentFrame();
	if (fr < de || fr >= a) return null;
	const e = arrivee(fr, de), s = depart(fr, a);
	const echelle = punch ? 1.18 - 0.18 * e : 0.86 + 0.14 * e;
	return (
		<span style={{display: 'inline-block', ...style, opacity: Math.min(1, e * 1.4) * (1 - s),
			transform: `translateY(${(1 - e) * 46 - s * 60}px) scale(${echelle})`, filter: `blur(${((1 - e) * 10 + s * 10).toFixed(1)}px)`}}>
			{children}
		</span>
	);
};

const OMBRE = '0 6px 28px rgba(0,0,0,.7), 0 0 3px rgba(0,0,0,.5)';
const GROS: React.CSSProperties = {fontFamily: MANROPE, fontWeight: 800, color: '#fff', letterSpacing: -1.5, textShadow: OMBRE};
const ITAL: React.CSSProperties = {fontFamily: BODONI_I, fontWeight: 700, color: ROSE, textShadow: OMBRE};
const PILULE = (fond: string): React.CSSProperties => ({fontFamily: MANROPE, fontWeight: 800, color: '#fff', background: fond, borderRadius: 999,
	padding: '10px 36px 16px', boxShadow: `0 16px 50px rgba(0,0,0,.4)`, letterSpacing: -1});

const Bloc: React.FC<{top: number; children: React.ReactNode}> = ({top, children}) => (
	<div style={{position: 'absolute', top, left: 70, right: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, textAlign: 'center'}}>
		{children}
	</div>
);

/** L'ACCROCHE : « Cette boutique de Cotonou tient dans ton téléphone. » (un morceau par temps) */
const Accroche: React.FC = () => {
	const a = T(4) + 6;
	return (
		<Bloc top={168}>
			<div><Mot de={-6} a={a} punch style={{...GROS, fontSize: 98}}>Cette boutique</Mot></div>
			<div><Mot de={T(1)} a={a} style={{...ITAL, fontSize: 86}}>de Cotonou</Mot></div>
			<div><Mot de={T(2)} a={a} style={{...GROS, fontSize: 86}}>tient dans</Mot></div>
			<div style={{marginTop: 8}}><Mot de={T(3)} a={a} punch style={{...PILULE(MAGENTA), fontSize: 74}}>ton téléphone.</Mot></div>
		</Bloc>
	);
};

/** LES TROIS CHAPITRES : « 1/3 · Elle t'accueille » … */
const Chapitre: React.FC<{n: number; de: number; a: number; titre: string}> = ({n, de, a, titre}) => {
	const fr = useCurrentFrame();
	if (fr < de || fr >= a) return null;
	const e = arrivee(fr, de, 7), s = depart(fr, a);
	return (
		<div style={{position: 'absolute', top: 258, left: 70, right: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
			opacity: Math.min(1, e * 1.4) * (1 - s), transform: `translateY(${(1 - e) * 40 - s * 50}px)`, filter: `blur(${(s * 8).toFixed(1)}px)`}}>
			<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 44, color: '#fff', background: MAGENTA, borderRadius: 999,
				padding: '10px 24px', boxShadow: '0 10px 34px rgba(230,0,126,.5)', transform: `scale(${1.3 - 0.3 * e})`}}>{n}/3</div>
			<div style={{...GROS, fontSize: 64, whiteSpace: 'nowrap'}}>{titre}</div>
		</div>
	);
};

/** une phrase d'Hillary (SES mots, ceux du salon), en bulle */
const Bulle: React.FC<{de: number; a: number; texte: string}> = ({de, a, texte}) => {
	const fr = useCurrentFrame();
	if (fr < de || fr >= a) return null;
	const e = arrivee(fr, de, 7), s = depart(fr, a);
	return (
		<div style={{position: 'absolute', top: 1190, left: 80, right: 120, display: 'flex', flexDirection: 'column', alignItems: 'center',
			opacity: Math.min(e * 1.5, 1) * (1 - s), transform: `translateY(${(1 - e) * 34}px) scale(${0.92 + 0.08 * e})`}}>
			<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 30, letterSpacing: 4, color: '#fff', background: MAGENTA,
				padding: '8px 24px', borderRadius: 999, marginBottom: -18, zIndex: 1}}>HILLARY</div>
			<div style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 50, lineHeight: 1.2, color: '#1a1014', textAlign: 'center',
				background: 'rgba(255,250,246,.96)', padding: '36px 42px 28px', borderRadius: 34, boxShadow: '0 18px 50px rgba(0,0,0,.45)'}}>
				{texte}
			</div>
		</div>
	);
};

/** « 18 créations. » : le compteur tourne, puis « Toutes sur mesure. » */
const Creations: React.FC = () => {
	const fr = useCurrentFrame();
	const de = T(30), a = T(38) - 2;
	if (fr < de || fr >= a) return null;
	const n = Math.max(1, Math.round(1 + 17 * Easing.out(Easing.cubic)(interpolate(fr, [de, T(32)], [0, 1], clamp))));
	const e = arrivee(fr, de, 6), s = depart(fr, a);
	const coup = 1 + 0.07 * Math.exp(-((fr - de) % TEMPS) / 3);
	return (
		<Bloc top={250}>
			<div style={{display: 'flex', alignItems: 'baseline', gap: 18, opacity: (1 - s), transform: `scale(${(0.8 + 0.2 * e) * coup})`, filter: `blur(${(s * 10).toFixed(1)}px)`}}>
				<span style={{...GROS, fontSize: 210, lineHeight: 1, letterSpacing: -6, fontVariantNumeric: 'tabular-nums', textShadow: `0 0 50px rgba(230,0,126,.55), ${OMBRE}`}}>{n}</span>
				<span style={{...ITAL, fontSize: 96}}>créations.</span>
			</div>
			<div style={{marginTop: 18}}><Mot de={T(32)} a={a} punch style={{...PILULE(MAGENTA), fontSize: 70}}>Toutes sur mesure.</Mot></div>
		</Bloc>
	);
};

/** LA BARRE DES TROIS CHOSES, et la marque d'Hillary (temps 6 à 46) */
const Barre: React.FC = () => {
	const fr = useCurrentFrame();
	if (fr < T(6) || fr >= T(46)) return null;
	const e = interpolate(fr, [T(6), T(6) + 8, T(46) - 6, T(46)], [0, 1, 1, 0], clamp);
	const parts: [number, number][] = [[T(6), T(22)], [T(22), T(38)], [T(38), T(46)]];
	return (
		<div style={{position: 'absolute', top: 168, left: 70, right: 110, opacity: e}}>
			<div style={{display: 'flex', gap: 12}}>
				{parts.map(([de, a], i) => (
					<div key={i} style={{flex: 1, height: 9, borderRadius: 9, background: 'rgba(255,255,255,.28)', overflow: 'hidden'}}>
						<div style={{width: `${interpolate(fr, [de, a], [0, 100], clamp)}%`, height: '100%', background: MAGENTA, boxShadow: '0 0 14px rgba(230,0,126,.8)'}} />
					</div>
				))}
			</div>
			<div style={{marginTop: 16, display: 'flex', alignItems: 'center', gap: 14}}>
				<Img src={staticFile(DIR + 'logo-hms.png')} style={{height: 40}} />
				<span style={{fontFamily: BODONI, fontWeight: 700, fontSize: 30, color: '#fff', letterSpacing: 1.5, textShadow: OMBRE}}>HILLARY M. STYL</span>
				<span style={{fontFamily: MANROPE, fontWeight: 700, fontSize: 26, color: 'rgba(255,255,255,.8)', textShadow: OMBRE}}>· le salon en 3D</span>
			</div>
		</div>
	);
};

/** le voile du haut, pour que les mots se lisent sur le salon */
const Voile: React.FC = () => {
	const fr = useCurrentFrame();
	const e = interpolate(fr, [T(5), T(6), T(46), T(47)], [0, 1, 1, 0], clamp);
	return <AbsoluteFill style={{background: 'linear-gradient(to bottom, rgba(0,0,0,.62) 0%, rgba(0,0,0,.34) 20%, rgba(0,0,0,0) 34%)', opacity: e}} />;
};

/** LA SORTIE : « Tu es entré. Tu as touché. Tu as commandé. Sans sortir de chez toi. » */
const Rappel: React.FC = () => {
	const a = T(50);
	return (
		<Bloc top={170}>
			<div><Mot de={T(46) + 2} a={a} style={{...GROS, fontSize: 82}}>Tu es entré.</Mot></div>
			<div><Mot de={T(47)} a={a} style={{...GROS, fontSize: 82}}>Tu as touché.</Mot></div>
			<div><Mot de={T(48)} a={a} style={{...GROS, fontSize: 82}}>Tu as commandé.</Mot></div>
			<div style={{marginTop: 12}}><Mot de={T(49)} a={a} punch style={{...ITAL, color: ROSE, fontSize: 78}}>Sans sortir de chez toi.</Mot></div>
		</Bloc>
	);
};

/** LA FIN : « Ta boutique aussi, en 3D. », NEBULA, le numéro */
const Fin: React.FC = () => {
	const a = T(55) + 8;
	return (
		<Bloc top={170}>
			<div><Mot de={T(50)} a={a} style={{...GROS, fontSize: 80}}>Ta boutique aussi,</Mot></div>
			<div style={{marginTop: 6}}><Mot de={T(51)} a={a} punch style={{...PILULE(DEGRADE), fontSize: 88}}>en 3D.</Mot></div>
			<div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 18}}>
				<Mot de={T(52)} a={a} style={{}}><Img src={staticFile('nebula30/logo/marque.png')} style={{height: 62}} /></Mot>
				<Mot de={T(52) + 3} a={a} style={{}}><Img src={staticFile('nebula30/logo/nebula.png')} style={{height: 42}} /></Mot>
			</div>
			<div style={{marginTop: 10}}><Mot de={T(53)} a={a} style={{fontFamily: MANROPE, fontWeight: 800, fontSize: 42, color: NEB.lavande, textShadow: OMBRE}}>WhatsApp · 01 96 74 07 32</Mot></div>
		</Bloc>
	);
};

export const Viral: React.FC = () => {
	const fr = useCurrentFrame();
	const {p, plein} = pose(fr);
	const auTelephone = fr < T(6) || fr >= T(46);
	return (
		<AbsoluteFill style={{background: '#000'}}>
			{auTelephone ? (
				<>
					<Piece fr={fr} p={p} plein={plein} />
					<Telephone p={p} plein={plein} />
				</>
			) : (
				<AbsoluteFill style={pleinStyle(fr)}>
					<Ecran />
				</AbsoluteFill>
			)}
			<Voile />
			<Accroche />
			<Barre />
			<Chapitre n={1} de={T(6) + 3} a={T(10)} titre="Elle t’accueille" />
			<Bulle de={T(10) + 7} a={T(14)} texte={'Bonne arrivée chez HILLARY\u00a0M.\u00a0STYL\u00a0!'} />
			<Bulle de={T(17) + 33} a={T(22) + 6} texte="Moi c’est Hillary. Ici, on est en famille." />
			<Chapitre n={2} de={T(22) + 3} a={T(27)} titre="Tu touches une robe…" />
			<Bloc top={258}><Mot de={T(27)} a={T(30) - 2} punch style={{...GROS, fontSize: 86}}>…elle s’ouvre.</Mot></Bloc>
			<Creations />
			<Chapitre n={3} de={T(38) + 3} a={T(40.5)} titre="Dans le sac…" />
			<Bloc top={420}>
				<Mot de={T(42)} a={T(46)} punch style={{...GROS, fontSize: 70}}>…et tu commandes</Mot>
				<Mot de={T(42) + 4} a={T(46)} style={{...PILULE('#1faa59'), fontSize: 66, marginTop: 10}}>sur WhatsApp.</Mot>
			</Bloc>
			<Rappel />
			<Fin />
			<Audio src={staticFile(DIR + 'mix-viral.wav')} />
		</AbsoluteFill>
	);
};
