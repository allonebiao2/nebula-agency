// LE MONDE de CarEasy 229 : une salle d'exposition claire au sol miroir, des lames de verre de chaque côté, des rangées
// de LED au plafond, et SES voitures (photos détourées, jamais des voitures générées) posées sur des plateaux.
// Une seule toile, fixée derrière la page ; chaque section dit à la caméra où se poser (pose()). La caméra glisse vers
// sa cible avec de l'inertie : c'est ce qui rend le défilement fluide, à la fréquence de l'écran (60, 90, 120, 144 Hz :
// aucune limite posée ici). Netteté : la résolution native de l'écran, jusqu'à 3x, jamais sous 2x.
import * as THREE from "./vendor/three.module.min.js";

const LARGEUR = { citadine: 4.3, berline: 5.1, suv: 5.0, "grand-suv": 5.9, van: 5.6, bus: 11.5 };
const lisse = (t) => t * t * (3 - 2 * t);
// le fondu entre deux vues d'une voiture n'occupe que le tiers central du passage (30/11) : sur tout le passage,
// la voiture restait à moitié transparente, en double, dès qu'on s'arrêtait entre deux photos
const fondu = (f) => lisse(Math.max(0, Math.min(1, (f - .35) / .3)));
const melange = (a, b, t) => a + (b - a) * t;

const VERTEX = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;

function materiauVoiture(reflet) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { carte: { value: null }, opacite: { value: 1 }, nuit: { value: 0 }, lueur: { value: 0 } },
    vertexShader: VERTEX,
    fragmentShader: `uniform sampler2D carte; uniform float opacite, nuit, lueur; varying vec2 vUv;
      void main(){
        vec4 c = texture2D(carte, vUv);
        vec3 col = c.rgb * mix(1.0, 0.58, nuit) + vec3(0.02,0.05,0.09) * nuit + vec3(0.47,0.83,1.0) * lueur * 0.06;
        float a = c.a * opacite;
        ${reflet ? "a *= (1.0 - smoothstep(0.0, 0.55, vUv.y)) * 0.3; col = mix(col, vec3(0.86,0.92,0.97), 0.25 - 0.2*nuit);" : ""}
        if (a < 0.003) discard;
        gl_FragColor = vec4(col, a);
        #include <colorspace_fragment>
      }`,
  });
}

function textureOmbre() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), d = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  d.addColorStop(0, "rgba(8,18,32,.75)"); d.addColorStop(.45, "rgba(8,18,32,.32)"); d.addColorStop(1, "rgba(8,18,32,0)");
  g.fillStyle = d; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function textureLueur() {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d"), d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(.25, "rgba(170,230,255,.55)"); d.addColorStop(1, "rgba(120,212,255,0)");
  g.fillStyle = d; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function creerMonde(canvas, { base = "assets/images/flotte/", surVoiture = null } = {}) {
  const mobile = matchMedia("(max-width: 760px)").matches || matchMedia("(pointer: coarse)").matches;
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const dpr = window.devicePixelRatio || 1;
  // 4K là où la carte graphique la tient (2x à 3x), mais la fluidité d'abord : sur une petite carte (Intel HD 5500 du PC
  // de Mongazi : 8 i/s en 2x le 29/11), on descend jusqu'à la définition de l'écran, voire 1x sur un téléphone
  const plafond = Math.min(3, Math.max(2, dpr)), plancher = Math.max(1, Math.min(dpr, 1.5));
  // MSAA seulement là où l'image est dessinée à la définition de l'écran sur PC : quand on dessine plus fin que l'écran
  // (PC en 1x rendu en 2x) ou sur un téléphone en 3x, l'anti-crénelage est déjà là, le MSAA doublerait le travail
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile && plafond <= dpr, alpha: false, powerPreference: "high-performance" });
  let ratio = plafond;
  renderer.setPixelRatio(ratio);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const aniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const COUL_JOUR = new THREE.Color("#e8f2f9"), COUL_NUIT = new THREE.Color("#060e1c");
  scene.background = COUL_JOUR.clone();
  scene.fog = new THREE.Fog(COUL_JOUR.clone(), 40, 150);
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

  // ---------- le sol : béton ciré clair, joints très fins, qui pâlit au loin ----------
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.ShaderMaterial({
    uniforms: { nuit: { value: 0 } },
    vertexShader: `varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position,1.); vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float nuit; varying vec3 vP;
      void main(){
        vec2 g = abs(fract(vP.xz / 4.0) - 0.5);
        float joint = 1.0 - smoothstep(0.0, 0.012, min(g.x, g.y));
        vec3 jour = vec3(0.90,0.94,0.97), soir = vec3(0.05,0.09,0.15);
        vec3 col = mix(jour, soir, nuit) - joint * mix(0.035, -0.03, nuit);
        float bande = smoothstep(1.4, 0.0, abs(vP.x)) * 0.06;        // la piste centrale, un peu plus brillante
        col += bande * mix(vec3(1.0), vec3(0.47,0.83,1.0), nuit);
        float loin = smoothstep(30.0, 140.0, length(vP.xz - cameraPosition.xz));
        col = mix(col, mix(vec3(0.91,0.95,0.98), vec3(0.04,0.07,0.13), nuit), loin);
        gl_FragColor = vec4(col, 1.);
        #include <colorspace_fragment>
      }`,
  }));
  sol.rotation.x = -Math.PI / 2;
  scene.add(sol);

  // ---------- l'architecture : lames de verre de chaque côté, LED au plafond ----------
  const archi = new THREE.Group(); scene.add(archi);
  const matLame = new THREE.MeshBasicMaterial({ color: "#c7d8e6" });
  const LAME_JOUR = new THREE.Color("#c7d8e6"), LAME_NUIT = new THREE.Color("#0d1b2d");
  let nuitPeinte = -1;
  const matLed = new THREE.MeshBasicMaterial({ color: "#bfeaff" });
  const geoLame = new THREE.BoxGeometry(0.22, 10, 0.7);
  const nLames = mobile ? 34 : 56;
  const lames = new THREE.InstancedMesh(geoLame, matLame, nLames * 2);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < nLames; i++) {
    const z = 22 - i * 3.4;
    m4.makeTranslation(-15, 5, z); lames.setMatrixAt(i * 2, m4);
    m4.makeTranslation(15, 5, z); lames.setMatrixAt(i * 2 + 1, m4);
  }
  archi.add(lames);
  [-7, 0, 7].forEach((x) => {
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 200), matLed);
    led.position.set(x, 9.4, -70); archi.add(led);
  });
  const lueurTex = textureLueur();
  const lueurs = new THREE.Group(); archi.add(lueurs);
  for (let i = 0; i < 24; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueurTex, color: "#9fe0ff", transparent: true, opacity: .5,
      depthWrite: false, blending: THREE.AdditiveBlending }));
    s.position.set([-7, 0, 7][i % 3], 9.3, 20 - Math.floor(i / 3) * 12); s.scale.set(3.2, 1.2, 1); lueurs.add(s);
  }

  // ---------- la poussière dans la lumière ----------
  const nP = calme ? 0 : (mobile ? 260 : 620);
  const pos = new Float32Array(nP * 3), vit = new Float32Array(nP);
  for (let i = 0; i < nP; i++) {
    pos[i * 3] = (Math.random() - .5) * 28; pos[i * 3 + 1] = Math.random() * 9; pos[i * 3 + 2] = 18 - Math.random() * 140; vit[i] = .05 + Math.random() * .15;
  }
  const geoP = new THREE.BufferGeometry(); geoP.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const poussiere = new THREE.Points(geoP, new THREE.PointsMaterial({ size: .05, map: lueurTex, transparent: true, opacity: .55,
    depthWrite: false, blending: THREE.AdditiveBlending, color: "#ffffff" }));
  scene.add(poussiere);

  // ---------- les voitures ----------
  const chargeur = new THREE.TextureLoader();
  // les images des voitures sont décodées HORS du fil principal (ImageBitmap) puis envoyées à la carte graphique dès
  // leur arrivée (initTexture) : rien ne se décode ni ne se téléverse pendant qu'on fait défiler. Safari avant 17 et
  // Firefox avant 98 ignorent l'orientation demandée : ils gardent le chargeur classique (même règle que GLTFLoader).
  const ua = navigator.userAgent, safari = /^((?!chrome|android).)*safari/i.test(ua), vS = ua.match(/Version\/(\d+)/);
  const ff = ua.match(/Firefox\/(\d+)/);
  const bitmaps = typeof createImageBitmap !== "undefined" && !(safari && (!vS || +vS[1] < 17)) && !(ff && +ff[1] < 98);
  const chargeurB = bitmaps ? new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }) : null;
  // le téléphone et la tablette reçoivent la voiture en 1 200 px (nette en 3x), le PC en pleine définition (2x)
  const petit = Math.min(screen.width, screen.height) < 980 && innerWidth < 980;
  const ombreTex = textureOmbre();
  const voitures = [];
  const cache = new Map();
  function texture(slug, vue) {
    const url = `${base}${slug}/${vue}${petit ? "-t" : ""}.webp`;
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

  // une voiture = deux couches (pour fondre d'une vue à l'autre), leur reflet, une ombre, un plateau lumineux
  async function poser(v, { x = 0, z = 0, vue = null, plateau = true, echelle = 1 } = {}) {
    const vues = v.vues.map((q) => q.nom);
    const premiere = vue || v.hero || vues[0];
    const info = v.vues.find((q) => q.nom === premiere) || v.vues[0];
    const W = (LARGEUR[v.cat] || 5) * echelle, H = W * info.h / info.w;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const couches = [0, 1].map((k) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materiauVoiture(false));
      m.scale.set(W, H, 1); m.position.y = H / 2 - 0.02; m.renderOrder = 10 + k; g.add(m);
      const r = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), materiauVoiture(true));
      r.scale.set(W, -H, 1); r.position.y = -H / 2 + 0.02; r.renderOrder = 5 + k; g.add(r);
      m.userData.slug = v.slug;
      return { m, r };
    });
    couches[1].m.material.uniforms.opacite.value = 0; couches[1].r.material.uniforms.opacite.value = 0;
    const ombre = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.05, W * .42), new THREE.MeshBasicMaterial({ map: ombreTex, transparent: true, depthWrite: false, opacity: .55 }));
    ombre.rotation.x = -Math.PI / 2; ombre.position.y = 0.01; ombre.renderOrder = 4; g.add(ombre);
    let anneau = null;
    if (plateau) {
      anneau = new THREE.Mesh(new THREE.RingGeometry(W * .58, W * .6, 96), new THREE.MeshBasicMaterial({ color: "#5cc6f5", transparent: true, opacity: .55, depthWrite: false }));
      anneau.rotation.x = -Math.PI / 2; anneau.position.y = 0.012; anneau.renderOrder = 3; g.add(anneau);
      const disque = new THREE.Mesh(new THREE.CircleGeometry(W * .58, 96), new THREE.MeshBasicMaterial({ color: "#dbe8f2", transparent: true, opacity: .55, depthWrite: false }));
      disque.rotation.x = -Math.PI / 2; disque.position.y = 0.008; disque.renderOrder = 2; g.add(disque);
    }
    const objet = { v, g, couches, ombre, anneau, vues, W, index: vues.indexOf(premiere), fraction: 0, textures: {}, visible: 1 };
    const t = await texture(v.slug, premiere);
    objet.textures[premiere] = t;
    couches.forEach((c) => { c.m.material.uniforms.carte.value = t; c.r.material.uniforms.carte.value = t; });
    voitures.push(objet);
    return objet;
  }

  // tourner une voiture : position continue dans la liste de ses vues (1,5 = à mi-chemin entre la 2e et la 3e)
  async function tourner(objet, position) {
    const n = objet.vues.length; if (n < 2) return;
    const p = Math.max(0, Math.min(n - 1, position));
    const i = Math.floor(p), f = p - i, j = Math.min(n - 1, i + 1);
    const [ta, tb] = await Promise.all([texture(objet.v.slug, objet.vues[i]), texture(objet.v.slug, objet.vues[j])]);
    const ia = objet.v.vues[i], ib = objet.v.vues[j];
    const Ha = objet.W * ia.h / ia.w, Hb = objet.W * ib.h / ib.w;
    const [A, B] = objet.couches;
    A.m.material.uniforms.carte.value = ta; A.r.material.uniforms.carte.value = ta;
    B.m.material.uniforms.carte.value = tb; B.r.material.uniforms.carte.value = tb;
    A.m.scale.y = Ha; A.m.position.y = Ha / 2 - .02; A.r.scale.y = -Ha; A.r.position.y = -Ha / 2 + .02;
    B.m.scale.y = Hb; B.m.position.y = Hb / 2 - .02; B.r.scale.y = -Hb; B.r.position.y = -Hb / 2 + .02;
    const fa = 1 - fondu(f), fb = fondu(f);
    A.m.material.uniforms.opacite.value = fa * objet.visible; A.r.material.uniforms.opacite.value = fa * objet.visible;
    B.m.material.uniforms.opacite.value = fb * objet.visible; B.r.material.uniforms.opacite.value = fb * objet.visible;
    objet.position = p;
  }

  function opacite(objet, o) {
    objet.visible = o; objet.g.visible = o > .003;                   // une voiture éteinte n'est plus dessinée du tout
    const [A, B] = objet.couches, f = objet.position != null ? fondu(objet.position % 1) : 0;
    A.m.material.uniforms.opacite.value = (1 - f) * o; A.r.material.uniforms.opacite.value = (1 - f) * o;
    B.m.material.uniforms.opacite.value = f * o; B.r.material.uniforms.opacite.value = f * o;
    objet.ombre.material.opacity = .55 * o; if (objet.anneau) objet.anneau.material.opacity = .55 * o;
  }

  // ---------- la caméra : une cible, et de l'inertie ----------
  const cible = { pos: new THREE.Vector3(0, 1.7, 14), regard: new THREE.Vector3(0, 1.3, 0), nuit: 0, fov: camera.fov };
  const regard = cible.regard.clone();
  let nuit = 0;
  function pose({ pos, regard: r, nuit: n = 0, fov = null }) {
    cible.pos.set(...pos); cible.regard.set(...r); cible.nuit = n; if (fov) cible.fov = fov;
  }
  function sauter() { camera.position.copy(cible.pos); regard.copy(cible.regard); nuit = cible.nuit; }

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
    glisse = null;
  });
  canvas.style.touchAction = "pan-y";

  // ---------- la boucle : sans plafond, à la fréquence de l'écran ----------
  let largeur = 0, hauteur = 0, actif = true, dernier = performance.now(), cumul = 0, images = 0, bonnes = 0, baisse = -1e9, fixe = false;
  // la taille de la toile vient d'un observateur : la lire à chaque image (clientWidth) forçait le navigateur à refaire
  // toute la mise en page de la page dans la boucle de rendu (mesuré le 29/11 : la moitié des images longues)
  let vw = canvas.clientWidth, vh = canvas.clientHeight;
  new ResizeObserver((e) => { const r = e[0].contentRect; vw = Math.round(r.width); vh = Math.round(r.height); }).observe(canvas);
  function redim() {
    const w = vw, h = vh;
    if (w === largeur && h === hauteur) return;
    largeur = w; hauteur = h; renderer.setSize(w, h, false); camera.aspect = w / h;
    camera.fov = cible.fov = (w < h ? 50 : 38); camera.updateProjectionMatrix();
  }
  const temps = { t: 0 };
  function image(maintenant) {
    if (!actif) return;
    requestAnimationFrame(image);
    const dt = Math.min(.05, (maintenant - dernier) / 1000); dernier = maintenant; temps.t += dt;
    redim();
    const k = calme ? 1 : 1 - Math.exp(-dt * 5.5);                   // inertie : la caméra rejoint sa cible en douceur
    camera.position.lerp(cible.pos, k); regard.lerp(cible.regard, k); nuit = melange(nuit, cible.nuit, k);
    if (Math.abs(camera.fov - cible.fov) > .01) { camera.fov = melange(camera.fov, cible.fov, k); camera.updateProjectionMatrix(); }
    camera.lookAt(regard);
    // les voitures se tournent légèrement vers l'œil (jamais de profil sur la tranche)
    for (const o of voitures) {
      const a = Math.atan2(camera.position.x - o.g.position.x, camera.position.z - o.g.position.z);
      o.g.rotation.y = Math.max(-.5, Math.min(.5, a)) * .85;
      for (const c of o.couches) { c.m.material.uniforms.nuit.value = nuit; c.r.material.uniforms.nuit.value = nuit; }
    }
    scene.background.copy(COUL_JOUR).lerp(COUL_NUIT, nuit); scene.fog.color.copy(scene.background);
    ciel.material.uniforms.nuit.value = nuit; ciel.material.uniforms.temps.value = temps.t;
    sol.material.uniforms.nuit.value = nuit;
    if (nuit !== nuitPeinte) { matLame.color.copy(LAME_JOUR).lerp(LAME_NUIT, nuit); nuitPeinte = nuit; }   // ni texte relu ni couleur créée à chaque image
    lueurs.children.forEach((s) => (s.material.opacity = .35 + nuit * .55));
    if (nP) {
      const a = geoP.attributes.position.array;
      for (let i = 0; i < nP; i++) { a[i * 3 + 1] += vit[i] * dt * .3; if (a[i * 3 + 1] > 9) a[i * 3 + 1] = 0; }
      geoP.attributes.position.needsUpdate = true;
    }
    renderer.render(scene, camera);
    // qualité adaptative : on mesure, et on ne descend JAMAIS sous 2x
    cumul += dt; images++;
    if (cumul > 1.5 && !fixe) {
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
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) actif = false; else if (!actif) { actif = true; dernier = performance.now(); requestAnimationFrame(image); }
  });
  function demarrer() { requestAnimationFrame(image); }
  function pause(p) { if (p && actif) actif = false; else if (!p && !actif) { actif = true; dernier = performance.now(); requestAnimationFrame(image); } }

  // une photo entière flottant dans la salle (intérieurs : le manifeste)
  function photo(url, { x = 0, y = 3, z = -10, w = 3 } = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
    m.position.set(x, y, z); m.scale.set(w, w * .75, 1); scene.add(m);
    chargeur.load(url, (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; m.material.map = t; m.scale.y = w * t.image.height / t.image.width; m.material.needsUpdate = true; });
    return m;
  }
  // une borne kilométrique au bord de la piste, son numéro peint dessus
  function borne(n, { x = 3.2, z = -90 } = {}) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 320;
    const g = c.getContext("2d");
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(8, 8, 240, 304, [110, 110, 14, 14]); g.fill();
    g.fillStyle = "#0569a8"; g.beginPath(); g.roundRect(8, 8, 240, 110, [110, 110, 0, 0]); g.fill();
    g.fillStyle = "#0c1e33"; g.font = "800 150px Anybody, sans-serif"; g.textAlign = "center"; g.fillText(String(n), 128, 270);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso;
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

  const monde = { scene, camera, renderer, poser, tourner, opacite, pose, sauter, demarrer, pause, voitures, texture, photo, borne, phares, teinte,
    set tournante(o) { tournante = o; }, get tournante() { return tournante; }, ips: 0, get ratio() { return ratio; } };
  // poignée de diagnostic (console) : __monde.ips, __monde.ratio, __monde.forcer(1) fixe la définition, __monde.pause(true)
  monde.forcer = (r) => { ratio = r ?? plafond; fixe = r != null; renderer.setPixelRatio(ratio); largeur = 0; };
  window.__monde = monde;
  return monde;
}
