// LE MONDE de DANY CODE STUDIO : « Dans l'objectif » (décision de Mongazi, 02/12). On entre dans l'objectif de sa
// caméra : chaque anneau est un élément d'optique (fût moleté, gravures, diaphragme à neuf lamelles qui s'ouvre quand
// on approche), et derrière chaque anneau, un geste du métier avec SES vraies photos et vidéos posées en profondeur.
// Cadrer, Éclairer (le tube LED de sa vidéo TikTok balaie la scène), Tourner, Monter (une timeline qu'on longe de
// côté), Livrer (le mur de ses images, puis la sortie dans la lumière du projecteur).
//
// La profondeur : brouillard d'encre, mise au point (flou à neuf lectures, zone nette autour du point regardé),
// poussière en bokeh calculée dans la carte graphique, reflets anamorphiques sur les fûts, premier plan qui passe vite,
// images qu'on traverse. La netteté : la finesse de l'écran jusqu'à 3x (la 4K sur un écran 1080p), 60 i/s et plus,
// avec une qualité adaptative qui descend vite et ne remonte que lentement (leçon CarEasy, 29/11). UNE seule boucle de
// rendu à la fois (leçon CarEasy et Luxury, 02/12 : une reprise après pause en créait une deuxième).
import * as THREE from "./vendor/three.module.min.js";

const VERTEX = `varying vec2 vUv; varying float vProf;
  void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vProf = -mv.z; gl_Position = projectionMatrix * mv; }`;
const BRUME = `uniform vec3 air; uniform float procheB, loinB;
  vec3 brumer(vec3 c, float d){ return mix(c, air, smoothstep(procheB, loinB, d)); }`;
const lisse = (t) => t * t * (3 - 2 * t);
const borne = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const melange = (a, b, t) => a + (b - a) * t;

// où l'on pose chaque anneau, et ce qu'on voit derrière : [id du média, x, y, z relatif à l'anneau, hauteur]
export const Z_ANNEAUX = [0, -32, -64, -96, -128, -160];
const GESTES = ["ouverture", "cadrer", "eclairer", "tourner", "monter", "livrer"];
function plans(mobile) {
  const m = mobile;
  return {
    cadrer: [["cadrer-mains", m ? 0 : 2.6, m ? .5 : .2, -24, m ? 3.4 : 4.6], ["cadrer-violet", m ? -1.4 : -4.3, m ? 2.6 : 1.7, -35, m ? 3.2 : 4.4],
      ["portrait-lunettes", m ? 1.5 : 3.7, m ? -2.4 : -2.1, -9, m ? 1.6 : 2.3]],
    eclairer: [["eclairer-tube", m ? 0 : -2.6, m ? .5 : .3, -24, m ? 3.6 : 5], ["profondeur-capuche", m ? 1.3 : 4.2, m ? 2.6 : 1.8, -35, m ? 3 : 4.2]],
    tourner: [["tourner-nuit-violet", m ? 0 : 2.6, m ? .5 : .3, -24, m ? 3.6 : 4.8], ["tournage-nuit", m ? -1.5 : -4.4, m ? 2.4 : 1.3, -32, m ? 3.6 : 4.8],
      ["tournage-ecran", m ? 1.6 : 5.2, m ? 3 : 2.5, -39, m ? 3.4 : 4.4], ["tourner-nuit", m ? 1.4 : 3.6, m ? -2.4 : -2.2, -10, m ? 1.8 : 2.6]],
    monter: [["dylan-controle", -4.6, m ? .9 : 1, -20, m ? 3.2 : 3.7], ["coulisses-rue", 0, m ? .9 : 1, -20, m ? 3.2 : 3.7],
      ["boitier-dany-code", 4.6, m ? .9 : 1, -20, m ? 3.2 : 3.7]],
    livrer: [["portrait-duo-violet", m ? -1.15 : -2.4, m ? 1.6 : 1, -22, m ? 2.6 : 3.8], ["evenement-ong", m ? 1.15 : 2.4, m ? 1.6 : 1, -22, m ? 2.6 : 3.8],
      ["coulisses-skate", 0, m ? -1.3 : 1.2, -31, m ? 2.8 : 4.4]],
  };
}

function texteRadial(texte, interne, externe) {
  // la gravure de la face avant d'un fût : texte blanc qui suit le cercle, et l'échelle des distances
  const c = document.createElement("canvas"); c.width = c.height = 1024;
  const g = c.getContext("2d"), m = 512, rO = m * .995, rI = m * interne / externe;
  g.fillStyle = "#08050f"; g.beginPath(); g.arc(m, m, rO, 0, Math.PI * 2); g.arc(m, m, rI, 0, Math.PI * 2, true); g.fill();
  g.strokeStyle = "rgba(205,189,255,.35)"; g.lineWidth = 2; g.beginPath(); g.arc(m, m, rI + 4, 0, Math.PI * 2); g.stroke();
  const rT = (rO + rI) / 2;
  g.fillStyle = "#e9e3ff"; g.font = "600 30px 'JetBrains Mono', monospace"; g.textAlign = "center"; g.textBaseline = "middle";
  const lettres = [...texte], pas = 0.052;
  lettres.forEach((l, i) => {
    const a = -Math.PI / 2 + (i - lettres.length / 2) * pas;
    g.save(); g.translate(m + Math.cos(a) * rT, m + Math.sin(a) * rT); g.rotate(a + Math.PI / 2); g.fillText(l, 0, 0); g.restore();
  });
  // l'échelle des distances, en bas, avec un repère violet
  const ech = ["∞", "10", "5", "3", "2", "1.5", "1", "0.7"];
  g.font = "500 22px 'JetBrains Mono', monospace";
  ech.forEach((e, i) => {
    const a = Math.PI / 2 + (i - (ech.length - 1) / 2) * 0.16;
    g.save(); g.translate(m + Math.cos(a) * rT, m + Math.sin(a) * rT); g.rotate(a - Math.PI / 2); g.fillStyle = i === 0 ? "#8b5cff" : "#bdb3dc"; g.fillText(e, 0, 0); g.restore();
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function degrade(arrets, l = 256, h = 16, horizontal = true) {
  const c = document.createElement("canvas"); c.width = horizontal ? l : h; c.height = horizontal ? h : l;
  const g = c.getContext("2d"), d = horizontal ? g.createLinearGradient(0, 0, l, 0) : g.createLinearGradient(0, 0, 0, l);
  arrets.forEach(([p, col]) => d.addColorStop(p, col)); g.fillStyle = d; g.fillRect(0, 0, c.width, c.height);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function radial(arrets, n = 128) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), d = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  arrets.forEach(([p, col]) => d.addColorStop(p, col)); g.fillStyle = d; g.fillRect(0, 0, n, n);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function creerObjectif(canvas, { medias, mobile, calme }) {
  const dpr = window.devicePixelRatio || 1;
  const plafond = Math.min(3, Math.max(2, dpr)), plancher = Math.max(1, Math.min(dpr, 1.5));
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile && plafond <= dpr, alpha: false, powerPreference: "high-performance" });
  let ratio = Math.max(plancher, Math.min(plafond, dpr * 1.5));
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  const ENCRE = new THREE.Color("#0c0718"), VIOLET = new THREE.Color("#8b5cff"), LAVANDE = new THREE.Color("#cdbdff");
  const scene = new THREE.Scene();
  scene.background = ENCRE.clone();
  scene.fog = new THREE.Fog(ENCRE.clone(), 16, 74);
  const brumeU = { air: { value: ENCRE.clone() }, procheB: { value: 16 }, loinB: { value: 74 } };
  const camera = new THREE.PerspectiveCamera(mobile ? 62 : 46, 1, 0.08, 400);
  camera.position.set(0, 0, 18);
  const R = mobile ? 4.3 : 6.6;                       // le rayon intérieur des anneaux
  const temps = { value: 0 };

  // ---------- les anneaux d'objectif ----------
  const matFut = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { temps, couleur: { value: VIOLET.clone() }, ...brumeU },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV; varying float vProf;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vProf = -mv.z; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform float temps; uniform vec3 couleur; varying vec2 vUv; varying vec3 vN, vV; varying float vProf; ${BRUME}
      void main(){
        float k = abs(fract(vUv.x * 260.) - .5) * 2.;                       // le moletage de la bague
        float bande = smoothstep(.18, .2, vUv.y) * smoothstep(.62, .6, vUv.y);
        vec3 c = vec3(.06,.045,.1) + vec3(.07,.06,.1) * smoothstep(.25, .75, k) * bande;
        c += vec3(.02,.015,.04) * step(.8, vUv.y);
        float rim = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.4);
        c += couleur * rim * .85;
        float a = vUv.x * 6.2832, reflet = pow(max(0., cos(a - temps * .35)), 22.) + .6 * pow(max(0., cos(a + 2.4 - temps * .2)), 40.);
        c += vec3(.9,.86,1.) * reflet * .32 * (.4 + .6 * bande);
        gl_FragColor = vec4(brumer(c, vProf), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const matIris = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { ouverture: { value: 0 }, tourne: { value: 0 }, couleur: { value: VIOLET.clone() }, ...brumeU },
    vertexShader: VERTEX,
    fragmentShader: `uniform float ouverture, tourne; uniform vec3 couleur; varying vec2 vUv; varying float vProf; ${BRUME}
      void main(){
        vec2 p = vUv * 2. - 1.; float r = length(p); if (r > 1.) discard;
        float N = 9., sec = 6.28318 / N, th = atan(p.y, p.x) + tourne;
        float a = mod(th, sec) - sec * .5;
        float rp = max(ouverture, .05) * cos(sec * .5) / cos(a);           // le polygone du diaphragme
        if (r < rp) discard;
        float lam = fract((th + r * 2.4) / sec);                           // une lamelle = une spirale
        float bord = smoothstep(0., .035, lam) * smoothstep(1., .965, lam);
        vec3 c = vec3(.05,.038,.09) * (.65 + .7 * lam);
        c *= mix(.45, 1., bord);
        c += vec3(.6,.55,.8) * pow(1. - lam, 30.) * .25;                   // l'arête brillante de chaque lamelle
        c += couleur * exp(-(r - rp) * 16.) * .95;                         // la lumière qui passe par l'ouverture
        float alpha = smoothstep(1., .985, r);
        gl_FragColor = vec4(brumer(c, vProf), alpha);
        #include <colorspace_fragment>
      }`,
  });
  const flareTex = degrade([[0, "rgba(120,100,255,0)"], [.42, "rgba(150,120,255,.5)"], [.5, "rgba(245,240,255,1)"], [.58, "rgba(150,120,255,.5)"], [1, "rgba(120,100,255,0)"]], 512, 8);
  const anneaux = Z_ANNEAUX.map((z, k) => {
    const g = new THREE.Group(); g.position.z = z; scene.add(g);
    const prof = 3.2;
    const geoFut = new THREE.CylinderGeometry(R * 1.04, R * 1.04, prof, 160, 1, true); geoFut.rotateX(Math.PI / 2);
    const fut = new THREE.Mesh(geoFut, matFut); fut.position.z = -prof / 2; g.add(fut);
    const graveTexte = k === 0 ? "DANY CODE STUDIO · COTONOU · 35mm f/1.4" : `DANY CODE · 0${k} · ${GESTES[k].toUpperCase()} · f/1.4`;
    const face = new THREE.Mesh(new THREE.RingGeometry(R * 1.04, R * 1.42, 160), new THREE.MeshBasicMaterial({ map: texteRadial(graveTexte, R * 1.04, R * 1.42), transparent: true }));
    g.add(face);
    const iris = new THREE.Mesh(new THREE.CircleGeometry(R * 1.06, 120), matIris()); iris.position.z = -prof * .55; iris.renderOrder = 2; g.add(iris);
    const flare = new THREE.Mesh(new THREE.PlaneGeometry(R * 7, .09), new THREE.MeshBasicMaterial({ map: flareTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    flare.position.set(0, R * .82, .2); g.add(flare);
    return { g, z, iris, face, flare, ouv: 0, passe: false };
  });

  // la lentille frontale : le verre traité (reflets violets et verts) et le monogramme DJ qui s'y reflète
  const verre = new THREE.Mesh(new THREE.CircleGeometry(R * 1.04, 96), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { temps, force: { value: 1 } }, vertexShader: VERTEX,
    fragmentShader: `uniform float temps, force; varying vec2 vUv;
      void main(){
        vec2 p = vUv * 2. - 1.; float r = length(p); if (r > 1.) discard;
        float anneaux = .5 + .5 * sin(r * 9. - temps * .4);
        vec3 c = mix(vec3(.35,.12,.75), vec3(.1,.55,.45), smoothstep(.2, .9, r + .15 * sin(atan(p.y, p.x) * 2. + temps * .2)));
        float bord = smoothstep(.55, 1., r);
        float tache = exp(-pow(length(p - vec2(-.35 + .1 * sin(temps * .3), .32)), 2.) * 18.);
        gl_FragColor = vec4(c * (.05 + .12 * anneaux * bord) + vec3(1.) * tache * .22, 1.) * force;
        #include <colorspace_fragment>
      }`,
  }));
  verre.position.z = .05; anneaux[0].g.add(verre);
  const chargeurT = new THREE.TextureLoader();
  const mono = new THREE.Mesh(new THREE.PlaneGeometry(R * .62, R * .62 * 655 / 530), new THREE.MeshBasicMaterial({ transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending }));
  chargeurT.load("assets/images/logo/monogramme.webp", (t) => { t.colorSpace = THREE.SRGBColorSpace; mono.material.map = t; mono.material.needsUpdate = true; });
  mono.position.z = -1.8; anneaux[0].g.add(mono);

  // ---------- les images : ses photos et ses vidéos, posées en profondeur ----------
  const ua = navigator.userAgent, safari = /^((?!chrome|android).)*safari/i.test(ua), vS = ua.match(/Version\/(\d+)/), ff = ua.match(/Firefox\/(\d+)/);
  const bitmaps = typeof createImageBitmap !== "undefined" && !(safari && (!vS || +vS[1] < 17)) && !(ff && +ff[1] < 98);
  const chargeurB = bitmaps ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }) : null;
  const cache = new Map();
  function charger(url) {
    if (cache.has(url)) return cache.get(url);
    const regler = (t) => {
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; t.generateMipmaps = true;
      t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
    };
    const p = new Promise((ok, ko) => {
      if (chargeurB) chargeurB.load(url, (b) => { const t = new THREE.Texture(b); t.flipY = false; ok(regler(t)); }, undefined, ko);
      else chargeurT.load(url, (t) => ok(regler(t)), undefined, ko);
    });
    cache.set(url, p); return p;
  }
  const matPanneau = () => new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { carte: { value: null }, opacite: { value: 0 }, flou: { value: 0 }, rapport: { value: .75 }, lum: { value: 1 }, coins: { value: 0 }, ...brumeU },
    vertexShader: VERTEX,
    fragmentShader: `uniform sampler2D carte; uniform float opacite, flou, rapport, lum, coins; varying vec2 vUv; varying float vProf; ${BRUME}
      vec4 lire(vec2 uv){
        if (flou < .04) return texture2D(carte, uv);
        float b = min(flou * .6, 1.6); vec2 r = vec2(.008 / rapport, .008) * flou;
        vec4 s = texture2D(carte, uv, b) * .2;
        s += texture2D(carte, uv + r * vec2(1.,0.), b) * .1; s += texture2D(carte, uv - r * vec2(1.,0.), b) * .1;
        s += texture2D(carte, uv + r * vec2(0.,1.), b) * .1; s += texture2D(carte, uv - r * vec2(0.,1.), b) * .1;
        s += texture2D(carte, uv + r * vec2(.7,.7), b) * .1; s += texture2D(carte, uv - r * vec2(.7,.7), b) * .1;
        s += texture2D(carte, uv + r * vec2(.7,-.7), b) * .1; s += texture2D(carte, uv - r * vec2(.7,-.7), b) * .1;
        return s;
      }
      void main(){
        vec4 c = lire(vUv);
        vec3 col = c.rgb * lum;
        vec2 q = vUv - .5; col *= 1. - dot(q, q) * .55;                        // un léger vignettage d'objectif
        // les coins de visée posés sur l'image nette : elle est « cadrée »
        vec2 e = min(vUv, 1. - vUv) * vec2(rapport, 1.); float m = .03, l = .13, w = .006;
        float coin = (step(e.x, m + w) * step(m, e.x) * step(e.y, m + l) * step(m, e.y)) + (step(e.y, m + w) * step(m, e.y) * step(e.x, m + l) * step(m, e.x));
        col = mix(col, vec3(1.), clamp(coin, 0., 1.) * coins * .95);
        float flouBord = .002 + flou * .006;
        float a = smoothstep(0., flouBord, e.x / rapport * rapport) * smoothstep(0., flouBord, e.y);
        gl_FragColor = vec4(brumer(col, vProf), a * opacite);
        if (gl_FragColor.a < .003) discard;
        #include <colorspace_fragment>
      }`,
  });
  const petit = mobile || Math.min(screen.width, screen.height) < 900;
  const parId = Object.fromEntries(medias.map((m) => [m.id, m]));
  const panneaux = [];
  const PLANS = plans(mobile);
  for (const [k, geste] of GESTES.entries()) {
    if (!PLANS[geste]) continue;
    const zr = Z_ANNEAUX[k];
    for (const [id, x, y, dz, h] of PLANS[geste]) {
      const m = parId[id]; if (!m) continue;
      const w = h * m.w / m.h;
      const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), matPanneau());
      mesh.position.set(x, y, zr + dz); mesh.renderOrder = 5; mesh.visible = false; scene.add(mesh);
      mesh.material.uniforms.rapport.value = w / h;
      const p = { m, mesh, geste, k, video: null, pret: false, h, w };
      if (m.type === "photo") p.url = `assets/images/photos/${m.id}${petit ? "-m" : "-t"}.webp`;
      else p.url = `assets/videos/${m.id}.webp`;                            // l'affiche, en attendant la vidéo
      panneaux.push(p);
    }
  }
  function brancherVideo(p) {
    const v = document.createElement("video");
    v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
    v.preload = "auto"; v.crossOrigin = "anonymous";
    p.src = `assets/videos/${p.m.id}${petit ? "-m" : ""}.mp4`;            // posée seulement quand on approche (3G)
    const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; t.minFilter = THREE.LinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = false;
    v.addEventListener("loadeddata", () => { p.mesh.material.uniforms.carte.value = t; }, { once: true });
    p.video = v;
  }
  // charger les images d'un ou de plusieurs gestes (le chargement suit leur vraie progression). Envoyer d'un bloc dix
  // textures à une petite carte graphique figeait l'aiguille du chargement (12 s mesurées le 02/12 sur le PC de
  // Mongazi) : chaque texture décodée attend son tour, et la boucle en envoie UNE par image.
  const aMonter = [];
  function precharger(gestes, surProgres) {
    const liste = panneaux.filter((p) => gestes.includes(p.geste) && !p.pret && !p.attendu);
    let faits = 0;
    return Promise.all(liste.map((p) => { p.attendu = true; return charger(p.url).then((t) => new Promise((ok) => aMonter.push({ p, t, ok })))
      .catch(() => {}).finally(() => surProgres && surProgres(++faits / Math.max(1, liste.length))); }));
  }
  function monterUne() {
    const a = aMonter.shift(); if (!a) return;
    try { renderer.initTexture(a.t); } catch (e) {}
    if (!a.p.mesh.material.uniforms.carte.value) a.p.mesh.material.uniforms.carte.value = a.t;
    a.p.pret = true; if (a.p.m.type === "video" && !a.p.video) brancherVideo(a.p);
    a.ok();
  }

  // ---------- le tube de lumière (Éclairer), la timeline (Monter), l'écran de lumière (Livrer) ----------
  const zE = Z_ANNEAUX[2], zM = Z_ANNEAUX[4], zL = Z_ANNEAUX[5];
  const tube = new THREE.Group(); tube.position.set(0, .2, zE - 17); scene.add(tube);
  tube.add(new THREE.Mesh(new THREE.CapsuleGeometry(.045, mobile ? 4 : 5.6, 6, 16), new THREE.MeshBasicMaterial({ color: "#f3efff" })));
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(mobile ? 2 : 2.8, mobile ? 6 : 8),
    new THREE.MeshBasicMaterial({ map: degrade([[0, "rgba(139,92,255,0)"], [.5, "rgba(190,160,255,.9)"], [1, "rgba(139,92,255,0)"]], 256, 8), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .8 }));
  tube.add(halo);
  const lueurTube = new THREE.Mesh(new THREE.PlaneGeometry(18, 18), new THREE.MeshBasicMaterial({ map: radial([[0, "rgba(160,120,255,.55)"], [.4, "rgba(120,80,255,.16)"], [1, "rgba(80,40,200,0)"]]), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  lueurTube.position.z = -1; tube.add(lueurTube);
  let tubeX = -5;
  const timeline = new THREE.Group(); timeline.position.set(0, mobile ? -1.5 : -1.7, zM - 19.5); scene.add(timeline);
  const piste = new THREE.Mesh(new THREE.PlaneGeometry(16, .03), new THREE.MeshBasicMaterial({ color: "#cdbdff", transparent: true, opacity: .5 }));
  timeline.add(piste);
  [[-7.2, 2.6, .25], [-4.2, 1.8, .25], [-1.9, 3.2, .25], [1.6, 2.2, .25], [4.1, 3.4, .25], [-6.4, 4, -.18], [-1.2, 3, -.18], [2.6, 4.2, -.18]].forEach(([x, w, y], i) => {
    const c = new THREE.Mesh(new THREE.PlaneGeometry(w, .2), new THREE.MeshBasicMaterial({ color: i % 3 ? "#8b5cff" : "#5b3bd0", transparent: true, opacity: .75 }));
    c.position.set(x + w / 2, y, 0); timeline.add(c);
  });
  const tete = new THREE.Mesh(new THREE.PlaneGeometry(.035, 1.1), new THREE.MeshBasicMaterial({ color: "#ff3b4e" })); timeline.add(tete);
  const ecran = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshBasicMaterial({ map: radial([[0, "rgba(255,255,255,1)"], [.25, "rgba(245,240,255,.95)"], [.6, "rgba(200,180,255,.35)"], [1, "rgba(120,90,220,0)"]], 256), transparent: true, depthWrite: false, fog: false, opacity: 0 }));
  ecran.position.z = zL - 52; scene.add(ecran);

  // ---------- la poussière dans le faisceau : nette au point de mise au point, en disques de bokeh ailleurs ----------
  const nP = calme ? 0 : (mobile ? 320 : 760);
  const pointsU = { temps, focus: { value: 15 }, echelle: { value: 400 }, carte: { value: radial([[0, "rgba(255,255,255,.95)"], [.62, "rgba(225,215,255,.7)"], [.86, "rgba(205,189,255,.2)"], [1, "rgba(205,189,255,0)"]], 64) } };
  if (nP) {
    const pos = new Float32Array(nP * 3), graine = new Float32Array(nP);
    for (let i = 0; i < nP; i++) {
      const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * R * .95;
      pos[i * 3] = Math.cos(a) * r; pos[i * 3 + 1] = Math.sin(a) * r; pos[i * 3 + 2] = 22 - Math.random() * 240; graine[i] = Math.random();
    }
    const geoP = new THREE.BufferGeometry();
    geoP.setAttribute("position", new THREE.BufferAttribute(pos, 3)); geoP.setAttribute("graine", new THREE.BufferAttribute(graine, 1));
    const poussiere = new THREE.Points(geoP, new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: pointsU,
      vertexShader: `attribute float graine; uniform float temps, focus, echelle; varying float vA;
        void main(){
          vec3 p = position; p.y += sin(temps * (.1 + graine * .2) + graine * 40.) * .6; p.x += cos(temps * .13 + graine * 21.) * .4;
          vec4 mv = modelViewMatrix * vec4(p, 1.); float d = max(.2, -mv.z);
          float coc = abs(d - focus) / d;
          gl_PointSize = clamp((.04 + coc * .3) * echelle / d, 1., 60.);
          vA = (.55 / (1. + coc * 5.)) * smoothstep(.6, 2.6, d) * (1. - smoothstep(45., 80., d));
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `uniform sampler2D carte; varying float vA;
        void main(){ vec4 t = texture2D(carte, gl_PointCoord); gl_FragColor = vec4(t.rgb * vec3(.9,.85,1.), t.a * vA);
          #include <colorspace_fragment>
        }`,
    }));
    poussiere.frustumCulled = false; scene.add(poussiere);
  }

  // ---------- la caméra : une cible, de l'inertie, et du vivant ----------
  const cible = { pos: new THREE.Vector3(0, 0, 18), regard: new THREE.Vector3(0, 0, -30), fov: camera.fov };
  const assise = cible.pos.clone(), regard = cible.regard.clone();
  let elan = 0, elanCible = 0, roulis = 0, xAvant = 0, expo = 0, expoCible = 0;
  function pose({ pos, regard: r, expo: e = 0 }) { cible.pos.set(...pos); cible.regard.set(...r); expoCible = e; }
  function sauter() { assise.copy(cible.pos); camera.position.copy(assise); regard.copy(cible.regard); xAvant = assise.x; expo = expoCible; }
  const etats = { eclairer: 0, monter: 0, section: "" };
  let timelineVue = 0;
  function geste(nom, p) { etats[nom] = p; }

  // ---------- la boucle : une seule, sans plafond ----------
  let largeur = 0, hauteur = 0, actif = true, raf = 0, dernier = performance.now(), cumul = 0, images = 0, bonnes = 0, baisse = -1e9, fixe = false;
  const debut = performance.now();
  let vw = canvas.clientWidth, vh = canvas.clientHeight;
  new ResizeObserver((e) => { const r = e[0].contentRect; vw = Math.round(r.width); vh = Math.round(r.height); }).observe(canvas);
  function redim() {
    if (vw === largeur && vh === hauteur) return;
    largeur = vw; hauteur = vh; renderer.setSize(vw, vh, false); camera.aspect = vw / vh;
    cible.fov = vw < vh ? 62 : 46; camera.updateProjectionMatrix();
  }
  const v3 = new THREE.Vector3();
  let compteVideo = 0;
  const surAnneau = [];
  function image(maintenant) {
    raf = 0;
    if (!actif) return;
    raf = requestAnimationFrame(image);
    const dt = Math.min(.05, (maintenant - dernier) / 1000); dernier = maintenant; temps.value += dt;
    redim();
    monterUne();
    const k = calme ? 1 : 1 - Math.exp(-dt * 4.2);
    assise.lerp(cible.pos, k); regard.lerp(cible.regard, k); expo = melange(expo, expoCible, k);
    elan = melange(elan, elanCible, 1 - Math.exp(-dt * (elanCible > elan ? 6 : 2.2))); elanCible *= Math.exp(-dt * 3);
    const fov = cible.fov + (calme ? 0 : elan * 9);
    if (Math.abs(camera.fov - fov) > .01) { camera.fov = melange(camera.fov, fov, k); camera.updateProjectionMatrix(); }
    camera.position.copy(assise);
    if (!calme) camera.position.add(v3.set(Math.sin(temps.value * .23) * .08, Math.sin(temps.value * .31 + 1) * .06, 0));
    camera.lookAt(regard);
    const vx = dt > 0 ? (assise.x - xAvant) / dt : 0; xAvant = assise.x;
    roulis = melange(roulis, calme ? 0 : borne(-vx * .006, -.05, .05), 1 - Math.exp(-dt * 4));
    if (Math.abs(roulis) > 1e-4) camera.rotateZ(roulis);
    const cz = camera.position.z, focus = camera.position.distanceTo(regard);

    // les anneaux : le diaphragme s'ouvre quand on approche, la bague tourne avec le défilement
    anneaux.forEach((a, i) => {
      const d = cz - a.z;
      a.g.visible = d > -6 && d < 95;
      if (!a.g.visible) return;
      const o = borne((15 - d) / 11) * 1.12;
      a.iris.material.uniforms.ouverture.value = o; a.iris.material.uniforms.tourne.value = o * 1.4 + i;
      a.iris.visible = o < 1.06;
      a.face.rotation.z = cz * .018 * (i % 2 ? 1 : -1);
      a.flare.material.opacity = (1 - borne(Math.abs(d - 9) / 9)) * (.55 + elan * .4);
      a.flare.scale.x = 1 + elan * .6;
      if (o > .7 && !a.passe) { a.passe = true; surAnneau.forEach((f) => f(i)); }
      if (o < .3) a.passe = false;
    });
    verre.material.uniforms.force.value = borne((cz - 1) / 8);
    mono.material.opacity = .55 * borne((cz - 2) / 10);

    // les images : opacité (on les traverse), mise au point, brume, lumière du tube
    tubeX = melange(tubeX, -5.5 + etats.eclairer * 11, k);
    tube.position.x = mobile ? tubeX * .45 : tubeX; tube.rotation.z = Math.sin(etats.eclairer * Math.PI) * .25;
    tube.visible = cz - tube.position.z < 70 && cz - tube.position.z > -2;
    tete.position.x = -8 + etats.monter * 16;
    // la timeline n'existe que pendant Monter : elle s'efface ensuite au lieu de traverser le texte de Livrer
    timelineVue = melange(timelineVue, etats.section === "monter" ? 1 : 0, k);
    timeline.visible = timelineVue > .01;
    timeline.children.forEach((c) => { c.material.transparent = true; c.material.opacity = (c === tete ? 1 : c === piste ? .5 : .75) * timelineVue; });
    const ecl = Z_ANNEAUX[2];
    for (const p of panneaux) {
      const mesh = p.mesh, d = cz - mesh.position.z;
      const vis = p.pret && d > .6 && d < 82;
      mesh.visible = vis;
      if (!vis) { if (p.video && !p.video.paused) p.video.pause(); continue; }
      const u = mesh.material.uniforms;
      u.opacite.value = borne((d - .8) / 3.2) * borne((90 - d) / 20);
      const dist = camera.position.distanceTo(mesh.position);
      u.flou.value = calme ? 0 : Math.min(2.4, Math.max(0, Math.abs(dist - focus) / Math.max(5, focus) - .24) * 2.6 + (d < 6 ? (6 - d) * .25 : 0));
      u.coins.value = melange(u.coins.value, u.flou.value < .25 && d < 30 ? 1 : 0, .08);
      // Éclairer : les images s'allument quand le tube passe devant elles
      u.lum.value = p.k === 2 ? .3 + .9 * Math.exp(-Math.pow((tube.position.x - mesh.position.x) / 4.5, 2)) : 1;
      mesh.quaternion.copy(camera.quaternion);                              // l'image fait toujours face à l'œil
    }
    // les vidéos : jouées seulement quand on les voit (vérifié toutes les 12 images)
    // deux vidéos au plus en même temps, les plus proches : chacune envoie une image entière à la carte graphique à
    // chaque image affichée, et trois ensemble faisaient ramer une petite carte (mesuré le 02/12)
    if (++compteVideo % 12 === 0) {
      const proches = panneaux.filter((p) => p.video && p.pret && cz - p.mesh.position.z > .6 && cz - p.mesh.position.z < 40)
        .sort((a, b) => (cz - a.mesh.position.z) - (cz - b.mesh.position.z)).slice(0, 2);
      for (const p of panneaux) if (p.video) {
      const d = cz - p.mesh.position.z, voulu = proches.includes(p);
      if (p.pret && d > .6 && d < 70 && !p.video.getAttribute("src")) p.video.src = p.src;
      if (voulu && p.video.paused && p.video.src) p.video.play().catch(() => {});
      else if (!voulu && !p.video.paused) p.video.pause();
      }
    }
    ecran.material.opacity = borne(expo);
    scene.background.copy(ENCRE).lerp(LAVANDE, borne(expo) * .9); scene.fog.color.copy(scene.background); brumeU.air.value.copy(scene.background);
    pointsU.focus.value = focus; pointsU.echelle.value = hauteur * ratio / 2 / Math.tan(camera.fov * Math.PI / 360);
    renderer.render(scene, camera);
    // la qualité adaptative : mesures courtes au début, puis toutes les 1,5 s ; on descend vite, on remonte lentement
    cumul += dt; images++;
    if (cumul > (maintenant - debut < 6000 ? .7 : 1.5) && !fixe) {
      const ips = images / cumul; cumul = 0; images = 0;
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

  const monde = {
    scene, camera, renderer, pose, sauter, geste, precharger, panneaux,
    demarrer() { actif = true; lancer(); }, pause(p) { actif = !p; if (p) { arreter(); panneaux.forEach((q) => q.video && q.video.pause()); } else lancer(); },
    elan: (v) => { elanCible = Math.max(elanCible, Math.min(1, v)); }, surAnneau: (f) => surAnneau.push(f),
    prechauffer() { try { renderer.compile(scene, camera); } catch (e) {} },
    ips: 0, get ratio() { return ratio; }, get rendu() { return [renderer.domElement.width, renderer.domElement.height]; },
    forcer(r) { ratio = r ?? plafond; fixe = r != null; renderer.setPixelRatio(ratio); largeur = 0; },
  };
  window.__objectif = monde;
  return monde;
}
