/* ==========================================================================
   HOME page — cinematic scroll
   Pinned hero zooms into the showroom, manifesto words light up with the
   scroll, marquee speed follows scroll velocity, parallax cards.
   ========================================================================== */
(function () {
  const S = window.SITE;
  const all = [...window.CARS, ...window.BIKES];
  const byId = (id) => all.find((v) => v.id === id);

  /* ---------- Fill content from data.js ---------- */
  document.querySelector("[data-stat='cars']").dataset.count = window.MODELS.filter((m) => m.kind === "car").length;
  document.querySelector("[data-stat='bikes']").dataset.count = window.MODELS.filter((m) => m.kind === "bike").length;
  document.querySelector(".hero__media img").src = S.scenes.hero.img;
  document.querySelector("[data-total]").textContent = window.MODELS.length;
  document.querySelector("[data-choice='cars'] img").src = S.scenes.cars.img;
  document.querySelector("[data-choice='bikes'] img").src = S.scenes.bikes.img;
  document.querySelector("[data-choice='cars'] .choice__count").textContent = `${window.CARS.length} models in the showroom`;
  document.querySelector("[data-choice='bikes'] .choice__count").textContent = `${window.BIKES.length} models in the showroom`;

  document.querySelector(".marquee__track").innerHTML = Array(2)
    .fill(window.BRANDS.map((b) => `<a href="brand.html?id=${b.id}">${b.name}</a>`).join(""))
    .join("");

  document.querySelector(".featured").innerHTML = S.featured
    .map(byId)
    .map((v) => {
      const isBike = window.BIKES.includes(v);
      const href = v.build ? "build.html" : isBike ? "bikes.html" : "cars.html";
      const img = isBike ? v.photo : v.img;
      return `<a class="feat" href="${href}" data-cursor="View">
        <div class="feat__img"><img src="${img}" alt="${v.brand} ${v.name}" loading="lazy" /></div>
        <h3>${v.name}</h3>
        <p>${v.brand} · ${isBike ? v.specs.power : v.specs.power + " · " + v.specs.accel}</p>
      </a>`;
    })
    .join("");

  const titleChars = window.DL.split(document.querySelector(".hero__title"));
  const words = window.DL.split(document.querySelector(".manifesto p"), "words");
  const ctaChars = window.DL.split(document.querySelector(".cta-band h2"));

  gsap.set(titleChars, { yPercent: 110, opacity: 0 });
  gsap.set([".hero__bottom", ".scroll-hint"], { opacity: 0, y: 30 });

  window.DL.onReady(() => {
    /* Hero entrance */
    gsap.timeline()
      .fromTo(".hero__scene", { opacity: 0 }, { opacity: 1, duration: 1.6, ease: "power2.out" }, 0)
      .to(titleChars, { yPercent: 0, opacity: 1, stagger: 0.035, duration: 1.1, ease: "power4.out" }, 0.2)
      .to([".hero__bottom", ".scroll-hint"], { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out" }, 0.8);
    window.DL.counters(document.querySelector(".hero"));

    /* Pinned walk-in: the 3D camera (js/showroom.js) follows the scroll,
       the glass doors slide open, then it carries on to the turntable */
    const show = (window.SHOWROOM = window.SHOWROOM || { p: 0, doors: 0 });
    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: { trigger: ".hero", start: "top top", end: "+=420%", pin: true, scrub: 1.2 },
    })
      .to(show, { p: 1, duration: 4 }, 0)
      .to(show, { doors: 1, duration: 0.9, ease: "power2.inOut" }, 1.25)
      .to(".hero__title", { yPercent: -60, opacity: 0, duration: 0.6 }, 0)
      .to(".hero__ui", { opacity: 0, y: 40, duration: 0.5 }, 0)
      .to(".hero__media", { opacity: 0, duration: 0.4 }, 0.2)
      .fromTo(".hero__step--1", { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.35 }, 1.85)
      .to(".hero__step--1", { autoAlpha: 0, y: -50, duration: 0.3 }, 2.55)
      .fromTo(".hero__step--2", { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.4 }, 2.95)
      .to(".hero__step--2", { autoAlpha: 0, y: -40, duration: 0.3 }, 3.7)
      .to(".hero__fade", { opacity: 1, duration: 0.4, ease: "power2.in" }, 3.65);

    /* Manifesto: words light up one by one */
    gsap.to(words, {
      opacity: 1,
      stagger: 0.1,
      ease: "none",
      scrollTrigger: { trigger: ".manifesto", start: "top 75%", end: "bottom 60%", scrub: true },
    });

    /* Cars / Bikes split: images drift inside their frames */
    document.querySelectorAll(".choice").forEach((c, i) => {
      gsap.fromTo(c.querySelector("img"), { yPercent: -6 }, { yPercent: 6, ease: "none", scrollTrigger: { trigger: c, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.fromTo(c, { clipPath: "inset(100% 0% 0% 0% round 18px)" }, { clipPath: "inset(0% 0% 0% 0% round 18px)", duration: 1.3, delay: i * 0.12, ease: "power4.inOut", scrollTrigger: { trigger: ".split-choice", start: "top 80%" } });
    });

    /* Marquee: endless loop, speeds up and reverses with your scroll */
    const loop = gsap.to(".marquee__track", { xPercent: -50, duration: 28, ease: "none", repeat: -1 });
    let dir = 1;
    ScrollTrigger.create({
      onUpdate(self) {
        const v = self.getVelocity();
        if (v !== 0) dir = v > 0 ? 1 : -1;
        gsap.to(loop, { timeScale: dir * (1 + Math.min(Math.abs(v) / 300, 6)), duration: 0.3, overwrite: true });
        gsap.to(loop, { timeScale: dir, duration: 1.2, delay: 0.3, overwrite: false });
      },
    });

    /* Featured: parallax photos + staggered entrance */
    document.querySelectorAll(".feat").forEach((f, i) => {
      gsap.fromTo(f.querySelector("img"), { yPercent: -9 }, { yPercent: 9, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: true } });
      gsap.from(f, { y: 100, opacity: 0, duration: 1.1, delay: i * 0.1, ease: "power3.out", scrollTrigger: { trigger: ".featured", start: "top 80%" } });
    });

    /* CTA: letters scale up from the floor as it scrolls in */
    gsap.from(ctaChars, {
      yPercent: 100,
      scaleY: 2.2,
      opacity: 0,
      transformOrigin: "50% 100%",
      stagger: 0.03,
      ease: "power3.out",
      scrollTrigger: { trigger: ".cta-band", start: "top 85%", end: "top 35%", scrub: 1 },
    });

    document.querySelectorAll(".section-head").forEach((h) =>
      gsap.from(h.children, { y: 50, opacity: 0, stagger: 0.1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: h, start: "top 85%" } })
    );
  });
})();
