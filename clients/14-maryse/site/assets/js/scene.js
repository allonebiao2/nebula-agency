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
function petale(l, h, creux, ouvre) {   // un pétale de rose moulée : étroit à la base, large et ROND au bord, creusé en coupe
  const geo = new THREE.PlaneGeometry(l, h, 10, 10);
  const pos = geo.attributes.position;
  for (let j = 0; j < pos.count; j++) {
    const t = Math.min(1, Math.max(0, (pos.getY(j) + h / 2) / h));   // borné : l'arrondi rendait -1e-17, et la racine un NaN
    const x = pos.getX(j) * (0.34 + 0.66 * Math.sqrt(Math.max(0, 1 - (1 - t) ** 2))) * Math.sqrt(Math.max(0, 1 - t ** 6));
    pos.setXYZ(j, x, t * h, creux * (x * x) / l - ouvre * t * t * h);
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
  s.add(new THREE.Mesh(new THREE.BoxGeometry(12, 12, 12), new THREE.MeshBasicMaterial({ color: 0xeeece8, side: THREE.BackSide })));
  const panneau = (l, h, pos, couleur, force) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(l, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(couleur).multiplyScalar(force), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  panneau(5, 4, [-5.5, 2.2, 2], "#fff1d8", 7);    // la fenêtre aux voilages (gauche)
  panneau(2.4, 5, [5.5, 1.5, 1.5], "#ffffff", 3); // un réflecteur
  panneau(8, 1.4, [0, 5.8, 0], "#fff8ee", 3.5);   // la lumière du plafond
  panneau(3, 2, [0, 0.5, -5.8], "#f2dfbf", 1.4);
  panneau(4, 1, [0, -5.8, 0], "#c9a982", 0.6);    // le sol chaud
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

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  const ratioMax = Math.min(window.devicePixelRatio || 1, faible ? 1.5 : 2);
  let ratio = ratioMax;
  renderer.setPixelRatio(ratio);
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const scene = new THREE.Scene();
  scene.environment = environnement(renderer);
  const camera = new THREE.PerspectiveCamera(26, 1, 0.1, 80);
  const soleil = new THREE.DirectionalLight(0xffe0b4, 1.7); soleil.position.set(-3.5, 4.5, 3); scene.add(soleil);
  const contre = new THREE.DirectionalLight(0xfff3e2, 0.7); contre.position.set(3, 2.5, -2.5); scene.add(contre);
  scene.add(new THREE.HemisphereLight(0xfff8ee, 0xcdb592, 0.45));

  // matières partagées
  const or = new THREE.MeshStandardMaterial({ color: 0xd2a856, metalness: 1, roughness: 0.24, envMapIntensity: 1.3 });
  const verre = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.26,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.8, depthWrite: false, side: THREE.FrontSide });
  const ombreTex = degrade([[0, "rgba(58,38,18,.62)"], [0.5, "rgba(58,38,18,.2)"], [1, "rgba(58,38,18,0)"]]);
  const haloTex = degrade([[0, "rgba(255,214,140,1)"], [0.25, "rgba(255,180,90,.45)"], [1, "rgba(255,160,60,0)"]]);
  const flaqueTex = degrade([[0, "rgba(255,226,170,1)"], [0.45, "rgba(255,190,110,.5)"], [1, "rgba(255,170,80,0)"]]);
  const marbreTex = new THREE.TextureLoader().load("assets/images/marbre.webp");
  marbreTex.colorSpace = THREE.SRGBColorSpace; marbreTex.wrapS = marbreTex.wrapT = THREE.RepeatWrapping; marbreTex.repeat.set(2, 0.6); marbreTex.anisotropy = aniso;

  // ── le socle de marbre du héros ─────────────────────────────────────────────────────────────────────────────────────
  const socle = new THREE.Group();
  const pierreMat = new THREE.MeshStandardMaterial({ map: marbreTex, roughness: 0.3, metalness: 0, transparent: true });
  const pierre = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.85, 1.1, 128), pierreMat); pierre.position.y = -0.55;
  const anneauMat = or.clone(); anneauMat.transparent = true;
  const anneau = new THREE.Mesh(new THREE.TorusGeometry(0.822, 0.012, 12, 192), anneauMat); anneau.rotation.x = Math.PI / 2;
  socle.add(pierre, anneau); scene.add(socle);

  // ── les produits ───────────────────────────────────────────────────────────────────────────────────────────────────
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
  function image(url, repete = null) {
    if (IMAGES[url]) return IMAGES[url];
    const t = chargeur.load(url); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
    if (repete) { t.wrapS = THREE.RepeatWrapping; t.repeat.set(repete[0], repete[1]); }
    return (IMAGES[url] = t);
  }
  const LUEUR = new THREE.Color("#ff9a3c"), BLANC = new THREE.Color("#ffffff");
  const FORMES = { givre: { haut: 0.395, bas: 0.374, ep: 0.022 }, clair: { haut: 0.392, bas: 0.314, ep: 0.02 } };
  const boisMat = new THREE.MeshStandardMaterial({ color: 0xc9ac7c, roughness: 0.6 });
  const mecheMat = new THREE.MeshStandardMaterial({ color: 0x2b2119, roughness: 0.9 });
  const jointMat = new THREE.MeshStandardMaterial({ color: 0xf1efea, roughness: 0.75 });
  function tour(h0, h1, rayon, n = 28) {   // une paroi tournée de h0 à h1 (u = 0,5 devant, v = 0 en bas)
    const pts = [];
    for (let i = 0; i <= n; i++) { const h = h0 + (h1 - h0) * i / n; pts.push(new THREE.Vector2(rayon(h), h)); }
    return new THREE.LatheGeometry(pts, 128, -Math.PI, Math.PI * 2);
  }
  function roseCire(couleur, R) {   // une rose moulée : un bouton serré au cœur, des pétales en spirale qui s'ouvrent au bord
    const g = new THREE.Group();
    const mat = new THREE.MeshStandardMaterial({ color: couleur, roughness: 0.42, side: THREE.DoubleSide, emissive: LUEUR.clone(), emissiveIntensity: 0 });
    // [pétales, distance au cœur, hauteur, largeur, ouverture (rad), creux] : un dôme serré, comme ses roses moulées
    [[3, 0.06, 0.62, 0.55, 0, 2], [4, 0.2, 0.62, 0.62, 0.12, 1.8], [5, 0.36, 0.6, 0.7, 0.3, 1.6], [6, 0.54, 0.54, 0.74, 0.52, 1.4], [7, 0.72, 0.44, 0.74, 0.8, 1.2]]
      .forEach(([n, rho, h, l, beta, creux], a) => {
      const geo = petale(l * R, h * R * 1.45, creux, 0.18);
      for (let i = 0; i < n; i++) {
        const pivot = new THREE.Group(); pivot.rotation.y = (i / n) * Math.PI * 2 + a * 0.73;
        const incl = new THREE.Group(); incl.position.z = rho * R; incl.rotation.x = beta; pivot.add(incl);
        const m = new THREE.Mesh(geo, mat); m.rotation.y = Math.PI; incl.add(m); g.add(pivot);
      }
    });
    const coeur = new THREE.Mesh(new THREE.SphereGeometry(0.2 * R, 16, 12), mat); coeur.scale.y = 1.5; coeur.position.y = 0.28 * R; g.add(coeur);
    return { g, mat };
  }
  function couvercleBambou(R) {   // son couvercle de bambou, et le joint blanc qui entre dans le pot
    const g = new THREE.Group(), ep = 0.082;
    const cote = new THREE.Mesh(new THREE.CylinderGeometry(R, R, ep - 0.014, 128, 1, true),
      new THREE.MeshStandardMaterial({ map: image("assets/images/bambou-cote.webp", [3, 1]), roughness: 0.62 }));
    const dessus = new THREE.Mesh(new THREE.CircleGeometry(R - 0.007, 128), new THREE.MeshStandardMaterial({ map: image("assets/images/bambou-dessus.webp"), roughness: 0.55 }));
    dessus.rotation.x = -Math.PI / 2; dessus.position.y = ep / 2;
    const arrondi = new THREE.Mesh(new THREE.TorusGeometry(R - 0.007, 0.007, 8, 128), boisMat); arrondi.rotation.x = Math.PI / 2; arrondi.position.y = ep / 2 - 0.007;
    const arrondiBas = arrondi.clone(); arrondiBas.position.y = -ep / 2 + 0.007;
    const dessous = new THREE.Mesh(new THREE.CircleGeometry(R - 0.007, 64), boisMat); dessous.rotation.x = Math.PI / 2; dessous.position.y = -ep / 2;
    const joint = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.03, R - 0.034, 0.03, 64), jointMat); joint.position.y = -ep / 2 - 0.015;
    g.add(cote, dessus, arrondi, arrondiBas, dessous, joint);
    g.userData.ep = ep;
    return g;
  }
  function potReel(p, { givre = p.corps.verre === "givre", couvercle = !!p.couvercle } = {}) {
    const g = new THREE.Group(), c = p.corps;
    const F = givre ? FORMES.givre : FORMES.clair;
    const arrondi = 0.035;
    const rExt = (h) => { const r = F.bas + (F.haut - F.bas) * h;   // le pot, son bas arrondi
      return h >= arrondi ? r : r - arrondi + Math.sqrt(Math.max(0, arrondi * arrondi - (arrondi - h) ** 2)); };
    const rInt = (h) => F.bas + (F.haut - F.bas) * h - F.ep;
    const lueurs = [];
    // la photo déroulée (sa cire derrière le film imprimé) : sur le verre s'il est givré, sur la cire s'il est clair
    const cireTex = image(c.cire);
    const base = givre ? 0 : c.bas;
    cireTex.repeat.set(1, (c.haut - base) / (c.haut - c.bas)); cireTex.offset.set(0, -(c.bas - base) / (c.haut - c.bas));
    const bandeMat = new THREE.MeshStandardMaterial({ map: cireTex, emissiveMap: cireTex, emissive: BLANC.clone(), emissiveIntensity: 0.32,
      roughness: givre ? 0.5 : 0.62, envMapIntensity: 0.55 });
    lueurs.push({ m: bandeMat, i0: 0.32, i1: 0.62 });
    const bande = new THREE.Mesh(tour(base, c.haut, givre ? rExt : (h) => rInt(h) - 0.003), bandeMat);
    g.add(bande);
    // la cire au-dessus de la photo, et son dessus (le blanc grenu des photos du dessus)
    const cireMat = new THREE.MeshStandardMaterial({ color: c.teinteCire, roughness: 0.85, emissive: LUEUR.clone(), emissiveIntensity: 0 });
    lueurs.push({ m: cireMat, i0: 0, i1: 0.3 });
    g.add(new THREE.Mesh(tour(c.haut - 0.01, c.niveau, (h) => rInt(h) - 0.003, 4), cireMat));
    const dessusMat = new THREE.MeshStandardMaterial({ color: 0xf8f5ef, roughness: 0.9, emissive: LUEUR.clone(), emissiveIntensity: 0 });
    lueurs.push({ m: dessusMat, i0: 0, i1: 0.32 });
    const dessus = new THREE.Mesh(new THREE.CircleGeometry(rInt(c.niveau) - 0.002, 96), dessusMat);
    dessus.rotation.x = -Math.PI / 2; dessus.position.y = c.niveau; g.add(dessus);
    const flaque = new THREE.Mesh(new THREE.CircleGeometry(rInt(c.niveau) - 0.01, 64), new THREE.MeshBasicMaterial({ map: flaqueTex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    flaque.rotation.x = -Math.PI / 2; flaque.position.y = c.niveau + 0.003; g.add(flaque);
    // sa rose de cire, et ses mèches
    const ri = rInt(c.niveau);
    const rose = roseCire(p.rose || "#efe4d2", 0.15);
    rose.g.position.set(p.posRose[0] * ri, c.niveau, p.posRose[1] * ri); rose.g.rotation.y = 0.6; g.add(rose.g);
    lueurs.push({ m: rose.mat, i0: 0, i1: 0.22 });
    const meches = (p.meches || [[0, 0]]).map(([x, z]) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0062, 0.0078, 0.06, 6), mecheMat);
      m.position.set(x * ri, c.niveau + 0.03, z * ri); m.rotation.z = 0.1 * (x < 0 ? 1 : -1); g.add(m);
      return new THREE.Vector3(x * ri - 0.003 * (x < 0 ? 1 : -1), c.niveau + 0.06, z * ri);
    });
    // le verre
    if (givre) {
      // au-dessus de la photo, le verre givré, en deux faces : la paroi du fond, la flamme, puis celle de devant
      // (la fenêtre du film d'étiquette y est claire : on voit la rose et la flamme au travers, comme sur ses photos)
      const fen = texDe(fenetreEtiquette(c.haut), { srgb: false, aniso });
      const givreMat = (cote) => new THREE.MeshPhysicalMaterial({ color: 0xf7f5f0, roughness: 0.55, metalness: 0, transparent: true, alphaMap: fen,
        side: cote, depthWrite: false, clearcoat: 0.25, clearcoatRoughness: 0.45, envMapIntensity: 0.8, emissive: LUEUR.clone(), emissiveIntensity: 0 });
      const geo = tour(c.haut, 1, rExt, 12);
      const dos = new THREE.Mesh(geo, givreMat(THREE.BackSide)); dos.renderOrder = 2;
      const face = new THREE.Mesh(geo, givreMat(THREE.FrontSide)); face.renderOrder = 6;
      lueurs.push({ m: dos.material, i0: 0, i1: 0.38 }, { m: face.material, i0: 0, i1: 0.3 });
      const bord = new THREE.Mesh(new THREE.RingGeometry(rInt(1), rExt(1), 128), new THREE.MeshStandardMaterial({ color: 0xf2f0eb, roughness: 0.5 }));
      bord.rotation.x = -Math.PI / 2; bord.position.y = 1; g.add(dos, face, bord);
    } else {
      // le gobelet clair : un seul tour fermé (paroi, bord, paroi intérieure, fond épais)
      const pts = [[0, 0], [rExt(0) - 0.02, 0], [rExt(0.02), 0.02]];
      for (let i = 1; i <= 16; i++) { const h = 0.02 + 0.98 * i / 16; pts.push([rExt(h), h]); }
      pts.push([rInt(1) + 0.004, 1], [rInt(1), 0.99]);
      for (let i = 16; i >= 0; i--) { const h = c.bas + (0.99 - c.bas) * i / 16; pts.push([rInt(h), h]); }
      pts.push([0, c.bas]);
      const verreMat = verre.clone(); verreMat.opacity = 0.3;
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
      couvercle: couv, couvercleBase: couv ? couv.position.y : 0,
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
    const blanc = new THREE.MeshStandardMaterial({ color: 0xf7f6f2, roughness: 0.7 });
    const paroi = (l, h, pr, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(l, h, pr), blanc); b.position.set(x, y, z); g.add(b); return b; };
    paroi(L, e, Pt, 0, e / 2, 0);
    paroi(L, Hm, e, 0, Hm / 2, Pt / 2 - e / 2); paroi(L, Hm, e, 0, Hm / 2, -Pt / 2 + e / 2);
    paroi(e, Hm, Pt, L / 2 - e / 2, Hm / 2, 0); paroi(e, Hm, Pt, -L / 2 + e / 2, Hm / 2, 0);
    // le couvercle ouvert : il tourne sur l'arête haute de derrière et se tient debout, un peu renversé
    const charniere = new THREE.Group(); charniere.position.set(0, Hm, -Pt / 2);
    const plaque = new THREE.Mesh(new THREE.BoxGeometry(L + 0.012, 0.022, Pt + 0.012), blanc); plaque.position.set(0, 0.011, (Pt + 0.012) / 2);
    charniere.add(plaque); charniere.rotation.x = -(Math.PI / 2 + 0.16); g.add(charniere);
    // les trois bougies
    let milieu = null;
    pots.forEach((pt, i) => {
      pt.scale.setScalar(s); pt.position.set((i - (pots.length - 1) / 2) * (dPot + jeu), e, -0.02); g.add(pt);
      if (i === Math.floor(pots.length / 2)) milieu = pt;
    });
    // le papier de soie rouge, froissé, devant les pots et derrière à gauche ; la carte, derrière
    const papier = new THREE.MeshStandardMaterial({ color: 0xb4232d, roughness: 0.82, side: THREE.DoubleSide });
    let graine = 11;
    const hasard = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
    const froisse = (l, h, x, y, z, rx, ry = 0) => {
      const geo = new THREE.PlaneGeometry(l, h, 16, 5), pos = geo.attributes.position;
      for (let k = 0; k < pos.count; k++) pos.setZ(k, (hasard() - 0.5) * 0.04 + Math.sin(pos.getX(k) * 40) * 0.008);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, papier); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); g.add(m);
    };
    froisse(Li - 0.04, 0.12, 0, Hm - 0.035, Pt / 2 - e - 0.05, -0.5);
    froisse(0.2, 0.14, -L / 2 + 0.16, Hm + 0.06, -Pt / 2 + 0.07, 0.25, 0.3);
    const carte = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.13, 0.004), new THREE.MeshStandardMaterial({ color: 0xfdfcf9, roughness: 0.6 }));
    carte.position.set(-L / 2 + 0.2, Hm + 0.1, -Pt / 2 + 0.06); carte.rotation.set(-0.22, 0.18, 0.05); g.add(carte);
    g.scale.setScalar(k);
    const um = milieu.userData;
    g.userData = { lueurs: um.lueurs, flaque: um.flaque, couvercle: um.couvercle, couvercleBase: um.couvercleBase,
      meches: (um.meches || []).map((m) => m.clone().multiplyScalar(s).add(milieu.position)), echelleFlamme: s * k * (um.echelleFlamme || 1),
      ancres: [new THREE.Vector3(-L * 0.42, 0.62, 0.1), new THREE.Vector3(L * 0.5, 0.16, Pt / 2)], hauteur: 0.72, rayon: 0.9 };
    g.userData.sommetMeche = g.userData.meches[0];
    return g;
  }
  const objets = produits.map((p) => {
    const corps = p.forme === "savon" ? savon(p) : p.forme === "flacon" ? flacon(p) : p.forme === "coffret" ? coffret(p) : pot(p);
    const racine = new THREE.Group();
    racine.add(ombre(corps.userData.rayon * (p.forme === "savon" ? 1.3 : p.forme === "coffret" ? 1.25 : 1.15)), corps);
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
  let L = 1, H = 1;
  function taille(l, h) {
    L = l; H = h; renderer.setSize(l, h, false); camera.aspect = l / h; camera.updateProjectionMatrix();
  }
  const tanF = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  function cadrer(etat) {
    const mobile = L < 760;
    const t = etat.t, p = etat.p;
    const hH = 2.5, hW = mobile ? 2.0 : 2.7;
    const vH = 2.6, vW = mobile ? 2.35 : 4.3;
    const Hv = lerp(hH, vH, t), Wv = lerp(hW, vW, t);
    let dist = Math.max(Hv / (2 * tanF), Wv / (2 * tanF * camera.aspect));
    dist *= 1 - 0.1 * etape(0.25, 1, p) * (1 - t);
    const cibleY = lerp(0.48, 0.5, t);
    const angle = (1 - t) * (0.32 * etape(0, 1, p) - 0.1);
    camera.position.set(Math.sin(angle) * dist, cibleY + dist * lerp(0.13, 0.08, t), Math.cos(angle) * dist);
    camera.lookAt(0, cibleY, 0);
    const cy = mobile ? lerp(0.44, 0.46, t) : lerp(0.53, 0.47, t);   // la hauteur du produit à l'écran
    camera.setViewOffset(L, H, 0, (0.5 - cy) * H, L, H);
  }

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

  let temps = 0, cumul = 0, images = 0;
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
      const allume = brulable && ((o.p === heros && t < 0.5 && p > 0.1) || (t >= 0.5 && estCentre));
      o.force += ((allume ? 1 : 0) - o.force) * (1 - Math.exp(-dt * 4));
      const ud = o.corps.userData;
      if (ud.lueurs) {          // ses vraies bougies : la cire, la rose et le verre givré prennent la lumière de la flamme
        for (const l of ud.lueurs) {
          l.m.emissiveIntensity = l.i0 + (l.i1 - l.i0) * o.force;
          if (l.i0) l.m.emissive.copy(BLANC).lerp(LUEUR, o.force * 0.7);
        }
        ud.flaque.material.opacity = o.force * 0.55;
      } else if (ud.cire) {
        ud.cire.emissiveIntensity = o.force * 0.22;
        ud.flaque.material.opacity = o.force * 0.55;
      }
      if (ud.couvercle) {       // le couvercle se soulève, s'écarte et flotte, son bambou tourné vers nous
        const lev = etape(0, 1, o.force), bob = Math.sin(temps * 1.6 + o.p.id.length) * 0.014 * lev;
        ud.couvercle.position.set(0.5 * lev, ud.couvercleBase + 0.3 * lev + bob, -0.12 * lev);
        ud.couvercle.rotation.set(0.42 * lev, 0, -0.24 * lev);
      }
      if (brulable && o.force > 0.02 && o.racine.visible && (!brule || o.force > brule.force)) brule = o;
    });

    // le socle descend quand la vitrine arrive
    socle.position.y = -t * 0.9; socle.visible = t < 0.5;
    pierreMat.opacity = anneauMat.opacity = 1 - etape(0.0, 0.4, t);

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
    const buts = mobile ? [[-0.3, 1.86, 0.3], [0.32, 1.56, 0.2], [-0.28, 1.27, 0.45]] : [[-1.05, 0.86, 0.3], [1.05, 0.6, 0.2], [-0.95, 0.3, 0.45]];
    notes.forEach((s, i) => {
      const a = etape(0.2 + i * 0.12, 0.42 + i * 0.12, p) * (1 - etape(0.0, 0.45, t));
      const tour = (1 - a) * 2.4 + temps * 0.25;
      const r = a * Math.hypot(buts[i][0], buts[i][2]);
      const ang = Math.atan2(buts[i][2], buts[i][0]) + (1 - a) * 2.2;
      s.position.set(Math.cos(ang) * r + Math.sin(tour + i) * 0.03, lerp(0.88, buts[i][1], a) + Math.sin(temps * 1.3 + i * 2) * 0.03, Math.sin(ang) * r);
      s.material.opacity = a; s.scale.setScalar(lerp(0.1, mobile ? 0.3 : 0.42, a)); s.visible = a > 0.01;
      const e = ecran(s.position); sorties.push({ x: e.x, y: e.y, a, cote: s.position.x < 0 ? "gauche" : "droite" });
    });

    // les étiquettes du produit du centre (vitrine) et sa boîte (pour savoir si le doigt le prend)
    let etiquettes = [], boite = null;
    if (centre) {
      etiquettes = centre.corps.userData.ancres.map((a) => { v.copy(a); centre.corps.localToWorld(v); return ecran(v); });
      v.set(0, 0, 0); centre.racine.localToWorld(v); const bas = ecran(v);
      v.set(0, centre.corps.userData.hauteur * centre.corps.scale.y, 0); centre.racine.localToWorld(v); const haut = ecran(v);
      boite = { x: bas.x, y: (bas.y + haut.y) / 2, r: Math.max(60, Math.abs(bas.y - haut.y) * 0.75) };
    }

    renderer.render(scene, camera);

    // la finesse s'adapte : jamais d'image qui traîne, et on remonte quand l'appareil a de la marge
    cumul += dt; images++;
    if (cumul > 1.5) {
      const moy = cumul / images;
      if (moy > 0.026 && ratio > 1) { ratio = Math.max(1, ratio - 0.25); renderer.setPixelRatio(ratio); taille(L, H); }
      else if (moy < 0.0135 && ratio < ratioMax) { ratio = Math.min(ratioMax, ratio + 0.25); renderer.setPixelRatio(ratio); taille(L, H); }
      cumul = 0; images = 0;
    }
    return { notes: sorties, etiquettes, boite, ips: images ? null : null };
  }

  return { rendre, taille, get ratio() { return ratio; }, renderer };
}
