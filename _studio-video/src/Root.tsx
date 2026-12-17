import React from 'react';
import {Composition, Folder} from 'remotion';
import {OuiNon} from './OuiNon';
import {dureeDeLaSerie, FPS, SERIES} from './scripts';
import {Dimanche} from './dimanche/Dimanche';
import {DUREE_TOTALE as DIMANCHE_DUREE, FPS as DIMANCHE_FPS, HAUTEUR as DIMANCHE_H, LARGEUR as DIMANCHE_L} from './dimanche/donnees';
import {Compte} from './lepli/Compte';
import {DUREE_TOTALE, DUREES, HAUTEUR as LEPLI_H, LARGEUR as LEPLI_L} from './lepli/donnees';
import {Fin} from './lepli/Fin';
import {Heure} from './lepli/Heure';
import {Lettre} from './lepli/Lettre';
import {LePli} from './lepli/LePli';
import {Seuil} from './lepli/Seuil';
import {Signature} from './lepli/Signature';
import {DUREE as NEBULA30_DUREE, FPS as NEBULA30_FPS, HAUTEUR as NEBULA30_H, LARGEUR as NEBULA30_L} from './nebula30/donnees';
import {Nebula30} from './nebula30/Nebula30';
import {DUREE as GRAIN35_DUREE, FPS as GRAIN35_FPS, HAUTEUR as GRAIN35_H, LARGEUR as GRAIN35_L} from './grain35/donnees';
import {Grain35} from './grain35/Grain35';
import {FPS as MALETTRE_FPS, HAUTEUR as MALETTRE_H, LARGEUR as MALETTRE_L} from './malettre/donnees';
import {VERSIONS as MALETTRE_VERSIONS, type VersionId as MalettreVersion} from './malettre/minutage';
import {Pub as MalettrePub} from './malettre/Pub';
import {MinuitFilm} from './malettre-minuit/Minuit';
import {DUREE as MINUIT_DUREE, FPS as MINUIT_FPS, HAUTEUR as MINUIT_H, LARGEUR as MINUIT_L} from './malettre-minuit/donnees';
import {Tiktok2011} from './tiktok-20-11/Tiktok';
import {DUREE as TK2011_DUREE, FPS as TK2011_FPS, HAUTEUR as TK2011_H, LARGEUR as TK2011_L} from './tiktok-20-11/donnees';
import {PubEcranNebula169Film, PubEcranNebulaTikTokPiece} from './pub-ecran-nebula/PubEcran';
import {Viral as TiktokHillaryViral, DUREE as TKHV_DUREE, FPS as TKHV_FPS, L as TKHV_L, H as TKHV_H} from './tiktok-hillary/Viral';
import {Teaser as TiktokInaTeaser, DUREE as TKINA_DUREE, FPS as TKINA_FPS, L as TKINA_L, H as TKINA_H} from './tiktok-ina/Teaser';
import {Pot as TiktokInaPot, DUREE as TKPOT_DUREE, FPS as TKPOT_FPS, L as TKPOT_L, H as TKPOT_H} from './tiktok-ina-b/Pot';
import {DUREE as PUBECRAN_DUREE, ECRAN as PUBECRAN_169, FPS as PUBECRAN_FPS, TIKTOK as PUBECRAN_916} from './pub-ecran-nebula/donnees';

/** TikTok : vertical plein cadre, 1080x1920. */
const LARGEUR = 1080;
const HAUTEUR = 1920;

export const Racine: React.FC = () => (
	<>
		{SERIES.map((serie) => (
			<Composition
				key={serie.id}
				id={serie.id}
				component={OuiNon}
				durationInFrames={dureeDeLaSerie(serie)}
				fps={FPS}
				width={LARGEUR}
				height={HAUTEUR}
				defaultProps={{serie}}
			/>
		))}

		{/* La vidéo d'un proche reprise en motion design : sa source reste hors dépôt. */}
		<Composition
			id="dimanche-plan"
			component={Dimanche}
			durationInFrames={DIMANCHE_DUREE}
			fps={DIMANCHE_FPS}
			width={DIMANCHE_L}
			height={DIMANCHE_H}
		/>

		{/* La vidéo de marque NEBULA, 30 s : le tour de magie. La version TikTok
		    (« tu ») attend sa propre voix off : elle n'est pas déclarée tant qu'elle manque. */}
		<Composition
			id="nebula-30s"
			component={Nebula30}
			durationInFrames={NEBULA30_DUREE}
			fps={NEBULA30_FPS}
			width={NEBULA30_L}
			height={NEBULA30_H}
			defaultProps={{registre: 'vous' as const}}
		/>

		{/* Le TikTok du 20/11/2026 : les deux statuts du jour (le conseil, puis la leçon) en vidéo,
		    sans voix, texte animé et bruitages. Rendu à UN onglet : `npm run rendu:tiktok1120`. */}
		<Composition id="tiktok-2026-11-20" component={Tiktok2011} durationInFrames={TK2011_DUREE} fps={TK2011_FPS} width={TK2011_L} height={TK2011_H} />
		{/* TIKTOK VIRAL du salon d'Hillary (2026-12-14) : le téléphone sur le miroir, la plongée, « 1/3 2/3 3/3 ».
		    Son à part : `python _outils/tiktok_hillary_son.py`. Rendu à UN onglet :
		    `node _outils/rendu_morceaux.mjs tiktok-hillary-viral 150 1 public/tiktok-hillary/mix-viral.wav`. */}
		<Composition id="tiktok-hillary-viral" component={TiktokHillaryViral} durationInFrames={TKHV_DUREE} fps={TKHV_FPS} width={TKHV_L} height={TKHV_H} />
		{/* TikTok NEBULA · teaser de la boutique 3D INA, « Le test de minuit » (2026-12-17). Son à part :
		    `python _outils/teaser_ina.py` (écrit aussi `minutage.json`). Rendu à UN onglet :
		    `node _outils/rendu_morceaux.mjs tiktok-ina-teaser 150 1 public/tiktok-ina/mix-teaser.wav`. */}
		<Composition id="tiktok-ina-teaser" component={TiktokInaTeaser} durationInFrames={TKINA_DUREE} fps={TKINA_FPS} width={TKINA_L} height={TKINA_H} />
		{/* TikTok NEBULA · vidéo B « Le pot qui reste » (2026-12-17) : le Baume Pailleté parle (boîte de dialogue de jeu).
		    Son et minutage : `python _outils/pot_ina.py` (estimé sans la voix). Rendu à UN onglet :
		    `node _outils/rendu_morceaux.mjs tiktok-ina-pot 150 1 public/tiktok-ina-b/mix-pot.wav`. */}
		<Composition id="tiktok-ina-pot" component={TiktokInaPot} durationInFrames={TKPOT_DUREE} fps={TKPOT_FPS} width={TKPOT_L} height={TKPOT_H} />

		{/* La pub « écran filmé, motion design » (21/11/2026) : le film 16:9, puis le même film sur un moniteur dans
		    une pièce sombre, en 9:16. Tout le minutage vient de `pub-ecran-nebula/minutage.json` (`_outils/caler_voix.py`). */}
		<Composition id="PubEcranNebula169" component={PubEcranNebula169Film} defaultProps={{musique: true}} durationInFrames={PUBECRAN_DUREE} fps={PUBECRAN_FPS} width={PUBECRAN_169.l} height={PUBECRAN_169.h} />
		<Composition id="PubEcranNebulaTikTok" component={PubEcranNebulaTikTokPiece} defaultProps={{musique: true}} durationInFrames={PUBECRAN_DUREE} fps={PUBECRAN_FPS} width={PUBECRAN_916.l} height={PUBECRAN_916.h} />

		{/* La publicité de Grain d'Esthétique, l'institut de Jocelyne : 35 s, le grain qui révèle. */}
		<Composition
			id="grain-35s"
			component={Grain35}
			durationInFrames={GRAIN35_DUREE}
			fps={GRAIN35_FPS}
			width={GRAIN35_L}
			height={GRAIN35_H}
		/>

		<Composition
			id="lepli-demo"
			component={LePli}
			durationInFrames={DUREE_TOTALE}
			fps={FPS}
			width={LEPLI_L}
			height={LEPLI_H}
		/>

		{/* Chaque plan est aussi une composition : on le règle seul, sans rejouer
		    les 25 secondes, et un double-clic sur la timeline y saute. */}
		<Folder name="lepli-plans">
			<Composition
				id="lepli-1-seuil"
				component={Seuil}
				durationInFrames={DUREES.seuil}
				fps={FPS}
				width={LEPLI_L}
				height={LEPLI_H}
			/>
			<Composition
				id="lepli-2-lettre"
				component={Lettre}
				durationInFrames={DUREES.lettre}
				fps={FPS}
				width={LEPLI_L}
				height={LEPLI_H}
			/>
			<Composition
				id="lepli-3-compte"
				component={Compte}
				durationInFrames={DUREES.compte}
				fps={FPS}
				width={LEPLI_L}
				height={LEPLI_H}
			/>
			<Composition
				id="lepli-4-signature"
				component={Signature}
				durationInFrames={DUREES.signature}
				fps={FPS}
				width={LEPLI_L}
				height={LEPLI_H}
			/>
			<Composition
				id="lepli-5-heure"
				component={Heure}
				durationInFrames={DUREES.heure}
				fps={FPS}
				width={LEPLI_L}
				height={LEPLI_H}
			/>
			<Composition
				id="lepli-6-fin"
				component={Fin}
				durationInFrames={DUREES.fin}
				fps={FPS}
				width={LEPLI_L}
				height={LEPLI_H}
			/>
		</Folder>

		{/* MA LETTRE À… · « Minuit pile, pour maman » : 16:9 pour YouTube, 60 i/s, posé sur les voix de Mongazi. */}
		<Composition id="malettre-minuit" component={MinuitFilm} durationInFrames={Math.round(MINUIT_DUREE * MINUIT_FPS)} fps={MINUIT_FPS} width={MINUIT_L} height={MINUIT_H} />

		{/* MA LETTRE À… · la pub : 30 s et deux coupes de 15 s, en français et en
		    anglais. Une composition par MP3 de `src/malettre/VOIX.md`. */}
		<Folder name="malettre-pub">
			{(Object.keys(MALETTRE_VERSIONS) as MalettreVersion[]).map((id) => (
				<Composition
					key={id}
					id={`malettre-${id}`}
					component={MalettrePub}
					defaultProps={{version: id}}
					durationInFrames={Math.round(MALETTRE_VERSIONS[id].duree * MALETTRE_FPS)}
					fps={MALETTRE_FPS}
					width={MALETTRE_L}
					height={MALETTRE_H}
				/>
			))}
		</Folder>
	</>
);
