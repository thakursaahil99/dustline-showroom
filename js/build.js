/* ==========================================================================
   BUILD page — real-time WebGL configurator (three.js)
   Paint, rims, glass tint and scene lighting change live; drag to orbit;
   "Rev it" spins the wheels and shakes the camera.
   ========================================================================== */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const car = window.CARS.find((c) => c.build);
const stage = document.querySelector(".build__stage");
const root = document.querySelector(".build");
const loadingEl = document.querySelector(".build__loading");

/* ---------- Panel content from data.js ---------- */
document.querySelector("[data-car-brand]").textContent = car.brand;
document.querySelector("[data-car-name]").textContent = car.name;
document.querySelector(".build__num").textContent = car.badge;
document.querySelector(".build__num-reflect").textContent = car.badge;
document.querySelector(".spec-list").innerHTML = Object.entries(car.specs)
  .map(([k, v]) => `<div><span>${window.SPEC_LABELS[k]}</span><b>${v}</b></div>`)
  .join("");
document.querySelector("[data-quote]").href = `contact.html?vehicle=${car.id}`;

const PAINTS = [
  { name: "Rosso Corsa", hex: "#c40d0d" },
  { name: "Giallo Modena", hex: "#f2b705" },
  { name: "Dustline Orange", hex: "#ff5a1f" },
  { name: "Blu Pozzi", hex: "#1d3c8f" },
  { name: "Verde British", hex: "#18402a" },
  { name: "Bianco Avus", hex: "#efefea" },
  { name: "Nero Daytona", hex: "#0c0c0d" },
];
const RIMS = [
  { name: "Diamond Silver", hex: "#d6d6d6", rough: 0.25 },
  { name: "Gunmetal", hex: "#3b3c3f", rough: 0.35 },
  { name: "Satin Gold", hex: "#b8913a", rough: 0.3 },
];
const GLASS = [
  { name: "Clear", hex: "#ffffff", tint: 1 },
  { name: "Smoked", hex: "#20242a", tint: 0.35 },
];
// Scene lighting presets: CSS colours for the backdrop + renderer settings
const LIGHTS = {
  studio: { bg: "#d9d6d1", num: "#ffffff", floor: "rgba(0,0,0,0.10)", disc: "#c7c3bd", exposure: 0.9, key: "#ffffff", keyI: 1.2, rim: "#ffffff", rimI: 0.6, env: 1 },
  sunset: { bg: "#e7884b", num: "#f6c49b", floor: "rgba(80,20,0,0.25)", disc: "#b8653a", exposure: 1.0, key: "#ffb36b", keyI: 2.6, rim: "#ff6a3d", rimI: 1.6, env: 0.7 },
  night: { bg: "#0d1020", num: "#1b2140", floor: "rgba(0,0,0,0.5)", disc: "#151a30", exposure: 0.75, key: "#8fb1ff", keyI: 1.0, rim: "#ff5a1f", rimI: 3.2, env: 0.35 },
};

/* ---------- Renderer / scene ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.9;
renderer.setClearColor(0x000000, 0);
stage.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
camera.position.set(9, 4, 9);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = false;
controls.minDistance = 4.2;
controls.maxDistance = 10;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, 0.55, 0);
controls.autoRotateSpeed = 0.8;
controls.enabled = false;

const key = new THREE.DirectionalLight(0xffffff, 1.2);
key.position.set(5, 8, 4);
const rim = new THREE.DirectionalLight(0xffffff, 0.6);
rim.position.set(-6, 3, -6);
scene.add(key, rim);

// Turntable disc under the car
const disc = new THREE.Mesh(
  new THREE.CylinderGeometry(3.4, 3.4, 0.06, 96),
  // see-through, so the mirrored car underneath reads as a polished floor
  new THREE.MeshStandardMaterial({ color: "#c7c3bd", roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.74 })
);
disc.renderOrder = 1;
disc.position.y = -0.03;
scene.add(disc);
const ring = new THREE.Mesh(
  new THREE.TorusGeometry(3.42, 0.015, 8, 160),
  new THREE.MeshBasicMaterial({ color: "#ff5a1f" })
);
ring.rotation.x = Math.PI / 2;
ring.position.y = 0.005;
scene.add(ring);

/* ---------- Materials ---------- */
const bodyMat = new THREE.MeshPhysicalMaterial({ color: PAINTS[0].hex, metalness: 1, roughness: 0.45, clearcoat: 1, clearcoatRoughness: 0.03 });
const rimMat = new THREE.MeshStandardMaterial({ color: RIMS[0].hex, metalness: 1, roughness: RIMS[0].rough });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0.25, roughness: 0, transmission: 1 });

/* ---------- Floor reflection: an upside-down copy of the car under the disc ----------
   A stencil mask keeps the copy inside the disc. Colours follow the real car. */
const synced = [];
function addReflection(model) {
  const mask = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 96),
    new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, stencilWrite: true, stencilRef: 1, stencilZPass: THREE.ReplaceStencilOp })
  );
  mask.rotation.x = -Math.PI / 2;
  mask.renderOrder = -3;
  scene.add(mask);

  const copy = model.clone(true);
  const copies = new Map();
  copy.traverse((o) => {
    if (!o.isMesh) return;
    o.renderOrder = -2;
    if (!copies.has(o.material)) {
      const src = o.material;
      const m = src === glassMat ? new THREE.MeshStandardMaterial({ color: "#8d9298", roughness: 0.2, metalness: 0.4 }) : src.clone();
      m.stencilWrite = true;
      m.stencilRef = 1;
      m.stencilFunc = THREE.EqualStencilFunc;
      copies.set(src, m);
      if (src === bodyMat || src === rimMat) synced.push([src, m]);
    }
    o.material = copies.get(o.material);
  });
  ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach((n) => wheels.push(copy.getObjectByName(n)));
  const flip = new THREE.Group();
  flip.scale.y = -1;
  flip.add(copy);
  scene.add(flip);
}

/* ---------- Load the car ---------- */
const wheels = [];
let carModel = null;
const draco = new DRACOLoader();
draco.setDecoderPath("assets/vendor/three/draco/");
const loader = new GLTFLoader();
loader.setDRACOLoader(draco);

loader.load(
  car.model,
  (gltf) => {
    carModel = gltf.scene.children[0];
    carModel.getObjectByName("body").material = bodyMat;
    ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((n) => (carModel.getObjectByName(n).material = rimMat));
    carModel.getObjectByName("glass").material = glassMat;
    ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"].forEach((n) => wheels.push(carModel.getObjectByName(n)));

    addReflection(carModel);

    // Baked ambient-occlusion shadow that ships with the model
    const ao = new THREE.TextureLoader().load(car.modelShadow);
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4),
      new THREE.MeshBasicMaterial({ map: ao, blending: THREE.MultiplyBlending, toneMapped: false, transparent: true, premultipliedAlpha: true })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.renderOrder = 2;
    carModel.add(shadow);
    scene.add(carModel);

    loadingEl.remove();
    intro();
  },
  (e) => {
    if (e.total) loadingEl.textContent = `Loading ${Math.round((e.loaded / e.total) * 100)}%`;
  },
  () => (loadingEl.textContent = "Could not load the 3D model. Open the site through a local server (see README).")
);

/* ---------- Intro: camera flies in, badge number rises ---------- */
function intro() {
  window.DL.onReady(() => {
    const tl = gsap.timeline({ onComplete: () => { controls.enabled = true; startIdle(); } });
    tl.to(camera.position, { x: 4.6, y: 1.55, z: -5.2, duration: 2.4, ease: "power3.inOut", onUpdate: () => camera.lookAt(controls.target) })
      .from(".build__num .ch", { yPercent: 110, opacity: 0, stagger: 0.08, duration: 1, ease: "power4.out" }, 0.6)
      .from(".build__panel > *", { x: 40, opacity: 0, stagger: 0.06, duration: 0.8, ease: "power3.out" }, 0.4)
      .from(".build__hint", { y: 20, opacity: 0, duration: 0.6 }, 1.8);
  });
}
window.DL.split(document.querySelector(".build__num"));

// Auto-rotate after 4 s without interaction
let idleTimer;
function startIdle() {
  clearTimeout(idleTimer);
  controls.autoRotate = false;
  idleTimer = setTimeout(() => (controls.autoRotate = true), 4000);
}
controls.addEventListener("start", () => {
  startIdle();
  gsap.to(".build__hint", { opacity: 0, duration: 0.4 });
});

/* ---------- Option UI ---------- */
function swatchGroup(el, list, onPick, labelEl) {
  el.innerHTML = list
    .map((o, i) => `<button class="swatch${i === 0 ? " is-active" : ""}" style="--c:${o.hex}" aria-label="${o.name}" title="${o.name}"></button>`)
    .join("");
  labelEl.textContent = list[0].name;
  [...el.children].forEach((b, i) =>
    b.addEventListener("click", () => {
      [...el.children].forEach((x) => x.classList.toggle("is-active", x === b));
      labelEl.textContent = list[i].name;
      onPick(list[i]);
    })
  );
}
const tweenColor = (color, hex, d = 0.9) => {
  const c = new THREE.Color(hex);
  gsap.to(color, { r: c.r, g: c.g, b: c.b, duration: d, ease: "power2.out" });
};

swatchGroup(document.querySelector("[data-paint]"), PAINTS, (p) => tweenColor(bodyMat.color, p.hex), document.querySelector("[data-paint-name]"));
swatchGroup(document.querySelector("[data-rims]"), RIMS, (r) => { tweenColor(rimMat.color, r.hex); rimMat.roughness = r.rough; }, document.querySelector("[data-rims-name]"));
swatchGroup(document.querySelector("[data-glass]"), GLASS, (g) => { tweenColor(glassMat.color, g.hex); gsap.to(glassMat, { transmission: g.tint, duration: 0.6 }); }, document.querySelector("[data-glass-name]"));

// Segmented control for lighting
const seg = document.querySelector("[data-light]");
const thumb = seg.querySelector(".seg__thumb");
const segBtns = [...seg.querySelectorAll("button")];
thumb.style.width = `calc((100% - 8px) / ${segBtns.length})`;
segBtns.forEach((b, i) =>
  b.addEventListener("click", () => {
    segBtns.forEach((x) => x.classList.toggle("is-active", x === b));
    thumb.style.transform = `translateX(${i * 100}%)`;
    setLighting(b.dataset.value);
  })
);

function setLighting(name) {
  const L = LIGHTS[name];
  const d = 1.1;
  gsap.to(root, { "--scene-bg": L.bg, "--num-color": L.num, "--floor": L.floor, duration: d, ease: "power2.inOut" });
  gsap.to(renderer, { toneMappingExposure: L.exposure, duration: d });
  gsap.to(scene, { environmentIntensity: L.env, duration: d });
  tweenColor(key.color, L.key, d);
  tweenColor(rim.color, L.rim, d);
  tweenColor(disc.material.color, L.disc, d);
  gsap.to(key, { intensity: L.keyI, duration: d });
  gsap.to(rim, { intensity: L.rimI, duration: d });
  document.querySelector(".build__loading")?.style.setProperty("color", name === "night" ? "#ccc" : "#333");
}
scene.environmentIntensity = 1;

/* ---------- "Rev it": wheels spin up, camera shakes, then settle ---------- */
const spin = { speed: 0 };
document.querySelector("[data-rev]").addEventListener("click", () => {
  gsap.killTweensOf(spin);
  gsap.timeline()
    .to(spin, { speed: 22, duration: 0.6, ease: "power2.in" })
    .to(spin, { speed: 0, duration: 2.2, ease: "power3.out" });
  gsap.fromTo(stage, { x: -3 }, { x: 3, duration: 0.05, repeat: 13, yoyo: true, ease: "none", onComplete: () => gsap.set(stage, { x: 0 }) });
  gsap.fromTo(ring.material.color, { r: 1, g: 0.9, b: 0.4 }, { r: 1, g: 0.35, b: 0.12, duration: 1.4 });
});

/* ---------- Resize + render loop ---------- */
function resize() {
  const w = renderer.domElement.clientWidth || stage.clientWidth;
  const h = renderer.domElement.clientHeight || stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
let wheelAngle = 0;
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  wheelAngle -= spin.speed * dt;
  wheels.forEach((w) => (w.rotation.x = wheelAngle));
  synced.forEach(([from, to]) => { to.color.copy(from.color); to.roughness = from.roughness; });
  controls.update();
  renderer.render(scene, camera);
});
