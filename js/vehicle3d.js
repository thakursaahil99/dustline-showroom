/* ==========================================================================
   Shared 3D vehicle loader (three.js)
   loadVehicle(v) gives back a ready-to-place Object3D for a car or bike
   from data.js: scaled to a real length, centred, standing on y = 0,
   with its paint changed to v.model3d.paint.

   The Ferrari model has named parts (body, rims, glass); every other model
   is low-poly, so "paint" there means its strongly coloured materials.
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
  if (!cache.has(file)) cache.set(file, loader.loadAsync(file).then((g) => g.scene));
  return cache.get(file).then((s) => s.clone(true));
}

const hsl = {};
function isPaint(color) {
  color.getHSL(hsl);
  return hsl.s > 0.3 && hsl.l > 0.12 && hsl.l < 0.85;
}

function paintFerrari(model, paint) {
  const body = model.getObjectByName("body");
  if (!body) return false;
  body.material = new THREE.MeshPhysicalMaterial({ color: paint, metalness: 0.8, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 2 });
  const metal = new THREE.MeshStandardMaterial({ color: "#d0d0d0", metalness: 1, roughness: 0.3 });
  ["rim_fl", "rim_fr", "rim_rr", "rim_rl", "trim"].forEach((n) => model.getObjectByName(n) && (model.getObjectByName(n).material = metal));
  const glass = model.getObjectByName("glass");
  if (glass) glass.material = new THREE.MeshPhysicalMaterial({ color: "#0d0f12", metalness: 0.4, roughness: 0.05 });
  return true;
}

// Many low-poly models take their colours from a small palette texture.
// Repaint its strongly coloured pixels in the new paint, keeping their light and shade.
const repainted = new Map();
function repaintTexture(tex, paint) {
  const keyName = tex.uuid + paint;
  if (repainted.has(keyName)) return repainted.get(keyName);
  const img = tex.image;
  const w = img.width, h = img.height;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.drawImage(img, 0, 0);
  const data = g.getImageData(0, 0, w, h);
  const p = new THREE.Color(paint), ph = {}, px = new THREE.Color(), out = new THREE.Color();
  p.getHSL(ph);
  for (let i = 0; i < data.data.length; i += 4) {
    px.setRGB(data.data[i] / 255, data.data[i + 1] / 255, data.data[i + 2] / 255);
    px.getHSL(hsl);
    if (hsl.s < 0.3 || hsl.l < 0.12 || hsl.l > 0.88) continue;
    out.setHSL(ph.h, ph.s, THREE.MathUtils.clamp(ph.l + (hsl.l - 0.5) * 0.6, 0.04, 0.96));
    data.data[i] = out.r * 255; data.data[i + 1] = out.g * 255; data.data[i + 2] = out.b * 255;
  }
  g.putImageData(data, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.flipY = tex.flipY;
  t.colorSpace = tex.colorSpace;
  t.wrapS = tex.wrapS; t.wrapT = tex.wrapT;
  t.magFilter = tex.magFilter; t.minFilter = tex.minFilter;
  repainted.set(keyName, t);
  return t;
}

function paintLowPoly(model, paint) {
  const swapped = new Map();
  model.traverse((o) => {
    if (!o.isMesh) return;
    const list = Array.isArray(o.material) ? o.material : [o.material];
    const next = list.map((m) => {
      if (!m || !m.color) return m;
      if (!swapped.has(m)) {
        const c = m.clone();
        if (paint && m.map && m.map.image) {
          c.map = repaintTexture(m.map, paint);
          c.metalness = 0.45;
          c.roughness = 0.4;
        } else if (paint && isPaint(m.color)) {
          c.color = new THREE.Color(paint);
          c.metalness = 0.55;
          c.roughness = 0.32;
        } else if (c.roughness !== undefined && c.roughness > 0.8) {
          c.roughness = 0.6;
        }
        c.envMapIntensity = 1.5;
        swapped.set(m, c);
      }
      return swapped.get(m);
    });
    o.material = Array.isArray(o.material) ? next : next[0];
  });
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

/** A soft round shadow to sit under a vehicle so it doesn't look like it floats */
let shadowTex;
export function contactShadow(length, width) {
  if (!shadowTex) {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d");
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, "rgba(0,0,0,0.8)");
    r.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    shadowTex = new THREE.CanvasTexture(c);
  }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.01;
  m.scale.set(length * 1.2, width, 1);
  m.renderOrder = -1;
  return m;
}

/**
 * Load a vehicle from data.js (needs v.model3d = { file, paint, length? }).
 * Returns a Group: the model inside, standing on y = 0, facing +x or +z
 * depending on the source model (callers usually turn it anyway).
 */
export async function loadVehicle(v, { shadow = true } = {}) {
  const spec = v.model3d;
  const isBike = (window.BIKES || []).includes(v);
  const length = spec.length || (isBike ? 2.2 : 4.6);
  const model = await loadFile(spec.file);
  if (!paintFerrari(model, spec.paint)) paintLowPoly(model, spec.paint);
  const group = new THREE.Group();
  group.add(fit(model, length));
  if (shadow) group.add(contactShadow(length, isBike ? length * 0.42 : length * 0.62));
  group.userData.vehicle = v;
  group.userData.length = length;
  return group;
}
