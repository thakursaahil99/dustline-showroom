/* ==========================================================================
   CARS page — line-up that drives in (click a car to bring it forward),
   pinned horizontal scroll, Flip-animated filters, 3D tilt cards
   ========================================================================== */
(function () {
  gsap.registerPlugin(Flip);
  const cars = window.CARS;
  const linkFor = (c) => (c.build ? "build.html" : `contact.html?vehicle=${c.id}`);
  const ctaFor = (c) => (c.build ? "Build it in 3D" : "Book a test drive");

  /* ---------- Line-up: cars drive in, click one to bring it forward ---------- */
  // Five cars stand in the line-up (drawn in 3D by cars3d.js); the rest are further down
  const luList = (window.LINEUP_CARS = cars.filter((c) => c.model3d).slice(0, 5));
  const lineup = document.querySelector(".lineup");
  const luCars = document.querySelector(".lineup__cars");
  const luPanel = document.querySelector(".lineup__panel");
  const luNav = document.querySelector(".lineup__nav");
  luCars.innerHTML = luList
    .map(
      (c) => `<button class="lu-car" data-cursor="View" aria-label="View ${c.brand} ${c.name}">
        <span class="lu-car__body">
          <img src="${c.cutout}" alt="" draggable="false" />
          <img class="lu-car__reflect" src="${c.cutout}" alt="" aria-hidden="true" draggable="false" />
        </span>
        <span class="lu-car__name"><b>${c.name}</b><small>${c.brand}</small></span>
      </button>`
    )
    .join("");
  const luEls = [...luCars.children];
  let picked = -1;
  let arrived = false;

  // Where the chosen car stops, measured from its own spot in the row
  function frontSpot(el) {
    const W = lineup.clientWidth, H = lineup.clientHeight, small = W <= 860;
    const img = el.querySelector("img");
    const scale = Math.min((W * (small ? 0.86 : 0.5)) / img.offsetWidth, (H * (small ? 0.34 : 0.52)) / img.offsetHeight);
    return {
      x: W * (small ? 0.5 : 0.33) - (el.offsetLeft + el.offsetWidth / 2),
      y: H * (small ? 0.5 : 0.83) - (el.offsetTop + img.offsetHeight),
      scale,
    };
  }

  function pick(i) {
    if (!arrived) return;
    picked = i;
    const on = i >= 0;
    lineup.classList.toggle("is-picked", on);
    luEls.forEach((el, k) => {
      const body = el.querySelector(".lu-car__body");
      const isIt = k === i;
      const t = isIt ? { ...frontSpot(el), opacity: 1 } : { x: 0, y: 0, scale: on ? 0.9 : 1, opacity: on ? 0 : 1 };
      el.style.zIndex = isIt ? 3 : 1;
      el.style.pointerEvents = on ? "none" : "";
      el.tabIndex = on ? -1 : 0;
      gsap.to(body, { ...t, duration: isIt ? 1.1 : 0.7, ease: "power3.inOut", overwrite: "auto" });
      gsap.to(el.querySelector(".lu-car__name"), { opacity: on ? 0 : 1, duration: 0.4, overwrite: "auto" });
    });
    gsap.to(".lineup__head", { opacity: on ? 0 : 1, y: on ? -30 : 0, duration: 0.6, overwrite: "auto" });
    gsap.to(luNav, { autoAlpha: on ? 1 : 0, duration: 0.4, delay: on ? 0.5 : 0, overwrite: "auto" });
    gsap.killTweensOf([luPanel, ...luPanel.children]);
    if (!on) { gsap.to(luPanel, { autoAlpha: 0, duration: 0.3 }); return; }
    const c = luList[i];
    luPanel.innerHTML = `<p class="eyebrow">${c.brand} · ${c.categoryLabel}</p>
      <h2>${c.name}</h2>
      <p>${c.blurb}</p>
      <dl>${Object.entries(c.specs).map(([k, v]) => `<div><dt>${window.SPEC_LABELS[k]}</dt><dd>${v}</dd></div>`).join("")}</dl>
      <a class="btn" href="${linkFor(c)}">${ctaFor(c)} <span class="arrow">→</span></a>`;
    gsap.set(luPanel, { autoAlpha: 1 });
    gsap.fromTo(luPanel.children, { x: 60, opacity: 0 }, { x: 0, opacity: 1, duration: 0.7, stagger: 0.07, delay: 0.45, ease: "power3.out", clearProps: "transform" });
  }
  luEls.forEach((el, i) => el.addEventListener("click", () => pick(i)));
  luNav.addEventListener("click", (e) => {
    const what = e.target.closest("button")?.dataset.lu;
    if (what === "close") pick(-1);
    if (what === "next") pick((picked + 1) % luList.length);
    if (what === "prev") pick((picked - 1 + luList.length) % luList.length);
  });
  window.addEventListener("keydown", (e) => {
    if (picked < 0) return;
    if (e.key === "Escape") pick(-1);
    if (e.key === "ArrowRight") pick((picked + 1) % luList.length);
    if (e.key === "ArrowLeft") pick((picked - 1 + luList.length) % luList.length);
  });
  window.addEventListener("resize", () => { if (picked >= 0) gsap.set(luEls[picked].querySelector(".lu-car__body"), frontSpot(luEls[picked])); });

  // Parked off-screen until the intro is done; each car enters nose first
  const bodies = luEls.map((el) => el.querySelector(".lu-car__body"));
  const offstage = (i) => (luList[i].faces === "right" ? -1 : 1) * window.innerWidth * 1.15;
  bodies.forEach((b, i) => gsap.set(b, { x: offstage(i), transformOrigin: "50% 100%" }));
  gsap.set(".lu-car__name", { opacity: 0, y: 16 });
  gsap.set([luPanel, luNav], { autoAlpha: 0 });
  function driveIn() {
    const tl = gsap.timeline({ onComplete: () => (arrived = true) });
    tl.from(".lineup__wall i", { opacity: 0, duration: 0.08, repeat: 4, yoyo: true, stagger: 0.12, ease: "none", clearProps: "opacity" }, 0);
    bodies.forEach((b, i) => {
      const at = 0.2 + i * 0.16;
      tl.to(b, { x: 0, duration: 1.7, ease: "power3.out" }, at);
      // nose dips as it brakes, then settles
      tl.fromTo(b, { rotation: 0 }, { rotation: luList[i].faces === "right" ? 1.4 : -1.4, duration: 0.35, ease: "sine.inOut", yoyo: true, repeat: 1 }, at + 0.95);
    });
    tl.to(".lu-car__name", { opacity: 1, y: 0, duration: 0.6, stagger: 0.07, ease: "power3.out" }, 1.5);
  }

  /* ---------- Horizontal panels ---------- */
  const track = document.querySelector(".hscroll__track");
  track.innerHTML = cars
    .map(
      (c, i) => `<article class="hpanel">
        <div class="hpanel__num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</div>
        <div class="hpanel__info">
          <p class="eyebrow">${c.brand} · ${c.categoryLabel}</p>
          <h2>${c.name}</h2>
          <p>${c.blurb}</p>
          <div class="mini-specs">
            ${["engine", "power", "accel", "top"].map((k) => `<div><small>${window.SPEC_LABELS[k]}</small><b>${c.specs[k]}</b></div>`).join("")}
          </div>
          <a class="btn" href="${linkFor(c)}">${ctaFor(c)} <span class="arrow">→</span></a>
        </div>
        <div class="hpanel__img"><img src="${c.img}" alt="${c.brand} ${c.name}" /></div>
      </article>`
    )
    .join("");

  /* ---------- Filter grid ---------- */
  const grid = document.querySelector(".car-grid");
  grid.innerHTML = cars
    .map(
      (c) => `<a class="car-card" href="${linkFor(c)}" data-cat="${c.category}" data-cursor="${c.build ? "Build" : "Book"}">
        <div class="car-card__img"><img src="${c.img}" alt="${c.brand} ${c.name}" loading="lazy" /></div>
        <span class="tag">${c.categoryLabel}</span>
        <div class="car-card__body">
          <div><small>${c.brand}</small><h3>${c.name}</h3><small>${c.specs.power} · ${c.specs.accel}</small></div>
          <span class="go">→</span>
        </div>
        <span class="glare"></span>
      </a>`
    )
    .join("");

  const cats = [...new Set(cars.map((c) => c.category))];
  const filters = document.querySelector(".filters");
  filters.innerHTML =
    `<button class="chip is-active" data-f="all">All (${cars.length})</button>` +
    cats.map((k) => `<button class="chip" data-f="${k}">${cars.find((c) => c.category === k).categoryLabel}</button>`).join("");

  const cards = [...grid.children];
  filters.addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    filters.querySelectorAll(".chip").forEach((x) => x.classList.toggle("is-active", x === b));
    const f = b.dataset.f;
    const state = Flip.getState(cards);
    cards.forEach((c) => c.classList.toggle("is-hidden", f !== "all" && c.dataset.cat !== f));
    Flip.from(state, {
      duration: 0.75,
      ease: "power3.inOut",
      scale: true,
      absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.6 }),
      onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.85, duration: 0.5 }),
    });
  });

  /* ---------- 3D tilt + glare on cards (mouse only) ---------- */
  if (window.DL.finePointer && !window.DL.reduce) {
    cards.forEach((card) => {
      const rx = gsap.quickTo(card, "rotationX", { duration: 0.5, ease: "power3" });
      const ry = gsap.quickTo(card, "rotationY", { duration: 0.5, ease: "power3" });
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        ry((px - 0.5) * 14);
        rx((0.5 - py) * 12);
        card.style.setProperty("--gx", px * 100 + "%");
        card.style.setProperty("--gy", py * 100 + "%");
      });
      card.addEventListener("pointerleave", () => { rx(0); ry(0); });
    });
  }

  /* ---------- Animations once the intro is done ---------- */
  window.DL.onReady(() => {
    gsap.from(".lineup__head .line-mask > span", { yPercent: 110, duration: 1.2, ease: "power4.out" });
    gsap.from(".lineup__head p", { y: 20, opacity: 0, duration: 0.9, delay: 0.5 });
    driveIn();

    const mm = gsap.matchMedia();
    mm.add("(min-width: 0px)", () => {
      const dist = () => track.scrollWidth - window.innerWidth;
      const hTween = gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: {
          trigger: ".hscroll",
          pin: true,
          scrub: 1,
          end: () => "+=" + dist(),
          invalidateOnRefresh: true,
        },
      });
      gsap.to(".hscroll__progress i", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: ".hscroll", start: "top top", end: () => "+=" + dist(), scrub: true, invalidateOnRefresh: true },
      });
      // Inside the moving track: photo drifts against the motion, text rises in
      track.querySelectorAll(".hpanel").forEach((panel) => {
        gsap.fromTo(panel.querySelector(".hpanel__img img"), { xPercent: -7 }, {
          xPercent: 7,
          ease: "none",
          scrollTrigger: { trigger: panel, containerAnimation: hTween, start: "left right", end: "right left", scrub: true },
        });
        gsap.from(panel.querySelectorAll(".hpanel__info > *"), {
          y: 50,
          opacity: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: "power3.out",
          scrollTrigger: { trigger: panel, containerAnimation: hTween, start: "left 65%" },
        });
        gsap.from(panel.querySelector(".hpanel__num"), {
          xPercent: -40,
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: panel, containerAnimation: hTween, start: "left right", end: "left 30%", scrub: true },
        });
      });
    });

    gsap.from(".car-card", { y: 70, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: ".car-grid", start: "top 85%" } });
  });
})();
