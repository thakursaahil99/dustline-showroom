/* ==========================================================================
   HOME hero — a real-time 3D showroom (three.js)
   Night exterior with a lit sign and wet forecourt. Scrolling walks the
   camera to the glass doors, they slide open, and it carries on inside to
   the car on the turntable. home.js drives window.SHOWROOM from the scroll.
   ========================================================================== */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";
import { loadVehicle, reflect } from "./vehicle3d.js";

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
  const renderer = new THREE.WebGLRenderer({ antialias: !small, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.25 : 1.5));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  mount.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog("#0b1830", 45, 120);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 220);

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

  /* ---------- Dusk sky ---------- */
  const skyTex = canvasTex(2048, 1024, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h * 0.52);
    s.addColorStop(0, "#050b1c"); s.addColorStop(0.55, "#12294f"); s.addColorStop(0.85, "#33507a"); s.addColorStop(1, "#8a6a64");
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 170; i++) {
      const y = rand(h * 0.2, h * 0.49), x = rand(0, w), r = rand(40, 190);
      const c = g.createRadialGradient(x, y, 0, x, y, r);
      c.addColorStop(0, rand() < 0.5 ? "rgba(150,170,205,0.07)" : "rgba(8,14,32,0.16)"); c.addColorStop(1, "rgba(0,0,0,0)");
      g.save(); g.translate(0, y); g.scale(1, 0.2); g.translate(0, -y); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
    }
    g.fillStyle = "#fff";
    for (let i = 0; i < 260; i++) { g.globalAlpha = rand(0.15, 0.8); g.fillRect(rand(0, w), rand(0, h * 0.32), 1.5, 1.5); }
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(150, 48, 24), new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false }));
  scene.add(sky);

  /* ---------- Floor: mirror + a dark coat with puddles on top ---------- */
  const mirror = new Reflector(new THREE.PlaneGeometry(120, 150), { textureWidth: small ? 512 : 1024, textureHeight: small ? 512 : 1024, clipBias: 0.002, color: 0x9a9a9a });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, 0, -20);
  scene.add(mirror);
  const wet = canvasTex(1024, 1024, (g, w, h) => {
    g.fillStyle = "rgba(14,17,24,0.80)"; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 150; i++) {
      const x = rand(0, w), y = rand(0, h), r = rand(30, 130);
      const c = g.createRadialGradient(x, y, 0, x, y, r);
      c.addColorStop(0, "rgba(0,0,0,0.34)"); c.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    g.globalCompositeOperation = "source-over";
    g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 2;
    for (let i = 0; i <= 16; i++) { const k = (i / 16) * w; g.beginPath(); g.moveTo(k, 0); g.lineTo(k, h); g.moveTo(0, k); g.lineTo(w, k); g.stroke(); }
  });
  const yard = plane(120, 60, new THREE.MeshBasicMaterial({ map: wet, transparent: true, depthWrite: false }), 0, 0.01, 30.4);
  yard.rotation.x = -Math.PI / 2;
  const tiles = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "rgba(150,98,58,0.66)"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(60,32,14,0.5)"; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  });
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(8, 4.4);
  // A lobby behind the glass (z 0 → -14) opens into the main hall (z -14 → -74), wider and taller
  const LOBBY = 14, HALL_W = 44, HALL_END = -74, HALL_H = 7.6;
  const hallLen = -HALL_END - LOBBY, hallZ = (HALL_END - LOBBY) / 2;
  const lobbyFloor = plane(25.6, LOBBY, new THREE.MeshBasicMaterial({ map: tiles, transparent: true, depthWrite: false }), 0, 0.01, -LOBBY / 2);
  lobbyFloor.rotation.x = -Math.PI / 2;
  const hallTiles = tiles.clone(); hallTiles.repeat.set(14, 19); hallTiles.needsUpdate = true;
  const hallFloor = plane(HALL_W - 0.4, hallLen, new THREE.MeshBasicMaterial({ map: hallTiles, transparent: true, depthWrite: false }), 0, 0.012, hallZ);
  hallFloor.rotation.x = -Math.PI / 2;

  /* ---------- Building shell ---------- */
  const rust = canvasTex(1024, 256, (g, w, h) => {
    g.fillStyle = "#5e2c14"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${rand(90, 190) | 0},${rand(35, 85) | 0},${rand(10, 35) | 0},${rand(0.03, 0.16)})`; g.fillRect(rand(0, w), rand(-60, h), rand(1, 7), rand(20, 180)); }
    g.fillStyle = "rgba(0,0,0,0.4)"; for (let i = 1; i < 7; i++) g.fillRect((i / 7) * w, 0, 3, h);
  });
  const concrete = canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = "#6a625c"; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = rand(60, 150) | 0; g.fillStyle = `rgba(${v},${v - 6},${v - 12},0.06)`; g.fillRect(rand(0, w), rand(0, h), rand(2, 40), rand(2, 14)); }
    g.strokeStyle = "rgba(0,0,0,0.28)"; g.lineWidth = 3; for (let i = 0; i < 4; i++) g.strokeRect(0, i * 128, w, 128);
  });
  const rustMat = new THREE.MeshStandardMaterial({ map: rust, roughness: 0.75, metalness: 0.35, emissive: "#ff6a20", emissiveMap: rust, emissiveIntensity: 0.22 });
  const concMat = new THREE.MeshStandardMaterial({ map: concrete, roughness: 0.95 });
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
  const wallMat = new THREE.MeshStandardMaterial({ color: "#8a5a36", roughness: 0.9 });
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
  const mural = canvasTex(2048, 512, (g, w, h) => {
    const s = g.createLinearGradient(0, 0, 0, h);
    s.addColorStop(0, "#8a4418"); s.addColorStop(0.5, "#f0a75a"); s.addColorStop(1, "#ffd9a0");
    g.fillStyle = s; g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(255,240,205,0.85)"; g.beginPath(); g.arc(w * 0.68, h * 0.42, 46, 0, 7); g.fill();
    [["#d98544", 0.5, 70, 3.1, 0.4], ["#c06a2c", 0.6, 60, 4.3, 2], ["#9c4c1b", 0.72, 48, 5.2, 4.1], ["#74340f", 0.86, 34, 6.6, 1.2]].forEach(([c, y, a, f, ph]) => {
      g.beginPath(); g.moveTo(0, h);
      for (let x = 0; x <= w; x += 8) { const t = (x / w) * f + ph; g.lineTo(x, y * h - Math.abs(Math.sin(t)) ** 1.5 * a * 1.4 - Math.sin(t * 2.3) * a * 0.25); }
      g.lineTo(w, h); g.fillStyle = c; g.fill();
    });
  });
  plane(26, 4.8, new THREE.MeshBasicMaterial({ map: mural, color: "#d8c4b4" }), 0, 3.4, HALL_END + 0.05).scale.set((HALL_W - 0.6) / 26, 6.4 / 4.8, 1);
  const lamp = new THREE.MeshBasicMaterial({ color: "#ffe9c8", toneMapped: false });
  const spot = glow("rgba(255,214,150,0.5)");
  for (let z = -2; z >= -LOBBY + 1; z -= 2.75) {
    box(25.4, 0.12, 0.14, black, 0, 4.62, z);
    for (let x = -10.5; x <= 10.5; x += 3) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 12), lamp);
      l.position.set(x, 4.48, z); scene.add(l);
      if ((x + z) % 2) plane(0.9, 0.9, add(spot, 0.8), x, 4.4, z + 0.02);
    }
  }
  // Main hall lamps: instanced, since there are a few hundred
  const lampXZ = [];
  for (let z = -16.5; z > HALL_END + 1; z -= 3.5) {
    box(HALL_W - 1, 0.12, 0.14, black, 0, HALL_H - 0.02, z);
    for (let x = -19.5; x <= 19.5; x += 3) lampXZ.push([x, z]);
  }
  const lamps = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.13, 0.13, 0.22, 12), lamp, lampXZ.length);
  const pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 1.2).rotateX(Math.PI / 2), add(spot, 0.75), lampXZ.length);
  const mtx = new THREE.Matrix4();
  lampXZ.forEach(([x, z], i) => {
    lamps.setMatrixAt(i, mtx.makeTranslation(x, HALL_H - 0.14, z));
    pools.setMatrixAt(i, mtx.makeTranslation(x, HALL_H - 0.26, z));
  });
  scene.add(lamps, pools);
  scene.add(new THREE.HemisphereLight("#6f8fc4", "#2a1a10", 0.5));
  const moon = new THREE.DirectionalLight("#7ea2e0", 0.7); moon.position.set(-12, 20, 24); scene.add(moon);
  [[-7.6, 4.2, -5, 60, 22], [0, 4.2, -4.5, 90, 22], [7.6, 4.2, -5, 60, 22], [-12, 7, -24, 150, 30], [12, 7, -24, 150, 30], [-12, 7, -44, 150, 30], [12, 7, -44, 150, 30], [0, 7, -62, 200, 30]].forEach(([x, y, z, i, d]) => { const l = new THREE.PointLight("#ffc890", i, d, 1.8); l.position.set(x, y, z); scene.add(l); });
  const front = new THREE.PointLight("#ff8a3c", 40, 16, 1.7); front.position.set(0, 4.2, 3.4); scene.add(front);

  // Turntables
  const discMat = new THREE.MeshStandardMaterial({ color: "#f2dfc4", roughness: 0.55 });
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
  const tl = new THREE.TextureLoader();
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
  reflect(scene.environment, 0.85);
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
  async function fill() {
    for (let job; (job = queue.shift()); ) {
      const { v, top, paint } = job;
      try { top.userData.model = await loadVehicle(v, { lite: true, paint }); top.add(top.userData.model); }
      catch (e) { console.warn("Model failed to load:", v.id, e); }
    }
  }
  fill(); fill(); fill();   // three at a time
  // Close-up: replace the light model with the detailed one
  async function sharpen(top) {
    const light = top.userData.model;
    if (!light || !light.userData.lite) return;
    try {
      const full = await loadVehicle(light.userData.vehicle);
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

  /* ---------- Forecourt planting ---------- */
  const leaf = new THREE.MeshStandardMaterial({ color: "#3c5538", roughness: 0.9, flatShading: true });
  const rock = new THREE.MeshStandardMaterial({ color: "#5b4636", roughness: 1, flatShading: true });
  const plant = (x, z, s) => {
    const g = new THREE.Group();
    for (let i = 0; i < 13; i++) {
      const c = new THREE.Mesh(new THREE.ConeGeometry(0.07, rand(0.9, 1.5), 4), leaf);
      c.geometry.translate(0, 0.6, 0);
      c.rotation.set(rand(0.2, 1), (i / 13) * Math.PI * 2, 0, "YXZ");
      g.add(c);
    }
    g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g);
  };
  [[-17.5, 4.5, 1.3], [-15.2, 5.6, 1], [-13.6, 4, 0.8], [15, 4.6, 1], [19.6, 5, 1.3], [20.6, 3, 1]].forEach((a) => plant(...a));
  [[-16.4, 5.4, 0.7], [-14.2, 5, 0.45], [16.2, 5.4, 0.6], [18.9, 6, 0.8]].forEach(([x, z, r]) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(r), rock); m.position.set(x, r * 0.3, z); m.scale.y = 0.6; scene.add(m); });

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
    if (inside() && p < 0.995) hero.dataset.cursor = "Drag"; else delete hero.dataset.cursor;
    camera.fov = 40 + Math.min(p * 3, 1) * 14; camera.updateProjectionMatrix();
    doorL.position.x = -1.3 - state.doors * 2.5;
    doorR.position.x = 1.3 + state.doors * 2.5;
    spots.forEach((s, i) => (s.rotation.y += dt * (s === focus.top ? (focus.t > 0.999 ? 0.3 : 0) : i ? 0.12 : 0.22)));
    renderer.render(scene, camera);
  });
  mount.classList.add("is-ready");
}
