// L'ENTRÉE · le hall de Luxury Club 229 (vague A du 30/11).
// Mongazi : « que le menu soit en totalité 3D, de la profondeur au maximum, qu'on sente que le menu est dans un institut
// de beauté, des réactions et de l'envergure, qui varie en fonction de l'heure, les couleurs vont changer, adaptatif,
// immersif, donner envie aux gens d'explorer les 3 univers ».
// La phrase : une maison de beauté, c'est un SEUIL où la lumière change avec l'heure. Le geste mémorable est donc la
// VERRIÈRE : son ciel suit l'heure du visiteur (aube, jour, heure dorée, nuit), et sa lumière tombe sur le bassin.
// Trois arches profondes ouvrent sur les trois univers, chacune dans sa lumière. Tout est dessiné en code : aucune
// image générée, aucun modèle téléchargé. Les noms et les textes des univers sont LUS dans la page (les cartes du hub).
import { THREE } from "./moteur.js";
import { marbre, platre, plaque, degrade, point, feuille, ambiance, poussiere, boiteArrondie } from "./matieres.js";

const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const R = 7.2;            // le rayon de la rotonde
const HM = 6.4;           // la hauteur des murs
const W2 = 1.25;          // la demi-largeur d'une arche
const HP = 3.9;           // la hauteur de son ouverture (l'imposte est au-dessus)
const D = 2.6;            // la profondeur de la niche derrière l'arche
const ANGLES = [Math.PI + 1.02, Math.PI, Math.PI - 1.02];   // à gauche, au fond, à droite (vus depuis le seuil)
const dir = (a) => new THREE.Vector3(Math.sin(a), 0, Math.cos(a));

// ---------- LES QUATRE LUMIÈRES DU JOUR ----------
// Chaque lumière tient jusqu'à 1 h 30 avant la suivante, puis glisse vers elle : on vit surtout dans une lumière franche.
export const PHASES = [
  { h: 5.5, nom: "aube", ciel: ["#f3a98f", "#fde1cc"], soleil: 0xffb197, iSol: 2.3, hemiH: 0xffc6b2, hemiS: 0x3a2420, iHemi: 0.72,
    lampes: 0.25, rais: 0.42, brume: 0x2a1c1a, expo: 1.03, etoiles: 0, claire: true, env: 0.6,
    phrase: "le jour se lève sur Cotonou, la maison rosit doucement" },
  { h: 9, nom: "jour", ciel: ["#a9cfe6", "#e9f3f8"], soleil: 0xfff6ea, iSol: 3.2, hemiH: 0xfbf8f2, hemiS: 0x6a6052, iHemi: 1.25,
    lampes: 0, rais: 0.34, brume: 0x3a342c, expo: 1.18, etoiles: 0, claire: true, env: 1.15,
    phrase: "plein jour : la verrière baigne le hall de lumière" },
  { h: 16.5, nom: "dore", ciel: ["#ea8a3c", "#f8cc86"], soleil: 0xff9846, iSol: 3.0, hemiH: 0xffae62, hemiS: 0x3a2210, iHemi: 0.66,
    lampes: 0.45, rais: 0.6, brume: 0x2c1c0e, expo: 1.05, etoiles: 0, claire: false, env: 0.5,
    phrase: "fin d'après-midi : la lumière se dore sur le marbre" },
  { h: 19.5, nom: "nuit", ciel: ["#070d24", "#17234a"], soleil: 0x8fa6ff, iSol: 0.5, hemiH: 0x3a3346, hemiS: 0x070605, iHemi: 0.16,
    lampes: 1, rais: 0.14, brume: 0x080706, expo: 1.0, etoiles: 1, claire: false, env: 0.16,
    phrase: "la nuit est tombée : les lampes de la maison s'allument" },
];
const lisse = (t) => t * t * (3 - 2 * t);
// l'état de la lumière à une heure donnée (0 à 24, décimale) : la phase en cours, la suivante, et le mélange des deux
export function lumiereA(h) {
  const n = PHASES.length;
  let i = n - 1;
  for (let k = 0; k < n; k++) if (h >= PHASES[k].h) i = k;
  if (h < PHASES[0].h) i = n - 1;
  const a = PHASES[i], b = PHASES[(i + 1) % n];
  let fin = b.h; if (fin <= a.h) fin += 24;
  let hh = h; if (hh < a.h) hh += 24;
  const m = lisse(Math.max(0, Math.min(1, (hh - (fin - 1.5)) / 1.5)));
  return { a, b, m, phase: m < 0.5 ? a : b };
}

export function entree({ univers, lien, quand }) {
  return async ({ scene, renderer, camera, mobile, calme, outils }) => {
    const { anis } = outils;
    renderer.toneMappingExposure = 1.05;
    scene.background = new THREE.Color(0x0c0a08);
    scene.fog = new THREE.Fog(0x0c0a08, 11, 30);
    scene.environment = ambiance(renderer, { mur: 0x3a3126, chaud: 0xffe2b8, lumieres: [[0, 9, 0, 6, 0.4, 6, 3.4], [-9, 4, 0, 0.4, 5, 8, 1.4], [9, 4, 0, 0.4, 5, 8, 1.4]] });

    const or = new THREE.MeshStandardMaterial({ color: 0xc9a84c, metalness: 1, roughness: 0.26, envMapIntensity: 1.25 });
    const orMat = new THREE.MeshStandardMaterial({ color: 0xb8954a, metalness: 0.85, roughness: 0.42 });
    const ajoute = (m, ombre = true) => { m.castShadow = ombre; m.receiveShadow = true; scene.add(m); return m; };

    // ---------- le sol : marbre noir veiné d'or, poli ----------
    const sol = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 128),
      new THREE.MeshStandardMaterial({ map: marbre(anis, { rep: 3 }), roughness: 0.16, metalness: 0.12, envMapIntensity: 0.9 }));
    sol.rotation.x = -Math.PI / 2; sol.receiveShadow = true; scene.add(sol);
    // un filet d'or incrusté autour du bassin, un autre au pied des murs
    for (const [r, e] of [[2.55, 0.035], [R - 0.35, 0.03]]) {
      const f = new THREE.Mesh(new THREE.RingGeometry(r - e, r + e, 160), or);
      f.rotation.x = -Math.PI / 2; f.position.y = 0.004; f.receiveShadow = true; scene.add(f);
    }

    // ---------- les murs : un enduit à la chaux, ouverts sur les trois arches ----------
    const enduit = new THREE.MeshStandardMaterial({ map: platre(anis, { base: "#efe6d6", rep: 4, taches: 0.7 }), roughness: 0.9, side: THREE.BackSide });
    const da = Math.asin((W2 + 0.02) / R);
    const ouv = ANGLES.map((a) => [a - da, a + da]).sort((x, y) => x[0] - y[0]);
    // les pans pleins, entre les ouvertures (sur tout le tour)
    const pans = [];
    for (let k = 0; k < ouv.length; k++) {
      const fin = ouv[k][1], deb = k + 1 < ouv.length ? ouv[k + 1][0] : ouv[0][0] + Math.PI * 2;
      pans.push([fin, deb - fin]);
    }
    for (const [t0, tl] of pans) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, HM, Math.max(8, Math.round(tl * 40)), 1, true, t0, tl), enduit);
      m.position.y = HM / 2; m.receiveShadow = true; scene.add(m);
    }
    // au-dessus de chaque ouverture, le linteau
    for (const [t0, t1] of ouv) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(R, R, HM - HP, 12, 1, true, t0, t1 - t0), enduit);
      m.position.y = HP + (HM - HP) / 2; m.receiveShadow = true; scene.add(m);
    }
    // la corniche d'or entre les murs et la coupole, et la plinthe
    const corniche = new THREE.Mesh(new THREE.TorusGeometry(R - 0.06, 0.07, 10, 220), or);
    corniche.rotation.x = Math.PI / 2; corniche.position.y = HM; scene.add(corniche);
    const corniLed = new THREE.Mesh(new THREE.TorusGeometry(R - 0.16, 0.025, 6, 220), new THREE.MeshBasicMaterial({ color: 0xffd9a0, toneMapped: false }));
    corniLed.rotation.x = Math.PI / 2; corniLed.position.y = HM + 0.1; scene.add(corniLed);
    const corniLum = new THREE.PointLight(0xffd9a0, 2, 14, 1.2); corniLum.position.set(0, HM - 0.6, 0); scene.add(corniLum);

    // ---------- la coupole et sa verrière ----------
    const ouvVerriere = 0.17;
    const coupole = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 28, 0, Math.PI * 2, ouvVerriere, Math.PI / 2 - ouvVerriere),
      new THREE.MeshStandardMaterial({ map: platre(anis, { base: "#f3ebdc", rep: 3, taches: 0.5 }), roughness: 0.92, side: THREE.BackSide }));
    coupole.scale.y = 0.5; coupole.position.y = HM; coupole.receiveShadow = true; scene.add(coupole);
    const rOcu = R * Math.sin(ouvVerriere), yOcu = HM + 0.5 * R * Math.cos(ouvVerriere);
    const anneauOcu = new THREE.Mesh(new THREE.TorusGeometry(rOcu, 0.06, 10, 96), or);
    anneauOcu.rotation.x = Math.PI / 2; anneauOcu.position.y = yOcu; scene.add(anneauOcu);
    // le ciel de la verrière : un disque peint (redessiné à chaque changement d'heure)
    const cCiel = document.createElement("canvas"); cCiel.width = cCiel.height = 256;
    const gCiel = cCiel.getContext("2d");
    const texCiel = new THREE.CanvasTexture(cCiel); texCiel.colorSpace = THREE.SRGBColorSpace;
    const ciel = new THREE.Mesh(new THREE.CircleGeometry(rOcu + 0.05, 64), new THREE.MeshBasicMaterial({ map: texCiel, toneMapped: false, fog: false }));
    ciel.rotation.x = Math.PI / 2; ciel.position.y = yOcu + 0.02; scene.add(ciel);
    const peindreCiel = (c0, c1) => {
      const d = gCiel.createRadialGradient(128, 128, 0, 128, 128, 128);
      d.addColorStop(0, c1); d.addColorStop(1, c0);
      gCiel.fillStyle = d; gCiel.fillRect(0, 0, 256, 256);
      texCiel.needsUpdate = true;
    };
    // les étoiles, la nuit
    const nEt = 70, posEt = new Float32Array(nEt * 3);
    for (let i = 0; i < nEt; i++) {
      const r = Math.sqrt(Math.random()) * rOcu * 0.95, a = Math.random() * Math.PI * 2;
      posEt[i * 3] = Math.cos(a) * r; posEt[i * 3 + 1] = yOcu + 0.01; posEt[i * 3 + 2] = Math.sin(a) * r;
    }
    const gEt = new THREE.BufferGeometry(); gEt.setAttribute("position", new THREE.BufferAttribute(posEt, 3));
    const etoiles = new THREE.Points(gEt, new THREE.PointsMaterial({ map: point(anis, "255,250,235"), size: 0.07, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    scene.add(etoiles);

    // ---------- la lumière : le soleil (ou la lune) passe par la verrière ----------
    // un projecteur placé AU-DESSUS de la verrière : sa lumière ne tombe que là où le ciel entre (le bassin, l'anneau)
    const soleil = new THREE.SpotLight(0xffffff, 2, 0, 0.36, 0.55, 0);
    soleil.position.set(0.7, yOcu + 3.2, -0.5); soleil.target.position.set(0, 0, 0);
    soleil.castShadow = true;
    soleil.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    soleil.shadow.camera.near = 2; soleil.shadow.camera.far = 20;
    soleil.shadow.bias = -0.0004; soleil.shadow.normalBias = 0.02;
    scene.add(soleil, soleil.target);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x222222, 0.6); scene.add(hemi);
    // le faisceau : un cône de lumière de la verrière au bassin
    // des stries verticales (la lumière qui traverse la poussière), qui s'effacent vers le bas
    const cRais = document.createElement("canvas"); cRais.width = 512; cRais.height = 256;
    { const g = cRais.getContext("2d");
      for (let x = 0; x < 512; x += 2) { const a = 0.08 + Math.pow(Math.abs(Math.sin(x * 0.071) * Math.sin(x * 0.023 + 1.3)), 2) * 0.55; g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x, 0, 2, 256); }
      g.globalCompositeOperation = "destination-in";
      const d = g.createLinearGradient(0, 0, 0, 256); d.addColorStop(0, "rgba(0,0,0,1)"); d.addColorStop(0.6, "rgba(0,0,0,.35)"); d.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = d; g.fillRect(0, 0, 512, 256); }
    const texRais = new THREE.CanvasTexture(cRais);
    const rais = new THREE.Mesh(new THREE.CylinderGeometry(rOcu * 0.96, 1.9, yOcu - 0.4, 64, 1, true),
      new THREE.MeshBasicMaterial({ map: texRais, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, fog: false }));
    rais.position.y = (yOcu + 0.4) / 2; scene.add(rais);
    // la flaque de lumière sur l'eau et le marbre
    const texFlaque = degrade(anis, [[0, "rgba(255,255,255,0.9)"], [0.45, "rgba(255,255,255,0.3)"], [1, "rgba(255,255,255,0)"]], { w: 256, h: 256, radial: true });
    const flaque = new THREE.Mesh(new THREE.CircleGeometry(3.1, 64), new THREE.MeshBasicMaterial({ map: texFlaque, transparent: true, opacity: 0.4,
      depthWrite: false, blending: THREE.AdditiveBlending }));
    flaque.rotation.x = -Math.PI / 2; flaque.position.y = 0.006; scene.add(flaque);
    // et son reflet sur l'eau du bassin
    const flaqueEau = new THREE.Mesh(new THREE.CircleGeometry(1.6, 64), flaque.material);
    flaqueEau.rotation.x = -Math.PI / 2; flaqueEau.position.y = 0.386; scene.add(flaqueEau);

    // ---------- le bassin, et l'anneau de laiton sous la verrière ----------
    const pierre = new THREE.MeshStandardMaterial({ map: marbre(anis, { base: "#1a1510", rep: 1 }), roughness: 0.22, metalness: 0.1 });
    ajoute(new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.84, 0.42, 96, 1, true), pierre)).position.y = 0.21;
    const rebord = ajoute(new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.09, 14, 128), pierre));
    rebord.rotation.x = Math.PI / 2; rebord.position.y = 0.42;
    const eau = new THREE.Mesh(new THREE.CircleGeometry(1.66, 96),
      new THREE.MeshStandardMaterial({ color: 0x0b1518, metalness: 0.9, roughness: 0.05, envMapIntensity: 1.3 }));
    eau.rotation.x = -Math.PI / 2; eau.position.y = 0.38; eau.receiveShadow = true; scene.add(eau);
    // les ronds dans l'eau (un anneau peint qui s'élargit)
    const cRond = document.createElement("canvas"); cRond.width = cRond.height = 256;
    { const g = cRond.getContext("2d"); g.strokeStyle = "rgba(255,255,255,1)";
      for (const [r, w, a] of [[120, 3, 0.9], [96, 2, 0.5], [70, 1.5, 0.3]]) { g.globalAlpha = a; g.lineWidth = w; g.beginPath(); g.arc(128, 128, r, 0, Math.PI * 2); g.stroke(); } }
    const texRond = new THREE.CanvasTexture(cRond);
    const ronds = [0, 1].map(() => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ map: texRond, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      m.rotation.x = -Math.PI / 2; m.position.y = 0.392; scene.add(m); return m;
    });
    // le socle et l'anneau (il tourne lentement ; le toucher change l'heure)
    ajoute(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.5, 32), or)).position.y = 0.55;
    const sculpture = new THREE.Group(); sculpture.position.y = 1.62; scene.add(sculpture);
    const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.042, 24, 180), or); anneau.castShadow = true; sculpture.add(anneau);
    const anneau2 = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.016, 12, 140), or); anneau2.castShadow = true; anneau2.rotation.y = Math.PI / 2; sculpture.add(anneau2);
    const coeur = new THREE.Mesh(new THREE.SphereGeometry(0.06, 32, 16), new THREE.MeshStandardMaterial({ color: 0xfff1cf, emissive: 0xffd590, emissiveIntensity: 0.8, roughness: 0.2 }));
    sculpture.add(coeur);
    const cibleSculpture = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 12), new THREE.MeshBasicMaterial({ visible: false }));
    sculpture.add(cibleSculpture);

    // ---------- le médaillon LC, incrusté dans le marbre devant le bassin ----------
    {
      const c = document.createElement("canvas"); c.width = c.height = 512; const g = c.getContext("2d");
      const d = g.createRadialGradient(256, 210, 30, 256, 256, 256);
      d.addColorStop(0, "#f1d98f"); d.addColorStop(0.6, "#c9a84c"); d.addColorStop(1, "#8a6a22");
      g.fillStyle = d; g.beginPath(); g.arc(256, 256, 252, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(42,29,10,.55)"; g.lineWidth = 6; g.beginPath(); g.arc(256, 256, 226, 0, Math.PI * 2); g.stroke();
      g.fillStyle = "#2a1d0a"; g.textAlign = "center"; g.textBaseline = "middle";
      g.font = "300 230px 'Cormorant Garamond', Georgia, serif"; g.fillText("LC", 256, 262);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = anis;
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), new THREE.MeshStandardMaterial({ map: t, metalness: 0.85, roughness: 0.32, transparent: true }));
      m.rotation.x = -Math.PI / 2; m.position.set(0, 0.006, R - 2.6); m.receiveShadow = true; scene.add(m);
    }

    // ---------- les trois arches, chacune ouverte sur son univers ----------
    // ce que l'on voit au fond de la niche : dessiné en code, d'après le monde 3D de chaque univers
    const vision = {
      clinique: (g, w, h) => {
        const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#f7f2e8"); d.addColorStop(1, "#d9ebe3");
        g.fillStyle = d; g.fillRect(0, 0, w, h);
        // les lattes de chêne de l'accueil
        for (let x = 0; x < w; x += w / 22) { g.fillStyle = "rgba(168,129,88,.32)"; g.fillRect(x, 0, w / 60, h); }
        // la fenêtre de lumière, et l'enseigne LS rétroéclairée
        const f = g.createRadialGradient(w / 2, h * 0.42, 10, w / 2, h * 0.42, w * 0.62);
        f.addColorStop(0, "rgba(255,255,255,.95)"); f.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = f; g.fillRect(0, 0, w, h);
        g.fillStyle = "#b8954a"; g.textAlign = "center"; g.textBaseline = "middle";
        g.font = `400 ${Math.round(w * 0.3)}px 'Cormorant Garamond', Georgia, serif`; g.fillText("LS", w / 2, h * 0.42);
      },
      ina: (g, w, h) => {
        const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, "#1c150c"); d.addColorStop(1, "#090705");
        g.fillStyle = d; g.fillRect(0, 0, w, h);
        // la galerie d'arches d'or qui s'enfonce
        const cx = w / 2, cy = h * 0.5;
        for (let i = 0; i < 9; i++) {
          const k = Math.pow(0.72, i), aw = w * 0.46 * k, ah = h * 0.42 * k, yb = cy + ah * 0.85;
          g.strokeStyle = `rgba(226,196,122,${0.95 - i * 0.09})`; g.lineWidth = Math.max(1.5, 9 * k);
          g.beginPath(); g.moveTo(cx - aw, yb); g.lineTo(cx - aw, cy - ah * 0.15); g.arc(cx, cy - ah * 0.15, aw, Math.PI, 0); g.lineTo(cx + aw, yb); g.stroke();
        }
        const f = g.createRadialGradient(cx, cy, 4, cx, cy, w * 0.4); f.addColorStop(0, "rgba(255,214,140,.55)"); f.addColorStop(1, "rgba(255,214,140,0)");
        g.fillStyle = f; g.fillRect(0, 0, w, h);
      },
      harmo: (g, w, h) => {
        g.fillStyle = "#0c0a07"; g.fillRect(0, 0, w, h);
        const f = g.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, w * 0.7); f.addColorStop(0, "rgba(201,168,76,.32)"); f.addColorStop(1, "rgba(201,168,76,0)");
        g.fillStyle = f; g.fillRect(0, 0, w, h);
        // le profil au fil d'or (celui que trace le cabinet)
        const prof = [[0.30, 1.40], [0.05, 1.45], [-0.18, 1.33], [-0.26, 1.15], [-0.285, 1.03], [-0.255, 0.98], [-0.272, 0.93], [-0.365, 0.80],
          [-0.33, 0.74], [-0.30, 0.70], [-0.315, 0.64], [-0.29, 0.585], [-0.30, 0.52], [-0.24, 0.43], [-0.12, 0.38], [0.02, 0.36], [0.10, 0.20], [0.12, 0.02]];
        g.strokeStyle = "#e2c47a"; g.lineWidth = w * 0.012; g.lineJoin = g.lineCap = "round";
        g.shadowColor = "rgba(226,196,122,.8)"; g.shadowBlur = w * 0.03;
        g.beginPath();
        prof.forEach(([x, y], i) => { const px = w * 0.55 + x * w * 0.62, py = h * 0.86 - y * h * 0.5; i ? g.lineTo(px, py) : g.moveTo(px, py); });
        g.stroke(); g.shadowBlur = 0;
      },
    };
    const teintes = { clinique: 0xdff2ea, ina: 0xffcf86, harmo: 0xe2c47a };
    const fonds = { clinique: 0xe9e2d4, ina: 0x4a3720, harmo: 0x201a12 };
    const arches = [];
    const plaques = [];
    univers.forEach((u, i) => {
      const a = ANGLES[i];
      const g = new THREE.Group();
      g.position.copy(dir(a).multiplyScalar(R));
      g.lookAt(0, 0, 0);
      scene.add(g);
      // la niche : deux joues, un plafond, un fond
      const murNiche = new THREE.MeshStandardMaterial({ color: fonds[u.cle], roughness: 0.75, metalness: 0.05 });
      for (const s of [-1, 1]) {
        const j = new THREE.Mesh(new THREE.PlaneGeometry(D + 0.2, HP), murNiche);
        j.position.set(s * W2, HP / 2, -D / 2 + 0.1); j.rotation.y = -s * Math.PI / 2; j.receiveShadow = true; g.add(j);
      }
      const plafond = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, D + 0.2), murNiche);
      plafond.position.set(0, HP, -D / 2 + 0.1); plafond.rotation.x = Math.PI / 2; g.add(plafond);
      const solN = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, D + 0.2), new THREE.MeshStandardMaterial({ map: marbre(anis, { rep: 1 }), roughness: 0.2 }));
      solN.position.set(0, 0.002, -D / 2 + 0.1); solN.rotation.x = -Math.PI / 2; solN.receiveShadow = true; g.add(solN);
      const cv = document.createElement("canvas"); cv.width = 640; cv.height = 1000;
      vision[u.cle](cv.getContext("2d"), cv.width, cv.height);
      const tv = new THREE.CanvasTexture(cv); tv.colorSpace = THREE.SRGBColorSpace; tv.anisotropy = anis;
      const fondMat = new THREE.MeshBasicMaterial({ map: tv, toneMapped: false, color: new THREE.Color(0.75, 0.75, 0.75) });
      const fond = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HP), fondMat);
      fond.position.set(0, HP / 2, -D); g.add(fond);
      // la lumière de l'univers, qui déborde dans le hall
      const lum = new THREE.PointLight(teintes[u.cle], 1.2, 7.5, 1.6); lum.position.set(0, HP * 0.62, -D * 0.45); g.add(lum);
      // le cadre de laiton : deux pilastres, l'arc de l'imposte, le seuil
      for (const s of [-1, 1]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, HP, 24), or); p.position.set(s * (W2 + 0.02), HP / 2, 0.12); p.castShadow = true; g.add(p);
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.12, 24), or); b.position.set(s * (W2 + 0.02), 0.06, 0.12); g.add(b);
      }
      const arc = new THREE.Mesh(new THREE.TorusGeometry(W2 + 0.02, 0.09, 16, 72, Math.PI), or); arc.position.set(0, HP, 0.12); g.add(arc);
      const linteau = new THREE.Mesh(new THREE.BoxGeometry(2 * W2 + 0.3, 0.1, 0.24), or); linteau.position.set(0, HP, 0.12); g.add(linteau);
      // l'imposte : un vitrail en demi-lune, dans la couleur de l'univers
      const imposteMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(teintes[u.cle]).multiplyScalar(0.55), toneMapped: false, transparent: true, opacity: 0.92 });
      const imposte = new THREE.Mesh(new THREE.CircleGeometry(W2, 48, 0, Math.PI), imposteMat); imposte.position.set(0, HP, 0.06); g.add(imposte);
      for (let r = 0; r < 5; r++) {  // les rayons de laiton de l'imposte
        const t = ((r + 1) / 6) * Math.PI;
        const ray = new THREE.Mesh(new THREE.BoxGeometry(0.03, W2, 0.03), or);
        ray.position.set(Math.cos(t) * W2 / 2, HP + Math.sin(t) * W2 / 2, 0.08); ray.rotation.z = t - Math.PI / 2; g.add(ray);
      }
      // l'enseigne gravée, au-dessus de l'arche
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.46), new THREE.MeshStandardMaterial({
        map: plaque(anis, { w: 1024, h: 180, fond: "#b8954a", lignes: [{ t: u.nom.toUpperCase(), font: "500 66px 'Cormorant Garamond', Georgia, serif", couleur: "#2a1d0a", y: 0.56, espace: "6px" }] }),
        metalness: 0.6, roughness: 0.4, emissive: 0xffffff, emissiveIntensity: 0.32 }));
      pl.material.emissiveMap = pl.material.map;
      pl.position.set(0, HP + W2 + 0.55, 0.16); g.add(pl); plaques.push(pl);
      // ce qu'on touche : l'ouverture entière
      const cible = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HP + W2), new THREE.MeshBasicMaterial({ visible: false }));
      cible.position.set(0, (HP + W2) / 2, 0.2); g.add(cible);
      arches.push({ u, a, g, lum, fondMat, imposteMat, cible, eclat: 0.35, vise: 0.35 });
    });

    // ---------- les appliques (allumées le soir) ----------
    const verreLampe = new THREE.MeshStandardMaterial({ color: 0xfff3dc, emissive: 0xffc77a, emissiveIntensity: 0, roughness: 0.3 });
    const lampes = [];
    const anglesLampes = [Math.PI + 0.5, Math.PI - 0.5, Math.PI + 1.62, Math.PI - 1.62, 0.6, -0.6];
    anglesLampes.forEach((a, i) => {
      const p = dir(a).multiplyScalar(R - 0.12);
      const dos = new THREE.Mesh(boiteArrondie(0.22, 0.5, 0.05, 0.05), orMat); dos.position.set(p.x, 2.7, p.z); dos.lookAt(0, 2.7, 0); scene.add(dos);
      const globe = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.4, 24), verreLampe);
      const pg = dir(a).multiplyScalar(R - 0.22); globe.position.set(pg.x, 2.7, pg.z); scene.add(globe);
      // (30/11, 4K et 60 i/s) seules les deux appliques du fond éclairent vraiment : chaque lumière se paie à chaque pixel
      if (i < 2) { const l = new THREE.PointLight(0xffc27a, 0, 6.5, 1.8); l.position.copy(globe.position); scene.add(l); lampes.push(l); }
    });

    // ---------- les plantes, au pied des murs ----------
    const texFeuille = feuille(anis, { couleur: "#4e6f45", nervure: "#86a676", forme: "large" });
    const matFeuille = new THREE.MeshStandardMaterial({ map: texFeuille, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.7 });
    const matPot = new THREE.MeshStandardMaterial({ color: 0x15120e, roughness: 0.35, metalness: 0.2 });
    [Math.PI + 0.52, Math.PI - 0.52, 0.95, -0.95].forEach((a, i) => {
      const p = dir(a).multiplyScalar(R - 0.75);
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.27, 0.62, 32), matPot); pot.position.set(p.x, 0.31, p.z); pot.castShadow = pot.receiveShadow = true; scene.add(pot);
      const n = mobile ? 7 : 11;
      for (let k = 0; k < n; k++) {
        const f = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.95), matFeuille);
        const t = (k / n) * Math.PI * 2 + i, inc = 0.35 + (k % 3) * 0.22;
        f.position.set(p.x + Math.cos(t) * 0.18, 0.62 + 0.45 + (k % 4) * 0.12, p.z + Math.sin(t) * 0.18);
        f.rotation.set(0, -t, 0); f.rotateX(-inc); f.castShadow = true; scene.add(f);
      }
    });

    // ---------- la poussière de lumière, dans le faisceau ----------
    const pous = poussiere(anis, { n: mobile ? 60 : 130, boite: [2.6, 6, 2.6], centre: [0, 3.4, 0], couleur: "255,240,210", taille: 0.035, opacite: 0.6 });
    if (!calme) scene.add(pous);

    // ---------- LA LUMIÈRE DE L'HEURE ----------
    // l'état courant et l'état visé (on glisse de l'un à l'autre en 1,6 s)
    const C = (x) => new THREE.Color(x);
    const etatDe = (lu) => {
      const { a, b, m } = lu;
      const mix = (x, y) => x + (y - x) * m;
      const cm = (x, y) => C(x).lerp(C(y), m);
      return { iSol: mix(a.iSol, b.iSol), soleil: cm(a.soleil, b.soleil), hemiH: cm(a.hemiH, b.hemiH), hemiS: cm(a.hemiS, b.hemiS),
        iHemi: mix(a.iHemi, b.iHemi), lampes: mix(a.lampes, b.lampes), rais: mix(a.rais, b.rais), brume: cm(a.brume, b.brume),
        expo: mix(a.expo, b.expo), etoiles: mix(a.etoiles, b.etoiles), env: mix(a.env, b.env), c0: C(a.ciel[0]).lerp(C(b.ciel[0]), m), c1: C(a.ciel[1]).lerp(C(b.ciel[1]), m) };
    };
    let courant = null, depart = null, vise = null, tTrans = 1;
    const appliquer = (e) => {
      soleil.color.copy(e.soleil); soleil.intensity = e.iSol;
      hemi.color.copy(e.hemiH); hemi.groundColor.copy(e.hemiS); hemi.intensity = e.iHemi;
      for (const l of lampes) l.intensity = e.lampes * 8;
      verreLampe.emissiveIntensity = 0.15 + e.lampes * 2.2;
      rais.material.opacity = e.rais; rais.material.color.copy(e.soleil);
      flaque.material.opacity = 0.18 + e.rais * 0.5; flaque.material.color.copy(e.soleil);
      scene.fog.color.copy(e.brume); scene.background.copy(e.brume);
      renderer.toneMappingExposure = e.expo;
      scene.environmentIntensity = e.env;
      corniLum.intensity = 0.8 + e.lampes * 4.5; corniLed.material.color.copy(e.soleil).lerp(C(0xffc98a), 0.5 + e.lampes * 0.5);
      etoiles.material.opacity = e.etoiles;
      coeur.material.emissiveIntensity = 0.3 + e.lampes * 0.9;
      peindreCiel("#" + e.c0.getHexString(), "#" + e.c1.getHexString());
      renderer.shadowMap.needsUpdate = true;
    };
    const lerpEtat = (x, y, k) => {
      const o = {};
      for (const cle in x) o[cle] = x[cle] instanceof THREE.Color ? x[cle].clone().lerp(y[cle], k) : x[cle] + (y[cle] - x[cle]) * k;
      return o;
    };
    // l'heure réelle du visiteur, ou une heure d'aperçu (on touche l'anneau, ou « voir à une autre heure »)
    let apercu = null;   // index de PHASES, ou null = l'heure réelle
    const maintenant = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
    const infoHeure = () => {
      const h = apercu == null ? maintenant() : PHASES[apercu].h + 1;
      const lu = apercu == null ? lumiereA(h) : { a: PHASES[apercu], b: PHASES[apercu], m: 0, phase: PHASES[apercu] };
      const d = new Date();
      return { lu, phase: lu.phase, apercu: apercu != null, hh: d.getHours(), mm: d.getMinutes() };
    };
    const regler = (immediat) => {
      const inf = infoHeure();
      vise = etatDe(inf.lu);
      if (immediat || !courant || calme) { courant = vise; tTrans = 1; appliquer(courant); }
      else { depart = courant; tTrans = 0; }
      if (quand.heure) quand.heure(inf);
    };
    regler(true);
    const minuteur = setInterval(() => { if (apercu == null) regler(false); }, 60000);
    lien.heure = {
      suivante() { const i = apercu == null ? PHASES.indexOf(infoHeure().phase) : apercu; apercu = (i + 1) % PHASES.length; regler(false); return PHASES[apercu]; },
      reelle() { apercu = null; regler(false); },
      info: infoHeure,
    };

    // ---------- LES STATIONS ----------
    const etiq = (n, t) => `<div class="s3d-etiq"><b>${String(n).padStart(2, "0")}</b> ${esc(t)}</div>`;
    const viser = (a, recul, decale, y = 2.15, yCam = 1.62) => {
      const d = dir(a), droite = new THREE.Vector3(-Math.cos(a), 0, Math.sin(a));
      const p = d.clone().multiplyScalar(recul).setY(yCam);
      const c = d.clone().multiplyScalar(R).setY(y).addScaledVector(droite, -decale);
      return { p: p.toArray(), c: c.toArray() };
    };
    const stations = [];
    stations.push({ id: "seuil", nom: "Le seuil", cote: "a-gauche",
      cam: { p: [0, 1.75, R - 0.8], c: [-1.6, 2.5, -R] }, camM: { p: [0, 1.6, R - 0.4], c: [0, 1.5, -R] },
      calque: `<div class="s3d-panneau">${etiq(0, "Luxury Club 229")}<h2 class="ent-salut">Bienvenue. Entrez, la maison est ouverte.</h2>
        <p>Trois univers sous un même toit : les soins de la clinique, la boutique INA Luxury et le cabinet d'harmonisation faciale.</p>
        <div class="s3d-actions"><button type="button" class="s3d-btn plein" data-aller="1">Entrer dans le hall</button>
        <a class="s3d-btn" href="#temoignages">Voir nos résultats</a></div></div>`,
      points: [{ p: [0, 3.1, 0], label: "La lumière de l'heure", act: () => lien.moteur && lien.moteur.aller(1) }] });
    stations.push({ id: "verriere", nom: "La verrière", cote: "a-gauche",
      cam: { p: [3.1, 1.0, 3.5], c: [-0.5, 6.1, -0.7] }, camM: { p: [2.0, 0.95, 4.4], c: [0, 6.4, -0.3] },
      calque: `<div class="s3d-panneau">${etiq(1, "La verrière")}<h3>La lumière suit votre heure.</h3>
        <p class="ent-phrase"></p>
        <div class="s3d-actions"><button type="button" class="s3d-btn plein" data-aller="2">Choisir un univers</button>
        <button type="button" class="s3d-btn ent-btn-heure" data-heure-suivante>Voir la maison à une autre heure</button></div></div>` });
    univers.forEach((u, i) => {
      const a = ANGLES[i], gauche = i === 0;
      const k = stations.length;
      const via = i === 0 ? [{ p: [-2.9, 1.7, 2.2], c: [-4, 2.2, -2] }] : [];
      stations.push({ id: u.cle, nom: u.nom, cote: gauche ? "a-droite" : "a-gauche",
        cam: Object.assign(viser(a, -0.2, gauche ? -1.35 : 1.35, 3.0, 3.1), { via }),
        // au téléphone, de l'autre côté du bassin : l'anneau encadre l'arche, et le trajet tourne autour de l'eau
        camM: viser(a, -3.4, 0, 0.7),
        calque: `<div class="s3d-panneau">${etiq(k, u.kicker)}<h3>${esc(u.nom)}</h3><p>${esc(u.desc)}</p>
          <div class="s3d-actions"><a class="s3d-btn plein" href="${esc(u.href)}" data-entrer="${esc(u.cle)}">${esc(u.cta)}</a>
          ${i < univers.length - 1 ? `<button type="button" class="s3d-btn" data-aller="${k + 1}">L'univers voisin</button>` : `<button type="button" class="s3d-btn" data-aller="${k + 1}">Nos résultats</button>`}</div></div>`,
        points: [{ p: dir(a).multiplyScalar(R - 0.4).setY(1.2).toArray(), label: "Entrer", act: () => quand.entrer && quand.entrer(u) }] });
    });
    stations.push({ id: "resultats", nom: "Nos résultats", cote: "a-gauche",
      cam: { p: [-2.7, 1.55, 2.3], c: [0.4, 0.4, -0.2], via: [{ p: [2.9, 1.8, 1.4], c: [0, 0.8, 0] }] },
      camM: { p: [-1.5, 3.3, 3.9], c: [0.1, -0.6, -0.6], via: [{ p: [2.6, 3.0, 2.4], c: [0, 0.6, 0] }] },
      calque: `<div class="s3d-panneau">${etiq(stations.length, "Nos résultats")}<h3>Avant de promettre, on vous montre.</h3>
        <p>Des patientes de Mme Sabrina, photographiées avant et après leurs soins. Choisissez ce qui vous ressemble.</p>
        <div class="s3d-actions"><a class="s3d-btn plein" href="#temoignages">Voir les résultats</a>
        <button type="button" class="s3d-btn" data-aller="0">Revenir au seuil</button></div></div>` });

    // ---------- ce qu'on touche ----------
    const indexStation = (cle) => stations.findIndex((s) => s.id === cle);
    arches.forEach((ar) => {
      ar.cible.userData.act = () => {
        const k = indexStation(ar.u.cle);
        if (lien.moteur && lien.moteur.station() !== k) lien.moteur.aller(k);
        else if (quand.entrer) quand.entrer(ar.u);
      };
    });
    cibleSculpture.userData.act = () => { const p = lien.heure.suivante(); if (quand.anneau) quand.anneau(p); };
    let onde = 0;
    eau.userData.act = () => { onde = 1; if (quand.eau) quand.eau(); };

    // ---------- le survol : l'arche s'éclaire ----------
    let kCourant = 0;
    const majVisees = (survolee) => {
      arches.forEach((ar) => {
        const active = stations[kCourant] && stations[kCourant].id === ar.u.cle;
        ar.vise = ar === survolee ? 1.25 : active ? 1 : 0.35;
      });
    };

    let qualiteBasse = false, tRond = 0;
    return {
      stations,
      cliquables: [...arches.map((a) => a.cible), cibleSculpture, eau],
      surStation(k) { kCourant = k; majVisees(null); },
      survol(o) {
        let x = o; while (x && !arches.some((a) => a.cible === x)) x = x.parent;
        majVisees(x ? arches.find((a) => a.cible === x) : null);
      },
      qualite(q) {
        if (q !== "basse") return;
        qualiteBasse = true;
        scene.remove(pous);
      },
      anime(t, dt) {
        let vivant = false;
        // la lumière qui glisse vers l'heure visée
        if (tTrans < 1 && depart && vise) {
          tTrans = Math.min(1, tTrans + dt / 1.6);
          courant = lerpEtat(depart, vise, lisse(tTrans));
          appliquer(courant);
          vivant = true;
        }
        // les arches : leur lumière monte ou descend
        for (const ar of arches) {
          if (Math.abs(ar.eclat - ar.vise) > 0.004) {
            ar.eclat += (ar.vise - ar.eclat) * Math.min(1, dt * 5);
            ar.lum.intensity = ar.eclat * 2.4;
            const v = 0.55 + ar.eclat * 0.38; ar.fondMat.color.setRGB(v, v, v);
            ar.imposteMat.color.set(teintes[ar.u.cle]).multiplyScalar(0.45 + ar.eclat * 0.45);
            vivant = true;
          }
        }
        // l'anneau tourne, l'eau frémit, la poussière flotte : seulement sous la verrière (seuil, verrière, résultats)
        const sousVerriere = kCourant <= 1 || kCourant === stations.length - 1;
        if (!calme && sousVerriere) {
          sculpture.rotation.y = t * 0.18;
          anneau2.rotation.x = Math.sin(t * 0.4) * 0.35;
          if (!qualiteBasse) pous.userData.animer(dt);
          vivant = true;
        }
        if (!calme && (sousVerriere || onde > 0)) {
          tRond += dt * (0.35 + onde * 1.2);
          ronds.forEach((m, i) => {
            const f = (tRond * 0.5 + i * 0.5) % 1;
            m.scale.setScalar(0.25 + f * 1.4);
            m.material.opacity = (1 - f) * (0.1 + onde * 0.4);
          });
          onde = Math.max(0, onde - dt * 0.5);
          vivant = true;
        }
        return vivant;
      },
      liberer() { clearInterval(minuteur); },
    };
  };
}
