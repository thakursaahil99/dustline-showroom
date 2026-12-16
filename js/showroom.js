/* ==========================================================================
   HOME hero — a real-time 3D showroom (three.js)
   Night exterior with a lit sign and wet forecourt. Scrolling walks the
   camera to the glass doors, they slide open, and it carries on inside to
   the car on the turntable. home.js drives window.SHOWROOM from the scroll.
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { Reflector } from "three/addons/objects/Reflector.js";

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
  const mirror = new Reflector(new THREE.PlaneGeometry(120, 90), { textureWidth: small ? 512 : 1024, textureHeight: small ? 512 : 1024, clipBias: 0.002, color: 0x9a9a9a });
  mirror.rotation.x = -Math.PI / 2;
  mirror.position.set(0, 0, 10);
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
  tiles.wrapS = tiles.wrapT = THREE.RepeatWrapping; tiles.repeat.set(8, 5);
  const inFloor = plane(25.6, 15, new THREE.MeshBasicMaterial({ map: tiles, transparent: true, depthWrite: false }), 0, 0.01, -7.1);
  inFloor.rotation.x = -Math.PI / 2;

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
  box(26.4, 0.4, 15, black, 0, 4.95, -7.2);             // ceiling slab
  [-13, 13].forEach((x) => box(0.3, 4.8, 15, new THREE.MeshStandardMaterial({ color: "#8a5a36", roughness: 0.9 }), x, 2.4, -7.2));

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
  plane(26, 4.8, new THREE.MeshBasicMaterial({ map: mural, color: "#d8c4b4" }), 0, 2.4, -14.4);
  const lamp = new THREE.MeshBasicMaterial({ color: "#ffe9c8", toneMapped: false });
  const spot = glow("rgba(255,214,150,0.5)");
  for (let z = -2; z >= -13; z -= 2.75) {
    box(25.4, 0.12, 0.14, black, 0, 4.62, z);
    for (let x = -10.5; x <= 10.5; x += 3) {
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.2, 12), lamp);
      l.position.set(x, 4.48, z); scene.add(l);
      if ((x + z) % 2) plane(0.9, 0.9, add(spot, 0.8), x, 4.4, z + 0.02);
    }
  }
  scene.add(new THREE.HemisphereLight("#6f8fc4", "#2a1a10", 0.5));
  const moon = new THREE.DirectionalLight("#7ea2e0", 0.7); moon.position.set(-12, 20, 24); scene.add(moon);
  [[-7.6, -5, 60], [0, -4.5, 90], [7.6, -5, 60]].forEach(([x, z, i]) => { const l = new THREE.PointLight("#ffc890", i, 22, 1.8); l.position.set(x, 4.2, z); scene.add(l); });
  const front = new THREE.PointLight("#ff8a3c", 40, 16, 1.7); front.position.set(0, 4.2, 3.4); scene.add(front);

  // Turntables
  const discMat = new THREE.MeshStandardMaterial({ color: "#f2dfc4", roughness: 0.55 });
  const spots = [[0, -7.4, 3], [-8, -7.2, 2.7], [8, -7.2, 2.7]].map(([x, z, r]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const d = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.05, 0.34, 72), discMat); d.position.y = 0.17; g.add(d);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r + 0.03, 0.025, 8, 96), led); ring.rotation.x = Math.PI / 2; ring.position.y = 0.06; g.add(ring);
    const top = new THREE.Group(); top.position.y = 0.34; g.add(top);
    return top;
  });
  spots[0].rotation.y = 0.5; spots[1].rotation.y = -2.5; spots[2].rotation.y = 2.5;

  // The 3D car, three paint jobs
  const draco = new DRACOLoader(); draco.setDecoderPath("assets/vendor/three/draco/");
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
  const data = window.CARS.find((c) => c.build);
  loader.load(data.model, (gltf) => {
    const base = gltf.scene.children[0];
    const ao = new THREE.TextureLoader().load(data.modelShadow);
    const metal = new THREE.MeshStandardMaterial({ color: "#d0d0d0", metalness: 1, roughness: 0.3 });
    const dark = new THREE.MeshPhysicalMaterial({ color: "#0d0f12", metalness: 0.4, roughness: 0.05 });
    ["#ff5a1f", "#e9e4da", "#16181c"].forEach((paint, i) => {
      const car = base.clone(true);
      car.getObjectByName("body").material = new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.75, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2.2 });
      ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((n) => (car.getObjectByName(n).material = metal));
      car.getObjectByName("glass").material = dark;
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4), new THREE.MeshBasicMaterial({ map: ao, blending: THREE.MultiplyBlending, toneMapped: false, transparent: true, premultipliedAlpha: true }));
      sh.rotation.x = -Math.PI / 2; sh.position.y = 0.01; sh.renderOrder = 2;
      car.add(sh);
      spots[i].add(car);
    });
  });

  // Bikes between the turntables and posters on the side walls
  const tl = new THREE.TextureLoader();
  const pic = (src, w, x, y, z, ry, cut) => tl.load(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    const h = cut ? (w * t.image.height) / t.image.width : w * 0.62;
    const m = plane(w, h, new THREE.MeshBasicMaterial({ map: t, transparent: !!cut, alphaTest: cut ? 0.3 : 0, color: cut ? "#e6cdb2" : "#c9b29c" }), x, cut ? h / 2 + 0.02 : y, z);
    m.rotation.y = ry;
  });
  pic(window.BIKES[0].cutout, 2.1, -4.3, 0, -4.4, 0.25, true);
  pic(window.BIKES[1].cutout, 2.1, 4.3, 0, -4.4, -0.25, true);
  [-3, -7, -11].forEach((z, i) => {
    pic(window.CARS[i].img, 2.8, -12.8, 2.5, z, Math.PI / 2);
    pic(window.BIKES[i].photo, 2.8, 12.8, 2.5, z, -Math.PI / 2);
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
  const path = new THREE.CatmullRomCurve3([V(0, 2.3, 25), V(0.3, 2.1, 16), V(0, 1.9, 8), V(0, 1.75, 2), V(1.1, 1.65, -1), V(3.1, 1.5, -2.9)], false, "catmullrom", 0.4);
  const look = new THREE.CatmullRomCurve3([V(0, 4.1, 0), V(0, 3.4, 0), V(0, 2.1, -3), V(0, 1.4, -7), V(0, 1.1, -7.4), V(-0.5, 0.95, -7.4)], false, "catmullrom", 0.4);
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
    camera.position.x += px * (1.6 - p); camera.position.y -= py * 0.5;
    camera.lookAt(at);
    camera.fov = 40 + p * 8; camera.updateProjectionMatrix();
    doorL.position.x = -1.3 - state.doors * 2.5;
    doorR.position.x = 1.3 + state.doors * 2.5;
    spots.forEach((s, i) => (s.rotation.y += dt * (i ? 0.12 : 0.22)));
    renderer.render(scene, camera);
  });
  mount.classList.add("is-ready");
}
