/* ==========================================================================
   Matches the 3D quality to the device so it stays smooth.
   - the starting level comes from RAM, processor cores and screen type
   - while running, adapt() watches the frame time and lowers (or raises)
     the render resolution to hold a smooth rate
   ========================================================================== */
const mem = navigator.deviceMemory || 4;      // GB; browsers report 8 at most, iPhones report nothing
const cores = navigator.hardwareConcurrency || 4;
const touch = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 760;
const tier = mem <= 2 || cores <= 2 ? "low" : touch || mem <= 4 || cores <= 4 ? "mid" : "high";

export const Q = {
  tier, touch,
  ...{
    low:  { dpr: 0.9, mirror: 256, vehicles: 12, detail: false, loads: 1, antialias: false },
    mid:  { dpr: 1.25, mirror: 512, vehicles: 22, detail: !touch || mem >= 4, loads: 2, antialias: true },
    high: { dpr: 1.6, mirror: 1024, vehicles: 99, detail: true, loads: 3, antialias: true },
  }[tier],
};
Q.dpr = Math.min(window.devicePixelRatio || 1, Q.dpr);

/** Call the returned function once per drawn frame */
export function adapt(renderer, { min = 0.6, onChange } = {}) {
  let dpr = Q.dpr, last = 0, sum = 0, n = 0, good = 0;
  renderer.setPixelRatio(dpr);
  const set = (v) => { dpr = v; renderer.setPixelRatio(dpr); if (onChange) onChange(dpr); };
  return () => {
    const now = performance.now();
    const ms = now - last;
    last = now;
    if (ms > 250) return;                       // tab was hidden, or something was loading
    sum += ms;
    if (++n < 45) return;
    const avg = sum / n;
    sum = n = 0;
    if (avg > 23 && dpr > min) { good = 0; set(Math.max(min, dpr * 0.82)); }
    else if (avg < 17.5 && dpr < Q.dpr && ++good > 5) { good = 0; set(Math.min(Q.dpr, dpr * 1.12)); }
  };
}
