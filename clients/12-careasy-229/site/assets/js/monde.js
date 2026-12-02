// LE MONDE de CarEasy 229 : une salle d'exposition claire au sol miroir, des lames de verre, des poutres et des rangées
// de LED au plafond, et SES voitures (photos détourées, jamais des voitures générées) posées sur des plateaux.
// Une seule toile, fixée derrière la page ; chaque section dit à la caméra où se poser (pose()). La caméra glisse vers
// sa cible avec de l'inertie : c'est ce qui rend le défilement fluide, à la fréquence de l'écran.
//
// La profondeur (02/12, Mongazi : « on doit sentir la profondeur au maximum ») tient en sept indices que l'œil lit
// sans y penser, tous calculés ici et tous bon marché pour une petite carte graphique :
//   1. la mise au point : ce qui est loin du point regardé se floute (le flou vient des mipmaps de la photo, aucun
//      passage d'image supplémentaire) ;
//   2. l'air de la salle : le lointain se fond dans la couleur de la salle et perd de son contraste ;
//   3. la poussière en suspension devient des disques de bokeh hors de la mise au point ;
//   4. le rythme : poutres et lames répétées qui fuient vers le fond ;
//   5. la route peinte au sol, qui file vers le point de fuite ;
//   6. l'ombre de contact sous chaque voiture (elle la pose au sol, sans elle la voiture flotte) ;
//   7. une caméra vivante : elle respire, s'incline dans les virages et élargit le champ quand on défile vite.
import * as THREE from "./vendor/three.module.min.js";

// Dimensions réelles (longueur, largeur, hauteur, en mètres). Une photo de face montre la LARGEUR de la voiture, une
// photo de profil sa LONGUEUR : poser chaque vue à la longueur du véhicule (avant le 02/12) affichait une Velar de face
// 2,5 fois trop large et un bus de 10,7 m de haut, et la voiture grossissait en tournant. On cale donc chaque vue sur
// la HAUTEUR réelle (la seule mesure que toutes les photos partagent), un peu plus haute en trois-quarts parce que la
// photo, prise d'en haut, montre aussi le capot et le toit. Mesuré sur une planche des 33 vues, côte à côte.
const DIM_CAT = { citadine: [3.8, 1.7, 1.5], berline: [4.8, 1.82, 1.46], suv: [4.7, 1.88, 1.66], "grand-suv": [5.3, 1.98, 1.82],
  van: [5.14, 1.93, 1.88], bus: [12, 2.55, 3.55] };
const DIM = { "range-rover-velar": [4.8, 2.04, 1.66], "mercedes-classe-c": [4.75, 1.82, 1.44], "gmc-yukon-xl": [5.7, 2.05, 1.9],
  "mercedes-classe-v": [5.14, 1.93, 1.88], "bus-45-places": [12, 2.55, 3.55], "toyota-highlander-7-places": [4.79, 1.91, 1.76],
  "changan-uni-z-max": [4.78, 1.89, 1.6], "changan-x5-plus": [4.63, 1.84, 1.59], "bestune-t90": [4.81, 1.9, 1.69],
  "toyota-rav4": [4.6, 1.86, 1.69], "toyota-camry": [4.85, 1.82, 1.47], "toyota-yaris": [3.75, 1.69, 1.53] };
const ECHELLE = 1.5;   // la salle est à l'échelle 1,5 : une berline de trois-quarts garde la taille qu'on lui connaissait
export function taille(v, vue) {
  const [, , h] = DIM[v.slug] || DIM_CAT[v.cat] || DIM_CAT.suv;
  const k = /34/.test(vue.nom) ? 1.2 : /^(face|arriere)/.test(vue.nom) ? 1.08 : 1;
  const H = h * k * ECHELLE;
  return { W: H * vue.w / vue.h, H };
}
// Les photos où le cadre passe dans la carrosserie (l'avant ou l'arrière manque, fondu sur 4 %) : elles restent dans
// la rotation d'une voiture, mais on ne pose jamais une voiture SEULE sur une vue amputée (rang, plaque).
// Le côté amputé de ces vues (part de la largeur, à gauche et à droite) se dissout dans l'air de la salle sur une
// large bande, comme une voiture qui sort de la brume, au lieu de finir sur un trait vertical.
const BORDS = { "mercedes-classe-c/avant-34-droit": [0, .14], "bestune-t90/arriere-34": [0, .16], "toyota-camry/arriere-34": [0, .16],
  "mercedes-classe-v/avant-34": [.2, 0] };
const COUPEES = new Set(Object.keys(BORDS).filter((k) => k !== "mercedes-classe-v/avant-34"));   // la Classe V n'a qu'une vue
export function vueEntiere(v, voulue = v.hero) {
  if (!COUPEES.has(`${v.slug}/${voulue}`)) return voulue;
  const e = v.vues.find((q) => !COUPEES.has(`${v.slug}/${q.nom}`));
  return e ? e.nom : voulue;
}

const lisse = (t) => t * t * (3 - 2 * t);
const borne01 = (x) => Math.max(0, Math.min(1, x));
const melange = (a, b, t) => a + (b - a) * t;

const VERTEX = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

// La voiture : la photo, assombrie la nuit, floutée hors de la mise au point (biais de mipmap), fondue dans l'air au loin
function materiauVoiture(reflet) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { carte: { value: null }, opacite: { value: 1 }, nuit: { value: 0 }, lueur: { value: 0 }, flou: { value: 0 },
      brume: { value: 0 }, air: { value: new THREE.Color("#e8f2f9") }, rapport: { value: 2 }, coupe: { value: new THREE.Vector2() } },
    vertexShader: VERTEX,
    // Le flou de mise au point : neuf lectures sur un cercle, à un biais de mipmap MODÉRÉ. Un biais seul (essayé le
    // 02/12) fait des pavés et coupe net le bord du cadre de la photo ; ici le flou est doux et le bord s'efface.
    fragmentShader: `uniform sampler2D carte; uniform float opacite, nuit, lueur, flou, brume, rapport; uniform vec3 air; uniform vec2 coupe; varying vec2 vUv;
      vec4 lire(vec2 uv){
        if (flou < 0.04) return texture2D(carte, uv);
        float b = min(flou * 0.6, 1.6);
        vec2 r = vec2(0.0075, 0.0075 * rapport) * flou;
        vec4 s = texture2D(carte, uv, b) * 0.2;
        s += texture2D(carte, uv + r * vec2( 1.0, 0.0), b) * 0.1;
        s += texture2D(carte, uv + r * vec2(-1.0, 0.0), b) * 0.1;
        s += texture2D(carte, uv + r * vec2( 0.0, 1.0), b) * 0.1;
        s += texture2D(carte, uv + r * vec2( 0.0,-1.0), b) * 0.1;
        s += texture2D(carte, uv + r * vec2( 0.7, 0.7), b) * 0.1;
        s += texture2D(carte, uv + r * vec2(-0.7, 0.7), b) * 0.1;
        s += texture2D(carte, uv + r * vec2( 0.7,-0.7), b) * 0.1;
        s += texture2D(carte, uv + r * vec2(-0.7,-0.7), b) * 0.1;
        vec2 bord = smoothstep(vec2(0.0), r * 1.6 + 0.001, uv) * smoothstep(vec2(0.0), r * 1.6 + 0.001, 1.0 - uv);
        s.a *= bord.x * bord.y;
        return s;
      }
      void main(){
        vec4 c = lire(vUv);
        vec3 col = c.rgb * mix(1.0, 0.58, nuit) + vec3(0.02,0.05,0.09) * nuit + vec3(0.47,0.83,1.0) * lueur * 0.06;
        float l = dot(col, vec3(0.299, 0.587, 0.114));
        col = mix(col, vec3(l), brume * 0.35);                 // le lointain perd sa couleur...
        col = mix(col, air, brume);                             // ...et se fond dans l'air de la salle
        float a = c.a * opacite;
        if (coupe.x > 0.0) a *= smoothstep(0.0, coupe.x, vUv.x);
        if (coupe.y > 0.0) a *= smoothstep(0.0, coupe.y, 1.0 - vUv.x);
        ${reflet ? "a *= (1.0 - smoothstep(0.0, 0.55, vUv.y)) * 0.3; col = mix(col, air, 0.25 - 0.2*nuit);" : ""}
        if (a < 0.003) discard;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
  });
}

function textureRadiale(taillePx, arrets) {
  const c = document.createElement("canvas"); c.width = c.height = taillePx;
  const g = c.getContext("2d"), m = taillePx / 2, d = g.createRadialGradient(m, m, 0, m, m, m);
  arrets.forEach(([p, col]) => d.addColorStop(p, col));
  g.fillStyle = d; g.fillRect(0, 0, taillePx, taillePx);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function creerMonde(canvas, { base = "assets/images/flotte/", surVoiture = null } = {}) {
  const mobile = matchMedia("(max-width: 760px)").matches || matchMedia("(pointer: coarse)").matches;
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = window.devicePixelRatio || 1;
  // 4K là où la carte graphique la tient (2x à 3x), mais la fluidité d'abord : sur une petite carte (Intel HD 5500 du PC
  // de Mongazi), on descend jusqu'à la définition de l'écran. On PART d'une définition raisonnable (1,25x l'écran) et on
  // monte si c'est fluide : partir de 2x faisait ramer les premières secondes, le temps que la mesure redescende.
  const plafond = Math.min(3, Math.max(2, dpr)), plancher = Math.max(1, Math.min(dpr, 1.5));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile && plafond <= dpr, alpha: false, powerPreference: "high-performance" });
  let ratio = Math.max(plancher, Math.min(plafond, dpr * 1.25));
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const COUL_JOUR = new THREE.Color("#e8f2f9"), COUL_NUIT = new THREE.Color("#060e1c");
  scene.background = COUL_JOUR.clone();
  scene.fog = new THREE.Fog(COUL_JOUR.clone(), 26, 135);          // l'air de la salle : plus dense qu'avant (40-150)
  const camera = new THREE.PerspectiveCamera(mobile ? 50 : 38, 1, 0.1, 400);
  camera.position.set(0, 1.7, 14);

  // ---------- le ciel derrière la grande baie ----------
  const ciel = new THREE.Mesh(new THREE.PlaneGeometry(600, 160), new THREE.ShaderMaterial({
    depthWrite: false, fog: false,
    uniforms: { nuit: { value: 0 }, temps: { value: 0 } },
    vertexShader: VERTEX,
    fragmentShader: `uniform float nuit, temps; varying vec2 vUv;
      float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
      void main(){
        float y = vUv.y;
        vec3 jour = mix(vec3(0.93,0.96,0.99), vec3(0.53,0.76,0.93), smoothstep(0.08, 0.9, y));
        vec3 soir = mix(vec3(0.10,0.16,0.30), vec3(0.01,0.03,0.08), smoothstep(0.05, 0.8, y));
        vec3 col = mix(jour, soir, nuit);
        vec2 g = floor(vUv * vec2(900., 240.)); float e = step(0.9965, h(g)) * smoothstep(0.25, 0.9, y) * nuit;
        col += e * (0.6 + 0.4 * sin(temps * 2.0 + h(g) * 40.0));
        col += vec3(0.47,0.83,1.0) * 0.18 * nuit * (1.0 - smoothstep(0.0, 0.22, y));   // la ville au ras de l'horizon
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  ciel.position.set(0, 40, -170);
  scene.add(ciel);

  // ---------- le sol : béton ciré clair, joints fins, et LA ROUTE peinte qui file vers le point de fuite ----------
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.ShaderMaterial({
    uniforms: { nuit: { value: 0 }, route: { value: 1 } },
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float nuit, route; varying vec3 vP;
      void main(){
        vec2 g = abs(fract(vP.xz / 4.0) - 0.5);
        float joint = 1.0 - smoothstep(0.0, 0.012, min(g.x, g.y));
        vec3 jour = vec3(0.90,0.94,0.97), soir = vec3(0.05,0.09,0.15);
        vec3 col = mix(jour, soir, nuit) - joint * mix(0.035, -0.03, nuit);
        float bande = smoothstep(1.4, 0.0, abs(vP.x)) * 0.06;        // la piste centrale, un peu plus brillante
        col += bande * mix(vec3(1.0), vec3(0.47,0.83,1.0), nuit);
        // la route : deux filets continus au bord de la piste et des tirets au milieu, qui fuient vers le fond
        float d = length(vP.xz - cameraPosition.xz);
        float fin = fwidth(vP.x) * 1.2 + 0.015;
        float filet = 1.0 - smoothstep(0.0, fin, abs(abs(vP.x) - 2.3) - 0.03);
        float tiret = (1.0 - smoothstep(0.0, fin, abs(vP.x) - 0.06)) * step(0.45, fract(vP.z / 3.0));
        float peinture = max(filet, tiret) * smoothstep(5.0, 11.0, d) * (1.0 - smoothstep(18.0, 90.0, d)) * route;
        col = mix(col, mix(vec3(0.02,0.41,0.66), vec3(0.47,0.83,1.0), nuit), peinture * mix(0.5, 0.85, nuit));
        float loin = smoothstep(26.0, 135.0, d);
        col = mix(col, mix(vec3(0.91,0.95,0.98), vec3(0.04,0.07,0.13), nuit), loin);
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  sol.rotation.x = -Math.PI / 2;
  scene.add(sol);

  // ---------- l'architecture : lames de verre, poutres et LED au plafond ----------
  // Elle est construite PAR PAGE (salle()) : avant le 02/12, deux rangées de lames fixes à x = ±15 traversaient les
  // voitures du rang de l'accueil et celles de la plaque tournante (rayon 16). Règle : aucune lame ni aucune poutre
  // n'est posée là où une voiture peut passer, et rien n'est jamais entre l'œil et la voiture regardée.
  const archi = new THREE.Group(); scene.add(archi);
  const matLame = new THREE.MeshBasicMaterial({ color: "#c7d8e6" });
  const LAME_JOUR = new THREE.Color("#c7d8e6"), LAME_NUIT = new THREE.Color("#0d1b2d");
  const matPoutre = new THREE.MeshBasicMaterial({ color: "#d6e3ee" });
  const POUTRE_JOUR = new THREE.Color("#d6e3ee"), POUTRE_NUIT = new THREE.Color("#0a1626");
  let nuitPeinte = -1;
  const matLed = new THREE.MeshBasicMaterial({ color: "#bfeaff" });
  const geoLame = new THREE.BoxGeometry(0.22, 10, 0.7), geoPoutre = new THREE.BoxGeometry(1, 0.16, 0.42);
  [-7, 0, 7].forEach((x) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 200), matLed);
    led.position.set(x, 9.4, -70); archi.add(led);
  });
  const lueurTex = textureRadiale(128, [[0, "rgba(255,255,255,1)"], [.25, "rgba(170,230,255,.55)"], [1, "rgba(120,212,255,0)"]]);
  const lueurs = new THREE.Group(); archi.add(lueurs);
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueurTex, color: "#9fe0ff", transparent: true, opacity: .5,
      depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.set([-7, 0, 7][i % 3], 9.3, 20 - Math.floor(i / 3) * 12); s.scale.set(3.2, 1.2, 1); lueurs.add(s);
  }
  let lames = null, poutres = null;
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), v3 = new THREE.Vector3(), un = new THREE.Vector3(1, 1, 1), axeY = new THREE.Vector3(0, 1, 0);
  function instancier(geo, mat, liste) {
    const im = new THREE.InstancedMesh(geo, mat, Math.max(1, liste.length));
    liste.forEach(([x, y, z, rot, sx], i) => {
      q4.setFromAxisAngle(axeY, rot || 0); v3.set(sx || 1, 1, 1);
      m4.compose(new THREE.Vector3(x, y, z), q4, v3); im.setMatrixAt(i, m4);
    });
    im.count = liste.length; im.frustumCulled = false; archi.add(im); return im;
  }
  // murs : tronçons [zDébut, zFin] des deux rangées de lames latérales (x = ±cotes)
  // galeries : une salle plus large (le rang de l'accueil) : lames aux deux joues, un fond percé d'un passage au centre
  // rotonde : un arc de lames DERRIÈRE la plaque tournante, et des poutres en rayons
  function salle({ murs = [[22, -168]], cotes = 15, galeries = [], rotonde = null, route = true } = {}) {
    sol.material.uniforms.route.value = route ? 1 : 0;   // la route peinte : le voyage de l'accueil, pas la plaque tournante
    [lames, poutres].forEach((m) => m && (archi.remove(m), m.dispose()));
    const L = [], P = [];
    for (const [z0, z1] of murs) {
      for (let z = z0; z >= z1; z -= 3.4) L.push([-cotes, 5, z], [cotes, 5, z]);
      for (let z = z0 - 1.7; z >= z1; z -= 6.8) P.push([0, 9.62, z, 0, cotes * 2]);
    }
    for (const g of galeries) {
      for (let z = g.z0; z >= g.z1; z -= 3.4) L.push([g.x0, 5, z], [g.x1, 5, z]);
      for (let x = g.x0; x <= g.x1; x += 3.4) if (Math.abs(x) > (g.passage || 9)) L.push([x, 5, g.fond, Math.PI / 2]);
      for (let z = g.z0 - 1.7; z >= g.z1; z -= 6.8) P.push([(g.x0 + g.x1) / 2, 9.62, z, 0, g.x1 - g.x0]);
    }
    if (rotonde) {
      const { cx = 0, cz, r, ouverture = 1.35 } = rotonde;   // ouverture : demi-angle laissé libre côté caméra (radians)
      const n = Math.round(Math.PI * 2 * r / 3.4);
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2; if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < ouverture) continue;
        L.push([cx + Math.sin(a) * r, 5, cz + Math.cos(a) * r, a + Math.PI / 2]);   // la lame suit la courbe
      }
      for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; P.push([cx + Math.sin(a) * r / 2, 9.62, cz + Math.cos(a) * r / 2, a + Math.PI / 2, r]); }
    }
    lames = instancier(geoLame, matLame, L);
    poutres = instancier(geoPoutre, matPoutre, P);
  }
  salle();

  // ---------- la poussière dans la lumière : nette au point de mise au point, en disques de bokeh ailleurs ----------
  // Elle monte et ondule dans le processeur graphique (temps uniforme) : plus aucune boucle de 620 points par image.
  const nP = calme ? 0 : (mobile ? 260 : 620);
  const bokehTex = textureRadiale(64, [[0, "rgba(255,255,255,.95)"], [.62, "rgba(235,248,255,.7)"], [.86, "rgba(220,242,255,.22)"], [1, "rgba(220,242,255,0)"]]);
  const pointsU = { temps: { value: 0 }, focus: { value: 15 }, echelle: { value: 400 }, carte: { value: bokehTex }, nuit: { value: 0 } };
  if (nP) {
    const pos = new Float32Array(nP * 3), graine = new Float32Array(nP);
    for (let i = 0; i < nP; i++) {
      pos[i * 3] = (Math.random() - .5) * 30; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = 20 - Math.random() * 150; graine[i] = Math.random();
    }
    const geoP = new THREE.BufferGeometry();
    geoP.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geoP.setAttribute("graine", new THREE.BufferAttribute(graine, 1));
    const poussiere = new THREE.Points(geoP, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: pointsU,
      vertexShader: `attribute float graine; uniform float temps, focus, echelle, nuit; varying float vA;
        void main(){
          vec3 p = position;
          p.y = mod(p.y + temps * (0.04 + graine * 0.12), 9.0);
          p.x += sin(temps * 0.25 + graine * 31.0) * 0.35;
          vec4 mv = modelViewMatrix * vec4(p, 1.0); float d = max(0.2, -mv.z);
          float coc = abs(d - focus) / d;                                   // cercle de confusion, comme un objectif
          gl_PointSize = clamp((0.045 + coc * 0.32) * echelle / d, 1.0, 56.0);
          vA = (0.6 / (1.0 + coc * 5.0)) * smoothstep(0.8, 3.0, d) * (1.0 - smoothstep(55.0, 100.0, d)) * mix(0.55, 1.0, nuit);
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform sampler2D carte; varying float vA;
        void main(){ vec4 t = texture2D(carte, gl_PointCoord); gl_FragColor = vec4(t.rgb, t.a * vA);
          #include <colorspace_fragment>
        }`,
    }));
    poussiere.frustumCulled = false;
    scene.add(poussiere);
  }

  // ---------- les voitures ----------
  const chargeur = new THREE.TextureLoader();
  // les images sont décodées HORS du fil principal (ImageBitmap) puis envoyées à la carte graphique dès leur arrivée
  // (initTexture) : rien ne se décode ni ne se téléverse pendant qu'on fait défiler. Safari avant 17 et Firefox avant 98
  // ignorent l'orientation demandée : ils gardent le chargeur classique (même règle que GLTFLoader).
  const ua = navigator.userAgent, safari = /^((?!chrome|android).)*safari/i.test(ua), vS = ua.match(/Version\/(\d+)/);
  const ff = ua.match(/Firefox\/(\d+)/);
  const bitmaps = typeof createImageBitmap !== "undefined" && !(safari && (!vS || +vS[1] < 17)) && !(ff && +ff[1] < 98);
  const chargeurB = bitmaps ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }) : null;
  // le téléphone et la tablette reçoivent la voiture en 1 200 px (nette en 3x), le PC en pleine définition (2x)
  const petit = Math.min(screen.width, screen.height) < 980 && innerWidth < 980;
  const ombreTex = textureRadiale(256, [[0, "rgba(8,18,32,.75)"], [.45, "rgba(8,18,32,.32)"], [1, "rgba(8,18,32,0)"]]);
  const contactTex = textureRadiale(128, [[0, "rgba(4,10,20,.95)"], [.55, "rgba(4,10,20,.55)"], [1, "rgba(4,10,20,0)"]]);
  const voitures = [];
  const cache = new Map();
  function charger(url) {
    if (cache.has(url)) return cache.get(url);
    const regler = (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter;
      t.needsUpdate = true; renderer.initTexture(t); return t;
    };
    const p = new Promise((ok, ko) => {
      if (chargeurB) chargeurB.load(url, (bmp) => { const t = new THREE.Texture(bmp); t.flipY = false; ok(regler(t)); }, undefined, ko);
      else chargeur.load(url, (t) => ok(regler(t)), undefined, ko);
    });
    cache.set(url, p); return p;
  }
  const texture = (slug, vue) => charger(`${base}${slug}/${vue}${petit ? "-t" : ""}.webp`);

  function habiller(objet, couche, i, t) {
    const { W, H } = taille(objet.v, objet.v.vues[i]);
    couche.m.material.uniforms.carte.value = t; couche.r.material.uniforms.carte.value = t;
    couche.m.scale.set(W, H, 1); couche.m.position.y = H / 2 - 0.02;
    couche.r.scale.set(W, -H, 1); couche.r.position.y = -H / 2 + 0.02;
    couche.m.material.uniforms.rapport.value = couche.r.material.uniforms.rapport.value = W / H;
    const bords = BORDS[`${objet.v.slug}/${objet.v.vues[i].nom}`] || [0, 0];
    couche.m.material.uniforms.coupe.value.set(...bords); couche.r.material.uniforms.coupe.value.set(...bords);
    couche.i = i; couche.W = W;
  }

  // une voiture = deux couches (la vue affichée, et la suivante qui se fond par-dessus), leur reflet, deux ombres
  // (la grande, douce, et l'ombre de CONTACT sous les roues) et un plateau lumineux
  async function poser(v, { x = 0, z = 0, vue = null, plateau = true } = {}) {
    const vues = v.vues.map((q) => q.nom);
    const premiere = vues.includes(vue) ? vue : vues.includes(v.hero) ? v.hero : vues[0];
    const Wmax = Math.max(...v.vues.map((q) => taille(v, q).W)), Hmax = Math.max(...v.vues.map((q) => taille(v, q).H));
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const couches = [0, 1].map((k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materiauVoiture(false));
      m.renderOrder = 10 + k; g.add(m);
      const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materiauVoiture(true));
      r.renderOrder = 5 + k; g.add(r);
      m.userData.slug = v.slug;
      return { m, r, i: -1, W: Wmax };
    });
    const ombre = new THREE.Mesh(new THREE.PlaneGeometry(Wmax * 1.05, Wmax * .42), new THREE.MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false, opacity: .55 }));
    ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.01; ombre.renderOrder = 4; g.add(ombre);
    const contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: contactTex, transparent: true, depthWrite: false, opacity: .5 }));
    contact.rotation.x = -Math.PI / 2; contact.position.y = 0.014; contact.renderOrder = 4; g.add(contact);
    let anneau = null;
    if (plateau) {
      anneau = new THREE.Mesh(new THREE.RingGeometry(Wmax * .58, Wmax * .6, 96), new THREE.MeshBasicMaterial({ color: "#5cc6f5", transparent: true, opacity: .55, depthWrite: false }));
      anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.012; anneau.renderOrder = 3; g.add(anneau);
      const disque = new THREE.Mesh(new THREE.CircleGeometry(Wmax * .58, 96), new THREE.MeshBasicMaterial({ color: "#dbe8f2", transparent: true, opacity: .55, depthWrite: false }));
      disque.rotation.x = -Math.PI / 2; disque.position.y = 0.008; disque.renderOrder = 2; g.add(disque);
    }
    const index = vues.indexOf(premiere);
    // recul : de combien la caméra d'une page doit s'éloigner pour que le véhicule tienne (1 pour une voiture, ~2 pour le bus)
    const objet = { v, g, couches, ombre, contact, anneau, vues, Wmax, Hmax, recul: Math.max(1, Hmax / 2.7), W: Wmax, index, cible: index, position: index, balance: 0,
      fondu: null, visible: 1, textures: {} };
    const t = await texture(v.slug, premiere);
    habiller(objet, couches[0], index, t); habiller(objet, couches[1], index, t);
    objet.W = couches[0].W;
    contact.scale.set(objet.W * .92, Math.min(1.1, objet.W * .2), 1);
    voitures.push(objet);
    return objet;
  }

  // Tourner une voiture : position continue dans la liste de ses vues (1,4 = presque la 2e). On ne montre jamais DEUX
  // photos à moitié transparentes (avant le 02/12, une voiture arrêtée entre deux vues apparaissait en double, en
  // fantôme) : la vue la plus proche s'affiche, et la suivante la remplace en un fondu bref de 0,2 s quand on passe le
  // milieu. Entre deux photos, la voiture pivote un peu sur elle-même (balance), ce qui garde le mouvement continu.
  async function tourner(objet, position) {
    const n = objet.vues.length; if (n < 2) return;
    const p = Math.max(0, Math.min(n - 1, position));
    const i = Math.round(p);
    objet.position = p; objet.balance = p - i;
    if (i === objet.cible) return;
    objet.cible = i;
    const t = await texture(objet.v.slug, objet.vues[i]);
    if (objet.cible !== i || objet.index === i) return;               // le doigt est déjà reparti ailleurs
    if (objet.fondu) finirFondu(objet);
    habiller(objet, objet.couches[1], i, t);
    objet.fondu = { t: 0 }; objet.index = i;
  }
  function finirFondu(o) {
    const [A, B] = o.couches;
    habiller(o, A, B.i, B.m.material.uniforms.carte.value);
    o.fondu = null; o.W = A.W;
    o.contact.scale.set(o.W * .92, Math.min(1.1, o.W * .2), 1);
  }
  function opaciteCouche(c, a) {
    c.m.material.uniforms.opacite.value = a; c.r.material.uniforms.opacite.value = a;
    c.m.visible = c.r.visible = a > .003;                            // une couche éteinte n'est plus dessinée du tout
  }
  function opacite(objet, o) {
    objet.visible = o; objet.g.visible = o > .003;
    objet.ombre.material.opacity = .55 * o; objet.contact.material.opacity = .5 * o;
    if (objet.anneau) objet.anneau.material.opacity = .55 * o;
  }

  // ---------- la caméra : une cible, de l'inertie, et du vivant ----------
  const cible = { pos: new THREE.Vector3(0, 1.7, 14), regard: new THREE.Vector3(0, 1.3, 0), nuit: 0, fov: camera.fov };
  const assise = cible.pos.clone(), regard = cible.regard.clone();
  let nuit = 0, elan = 0, elanCible = 0, roulis = 0, xAvant = assise.x;
  function pose({ pos, regard: r, nuit: n = 0, fov = null }) {
    cible.pos.set(...pos); cible.regard.set(...r); cible.nuit = n; if (fov) cible.fov = fov;
  }
  function sauter() { assise.copy(cible.pos); camera.position.copy(assise); regard.copy(cible.regard); nuit = cible.nuit; xAvant = assise.x; }

  // ---------- le toucher : glisser pour tourner, toucher pour ouvrir ----------
  const ray = new THREE.Raycaster(), souris = new THREE.Vector2();
  let tournante = null, glisse = null;
  function voitureSous(e) {
    const r = canvas.getBoundingClientRect();
    souris.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(souris, camera);
    const touche = ray.intersectObjects(voitures.flatMap((o) => o.visible > .5 ? [o.couches[0].m] : []), false)[0];
    return touche ? voitures.find((o) => o.couches[0].m === touche.object) : null;
  }
  canvas.addEventListener("pointerdown", (e) => {
    const o = voitureSous(e);
    glisse = { x: e.clientX, y: e.clientY, o, depart: o ? (o.position ?? o.index) : 0, bouge: false };
  });
  window.addEventListener("pointermove", (e) => {
    if (!glisse || !glisse.o || glisse.o !== tournante) return;
    const dx = e.clientX - glisse.x;
    if (Math.abs(dx) > 8) glisse.bouge = true;
    if (glisse.bouge) { tourner(glisse.o, glisse.depart - dx / (mobile ? 90 : 140)); monde.surTour && monde.surTour(glisse.o); }
  });
  window.addEventListener("pointerup", (e) => {
    if (glisse && !glisse.bouge && glisse.o && surVoiture && Math.hypot(e.clientX - glisse.x, e.clientY - glisse.y) < 10) surVoiture(glisse.o.v.slug);
    if (glisse && glisse.o && glisse.bouge) tourner(glisse.o, Math.round(glisse.o.position));   // la voiture se pose sur une photo
    glisse = null;
  });
  canvas.style.touchAction = "pan-y";

  // ---------- la boucle : UNE seule, sans plafond, à la fréquence de l'écran ----------
  // Avant le 02/12, chaque reprise après une pause (un chapitre opaque qui couvre l'écran, un onglet caché) relançait une
  // boucle de plus pendant que l'ancienne tournait encore : mesuré dans le Chrome de Mongazi, la scène était dessinée
  // trois fois par image après les chapitres. Désormais une seule demande d'image vit à la fois (raf).
  let largeur = 0, hauteur = 0, actif = true, raf = 0, dernier = performance.now(), cumul = 0, images = 0, bonnes = 0, baisse = -1e9, fixe = false, debut = performance.now();
  // la taille de la toile vient d'un observateur : la lire à chaque image (clientWidth) forçait le navigateur à refaire
  // toute la mise en page de la page dans la boucle de rendu (mesuré le 29/11 : la moitié des images longues)
  let vw = canvas.clientWidth, vh = canvas.clientHeight;
  new ResizeObserver((e) => { const r = e[0].contentRect; vw = Math.round(r.width); vh = Math.round(r.height); }).observe(canvas);
  function redim() {
    const w = vw, h = vh;
    if (w === largeur && h === hauteur) return;
    largeur = w; hauteur = h; renderer.setSize(w, h, false); camera.aspect = w / h;
    cible.fov = (w < h ? 50 : 38); camera.updateProjectionMatrix();
  }
  const temps = { t: 0 };
  const posMonde = new THREE.Vector3();
  function image(maintenant) {
    raf = 0;
    if (!actif) return;
    raf = requestAnimationFrame(image);
    const dt = Math.min(.05, (maintenant - dernier) / 1000); dernier = maintenant; temps.t += dt;
    redim();
    const k = calme ? 1 : 1 - Math.exp(-dt * 5.5);                   // inertie : la caméra rejoint sa cible en douceur
    assise.lerp(cible.pos, k); regard.lerp(cible.regard, k); nuit = melange(nuit, cible.nuit, k);
    // l'élan : défiler vite élargit le champ (la vitesse se sent), puis tout se repose
    elan = melange(elan, elanCible, 1 - Math.exp(-dt * (elanCible > elan ? 6 : 2.2))); elanCible *= Math.exp(-dt * 3);
    const fov = cible.fov + (calme ? 0 : elan * 7);
    if (Math.abs(camera.fov - fov) > .01) { camera.fov = melange(camera.fov, fov, k); camera.updateProjectionMatrix(); }
    // la respiration : la caméra n'est jamais tout à fait immobile, la parallaxe vit même sans toucher
    camera.position.copy(assise);
    if (!calme) camera.position.add(v3.set(Math.sin(temps.t * .23) * .1, Math.sin(temps.t * .31 + 1) * .06, 0));
    camera.lookAt(regard);
    // le roulis : elle s'incline à peine dans les déplacements de côté (le rang de la flotte)
    const vx = dt > 0 ? (assise.x - xAvant) / dt : 0; xAvant = assise.x;
    roulis = melange(roulis, calme ? 0 : Math.max(-.03, Math.min(.03, -vx * .0035)), 1 - Math.exp(-dt * 4));
    if (Math.abs(roulis) > 1e-4) camera.rotateZ(roulis);
    // la mise au point : là où la caméra regarde
    const focus = camera.position.distanceTo(regard);
    scene.background.copy(COUL_JOUR).lerp(COUL_NUIT, nuit); scene.fog.color.copy(scene.background);
    for (const o of voitures) {
      if (o.fondu) { o.fondu.t += dt / .2; if (o.fondu.t >= 1) finirFondu(o); }
      const f = o.fondu ? lisse(o.fondu.t) : 0;
      opaciteCouche(o.couches[0], (1 - f) * o.visible); opaciteCouche(o.couches[1], f * o.visible);
      if (!o.g.visible) continue;
      // les voitures se tournent légèrement vers l'œil (jamais de profil sur la tranche), et pivotent entre deux photos
      const a = Math.atan2(camera.position.x - o.g.position.x, camera.position.z - o.g.position.z);
      o.g.rotation.y = Math.max(-.5, Math.min(.5, a)) * .85 + (calme ? 0 : o.balance * .45);
      o.g.getWorldPosition(posMonde); posMonde.y += 1;
      const d = camera.position.distanceTo(posMonde);
      // une profondeur de champ : ±22 % autour du point regardé reste net (la voiture de devant ET ses voisines)
      const flou = calme ? 0 : Math.min(2.2, Math.max(0, Math.abs(d - focus) / Math.max(5, focus) - .22) * 2.4);
      const brume = lisse(borne01((d - 20) / 70)) * .82;
      for (const c of o.couches) for (const m of [c.m, c.r]) {
        const u = m.material.uniforms; u.nuit.value = nuit; u.flou.value = flou; u.brume.value = brume; u.air.value.copy(scene.background);
      }
    }
    ciel.material.uniforms.nuit.value = nuit; ciel.material.uniforms.temps.value = temps.t;
    sol.material.uniforms.nuit.value = nuit;
    if (nuit !== nuitPeinte) {                                         // ni texte relu ni couleur créée à chaque image
      matLame.color.copy(LAME_JOUR).lerp(LAME_NUIT, nuit); matPoutre.color.copy(POUTRE_JOUR).lerp(POUTRE_NUIT, nuit); nuitPeinte = nuit;
    }
    lueurs.children.forEach((s) => (s.material.opacity = .35 + nuit * .55));
    pointsU.temps.value = temps.t; pointsU.focus.value = focus; pointsU.nuit.value = nuit;
    pointsU.echelle.value = hauteur * ratio / 2 / Math.tan(camera.fov * Math.PI / 360);
    renderer.render(scene, camera);
    // qualité adaptative : mesures courtes au début (on trouve vite la bonne définition), puis toutes les 1,5 s
    cumul += dt; images++;
    if (cumul > (maintenant - debut < 6000 ? .7 : 1.5) && !fixe) {
      const ips = images / cumul; cumul = 0; images = 0;
      // hystérésis : chaque changement réalloue l'image entière (un à-coup). On descend vite si ça rame, on ne remonte
      // qu'après trois mesures fluides d'affilée et jamais moins de 10 s après une baisse : plus de va-et-vient.
      const t = performance.now();
      bonnes = ips > 57 ? bonnes + 1 : 0;
      if (ips < 48 && ratio > plancher) { ratio = Math.max(plancher, ratio - (ips < 30 ? .5 : .25)); renderer.setPixelRatio(ratio); largeur = 0; baisse = t; bonnes = 0; }
      else if (bonnes >= 3 && t - baisse > 10000 && ratio < plafond) { ratio = Math.min(plafond, ratio + .25); renderer.setPixelRatio(ratio); largeur = 0; bonnes = 0; }
      monde.ips = Math.round(ips);
    }
  }
  function lancer() { if (raf || !actif) return; dernier = performance.now(); raf = requestAnimationFrame(image); }
  function arreter() { if (raf) cancelAnimationFrame(raf); raf = 0; }
  document.addEventListener("visibilitychange", () => { if (document.hidden) arreter(); else lancer(); });
  function demarrer() { actif = true; lancer(); }
  function pause(p) { actif = !p; if (p) arreter(); else lancer(); }

  // une photo entière flottant dans la salle (intérieurs : le manifeste), décodée et téléversée avant d'être vue
  function photo(url, { x = 0, y = 3, z = -10, w = 3 } = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(x, y, z); m.scale.set(w, w * .75, 1); scene.add(m);
    charger(url).then((t) => { m.material.map = t; m.scale.y = w * t.image.height / t.image.width; m.material.needsUpdate = true; }).catch(() => {});
    return m;
  }
  // une borne kilométrique au bord de la piste, son numéro peint dessus
  function borne(n, { x = 3.2, z = -90 } = {}) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 320;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(8, 8, 240, 304, [110, 110, 14, 14]); g.fill();
    g.fillStyle = "#0569a8"; g.beginPath(); g.roundRect(8, 8, 240, 110, [110, 110, 0, 0]); g.fill();
    g.fillStyle = "#0c1e33"; g.font = "800 150px Anybody, sans-serif"; g.textAlign = "center"; g.fillText(String(n), 128, 270);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; renderer.initTexture(t);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.375), new THREE.MeshBasicMaterial({ map: t, transparent: true }));
    m.position.set(x, .69, z); scene.add(m);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .7), new THREE.MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false, opacity: .4 }));
    o.rotation.x = -Math.PI / 2; o.position.set(x, .01, z); scene.add(o);
    return m;
  }
  // les phares : deux lueurs posées sur la vue de face d'une voiture (u depuis la gauche, v depuis le bas, de 0 à 1)
  function phares(objet, points) {
    const H = objet.couches[0].m.scale.y;
    return points.map(([u, v]) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueurTex, color: "#cdefff", transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
      s.position.set((u - .5) * objet.W, v * H, .05); s.scale.set(objet.W * .5, objet.W * .3, 1); s.renderOrder = 20; objet.g.add(s);
      return s;
    });
  }
  function teinte(nuitForce) { cible.nuit = nuitForce; }
  // compiler tous les matériaux pendant le chargement : la première image d'une section ne compile plus rien
  function prechauffer() { try { renderer.compile(scene, camera); } catch (e) {} }

  const monde = { scene, camera, renderer, poser, tourner, opacite, pose, sauter, demarrer, pause, voitures, texture, photo, borne, phares, teinte,
    salle, prechauffer, elan: (v) => { elanCible = Math.max(elanCible, Math.min(1, v)); },
    set tournante(o) { tournante = o; }, get tournante() { return tournante; }, ips: 0, get ratio() { return ratio; } };
  // poignée de diagnostic (console) : __monde.ips, __monde.ratio, __monde.forcer(1) fixe la définition, __monde.pause(true)
  monde.forcer = (r) => { ratio = r ?? plafond; fixe = r != null; renderer.setPixelRatio(ratio); largeur = 0; };
  window.__monde = monde;
  return monde;
}
