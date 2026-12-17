/**
 * TikTok NEBULA · vidéo B « LE POT QUI RESTE » (2026-12-17). Script et entonnoirs : SCRIPT.md.
 * Le Baume Pailleté (9 000 F, boutique 3D INA) parle dans une boîte de dialogue de jeu vidéo :
 * un statut dure 24 h, lui reste ; ses cousins des statuts font « pouf » ; il montre où il habite
 * (zoom du rayon jusqu'au globe), on replonge, on le tourne, panier, le message s'écrit seul ;
 * ses cousins méritent un rayon ; « Écris BOUTIQUE ». La fin retombe sur la première image (boucle).
 * Minutage : `python _outils/pot_ina.py` → minutage.json (estimé tant que la voix n'est pas là).
 * ⛔ Aucun `useFrame` : tout se calcule depuis l'image courante.
 * Le pot est LE modèle 3D de la boutique (forme TRELLIS + étiquette tirée de la vraie photo), pas une image générée.
 */
import React, {useEffect, useState} from 'react';
import {
	AbsoluteFill, Audio, cancelRender, continueRender, delayRender, Easing, Img, interpolate, OffthreadVideo, random, Sequence, spring,
	staticFile, useCurrentFrame,
} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {loadFont as lilita} from '@remotion/google-fonts/LilitaOne';
import {loadFont as fredoka} from '@remotion/google-fonts/Fredoka';
import {loadFont as zetta} from '@remotion/google-fonts/LexendZetta';
import M from './minutage.json';
import {BENIN, COTONOU} from './benin';

const JEU = lilita('normal', {weights: ['400'], subsets: ['latin', 'latin-ext']}).fontFamily;
const BOITE = fredoka('normal', {weights: ['500', '600', '700'], subsets: ['latin', 'latin-ext']}).fontFamily;
const CARTE = zetta('normal', {weights: ['600', '800'], subsets: ['latin', 'latin-ext']}).fontFamily;

export const FPS = 30;
export const L = 1080;
export const H = 1920;
export const DUREE = Math.round(M.duree * FPS);

const EV = M.ev as Record<string, number>;
const ENV = M.env as number[];
type Mot = {m: string; d: number; f: number};
const PAGES = M.pages as {d: number; f: number; mots: Mot[]}[];
const fr = (s: number) => Math.round(s * FPS);
const E = (k: string) => {
	const v = EV[k];
	if (v === undefined) throw new Error('événement inconnu : ' + k);
	return fr(v);
};
const fichier = (src: string) => staticFile(src.includes('/') ? src : 'tiktok-ina-b/' + src);
const CL = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (f: number, a: number, b: number, v0 = 0, v1 = 1, ease?: (t: number) => number) =>
	a >= b ? (f >= b ? v1 : v0) : interpolate(f, [a, b], [v0, v1], {...CL, easing: ease});
const entre = (f: number, a: number, b: number) => f >= a && f < b;
const ressort = (f: number, a: number, raide = 190, amorti = 13) =>
	f < a ? 0 : spring({frame: f - a, fps: FPS, config: {stiffness: raide, damping: amorti}});
const doux = Easing.inOut(Easing.cubic);
const C = {encre: '#2b1d14', creme: '#fff6e6', or: '#ffcf3f', or2: '#f2a93b', nuit: '#060a1c', rose: '#ff9ec4', vert: '#008751', jaune: '#fcd116', rouge: '#e8112d'};

/* ---------------- les grands moments (images) ---------------- */
const T = (() => {
	const casse = E('moi1') - 2;
	const cousins = E('cousins') - 4;
	const retour = E('moi2') - 3;
	const zoom = E('ou') + 9;
	const plongeDebut = Math.max(E('partout_f') + 2, E('entre') - 8);
	const plongeFin = Math.max(plongeDebut + 12, E('tourne') - 3);
	const panier = E('message') - 8;
	const emotion = E('cousins2') - 5;
	const cta = E('vends') - 3;
	const boucle = E('souviens') - 2;
	return {casse, cousins, retour, zoom, plongeDebut, plongeFin, panier, emotion, cta, boucle};
})();

/* ---------------- le pot en 3D ---------------- */
const PX = H / (2 * 6 * Math.tan((15 * Math.PI) / 180)); // pixels par unité à z = 0 (caméra à 6, champ de 30°)
const ROT0 = 0; // l'étiquette face à la caméra
type Pose = {x: number; y: number; w: number; rot: number; saut: number; ecrase: number; penche: number; bascule?: number};

const useModele = () => {
	const [modele, setModele] = useState<THREE.Group | null>(null);
	const [h] = useState(() => delayRender('le pot 3D'));
	useEffect(() => {
		const tl = new THREE.TextureLoader();
		Promise.all([new GLTFLoader().loadAsync(fichier('baume.glb')), tl.loadAsync(fichier('baume-map.jpg')), tl.loadAsync(fichier('baume-mr.jpg'))])
			.then(([g, map, mr]) => {
				map.flipY = false;
				map.colorSpace = THREE.SRGBColorSpace;
				map.anisotropy = 8;
				mr.flipY = false;
				const mat = new THREE.MeshStandardMaterial({map, metalnessMap: mr, roughnessMap: mr, metalness: 1, roughness: 1});
				g.scene.traverse((o) => {
					if ((o as THREE.Mesh).isMesh) (o as THREE.Mesh).material = mat;
				});
				const box = new THREE.Box3().setFromObject(g.scene);
				const taille = box.getSize(new THREE.Vector3());
				const centre = box.getCenter(new THREE.Vector3());
				g.scene.position.set(-centre.x, -box.min.y, -centre.z);
				const racine = new THREE.Group();
				const largeur = Math.max(taille.x, taille.z);
				const interne = new THREE.Group();
				interne.add(g.scene);
				interne.scale.setScalar(1 / largeur);
				racine.add(interne);
				racine.userData.hauteur = taille.y / largeur;
				setModele(racine);
				continueRender(h);
			})
			.catch((e) => cancelRender(e));
	}, [h]);
	return modele;
};

const Regie: React.FC = () => {
	const {gl, scene, camera} = useThree();
	React.useMemo(() => {
		gl.toneMapping = THREE.ACESFilmicToneMapping;
		gl.outputColorSpace = THREE.SRGBColorSpace;
		gl.toneMappingExposure = 1.05;
		const pm = new THREE.PMREMGenerator(gl);
		scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
		scene.environmentIntensity = 0.75;
	}, [gl, scene]);
	camera.position.set(0, 0, 6);
	(camera as THREE.PerspectiveCamera).fov = 30;
	(camera as THREE.PerspectiveCamera).updateProjectionMatrix();
	camera.lookAt(0, 0, 0);
	return null;
};

const Pot3D: React.FC<{modele: THREE.Group; pose: Pose}> = ({modele, pose}) => {
	const k = pose.w / PX;
	const x3 = (pose.x - L / 2) / PX;
	const y3 = (H / 2 - (pose.y - pose.saut)) / PX;
	const sy = 1 - pose.ecrase;
	const sxz = 1 + pose.ecrase * 0.55;
	return (
		<ThreeCanvas width={L} height={H} gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}} style={{position: 'absolute', inset: 0}}>
			<Regie />
			<ambientLight intensity={0.25} />
			<directionalLight position={[-2.5, 3.5, 4]} intensity={2.4} color="#fff1dc" />
			<directionalLight position={[3, 1.2, -3]} intensity={2.6} color="#ff9ec4" />
			<directionalLight position={[0, -2, 3]} intensity={0.5} color="#ffd8a0" />
			<group position={[x3, y3, 0]} rotation={[0.16 + (pose.bascule ?? 0), 0, pose.penche]}>
				<group rotation={[0, ROT0 + pose.rot, 0]} scale={[k * sxz, k * sy, k * sxz]}>
					<primitive object={modele} />
				</group>
			</group>
		</ThreeCanvas>
	);
};

/* les paillettes : elles battent avec la voix */
const ETOILE = 'M0,-1 C0.12,-0.12 0.12,-0.12 1,0 C0.12,0.12 0.12,0.12 0,1 C-0.12,0.12 -0.12,0.12 -1,0 C-0.12,-0.12 -0.12,-0.12 0,-1Z';
const Paillettes: React.FC<{f: number; pose: Pose; force: number; graine?: string}> = ({f, pose, force, graine = 'p'}) => {
	const hpx = pose.w * 0.62;
	const cx = pose.x, cy = pose.y - pose.saut - hpx / 2;
	return (
		<svg width={L} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
			{Array.from({length: 26}, (_, i) => {
				const a = random(graine + 'a' + i) * Math.PI * 2;
				const r = 0.55 + random(graine + 'r' + i) * 0.6;
				const x = cx + Math.cos(a) * r * pose.w * 0.72;
				const y = cy + Math.sin(a) * r * hpx * 1.15 - ((f * (0.6 + random(graine + 'v' + i))) % 90) * 0.6;
				const ph = random(graine + 'ph' + i) * 40;
				const sc = Math.max(0, Math.sin((f + ph) / (4 + random(graine + 's' + i) * 5))) * (0.35 + 0.9 * force) * (9 + random(graine + 't' + i) * 16);
				if (sc < 0.6) return null;
				return <path key={i} d={ETOILE} transform={`translate(${x} ${y}) rotate(${(f * 3 + i * 40) % 360}) scale(${sc})`} fill={i % 4 === 0 ? '#ffffff' : C.or} opacity={0.95} />;
			})}
		</svg>
	);
};

/* le socle de lumière sous le pot (le « rayon ») */
const Socle: React.FC<{pose: Pose; allume: number; cone?: boolean}> = ({pose, allume, cone = true}) => {
	const w = pose.w * 1.35;
	return (
		<>
			{cone && allume > 0 && (
				<div style={{position: 'absolute', left: pose.x - w * 0.62, top: 0, width: w * 1.24, height: pose.y + 20, opacity: 0.55 * allume,
					clipPath: `polygon(${50 - 14}% 0, ${50 + 14}% 0, 100% 100%, 0 100%)`,
					background: 'linear-gradient(180deg, rgba(255,236,200,0.0) 0%, rgba(255,226,170,0.35) 55%, rgba(255,214,150,0.55) 100%)', mixBlendMode: 'screen'}} />
			)}
			<div style={{position: 'absolute', left: pose.x - w / 2, top: pose.y - w * 0.09, width: w, height: w * 0.18, borderRadius: '50%',
				background: `radial-gradient(closest-side, rgba(255,214,140,${0.85 * allume}), rgba(255,180,90,${0.35 * allume}) 55%, rgba(255,160,80,0) 100%)`}} />
			<div style={{position: 'absolute', left: pose.x - pose.w * 0.42, top: pose.y - pose.w * 0.045, width: pose.w * 0.84, height: pose.w * 0.09, borderRadius: '50%',
				background: 'radial-gradient(closest-side, rgba(20,8,4,0.75), rgba(20,8,4,0))'}} />
		</>
	);
};

/* ---------------- la scène du pot (le « niveau 0 » du zoom) ---------------- */
type Fond = 'statut' | 'rayon' | 'nuit';
const FondScene: React.FC<{fond: Fond}> = ({fond}) => {
	if (fond === 'nuit')
		return (
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, #3d2417 0%, #1a0e09 60%, #0b0605 100%)'}}>
				<svg width={L} height={H}>
					{Array.from({length: 22}, (_, i) => (
						<circle key={i} cx={random('nb' + i) * L} cy={random('nc' + i) * H} r={20 + random('nr' + i) * 60} fill="#ffb86b" opacity={0.04 + random('no' + i) * 0.06} />
					))}
				</svg>
			</AbsoluteFill>
		);
	return (
		<AbsoluteFill>
			<Img src={fichier(fond === 'statut' ? 'fond-statut.jpg' : 'fond-rayon.jpg')} style={{width: L, height: H}} />
			<AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 55% at 50% 52%, rgba(0,0,0,0) 40%, rgba(10,4,8,0.55) 100%)'}} />
		</AbsoluteFill>
	);
};

const Scene: React.FC<{f: number; modele: THREE.Group | null; pose: Pose; fonds: [Fond, Fond, number]; allume: number; force: number; cone?: boolean; children?: React.ReactNode}> = ({
	f, modele, pose, fonds, allume, force, cone, children,
}) => (
	<AbsoluteFill>
		<FondScene fond={fonds[0]} />
		{fonds[2] > 0 && (
			<AbsoluteFill style={{opacity: fonds[2]}}>
				<FondScene fond={fonds[1]} />
			</AbsoluteFill>
		)}
		{children}
		<Socle pose={pose} allume={allume} cone={cone} />
		{modele && <Pot3D modele={modele} pose={pose} />}
		<Paillettes f={f} pose={pose} force={force} />
	</AbsoluteFill>
);

/* ---------------- le statut WhatsApp de l'accroche ---------------- */
const Statut: React.FC<{f: number; casse: number; montre: number; avance: number; texte: number}> = ({f, casse, montre, avance, texte}) => {
	const apres = f - casse;
	const brise = apres >= 0;
	const tombe = (i: number) => (brise ? Math.max(0, apres - i) : 0);
	const mots = PAGES[0].mots;
	const t = f / FPS;
	const reste = Math.max(0, 3599 - Math.floor(f * 1.7));
	return (
		<AbsoluteFill style={{opacity: montre, pointerEvents: 'none'}}>
			{/* les barres du statut */}
			{Array.from({length: 6}, (_, i) => {
				const w = (1008 - 5 * 8) / 6;
				const d = tombe(i * 0.6);
				return (
					<div key={i} style={{position: 'absolute', left: 36 + i * (w + 8), top: 166 + d * d * 2.2, width: w, height: 7, borderRadius: 4,
						background: 'rgba(255,255,255,0.35)', overflow: 'hidden', transform: `rotate(${d * (i % 2 ? 4 : -5)}deg)`, opacity: brise ? Math.max(0, 1 - d / 14) : 1}}>
						{i === 0 && <div style={{width: `${avance * 100}%`, height: '100%', background: '#fff'}} />}
					</div>
				);
			})}
			{/* l'en-tête */}
			<div style={{position: 'absolute', left: 36, top: 196 - Math.min(140, tombe(0) * 14), opacity: brise ? Math.max(0, 1 - apres / 7) : 1, display: 'flex', alignItems: 'center', gap: 20}}>
				<div style={{width: 72, height: 72, borderRadius: '50%', padding: 4, background: 'conic-gradient(#ffcf3f, #ff9ec4, #ffcf3f)'}}>
					<div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#1b1020', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
						<svg width={40} height={40} viewBox="0 0 40 40">
							<circle cx={20} cy={14} r={8} fill="#cfc6d8" />
							<path d="M5 38 C6 26 34 26 35 38 Z" fill="#cfc6d8" />
						</svg>
					</div>
				</div>
				<div style={{fontFamily: BOITE, color: '#fff', lineHeight: 1.1, textShadow: '0 2px 8px rgba(0,0,0,0.6)'}}>
					<div style={{fontWeight: 600, fontSize: 36}}>Mon statut</div>
					<div style={{fontWeight: 500, fontSize: 28, opacity: 0.8}}>il y a 23 h</div>
				</div>
			</div>
			<div style={{position: 'absolute', right: 40, top: 212 - Math.min(140, tombe(0) * 14), opacity: brise ? Math.max(0, 1 - apres / 7) : 1, fontFamily: BOITE, fontWeight: 700, fontSize: 30,
				color: '#fff', background: 'rgba(232,17,45,0.85)', padding: '8px 18px', borderRadius: 30}}>
				disparaît dans {String(Math.floor(reste / 60)).padStart(2, '0')}:{String(reste % 60).padStart(2, '0')}
			</div>
			{/* la légende du statut : elle se brise en deux */}
			{[0, 1].map((cote) => {
				const dx = brise ? (cote ? 1 : -1) * apres * apres * 3.2 : 0;
				const dy = brise ? apres * apres * 2.6 : 0;
				return (
					<div key={cote} style={{position: 'absolute', left: 60, width: 960, top: 1250, display: 'flex', justifyContent: 'center', opacity: texte * (brise ? Math.max(0, 1 - apres / 10) : 1),
						clipPath: cote ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)', transform: `translate(${dx}px, ${dy}px) rotate(${brise ? (cote ? 1 : -1) * apres * 1.6 : 0}deg)`}}>
						<div style={{background: 'rgba(0,0,0,0.6)', borderRadius: 22, padding: '18px 34px', fontFamily: BOITE, fontWeight: 700, fontSize: 66, color: '#fff', textAlign: 'center', lineHeight: 1.12}}>
							{mots.map((w, i) => (
								<span key={i} style={{color: t >= w.d - 0.02 && t < 2.5 ? C.or : '#fff'}}>
									{w.m.replace('vingt-quatre', '24').replace('heures…', 'H.').replace('heures', 'H.')}{' '}
								</span>
							))}
						</div>
					</div>
				);
			})}
			{/* les éclats de la vitre */}
			{brise && apres < 22 && (
				<svg width={L} height={H} style={{position: 'absolute', inset: 0}}>
					{Array.from({length: 20}, (_, i) => {
						const a = random('ea' + i) * Math.PI * 2;
						const v = 14 + random('ev' + i) * 30;
						const x = 540 + Math.cos(a) * v * apres;
						const y = 1300 + Math.sin(a) * v * apres + apres * apres * 1.4;
						const s = 14 + random('es' + i) * 30;
						return <polygon key={i} points={`0,${-s} ${s * 0.7},${s * 0.6} ${-s * 0.6},${s * 0.4}`} transform={`translate(${x} ${y}) rotate(${apres * 25 * (random('er' + i) - 0.5)})`}
							fill="rgba(235,245,255,0.75)" stroke="#fff" strokeWidth={2} opacity={Math.max(0, 1 - apres / 22)} />;
					})}
				</svg>
			)}
		</AbsoluteFill>
	);
};

/* ---------------- la boîte de dialogue de jeu ---------------- */
const Boite: React.FC<{f: number; visible: number}> = ({f, visible}) => {
	if (visible <= 0.001) return null;
	const t = f / FPS;
	let p = 0;
	for (let i = 0; i < PAGES.length; i++) if (t >= PAGES[i].d - 0.02) p = i; // pas d'image de boîte vide entre deux pages
	const page = PAGES[p];
	const finie = t > page.mots[page.mots.length - 1].f + 0.12;
	return (
		<div style={{position: 'absolute', left: 44, top: 1196, width: 852, transform: `perspective(1200px) translateY(${(1 - visible) * 460}px) rotateX(${(1 - visible) * 55}deg)`, transformOrigin: '50% 100%', opacity: Math.min(1, visible * 1.6)}}>
			<div style={{position: 'absolute', left: 30, top: -50, display: 'flex', gap: 10, alignItems: 'center', zIndex: 2}}>
				<div style={{fontFamily: JEU, fontSize: 44, color: C.encre, background: C.or, border: `6px solid ${C.encre}`, borderRadius: 22, padding: '2px 24px 0'}}>BAUME PAILLETÉ</div>
				<div style={{fontFamily: JEU, fontSize: 34, color: C.creme, background: C.encre, borderRadius: 18, padding: '6px 16px 2px'}}>9 000 F</div>
			</div>
			<div style={{background: C.creme, border: `6px solid ${C.encre}`, borderRadius: 34, padding: '38px 40px 30px', minHeight: 236,
				boxShadow: `0 14px 0 ${C.encre}, 0 34px 60px rgba(0,0,0,0.45)`, fontFamily: BOITE, fontWeight: 600, fontSize: 52, lineHeight: 1.2, color: C.encre}}>
				{page.mots.map((w, i) => {
					const vu = lin(f, fr(w.d) - 2, fr(w.d) + 2);
					const dit = t >= w.d - 0.03 && t < w.f + 0.08;
					return (
						<span key={p + '-' + i} style={{display: 'inline-block', marginRight: 14, opacity: vu, transform: `translateY(${(1 - vu) * 14}px) scale(${dit ? 1.05 : 1})`,
							color: dit ? '#b4570f' : C.encre}}>
							{w.m}
						</span>
					);
				})}
			</div>
			{finie && (
				<div style={{position: 'absolute', right: 34, bottom: 18, fontFamily: JEU, fontSize: 40, color: '#b4570f', transform: `translateY(${Math.abs(Math.sin(f / 4)) * -10}px)`}}>▼</div>
			)}
		</div>
	);
};

/* ---------------- les grands mots ---------------- */
const Punch: React.FC<{f: number; a: number; b: number; txt: string[]; y: number; taille?: number; couleur?: string; rot?: number}> = ({f, a, b, txt, y, taille = 132, couleur = C.or, rot = -3}) => {
	if (!entre(f, a, b)) return null;
	const s = ressort(f, a, 280, 13);
	const sortie = lin(f, b - 4, b);
	return (
		<div style={{position: 'absolute', left: 0, width: L, top: y, textAlign: 'center', fontFamily: JEU, fontSize: taille, lineHeight: 1.02, color: couleur,
			WebkitTextStroke: `${Math.round(taille / 10)}px ${C.encre}`, paintOrder: 'stroke fill', textShadow: `0 ${Math.round(taille / 14)}px 0 ${C.encre}`,
			transform: `perspective(900px) rotateX(${(1 - s) * -75}deg) scale(${(0.35 + 0.65 * s) * (1 + sortie * 0.15)}) rotate(${rot}deg)`, opacity: 1 - sortie,
			filter: `drop-shadow(${(1 - lin(f, a, a + 8)) * 14}px 0 0 rgba(255,40,120,0.75)) drop-shadow(${(1 - lin(f, a, a + 8)) * -14}px 0 0 rgba(0,220,255,0.75))`}}>
			{txt.map((l, i) => (
				<div key={i}>{l}</div>
			))}
		</div>
	);
};

/* ---------------- les cousins des statuts ---------------- */
const DESSINS: React.ReactNode[] = [
	// la basket
	<path key="b" d="M20 120 C20 95 45 92 60 80 L95 52 C108 42 122 48 128 60 C140 82 168 92 196 98 C214 102 222 112 222 124 L222 138 L20 138 Z M20 138 L222 138 L222 150 L20 150 Z" fill="#f3efe7" />,
	// le parfum
	<g key="p">
		<rect x={96} y={20} width={48} height={30} rx={6} fill="#d9c8a0" />
		<rect x={108} y={48} width={24} height={16} fill="#e9e2d0" />
		<rect x={58} y={62} width={124} height={120} rx={22} fill="#f3efe7" />
	</g>,
	// le sac
	<g key="s">
		<path d="M80 70 C80 20 160 20 160 70" stroke="#f3efe7" strokeWidth={12} fill="none" />
		<path d="M45 70 L195 70 L210 180 L30 180 Z" fill="#f3efe7" />
	</g>,
	// le gâteau
	<g key="g">
		<rect x={50} y={110} width={140} height={70} rx={10} fill="#f3efe7" />
		<rect x={75} y={58} width={90} height={56} rx={10} fill="#efe6d6" />
		<rect x={116} y={30} width={8} height={28} fill="#f3efe7" />
		<ellipse cx={120} cy={26} rx={6} ry={9} fill="#ffcf3f" />
	</g>,
	// la robe sur son cintre
	<g key="r">
		<path d="M120 14 C110 14 110 30 120 30 L120 36 M72 56 L120 36 L168 56" stroke="#f3efe7" strokeWidth={6} fill="none" />
		<path d="M92 56 L148 56 L140 96 L196 186 L44 186 L100 96 Z" fill="#f3efe7" />
	</g>,
];
const TEINTES = [
	['#7d5cff', '#3a2a8c'],
	['#00a884', '#00594a'],
	['#ff8a3d', '#a8401a'],
	['#ff5fa2', '#9c1f5b'],
	['#2e8bff', '#173f8c'],
];
const LEGENDES = ['Dispo', 'Arrivage', 'Promo', 'Nouveau', 'Sur commande'];
const CARTES = [
	{x: 540, y: 905, r: 0, s: 1, z: 5},
	{x: 250, y: 950, r: -7, s: 0.86, z: 4},
	{x: 830, y: 950, r: 7, s: 0.86, z: 4},
	{x: 60, y: 1000, r: -13, s: 0.74, z: 3},
	{x: 1020, y: 1000, r: 13, s: 0.74, z: 3},
];
const ORDRE_POUF = [3, 1, 0, 2, 4];

const Cousins: React.FC<{f: number}> = ({f}) => {
	const pouf = E('pouf');
	return (
		<AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 45%, #1c1638 0%, #0b0a1a 70%, #05050d 100%)'}}>
			{CARTES.map((c, i) => {
				const arrive = ressort(f, T.cousins + 2 + i * 2, 170, 16);
				const kp = ORDRE_POUF.indexOf(i);
				const tp = pouf + kp * 3;
				const parti = f >= tp;
				const k = f - tp;
				const w = 360, h = 640;
				return (
					<React.Fragment key={i}>
						{!parti && (
							<div style={{position: 'absolute', left: c.x - w / 2, top: c.y - h / 2, width: w, height: h, zIndex: c.z, borderRadius: 32, overflow: 'hidden',
								transform: `translateX(${(1 - arrive) * 900}px) rotate(${c.r}deg) scale(${c.s})`, boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
								background: `linear-gradient(160deg, ${TEINTES[i][0]}, ${TEINTES[i][1]})`}}>
								<div style={{position: 'absolute', inset: 0, filter: 'blur(7px)'}}>
									<svg width={w} height={h} viewBox="0 0 240 427">
										<g transform="translate(0 110)">{DESSINS[i]}</g>
									</svg>
								</div>
								{[0, 1, 2].map((j) => (
									<div key={j} style={{position: 'absolute', left: 16 + j * 112, top: 16, width: 104, height: 6, borderRadius: 3, background: 'rgba(255,255,255,0.35)', overflow: 'hidden'}}>
										<div style={{width: `${j === 0 ? Math.min(100, lin(f, T.cousins, pouf, 10, 100) + i * 9) : 0}%`, height: '100%', background: '#fff'}} />
									</div>
								))}
								<div style={{position: 'absolute', left: 0, right: 0, bottom: 150, textAlign: 'center'}}>
									<span style={{fontFamily: BOITE, fontWeight: 700, fontSize: 40, color: '#fff', background: 'rgba(0,0,0,0.45)', padding: '6px 18px', borderRadius: 14}}>{LEGENDES[i]}</span>
								</div>
								{f >= E('combien') - 4 + i * 3 && (
									<div style={{position: 'absolute', left: 22, bottom: 40, transform: `scale(${ressort(f, E('combien') - 4 + i * 3, 300, 14)})`, transformOrigin: '0 100%',
										background: '#fff', color: '#1c1c1c', fontFamily: BOITE, fontWeight: 600, fontSize: 34, padding: '12px 20px', borderRadius: '22px 22px 22px 6px',
										boxShadow: '0 6px 18px rgba(0,0,0,0.3)'}}>
										C'est combien ?
									</div>
								)}
							</div>
						)}
						{parti && k < 20 && (
							<svg width={L} height={H} style={{position: 'absolute', inset: 0, zIndex: 9}}>
								{Array.from({length: 26}, (_, j) => {
									const a = random('pa' + i + j) * Math.PI * 2;
									const v = 6 + random('pv' + i + j) * 26;
									const d = v * (1 - Math.exp(-k / 6)) * 6;
									const r = 6 + random('pr' + i + j) * 16;
									return <circle key={j} cx={c.x + Math.cos(a) * d} cy={c.y + Math.sin(a) * d - k * 2} r={r * (1 - k / 22)} fill={j % 5 === 0 ? C.or : '#e9e4f5'} opacity={0.9 * (1 - k / 20)} />;
								})}
							</svg>
						)}
					</React.Fragment>
				);
			})}
			{f >= E('disparus') && (
				<div style={{position: 'absolute', left: 0, width: L, top: 790, textAlign: 'center', fontFamily: CARTE, fontWeight: 800, fontSize: 92, color: 'rgba(255,255,255,0.85)',
					letterSpacing: '0.06em', opacity: lin(f, E('disparus'), E('disparus') + 6)}}>
					00:00:00
				</div>
			)}
		</AbsoluteFill>
	);
};

/* ---------------- le choix « OUI / NON » ---------------- */
const Choix: React.FC<{f: number}> = ({f}) => {
	const a = E('voir') - 3;
	const choisi = E('ou') + 5;
	if (!entre(f, a, T.zoom + 2)) return null;
	const s = ressort(f, a, 260, 15);
	const flash = f >= choisi ? Math.floor((f - choisi) / 2) % 2 === 0 : false;
	return (
		<div style={{position: 'absolute', left: 300, top: 360, width: 480, transform: `scale(${s})`, transformOrigin: '50% 0%', background: C.creme, border: `6px solid ${C.encre}`,
			borderRadius: 26, boxShadow: `0 10px 0 ${C.encre}`, display: 'flex', justifyContent: 'space-around', padding: '14px 10px 8px', fontFamily: JEU, fontSize: 64, color: C.encre}}>
			<span style={{color: flash ? '#b4570f' : C.encre}}>
				<span style={{opacity: f >= choisi || Math.floor(f / 6) % 2 === 0 ? 1 : 0.15}}>▶</span> OUI
			</span>
			<span style={{opacity: 0.55}}>NON</span>
		</div>
	);
};

/* ---------------- LE ZOOM : du rayon jusqu'au globe ---------------- */
const D = Math.PI / 180;
const GLOBE = {lon0: 8, lat0: 4, R: 410, cx: 540, cy: 930};
const proj = (lon: number, lat: number) => {
	const p = lat * D, l = lon * D, p0 = GLOBE.lat0 * D, l0 = GLOBE.lon0 * D;
	const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l - l0);
	return {
		x: GLOBE.cx + GLOBE.R * Math.cos(p) * Math.sin(l - l0),
		y: GLOBE.cy - GLOBE.R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l - l0)),
		v: cosc > 0,
	};
};
// le Bénin dans sa carte (niveau 4) : même échelle en longitude et en latitude (cos 9° ≈ 0,99)
const BPX = 233;
const bx = (lon: number) => 182 + (lon - 0.763) * BPX;
const by = (lat: number) => 241.5 + (12.384 - lat) * BPX;
const BENIN_D = BENIN.map(([lo, la], i) => `${i ? 'L' : 'M'}${bx(lo).toFixed(1)} ${by(la).toFixed(1)}`).join(' ') + 'Z';
// l'Afrique, dessinée à grands traits (repères de côte), pour le globe
const AFRIQUE: [number, number][] = [
	[-5.9, 35.8], [-2, 35.1], [1, 36.5], [3, 36.8], [8.6, 36.9], [10.2, 37.2], [11.1, 35.2], [10.1, 34.2], [11.5, 33.1], [15.2, 32.3], [18, 30.6], [20, 31], [20.1, 32.3],
	[22, 32.9], [25, 31.6], [29, 30.9], [31, 31.6], [32.3, 31.3], [32.6, 29.9], [34, 26.6], [35.5, 23.9], [37.2, 21], [38.4, 18], [39.7, 15.5], [41.5, 13.9], [43.3, 12],
	[44.5, 10.4], [47, 11.2], [51.3, 11.8], [51, 10.4], [49, 6], [47.5, 4], [45.3, 2], [42.5, -0.5], [41, -2], [39.7, -4.5], [39.3, -6.8], [39.7, -9.5], [40.5, -11],
	[40.6, -15], [37, -17.5], [35.3, -21], [35.5, -24], [32.6, -25.9], [32.9, -28], [31, -29.9], [28.5, -32.5], [25.6, -34], [22, -34.2], [20, -34.8], [18.4, -34.2],
	[18, -32], [17, -29], [15.1, -26.6], [14.5, -22.9], [13.2, -20], [11.8, -17], [12, -13.5], [13.6, -12], [13.2, -8.8], [12.2, -6], [11.9, -4.8], [9.4, -1], [9.4, 0.4],
	[9.6, 3], [9.7, 4], [8.5, 4.5], [6.5, 4.3], [5.5, 5.5], [4.4, 6.3], [3.4, 6.4], [2.4, 6.35], [1.2, 6.1], [-0.2, 5.6], [-2, 4.8], [-4, 5.2], [-7.5, 4.4], [-9.5, 5.4],
	[-11.5, 6.9], [-13.2, 8.5], [-13.7, 9.5], [-15, 10.9], [-16.7, 12.4], [-17.4, 14.7], [-16.5, 16.2], [-16, 18.1], [-16.2, 19.5], [-17.05, 20.8], [-16, 23.7],
	[-14.6, 25.8], [-13.2, 27.1], [-11.5, 28.3], [-9.8, 29.9], [-9.6, 32], [-8.5, 33.3], [-6.8, 34.1],
];
const MADAGASCAR: [number, number][] = [[49.3, -12], [50.4, -15.3], [49.4, -17], [48, -21], [47.1, -24.9], [45.2, -25.6], [43.6, -23.4], [43.3, -21.6], [44.4, -19.5], [44, -17], [46.3, -15.7], [48, -13.5]];
const chemin = (pts: [number, number][]) => pts.map(([lo, la], i) => {
	const p = proj(lo, la);
	return `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
}).join(' ') + 'Z';
const BENIN_CENTRE = proj(2.3, 9.3);
const COTONOU_B = {x: bx(COTONOU[0]), y: by(COTONOU[1])};

const NIV = (() => {
	const K = [1, 3.2, 3, 7, 10, BPX / (GLOBE.R * D)];
	const A: [number, number][] = [[540, 960], [540, 1000], [540, 900], [560, 1030], [COTONOU_B.x, COTONOU_B.y], [BENIN_CENTRE.x, BENIN_CENTRE.y]];
	const s = [0, 0, 0, 0, 0, 1];
	const O: [number, number][] = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
	for (let i = 4; i >= 0; i--) {
		s[i] = s[i + 1] / K[i + 1];
		O[i] = [O[i + 1][0] + A[i + 1][0] * s[i + 1] - 540 * s[i], O[i + 1][1] + A[i + 1][1] * s[i + 1] - 960 * s[i]];
	}
	const u = s.map((x) => Math.log(x / s[0]));
	const Cc = s.map((x, i) => [O[i][0] + 540 * x, O[i][1] + 960 * x]);
	return {s, O, u, C: Cc};
})();

const camera = (u: number) => {
	const n = NIV.u;
	let c = NIV.C[0];
	if (u >= n[5]) c = NIV.C[5];
	else
		for (let i = 0; i < 5; i++)
			if (u >= n[i] && u <= n[i + 1]) {
				const p = (u - n[i]) / (n[i + 1] - n[i]);
				c = [NIV.C[i][0] + (NIV.C[i + 1][0] - NIV.C[i][0]) * p, NIV.C[i][1] + (NIV.C[i + 1][1] - NIV.C[i][1]) * p];
			}
	const Z = Math.exp(-u) / NIV.s[0];
	return {c, Z};
};
/* les couches à peindre : de la plus intérieure qui couvre tout l'écran jusqu'aux plus petites */
const couches = (u: number) => {
	const toutes = [0, 1, 2, 3, 4, 5].map((i) => {
		const {c, Z} = camera(u);
		const sc = NIV.s[i] * Z;
		const tx = (NIV.O[i][0] - c[0]) * Z + 540, ty = (NIV.O[i][1] - c[1]) * Z + 960;
		const couvre = sc >= 0.995 && tx <= 0.5 && ty <= 0.5 && tx + L * sc >= L - 0.5 && ty + H * sc >= H - 0.5;
		return {i, sc, couvre, tf: `translate(${tx}px, ${ty}px) scale(${sc})`};
	});
	const base = toutes.find((x) => x.couvre)?.i ?? 5;
	return toutes.filter((x) => x.i <= base && x.sc >= 0.015).reverse();
};
/* une couche plus petite que l'écran se fond dans celle qui l'entoure ; l'écran du téléphone garde ses bords */
const FONDU = [0.05, 0.05, 0.05, 0.12, 0.3];
const habit = (i: number, sc: number): React.CSSProperties => {
	if (i === 5 || sc >= 0.995) return {};
	if (i === 1) return {borderRadius: 126, overflow: 'hidden'};
	if (i === 3 || i === 4) {
		/* la ville se fond dans le pays, le pays dans le globe : ovale doux, qui ne devient l'écran entier qu'à pleine taille */
		const q = 22 + 49 * Math.max(0, Math.min(1, (sc - 0.1) / 0.895));
		const g = `radial-gradient(farthest-corner, black ${q.toFixed(1)}%, transparent ${Math.min(100.5, q + 30).toFixed(1)}%)`;
		return {WebkitMaskImage: g, maskImage: g, opacity: Math.min(1, Math.max(0, (sc - 0.03) / 0.1))};
	}
	const p = 55 + 45 * Math.max(0, Math.min(1, (sc - 0.08) / 0.92));
	const g = `radial-gradient(farthest-corner, black ${p.toFixed(1)}%, transparent ${Math.min(100.5, p + 30).toFixed(1)}%)`;
	return {WebkitMaskImage: g, maskImage: g, opacity: Math.min(1, Math.max(0, (sc - FONDU[i] * 0.4) / FONDU[i]))};
};

const uDuZoom = (f: number) => {
	const k: [number, number][] = [
		[T.zoom, 0],
		[Math.max(T.zoom + 8, E('telephone') - 2), NIV.u[2]],
		[E('cotonou') - 2, NIV.u[3]],
		[E('cotonou') + 14, NIV.u[3] + 0.06 * (NIV.u[4] - NIV.u[3])],
		[E('benin') - 2, NIV.u[4]],
		[E('partout') - 3, NIV.u[5]],
	];
	if (f >= T.plongeDebut) {
		const p = lin(f, T.plongeDebut, T.plongeFin, 0, 1, Easing.inOut(Easing.quad));
		return NIV.u[5] + 0.22 + (NIV.u[1] - NIV.u[5] - 0.22) * p;
	}
	const der = k.length - 1;
	if (f >= k[der][0]) return NIV.u[5] + 0.22 * lin(f, k[der][0], T.plongeDebut, 0, 1, Easing.out(Easing.quad));
	for (let i = 0; i < der; i++) if (f < k[i + 1][0]) return lin(f, k[i][0], k[i + 1][0], k[i][1], k[i + 1][1], doux);
	return NIV.u[5];
};

const Telephone: React.FC = () => (
	<AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 55% at 50% 48%, #18224f 0%, #0a1030 55%, #04061a 100%)'}}>
		<svg width={L} height={H} style={{position: 'absolute', inset: 0}}>
			{Array.from({length: 46}, (_, i) => (
				<circle key={i} cx={random('tb' + i) * L} cy={300 + random('tc' + i) * 1500} r={8 + random('tr' + i) * 40} fill={i % 3 ? '#ffb347' : '#ffe2a6'} opacity={0.05 + random('to' + i) * 0.12} />
			))}
		</svg>
		<div style={{position: 'absolute', left: 540 - 198, top: 900 - 340, width: 396, height: 680, borderRadius: 58, background: 'linear-gradient(145deg, #2c2c36, #0b0b10)',
			boxShadow: '0 0 0 3px #4b4b5c, 0 0 140px rgba(255,190,120,0.35), 0 40px 80px rgba(0,0,0,0.6)'}} />
		<div style={{position: 'absolute', left: 540 - 180, top: 900 - 320, width: 360, height: 640, borderRadius: 42, background: '#000'}} />
		<div style={{position: 'absolute', left: 540 - 46, top: 900 - 308, width: 92, height: 24, borderRadius: 12, background: '#000', zIndex: 3}} />
	</AbsoluteFill>
);

const Cotonou: React.FC = () => (
	<svg width={L} height={H} style={{background: '#050b1f'}}>
		<path d="M0 1330 C200 1310 420 1290 600 1280 C780 1270 940 1255 1080 1245 L1080 1920 L0 1920 Z" fill="#06193c" />
		{Array.from({length: 7}, (_, i) => (
			<path key={i} d={`M0 ${1380 + i * 70} C300 ${1365 + i * 70} 700 ${1340 + i * 70} 1080 ${1320 + i * 70}`} stroke="#1d3f78" strokeWidth={2} fill="none" opacity={0.5} />
		))}
		<path d="M120 560 C160 430 420 400 560 470 C660 520 650 650 600 720 C540 800 380 820 260 780 C150 740 90 660 120 560 Z" fill="#0b2a5c" stroke="#2f62b0" strokeWidth={3} />
		<path d="M588 760 C596 900 604 1100 600 1282" stroke="#0b2a5c" strokeWidth={26} fill="none" />
		{Array.from({length: 320}, (_, i) => {
			const gx = (random('cx' + i) + random('cx2' + i) + random('cx3' + i)) / 3;
			const gy = (random('cy' + i) + random('cy2' + i)) / 2;
			const x = 80 + gx * 920, y = 820 + gy * 440;
			if (y > 1290 - (x / 1080) * 60 || (x > 574 && x < 614)) return null;
			return <circle key={i} cx={x} cy={y} r={1.6 + random('cr' + i) * 3.2} fill={i % 4 ? '#ffc46b' : '#fff1c9'} opacity={0.55 + random('co' + i) * 0.45} />;
		})}
		<path d="M40 1270 C300 1250 700 1225 1060 1205" stroke="#ffcf3f" strokeWidth={4} fill="none" opacity={0.35} />
		<path d="M300 1260 C330 1100 420 960 560 1030 C700 1100 820 1000 900 880" stroke="#ffcf3f" strokeWidth={3} fill="none" opacity={0.3} />
		<text x={300} y={600} fill="#9fc0ff" opacity={0.6} fontSize={34} fontStyle="italic" fontFamily={BOITE} textAnchor="middle">Lac Nokoué</text>
		<text x={540} y={1560} fill="#9fc0ff" opacity={0.5} fontSize={34} fontStyle="italic" fontFamily={BOITE} textAnchor="middle">Océan Atlantique</text>
	</svg>
);

const Benin: React.FC<{f: number}> = ({f}) => (
	<svg width={L} height={H} style={{background: '#040918'}}>
		{Array.from({length: 12}, (_, i) => (
			<line key={'h' + i} x1={0} x2={L} y1={i * 170} y2={i * 170} stroke="#13224a" strokeWidth={2} />
		))}
		{Array.from({length: 8}, (_, i) => (
			<line key={'v' + i} y1={0} y2={H} x1={i * 160} x2={i * 160} stroke="#13224a" strokeWidth={2} />
		))}
		<defs>
			<clipPath id="pays">
				<path d={BENIN_D} />
			</clipPath>
		</defs>
		<path d={BENIN_D} fill="none" stroke={C.or} strokeWidth={14} opacity={0.25} />
		<g clipPath="url(#pays)">
			<rect x={150} y={200} width={bx(0.763) - 150 + 0.4 * 716} height={1520} fill={C.vert} />
			<rect x={bx(0.763) + 0.4 * 716} y={200} width={500} height={by(12.384) - 200 + 718} fill={C.jaune} />
			<rect x={bx(0.763) + 0.4 * 716} y={by(12.384) + 718} width={500} height={900} fill={C.rouge} />
		</g>
		<path d={BENIN_D} fill="none" stroke="#fff" strokeWidth={3} opacity={0.9} />
		<circle cx={COTONOU_B.x} cy={COTONOU_B.y} r={16 + 6 * Math.sin(f / 3)} fill="none" stroke={C.or} strokeWidth={5} />
		<circle cx={COTONOU_B.x} cy={COTONOU_B.y} r={9} fill={C.or} />
	</svg>
);

const DESTINATIONS: [number, number][] = [[-15, 28], [-30, -6], [12, 47], [31, 1], [46, 24], [22, -26], [-4, 51], [56, 8], [-24, 12], [38, -14]];
const Globe: React.FC<{f: number}> = ({f}) => {
	const lignes: React.ReactNode[] = [];
	for (let lo = -180; lo < 180; lo += 20) {
		const pts: string[] = [];
		for (let la = -88; la <= 88; la += 4) {
			const p = proj(lo, la);
			if (p.v) pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
			else if (pts.length) {
				lignes.push(<polyline key={'m' + lo + la} points={pts.join(' ')} fill="none" stroke="#2d4d9a" strokeWidth={1.6} opacity={0.6} />);
				pts.length = 0;
			}
		}
		if (pts.length) lignes.push(<polyline key={'m' + lo} points={pts.join(' ')} fill="none" stroke="#2d4d9a" strokeWidth={1.6} opacity={0.6} />);
	}
	for (let la = -60; la <= 60; la += 20) {
		const pts: string[] = [];
		for (let lo = -180; lo <= 180; lo += 4) {
			const p = proj(lo, la);
			if (p.v) pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
		}
		lignes.push(<polyline key={'p' + la} points={pts.join(' ')} fill="none" stroke="#2d4d9a" strokeWidth={1.6} opacity={0.6} />);
	}
	const a0 = E('voit') - 2;
	const ben = proj(2.3, 9.3);
	const vb = proj(0.763 + 0.4 * 3.071, 9.3).x;
	return (
		<svg width={L} height={H}>
			<defs>
				<radialGradient id="mer" cx="42%" cy="38%" r="70%">
					<stop offset="0%" stopColor="#14306e" />
					<stop offset="70%" stopColor="#0a1a45" />
					<stop offset="100%" stopColor="#050c26" />
				</radialGradient>
				<radialGradient id="halo" cx="50%" cy="50%" r="50%">
					<stop offset="80%" stopColor="#5a8cff" stopOpacity={0.45} />
					<stop offset="100%" stopColor="#5a8cff" stopOpacity={0} />
				</radialGradient>
				<clipPath id="ben-globe">
					<path d={chemin(BENIN)} />
				</clipPath>
			</defs>
			<circle cx={GLOBE.cx} cy={GLOBE.cy} r={GLOBE.R * 1.14} fill="url(#halo)" />
			<circle cx={GLOBE.cx} cy={GLOBE.cy} r={GLOBE.R} fill="url(#mer)" />
			{lignes}
			<path d={chemin(AFRIQUE)} fill="#123d3a" stroke={C.or} strokeWidth={2.5} strokeOpacity={0.8} />
			<path d={chemin(MADAGASCAR)} fill="#123d3a" stroke={C.or} strokeWidth={2} strokeOpacity={0.8} />
			<g clipPath="url(#ben-globe)">
				<rect x={ben.x - 60} y={ben.y - 60} width={vb - ben.x + 60} height={120} fill={C.vert} />
				<rect x={vb} y={ben.y - 60} width={70} height={60} fill={C.jaune} />
				<rect x={vb} y={ben.y} width={70} height={60} fill={C.rouge} />
			</g>
			<path d={chemin(BENIN)} fill="none" stroke="#fff" strokeWidth={1.4} />
			{DESTINATIONS.map(([lo, la], i) => {
				const q = proj(lo, la);
				const p = lin(f, a0 + i * 2, a0 + i * 2 + 14, 0, 1, Easing.out(Easing.cubic));
				if (p <= 0 || !q.v) return null;
				const mx = (ben.x + q.x) / 2, my = (ben.y + q.y) / 2;
				const dx = mx - GLOBE.cx, dy = my - GLOBE.cy;
				const n = Math.hypot(dx, dy) || 1;
				const lift = 80 + 0.25 * Math.hypot(q.x - ben.x, q.y - ben.y);
				const cx = mx + (dx / n) * lift, cy = my + (dy / n) * lift;
				const L2 = 2 * Math.hypot(q.x - ben.x, q.y - ben.y) + 2 * lift;
				const t = p;
				const hx = (1 - t) * (1 - t) * ben.x + 2 * (1 - t) * t * cx + t * t * q.x;
				const hy = (1 - t) * (1 - t) * ben.y + 2 * (1 - t) * t * cy + t * t * q.y;
				return (
					<g key={i}>
						<path d={`M${ben.x} ${ben.y} Q${cx} ${cy} ${q.x} ${q.y}`} fill="none" stroke={C.or} strokeWidth={3.5} strokeDasharray={L2} strokeDashoffset={L2 * (1 - p)} strokeLinecap="round" />
						<circle cx={hx} cy={hy} r={7} fill="#fff" />
						{p >= 1 && <circle cx={q.x} cy={q.y} r={8 + ((f - a0 - i * 2) % 20) * 1.2} fill="none" stroke={C.or} strokeWidth={3} opacity={1 - ((f - a0 - i * 2) % 20) / 20} />}
					</g>
				);
			})}
			<circle cx={ben.x} cy={ben.y} r={7} fill={C.or} />
		</svg>
	);
};

const Ciel: React.FC<{f: number}> = ({f}) => (
	<AbsoluteFill style={{background: '#02030c'}}>
		<svg width={L} height={H}>
			{Array.from({length: 170}, (_, i) => (
				<circle key={i} cx={random('sx' + i) * L} cy={random('sy' + i) * H} r={0.8 + random('sr' + i) * 2.2} fill="#fff"
					opacity={0.25 + 0.6 * Math.abs(Math.sin(f / (8 + random('st' + i) * 14) + i))} />
			))}
		</svg>
	</AbsoluteFill>
);

const EtiquetteCarte: React.FC<{f: number; a: number; b: number; titre: string[]; sous?: string}> = ({f, a, b, titre, sous}) => {
	if (!entre(f, a, b)) return null;
	const s = ressort(f, a, 240, 18);
	const o = 1 - lin(f, b - 4, b);
	return (
		<>
		<div style={{position: 'absolute', left: 0, top: 0, width: L, height: 640, opacity: o,
			background: 'linear-gradient(180deg, rgba(4,9,24,0.92) 0%, rgba(4,9,24,0.8) 55%, rgba(4,9,24,0) 100%)'}} />
		<div style={{position: 'absolute', left: 0, width: L, top: 250, textAlign: 'center', opacity: o, transform: `translateY(${(1 - s) * 40}px)`}}>
			{titre.map((l, i) => (
				<div key={i} style={{fontFamily: CARTE, fontWeight: 800, fontSize: Math.min(104, 860 / (l.length * 1.1)), color: '#fff', letterSpacing: '0.06em', lineHeight: 1.1,
					textShadow: '0 4px 24px rgba(0,0,0,0.85), 0 0 2px #000'}}>
					{l}
				</div>
			))}
			<div style={{margin: '18px auto 0', width: 220 * s, height: 6, borderRadius: 3, background: C.or}} />
			{sous && <div style={{marginTop: 16, fontFamily: CARTE, fontWeight: 600, fontSize: 30, color: C.or, letterSpacing: '0.12em', textShadow: '0 2px 10px #000'}}>{sous}</div>}
		</div>
		</>
	);
};

/* ---------------- les preuves (la vraie boutique, le vrai téléphone) ---------------- */
const Clip: React.FC<{src: string; de: number; a: number; t0: number; rate?: number; w?: number; h?: number; oy?: number; filtre?: string}> = ({
	src, de, a, t0, rate = 1, w = L, h = H, oy, filtre,
}) => (
	<Sequence from={de} durationInFrames={Math.max(1, a - de)} layout="none">
		<AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
			<OffthreadVideo src={fichier(src)} muted trimBefore={Math.round(t0 * FPS)} playbackRate={rate}
				style={{position: 'absolute', left: (L - w) / 2, top: oy ?? (H - h) / 2, width: w, height: h, filter: filtre}} />
		</AbsoluteFill>
	</Sequence>
);
const IW = 1080, IH = 2335;
const MESSAGE = 'Bonjour, je voudrais commander (boutique 3D INA Luxury) :\n• 1 × Baume Pailleté\nTotal : 9 000 F';

const Toucher: React.FC<{f: number; a: number; x: number; y: number; glisse?: number}> = ({f, a, x, y, glisse = 0}) => {
	if (!entre(f, a, a + 18)) return null;
	const k = f - a;
	const gx = x + glisse * lin(k, 2, 14, 0, 1, doux);
	return (
		<>
			<div style={{position: 'absolute', left: gx - 34, top: y - 34, width: 68, height: 68, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', boxShadow: '0 0 0 6px rgba(255,207,63,0.6)',
				opacity: 1 - lin(k, 12, 18)}} />
			<div style={{position: 'absolute', left: x - 34 - k * 5, top: y - 34 - k * 5, width: 68 + k * 10, height: 68 + k * 10, borderRadius: '50%', border: `5px solid ${C.or}`, opacity: 1 - k / 14}} />
		</>
	);
};

const Succes: React.FC<{f: number; a: number}> = ({f, a}) => {
	if (!entre(f, a, a + 40)) return null;
	const s = ressort(f, a, 300, 14);
	const o = 1 - lin(f, a + 34, a + 40);
	return (
		<div style={{position: 'absolute', left: 140, width: 800, top: 1220, transform: `scale(${s})`, opacity: o, display: 'flex', alignItems: 'center', gap: 26,
			background: 'linear-gradient(180deg, #2a1c12, #160e09)', border: `5px solid ${C.or}`, borderRadius: 30, padding: '22px 30px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)'}}>
			<div style={{width: 92, height: 92, borderRadius: '50%', background: C.or, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: JEU, fontSize: 64, color: C.encre}}>✓</div>
			<div>
				<div style={{fontFamily: CARTE, fontWeight: 600, fontSize: 24, letterSpacing: '0.14em', color: C.or}}>SUCCÈS DÉBLOQUÉ</div>
				<div style={{fontFamily: JEU, fontSize: 60, color: C.creme, lineHeight: 1.05}}>Dans le panier !</div>
			</div>
		</div>
	);
};

const Bulle: React.FC<{f: number; a: number; b: number}> = ({f, a, b}) => {
	if (!entre(f, a, b)) return null;
	const n = Math.round(MESSAGE.length * lin(f, a + 3, Math.max(a + 6, b - 14)));
	const s = ressort(f, a, 240, 16);
	return (
		<div style={{position: 'absolute', left: 90, width: 820, top: 250, transform: `scale(${s})`, transformOrigin: '50% 0'}}>
			<div style={{fontFamily: BOITE, fontWeight: 600, fontSize: 34, color: '#fff', marginBottom: 14, textShadow: '0 2px 10px #000'}}>WhatsApp · le message s'écrit tout seul</div>
			<div style={{background: '#d9fdd3', color: '#111b21', borderRadius: '28px 28px 6px 28px', padding: '26px 30px', fontFamily: BOITE, fontWeight: 500, fontSize: 40, lineHeight: 1.3,
				whiteSpace: 'pre-wrap', minHeight: 200, boxShadow: '0 18px 40px rgba(0,0,0,0.5)'}}>
				{MESSAGE.slice(0, n)}
				{n < MESSAGE.length && <span style={{opacity: Math.floor(f / 4) % 2 ? 1 : 0}}>|</span>}
			</div>
		</div>
	);
};

/* ---------------- l'émotion : les cousins retrouvent un rayon ---------------- */
const PLACES = [
	{x: 230, y: 640, w: 230},
	{x: 540, y: 600, w: 230},
	{x: 850, y: 640, w: 230},
	{x: 250, y: 1040, w: 230},
	{x: 830, y: 1040, w: 230},
];
const Famille: React.FC<{f: number}> = ({f}) => {
	const a = T.emotion + 2;
	const ray = E('rayon2') - 3;
	return (
		<>
			{PLACES.map((p, i) => {
				const s = ressort(f, a + i * 3, 160, 15);
				const on = lin(f, ray + i * 2, ray + i * 2 + 6);
				const beau = f >= E('beaux') ? 0.5 + 0.5 * Math.sin((f - E('beaux')) / 5 + i) : 0;
				const bob = Math.sin(f / 9 + i) * 8 * (1 - on);
				const pose: Pose = {x: p.x, y: p.y, w: p.w, rot: 0, saut: 0, ecrase: 0, penche: 0};
				return (
					<React.Fragment key={i}>
						<Socle pose={pose} allume={on} />
						<svg width={p.w} height={p.w * 0.85} viewBox="0 0 240 200" style={{position: 'absolute', left: p.x - p.w / 2, top: p.y - p.w * 0.85 + bob, opacity: s,
							transform: `scale(${0.6 + 0.4 * s})`, transformOrigin: '50% 100%', filter: `drop-shadow(0 0 ${10 + 18 * beau}px rgba(255,207,63,${0.35 + 0.4 * beau}))`}}>
							<g transform="translate(0 0)">{DESSINS[i]}</g>
						</svg>
					</React.Fragment>
				);
			})}
		</>
	);
};

/* ---------------- l'appel : « Écris BOUTIQUE » ---------------- */
const Commentaire: React.FC<{f: number}> = ({f}) => {
	const a = E('ecris');
	if (!entre(f, a - 4, T.boucle + 4)) return null;
	const s = ressort(f, a - 4, 220, 16);
	const mot = 'BOUTIQUE';
	const n = Math.round(mot.length * lin(f, a + 2, E('boutique_f') + 2));
	const poste = f >= E('commentaire');
	const o = 1 - lin(f, T.boucle, T.boucle + 4);
	return (
		<div style={{opacity: o}}>
			{poste && (
				<div style={{position: 'absolute', left: 70, width: 800, top: 880, transform: `scale(${ressort(f, E('commentaire'), 260, 14)})`, transformOrigin: '0 100%', display: 'flex', alignItems: 'center',
					gap: 22, background: 'rgba(255,255,255,0.96)', borderRadius: 30, padding: '18px 24px', boxShadow: '0 16px 40px rgba(0,0,0,0.45)'}}>
					<div style={{width: 70, height: 70, borderRadius: '50%', background: 'linear-gradient(135deg, #ffcf3f, #ff9ec4)', flex: 'none'}} />
					<div style={{flex: 1, fontFamily: BOITE}}>
						<div style={{fontWeight: 600, fontSize: 28, color: '#777'}}>toi · à l'instant</div>
						<div style={{fontWeight: 700, fontSize: 48, color: '#111'}}>BOUTIQUE</div>
					</div>
					<svg width={60} height={56} viewBox="0 0 24 22" style={{transform: `scale(${1 + 0.4 * Math.max(0, 1 - (f - E('commentaire') - 6) / 8) * (f >= E('commentaire') + 6 ? 1 : 0)})`}}>
						<path d="M12 21 C5 15 1 11.5 1 7 C1 3.7 3.6 1 7 1 C9 1 10.8 2 12 3.6 C13.2 2 15 1 17 1 C20.4 1 23 3.7 23 7 C23 11.5 19 15 12 21Z"
							fill={f >= E('commentaire') + 6 ? '#ff3b5c' : 'none'} stroke={f >= E('commentaire') + 6 ? '#ff3b5c' : '#999'} strokeWidth={2} />
					</svg>
				</div>
			)}
			<div style={{position: 'absolute', left: 70, width: 800, top: 1010, transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 16}}>
				<div style={{flex: 1, height: 96, borderRadius: 48, background: 'rgba(255,255,255,0.95)', display: 'flex', alignItems: 'center', padding: '0 34px', fontFamily: BOITE,
					boxShadow: '0 12px 30px rgba(0,0,0,0.4)'}}>
					{n === 0 || poste ? (
						<span style={{fontWeight: 500, fontSize: 36, color: '#8a8a8a'}}>Ajouter un commentaire…</span>
					) : (
						<span style={{fontWeight: 700, fontSize: 44, color: '#111'}}>
							{mot.slice(0, n)}
							<span style={{opacity: Math.floor(f / 4) % 2 ? 1 : 0, color: C.or2}}>|</span>
						</span>
					)}
				</div>
				<div style={{width: 96, height: 96, borderRadius: '50%', background: C.or, display: 'flex', alignItems: 'center', justifyContent: 'center',
					transform: `scale(${n === mot.length && !poste ? 1 + 0.12 * Math.abs(Math.sin(f / 3)) : 1})`}}>
					<svg width={44} height={44} viewBox="0 0 24 24">
						<path d="M3 11 L21 3 L14 21 L11 13 Z" fill={C.encre} />
					</svg>
				</div>
			</div>
		</div>
	);
};

/* ---------------- la composition ---------------- */
const P_ACCROCHE: Pose = {x: 540, y: 1030, w: 600, rot: 0, saut: 0, ecrase: 0, penche: 0};
const P_RAYON: Pose = {x: 540, y: 1060, w: 540, rot: 0, saut: 0, ecrase: 0, penche: 0};
const P_FAMILLE: Pose = {x: 540, y: 1040, w: 300, rot: 0, saut: 0, ecrase: 0, penche: 0};
const P_APPEL: Pose = {x: 540, y: 820, w: 400, rot: 0, saut: 0, ecrase: 0, penche: 0};
const melange = (a: Pose, b: Pose, p: number): Pose => ({
	x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: a.w + (b.w - a.w) * p, rot: a.rot + (b.rot - a.rot) * p, saut: a.saut + (b.saut - a.saut) * p,
	ecrase: a.ecrase + (b.ecrase - a.ecrase) * p, penche: a.penche + (b.penche - a.penche) * p,
});

const poseDuPot = (f: number, env: number): Pose => {
	let p: Pose;
	if (f < T.casse) p = {...P_ACCROCHE};
	else if (f < T.boucle) {
		p = f < T.emotion ? {...P_RAYON} : f < T.cta ? {...P_FAMILLE} : {...P_APPEL};
		if (f < T.casse + 12) p = melange(P_ACCROCHE, P_RAYON, lin(f, T.casse, T.casse + 12, 0, 1, doux));
		if (entre(f, T.emotion, T.emotion + 10)) p = melange(P_RAYON, P_FAMILLE, lin(f, T.emotion, T.emotion + 10, 0, 1, doux));
		if (entre(f, T.cta, T.cta + 10)) p = melange(P_FAMILLE, P_APPEL, lin(f, T.cta, T.cta + 10, 0, 1, doux));
	} else p = melange(P_APPEL, P_ACCROCHE, lin(f, T.boucle, T.boucle + 12, 0, 1, doux));
	// le saut quand le statut se brise
	if (entre(f, T.casse, T.casse + 13)) p.saut = 300 * Math.sin((Math.PI * (f - T.casse)) / 13);
	const atterrit = T.casse + 13;
	if (f >= atterrit) p.ecrase += 0.2 * Math.exp(-(f - atterrit) / 4) * Math.cos((f - atterrit) / 1.6);
	// il parle : il s'étire avec la voix, se balance doucement
	p.ecrase -= 0.06 * env;
	const fin = lin(f, DUREE - 14, DUREE - 2, 1, 0);
	p.rot = (0.28 * Math.sin(f / 32) + 0.05 * Math.sin(f / 7) * env) * fin * Math.min(1, f / 10);
	p.penche = 0.04 * Math.sin(f / 11) * env;
	// ULTRA DYNAMIQUE : des tours complets en 3D, qui finissent toujours étiquette face à nous
	const tour = (a: number, n: number, k = 1) => (f >= a && f < a + n ? -2 * Math.PI * k * (1 - lin(f, a, a + n, 0, 1, Easing.out(Easing.cubic))) : 0);
	p.rot += tour(T.casse, 16) + tour(T.retour, 16, -1) + tour(E('rayon') - 2, 14) + tour(T.cta, 16, -1) + tour(T.boucle, 14);
	if (entre(f, E('rayon') - 2, E('rayon') + 10)) p.saut += 150 * Math.sin((Math.PI * (f - E('rayon') + 2)) / 12);
	// il sort à gauche pour laisser la place aux cousins, revient par la droite
	p.x += f < T.retour ? -1000 * lin(f, T.cousins, T.cousins + 8, 0, 1, Easing.in(Easing.cubic)) : 1000 * (1 - lin(f, T.retour, T.retour + 10, 0, 1, Easing.out(Easing.cubic)));
	// il bascule vers nous en retombant (profondeur)
	p.bascule = 0.35 * Math.exp(-Math.max(0, f - (T.casse + 13)) / 5) * (f >= T.casse + 13 ? 1 : 0) + 0.12 * env;
	// il rebondit sur les mots de l'appel
	if (f >= T.cta && f < T.boucle) p.saut += 24 * Math.abs(Math.sin((f - T.cta) / 5)) * env;
	return p;
};

/* ---------------- la caméra : rien n'est jamais immobile ---------------- */
const cameraGlobale = (f: number) => {
	const IMPACTS = [T.casse, E('pouf'), E('disparus'), E('demenage') - 2, E('rayon') - 2, T.zoom, T.plongeDebut, T.plongeFin, E('panier') - 2, E('message'), E('vends') - 1, T.boucle];
	let sc = 1.045 + 0.02 * Math.sin(f / 37), dx = 0, dy = 0, rz = 0.4 * Math.sin(f / 53);
	for (const t of IMPACTS) {
		const a = f - t;
		if (a < 0 || a > 16) continue;
		const k = Math.exp(-a / 3.2);
		sc += 0.09 * k * Math.cos(a * 0.8);
		dx += 26 * k * (random('sx' + t + a) * 2 - 1);
		dy += 26 * k * (random('sy' + t + a) * 2 - 1);
		rz += 1.6 * k * (random('sr' + t + a) * 2 - 1);
	}
	let flou = 0, etire = 1;
	for (const t of [T.cousins, T.retour, T.emotion, T.cta, T.plongeFin, T.panier]) {
		const a = Math.abs(f - t);
		if (a < 4) {
			flou = Math.max(flou, 9 * (1 - a / 4));
			etire = Math.max(etire, 1 + 0.08 * (1 - a / 4));
		}
	}
	return {transform: `translate(${dx}px, ${dy}px) rotate(${rz}deg) scale(${sc * etire}, ${sc})`, filter: flou > 0.2 ? `blur(${flou.toFixed(1)}px)` : undefined};
};

export const Pot: React.FC = () => {
	const f = useCurrentFrame();
	const modele = useModele();
	const env = ENV[Math.min(f, ENV.length - 1)] ?? 0;
	const pose = poseDuPot(f, env);
	const enZoom = f >= T.zoom && f < T.plongeFin;
	const u = enZoom ? uDuZoom(f) : 0;

	// les fonds de la scène du pot
	let fonds: [Fond, Fond, number] = ['statut', 'rayon', lin(f, T.casse, T.casse + 6)];
	if (f >= T.emotion - 6) fonds = ['rayon', 'nuit', lin(f, T.emotion - 6, T.emotion + 4)];
	if (f >= T.boucle) fonds = ['nuit', 'statut', lin(f, T.boucle, T.boucle + 12)];
	const allume = f < T.retour ? 0.55 : f < T.emotion ? lin(f, E('rayon') - 2, E('rayon') + 4, 0.55, 1) : f < T.cta ? 0.8 : lin(f, T.boucle, T.boucle + 10, 0.8, 0.3);

	const potVisible = f < T.cousins + 9 || (f >= T.retour && f < T.plongeFin) || f >= T.emotion - 6;
	const statutMontre = f < T.casse + 16 ? 1 : f >= T.boucle + 4 ? lin(f, T.boucle + 4, T.boucle + 14) : 0;
	const statutAvance = f < T.casse ? f / T.casse : 0;
	const statutCasse = f < T.boucle ? T.casse : 1e9;
	const boiteVisible = Math.min(
		lin(f, E('moi1'), E('moi1') + 10, 0, 1, Easing.out(Easing.back(1.4))),
		1 - lin(f, T.zoom - 2, T.zoom + 6) + lin(f, T.emotion - 4, T.emotion + 6),
		1 - lin(f, DUREE - 9, DUREE - 1),
	);

	const scene = (
		<Scene f={f} modele={modele} pose={pose} fonds={fonds} allume={allume} force={0.35 + env * 0.8} cone={f >= T.casse && f < T.boucle + 8}>
			{f >= T.emotion - 6 && f < T.boucle + 10 && <AbsoluteFill style={{opacity: 1 - lin(f, T.boucle, T.boucle + 10)}}><Famille f={f} /></AbsoluteFill>}
		</Scene>
	);

	return (
		<AbsoluteFill style={{background: C.nuit, fontFamily: BOITE, overflow: 'hidden'}}>
			<AbsoluteFill style={cameraGlobale(f)}>
			{/* 1. la scène du pot (hors zoom) */}
			{potVisible && !enZoom && scene}

			{/* 2. les cousins des statuts */}
			{entre(f, T.cousins, T.retour + 10) && (
				<AbsoluteFill style={{opacity: lin(f, T.cousins, T.cousins + 6) - lin(f, T.retour, T.retour + 10), transform: `translateX(${-lin(f, T.retour, T.retour + 10, 0, 1, Easing.in(Easing.cubic)) * 300}px)`}}>
					<Cousins f={f} />
				</AbsoluteFill>
			)}

			{/* 3. le zoom : du rayon jusqu'au globe, puis la plongée */}
			{enZoom && (
				<AbsoluteFill>
					<Ciel f={f} />
					{couches(u).map(({i, sc, tf}) => (
						<div key={i} style={{position: 'absolute', left: 0, top: 0, width: L, height: H, transformOrigin: '0 0', transform: tf, ...habit(i, sc)}}>
							{i === 5 && <Globe f={f} />}
							{i === 4 && <Benin f={f} />}
							{i === 3 && <Cotonou />}
							{i === 2 && <Telephone />}
							{i === 1 && <Img src={fichier('boutique.jpg')} style={{width: L, height: H}} />}
							{i === 0 && potVisible && scene}
						</div>
					))}
					{f >= T.plongeDebut && (
						<svg width={L} height={H} style={{position: 'absolute', inset: 0}}>
							{Array.from({length: 40}, (_, i) => {
								const a = (i / 40) * Math.PI * 2 + random('w' + i) * 0.2;
								const v = lin(f, T.plongeDebut, T.plongeDebut + 6) * (1 - lin(f, T.plongeFin - 5, T.plongeFin));
								const r0 = 160 + random('wr' + i) * 300;
								const r1 = r0 + 300 + random('wl' + i) * 500;
								return <line key={i} x1={540 + Math.cos(a) * r0} y1={960 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={960 + Math.sin(a) * r1} stroke="#fff" strokeWidth={3}
									opacity={0.55 * v} strokeLinecap="round" />;
							})}
						</svg>
					)}
					<EtiquetteCarte f={f} a={Math.max(T.zoom + 6, E('telephone') - 2)} b={E('cotonou') - 3} titre={['DANS UN', 'TÉLÉPHONE']} />
					<EtiquetteCarte f={f} a={E('cotonou') - 2} b={E('benin') - 3} titre={['COTONOU']} sous="6°21′ N · 2°25′ E" />
					<EtiquetteCarte f={f} a={E('benin') - 2} b={E('voit') - 2} titre={['BÉNIN']} sous="AFRIQUE DE L'OUEST" />
					<EtiquetteCarte f={f} a={E('voit') - 1} b={T.plongeDebut + 2} titre={['ON ME VOIT', 'DE PARTOUT']} />
				</AbsoluteFill>
			)}

			{/* 4. les preuves : la vraie prise iPhone, puis le vrai panier */}
			<Clip src="tiktok-ina/iphone.mp4" de={T.plongeFin} a={T.panier} t0={Math.max(6.6, 12.9 - 1.45 * ((E('panier') + 2 - T.plongeFin) / FPS))} rate={1.45} w={IW} h={IH} oy={-207} />
			{entre(f, T.plongeFin, T.plongeFin + 6) && <AbsoluteFill style={{background: '#fff', opacity: 1 - lin(f, T.plongeFin, T.plongeFin + 6)}} />}
			<Toucher f={f} a={E('tourne') - 1} x={470} y={600} glisse={300} />
			<Toucher f={f} a={E('panier') - 6} x={705} y={1597} />
			<Succes f={f} a={E('panier') - 2} />
			<Clip src="tiktok-ina/ina-panier.mp4" de={T.panier} a={T.emotion} t0={0.1} rate={0.8} oy={0} filtre={`brightness(${f >= E('message') ? 0.55 : 1})`} />
			<Toucher f={f} a={E('message') - 3} x={686} y={1660} />
			<Bulle f={f} a={E('message')} b={T.emotion} />

			{/* 5. le statut de l'accroche (et de la boucle) */}
			{statutMontre > 0 && (
				<Statut f={f < T.boucle ? f : 0} casse={statutCasse} montre={statutMontre} avance={f < T.boucle ? statutAvance : 0} texte={f < T.boucle ? 1 : lin(f, DUREE - 8, DUREE - 1)} />
			)}

			{/* 6. l'appel */}
			{f >= T.cta && <Commentaire f={f} />}

			{/* 7. les grands mots */}
			<Punch f={f} a={E('moi1')} b={T.cousins} txt={['MOI,', 'JE RESTE.']} y={250} taille={150} />
			<Punch f={f} a={E('pouf')} b={E('disparus')} txt={['POUF !']} y={300} taille={170} couleur="#ffffff" rot={4} />
			<Punch f={f} a={E('disparus')} b={T.retour + 2} txt={['DISPARUS.']} y={320} taille={150} couleur="#ff9ec4" />
			<Punch f={f} a={E('demenage') - 2} b={E('rayon') - 2} txt={["J'AI", 'DÉMÉNAGÉ.']} y={250} taille={130} />
			<Punch f={f} a={E('rayon') - 2} b={E('voir') - 3} txt={["J'AI UN", 'RAYON.']} y={250} taille={140} />
			<Punch f={f} a={T.plongeDebut} b={T.plongeFin} txt={['ENTRE.']} y={300} taille={170} couleur="#ffffff" />
			<Punch f={f} a={E('tourne') - 1} b={E('panier') - 3} txt={['TOURNE-MOI.']} y={230} taille={130} />
			<Punch f={f} a={E('vends') - 1} b={T.boucle} txt={['TU VENDS', 'QUELQUE CHOSE ?']} y={240} taille={104} rot={-2} />

			{/* 8. le choix et la boîte de dialogue */}
			<Choix f={f} />
			<Boite f={f} visible={boiteVisible} />

			{/* éclair du statut qui se brise */}
			{entre(f, T.casse, T.casse + 6) && <AbsoluteFill style={{background: '#fff', opacity: 0.85 * (1 - lin(f, T.casse, T.casse + 6))}} />}

			</AbsoluteFill>
			{!M.estime && <Audio src={fichier('mix-pot.wav')} />}
		</AbsoluteFill>
	);
};
