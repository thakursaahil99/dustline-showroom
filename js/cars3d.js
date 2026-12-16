/* ==========================================================================
   CARS page — the line-up cars are 3D models.
   cars.js still runs the line-up (drive-in, click to bring a car forward,
   the panel). Each frame this scene reads where every car's box is on the
   page and draws its 3D model exactly there, so all of those animations
   carry over. The chosen car turns slowly so you can see all of it.
   ========================================================================== */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { loadVehicle } from "./vehicle3d.js";

const section = document.querySelector(".lineup");
const els = [...document.querySelectorAll(".lu-car")];
const list = window.LINEUP_CARS || [];
section.classList.add("is-3d");

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.domElement.className = "lu-canvas";
section.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.add(new THREE.HemisphereLight("#ffffff", "#40302a", 1.2));
const key = new THREE.DirectionalLight("#ffe2d0", 2.2);
key.position.set(300, 800, 600);
scene.add(key);

// Camera in page pixels: x to the right, y up (so the page's y is negative)
const camera = new THREE.OrthographicCamera(0, 1, 0, -1, -5000, 5000);

const cars = els.map((el, i) => {
  const holder = new THREE.Group();   // placed and scaled from the DOM box
  const tilt = new THREE.Group();     // looks down at the car a little
  const spin = new THREE.Group();     // turns the car
  tilt.rotation.x = 0.3;
  holder.add(tilt);
  tilt.add(spin);
  holder.visible = false;
  scene.add(holder);
  const v = list[i];
  const base = v && v.faces === "left" ? Math.PI - 0.6 : 0.6;
  spin.rotation.y = base;
  const item = { el, body: el.querySelector(".lu-car__body"), holder, spin, base, length: 4.6, ready: false };
  if (v) {
    loadVehicle(v, { shadow: false }).then((g) => {
      // lay every model lengthways along x first
      const size = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
      if (size.z > size.x) g.rotation.y = Math.PI / 2;
      spin.add(g);
      item.length = g.userData.length;
      item.ready = true;
    }).catch((e) => console.warn("Car model failed:", e));
  }
  return item;
});

function resize() {
  const w = section.clientWidth, h = section.clientHeight;
  renderer.setSize(w, h, false);
  camera.right = w;
  camera.bottom = -h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

const clock = new THREE.Clock();
let visible = true;
new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(section);
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (!visible) return;
  const s = section.getBoundingClientRect();
  cars.forEach((c, i) => {
    if (!c.ready) return;
    const r = c.body.getBoundingClientRect();
    const op = parseFloat(getComputedStyle(c.body).opacity);
    c.holder.visible = r.width > 0 && op > 0.35;
    if (!c.holder.visible) return;
    const k = r.width / (c.length * 1.08);
    c.holder.position.set(r.left - s.left + r.width / 2, -(r.bottom - s.top) + k * 0.25, i + (c.el.style.zIndex === "3" ? 50 : 0));
    c.holder.scale.setScalar(k);
    // the "brake dip" from cars.js, carried over
    c.holder.rotation.z = -THREE.MathUtils.degToRad(gsap.getProperty(c.body, "rotation") || 0);
    const chosen = section.classList.contains("is-picked") && c.el.style.zIndex === "3";
    if (chosen) c.spin.rotation.y += dt * 0.45;
    else {
      // ease back to the resting angle the short way round
      let d = (c.spin.rotation.y - c.base) % (Math.PI * 2);
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      c.spin.rotation.y = c.base + d * 0.92;
    }
  });
  renderer.render(scene, camera);
});
