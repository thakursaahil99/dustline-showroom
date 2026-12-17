/* ==========================================================================
   Shared 3D vehicle loader (three.js)
   loadVehicle(v) gives back a ready-to-place Object3D for a car or bike
   from data.js: real size, centred, standing on y = 0, nose towards +z.

   What makes them look real:
   - photographed light: studioLight() lights a scene with an HDRI photo
   - baked shading: every model stores how hidden each point is (wheel arches,
     grilles, between engine parts) in its vertex colours
   - the soft floor shadow is worked out from the real shape of each vehicle
   - lacquer, chrome, rubber and glass finishes from looks.js

   Pass { lite: true } where many vehicles are on screen at once.
   ========================================================================== */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { FINISHES, LOOKS } from "./looks.js";

const draco = new DRACOLoader();
draco.setDecoderPath("assets/vendor/three/draco/");
const loader = new GLTFLoader();
loader.setDRACOLoader(draco);
const textures = new THREE.TextureLoader();
const cache = new Map();

function loadFile(file, id, length) {
  if (!cache.has(file)) {
    cache.set(file, loader.loadAsync(file).then((g) => { tidy(g.scene, id, file.includes("/lite/")); return new THREE.Group().add(fit(g.scene, length)); }));   // measured once, then cloned
  }
  return cache.get(file).then((s) => s.clone(true));
}

/** Light a scene with a photographed HDRI from assets/env (studio, desert, track, night, alpine, dusk) */
export async function photoLight(renderer, name) {
  const hdr = await new RGBELoader().loadAsync(`assets/env/${name}.hdr`);
  hdr.mapping = THREE.EquirectangularReflectionMapping;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromEquirectangular(hdr).texture;
  hdr.dispose(); pmrem.dispose();
  return map;
}

/* ---------- Baked shading ----------
   The vertex colour is how open each point is to the light, so use it to dim
   the light that arrives there (and its reflections), not to tint the paint. */
export function bakedShade(m) {
  if (!m.vertexColors || m.userData.shaded) return m;
  m.userData.shaded = true;
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader
      .replace("#include <color_fragment>", "")
      .replace("#include <aomap_fragment>", `#include <aomap_fragment>
        float open = clamp( vColor.r, 0.0, 1.0 );
        reflectedLight.indirectDiffuse *= open;
        reflectedLight.directDiffuse *= mix( 1.0, open, 0.6 );
        float specOpen = smoothstep( 0.05, 0.75, open );
        reflectedLight.indirectSpecular *= specOpen;
        reflectedLight.directSpecular *= specOpen;
        #ifdef USE_CLEARCOAT
          clearcoatSpecularIndirect *= specOpen;
          clearcoatSpecularDirect *= specOpen;
        #endif`);
  };
  m.customProgramCacheKey = () => "baked-shade";
  return m;
}

/* ---------- Finishes ---------- */
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
function refine(src, rules) {
  const rule = (rules || []).find(([name]) => src.name.includes(name));
  let m = src;
  if (rule && rule[1] !== "skip") {
    const finish = FINISHES[rule[1]];
    if (!src.isMeshPhysicalMaterial && (finish.clearcoat || finish.ior)) {
      m = new THREE.MeshPhysicalMaterial();
      THREE.MeshStandardMaterial.prototype.copy.call(m, src);
      m.defines = { STANDARD: "", PHYSICAL: "" };
    }
    const { color, ...rest } = finish;
    const metalRough = "roughness" in rest || "metalness" in rest;
    Object.assign(m, rest);
    if (metalRough && rule[1] !== "keepGloss") { m.roughnessMap = null; m.metalnessMap = null; }
    if (rule[2] || color) { m.color.set(rule[2] || color); if (rule[2]) m.map = null; }
    if (rule[1] === "glass") { m.map = null; m.depthWrite = false; }
    if (!finish.transparent && rule[1] !== "lacquer" && rule[1] !== "keepGloss") { m.transparent = false; m.opacity = 1; m.depthWrite = true; }
  } else {
    // see-through "transmission" glass needs an extra render pass for the whole scene: use plain glass
    if (m.transmission > 0) { m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity, 0.3); }
    if (m.transparent) {
      m.depthWrite = false;
      if (m.opacity < 0.97) { m.roughness = Math.min(m.roughness, 0.08); m.metalness = 0; m.roughnessMap = m.metalnessMap = null; }
    }
    // a "black metal" reflects nothing at all and looks like a hole: treat it as black plastic
    else if (m.metalness > 0.3 && lum(m.color) < 0.03 && !m.map) { m.metalness = 0; m.color.setScalar(Math.max(0.006, lum(m.color))); }
    if (m.metalness > 0.8) m.roughness = Math.max(m.roughness, 0.08);
  }
  return bakedShade(m);
}
// Every different mix of material features costs the graphics card a new shader, and building
// those is what makes a page stutter. So bring all materials down to a handful of kinds.
function simplify(m, light) {
  if (m.isMeshPhysicalMaterial && m.clearcoat < 0.05) {
    const s = new THREE.MeshStandardMaterial();
    THREE.MeshStandardMaterial.prototype.copy.call(s, m);
    s.defines = { STANDARD: "" };
    m = bakedShade(s);
  }
  if (m.isMeshPhysicalMaterial) {
    for (const k of ["sheen", "iridescence", "transmission", "anisotropy", "dispersion"]) m[k] = 0;
    m.clearcoatMap = m.clearcoatRoughnessMap = m.clearcoatNormalMap = m.specularColorMap = m.specularIntensityMap = null;
  }
  m.aoMap = m.lightMap = null;
  if (light) m.normalMap = null;
  if (light && !m.map) m.roughnessMap = m.metalnessMap = null;
  m.side = THREE.DoubleSide;
  if (m.alphaTest > 0) { m.alphaTest = 0; m.transparent = true; }
  return m;
}
function tidy(scene, id, light) {
  const done = new Map();
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (!done.has(o.material)) { const own = o.material; own.userData = {}; done.set(own, simplify(refine(own, LOOKS[id]), light)); }
    o.material = done.get(o.material);
    o.castShadow = !o.material.transparent;
    o.receiveShadow = true;
  });
}

/** Lacquered paint: metal flake with a clear coat on top */
export function paintMaterial(color, shaded) {
  const m = new THREE.MeshPhysicalMaterial({ color, ...FINISHES.paint, vertexColors: !!shaded });
  return bakedShade(m);
}
export const PART = {
  rims: ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"],
  wheels: ["wheel_fl", "wheel_fr", "wheel_rl", "wheel_rr"],
};

/** The Ferrari has named parts, so it can be painted any colour */
function paintFerrari(model, paint) {
  const body = model.getObjectByName("body");
  if (!body) return;
  const shaded = !!body.geometry.attributes.color;
  body.material = paintMaterial(paint, shaded);
  const metal = bakedShade(new THREE.MeshStandardMaterial({ ...FINISHES.alloy, vertexColors: shaded }));
  PART.rims.forEach((n) => model.getObjectByName(n) && (model.getObjectByName(n).material = metal));
  const glass = model.getObjectByName("glass");
  if (glass) glass.material = new THREE.MeshPhysicalMaterial({ ...FINISHES.glass, depthWrite: false });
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
  box.getSize(object.userData.size = new THREE.Vector3());
  return object;
}

/** The baked floor shadow of this vehicle (assets/models/real/shadow/<id>.webp) */
const SHADOW_MARGIN = 0.12;   // same as in the bake
export function floorShadow(id, size, opacity = 0.96) {
  const map = textures.load(`assets/models/real/shadow/${id}.webp`);
  const pad = 2 * SHADOW_MARGIN * Math.max(size.x, size.z);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size.x + pad, size.z + pad).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map, color: "#000", transparent: true, opacity, depthWrite: false, toneMapped: false })
  );
  m.position.y = 0.012;
  m.renderOrder = -1;
  return m;
}

/**
 * Load a vehicle from data.js (v.model3d = { file, lite, length, paint? }).
 * Options: shadow (default true), lite (default false), paint (Ferrari only).
 */
export async function loadVehicle(v, { shadow = true, lite = false, paint } = {}) {
  const spec = v.model3d;
  const holder = await loadFile((lite && spec.lite) || spec.file, v.id, spec.length);
  const model = holder.children[0];
  const colour = paint || spec.paint;
  if (colour) paintFerrari(model, colour);
  const inner = new THREE.Group();
  inner.add(holder);
  if (shadow) inner.add(floorShadow(v.id, new THREE.Vector3().copy(model.userData.size)));
  if (spec.flip) inner.rotation.y = Math.PI;
  const group = new THREE.Group();
  group.add(inner);
  group.userData.vehicle = v;
  group.userData.length = spec.length;
  group.userData.lite = !!(lite && spec.lite);
  return group;
}
