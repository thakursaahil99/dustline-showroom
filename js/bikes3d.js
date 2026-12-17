/* ==========================================================================
   BIKES page — the carousel's bikes are real 3D models.
   bikes.js keeps the text, colours and specs; it fires "bk:change" and
   this scene slides the bikes: the chosen one turns slowly in front,
   its neighbours wait further back on each side.
   ========================================================================== */
import * as THREE from "three";
import { loadVehicle, photoLight } from "./vehicle3d.js";
import { Q, adapt } from "./quality.js";

const bikes = window.BIKES;
const mount = document.querySelector(".bk-track");
const renderer = new THREE.WebGLRenderer({ antialias: Q.antialias, alpha: true });
const keepSmooth = adapt(renderer, { min: 0.8 });
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
mount.appendChild(renderer.domElement);
renderer.domElement.className = "bk-canvas";

const scene = new THREE.Scene();
photoLight(renderer, "studio").then((map) => { scene.environment = map; scene.environmentIntensity = 0.5; });   // a real photo studio
scene.add(new THREE.HemisphereLight("#ffffff", "#5a4a40", 0.15));
const key = new THREE.DirectionalLight("#ffffff", 1.4);
key.position.set(4, 8, 6);
scene.add(key);

const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
const holders = bikes.map(() => {
  const g = new THREE.Group();
  g.visible = false;
  g.rotation.y = -0.95;   // three-quarter view to start with
  scene.add(g);
  return g;
});
const loaded = new Set();
function ensure(i) {
  if (loaded.has(i)) return;
  loaded.add(i);
  loadVehicle(bikes[i], { lite: !Q.detail }).then((m) => holders[i].add(m)).catch((e) => console.warn("Bike model failed:", e));
}

let current = 0;
const n = bikes.length;
const wrap = (o) => (o > n / 2 ? o - n : o < -n / 2 ? o + n : o);
const small = () => window.innerWidth < 860;
function slot(offset) {
  const abs = Math.abs(offset);
  const spread = small() ? 2.9 : 3.9;
  return { x: offset * spread, z: abs ? -2.6 : 0, s: abs ? 0.72 : 1, show: abs <= 1 };
}
function layout(animate) {
  holders.forEach((g, i) => {
    const o = wrap(i - current);
    const t = slot(o);
    if (t.show) { ensure(i); g.visible = true; }
    const done = () => (g.visible = t.show);
    if (!animate) { g.position.set(t.x, 0, t.z); g.scale.setScalar(t.s); done(); return; }
    gsap.to(g.position, { x: t.x, z: t.z, duration: 1.1, ease: "power3.inOut", overwrite: true, onComplete: done });
    gsap.to(g.scale, { x: t.s, y: t.s, z: t.s, duration: 1.1, ease: "power3.inOut", overwrite: true });
  });
  // prefetch the next pair so switching is instant
  ensure((current + 2) % n);
  ensure((current - 2 + n) % n);
}
window.addEventListener("bk:change", (e) => {
  current = e.detail.index;
  layout(true);
  // the new bike swings round to show itself off
  gsap.fromTo(holders[current].rotation, { y: holders[current].rotation.y - e.detail.dir * 1.2 }, { y: holders[current].rotation.y, duration: 1.4, ease: "power3.out" });
});
layout(false);

function resize() {
  const w = mount.clientWidth, h = mount.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // keep the bike a similar size on any screen
  camera.position.set(0, small() ? 1.6 : 1.25, small() ? 9 : 6.1);
  camera.lookAt(0, small() ? 0.55 : 0.75, 0);
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", () => { resize(); layout(false); });
resize();

const clock = new THREE.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  holders.forEach((g, i) => g.visible && (g.rotation.y += dt * (i === current ? 0.35 : 0.15)));
  renderer.render(scene, camera);
  keepSmooth();
});
