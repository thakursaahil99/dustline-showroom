/* ==========================================================================
   RIDE page — scroll-driven 3D drive (three.js)
   Scrolling moves a chase camera along a winding road behind the car.
   Glowing arches, billboards of the line-up and low-poly hills pass by.
   Terrain tabs re-colour the whole world.
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { loadVehicle, photoLight, paintMaterial } from "./vehicle3d.js";
import { Q, adapt } from "./quality.js";

const mount = document.querySelector(".ride-canvas");
const ui = document.querySelector(".ride-ui");
const isMobile = window.matchMedia("(max-width: 760px)").matches;

// Each place: a photographed sky (assets/env), its light, and a ground texture. fog = the colour at the horizon
const PALETTES = {
  desert: { env: "desert", turn: 0.4, fog: "#a89a72", ground: "leafy_grass_d", gain: 0.8, tint: "#d8cf9a", arch: "#ff5a1f", curb: ["#c8441a", "#e9e6e0"], light: 0.75, hemi: 0.2, sun: 2.2, sunColor: "#ffd9a8", dark: true },
  track: { env: "track", turn: 2.4, fog: "#8f9690", ground: "leafy_grass_d", gain: 1.5, tint: "#a9b98a", arch: "#e3222b", curb: ["#b81d24", "#e9e6e0"], light: 0.9, hemi: 0.6, sun: 1.4, sunColor: "#ffffff", dark: false },
  night: { env: "night", turn: 1.2, fog: "#1c1718", ground: "gravelly_sand_d", gain: 4, tint: "#7d7680", arch: "#ff5a1f", curb: ["#7a2c12", "#6c6a68"], light: 0.8, hemi: 0.15, sun: 0.25, sunColor: "#9db4e8", dark: true },
  alpine: { env: "alpine", turn: 0.2, fog: "#aab4c0", ground: "snow_02_d", gain: 1.5, tint: "#f2f6fc", arch: "#2b6cff", curb: ["#2450a8", "#eef1f5"], light: 0.8, hemi: 0.2, sun: 1.8, sunColor: "#fff4e6", dark: true },
};
let palette = PALETTES.desert;

/* ---------- Renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: Q.antialias });
const keepSmooth = adapt(renderer);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
mount.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(palette.fog, 60, 420);
// The sky: the top half of a photographed panorama, carried along with the camera
const skyLoader = new THREE.TextureLoader();
const skyMap = (p) => { if (!p.sky) { p.sky = skyLoader.load("assets/env/" + p.env + ".webp"); p.sky.colorSpace = THREE.SRGBColorSpace; } return p.sky; };
const sky = new THREE.Mesh(new THREE.SphereGeometry(480, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.53), new THREE.MeshBasicMaterial({ map: skyMap(palette), side: THREE.BackSide, fog: false, toneMapped: false, depthWrite: false }));
sky.rotation.y = palette.turn; sky.renderOrder = -3;
scene.add(sky);
const light = (p) => (p.map ||= photoLight(renderer, p.env));
light(palette).then((map) => (scene.environment = map));
scene.environmentIntensity = palette.light;
const groundMap = (p) => { if (!p.groundMap) { p.groundMap = skyLoader.load("assets/textures/" + p.ground + ".webp"); p.groundMap.colorSpace = THREE.SRGBColorSpace; p.groundMap.wrapS = p.groundMap.wrapT = THREE.RepeatWrapping; p.groundMap.repeat.set(700, 700); p.groundMap.anisotropy = 8; } return p.groundMap; };

const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 600);

const hemi = new THREE.HemisphereLight(0xffffff, 0x886644, palette.hemi);
const sun = new THREE.DirectionalLight(palette.sunColor, palette.sun);
sun.position.set(40, 80, 20);
scene.add(hemi, sun);

/* ---------- The road path ---------- */
const pts = [];
for (let i = 0; i <= 44; i++) {
  const z = -i * 32;
  const x = Math.sin(i * 0.42) * 26 + Math.sin(i * 0.15) * 46;
  pts.push(new THREE.Vector3(x, 0, z));
}
const curve = new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5);
const LEN = curve.getLength();
const ROAD_W = 11;
const up = new THREE.Vector3(0, 1, 0);

// Build a flat ribbon that follows the curve between two offsets from its centre line
function ribbon(inner, outer, segments, vRepeat, y = 0.02) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const p = curve.getPointAt(u);
    const t = curve.getTangentAt(u);
    const side = new THREE.Vector3().crossVectors(t, up).normalize();
    const a = p.clone().addScaledVector(side, inner);
    const b = p.clone().addScaledVector(side, outer);
    pos.push(a.x, y, a.z, b.x, y, b.z);
    const v = (u * LEN) / vRepeat;
    uv.push(0, v, 1, v);
    if (i < segments) {
      const k = i * 2;
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); // wound so the surface faces up
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

// Asphalt with a dashed centre line and solid edge lines
const roadTex = canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = "#3d3d3f";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1400; i++) {
    g.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`;
    g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }
  g.fillStyle = "#f4f1ea";
  g.fillRect(10, 0, 6, h);
  g.fillRect(w - 16, 0, 6, h);
  g.fillRect(w / 2 - 4, 0, 8, h * 0.5);
});
// Photographed asphalt under the painted lines
const asphalt = new Image();
asphalt.onload = () => {
  const c = roadTex.image; c.width = c.height = 1024; const g = c.getContext("2d");
  g.drawImage(asphalt, 0, 0, 1024, 1024); g.fillStyle = "rgba(20,20,24,0.5)"; g.fillRect(0, 0, 1024, 1024);
  g.globalAlpha = 0.82; g.fillStyle = "#e8e4da"; g.fillRect(40, 0, 18, 1024); g.fillRect(966, 0, 18, 1024); g.fillRect(503, 0, 18, 440); g.globalAlpha = 1;
  // wear: let some asphalt show through the paint
  for (let i = 0; i < 5000; i++) { g.fillStyle = "rgba(45,45,48,0.25)"; g.fillRect(Math.random() * 1024, Math.random() * 1024, 3, 3); }
  roadTex.dispose(); roadTex.needsUpdate = true;
};
asphalt.src = "assets/textures/asphalt_04_d.webp";
const road = new THREE.Mesh(ribbon(-ROAD_W / 2, ROAD_W / 2, 900, 14), new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.85 }));
scene.add(road);

// Red/white style kerbs on both edges (colours follow the palette)
function drawCurb(g, w, h) {
  g.fillStyle = palette.curb[0];
  g.fillRect(0, 0, w, h);
  g.fillStyle = palette.curb[1];
  g.fillRect(0, h / 2, w, h / 2);
}
const curbTex = canvasTex(8, 64, drawCurb);
const curbMat = new THREE.MeshStandardMaterial({ map: curbTex, roughness: 0.6 });
scene.add(new THREE.Mesh(ribbon(ROAD_W / 2, ROAD_W / 2 + 1.4, 900, 4, 0.03), curbMat));
scene.add(new THREE.Mesh(ribbon(-ROAD_W / 2 - 1.4, -ROAD_W / 2, 900, 4, 0.03), curbMat));

// Drawn first and without depth, so it can never cover the road lying on top of it
const groundMat = new THREE.MeshLambertMaterial({ map: groundMap(palette), color: palette.tint, depthWrite: false });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.set(0, -0.02, -700);
ground.renderOrder = -1;
scene.add(ground);
groundMat.color.multiplyScalar(palette.gain);
ui.classList.toggle("is-dark", palette.dark);

/* ---------- Glowing arches over the road ---------- */
const archMat = new THREE.MeshBasicMaterial({ color: palette.arch });
const archGeo = new THREE.TorusGeometry(ROAD_W / 2 + 3, 0.1, 8, 64, Math.PI);
const ARCH_GAP = 190;
for (let d = 60; d < LEN - 40; d += ARCH_GAP) {
  const u = d / LEN;
  const p = curve.getPointAt(u);
  const a = new THREE.Mesh(archGeo, archMat);
  a.position.copy(p);
  a.lookAt(p.clone().add(curve.getTangentAt(u)));
  scene.add(a);
}

/* ---------- Billboards showing the line-up ---------- */
const texLoader = new THREE.TextureLoader();
const lineup = [...window.CARS, ...window.BIKES];
async function labelTex(text, sub) {
  await document.fonts.load("80px Anton");
  return canvasTex(1024, 180, (g, w, h) => {
    g.fillStyle = "#111";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#ff5a1f";
    g.fillRect(0, 0, 14, h);
    g.fillStyle = "#fff";
    g.font = "italic 92px Anton, Impact, sans-serif";
    g.textBaseline = "middle";
    g.fillText(text.toUpperCase(), 44, h / 2 - 14);
    g.fillStyle = "rgba(255,255,255,0.65)";
    g.font = "600 30px Inter, sans-serif";
    g.fillText(sub.toUpperCase(), 48, h - 30);
  });
}
lineup.forEach(async (v, i) => {
  const u = 0.06 + (i / lineup.length) * 0.86;
  const p = curve.getPointAt(u);
  const t = curve.getTangentAt(u);
  const sideSign = i % 2 ? 1 : -1;
  const side = new THREE.Vector3().crossVectors(t, up).normalize().multiplyScalar(sideSign);
  const group = new THREE.Group();
  group.position.copy(p).addScaledVector(side, ROAD_W / 2 + 7);
  // Face the camera as it approaches, angled slightly towards the road
  const look = curve.getPointAt(Math.max(0, u - 0.03));
  group.lookAt(look.x, 0, look.z);

  const W = 10, H = 6.2;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, H + 0.4, 0.3), new THREE.MeshStandardMaterial({ color: "#151515", roughness: 0.5 }));
  frame.position.y = 4.4 + H / 2;
  group.add(frame);

  const isBike = window.BIKES.includes(v);
  const tex = await texLoader.loadAsync(isBike ? v.photo : v.img);
  tex.colorSpace = THREE.SRGBColorSpace;
  if (false) { // (bikes used to be cut-outs; every board now shows a photo)
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ color: v.colors[0] }));
    bg.position.set(0, frame.position.y, 0.16);
    group.add(bg);
    const ratio = tex.image.width / tex.image.height;
    const bw = Math.min(W * 0.92, H * 0.9 * ratio);
    const bike = new THREE.Mesh(new THREE.PlaneGeometry(bw, bw / ratio), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    bike.position.set(0, frame.position.y - 0.2, 0.18);
    group.add(bike);
  } else {
    // cover-fit the photo inside the board
    const ratio = tex.image.width / tex.image.height;
    if (ratio > W / H) { tex.repeat.set((W / H) / ratio, 1); tex.offset.x = (1 - tex.repeat.x) / 2; }
    else { tex.repeat.set(1, ratio / (W / H)); tex.offset.y = (1 - tex.repeat.y) / 2; }
    const photo = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex }));
    photo.position.set(0, frame.position.y, 0.16);
    group.add(photo);
  }
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4 * (180 / 1024)), new THREE.MeshBasicMaterial({ map: await labelTex(v.name, v.brand) }));
  lbl.position.set(-W / 2 + 3.2, 4.4 - 0.1, 0.4);
  lbl.rotation.z = 0.03;
  group.add(lbl);

  const postGeo = new THREE.BoxGeometry(0.35, 4.6, 0.35);
  const postMat = new THREE.MeshStandardMaterial({ color: "#222" });
  [-W / 3, W / 3].forEach((x) => {
    const post = new THREE.Mesh(postGeo, postMat);
    post.position.set(x, 2.3, -0.1);
    group.add(post);
  });
  scene.add(group);
});

/* ---------- The line-up parked beside the road, each with a name tag ---------- */
const parked = [];
const blobTex = canvasTex(128, 64, (g, w, h) => {
  g.setTransform(1, 0, 0, 0.5, 0, 0);
  const r = g.createRadialGradient(w / 2, h, 4, w / 2, h, w / 2);
  r.addColorStop(0, "rgba(0,0,0,0.6)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, w, h * 2);
});
lineup.forEach(async (v, i) => {
  const u = 0.09 + (i / lineup.length) * 0.86; // a little after each billboard...
  const p = curve.getPointAt(u);
  const side = new THREE.Vector3().crossVectors(curve.getTangentAt(u), up).normalize().multiplyScalar(i % 2 ? -1 : 1); // ...on the other side
  const spot = new THREE.Group();
  spot.position.copy(p).addScaledVector(side, ROAD_W / 2 + 4.6);

  if (!v.model3d) return;
  const w = window.BIKES.includes(v) ? 2.2 : 4.6;
  const body = await loadVehicle(v, { lite: true });   // real 3D model with its own contact shadow
  const shade = new THREE.Group();
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6 * (180 / 1024)), new THREE.MeshBasicMaterial({ map: await labelTex(v.name, v.brand) }));
  tag.position.set(w * 0.22, 0.5, v.model3d.length / 2 + 0.25); // in front of the nose
  tag.rotation.z = 0.03;
  spot.add(shade, body, tag);
  scene.add(spot);
  parked.push(spot);
});

/* ---------- The car (chase-cam subject) ---------- */
let car = null;
const wheels = [];
const draco = new DRACOLoader();
draco.setDecoderPath("assets/vendor/three/draco/");
const gltfLoader = new GLTFLoader();
gltfLoader.setDRACOLoader(draco);
const buildCar = window.CARS.find((c) => c.build);
gltfLoader.load(buildCar.model, (gltf) => {
  car = gltf.scene.children[0];
  car.getObjectByName("body").material = paintMaterial("#d8410c");
  const detail = new THREE.MeshStandardMaterial({ color: "#222", metalness: 1, roughness: 0.4 });
  ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((n) => (car.getObjectByName(n).material = detail));
  car.getObjectByName("glass").material = new THREE.MeshPhysicalMaterial({ color: "#222", metalness: 0.3, roughness: 0, transmission: 0.4 });
  ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach((n) => wheels.push(car.getObjectByName(n)));
  const ao = texLoader.load(buildCar.modelShadow);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
    new THREE.MeshBasicMaterial({ map: ao, blending: THREE.MultiplyBlending, toneMapped: false, transparent: true, premultipliedAlpha: true })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.03;
  shadow.renderOrder = 2;
  car.add(shadow);
  scene.add(car);
});

/* ---------- Terrain switching ---------- */
const tabs = [...document.querySelectorAll(".ride-tabs button")];
tabs.forEach((b) =>
  b.addEventListener("click", () => {
    tabs.forEach((x) => x.classList.toggle("is-active", x === b));
    setPalette(PALETTES[b.dataset.terrain]);
  })
);
const tweenColor = (color, hex) => {
  const c = new THREE.Color(hex);
  gsap.to(color, { r: c.r, g: c.g, b: c.b, duration: 1.2, ease: "power2.inOut" });
};
function setPalette(p) {
  palette = p;
  // a quick dip to black hides the change of place
  gsap.fromTo(renderer.domElement, { opacity: 0.15 }, { opacity: 1, duration: 0.9, ease: "power2.out" });
  sky.material.map = skyMap(p); sky.rotation.y = p.turn;
  groundMat.map = groundMap(p); groundMat.color.set(p.tint).multiplyScalar(p.gain);
  scene.fog.color.set(p.fog); sun.color.set(p.sunColor);
  light(p).then((map) => { if (palette === p) scene.environment = map; });
  scene.environmentIntensity = p.light;
  tweenColor(archMat.color, p.arch);
  gsap.to(hemi, { intensity: p.hemi, duration: 1.2 });
  gsap.to(sun, { intensity: p.sun, duration: 1.2 });
  drawCurb(curbTex.image.getContext("2d"), curbTex.image.width, curbTex.image.height);
  curbTex.needsUpdate = true;
  ui.classList.toggle("is-dark", p.dark);
}

/* ---------- Scroll → progress (smoothed) ---------- */
let target = 0, progress = 0, distance = 0, speed = 0;
ScrollTrigger.create({
  trigger: ".ride-scroll",
  start: "top top",
  end: "bottom bottom",
  onUpdate: (s) => (target = s.progress),
});

const chapters = [...document.querySelectorAll(".ride-chapter")].map((el) => ({ el, from: +el.dataset.from, to: +el.dataset.to }));
const titleEl = document.querySelector(".ride-title");
const odo = document.querySelector("[data-odo]");
const kmh = document.querySelector("[data-kmh]");
const bar = document.querySelector(".ride-progress i");
const endCard = document.querySelector(".ride-end");
const TOTAL_KM = 42;

const fade = (x, a, b) => {
  const edge = 0.025;
  if (x < a || x > b) return 0;
  return Math.min(1, (x - a) / edge, (b - x) / edge);
};

/* ---------- Render loop ---------- */
const clock = new THREE.Clock();
const camPos = new THREE.Vector3();
const lookAt = new THREE.Vector3();
let wheelSpin = 0;

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const prev = progress;
  progress += (target - progress) * (1 - Math.exp(-dt * 3.2));
  const delta = progress - prev;
  speed += (Math.abs(delta) / Math.max(dt, 1e-4) - speed) * 0.1;

  const u = 0.004 + progress * 0.955;
  const carU = Math.min(u + 9 / LEN, 0.999);
  const p = curve.getPointAt(u);
  const ahead = curve.getPointAt(Math.min(u + 22 / LEN, 1));
  const tangent = curve.getTangentAt(u);
  const side = new THREE.Vector3().crossVectors(tangent, up).normalize();

  camPos.copy(p).addScaledVector(up, 2.6 + speed * 1.5).addScaledVector(side, Math.sin(clock.elapsedTime * 0.6) * 0.25);
  camera.position.lerp(camPos, 1 - Math.exp(-dt * 26)); // same feel at any frame rate
  lookAt.copy(ahead).addScaledVector(up, 0.9);
  camera.lookAt(lookAt);
  camera.fov = 58 + Math.min(speed * 60, 16);
  camera.updateProjectionMatrix();

  if (car) {
    const cp = curve.getPointAt(carU);
    car.position.copy(cp);
    car.lookAt(cp.clone().sub(curve.getTangentAt(carU))); // the model's nose points to -z
    wheelSpin -= delta * LEN * 1.6;
    wheels.forEach((w) => (w.rotation.x = wheelSpin));
  }

  // Parked vehicles turn to face you as you pass
  parked.forEach((s) => {   // each one turns slowly on its spot; far ones are not drawn
    s.visible = s.position.distanceToSquared(camera.position) < 150 * 150;
    s.children[1].rotation.y += dt * 0.5;
  });

  // HUD
  distance = progress * TOTAL_KM;
  odo.textContent = distance.toFixed(1);
  kmh.textContent = Math.round(Math.min(speed * 900, 320));
  bar.style.transform = `scaleY(${progress})`;
  titleEl.style.opacity = Math.max(0, 1 - progress / 0.06);
  titleEl.style.transform = `translateY(${-progress * 600}px)`;
  chapters.forEach((c) => {
    const o = fade(progress, c.from, c.to);
    c.el.style.opacity = o;
    c.el.style.transform = `translateY(${(1 - o) * 30}px)`;
  });
  const endO = Math.max(0, Math.min(1, (progress - 0.955) / 0.03));
  endCard.style.opacity = endO;
  endCard.classList.toggle("is-on", endO > 0.6);

  sky.position.copy(camera.position);
  if (!document.hidden) { renderer.render(scene, camera); keepSmooth(); }
  requestAnimationFrame(frame);
}

function resize() {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();
camera.position.copy(curve.getPointAt(0.004)).add(new THREE.Vector3(0, 30, 30));
frame();

window.DL.onReady(() => {
  gsap.from(".ride-title > *", { y: 60, opacity: 0, stagger: 0.1, duration: 1.1, ease: "power4.out" });
  gsap.from([".ride-odo", ".ride-tabs"], { opacity: 0, y: 20, duration: 0.8, delay: 0.4 });
});
