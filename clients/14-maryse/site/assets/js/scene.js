// LA SCÈNE 3D de MARYSE : la bougie du héros sur son socle de marbre, puis la vitrine qu'on fait glisser.
// Une seule toile, une seule boucle (celle d'app.js, qui appelle rendre() à chaque image).
// Ses VRAIES bougies et son coffret sont construits d'après ses photos (potReel, coffret : voir _outils/produits.py) ;
// les savons et les parfums restent des FORMES D'ATTENTE modélisées ici tant que leurs photos ne sont pas arrivées.

import * as THREE from "./vendor/three.module.min.js";

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const etape = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;

// ── les matières peintes une fois dans des toiles ─────────────────────────────────────────────────────────────────────
function toile(l, h, dessin) {
  const c = document.createElement("canvas"); c.width = l; c.height = h;
  dessin(c.getContext("2d"), l, h); return c;
}
function texte(ctx, mot, x, y, espace) {   // lettres espacées, centrées sur x (canvas.letterSpacing n'est pas partout)
  const ls = [...mot].map((ch) => ctx.measureText(ch).width);
  const total = ls.reduce((a, b) => a + b, 0) + espace * (ls.length - 1);
  let cx = x - total / 2;
  [...mot].forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += ls[i] + espace; });
}
function texDe(c, { srgb = true, aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t;
}
function degrade(couleurs) {   // un dégradé radial (ombre de contact, halo, flaque de lumière)
  return texDe(toile(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    couleurs.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  }));
}
function etiquetteBougie(p) {
  return toile(3072, 392, (g, l, h) => {
    g.fillStyle = "#faf9f6"; g.fillRect(0, 0, l, h);
    for (let i = 0; i < 3200; i++) { g.fillStyle = `rgba(110,100,90,${Math.random() * 0.045})`; g.fillRect(Math.random() * l, Math.random() * h, 2, 2); }
    g.fillStyle = "#b58a3c";
    [[16, 3], [28, 1.2], [h - 30, 1.2], [h - 19, 3]].forEach(([y, e]) => g.fillRect(0, y, l, e));
    g.textBaseline = "alphabetic"; g.fillStyle = "#201913"; g.font = "118px Gloock, serif";
    texte(g, "MARYSE", l / 2, 200, 22);
    g.fillStyle = "#7a5a1e"; g.font = "600 34px 'Albert Sans', sans-serif";
    texte(g, p.nom.toUpperCase(), l / 2, 262, 8);
    g.font = "500 25px 'Albert Sans', sans-serif"; g.fillStyle = "#6a5d50";
    texte(g, `${p.senteur} · ${p.contenance}`, l / 2, 312, 3);
  });
}
function etiquetteFlacon(p) {
  return toile(1024, 1024, (g, l, h) => {
    g.clearRect(0, 0, l, h);
    g.strokeStyle = "#c9a14a"; g.lineWidth = 5; g.strokeRect(70, 250, l - 140, 520); g.lineWidth = 2; g.strokeRect(92, 272, l - 184, 476);
    g.fillStyle = "#d9b56a"; g.font = "150px Gloock, serif"; g.textBaseline = "alphabetic";
    texte(g, "MARYSE", l / 2, 520, 18);
    g.font = "600 46px 'Albert Sans', sans-serif"; texte(g, p.nom.toUpperCase(), l / 2, 610, 10);
    g.font = "500 38px 'Albert Sans', sans-serif"; texte(g, p.contenance, l / 2, 680, 6);
  });
}
function reliefSavon() {   // le cachet en relief sur le dessus du savon (carte de relief : blanc = bosse)
  return toile(1024, 700, (g, l, h) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, l, h);
    g.strokeStyle = "#fff"; g.lineWidth = 14; g.beginPath(); g.ellipse(l / 2, h / 2, 380, 230, 0, 0, Math.PI * 2); g.stroke();
    g.lineWidth = 5; g.beginPath(); g.ellipse(l / 2, h / 2, 350, 202, 0, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "#fff"; g.font = "150px Gloock, serif"; g.textBaseline = "middle"; texte(g, "MARYSE", l / 2, h / 2 + 8, 16);
    g.filter = "blur(4px)"; g.drawImage(g.canvas, 0, 0); g.filter = "none";
  });
}
function iconeNote(nom) {   // les notes qui s'échappent : un dessin au trait doré, choisi par la bougie (p.icones)
  return toile(256, 256, (g) => {
    g.strokeStyle = "#a87e32"; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
    g.shadowColor = "rgba(255,240,200,.9)"; g.shadowBlur = 10;
    g.beginPath();
    if (nom === "agrume") {          // une tranche d'agrume
      g.arc(128, 128, 78, 0, Math.PI * 2); g.moveTo(128 + 62, 128); g.arc(128, 128, 62, 0, Math.PI * 2);
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; g.moveTo(128, 128); g.lineTo(128 + Math.cos(a) * 60, 128 + Math.sin(a) * 60); }
    } else if (nom === "fleur") {     // une fleur
      for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; const x = 128 + Math.cos(a) * 46, y = 128 + Math.sin(a) * 46;
        g.moveTo(128, 128); g.quadraticCurveTo(x + Math.cos(a + 1.2) * 40, y + Math.sin(a + 1.2) * 40, x + Math.cos(a) * 26, y + Math.sin(a) * 26);
        g.quadraticCurveTo(x + Math.cos(a - 1.2) * 40, y + Math.sin(a - 1.2) * 40, 128, 128); }
      g.moveTo(140, 128); g.arc(128, 128, 12, 0, Math.PI * 2);
    } else if (nom === "passion") {   // un fruit de la passion ouvert : l'écorce, la pulpe, les graines
      g.arc(128, 128, 80, 0, Math.PI * 2); g.moveTo(128 + 64, 128);
      for (let i = 0; i <= 48; i++) { const a = (i / 48) * Math.PI * 2, r = 62 + Math.sin(a * 9) * 4; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); }
      g.stroke(); g.beginPath();
      for (let i = 0; i < 13; i++) { const a = i * 2.4, r = 14 + (i % 4) * 11; const x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
        g.moveTo(x + 6, y); g.arc(x, y, 6, 0, Math.PI * 2); }
    } else if (nom === "lavande") {   // un brin de lavande : la tige, les épis, deux feuilles
      g.moveTo(128, 236); g.quadraticCurveTo(124, 150, 140, 40);
      for (let i = 0; i < 7; i++) { const y = 54 + i * 15, x = 138 - i * 1.6;
        g.moveTo(x - 4, y); g.ellipse(x - 13, y, 10, 6, -0.5, 0, Math.PI * 2); g.moveTo(x + 22, y + 4); g.ellipse(x + 12, y + 4, 10, 6, 0.5, 0, Math.PI * 2); }
      g.moveTo(127, 200); g.quadraticCurveTo(92, 188, 74, 160); g.moveTo(128, 186); g.quadraticCurveTo(164, 176, 182, 148);
    } else if (nom === "goutte") {    // une goutte de cire
      g.moveTo(128, 34); g.bezierCurveTo(150, 84, 192, 120, 192, 160); g.arc(128, 160, 64, 0, Math.PI);
      g.bezierCurveTo(64, 120, 106, 84, 128, 34); g.moveTo(96, 168); g.quadraticCurveTo(98, 196, 122, 204);
    } else if (nom === "pot") {       // son pot : le couvercle, le verre, l'étiquette
      g.moveTo(66, 62); g.lineTo(190, 62); g.moveTo(70, 46); g.lineTo(186, 46); g.moveTo(66, 46); g.lineTo(66, 62); g.moveTo(190, 46); g.lineTo(190, 62);
      g.moveTo(72, 66); g.lineTo(76, 210); g.quadraticCurveTo(78, 222, 92, 222); g.lineTo(164, 222); g.quadraticCurveTo(178, 222, 180, 210); g.lineTo(184, 66);
      g.rect(98, 112, 60, 64);
    } else {                          // gousse : une gousse et ses feuilles
      g.moveTo(60, 200); g.bezierCurveTo(90, 120, 150, 70, 206, 52); g.moveTo(70, 206); g.bezierCurveTo(104, 130, 160, 84, 210, 62);
      g.moveTo(120, 128); g.quadraticCurveTo(96, 86, 120, 58); g.quadraticCurveTo(140, 96, 120, 128);
      g.moveTo(150, 104); g.quadraticCurveTo(178, 94, 196, 112); g.quadraticCurveTo(170, 124, 150, 104);
    }
    g.stroke();
  });
}
function petale(l, h, creux, ouvre, onde = 0) {   // un pétale de rose moulée : étroit à la base, LARGE et ROND au bord, creusé en coupe
  const geo = new THREE.PlaneGeometry(1, 1, 12, 12);
  const pos = geo.attributes.position;
  for (let j = 0; j < pos.count; j++) {
    const u = pos.getX(j) * 2;                                            // -1 → 1 d'un bord à l'autre
    const t = Math.min(1, Math.max(0, pos.getY(j) + 0.5));               // 0 à la base, 1 au bord
    const larg = 0.34 + 0.66 * Math.sin(Math.min(1, t / 0.72) * Math.PI / 2);   // s'élargit jusqu'aux trois quarts et le reste
    const x = u * larg * l / 2;
    const y = h * t * (1 - 0.34 * u * u * t * t);                        // le haut s'arrondit : les coins descendent
    pos.setXYZ(j, x, y, creux * (x * x) / l - ouvre * t * t * h + onde * h * t * t * Math.sin(u * 4.6 + t * 3));
  }
  geo.computeVertexNormals();
  return geo;
}
function fenetreEtiquette(haut) {   // l'opacité du verre givré au-dessus de la cire : la fenêtre du film d'étiquette est claire
  return toile(512, 128, (g, l, h) => {
    g.fillStyle = "rgb(150,150,150)"; g.fillRect(0, 0, l, h);
    g.fillStyle = "rgb(190,190,190)"; g.fillRect(0, 0, l, h);
    g.filter = "blur(3px)"; g.fillStyle = "rgb(36,36,36)";
    const y0 = (1 - (0.9 - haut) / (1 - haut)) * h;            // le haut du film : à 0,9 de la hauteur du pot
    g.fillRect(l * (0.5 - 54 / 360), y0, l * (108 / 360), h - y0 + 8);
  });
}

// ── l'environnement (les reflets de l'or et du verre) : une pièce claire, une fenêtre chaude ──────────────────────────
function environnement(renderer) {
  const pm = new THREE.PMREMGenerator(renderer);
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xeadcc6, side: THREE.BackSide })));   // un salon chaud (13/12)
  const panneau = (l, h, pos, couleur, force) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(force), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  panneau(5, 4, [-5.5, 2.2, 2], "#fff1d8", 7);    // la fenêtre aux voilages (gauche)
  panneau(2.4, 5, [5.5, 1.5, 1.5], "#ffffff", 3); // un réflecteur
  panneau(8, 1.4, [0, 5.8, 0], "#fff8ee", 3.5);   // la lumière du plafond
  panneau(3, 2, [0, 0.5, -5.8], "#f2dfbf", 1.4);
  panneau(4, 1, [0, -5.8, 0], "#c9a982", 0.6);    // le sol chaud
  panneau(0.8, 5.5, [-4.3, 1.4, -2.0], "#ffffff", 6); // deux bandes de lumière en retrait : le filet blanc sur le verre
  panneau(0.8, 5.5, [4.4, 1.4, -1.5], "#fff4e6", 4.5);
  const t = pm.fromScene(s, 0.035).texture; pm.dispose(); return t;
}

// ── la flamme : une goutte de lumière qui danse (shader), son halo et sa lumière ─────────────────────────────────────
const FLAMME_V = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FLAMME_F = `uniform float uTemps; uniform float uForce; varying vec2 vUv;
void main(){
  float y = vUv.y; vec2 p = vec2(vUv.x * 2.0 - 1.0, y);
  float danse = sin(uTemps * 7.3 + y * 3.0) * 0.07 * y * y + sin(uTemps * 13.1) * 0.03 * y;
  float x = p.x - danse;
  float w = mix(0.62, 0.0, pow(y, 1.35)) * smoothstep(0.0, 0.24, y) + 0.0001;
  w *= 1.0 + 0.07 * sin(uTemps * 21.0 + y * 9.0);
  float d = abs(x) / w;
  float a = smoothstep(1.0, 0.4, d) * smoothstep(1.0, 0.78, y) * smoothstep(0.0, 0.1, y);
  vec3 coeur = vec3(1.0, 0.97, 0.88), bord = vec3(1.0, 0.6, 0.18), bleu = vec3(0.35, 0.5, 1.0);
  vec3 c = mix(bord, coeur, smoothstep(0.85, 0.15, d) * smoothstep(0.95, 0.25, y));
  c = mix(c, bleu, smoothstep(0.2, 0.0, y) * 0.55 * smoothstep(0.7, 0.0, d));
  gl_FragColor = vec4(c * 1.5, a * uForce);
}`;

export async function creerScene({ canvas, produits, faible = false }) {
  try { await Promise.all([document.fonts.load("150px Gloock"), document.fonts.load("600 46px 'Albert Sans'")]); } catch (e) { /* les toiles prendront la police de repli */ }

  // ⚡ DÉFINITION « 4K » ET 60 i/s (13/12, Mongazi : « Les images doivent être en 4k », « plus de 60 images par seconde ») :
  // on dessine à la définition NATIVE de l'écran (jusqu'à 3 pixels par point), et un écran à gros pixels est SURÉCHANTILLONNÉ
  // jusqu'à 2 (un écran 1080p dessiné en 4K), le tout plafonné au nombre de pixels d'un écran 4K.
  // C'est la définition qui cède, jamais la fluidité.
  // ⚡ ANTICRÉNELAGE RALLUMÉ (14/12, Mongazi : « Corrige les escaliers ») : sans MSAA, dès que la finesse tombait à 1
  // (tout écran d'ordinateur à pixels normaux, et ce PC dès le démarrage), le bord du couvercle et le bas du pot faisaient
  // des marches d'escalier. Le coût d'avant (35 % des images) venait du MSAA AJOUTÉ au suréchantillonnage ; à finesse 1,
  // mesuré sur la carte Intel de ce PC au format PC : 60 → 52 i/s. Au téléphone (carte graphique à tuiles), il est presque
  // gratuit. Et la finesse peut maintenant redescendre sans que les bords se crénellent.
  const DPR = Math.min(window.devicePixelRatio || 1, 3);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;      // Khronos PBR Neutral : la tonalité des photos de produits
  renderer.toneMappingExposure = 1.0;
  const PIXELS_4K = 3840 * 2160, PLAFOND = Math.max(DPR, 2);
  let ratioMax = PLAFOND;
  let ratio = faible ? Math.min(DPR, 2) : Math.max(DPR, 1);     // le MSAA lisse déjà : on part à la définition native et on monte s'il tient
  renderer.setPixelRatio(ratio);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.environment = environnement(renderer);
  // la brume du lointain (13/12) : dans la vitrine, les produits voisins se fondent dans la couleur du monde ; au héros
  // elle est repoussée loin derrière tout. Posée AVANT la compilation : tous les matériaux la connaissent d'avance.
  scene.fog = new THREE.Fog(0xe2cdae, 400, 500);   // le beige du mur (13/12)
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  const soleil = new THREE.DirectionalLight(0xffe0b4, 1.7); soleil.position.set(-3.5, 4.5, 3); scene.add(soleil);
  const contre = new THREE.DirectionalLight(0xfff3e2, 0.7); contre.position.set(3, 2.5, -2.5); scene.add(contre);
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xcdb592, 0.45));

  // matières partagées
  const or = new THREE.MeshStandardMaterial({ color: 0xd2a856, metalness: 1, roughness: 0.24, envMapIntensity: 1.3 });
  const verre = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.26,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8, depthWrite: false, side: THREE.FrontSide });
  const ombreTex = degrade([[0, "rgba(52,32,16,.74)"], [0.5, "rgba(52,32,16,.26)"], [1, "rgba(52,32,16,0)"]]);
  // L'OMBRE SUR LE FOND (13/12, « bien séparer les produits de l'arrière-plan ») : chaque produit porte une grande ombre
  // douce sur le mur du fond, derrière lui et décalée vers la droite (la lumière vient d'en haut à gauche). Le fond est la
  // page : cette tache, dessinée par la scène, le fonce là où le produit le cache. Plus loin que lui, elle bouge moins
  // vite quand la caméra tourne ou qu'on glisse : c'est elle qui creuse l'espace. Un sprite : presque rien à dessiner.
  const ombreMurTex = degrade([[0, "rgba(46,28,14,.6)"], [0.42, "rgba(46,28,14,.3)"], [1, "rgba(46,28,14,0)"]]);
  function ombreMur(l, h, x, y, z, force) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ombreMurTex, transparent: true, depthWrite: false, fog: false, opacity: force }));
    s.scale.set(l, h, 1); s.position.set(x, y, z); s.renderOrder = -3; s.userData.force = force; return s;
  }
  const haloTex = degrade([[0, "rgba(255,214,140,1)"], [0.25, "rgba(255,180,90,.45)"], [1, "rgba(255,160,60,0)"]]);
  const flaqueTex = degrade([[0, "rgba(255,226,170,1)"], [0.45, "rgba(255,190,110,.5)"], [1, "rgba(255,170,80,0)"]]);
  const contactTex = degrade([[0, "rgba(40,28,16,.6)"], [0.8, "rgba(40,28,16,.46)"], [0.9, "rgba(40,28,16,.14)"], [1, "rgba(40,28,16,0)"]]);
  // 13/12 : un Emperador CHOCOLAT (veines crème, filets d'or) : la bougie claire s'en détache, le blanc a disparu
  let marbreOk; const marbrePret = new Promise((ok) => { marbreOk = ok; });
  const marbreTex = new THREE.TextureLoader().load("assets/images/marbre-chocolat.webp", () => marbreOk(), undefined, () => marbreOk());
  marbreTex.colorSpace = THREE.SRGBColorSpace; marbreTex.wrapS = marbreTex.wrapT = THREE.RepeatWrapping; marbreTex.repeat.set(2, 0.6); marbreTex.anisotropy = aniso;

  // ── le socle de marbre du héros ─────────────────────────────────────────────────────────────────────────────────────
  const socle = new THREE.Group();
  const pierreMat = new THREE.MeshStandardMaterial({ map: marbreTex, roughness: 0.3, metalness: 0, transparent: true });
  // le flanc du socle s'arrondit et fonce vers le bas (il se posait à plat sur le fond, du même blanc que lui)
  const pierreCote = pierreMat.clone();
  pierreCote.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace("#include <map_fragment>", `#include <map_fragment>
      float nvS = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0.0, 1.0);
      diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.0, 0.9, vMapUv.y / 0.6)) * mix(0.74, 1.0, pow(nvS, 0.55));`);
  };
  pierreCote.customProgramCacheKey = () => "socle-flanc";
  const pierre = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.85, 1.1, 128), [pierreCote, pierreMat, pierreMat]); pierre.position.y = -0.55;
  const anneauMat = or.clone(); anneauMat.transparent = true;
  const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.822, 0.012, 12, 192), anneauMat); anneau.rotation.x = Math.PI / 2;
  const ombreSocle = ombreMur(3.1, 2.3, 0.3, -0.42, -1.35, 0.62);
  socle.add(pierre, anneau, ombreSocle); scene.add(socle);

  // ── les produits ───────────────────────────────────────────────────────────────────────────────────────────────────
  function contact(r, force = 1) {      // l'ombre serrée là où le verre touche la table : c'est elle qui pose l'objet
    const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.3, r * 2.3), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: force }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.005; return m;
  }
  function fusion(geos) {    // plusieurs géométries indexées en une seule (un seul appel de dessin)
    let nv = 0, ni = 0; geos.forEach((g) => { nv += g.attributes.position.count; ni += g.index.count; });
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), idx = new Uint32Array(ni);
    let ov = 0, oi = 0;
    geos.forEach((g) => {
      pos.set(g.attributes.position.array, ov * 3); nor.set(g.attributes.normal.array, ov * 3);
      const ix = g.index.array; for (let k = 0; k < ix.length; k++) idx[oi + k] = ix[k] + ov;
      ov += g.attributes.position.count; oi += ix.length;
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(pos, 3)); out.setAttribute("normal", new THREE.BufferAttribute(nor, 3));
    out.setIndex(new THREE.BufferAttribute(idx, 1)); return out;
  }
  // LE RELIEF DU POT (13/12, « énormément plus de profondeur ») : la photo de l'étiquette s'éclaire elle-même (émissive),
  // ce qui l'aplatissait. Sa lumière propre baisse maintenant vers les bords du cylindre : le pot s'arrondit et se détache
  // du fond clair. Le PIED (pied = true, sous le film des pots givrés) lit la bordure basse de la photo dans un niveau de
  // mipmap très réduit (un flou horizontal qui ne coûte rien) et fonce vers la table.
  function arrondir(mat, pied = false) {
    mat.onBeforeCompile = (sh) => {
      const rond = `totalEmissiveRadiance *= mix(0.3, 1.0, pow(clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 0.75));`;
      let f = sh.fragmentShader;
      if (pied) {
        f = f.replace("#include <map_fragment>", `diffuseColor *= texture2D(map, vec2(vMapUv.x, 0.012), 5.0) * vec4(vec3(mix(0.74, 1.0, smoothstep(0.0, 1.0, vMapUv.y))), 1.0);`)
          .replace("#include <emissivemap_fragment>", `totalEmissiveRadiance *= texture2D(emissiveMap, vec2(vEmissiveMapUv.x, 0.012), 5.0).rgb * mix(0.6, 1.0, vEmissiveMapUv.y);
          ${rond}`);
      } else f = f.replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
          ${rond}`);
      sh.fragmentShader = f;
    };
    mat.customProgramCacheKey = () => (pied ? "pot-pied" : "pot-bande");
    return mat;
  }
  function fresnel(mat, a0, a1, puiss = 2.6) {   // le verre : presque invisible de face, laiteux et brillant sur les bords
    mat.onBeforeCompile = (sh) => {
      // ⚠️ le dernier pixel du contour s'efface (sa largeur est mesurée par fwidth) : sans MSAA, le bord d'un verre plus fin
      // qu'un pixel se dessinait en POINTILLÉS (vu sur l'iPhone le 13/12, autour de Nuit Divine)
      sh.fragmentShader = sh.fragmentShader.replace("#include <opaque_fragment>",
        `float nvF = clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0);
        float frs = pow(1.0 - nvF, ${puiss.toFixed(2)});
        diffuseColor.a = clamp(diffuseColor.a * mix(${a0.toFixed(3)}, ${a1.toFixed(3)}, frs), 0.0, 1.0) * smoothstep(0.0, max(fwidth(nvF) * 1.6, 0.0001), nvF);
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => `fresnel-${a0}-${a1}-${puiss}`;
    return mat;
  }
  // LA ROSE AU TRAVERS DU DÉPOLI (13/12, d'après sa photo prise de dos) : derrière le verre givré, la rose n'est qu'une
  // lueur rose floue. Pour chaque point de la paroi, on suit le regard dans le pot : plus il passe près de la rose, plus
  // le dépoli prend sa couleur et s'épaissit (la forme nette disparaît). Dans la fenêtre du film (verre rendu clair par
  // le film collé) rien ne change : la rose y reste nette, comme sur ses photos de face. La lueur suit la lumière du
  // verre, donc s'allume avec la bougie.
  function lueurRose(mesh, centre, rayon, couleur) {
    const mat = mesh.material, avant = mat.onBeforeCompile, cle = mat.customProgramCacheKey();
    const u = { uRoseC: { value: centre }, uRoseR: { value: rayon }, uRoseCol: { value: new THREE.Color(couleur) }, uCamO: { value: new THREE.Vector3() } };
    mat.onBeforeCompile = (sh, r) => {
      avant(sh, r);
      Object.assign(sh.uniforms, u);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vObjP;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjP = transformed;");
      sh.fragmentShader = sh.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vObjP;\nuniform vec3 uRoseC, uRoseCol, uCamO;\nuniform float uRoseR;")
        .replace("#include <opaque_fragment>", `{
          vec3 dirO = normalize(vObjP - uCamO), versC = uRoseC - vObjP;
          float t = dot(versC, dirO);
          vec3 q = versC - dirO * max(t, 0.0); q.y *= 1.45;
          float k = step(0.0, t) * exp(-dot(q, q) / (uRoseR * uRoseR * 1.3));
          #ifdef USE_ALPHAMAP
            k *= smoothstep(0.25, 0.65, texture2D(alphaMap, vAlphaMapUv).g);
          #endif
          float lum = dot(outgoingLight, vec3(0.2126, 0.7152, 0.0722));
          outgoingLight = mix(outgoingLight, uRoseCol * (lum * 1.05 + 0.04), k * 0.62);
          diffuseColor.a = mix(diffuseColor.a, max(diffuseColor.a, 0.94), k);
        }
        #include <opaque_fragment>`);
    };
    mat.customProgramCacheKey = () => cle + "-lueur";
    mesh.onBeforeRender = (r, s, cam) => { u.uCamO.value.copy(cam.position); mesh.worldToLocal(u.uCamO.value); };
  }
  function boiteArrondie(l, h, pr, r, seg = 5) {   // une boîte aux arêtes adoucies (le carton n'a jamais d'arête vive)
    const geo = new THREE.BoxGeometry(l, h, pr, seg, seg, seg), pos = geo.attributes.position, nor = geo.attributes.normal;
    const a = new THREE.Vector3(), c = new THREE.Vector3(), hx = l / 2 - r, hy = h / 2 - r, hz = pr / 2 - r;
    for (let i = 0; i < pos.count; i++) {
      a.fromBufferAttribute(pos, i);
      c.set(THREE.MathUtils.clamp(a.x, -hx, hx), THREE.MathUtils.clamp(a.y, -hy, hy), THREE.MathUtils.clamp(a.z, -hz, hz));
      a.sub(c); const n = a.lengthSq() > 1e-12 ? a.normalize() : a.set(0, 1, 0);
      nor.setXYZ(i, n.x, n.y, n.z); pos.setXYZ(i, c.x + n.x * r, c.y + n.y * r, c.z + n.z * r);
    }
    return geo;
  }
  function ombre(rayon) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(rayon * 2, rayon * 2), new THREE.MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.003; return m;
  }
  // ── LES VRAIES BOUGIES (d'après ses photos : _outils/produits.py) ──────────────────────────────────────────────────
  // Sous la ligne « LES DOUCEURS D'INTÉRIEUR », sa PHOTO déroulée habille le pot (l'étiquette est un film transparent :
  // on y voit la cire derrière l'impression). Au-dessus : le verre (givré ou clair), l'en-tête de l'étiquette pris dans
  // son logo, la cire, sa rose et ses mèches. Le pot fait 1 de haut ; givré = droit, clair = gobelet évasé.
  const chargeur = new THREE.TextureLoader();
  const IMAGES = {};
  // ⚡ 13/12 : chaque image est ATTENDUE avant que la 3D se dise prête (voir la fin de creerScene). Une texture dont
  // l'image n'est pas encore arrivée se peint NOIRE : la rose de Douce Vanille sortait brûlée une seconde, juste après
  // le chargement, puis devenait rose d'un coup.
  const ATTENTES = [marbrePret];
  function image(url, repete = null) {
    if (IMAGES[url]) return IMAGES[url];
    let arrivee; ATTENTES.push(new Promise((ok) => { arrivee = ok; }));
    const t = chargeur.load(url, () => arrivee(), undefined, () => arrivee()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    if (repete) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(repete[0], repete[1]); }
    return (IMAGES[url] = t);
  }
  const TOILES = [];   // les étiquettes dessinées dans la page (la bougie personnalisée) : réécrites à chaque lettre
  function toileTex(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; TOILES.push(t); return t; }
  const RELIEFS = {};
  await Promise.all([...new Set(produits.map((p) => p.corps?.relief).filter(Boolean))].map((url) => new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      const n = im.width, c = document.createElement("canvas"); c.width = n; c.height = im.height;
      const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, n, im.height).data, h = new Float32Array(n * im.height);
      for (let i = 0; i < h.length; i++) h[i] = d[i * 4] / 255;
      RELIEFS[url] = { h, n }; ok();
    };
    im.onerror = () => ok(); im.src = url;
  })));
  const LUEUR = new THREE.Color("#ff9a3c"), BLANC = new THREE.Color("#ffffff");
  const FORMES = { givre: { haut: 0.395, bas: 0.374, ep: 0.022 }, clair: { haut: 0.392, bas: 0.314, ep: 0.02 } };
  const jointMat = new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 0.75 });
  function tour(h0, h1, rayon, n = 28) {   // une paroi tournée de h0 à h1 (u = 0,5 devant, v = 0 en bas)
    const pts = [];
    for (let i = 0; i <= n; i++) { const h = h0 + (h1 - h0) * i / n; pts.push(new THREE.Vector2(rayon(h), h)); }
    return new THREE.LatheGeometry(pts, 128, -Math.PI, Math.PI * 2);
  }
  function roseCire(couleur, rayon, tex = null, onde = 0) {
    // une rose moulée : un bouton serré au cœur, des pétales en spirale qui s'ouvrent au bord, bâtie en UNE géométrie.
    // Sa PHOTO prise d'en haut (_outils/produits.py) y est projetée d'aplomb : ses vrais pétales, ses vraies ombres.
    const R = 0.15, tmp = new THREE.Group(), geos = [];
    // [pétales, distance au cœur, hauteur, largeur, ouverture (rad), creux] : sur ses photos de profil la rose est un
    // dôme compact, haute d'environ la moitié de sa largeur ; le cœur est un bouton fermé, seul le dernier rang s'ouvre
    [[3, 0.03, 0.8, 0.5, -0.16, 2.7], [5, 0.15, 0.82, 0.6, -0.02, 2.3], [6, 0.29, 0.78, 0.7, 0.13, 2.0], [7, 0.44, 0.7, 0.78, 0.27, 1.7],
      [8, 0.6, 0.58, 0.84, 0.42, 1.4], [9, 0.75, 0.44, 0.86, 0.62, 1.15]]
      .forEach(([n, rho, h, l, beta, creux], a) => {
        const base = petale(l * R, h * R * 1.45, creux, 0.2, onde);
        for (let i = 0; i < n; i++) {
          const pivot = new THREE.Group(); pivot.rotation.y = (i / n) * Math.PI * 2 + a * 0.73;
          const incl = new THREE.Group(); incl.position.z = rho * R; incl.rotation.x = beta; pivot.add(incl);
          const m = new THREE.Mesh(base); m.rotation.y = Math.PI; incl.add(m); tmp.add(pivot);
          tmp.updateMatrixWorld(true); geos.push(base.clone().applyMatrix4(m.matrixWorld));
        }
      });
    const coeur = new THREE.SphereGeometry(0.22 * R, 18, 12); coeur.scale(1, 1.9, 1); coeur.translate(0, 0.5 * R, 0); geos.push(coeur);
    const geo = fusion(geos);
    // à l'échelle du rayon mesuré sur sa photo, puis la projection d'en haut (le carré de la photo couvre 1,08 rayon)
    const pos = geo.attributes.position; let rmax = 0, ymax = 0;
    for (let i = 0; i < pos.count; i++) { rmax = Math.max(rmax, Math.hypot(pos.getX(i), pos.getZ(i))); ymax = Math.max(ymax, pos.getY(i)); }
    geo.scale(rayon / rmax, (0.88 * rayon) / ymax, rayon / rmax);          // le dôme : 0,44 fois le diamètre, comme sur ses photos
    geo.computeVertexNormals();
    const uv = new Float32Array(pos.count * 2), Rt = rayon * 1.08;
    for (let i = 0; i < pos.count; i++) { uv[2 * i] = 0.5 + pos.getX(i) / (2 * Rt); uv[2 * i + 1] = 0.5 - pos.getZ(i) / (2 * Rt); }
    geo.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    const mat = new THREE.MeshPhysicalMaterial({ color: tex ? 0xffffff : couleur, map: tex, roughness: 0.5, sheen: 0.45, sheenRoughness: 0.45,
      sheenColor: new THREE.Color(couleur).lerp(BLANC, 0.55), side: THREE.DoubleSide, emissive: LUEUR.clone(), emissiveIntensity: 0 });
    const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat));
    return { g, mat };
  }
  function roseRelief(couleur, rayon, tex, rel) {
    // sa rose est MOULÉE (un bloc de cire plein) : la hauteur vient de sa photo (_outils/produits.py, relief.png),
    // la couleur aussi, projetée d'aplomb, au même point : le relief et l'image tombent pile ensemble
    const NR = 46, NA = 132, Rt = rayon * 1.08, H = 0.88 * rayon, n = rel.n, hh = rel.h;
    const lire = (x, z) => {
      const fx = Math.min(n - 1.001, Math.max(0, (x / (2 * Rt) + 0.5) * (n - 1)));
      const fz = Math.min(n - 1.001, Math.max(0, (z / (2 * Rt) + 0.5) * (n - 1)));
      const i = Math.floor(fx), j = Math.floor(fz), a = fx - i, b = fz - j;
      return (hh[j * n + i] * (1 - a) + hh[j * n + i + 1] * a) * (1 - b) + (hh[(j + 1) * n + i] * (1 - a) + hh[(j + 1) * n + i + 1] * a) * b;
    };
    const pos = [0, lire(0, 0) * H, 0], uv = [0.5, 0.5], idx = [];
    for (let i = 1; i <= NR; i++) {
      const r = (i / NR) * Rt;
      for (let k = 0; k < NA; k++) {
        const a = (k / NA) * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r, hv = lire(x, z);
        pos.push(x, hv > 0.01 ? hv * H : -0.006, z); uv.push(0.5 + x / (2 * Rt), 0.5 - z / (2 * Rt));   // hors de la fleur : sous la cire
      }
    }
    for (let k = 0; k < NA; k++) idx.push(0, 1 + ((k + 1) % NA), 1 + k);
    for (let i = 1; i < NR; i++) for (let k = 0; k < NA; k++) {
      const a = 1 + (i - 1) * NA + k, b = 1 + (i - 1) * NA + ((k + 1) % NA), c = 1 + i * NA + k, d = 1 + i * NA + ((k + 1) % NA);
      idx.push(a, b, c, b, d, c);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    // l'ombre entre les pétales : plus sombre là où la cire est raide (sous un pétale) et près du pied
    const nor = geo.attributes.normal, pp = geo.attributes.position, col = new Float32Array(pp.count * 3);
    for (let i = 0; i < pp.count; i++) {
      const v = (0.6 + 0.4 * THREE.MathUtils.smoothstep(nor.getY(i), 0.15, 0.85)) * (0.86 + 0.14 * Math.min(1, Math.max(0, pp.getY(i)) / H * 1.6));
      col[3 * i] = col[3 * i + 1] = col[3 * i + 2] = v;
    }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const mat = new THREE.MeshPhysicalMaterial({ vertexColors: true, map: tex, bumpMap: tex, bumpScale: 0.7, roughness: 0.52, sheen: 0.4, sheenRoughness: 0.5,
      sheenColor: new THREE.Color(couleur).lerp(BLANC, 0.55), emissive: LUEUR.clone(), emissiveIntensity: 0, envMapIntensity: 0.8 });
    const g = new THREE.Group(); g.add(new THREE.Mesh(geo, mat));
    return { g, mat };
  }
  function couvercleBambou(R) {   // son couvercle de bambou (le grain en relief), arêtes arrondies, et le joint qui entre dans le pot
    const g = new THREE.Group(), ep = 0.082, rb = 0.012;
    const dTex = image("assets/images/bambou-dessus.webp"), cTex = image("assets/images/bambou-cote.webp", [3, 1]);
    const coteMat = new THREE.MeshPhysicalMaterial({ map: cTex, bumpMap: cTex, bumpScale: 1.4, roughness: 0.58, sheen: 0.15, sheenRoughness: 0.6 });
    const dessusMat = new THREE.MeshPhysicalMaterial({ map: dTex, bumpMap: dTex, bumpScale: 1.4, roughness: 0.55, sheen: 0.15, sheenRoughness: 0.6 });
    const cote = new THREE.Mesh(new THREE.CylinderGeometry(R, R, ep - 2 * rb, 128, 1, true), coteMat);
    const dessus = new THREE.Mesh(new THREE.CircleGeometry(R - rb, 128), dessusMat);
    dessus.rotation.x = -Math.PI / 2; dessus.position.y = ep / 2;
    const arrondi = new THREE.Mesh(new THREE.TorusGeometry(R - rb, rb, 12, 128), coteMat); arrondi.rotation.x = Math.PI / 2; arrondi.position.y = ep / 2 - rb;
    const arrondiBas = arrondi.clone(); arrondiBas.position.y = -ep / 2 + rb;
    const dessous = new THREE.Mesh(new THREE.CircleGeometry(R - rb, 64), dessusMat); dessous.rotation.x = Math.PI / 2; dessous.position.y = -ep / 2;
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.034, 0.03, 64), jointMat); joint.position.y = -ep / 2 - 0.015;
    g.add(cote, dessus, arrondi, arrondiBas, dessous, joint);
    g.userData.ep = ep;
    return g;
  }
  // le film imprimé de l'étiquette (±54° autour du devant) : lui seul brille, le verre givré reste mat
  const filmTex = texDe(toile(256, 64, (gc, l, h) => {
    gc.fillStyle = "#000"; gc.fillRect(0, 0, l, h);
    gc.filter = "blur(2px)"; gc.fillStyle = "#fff"; gc.fillRect(l * (0.5 - 54 / 360), 0, l * (108 / 360), h * 0.94);
  }), { srgb: false, aniso });
  const metalMat = new THREE.MeshStandardMaterial({ color: 0xc9c6bf, metalness: 1, roughness: 0.32 });
  const mecheGeo = (() => {   // la mèche : coton blanc tressé (ses bougies sont neuves : photos de Nuit Divine), le bout à peine doré
    const geo = new THREE.CylinderGeometry(0.0056, 0.0072, 0.075, 8, 8), pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
    const coton = new THREE.Color("#f2ede2"), bout = new THREE.Color("#cdbfa4"), c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) { c.copy(coton).lerp(bout, THREE.MathUtils.smoothstep(pos.getY(i), 0.022, 0.0375)); col.set([c.r, c.g, c.b], 3 * i); }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); return geo;
  })();
  const mecheMatV = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 });
  function potReel(p, { givre = p.corps.verre === "givre", couvercle = !!p.couvercle } = {}) {
    const g = new THREE.Group(), c = p.corps;
    const F = givre ? FORMES.givre : FORMES.clair;
    const arrondi = 0.035;
    const rExt = (h) => { const r = F.bas + (F.haut - F.bas) * h;   // le pot, son bas arrondi
      return h >= arrondi ? r : r - arrondi + Math.sqrt(Math.max(0, arrondi * arrondi - (arrondi - h) ** 2)); };
    const rInt = (h) => F.bas + (F.haut - F.bas) * h - F.ep;
    const lueurs = [];
    // la photo déroulée (sa cire derrière le film imprimé) : sur le verre s'il est givré, sur la cire s'il est clair.
    // Le film brille (vernis sur sa largeur), le verre givré autour reste mat.
    // ⛔ la texture est PARTAGÉE (la même photo habille le pot et sa miniature du coffret, en verre givré) : on ne touche
    // JAMAIS à son repeat/offset. Le 13/12, le coffret réécrivait celui de Nuit Divine (verre clair) : le bas de son
    // étiquette s'étirait en rayures verticales. La photo couvre [bas, haut] ; sous elle, le pied givré (arrondir).
    const cireTex = c.toile ? toileTex(c.toile) : image(c.cire);
    const bandeMat = arrondir(new THREE.MeshPhysicalMaterial({ map: cireTex, emissiveMap: cireTex, emissive: BLANC.clone(), emissiveIntensity: 0.3,
      roughness: givre ? 0.5 : 0.62, envMapIntensity: 0.55, ...(givre ? { clearcoat: 1, clearcoatMap: filmTex, clearcoatRoughness: 0.12 } : {}) }));
    lueurs.push({ m: bandeMat, i0: 0.3, i1: 0.6 });
    const bande = new THREE.Mesh(tour(c.bas, c.haut, givre ? rExt : (h) => rInt(h) - 0.003), bandeMat);
    g.add(bande);
    if (givre && c.bas > 0.002) {
      const piedMat = arrondir(new THREE.MeshPhysicalMaterial({ map: cireTex, emissiveMap: cireTex, emissive: BLANC.clone(), emissiveIntensity: 0.3,
        roughness: 0.55, envMapIntensity: 0.55 }), true);
      lueurs.push({ m: piedMat, i0: 0.3, i1: 0.6 });
      g.add(new THREE.Mesh(tour(0, c.bas + 0.0005, rExt, 8), piedMat));
    }
    // la cire au-dessus de la photo
    const cireMat = new THREE.MeshStandardMaterial({ color: c.teinteCire, roughness: 0.8, emissive: LUEUR.clone(), emissiveIntensity: 0 });
    lueurs.push({ m: cireMat, i0: 0, i1: 0.3 });
    g.add(new THREE.Mesh(tour(c.haut - 0.01, c.niveau, (h) => rInt(h) - 0.003, 4), cireMat));
    // le DESSUS : sa vraie cire, photographiée d'en haut (le grain en relief sous la flamme)
    const dTex = c.dessus ? image(c.dessus) : null;
    const dessusMat = new THREE.MeshStandardMaterial({ color: dTex ? 0xffffff : 0xf8f5ef, map: dTex, bumpMap: dTex, bumpScale: 0.9,
      roughness: 0.78, emissive: LUEUR.clone(), emissiveIntensity: 0 });
    lueurs.push({ m: dessusMat, i0: 0, i1: 0.3 });
    const ri = rInt(c.niveau);
    const dessus = new THREE.Mesh(new THREE.CircleGeometry(ri - 0.002, 96), dessusMat);
    dessus.rotation.x = -Math.PI / 2; dessus.position.y = c.niveau; g.add(dessus);
    const flaque = new THREE.Mesh(new THREE.CircleGeometry(ri - 0.01, 64), new THREE.MeshBasicMaterial({ map: flaqueTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    flaque.rotation.x = -Math.PI / 2; flaque.position.y = c.niveau + 0.003; g.add(flaque);
    // sa rose de cire, à sa place et à sa taille (mesurées sur la photo du dessus), sa photo projetée dessus
    const posR = c.posRose || p.posRose || [0, -0.4];
    const rel = c.relief && RELIEFS[c.relief];
    const rose = rel && c.rose ? roseRelief(p.rose || "#efe4d2", (c.rayonRose || 0.45) * ri, image(c.rose), rel)
      : roseCire(p.rose || "#efe4d2", (c.rayonRose || 0.45) * ri, c.rose ? image(c.rose) : null, c.onde || 0);
    rose.g.position.set(posR[0] * ri, c.niveau, posR[1] * ri); g.add(rose.g);
    lueurs.push({ m: rose.mat, i0: 0, i1: 0.22 });
    // ses mèches (pastille de métal, coton noirci) ; la braise et la cire qui fond en flaque brillante quand elle brûle
    const braiseMat = new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0 });
    const bassinMat = new THREE.MeshPhysicalMaterial({ color: 0xf1e6cf, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03,
      transparent: true, opacity: 0, depthWrite: false, envMapIntensity: 1.3, emissive: LUEUR.clone(), emissiveIntensity: 0.12 });
    const bassins = [];
    const meches = (c.meches || p.meches || [[0, 0]]).map(([x, z]) => {
      const sx = x < 0 ? 1 : -1, bx = x * ri, bz = z * ri;
      const pastille = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.02, 0.004, 20), metalMat); pastille.position.set(bx, c.niveau + 0.0015, bz); g.add(pastille);
      const m = new THREE.Mesh(mecheGeo, mecheMatV); m.position.set(bx, c.niveau + 0.0375, bz); m.rotation.z = 0.08 * sx; g.add(m);
      const braise = new THREE.Mesh(new THREE.SphereGeometry(0.0072, 10, 8), braiseMat); braise.position.set(bx - 0.003 * sx, c.niveau + 0.073, bz); g.add(braise);
      const bassin = new THREE.Mesh(new THREE.CircleGeometry(0.095, 40), bassinMat); bassin.rotation.x = -Math.PI / 2;
      bassin.position.set(bx, c.niveau + 0.0012, bz); bassin.scale.setScalar(0.35); g.add(bassin); bassins.push(bassin);
      return new THREE.Vector3(bx - 0.003 * sx, c.niveau + 0.075, bz);
    });
    // le verre
    if (givre) {
      // au-dessus de la photo, le verre givré, en deux faces : la paroi du fond, la flamme, puis celle de devant
      // (la fenêtre du film d'étiquette y est claire : on voit la rose et la flamme au travers, comme sur ses photos) ;
      // Fresnel : plus laiteux et plus brillant là où le verre fuit le regard, comme un vrai verre dépoli
      const fen = texDe(fenetreEtiquette(c.haut), { srgb: false, aniso });
      const givreMat = (cote) => fresnel(new THREE.MeshPhysicalMaterial({ color: 0xf7f5f0, roughness: 0.55, metalness: 0, transparent: true, alphaMap: fen,
        side: cote, depthWrite: false, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 0.85, emissive: LUEUR.clone(), emissiveIntensity: 0 }), 0.9, 1.7);
      const geo = tour(c.haut, 1, rExt, 12);
      const dos = new THREE.Mesh(geo, givreMat(THREE.BackSide)); dos.renderOrder = 2;
      const face = new THREE.Mesh(geo, givreMat(THREE.FrontSide)); face.renderOrder = 6;
      const rr = (c.rayonRose || 0.45) * ri;
      lueurRose(face, new THREE.Vector3(posR[0] * ri, c.niveau + 0.36 * rr, posR[1] * ri), rr, p.rose || "#efe4d2");
      lueurs.push({ m: dos.material, i0: 0, i1: 0.38 }, { m: face.material, i0: 0, i1: 0.3 });
      // la lèvre du pot : un bord arrondi, plus blanc (on y voit le verre sur toute son épaisseur)
      const epv = rExt(1) - rInt(1);
      const levre = new THREE.Mesh(new THREE.TorusGeometry((rExt(1) + rInt(1)) / 2, epv / 2, 10, 128),
        new THREE.MeshPhysicalMaterial({ color: 0xf6f4ef, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2, transparent: true, opacity: 0.92 }));
      levre.rotation.x = Math.PI / 2; levre.position.y = 1 - epv * 0.15; levre.renderOrder = 6;
      g.add(dos, face, levre);
    } else {
      // le gobelet clair : un seul tour fermé (paroi, bord, paroi intérieure, fond épais), Fresnel franc
      // la lèvre est ARRONDIE (un demi-cercle de l'épaisseur du verre) : à plat, vue presque de profil, elle faisait moins
      // d'un pixel de haut et se dessinait en pointillés
      const rl = (rExt(1) - rInt(1)) / 2, hl = 1 - rl;
      const pts = [[0, 0], [rExt(0) - 0.02, 0], [rExt(0.02), 0.02]];
      for (let i = 1; i <= 16; i++) { const h = 0.02 + (hl - 0.02) * i / 16; pts.push([rExt(h), h]); }
      for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; pts.push([rInt(1) + rl + Math.cos(a) * rl, hl + Math.sin(a) * rl]); }
      for (let i = 16; i >= 0; i--) { const h = c.bas + (hl - c.bas) * i / 16; pts.push([rInt(h), h]); }
      pts.push([0, c.bas]);
      const verreMat = fresnel(verre.clone(), 0.62, 4.2); verreMat.opacity = 0.17;
      const gob = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 128), verreMat); gob.renderOrder = 2;
      g.add(gob);
    }
    // l'en-tête de l'étiquette (la flamme, « Maryse », « LES DOUCEURS D'INTÉRIEUR ») : l'encre de son logo, sur le verre
    const h0 = c.haut, h1 = c.haut + c.logoH, rr = rExt((h0 + h1) / 2) + 0.003, demi = c.logoL / 2 / rr;
    const entete = new THREE.Mesh(new THREE.CylinderGeometry(rExt(h1) + 0.003, rExt(h0) + 0.003, h1 - h0, 48, 1, true, -demi, 2 * demi),
      new THREE.MeshStandardMaterial({ map: image(c.logo), transparent: true, depthWrite: false, metalness: 0.35, roughness: 0.4, envMapIntensity: 1.1 }));
    entete.position.y = (h0 + h1) / 2; entete.renderOrder = 7; g.add(entete);
    // le couvercle de bambou (il se soulève quand la bougie s'allume)
    let couv = null;
    if (couvercle) { couv = couvercleBambou(rExt(1) + 0.004); couv.position.y = 1 + couv.userData.ep / 2; g.add(couv); }
    g.userData = { lueurs, flaque, meches, sommetMeche: meches[0], echelleFlamme: meches.length > 1 ? 0.88 : 1,
      couvercle: couv, couvercleBase: couv ? couv.position.y : 0, braiseMat, bassinMat, bassins, rayonBase: rExt(0), verreClair: !givre,
      ancres: [new THREE.Vector3(-0.32, 0.9, 0.1), new THREE.Vector3(0.44, 0.42, 0.05)], hauteur: 1.0, rayon: 0.58 };
    return g;
  }

  function pot(p) {
    if (p.corps) return potReel(p);
    const g = new THREE.Group();
    const profil = [[0, 0], [0.40, 0], [0.432, 0.02], [0.446, 0.12], [0.446, 0.96], [0.437, 1.0], [0.41, 1.0], [0.405, 0.97], [0.405, 0.1], [0, 0.09]]
      .map(([x, y]) => new THREE.Vector2(x, y));
    const bocal = new THREE.Mesh(new THREE.LatheGeometry(profil, 96), verre); bocal.renderOrder = 2;
    const cireMat = new THREE.MeshStandardMaterial({ color: p.matiere, roughness: 0.62, emissive: new THREE.Color("#ff9a3c"), emissiveIntensity: 0 });
    const cire = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.7, 96), cireMat); cire.position.y = 0.45;
    const flaque = new THREE.Mesh(new THREE.CircleGeometry(0.4, 64), new THREE.MeshBasicMaterial({ map: flaqueTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    flaque.rotation.x = -Math.PI / 2; flaque.position.y = 0.802;
    const meche = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.009, 0.075, 8), new THREE.MeshStandardMaterial({ color: 0x241b14, roughness: 0.9 }));
    meche.position.y = 0.84; meche.rotation.z = 0.08;
    const etiq = new THREE.Mesh(new THREE.CylinderGeometry(0.4485, 0.4485, 0.36, 128, 1, true, Math.PI, Math.PI * 2),
      new THREE.MeshStandardMaterial({ map: texDe(etiquetteBougie(p), { aniso }), roughness: 0.72 }));
    etiq.position.y = 0.48;
    g.add(cire, flaque, meche, etiq, bocal);
    g.userData = { cire: cireMat, flaque, meche, sommetMeche: new THREE.Vector3(0, 0.88, 0),
      ancres: [new THREE.Vector3(-0.3, 0.86, 0.1), new THREE.Vector3(0.45, 0.5, 0.05)], hauteur: 1.0, rayon: 0.6 };
    return g;
  }
  function savon(p) {
    const g = new THREE.Group();
    const l = 0.92, d = 0.62, r = 0.17;
    const f = new THREE.Shape();
    f.moveTo(-l / 2 + r, -d / 2); f.lineTo(l / 2 - r, -d / 2); f.quadraticCurveTo(l / 2, -d / 2, l / 2, -d / 2 + r);
    f.lineTo(l / 2, d / 2 - r); f.quadraticCurveTo(l / 2, d / 2, l / 2 - r, d / 2); f.lineTo(-l / 2 + r, d / 2);
    f.quadraticCurveTo(-l / 2, d / 2, -l / 2, d / 2 - r); f.lineTo(-l / 2, -d / 2 + r); f.quadraticCurveTo(-l / 2, -d / 2, -l / 2 + r, -d / 2);
    const geo = new THREE.ExtrudeGeometry(f, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.06, bevelSegments: 8, curveSegments: 28 });
    geo.rotateX(-Math.PI / 2); geo.translate(0, 0.07, 0);
    const relief = texDe(reliefSavon(), { srgb: false, aniso });
    relief.repeat.set(1 / l, 1 / d); relief.offset.set(0.5, 0.5);
    const corps = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({ color: p.matiere, roughness: 0.5, sheen: 0.6, sheenColor: new THREE.Color("#ffffff"),
      sheenRoughness: 0.6, bumpMap: relief, bumpScale: 2.2, clearcoat: 0.15, clearcoatRoughness: 0.5 }));
    const bande = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.36, d + 0.14), new THREE.MeshStandardMaterial({ color: 0xf4f2ed, roughness: 0.82 }));
    bande.position.set(0.27, 0.165, 0);
    const sceau = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.018, 40), or); sceau.position.set(0.27, 0.352, 0.12);
    g.add(corps, bande, sceau); g.scale.setScalar(0.98);
    g.userData = { ancres: [new THREE.Vector3(-0.25, 0.34, 0.1), new THREE.Vector3(0.46, 0.16, 0.3)], hauteur: 0.42, rayon: 0.66 };
    return g;
  }
  function flacon(p) {
    const g = new THREE.Group();
    const l = 0.6, h = 0.78, r = 0.12;
    const f = new THREE.Shape();
    f.moveTo(-l / 2 + r, 0); f.lineTo(l / 2 - r, 0); f.quadraticCurveTo(l / 2, 0, l / 2, r); f.lineTo(l / 2, h - r);
    f.quadraticCurveTo(l / 2, h, l / 2 - r, h); f.lineTo(-l / 2 + r, h); f.quadraticCurveTo(-l / 2, h, -l / 2, h - r);
    f.lineTo(-l / 2, r); f.quadraticCurveTo(-l / 2, 0, -l / 2 + r, 0);
    const corpsGeo = new THREE.ExtrudeGeometry(f, { depth: 0.26, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 6, curveSegments: 24 });
    corpsGeo.translate(0, 0.05, -0.13);
    const corps = new THREE.Mesh(corpsGeo, verre); corps.renderOrder = 2;
    const jusGeo = corpsGeo.clone(); jusGeo.scale(0.84, 0.74, 0.7); jusGeo.translate(0, 0.02, 0);
    const jus = new THREE.Mesh(jusGeo, new THREE.MeshPhysicalMaterial({ color: p.matiere, roughness: 0.08, transparent: true, opacity: 0.82, clearcoat: 1, envMapIntensity: 1.2 }));
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.07, 32), or); col.position.y = 0.92;
    const bague = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.045, 48), or); bague.position.y = 0.975;
    const bouchon = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.2, 8), or); bouchon.position.y = 1.095; bouchon.rotation.y = Math.PI / 8;
    const etiq = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshStandardMaterial({ map: texDe(etiquetteFlacon(p), { aniso }), transparent: true,
      metalness: 0.85, roughness: 0.3, envMapIntensity: 1.4, depthWrite: false }));
    etiq.position.set(0, 0.44, 0.181); etiq.renderOrder = 3;
    g.add(jus, col, bague, bouchon, etiq, corps); g.scale.setScalar(0.92);
    g.userData = { ancres: [new THREE.Vector3(-0.12, 1.12, 0), new THREE.Vector3(0.36, 0.3, 0.1)], hauteur: 1.2, rayon: 0.5 };
    return g;
  }

  // LE COFFRET (ses photos du 12/12) : une boîte blanche aimantée, couvercle ouvert debout derrière, ses trois bougies
  // en verre givré avec couvercle de bambou, du papier de soie rouge devant, une carte derrière. Celle du milieu s'allume.
  function coffret(p) {
    const g = new THREE.Group();
    const s = 0.42, k = 1.22;
    const trio = (p.trio || []).map((id) => produits.find((x) => x.id === id)).filter(Boolean);
    const pots = trio.map((b) => (b.corps ? potReel(b, { givre: true, couvercle: true }) : pot(b)));
    const dPot = 2 * FORMES.givre.haut * s, jeu = 0.035;
    const e = 0.018, Hm = 0.18;
    const Li = trio.length * dPot + (trio.length + 1) * jeu, Pi = dPot + 0.2;
    const L = Li + 2 * e, Pt = Pi + 2 * e;
    const blanc = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f0, roughness: 0.8, clearcoat: 0.08, clearcoatRoughness: 0.6, sheen: 0.2, sheenRoughness: 0.8, envMapIntensity: 0.32 });
    const paroi = (l, h, pr, x, y, z) => { const b = new THREE.Mesh(boiteArrondie(l, h, pr, Math.min(l, h, pr) * 0.42), blanc); b.position.set(x, y, z); g.add(b); return b; };
    paroi(L, e, Pt, 0, e / 2, 0);
    paroi(L, Hm, e, 0, Hm / 2, Pt / 2 - e / 2); paroi(L, Hm, e, 0, Hm / 2, -Pt / 2 + e / 2);
    paroi(e, Hm, Pt, L / 2 - e / 2, Hm / 2, 0); paroi(e, Hm, Pt, -L / 2 + e / 2, Hm / 2, 0);
    // le couvercle ouvert : il tourne sur l'arête haute de derrière et se tient debout, un peu renversé
    const charniere = new THREE.Group(); charniere.position.set(0, Hm, -Pt / 2);
    const plaque = new THREE.Mesh(boiteArrondie(L + 0.012, 0.022, Pt + 0.012, 0.009), blanc); plaque.position.set(0, 0.011, (Pt + 0.012) / 2);
    charniere.add(plaque); charniere.rotation.x = -(Math.PI / 2 + 0.16); g.add(charniere);
    // les trois bougies
    let milieu = null;
    pots.forEach((pt, i) => {
      pt.scale.setScalar(s); pt.position.set((i - (pots.length - 1) / 2) * (dPot + jeu), e, -0.02); g.add(pt);
      if (i === Math.floor(pots.length / 2)) milieu = pt;
      if (pt.userData.rayonBase) { const c = contact(pt.userData.rayonBase * s); c.position.set(pt.position.x, e + 0.002, pt.position.z); g.add(c); }
    });
    // l'ombre du fond de la boîte : plus sombre le long des parois (la lumière y entre mal)
    const fondAO = texDe(toile(256, 128, (gc, l, h) => {
      gc.fillStyle = "rgba(60,44,30,0.30)"; gc.fillRect(0, 0, l, h);
      gc.globalCompositeOperation = "destination-out"; gc.filter = "blur(14px)";
      gc.fillStyle = "rgba(0,0,0,0.9)"; gc.fillRect(l * 0.09, h * 0.16, l * 0.82, h * 0.68);
    }));
    const ao = new THREE.Mesh(new THREE.PlaneGeometry(Li, Pi), new THREE.MeshBasicMaterial({ map: fondAO, transparent: true, depthWrite: false }));
    ao.rotation.x = -Math.PI / 2; ao.position.y = e + 0.001; g.add(ao);
    const paroiAO = texDe(toile(64, 64, (gc, l, h) => {
      const d = gc.createLinearGradient(0, h, 0, 0); d.addColorStop(0, "rgba(60,44,30,0.34)"); d.addColorStop(1, "rgba(60,44,30,0)");
      gc.fillStyle = d; gc.fillRect(0, 0, l, h);
    }));
    [[Li, 0, -Pi / 2 + 0.001, 0], [Li, 0, Pi / 2 - 0.001, Math.PI], [Pi, -Li / 2 + 0.001, 0, Math.PI / 2], [Pi, Li / 2 - 0.001, 0, -Math.PI / 2]].forEach(([l, x, z, ry]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(l, Hm - e), new THREE.MeshBasicMaterial({ map: paroiAO, transparent: true, depthWrite: false }));
      m.position.set(x, e + (Hm - e) / 2, z); m.rotation.y = ry; g.add(m);
    });
    // le papier de soie rouge, froissé, devant les pots et derrière à gauche ; la carte, derrière
    const papier = new THREE.MeshPhysicalMaterial({ color: 0xb01f2b, roughness: 0.72, sheen: 0.8, sheenRoughness: 0.35, sheenColor: new THREE.Color("#ff8a8a"), side: THREE.DoubleSide });
    let graine = 11;
    const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    const froisse = (l, h, x, y, z, rx, ry = 0) => {
      const geo = new THREE.PlaneGeometry(l, h, 40, 12), pos = geo.attributes.position;   // froissé : plis en tous sens
      const ph = [hasard() * 6, hasard() * 6, hasard() * 6];
      for (let k = 0; k < pos.count; k++) {
        const x = pos.getX(k), y = pos.getY(k);
        pos.setZ(k, Math.sin(x * 38 + ph[0]) * 0.007 + Math.sin((x + y) * 71 + ph[1]) * 0.004 + Math.sin((x * 0.6 - y) * 120 + ph[2]) * 0.0025 + (hasard() - 0.5) * 0.006);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, papier); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m);
    };
    froisse(Li - 0.04, 0.075, 0, Hm - 0.06, Pt / 2 - e - 0.03, -0.85);
    // des touffes de papier de soie qui dépassent : aux coins de devant, entre les pots, derrière à gauche (ses photos)
    const touffe = (x, y, z, taille, ry) => {
      for (let f = 0; f < 3; f++) {
        const geo = new THREE.PlaneGeometry(taille, taille * 0.9, 18, 16), pos = geo.attributes.position;
        const ph = [hasard() * 6, hasard() * 6];
        for (let k = 0; k < pos.count; k++) {
          const u = pos.getX(k) / taille, v = pos.getY(k) / taille;
          pos.setX(k, pos.getX(k) * (0.55 + 0.45 * (v + 0.5)));                       // pincée en bas, ouverte en haut
          pos.setZ(k, -0.05 * taille * Math.cos(u * 5.5) + Math.sin(u * 23 + ph[0]) * 0.012 * taille + Math.sin((u - v) * 41 + ph[1]) * 0.008 * taille);
        }
        geo.computeVertexNormals();
        const m = new THREE.Mesh(geo, papier); m.position.set(x, y + taille * 0.36, z); m.rotation.set(-0.15 + hasard() * 0.3, ry + f * 1.05, (hasard() - 0.5) * 0.5); g.add(m);
      }
    };
    const pasX = dPot + jeu;
    touffe(-Li / 2 + 0.03, Hm - 0.05, Pt / 2 - 0.08, 0.11, 0.4); touffe(Li / 2 - 0.03, Hm - 0.05, Pt / 2 - 0.08, 0.1, -0.5);
    touffe(-pasX / 2, Hm - 0.04, Pt / 2 - 0.09, 0.09, 0.1); touffe(pasX / 2, Hm - 0.04, Pt / 2 - 0.09, 0.09, -0.2);
    // DERRIÈRE LES POTS, comme sur ses trois photos (13/12) : un lit de papier de soie rouge contre la paroi du fond, une
    // touffe qui dépasse entre la première et la deuxième bougie, la carte « MERCI » derrière Douce Vanille, un ruban doré
    // frisé, et à droite un sachet de cellophane plein de grains sombres. Tout dépasse un peu des couvercles, comme chez elle.
    const fondZ = -Pt / 2 + e;
    [[-pasX, 0.2], [-pasX / 2, 0.19], [0, 0.18], [pasX / 2, 0.2], [pasX, 0.19]].forEach(([x, t], n) => touffe(x + (n % 2 ? 0.02 : -0.02), 0.2, fondZ + 0.04, t, n * 0.7));
    touffe(-pasX / 2 - 0.02, 0.35, fondZ + 0.05, 0.16, 0.25);
    touffe(-pasX - 0.09, 0.32, fondZ + 0.04, 0.12, -0.3);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), eu = new THREE.Euler(), v = new THREE.Vector3(), un = new THREE.Vector3(1, 1, 1);
    // le sachet : des grains sombres en vrac (un seul appel de dessin), tassés au fond, le haut froissé et noué
    const sacC = new THREE.Vector3(pasX + 0.02, 0.45, fondZ + 0.05), sacR = new THREE.Vector3(0.13, 0.09, 0.048);
    const grainGeo = new THREE.IcosahedronGeometry(0.0085, 1); grainGeo.scale(1, 0.72, 0.8);
    const grains = new THREE.InstancedMesh(grainGeo, new THREE.MeshPhysicalMaterial({ color: 0x2b211b, roughness: 0.38, clearcoat: 0.5, clearcoatRoughness: 0.3 }), 620);
    for (let n = 0; n < 620; n++) {
      let x, y, z; do { x = hasard() * 2 - 1; y = hasard() * 2 - 1; z = hasard() * 2 - 1; } while (x * x + y * y + z * z > 1);
      y = Math.min(y, 0.55);
      v.set(sacC.x + x * sacR.x * 0.9, sacC.y + y * sacR.y * 0.9, sacC.z + z * sacR.z * 0.88);
      q.setFromEuler(eu.set(hasard() * 6.3, hasard() * 6.3, hasard() * 6.3));
      grains.setMatrixAt(n, mtx.compose(v, q, un.setScalar(0.85 + hasard() * 0.35)));
    }
    g.add(grains);
    const filmGeo = new THREE.SphereGeometry(1, 40, 28), fp = filmGeo.attributes.position;
    for (let n = 0; n < fp.count; n++) {
      v.fromBufferAttribute(fp, n);
      const plis = 1 + Math.sin(v.x * 17 + v.y * 9) * 0.035 + Math.sin(v.y * 23 - v.z * 13) * 0.03 + Math.sin(v.z * 29 + v.x * 11) * 0.02;
      const col = v.y > 0.55 ? Math.max(0.18, 1 - (v.y - 0.55) * 1.8) : 1;        // le col du sachet, serré par le ruban
      fp.setXYZ(n, v.x * sacR.x * plis * col, v.y * sacR.y * (v.y > 0 ? 1.4 : 1.02), v.z * sacR.z * plis * col);
    }
    filmGeo.computeVertexNormals();
    const film = new THREE.Mesh(filmGeo, fresnel(new THREE.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: 1, roughness: 0.1,
      clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.5, depthWrite: false, side: THREE.DoubleSide }), 0.07, 0.75, 2.2));
    film.position.copy(sacC); film.renderOrder = 3; g.add(film);
    // le ruban d'or frisé : il part du col du sachet vers la carte
    const spirale = new THREE.CatmullRomCurve3(Array.from({ length: 32 }, (_, n) => {
      const t = n / 31; return new THREE.Vector3(sacC.x - 0.02 - t * 0.19, sacC.y + sacR.y * 1.25 - 0.01 + Math.sin(t * 12) * 0.016 - t * 0.02, fondZ + 0.06 + Math.cos(t * 12) * 0.016);
    }));
    const ruban = new THREE.Mesh(new THREE.TubeGeometry(spirale, 120, 0.0032, 5), new THREE.MeshStandardMaterial({ color: 0xd9b24a, metalness: 0.85, roughness: 0.3 }));
    g.add(ruban);
    // la carte « MERCI » : l'or en capitales, puis ses lignes de texte (trop petites pour être lues, comme sur sa photo)
    const dessinCarte = (gc, l, h) => {
      gc.fillStyle = "#fdfcf9"; gc.fillRect(0, 0, l, h);
      const d = gc.createLinearGradient(0, 50, 0, 112); d.addColorStop(0, "#d6ae55"); d.addColorStop(1, "#9a7428");
      gc.fillStyle = d; gc.font = "66px Gloock"; gc.textBaseline = "alphabetic"; gc.fillText("MERCI", 40, 112);
      gc.fillStyle = "rgba(70,58,44,.5)";
      [[40, 158, 330], [40, 190, 392], [40, 222, 300], [40, 254, 210]].forEach(([x, y, w]) => gc.fillRect(x, y, w, 9));
    };
    const cvCarte = toile(512, 320, dessinCarte), carteTex = texDe(cvCarte);
    document.fonts?.load("66px Gloock").then(() => { dessinCarte(cvCarte.getContext("2d"), 512, 320); carteTex.needsUpdate = true; }).catch(() => {});
    const carte = new THREE.Mesh(boiteArrondie(0.2, 0.125, 0.004, 0.0018, 2), new THREE.MeshPhysicalMaterial({ color: 0xfdfcf9, roughness: 0.5, sheen: 0.2 }));
    const recto = new THREE.Mesh(new THREE.PlaneGeometry(0.196, 0.121), new THREE.MeshStandardMaterial({ map: carteTex, roughness: 0.55 }));
    recto.position.z = 0.0021; carte.add(recto);
    carte.position.set(-pasX - 0.02, 0.46, fondZ + 0.03); carte.rotation.set(-0.16, 0.12, -0.03); g.add(carte);
    g.scale.setScalar(k);
    // présenté comme sur ses photos : la boîte s'incline vers nous, posée sur son arête de devant, on voit dedans
    const incl = 0.3; g.rotation.x = incl; g.position.y = (Pt / 2) * Math.sin(incl) * k;
    const um = milieu.userData;
    g.userData = { lueurs: um.lueurs, flaque: um.flaque, couvercle: um.couvercle, couvercleBase: um.couvercleBase,
      braiseMat: um.braiseMat, bassinMat: um.bassinMat, bassins: um.bassins,
      meches: (um.meches || []).map((m) => m.clone().multiplyScalar(s).add(milieu.position)), echelleFlamme: s * k * (um.echelleFlamme || 1),
      ancres: [new THREE.Vector3(-L * 0.42, 0.62, 0.1), new THREE.Vector3(L * 0.5, 0.16, Pt / 2)], hauteur: 0.72, rayon: 0.9 };
    g.userData.sommetMeche = g.userData.meches[0];
    return g;
  }
  const objets = produits.map((p) => {
    const corps = p.forme === "savon" ? savon(p) : p.forme === "flacon" ? flacon(p) : p.forme === "coffret" ? coffret(p) : pot(p);
    const racine = new THREE.Group();
    racine.add(ombre(corps.userData.rayon * (p.forme === "savon" ? 1.3 : p.forme === "coffret" ? 1.25 : 1.15)), corps);
    const hautO = corps.userData.hauteur || 1;
    racine.add(ombreMur(corps.userData.rayon * 3.4, hautO * 1.85, corps.userData.rayon * 0.42, hautO * 0.44, -1.1, 0.92));
    if (corps.userData.rayonBase) racine.add(contact(corps.userData.rayonBase, corps.userData.verreClair ? 0.45 : 1));
    racine.scale.setScalar(0.0001); racine.visible = false; scene.add(racine);
    return { p, racine, corps, pose: { x: 0, y: 0, z: 0, s: 0, ry: 0 }, rotation: 0, force: 0 };
  });

  // la flamme (une seule : elle se pose sur la bougie qui brûle)
  const flammeMat = new THREE.ShaderMaterial({ vertexShader: FLAMME_V, fragmentShader: FLAMME_F, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, uniforms: { uTemps: { value: 0 }, uForce: { value: 0 } } });
  // les flammes : une par mèche (deux au plus), chacune avec son halo ; elles passent ENTRE les deux faces du verre givré
  const flammes = [0, 1].map(() => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.2), flammeMat); f.renderOrder = 5; scene.add(f);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    h.scale.setScalar(0.62); h.renderOrder = 4; scene.add(h);
    return { f, h };
  });
  const lumiere = new THREE.PointLight(0xffa954, 0, 3.2, 1.6); scene.add(lumiere);

  // les trois notes du héros (tête, cœur, fond)
  const ICONES = {};
  const icone = (nom) => ICONES[nom] || (ICONES[nom] = texDe(iconeNote(nom), { aniso }));
  const ICONES_DEFAUT = ["agrume", "fleur", "gousse"];
  const notes = [0, 1, 2].map((i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: icone(ICONES_DEFAUT[i]), transparent: true, depthWrite: false, opacity: 0 }));
    s.scale.setScalar(0.34); s.renderOrder = 8; scene.add(s); return s;
  });
  let iconesDe = null;

  // ── le cadrage ─────────────────────────────────────────────────────────────────────────────────────────────────────
  let L = 1, H = 1, distCam = 5, angleCam = 0;
  function taille(l, h) {
    L = l; H = h;
    ratioMax = Math.max(1, Math.min(PLAFOND, Math.sqrt(PIXELS_4K / Math.max(1, l * h))));
    if (ratio > ratioMax) { ratio = ratioMax; renderer.setPixelRatio(ratio); }
    renderer.setSize(l, h, false); camera.aspect = l / h;
    // ⚡ PROFONDEUR (13/12) : l'angle de vue s'ouvre (26° avant, un téléobjectif qui écrase tout) ; le cadrage calcule la
    // distance, donc la caméra se RAPPROCHE pour garder la même taille de produit et la perspective creuse la scène
    camera.fov = l < h ? 38 : 31; tanF = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.updateProjectionMatrix();
  }
  let tanF = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  function cadrer(etat) {
    const mobile = L < 760;
    const t = etat.t, p = etat.p;
    const hH = 2.5, hW = mobile ? 1.8 : 2.7;   // 13/12 : 2,0 avant, la bougie paraissait petite sur son socle
    // la vitrine au PC (13/12 au soir, « plus de place aux produits ») : le produit plus grand, ses voisins plus près du bord
    const vH = mobile ? 2.6 : 2.4, vW = mobile ? 2.2 : 3.8;
    const Hv = lerp(hH, vH, t), Wv = lerp(hW, vW, t);
    let dist = Math.max(Hv / (2 * tanF), Wv / (2 * tanF * camera.aspect));
    // le rapproché quand la bougie s'allume : moindre au téléphone, où la bougie est déjà grande (13/12 : à 10 %, la
    // première note passait sous la barre du haut)
    dist *= 1 - (mobile ? 0.04 : 0.1) * etape(0.25, 1, p) * (1 - t);
    const cibleY = lerp(0.48, 0.5, t);
    const angle = (1 - t) * (0.32 * etape(0, 1, p) - 0.1);
    camera.position.set(Math.sin(angle) * dist, cibleY + dist * lerp(0.13, 0.08, t), Math.cos(angle) * dist);
    camera.lookAt(0, cibleY, 0);
    distCam = dist; angleCam = angle;
    // la hauteur du produit à l'écran (au PC, la vitrine le pose un peu plus bas : son couvercle soulevé touchait le titre)
    const cy = mobile ? lerp(0.44, 0.46, t) : lerp(0.53, 0.495, t);
    camera.setViewOffset(L, H, 0, (0.5 - cy) * H, L, H);
  }

  // ── la profondeur (13/12) : trois voiles de lumière à trois distances, et la brume qui fond les voisins ──────────────
  // Comme une photo de produit prise à grande ouverture : de gros flous de lumière DEVANT le produit, des grains d'or
  // DERRIÈRE lui, quelques taches tendres entre les deux. Ils sont accrochés à la caméra (même cadrage au téléphone et au
  // PC) et décalés comme des objets réels : quand on glisse, le devant file plus vite que le produit et le fond plus
  // lentement ; quand la caméra tourne autour de la bougie, le devant et le fond partent en sens contraires.
  // z = la distance, en fractions de celle du produit (z < 1 devant lui, z > 1 derrière) ; taille en fraction de hauteur.
  const MOINS = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const voiles = [];
  function voileLumiere({ n, z0, z1, t0, t1, a0, a1, doux, lisere = 0, couleur, graine, horsCentre = 0, ordre }) {
    let g = graine;
    const hasard = () => (g = (g * 16807) % 2147483647) / 2147483647;
    const pos = new Float32Array(n * 3), taille = new Float32Array(n), alpha = new Float32Array(n), phase = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      let x = hasard() * 2.4 - 1.2;
      if (horsCentre && Math.abs(x) < horsCentre) x = (x < 0 ? -1 : 1) * (horsCentre + hasard() * (1.2 - horsCentre));
      pos[i * 3] = x; pos[i * 3 + 1] = hasard() * 2.4 - 1.2; pos[i * 3 + 2] = lerp(z0, z1, hasard());
      taille[i] = lerp(t0, t1, hasard() ** 1.7); alpha[i] = lerp(a0, a1, hasard()); phase[i] = hasard();
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aTaille", new THREE.BufferAttribute(taille, 1));
    geo.setAttribute("aAlpha", new THREE.BufferAttribute(alpha, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uTemps: { value: 0 }, uGlisse: { value: 0 }, uOrbite: { value: 0 }, uDist: { value: 5 }, uTanF: { value: tanF },
        uAspect: { value: 1 }, uPx: { value: 1000 }, uForce: { value: 1 }, uDoux: { value: doux }, uLisere: { value: lisere },
        uCouleur: { value: new THREE.Vector3(couleur[0] / 255, couleur[1] / 255, couleur[2] / 255) } },
      vertexShader: `
        attribute float aTaille; attribute float aAlpha; attribute float aPhase;
        uniform float uTemps, uGlisse, uOrbite, uDist, uTanF, uAspect, uPx;
        varying float vA;
        void main() {
          float z = position.z, d = z * uDist;
          float x = position.x + uGlisse / z + uOrbite * (1.0 / z - 1.0) + sin(uTemps * 0.23 + aPhase * 6.283) * 0.025;
          float y = position.y + uTemps * (0.008 + 0.018 * aPhase) / z;
          x = mod(x + 1.2, 2.4) - 1.2; y = mod(y + 1.2, 2.4) - 1.2;
          gl_Position = projectionMatrix * vec4(x * d * uTanF * uAspect, y * d * uTanF, -d, 1.0);
          gl_PointSize = aTaille * uPx;
          vA = aAlpha * (0.74 + 0.26 * sin(uTemps * (0.5 + aPhase) + aPhase * 40.0));
        }`,
      fragmentShader: `
        uniform vec3 uCouleur; uniform float uForce, uDoux, uLisere;
        varying float vA;
        void main() {
          float r = length(gl_PointCoord - 0.5) * 2.0;
          if (r > 1.0) discard;
          float net = 1.0 - smoothstep(0.55, 1.0, r);
          float tendre = exp(-r * r * 3.0) * (1.0 - smoothstep(0.82, 1.0, r));
          float bord = smoothstep(0.6, 0.9, r) * (1.0 - smoothstep(0.9, 1.0, r)) * uLisere;   // le liseré d'un flou d'objectif
          gl_FragColor = vec4(uCouleur, vA * uForce * (mix(net, tendre, uDoux) + bord));
        }`,
      transparent: true, depthWrite: false });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false; pts.renderOrder = ordre;   // le fond avant le verre (il se voit AU TRAVERS), le devant en dernier
    camera.add(pts); voiles.push(pts);
    return pts;
  }
  scene.add(camera);
  voileLumiere({ n: 46, z0: 1.25, z1: 2.0, t0: 0.0032, t1: 0.0095, a0: 0.3, a1: 0.75, doux: 0.15, couleur: [201, 154, 62], graine: 11, ordre: -2 });
  voileLumiere({ n: 12, z0: 1.08, z1: 1.3, t0: 0.012, t1: 0.03, a0: 0.2, a1: 0.38, doux: 0.7, couleur: [243, 214, 150], graine: 29, ordre: -1 });
  voileLumiere({ n: 6, z0: 0.38, z1: 0.62, t0: 0.07, t1: 0.15, a0: 0.12, a1: 0.24, doux: 0.5, lisere: 0.35, couleur: [238, 205, 140], graine: 47,
    horsCentre: 0.38, ordre: 10 });
  let glisseLisse = 0, teinteVue = null;
  const teinteCible = new THREE.Color(0xe2cdae);

  // ── les poses : héros (sur le socle) → vitrine (le carrousel) ──────────────────────────────────────────────────────
  const CACHE = { x: 0, y: -0.25, z: 0, s: 0, ry: 0 };
  function poseVitrine(o, etat, liste) {
    const i = liste.indexOf(o.p);
    if (i < 0) return { ...CACHE };
    const k = i - etat.courant;
    if (Math.abs(k) > 2) return { x: Math.sign(k) * 4, y: 0, z: -2, s: 0, ry: 0 };
    const esp = L < 760 ? 1.42 : 1.85;
    return { x: k * esp, y: 0, z: -Math.abs(k) * 0.9, s: k === 0 ? 1 : 0.62, ry: -k * 0.42 };
  }

  const v = new THREE.Vector3();
  function ecran(vec) {
    v.copy(vec).project(camera);
    return { x: (v.x + 1) / 2 * L, y: (1 - v.y) / 2 * H, devant: v.z < 1 };
  }

  let temps = 0, cumul = 0, images = 0, calme = 0, echec = Infinity, quandEchec = 0, attente = 30, essai = null, bloque = 3, pause = 20;
  function rendre(dt, etat) {
    temps += dt;
    cadrer(etat);
    const t = etat.t, p = etat.p;
    const liste = produits.filter((x) => x.famille === etat.famille);
    const heros = etat.vedette;
    const k = 1 - Math.exp(-dt * 7.5);
    let centre = null, brule = null;

    objets.forEach((o) => {
      const ph = o.p === heros ? { x: 0, y: 0, z: 0, s: 1, ry: 0 } : { ...CACHE };
      const pv = poseVitrine(o, etat, liste);
      const cible = { x: lerp(ph.x, pv.x, t), y: lerp(ph.y, pv.y, t), z: lerp(ph.z, pv.z, t), s: lerp(ph.s, pv.s, t), ry: lerp(ph.ry, pv.ry, t) };
      for (const c in cible) o.pose[c] += (cible[c] - o.pose[c]) * k;
      const estCentre = t > 0.5 ? (liste.indexOf(o.p) === etat.courant) : o.p === heros;
      // l'oscillation douce (l'étiquette revient toujours face à soi) + le doigt sur le produit du centre
      const flotte = Math.sin(temps * 1.1 + o.p.id.length) * 0.02;
      const osc = Math.sin(temps * 0.5) * 0.32 * (1 - etat.prise);
      o.rotation += ((estCentre ? etat.rotation : 0) - o.rotation) * (estCentre && etat.prise ? 1 : 1 - Math.exp(-dt * 3));
      o.racine.position.set(o.pose.x, o.pose.y + flotte * o.pose.s, o.pose.z);
      o.racine.rotation.y = o.pose.ry;
      o.corps.rotation.y = (estCentre ? osc : 0) + o.rotation;
      const s = Math.max(0.0001, o.pose.s); o.racine.scale.setScalar(s);
      o.racine.visible = o.pose.s > 0.01;
      if (estCentre && o.pose.s > 0.5) centre = o;
      // la bougie brûle : au héros dès qu'on glisse un peu, dans la vitrine quand elle est au centre
      const brulable = o.p.forme === "pot" || o.p.forme === "coffret";
      const allume = !etat.eteinte && brulable && ((o.p === heros && t < 0.5 && (p > 0.1 || etat.allumee)) || (t >= 0.5 && estCentre));
      o.force += ((allume ? 1 : 0) - o.force) * (1 - Math.exp(-dt * 4));
      const ud = o.corps.userData;
      if (ud.lueurs) {          // ses vraies bougies : la cire, la rose et le verre givré prennent la lumière de la flamme
        for (const l of ud.lueurs) {
          l.m.emissiveIntensity = l.i0 + (l.i1 - l.i0) * o.force;
          if (l.i0) l.m.emissive.copy(BLANC).lerp(LUEUR, o.force * 0.7);
        }
        ud.flaque.material.opacity = o.force * 0.55;
        if (ud.bassinMat) {     // la cire fond autour de la mèche : une flaque qui s'étend et qui brille
          ud.bassinMat.opacity = Math.min(1, o.force * 1.15) * 0.82;
          for (const b of ud.bassins) b.scale.setScalar(0.35 + 0.65 * etape(0, 1, o.force));
          ud.braiseMat.opacity = o.force;
        }
      } else if (ud.cire) {
        ud.cire.emissiveIntensity = o.force * 0.22;
        ud.flaque.material.opacity = o.force * 0.55;
      }
      if (ud.couvercle) {       // le couvercle se soulève, s'écarte et flotte, son bambou tourné vers nous
        const lev = etape(0, 1, o.force), bob = Math.sin(temps * 1.6 + o.p.id.length) * 0.014 * lev;
        // dans la vitrine il se soulève moins haut (13/12 au soir : le produit agrandi, il touchait le titre du haut)
        const haut = 0.3 - 0.19 * etape(0.5, 1, t);
        ud.couvercle.position.set(0.5 * lev, ud.couvercleBase + haut * lev + bob, -0.12 * lev);
        ud.couvercle.rotation.set((0.42 - 0.18 * etape(0.5, 1, t)) * lev, 0, -0.24 * lev);   // et moins penché
      }
      if (brulable && o.force > 0.02 && o.racine.visible && (!brule || o.force > brule.force)) brule = o;
    });

    // le socle descend quand la vitrine arrive
    socle.position.y = -t * 0.9; socle.visible = t < 0.5;
    pierreMat.opacity = pierreCote.opacity = anneauMat.opacity = 1 - etape(0.0, 0.4, t);
    ombreSocle.material.opacity = ombreSocle.userData.force * (1 - etape(0.0, 0.4, t));

    // les flammes, sur chaque mèche de la bougie qui brûle
    const vacille = 0.88 + Math.sin(temps * 17) * 0.06 + Math.sin(temps * 29) * 0.04;
    const mm = brule ? (brule.corps.userData.meches || [brule.corps.userData.sommetMeche]) : [];
    let lx = 0, ly = 0, lz = 0;
    flammes.forEach(({ f, h }, i) => {
      const ok = i < mm.length;
      f.visible = h.visible = ok;
      if (!ok) return;
      v.copy(mm[i]); brule.corps.localToWorld(v);
      const ef = brule.pose.s * (brule.corps.userData.echelleFlamme || 1);
      f.position.set(v.x, v.y + 0.085 * ef, v.z); f.scale.setScalar(ef); f.quaternion.copy(camera.quaternion);
      h.position.set(v.x, v.y + 0.07 * ef, v.z); h.scale.setScalar(0.62 * ef);
      h.material.opacity = brule.force * (mm.length > 1 ? 0.55 : 0.75) * vacille;
      lx += v.x / mm.length; ly += v.y / mm.length; lz += v.z / mm.length;
    });
    if (brule) {
      lumiere.position.set(lx, ly + 0.12, lz);
      flammeMat.uniforms.uForce.value = brule.force; lumiere.intensity = brule.force * 1.7 * vacille;
    } else { flammeMat.uniforms.uForce.value = 0; lumiere.intensity = 0; }
    flammeMat.uniforms.uTemps.value = temps;
    // les icônes des notes suivent la bougie du héros
    if (heros && heros !== iconesDe) {
      iconesDe = heros;
      (heros.icones || ICONES_DEFAUT).forEach((nom, i) => { notes[i].material.map = icone(nom); notes[i].material.needsUpdate = true; });
    }

    // les notes qui s'échappent du pot (héros seulement)
    const sorties = [];
    const mobile = L < 760;
    // au PC (18/12), toutes AU-DESSUS des deux panneaux du héros : ils ne s'effacent plus pour elles (plus de défilement 3D)
    const buts = mobile ? [[-0.42, 1.69, 0.3], [0.44, 1.44, 0.2], [-0.4, 1.2, 0.42]] : [[-1.05, 1.32, 0.3], [1.05, 1.1, 0.2], [-0.95, 0.86, 0.45]];
    notes.forEach((s, i) => {
      const a = etape(0.2 + i * 0.12, 0.42 + i * 0.12, p) * (1 - etape(0.0, 0.45, t));
      const tour = (1 - a) * 2.4 + temps * 0.25;
      const r = a * Math.hypot(buts[i][0], buts[i][2]);
      const ang = Math.atan2(buts[i][2], buts[i][0]) + (1 - a) * 2.2;
      s.position.set(Math.cos(ang) * r + Math.sin(tour + i) * 0.03, lerp(0.88, buts[i][1], a) + Math.sin(temps * 1.3 + i * 2) * 0.03, Math.sin(ang) * r);
      s.material.opacity = a; s.scale.setScalar(lerp(0.1, mobile ? 0.3 : 0.42, a)); s.visible = a > 0.01;
      // le rayon de l'icône À L'ÉCRAN : la pastille du texte se pose au bord, jamais dessus
      const e = ecran(s.position), rEcran = s.scale.x * 0.5 * 0.8 * H / (2 * tanF * Math.max(0.1, camera.position.distanceTo(s.position)));
      sorties.push({ x: e.x, y: e.y, a, r: rEcran, cote: s.position.x < 0 ? "gauche" : "droite" });
    });

    // les étiquettes du produit du centre (vitrine) et sa boîte (pour savoir si le doigt le prend)
    let etiquettes = [], boite = null;
    if (centre) {
      etiquettes = centre.corps.userData.ancres.map((a) => { v.copy(a); centre.corps.localToWorld(v); return ecran(v); });
      v.set(0, 0, 0); centre.racine.localToWorld(v); const bas = ecran(v);
      v.set(0, centre.corps.userData.hauteur * centre.corps.scale.y, 0); centre.racine.localToWorld(v); const haut = ecran(v);
      boite = { x: bas.x, y: (bas.y + haut.y) / 2, r: Math.max(60, Math.abs(bas.y - haut.y) * 0.75) };
    }

    // la profondeur : les voiles de lumière suivent le glissé et la caméra, la brume prend la couleur du monde
    glisseLisse += (etat.courant - glisseLisse) * k;           // le même amorti que les produits
    const tv = etape(0.5, 0.95, t), feu = brule ? brule.force : 0;
    const pasN = (L < 760 ? 1.42 : 1.85) / (distCam * tanF * camera.aspect);   // un produit qui passe, en largeurs d'écran
    const forces = [0.55 + 0.35 * tv + 0.35 * feu, 0.45 + 0.55 * tv, 0.5 + 0.5 * tv];
    voiles.forEach((pts, i) => {
      const u = pts.material.uniforms;
      u.uTemps.value = MOINS ? 0 : temps;
      u.uGlisse.value = -glisseLisse * pasN * tv;
      u.uOrbite.value = -angleCam / (tanF * camera.aspect) * 0.5;
      u.uDist.value = distCam; u.uAspect.value = camera.aspect; u.uTanF.value = tanF; u.uPx.value = H * ratio; u.uForce.value = forces[i];
    });
    if (etat.teinte && etat.teinte !== teinteVue) { teinteVue = etat.teinte; teinteCible.set(etat.teinte); }
    scene.fog.color.lerp(teinteCible, 1 - Math.exp(-dt * 5));
    const recul = (1 - tv) * 12;                               // au héros, la brume commence loin derrière tout
    scene.fog.near = distCam + 0.45 + recul; scene.fog.far = distCam + 3.1 + recul * 1.5;

    renderer.render(scene, camera);

    // la finesse s'adapte en une demi-seconde : sous 54 i/s, elle descend D'UN COUP à ce que l'appareil tient (le coût
    // suit le nombre de pixels, donc le carré de la finesse) ; après 4 s à 60 i/s ou plus, elle retente un cran au-dessus,
    // sans revenir avant 30 s à une finesse qui a déjà fait chuter (60 s si elle rechute, et ainsi de suite)
    // ⚠️ une baisse qui n'accélère rien est ANNULÉE : si ce sont le processeur ou la page qui freinent, et pas le nombre de
    // pixels, baisser la définition rendrait l'image floue pour rien (vu le 13/12 : tombée à 1,0 sans gagner une image).
    // Même chose quand l'écran lui-même bride (iPhone en économie d'énergie : 30 i/s quoi qu'on fasse).
    cumul += dt; images++;
    if (cumul >= 0.5) {
      const moy = cumul / images, maintenantS = temps;
      if (essai) {
        if (moy > essai.moy * 0.92) {
          ratio = essai.de; renderer.setPixelRatio(ratio); taille(L, H);
          bloque = maintenantS + pause; pause = Math.min(pause * 2, 160); echec = Infinity;
        }
        essai = null;
      } else if (moy > 1 / 54 && ratio > 1 && maintenantS > bloque) {
        essai = { de: ratio, moy };
        attente = echec === ratio ? Math.min(attente * 2, 240) : 30;
        echec = ratio; quandEchec = maintenantS; calme = 0;
        ratio = Math.max(1, Math.floor(ratio * Math.sqrt((1 / 60) / moy) * 0.95 * 4) / 4);
        renderer.setPixelRatio(ratio); taille(L, H);
      } else if (moy < 1 / 57) {
        calme += cumul;
        const suivant = Math.min(ratioMax, ratio + 0.25);
        if (calme > 4 && suivant > ratio && (suivant < echec || maintenantS - quandEchec > attente)) {
          ratio = suivant; calme = 0; renderer.setPixelRatio(ratio); taille(L, H);
        }
      } else calme = 0;
      cumul = 0; images = 0;
    }
    return { notes: sorties, etiquettes, boite, ips: images ? null : null };
  }

  // ⚡ tout est COMPILÉ et ENVOYÉ à la carte graphique AVANT que la 3D remplace le dessin 2D (13/12). Avant, la première
  // image compilait tous les shaders d'un coup (3,5 s de page figée sur ce PC) alors que le dessin 2D était DÉJÀ caché :
  // on ne voyait plus rien (« Le chargement est bizarre on voit rien »). compileAsync laisse la page vivre là où le
  // navigateur compile en parallèle (KHR_parallel_shader_compile) ; ailleurs, l'attente a lieu pendant que le dessin 2D
  // est encore là. Les produits cachés sont compilés aussi : le premier passage sur l'un d'eux ne fige plus la page.
  // ses images d'abord (jamais plus de 6 s : un réseau lent garde le dessin 2D, puis la 3D arrive complète)
  await Promise.race([Promise.all(ATTENTES), new Promise((ok) => setTimeout(ok, 6000))]);
  try { await renderer.compileAsync(scene, camera); } catch (e) { /* la première image compilera */ }
  scene.traverse((o) => {
    const m = o.material; if (!m) return;
    (Array.isArray(m) ? m : [m]).forEach((mt) => { for (const k in mt) { const v = mt[k]; if (v && v.isTexture && v.image) renderer.initTexture(v); } });
  });
  return { rendre, taille, majEtiquette() { TOILES.forEach((t) => { t.needsUpdate = true; }); }, get ratio() { return ratio; }, renderer };
}
