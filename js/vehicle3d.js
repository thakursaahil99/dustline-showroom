/* ==========================================================================
   Shared 3D vehicle loader (three.js)
   loadVehicle(v) gives back a ready-to-place Object3D for a car or bike
   from data.js: real size, centred, standing on y = 0, nose towards +z.

   Pass { lite: true } where many vehicles are on screen at once.
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";

const draco = new DRACOLoader();
draco.setDecoderPath("assets/vendor/three/draco/");
const loader = new GLTFLoader();
loader.setDRACOLoader(draco);
const cache = new Map();

function loadFile(file) {
  if (!cache.has(file)) {
    cache.set(file, loader.loadAsync(file).then((g) => { tidy(g.scene); return g.scene; }));
  }
  return cache.get(file).then((s) => s.clone(true));
}

/** Optional: give vehicles stronger reflections than the rest of the scene. Call before loading. */
const env = { map: null, intensity: 1 };
export function reflect(map, intensity) { env.map = map; env.intensity = intensity; }
const shine = (m) => { if (env.map) { m.envMap = env.map; m.envMapIntensity = env.intensity; } return m; };

// See-through "transmission" glass needs an extra render pass for the whole scene: use plain glass
function tidy(scene) {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material;
    shine(m);
    if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.3); }
    if (m.transparent) m.depthWrite = false;
  });
}

/** The Ferrari has named parts, so it can be painted any colour */
function paintFerrari(model, paint) {
  const body = model.getObjectByName("body");
  if (!body) return;
  body.material = new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.6, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04 });
  const metal = new THREE.MeshStandardMaterial({ color: "#d0d0d0", metalness: 1, roughness: 0.3 });
  ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((n) => model.getObjectByName(n) && (model.getObjectByName(n).material = metal));
  const glass = model.getObjectByName("glass");
  if (glass) glass.material = new THREE.MeshPhysicalMaterial({ color: "#0d0f12", metalness: 0.4, roughness: 0.05 });
  [body.material, metal, glass && glass.material].forEach((m) => m && shine(m));
}

/** Scale to `length` (longest side on the ground), centre on x/z, stand on y = 0.
    The box is measured from the vertices (precise), so rotated parts don't make a model float. */
export function fit(object, length) {
  object.updateWorldMatrix(true, true);
  const size = new THREE.Box3().setFromObject(object, true).getSize(new THREE.Vector3());
  object.scale.multiplyScalar(length / Math.max(size.x, size.z));
  object.updateWorldMatrix(true, true);
  const box = new THREE.Box3().setFromObject(object, true);
  const c = box.getCenter(new THREE.Vector3());
  object.position.x -= c.x;
  object.position.z -= c.z;
  object.position.y -= box.min.y;
  return object;
}

/** A soft shadow that runs lengthways (z) under a vehicle so it sits on the ground */
let shadowTex;
export function contactShadow(length, width) {
  if (!shadowTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, "rgba(0,0,0,0.85)");
    r.addColorStop(0.6, "rgba(0,0,0,0.5)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.01;
  m.scale.set(width, length * 1.15, 1);
  m.renderOrder = -1;
  return m;
}

/**
 * Load a vehicle from data.js (v.model3d = { file, lite, length, paint? }).
 * Options: shadow (default true), lite (default false), paint (Ferrari only).
 */
export async function loadVehicle(v, { shadow = true, lite = false, paint } = {}) {
  const spec = v.model3d;
  const isBike = (window.BIKES || []).includes(v);
  const model = await loadFile((lite && spec.lite) || spec.file);
  const colour = paint || spec.paint;
  if (colour) paintFerrari(model, colour);
  const inner = new THREE.Group();
  inner.add(fit(model, spec.length));
  if (spec.flip) inner.rotation.y = Math.PI;
  const group = new THREE.Group();
  group.add(inner);
  if (shadow) group.add(contactShadow(spec.length, isBike ? 0.9 : 2.5));
  group.userData.vehicle = v;
  group.userData.length = spec.length;
  group.userData.lite = !!(lite && spec.lite);
  return group;
}
