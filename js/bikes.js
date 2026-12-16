/* ==========================================================================
   BIKES page — colour-morph carousel
   Neighbouring bikes wait blurred at the edges; switching slides them in,
   morphs the background gradient and ticks the spec numbers over.
   Arrows, dots, keyboard ← → and drag/swipe all work.
   ========================================================================== */
(function () {
  const bikes = window.BIKES;
  const stage = document.querySelector(".bk-stage");
  const track = document.querySelector(".bk-track");
  const dotsEl = document.querySelector(".bk-dots");
  const specsEl = document.querySelector(".bk-specs__grid");
  const brandEl = document.querySelector(".bk-meta__brand");
  const nameEl = document.querySelector(".bk-meta__name");
  const idxEl = document.querySelector(".bk-index span");
  const word = document.querySelector(".bk-word");
  const chars = window.DL.split(word);
  let current = 0;
  let busy = false;

  const ICONS = {
    engine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 10h3l2-3h6l2 3h3v8H4z"/><path d="M8 14h8"/></svg>',
    power: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></svg>',
    torque: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><path d="M12 12 16 8"/></svg>',
    weight: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M6 8h12l2 12H4z"/><circle cx="12" cy="5" r="2"/></svg>',
    top: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 18a8 8 0 1 1 16 0"/><path d="m12 18 4-6"/></svg>',
  };
  const KEYS = ["engine", "power", "torque", "weight", "top"];

  /* ---------- Build the DOM ---------- */
  const els = bikes.map((b) => {
    const el = document.createElement("div");
    el.className = "bk-bike";
    el.innerHTML = `<img src="${b.cutout}" alt="${b.brand} ${b.name}" draggable="false" />`;
    track.appendChild(el);
    return el;
  });
  dotsEl.innerHTML = bikes.map((b, i) => `<button aria-label="Show ${b.name}"></button>`).join("");
  const dots = [...dotsEl.children];
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  specsEl.innerHTML = KEYS.map(
    (k) => `<div class="bk-spec">${ICONS[k]}<div><small>${window.SPEC_LABELS[k]}</small><b data-spec="${k}"></b></div></div>`
  ).join("");
  document.querySelector(".bk-index small").textContent = " / " + String(bikes.length).padStart(2, "0");

  /* ---------- Layout for each bike relative to the current one ---------- */
  function slot(offset) {
    const n = bikes.length;
    // wrap so the carousel is endless
    if (offset > n / 2) offset -= n;
    if (offset < -n / 2) offset += n;
    const abs = Math.abs(offset);
    const vw = window.innerWidth;
    const spread = vw < 860 ? 0.78 : 0.5;
    return {
      x: offset * vw * spread,
      yPercent: -50 + (abs ? 6 : 0),
      xPercent: -50,
      scale: abs === 0 ? 1 : 0.55,
      opacity: abs > 1 ? 0 : 1,
      filter: `blur(${abs === 0 ? 0 : 7}px)`,
      zIndex: abs === 0 ? 3 : 1,
    };
  }

  function layout(animate, dir) {
    els.forEach((el, i) => {
      const s = slot(i - current);
      if (!animate) { gsap.set(el, s); return; }
      const isIn = i === current;
      gsap.to(el, { ...s, duration: 1.1, ease: "power3.inOut", overwrite: true });
      // a little lean on the incoming bike, as if it rolled in
      if (isIn) gsap.fromTo(el, { rotation: dir * -2.5 }, { rotation: 0, duration: 1.3, ease: "elastic.out(1, 0.6)", delay: 0.5 });
    });
  }

  /* ---------- Spec values: numbers tick from old to new ---------- */
  function setSpecs(b, animate) {
    KEYS.forEach((k) => {
      const el = specsEl.querySelector(`[data-spec="${k}"]`);
      const next = b.specs[k];
      const m = next.match(/^([\d,.]+)(.*)$/);
      const prevNum = parseFloat((el.textContent || "0").replace(/,/g, "")) || 0;
      if (!animate || !m) { el.textContent = next; return; }
      const end = parseFloat(m[1].replace(/,/g, ""));
      const decimals = (m[1].split(".")[1] || "").length;
      const o = { v: prevNum };
      gsap.to(o, {
        v: end,
        duration: 0.9,
        ease: "power2.out",
        onUpdate: () => (el.textContent = o.v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + m[2]),
        onComplete: () => (el.textContent = next),
      });
    });
  }

  function setText(b, animate) {
    const apply = () => {
      brandEl.textContent = `${b.brand} · ${b.type}`;
      nameEl.textContent = b.name;
      idxEl.textContent = String(current + 1).padStart(2, "0");
    };
    if (!animate) return apply();
    gsap.timeline()
      .to([brandEl, nameEl, idxEl], { yPercent: -60, opacity: 0, duration: 0.3, stagger: 0.04, ease: "power2.in" })
      .add(apply)
      .fromTo([brandEl, nameEl, idxEl], { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: "power3.out" });
  }

  function setColors(b, animate) {
    const vars = { "--bk-top": b.colors[0], "--bk-bottom": b.colors[1] };
    animate ? gsap.to(stage, { ...vars, duration: 1.1, ease: "power2.inOut" }) : gsap.set(stage, vars);
  }

  function go(i, dir) {
    if (busy || i === current) return;
    busy = true;
    const n = bikes.length;
    dir = dir || (((i - current + n) % n) <= n / 2 ? 1 : -1);
    current = (i + n) % n;
    const b = bikes[current];
    layout(true, dir);
    setColors(b, true);
    setSpecs(b, true);
    setText(b, true);
    dots.forEach((d, k) => d.classList.toggle("is-active", k === current));
    // The big word does a quick wave
    gsap.fromTo(chars, { yPercent: 0 }, { yPercent: -12, duration: 0.25, stagger: { each: 0.04, from: dir > 0 ? "start" : "end" }, yoyo: true, repeat: 1, ease: "power2.out" });
    setTimeout(() => (busy = false), 750);
  }
  const next = () => go((current + 1) % bikes.length, 1);
  const prev = () => go((current - 1 + bikes.length) % bikes.length, -1);

  document.querySelector(".bk-arrow--next").addEventListener("click", next);
  document.querySelector(".bk-arrow--prev").addEventListener("click", prev);
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  // Drag / swipe
  let startX = null;
  stage.addEventListener("pointerdown", (e) => { if (!e.target.closest("button, a")) startX = e.clientX; });
  window.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 60) (dx < 0 ? next : prev)();
  });

  /* ---------- Initial state ---------- */
  const first = bikes[0];
  setColors(first, false);
  setSpecs(first, false);
  setText(first, false);
  dots[0].classList.add("is-active");
  layout(false);
  window.addEventListener("resize", () => layout(false));

  /* ---------- Line-up grid + comparison table ---------- */
  const list = document.querySelector(".bk-list");
  list.innerHTML = bikes
    .map(
      (b, i) => `<article class="bk-card" style="--c1:${b.colors[0]};--c2:${b.colors[1]}" data-i="${i}" data-cursor="View">
        <small>${b.brand} · ${b.year}</small>
        <img src="${b.cutout}" alt="${b.brand} ${b.name}" loading="lazy" />
        <h3>${b.name}</h3>
        <p class="muted" style="margin:6px 0 0;font-size:14px">${b.blurb}</p>
      </article>`
    )
    .join("");
  list.querySelectorAll(".bk-card").forEach((c) =>
    c.addEventListener("click", () => {
      const i = +c.dataset.i;
      (window.DL.lenis ? window.DL.lenis.scrollTo(0, { duration: 1.2 }) : window.scrollTo({ top: 0, behavior: "smooth" }));
      setTimeout(() => go(i), 500);
    })
  );

  document.querySelector(".specs-table tbody").innerHTML = bikes
    .map((b) => `<tr><td><b>${b.brand} ${b.name}</b></td>${KEYS.map((k) => `<td>${b.specs[k]}</td>`).join("")}</tr>`)
    .join("");
  document.querySelector(".specs-table thead tr").innerHTML = `<th>Model</th>${KEYS.map((k) => `<th>${window.SPEC_LABELS[k]}</th>`).join("")}`;

  /* ---------- Entrance + scroll reveals ---------- */
  gsap.set(chars, { yPercent: 110, opacity: 0 });
  gsap.set(els[current], { y: 120, opacity: 0 });
  window.DL.onReady(() => {
    gsap.timeline()
      .to(chars, { yPercent: 0, opacity: 1, duration: 1.1, stagger: 0.05, ease: "power4.out" })
      .to(els[current], { y: 0, opacity: 1, duration: 1.2, ease: "power3.out" }, 0.3)
      .from(".bk-specs", { y: 80, opacity: 0, duration: 0.9, ease: "power3.out" }, 0.6)
      .from([".bk-arrow", ".bk-dots"], { opacity: 0, duration: 0.6, stagger: 0.05 }, 0.9);

    gsap.from(".bk-card", { y: 80, opacity: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: ".bk-list", start: "top 80%" } });
    gsap.from(".specs-table tbody tr", { x: -40, opacity: 0, duration: 0.6, stagger: 0.06, scrollTrigger: { trigger: ".specs-table", start: "top 85%" } });
    // Parallax: the big word drifts slower than the page as you scroll away
    gsap.to(word, { yPercent: 40, ease: "none", scrollTrigger: { trigger: stage, start: "top top", end: "bottom top", scrub: true } });
  });
})();
