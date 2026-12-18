/* ==========================================================================
   HOME hero — a real-time 3D showroom (three.js)
   Night exterior with a lit sign and wet forecourt. Scrolling walks the
   camera to the glass doors, they slide open, and it carries on inside to
   the car on the turntable. home.js drives window.SHOWROOM from the scroll.
   ========================================================================== */
import * as THREE from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { loadVehicle } from "./vehicle3d.js";
import { Q, adapt } from "./quality.js";

const state = (window.SHOWROOM = window.SHOWROOM || { p: 0, doors: 0 });
const mount = document.querySelector(".hero__scene");
const hero = document.querySelector(".hero");

try { start(); } catch (err) {
  // No WebGL: fall back to the photo
  console.warn("3D showroom unavailable, showing the photo instead.", err);
  hero.classList.add("no-webgl");
}

function start() {
  const small = window.matchMedia("(max-width: 760px)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: Q.antialias, powerPreference: "high-performance" });
  const keepSmooth = adapt(renderer, { onChange: (dpr) => composer.setPixelRatio(dpr) });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#0b1830", 45, 120);
  const tl = new THREE.TextureLoader();
  // Photographed surfaces (Poly Haven, CC0)
  const photo = (file, rx = 1, ry = 1, srgb = true) => {
    const t = tl.load("assets/textures/" + file + ".webp");
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 220);

  // The room is drawn into an image first, then toned like a photo. The floor's mirror image is made
  // the same way, so both share their shaders. Strong devices also get a soft glow around the lights.
  const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: Q.antialias ? 4 : 0 }));
  composer.addPass(new RenderPass(scene, camera));
  if (Q.tier === "high") composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.16, 0.6, 1.1));
  composer.addPass(new OutputPass());

  /* ---------- Small helpers ---------- */
  const canvasTex = (w, h, draw) => {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  };
  let seed = 11;
  const rand = (a = 0, b = 1) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);
  const box = (w, h, d, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const plane = (w, h, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const glow = (color) => canvasTex(128, 128, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2);
    r.addColorStop(0, color); r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
  const add = (map, opacity = 1) => new THREE.MeshBasicMaterial({ map, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });

  /* ---------- Night sky (a photographed panorama, top half only) ---------- */
  const skyTex = tl.load("assets/env/dusk.webp"); skyTex.colorSpace = THREE.SRGBColorSpace;
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.53), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false, color: "#b9c4dd" }));
  sky.rotation.y = 2.2;
  scene.add(sky);

  /* ---------- Floor: mirror + a dark coat with puddles on top ---------- */
  // Polished floor: the mirror image is softened, as on real sealed concrete
  const soft = { ...Reflector.ReflectorShader, fragmentShader: Reflector.ReflectorShader.fragmentShader
    .replace("vec4 base = texture2DProj( tDiffuse, vUv );", `vec2 q = vUv.xy / vUv.w; vec4 base = vec4( 0.0 );
      for ( int i = 0; i < 12; i ++ ) { float a = float( i ) * 2.4; float r = 0.0011 * sqrt( float( i ) ); base += texture2D( tDiffuse, q + vec2( cos( a ), sin( a ) * 1.8 ) * r ); }
      base /= 12.0;`)
    .replace("blendOverlay( base.rgb, color )", "base.rgb * color") };
  const mirror = new Reflector(new THREE.PlaneGeometry(120, 150), { textureWidth: Q.mirror, textureHeight: Q.mirror, clipBias: 0.002, color: 0xffffff, shader: soft, multisample: Q.tier === "high" ? 4 : 0 });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, 0, -20);
  scene.add(mirror);
  const yard = plane(120, 60, new THREE.MeshStandardMaterial({ map: photo("asphalt_track_d", 30, 15), normalMap: photo("asphalt_track_n", 30, 15, false), roughness: 0.8, transparent: true, opacity: 0.72, depthWrite: false }), 0, 0.01, 30.4);
  yard.rotation.x = -Math.PI / 2;
  const concreteFloor = (rx, ry) => new THREE.MeshStandardMaterial({ map: photo("concrete_floor_worn_001_d", rx, ry), color: "#d8d2ca", roughness: 0.75, transparent: true, opacity: 0.8, depthWrite: false });
  // A lobby behind the glass (z 0 → -14) opens into the main hall (z -14 → -74), wider and taller
  const LOBBY = 14, HALL_W = 44, HALL_END = -74, HALL_H = 7.6;
  const hallLen = -HALL_END - LOBBY, hallZ = (HALL_END - LOBBY) / 2;
  const lobbyFloor = plane(25.6, LOBBY, concreteFloor(6, 3.3), 0, 0.01, -LOBBY / 2);
  lobbyFloor.rotation.x = -Math.PI / 2;
  const hallFloor = plane(HALL_W - 0.4, hallLen, concreteFloor(10, 14), 0, 0.012, hallZ);
  hallFloor.rotation.x = -Math.PI / 2;

  /* ---------- Building shell ---------- */
  const rustMat = new THREE.MeshStandardMaterial({ map: photo("rust_coarse_01_d", 5, 1), normalMap: photo("rust_coarse_01_n", 5, 1, false), roughness: 0.75, metalness: 0.2, emissive: "#ff6a20", emissiveMap: photo("rust_coarse_01_d", 5, 1), emissiveIntensity: 0.3 });
  const concMat = new THREE.MeshStandardMaterial({ map: photo("concrete_wall_008_d", 1, 2), normalMap: photo("concrete_wall_008_n", 1, 2, false), roughness: 0.95 });
  const black = new THREE.MeshStandardMaterial({ color: "#14110f", roughness: 0.5, metalness: 0.5 });
  const led = new THREE.MeshBasicMaterial({ color: "#ff8a3c", toneMapped: false });

  box(27.4, 2.7, 1.6, rustMat, 0, 6.15, 0.4);           // header with the sign
  box(27.6, 0.16, 1.9, black, 0, 7.56, 0.4);
  box(27.0, 0.07, 0.07, led, 0, 4.76, 1.22);            // light strip under the header
  box(4.6, 8.4, 5, concMat, -15.8, 4.2, -1.4);          // side blocks
  box(2.4, 6.6, 4, concMat, 14.8, 3.3, -1.4);
  box(1.5, 7.2, 1.5, rustMat, 17.6, 3.6, 3.6);          // totem
  [1.2, 2.4, 3.6, 4.8, 6].forEach((y, i) => box(1.1 - i * 0.12, 0.1, 0.04, led, 17.6, y, 4.37));
  box(26.4, 0.4, LOBBY + 0.4, black, 0, 4.95, -LOBBY / 2);   // lobby ceiling
  const wallMat = new THREE.MeshStandardMaterial({ map: photo("concrete_wall_008_d", 10, 1.5), normalMap: photo("concrete_wall_008_n", 10, 1.5, false), color: "#a39a90", roughness: 0.9 });
  [-13, 13].forEach((x) => box(0.3, 4.8, LOBBY + 0.4, wallMat, x, 2.4, -LOBBY / 2));
  // Main hall: ceiling, side walls, back wall, and the wall it shares with the lobby
  box(HALL_W + 0.6, 0.4, hallLen + 0.4, black, 0, HALL_H + 0.2, hallZ);
  [-HALL_W / 2, HALL_W / 2].forEach((x) => box(0.3, HALL_H, hallLen, wallMat, x, HALL_H / 2, hallZ));
  [-1, 1].forEach((k) => box(HALL_W / 2 - 13, HALL_H, 0.3, wallMat, k * (13 + (HALL_W / 2 - 13) / 2), HALL_H / 2, -LOBBY));
  box(26.6, HALL_H - 4.75, 0.3, wallMat, 0, (HALL_H + 4.75) / 2, -LOBBY);
  box(HALL_W, HALL_H, 0.3, wallMat, 0, HALL_H / 2, HALL_END - 0.15);

  // Wall washers on the concrete
  const warm = glow("rgba(255,170,90,0.85)");
  [[-16.9, 2.2], [-14.6, 2.2], [14.8, 2]].forEach(([x, y]) => {
    box(0.18, 0.42, 0.2, black, x, y, 1.16);
    const a = plane(1.9, 5.2, add(warm, 0.7), x, y + 1.2, 1.13);
    a.scale.y = 0.9;
    plane(1.7, 3.2, add(warm, 0.55), x, y - 1, 1.12);
  });

  /* ---------- Sign ---------- */
  document.fonts.load("italic 200px Anton").then(() => {
    const text = (blur) => canvasTex(2048, 512, (g, w, h) => {
      g.font = "italic 330px Anton, Impact, sans-serif";
      g.textAlign = "center"; g.textBaseline = "middle";
      if (blur) { g.shadowColor = "#ff6a20"; g.shadowBlur = 90; g.fillStyle = "rgba(255,120,40,0.7)"; for (let i = 0; i < 3; i++) g.fillText(window.SITE.brand, w / 2, h / 2); }
      else { g.fillStyle = "#ffe2bd"; g.fillText(window.SITE.brand, w / 2, h / 2); }
    });
    plane(9.6, 2.4, add(text(true), 0.9), -3.6, 6.2, 1.23);
    plane(9.6, 2.4, new THREE.MeshBasicMaterial({ map: text(false), transparent: true, toneMapped: false, depthWrite: false }), -3.6, 6.2, 1.25);
    // A road running to the horizon, drawn in light
    const road = canvasTex(1024, 320, (g, w, h) => {
      g.shadowColor = "#ff6a20"; g.shadowBlur = 24; g.strokeStyle = "#ffb070"; g.lineWidth = 9; g.lineCap = "round";
      [[40, 290, 420, 60, 610, 190, 980, 60], [40, 300, 470, 140, 640, 240, 980, 130], [40, 308, 520, 220, 700, 290, 980, 205]].forEach(([a, b, c, d, e, f, i, j]) => { g.beginPath(); g.moveTo(a, b); g.bezierCurveTo(c, d, e, f, i, j); g.stroke(); });
    });
    plane(5.4, 1.7, new THREE.MeshBasicMaterial({ map: road, transparent: true, toneMapped: false, depthWrite: false }), 8.6, 6.1, 1.24);
  });

  /* ---------- Glass front; the two middle panes are the doors ---------- */
  const glassTex = canvasTex(256, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, w, h);
    [[0, 0.16], [0.28, 0.02], [0.4, 0.14], [0.5, 0.02], [1, 0.07]].forEach(([k, a]) => s.addColorStop(k, `rgba(190,215,255,${a})`));
    g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  const glassMat = new THREE.MeshBasicMaterial({ map: glassTex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const pane = (w, x, parent) => {
    const g = new THREE.Group();
    plane(w, 4.7, glassMat, 0, 2.36, 0, g);
    [-w / 2, w / 2].forEach((k) => box(0.1, 4.7, 0.14, black, k, 2.36, 0, g));
    box(w, 0.12, 0.14, black, 0, 0.06, 0, g);
    box(w, 0.12, 0.14, black, 0, 4.66, 0, g);
    g.position.set(x, 0, 0.2);
    parent.add(g);
    return g;
  };
  [-11, -7.2, 7.2, 11].forEach((x) => pane(3.8, x, scene));
  [-3.95, 3.95].forEach((x) => pane(2.7, x, scene));
  const doorL = pane(2.6, -1.3, scene), doorR = pane(2.6, 1.3, scene);
  doorL.position.z = doorR.position.z = 0.36;
  const handle = new THREE.MeshStandardMaterial({ color: "#e0b07a", metalness: 1, roughness: 0.3 });
  box(0.06, 1.3, 0.1, handle, 1.12, 1.5, 0.14, doorL);
  box(0.06, 1.3, 0.1, handle, -1.12, 1.5, 0.14, doorR);

  /* ---------- Inside ---------- */
  // Far wall: a huge screen showing a photographed desert road at sunrise
  const mural = tl.load("assets/env/desert.webp"); mural.colorSpace = THREE.SRGBColorSpace; mural.wrapS = THREE.RepeatWrapping; mural.repeat.set(0.34, 0.46); mural.offset.set(0.5, 0);
  plane(HALL_W - 1, 6.4, new THREE.MeshBasicMaterial({ map: mural, color: "#cfc6bd" }), 0, 3.6, HALL_END + 0.05);
  // Ceiling: long soft light panels, like a photo studio. They also give the cars their highlights
  const lamp = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.2, 4.9, 4.5) });
  const panels = [];
  for (let z = -3; z > -LOBBY; z -= 4.2) [-8, 0, 8].forEach((x) => panels.push([x, 4.7, z, 5.4, 0.5]));
  for (let z = -17.5; z > HALL_END + 1; z -= 5) [-16.6, -8.4, 0, 8.4, 16.6].forEach((x) => panels.push([x, HALL_H - 0.04, z, 6, 0.55]));
  const strips = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.06, 1), lamp, panels.length);
  const mtx = new THREE.Matrix4();
  panels.forEach(([x, y, z, w, d], i) => strips.setMatrixAt(i, mtx.makeScale(w, 1, d).setPosition(x, y, z)));
  scene.add(strips);
  scene.add(new THREE.HemisphereLight("#dfe6f2", "#4a423a", 0.55));
  const moon = new THREE.DirectionalLight("#7ea2e0", 0.7); moon.position.set(-12, 20, 24); scene.add(moon);
  [[0, 4.3, -6, 150, 30], [0, 7, -26, 420, 46], [0, 7, -54, 420, 46]].forEach(([x, y, z, i, d]) => { const l = new THREE.PointLight("#ffeedd", i * 0.75, d, 1.8); l.position.set(x, y, z); scene.add(l); });
  const front = new THREE.PointLight("#ff8a3c", 40, 16, 1.7); front.position.set(0, 4.2, 3.4); scene.add(front);

  // Turntables
  const discMat = new THREE.MeshStandardMaterial({ color: "#3a3937", roughness: 0.42, metalness: 0.1 });
  const spots = [[0, -7.4, 3], [-8, -7.2, 2.7], [8, -7.2, 2.7], [0, -62, 3.6]].map(([x, z, r]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.05, 0.34, 72), discMat); d.position.y = 0.17; g.add(d);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.025, 8, 96), led); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    const top = new THREE.Group(); top.position.y = top.userData.baseY = 0.34; g.add(top);
    return top;
  });
  spots[0].rotation.y = 0.5; spots[1].rotation.y = -2.5; spots[2].rotation.y = 2.5;

  /* ---------- Filling the showroom with 3D models ----------
     The lobby turntables and every plinth in the hall carry a real vehicle
     from data.js. They start as light models; tapping one swaps in the
     full-detail version (see focusOn). Near ones load first. */
  const turning = [];
  const queue = [];
  const plinth = (x, z, r) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.05, 0.24, 48), discMat); d.position.y = 0.12; g.add(d);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.022, 8, 72), led); ring.rotation.x = Math.PI / 2; ring.position.y = 0.05; g.add(ring);
    const top = new THREE.Group(); top.position.y = top.userData.baseY = 0.24; top.rotation.y = rand(0, Math.PI * 2); g.add(top);
    turning.push(top);
    return top;
  };
  // What the vehicles reflect: this very room (its light panels, walls and floor), captured once
  const capture = () => {
    mirror.visible = false;
    const at = new THREE.Vector3(0, -1.3, 32);
    scene.position.copy(at); scene.updateMatrixWorld(true);
    const tone = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping;
    const keep = turning.concat(spots).map((t) => [t, t.visible]); keep.forEach(([t]) => (t.visible = false));
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = null;
    const env = pm.fromScene(scene, 0, 0.1, 100).texture;
    pm.dispose();
    keep.forEach(([t, v]) => (t.visible = v));
    renderer.toneMapping = tone; mirror.visible = true;
    scene.position.set(0, 0, 0); scene.updateMatrixWorld(true);
    scene.environment = env; scene.environmentIntensity = 1;
  };
  capture();
  THREE.DefaultLoadingManager.onLoad = () => { capture(); THREE.DefaultLoadingManager.onLoad = () => {}; };
  const put = (v, top, paint) => v && queue.push({ v, top, paint });
  const ferrari = window.CARS.find((c) => c.build);
  const bikes3d = window.BIKES.filter((v) => v.model3d);
  const cars3d = window.CARS.filter((v) => v.model3d && !v.build);
  const take = (id) => { const i = cars3d.findIndex((c) => c.id === id); return i < 0 ? null : cars3d.splice(i, 1)[0]; };
  // Lobby: the Ferrari in the middle, two supercars either side, another Ferrari at the far end
  put(ferrari, spots[0], "#c40d0d");
  put(take("lamborghini-aventador-ultimae") || ferrari, spots[1], "#e9e4da");
  put(take("porsche-911-gt3-rs") || ferrari, spots[2], "#16181c");
  put(ferrari, spots[3], "#f2b705");
  // Bikes fill the left of the hall in a 3 × 4 grid, cars the right and the back
  for (let row = 0, i = 0; row < 4; row++) for (const x of [-6.8, -11.8, -16.8]) put(bikes3d[i++ % bikes3d.length], plinth(x, -19 - row * 7, 1.45));
  const paints = ["#1d3c8f", "#e9e4da", "#16181c"];
  [[8.6, -20], [15.6, -23], [8.6, -30], [15.6, -33], [9.6, -40], [16.6, -43], [-10, -50], [10, -51], [-13, -60], [13, -60], [-9, -69], [9, -69]]
    .forEach(([x, z], i) => put(cars3d[i] || ferrari, plinth(x, z, 2.75), paints[(i - cars3d.length) % 3]));
  // Prepare shaders in the background first, so the walk does not stutter when a vehicle appears
  const ready = async (m) => {
    renderer.setRenderTarget(composer.renderTarget1);
    const done = renderer.compileAsync(m, camera, scene);
    renderer.setRenderTarget(null);
    await done.catch(() => {});
  };
  // Lobby first, then bikes and cars by turns, nearest first. Devices with less memory get
  // fewer vehicles; the stands left over are hidden
  const lobby = queue.splice(0, 3), end = queue.splice(0, 1);
  const twoWheels = queue.filter((j) => window.BIKES.includes(j.v)), fourWheels = queue.filter((j) => !window.BIKES.includes(j.v));
  queue.length = 0;
  queue.push(...lobby);
  while (twoWheels.length || fourWheels.length) { if (fourWheels.length) queue.push(fourWheels.shift()); if (twoWheels.length) queue.push(twoWheels.shift()); if (queue.length === 9) queue.push(...end); }
  queue.splice(Q.vehicles).forEach((j) => (j.top.parent.visible = false));
  async function fill() {
    for (let job; (job = queue.shift()); ) {
      const { v, top, paint } = job;
      try {
        const m = await loadVehicle(v, { lite: true, paint });
        await ready(m);
        top.userData.model = m; top.add(m);
      }
      catch (e) { console.warn("Model failed to load:", v.id, e); }
    }
  }
  for (let i = 0; i < Q.loads; i++) fill();   // a few at a time
  // Close-up: replace the light model with the detailed one
  async function sharpen(top) {
    const light = top.userData.model;
    if (!Q.detail || !light || !light.userData.lite) return;
    try {
      const full = await loadVehicle(light.userData.vehicle);
      await ready(full);
      if (top.userData.model !== light) return;
      top.add(full); top.remove(light); top.userData.model = full;
    } catch (e) { console.warn("Detailed model failed to load:", e); }
  }

  // Catalogue photos on the walls: cars on the left, bikes on the right
  const plate = (text, sub) => canvasTex(512, 96, (g, w, h) => {
    g.fillStyle = "#120e0b"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#ff5a1f"; g.fillRect(0, 0, 8, h);
    g.fillStyle = "#f3ede4"; g.font = "italic 44px Anton, Impact, sans-serif"; g.textBaseline = "middle"; g.fillText(text.toUpperCase(), 26, 38);
    g.fillStyle = "rgba(243,237,228,0.6)"; g.font = "600 18px Inter, sans-serif"; g.fillText(sub.toUpperCase(), 28, 76);
  });
  const frameMat = new THREE.MeshStandardMaterial({ color: "#120e0b", roughness: 0.4, metalness: 0.3 });
  const withPhoto = (kind) => (window.MODELS || []).filter((m) => m.kind === kind && m.photo);
  const poster = (m, x, y, z, ry, scale) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(scale); scene.add(g);
    box(2.98, 1.92, 0.06, frameMat, 0, 0, -0.04, g);
    tl.load(m.photo, (t) => { t.colorSpace = THREE.SRGBColorSpace; plane(2.8, 1.75, new THREE.MeshBasicMaterial({ map: t, color: "#d9c8b8" }), 0, 0, 0.001, g); });
    document.fonts.load("italic 40px Anton").then(() => plane(1.9, 0.36, new THREE.MeshBasicMaterial({ map: plate(m.name, m.brand.name) }), -0.44, -1.25, 0.01, g));
  };
  [["car", -1], ["bike", 1]].forEach(([kind, side]) => {
    const list = withPhoto(kind);
    [-3, -7, -11].forEach((z, i) => list[i] && poster(list[i], side * 12.82, 2.55, z, -side * Math.PI / 2, 1));
    for (let i = 0; i < 16; i++) { const m = list[3 + i]; if (m) poster(m, side * (HALL_W / 2 - 0.18), 3.4, -17.5 - i * 3.4, -side * Math.PI / 2, 1.25); }
  });

  /* ---------- Camera walk ---------- */
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // Outside → through the doors → past the turntables → bike bay → car zone
  const path = new THREE.CatmullRomCurve3([V(0, 2.3, 25), V(0.3, 2.1, 16), V(0, 1.9, 8), V(0, 1.75, 2), V(0.6, 1.65, -1.8), V(4.2, 1.6, -4.2), V(4.6, 1.65, -11), V(0, 1.8, -18), V(-3, 1.85, -28), V(3, 1.85, -38), V(0, 1.95, -48), V(0, 2.05, -54)], false, "catmullrom", 0.4);
  const look = new THREE.CatmullRomCurve3([V(0, 4.1, 0), V(0, 3.4, 0), V(0, 2.1, -3), V(0, 1.4, -7), V(0, 1.1, -7.4), V(-0.5, 0.95, -7.4), V(-3, 1.3, -18), V(-11, 1, -24), V(10, 1, -32), V(-6, 1, -44), V(0, 1.1, -62), V(0, 1.3, -66)], false, "catmullrom", 0.4);

  // Free look: hold the mouse button (or a finger) and drag; arrow keys work too
  const free = { yaw: 0, pitch: 0, ty: 0, tp: 0, drag: null, used: false };
  const inside = () => state.p > 0.3;
  hero.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button") || e.button > 0) return;
    free.drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0 };
    hero.setPointerCapture(e.pointerId);
    hero.classList.add("is-dragging");
  });
  hero.addEventListener("pointermove", (e) => {
    if (!free.drag || e.pointerId !== free.drag.id) return;
    free.ty += (e.clientX - free.drag.x) * 0.0055;
    free.tp = Math.max(-0.7, Math.min(0.55, free.tp + (e.clientY - free.drag.y) * 0.004));
    free.drag.moved += Math.abs(e.clientX - free.drag.x) + Math.abs(e.clientY - free.drag.y);
    free.drag.x = e.clientX; free.drag.y = e.clientY;
    if (!free.used && inside()) { free.used = true; hero.classList.add("has-looked"); }
  });
  const endDrag = () => { free.drag = null; hero.classList.remove("is-dragging"); };
  hero.addEventListener("pointerup", (e) => {
    const tap = free.drag && free.drag.moved < 6;
    endDrag();
    if (tap && inside() && !e.target.closest("a, button, .hero__focus")) onTap(e);
  });
  hero.addEventListener("pointercancel", endDrag);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && focus.on) return unfocus();
    if (!inside() || state.p >= 1) return;
    if (e.key === "ArrowLeft") free.ty -= 0.35;
    if (e.key === "ArrowRight") free.ty += 0.35;
  });
  const lookDir = new THREE.Vector3();

  /* ---------- Tap a vehicle: it lifts off its plinth and the camera moves in ---------- */
  const card = document.querySelector(".hero__focus");
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const focus = { on: false, t: 0, pos: new THREE.Vector3(), look: new THREE.Vector3(), top: null, p: 0 };
  function findVehicle(o) {
    while (o) { if (o.userData && o.userData.vehicle) return o; o = o.parent; }
    return null;
  }
  function onTap(e) {
    const r = renderer.domElement.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children, true).find((h) => h.distance < 40 && findVehicle(h.object));
    if (!hit) { if (focus.on) unfocus(); return; }
    const model = findVehicle(hit.object);
    focusOn(model.parent, model.userData.vehicle);
  }
  function focusOn(top, v) {
    if (focus.top && focus.top !== top) release(focus.top);
    const isBike = window.BIKES.includes(v);
    const centre = top.getWorldPosition(new THREE.Vector3());
    // stand in front of it, on the side you are looking from
    const away = camera.position.clone().sub(centre).setY(0).normalize();
    // on tall screens stand further back and aim lower, so the vehicle sits above the card
    const tall = camera.aspect < 0.9;
    focus.pos.copy(centre).addScaledVector(away, (isBike ? 4.2 : 7) * (tall ? 1.6 : 1)).setY((isBike ? 1.5 : 2) + (tall ? 0.4 : 0));
    focus.look.copy(centre).setY((isBike ? 0.9 : 0.8) - (tall ? (isBike ? 1.1 : 2) : 0));
    // on wide screens look a little to its right, so it stands clear of the card
    if (!tall) focus.look.addScaledVector(new THREE.Vector3(away.z, 0, -away.x), isBike ? 0.75 : 1.5);
    // turn it to a three-quarter view, the short way round
    const want = Math.atan2(away.x, away.z) - 0.7;
    const turn = Math.atan2(Math.sin(want - top.rotation.y), Math.cos(want - top.rotation.y));
    gsap.to(top.rotation, { y: top.rotation.y + turn, duration: 1.4, ease: "power3.inOut", overwrite: true });
    focus.on = true; focus.top = top; focus.p = state.p;
    sharpen(top);
    gsap.to(focus, { t: 1, duration: 1.2, ease: "power3.inOut", overwrite: true });
    gsap.to(top.position, { y: top.userData.baseY + 0.12, duration: 1, ease: "power3.out", overwrite: true });
    gsap.to(top.scale, { x: 1.15, y: 1.15, z: 1.15, duration: 1, ease: "power3.out", overwrite: true });
    // the card
    const page = v.build ? "build.html" : isBike ? "bikes.html" : "cars.html";
    card.innerHTML = `<button class="hero__focus-x" aria-label="Close">×</button>
      <p class="eyebrow">${v.brand}${v.type ? " · " + v.type : v.categoryLabel ? " · " + v.categoryLabel : ""}</p>
      <h3>${v.name}</h3>
      <dl>${["power", "torque", "top"].map((k) => v.specs[k] ? `<div><dt>${window.SPEC_LABELS[k]}</dt><dd>${v.specs[k]}</dd></div>` : "").join("")}</dl>
      <a class="btn" href="${v.build ? "build.html" : "contact.html?vehicle=" + v.id}">${v.build ? "Build it in 3D" : "Book a test ride"} <span class="arrow">→</span></a>
      <a class="hero__focus-more" href="${page}">See all ${isBike ? "bikes" : "cars"}</a>`;
    card.querySelector(".hero__focus-x").addEventListener("click", unfocus);
    card.hidden = false;
    hero.classList.add("is-focused");
    gsap.fromTo(card, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.6, delay: 0.4, ease: "power3.out", overwrite: true });
  }
  function release(top) {
    gsap.to(top.position, { y: top.userData.baseY, duration: 0.8, ease: "power3.inOut", overwrite: true });
    gsap.to(top.scale, { x: 1, y: 1, z: 1, duration: 0.8, ease: "power3.inOut", overwrite: true });
  }
  function unfocus() {
    if (!focus.on) return;
    focus.on = false;
    if (focus.top) release(focus.top);
    focus.top = null;
    gsap.to(focus, { t: 0, duration: 1, ease: "power3.inOut", overwrite: true });
    gsap.to(card, { autoAlpha: 0, x: 40, duration: 0.3, onComplete: () => (card.hidden = true), overwrite: true });
    hero.classList.remove("is-focused");
  }
  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => { pointer.x = e.clientX / window.innerWidth - 0.5; pointer.y = e.clientY / window.innerHeight - 0.5; });

  function resize() {
    const w = mount.clientWidth, h = mount.clientHeight;
    renderer.setSize(w, h);
    composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  const clock = new THREE.Clock();
  const at = new THREE.Vector3();
  let px = 0, py = 0, visible = true;
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(mount);
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05);
    if (!visible || document.hidden) return;
    const p = Math.min(1, Math.max(0, state.p));
    px += (pointer.x - px) * 0.05; py += (pointer.y - py) * 0.05;
    path.getPoint(p, camera.position);
    look.getPoint(p, at);
    // On tall screens stand further back so the whole front fits
    camera.position.z += (1 - p) ** 2 * Math.max(0, 1.5 - camera.aspect) * 12;
    const sway = free.drag ? 0 : 1;
    camera.position.x += px * (1.6 - p) * sway; camera.position.y -= py * 0.5 * sway;
    // Outside, the view eases back to straight ahead
    if (!inside()) { free.ty *= 0.92; free.tp *= 0.92; }
    free.yaw += (free.ty - free.yaw) * 0.12;
    free.pitch += (free.tp - free.pitch) * 0.12;
    lookDir.subVectors(at, camera.position);
    const yaw = Math.atan2(lookDir.x, lookDir.z) - free.yaw;
    const pitch = Math.max(-1.2, Math.min(1.2, Math.atan2(lookDir.y, Math.hypot(lookDir.x, lookDir.z)) - free.pitch));
    lookDir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(at.copy(camera.position).add(lookDir));
    // Scrolling away ends the close-up
    if (focus.on && Math.abs(state.p - focus.p) > 0.006) unfocus();
    if (focus.t > 0.001) {
      camera.position.lerp(focus.pos, focus.t);
      at.lerp(focus.look, focus.t);
      camera.lookAt(at);
    }
    turning.forEach((t) => (t.rotation.y += dt * (t === focus.top ? (focus.t > 0.999 ? 0.3 : 0) : 0.18)));
    hero.classList.toggle("is-inside", inside() && p < 0.995);
    camera.fov = 40 + Math.min(p * 3, 1) * 14; camera.updateProjectionMatrix();
    doorL.position.x = -1.3 - state.doors * 2.5;
    doorR.position.x = 1.3 + state.doors * 2.5;
    spots.forEach((s, i) => (s.rotation.y += dt * (s === focus.top ? (focus.t > 0.999 ? 0.3 : 0) : i ? 0.12 : 0.22)));
    composer.render();
    keepSmooth();
  });
  mount.classList.add("is-ready");
}
