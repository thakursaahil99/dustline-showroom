/* ==========================================================================
   CONTACT page — mouse-driven motion
   Spotlight reveals a colour photo under the cursor, magnetic buttons,
   animated form (floating labels, shake on error, check-mark on success),
   FAQ answers that slide open.
   ========================================================================== */
(function () {
  const S = window.SITE;
  const spot = document.querySelector(".spot");
  document.querySelectorAll(".spot img").forEach((img) => (img.src = S.scenes.contact.img));

  /* ---------- Spotlight: a circle of colour follows the cursor ---------- */
  const reveal = spot.querySelector(".spot__reveal");
  const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2, r: 0 };
  const follow = { x: pos.x, y: pos.y };
  gsap.ticker.add(() => {
    follow.x += (pos.x - follow.x) * 0.12;
    follow.y += (pos.y - follow.y) * 0.12;
    reveal.style.clipPath = `circle(${pos.r}px at ${follow.x}px ${follow.y}px)`;
  });
  const big = () => Math.min(window.innerWidth, 900) * 0.26;
  if (window.DL.finePointer) {
    spot.addEventListener("pointermove", (e) => {
      const r = spot.getBoundingClientRect();
      pos.x = e.clientX - r.left;
      pos.y = e.clientY - r.top;
    });
    spot.addEventListener("pointerenter", () => { gsap.to(pos, { r: big(), duration: 0.8, ease: "power3.out" }); gsap.to(".spot__hint", { opacity: 0 }); });
    spot.addEventListener("pointerleave", () => gsap.to(pos, { r: 0, duration: 0.6, ease: "power3.in" }));
  } else {
    // Touch screens: the spotlight wanders on its own
    gsap.to(pos, { r: big(), duration: 1, delay: 1 });
    gsap.to(".spot__hint", { opacity: 0, delay: 1 });
    const wander = () =>
      gsap.to(pos, {
        x: gsap.utils.random(0.2, 0.8) * window.innerWidth,
        y: gsap.utils.random(0.2, 0.6) * window.innerHeight,
        duration: 2.2,
        ease: "sine.inOut",
        onComplete: wander,
      });
    wander();
  }
  /* ---------- Magnetic elements ---------- */
  if (window.DL.finePointer) {
    document.querySelectorAll("[data-magnetic]").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.35);
        yTo((e.clientY - r.top - r.height / 2) * 0.35);
      });
      el.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
  }

  /* ---------- Form ---------- */
  const form = document.querySelector(".form");
  const select = form.querySelector("#vehicle");
  const fillVehicles = (type) => {
    const list = type === "bike" ? window.BIKES : window.CARS;
    select.innerHTML = `<option value="" disabled selected hidden></option>` + list.map((v) => `<option value="${v.id}">${v.brand} ${v.name}</option>`).join("");
    select.classList.remove("has-value");
  };
  const wanted = new URLSearchParams(location.search).get("vehicle");
  const startType = window.BIKES.some((b) => b.id === wanted) ? "bike" : "car";
  form.querySelector(`input[name="type"][value="${startType}"]`).checked = true;
  fillVehicles(startType);
  if (wanted && select.querySelector(`option[value="${wanted}"]`)) {
    select.value = wanted;
    select.classList.add("has-value");
  }
  form.querySelectorAll('input[name="type"]').forEach((r) => r.addEventListener("change", () => fillVehicles(r.value)));
  select.addEventListener("change", () => select.classList.toggle("has-value", !!select.value));

  const dateInput = form.querySelector("#date");
  dateInput.min = new Date().toISOString().slice(0, 10);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[required]").forEach((input) => {
      const field = input.closest(".field");
      const bad = !input.checkValidity();
      field.classList.toggle("is-invalid", bad);
      if (bad) {
        ok = false;
        gsap.fromTo(field, { x: -10 }, { x: 0, duration: 0.6, ease: "elastic.out(1, 0.3)" });
      }
    });
    if (!ok) {
      form.querySelector(".is-invalid input, .is-invalid select")?.focus();
      return;
    }
    // Front-end only: connect this to your backend, Formspree, EmailJS etc. to actually receive bookings.
    const success = form.querySelector(".success");
    const name = form.querySelector("#name").value.trim().split(" ")[0];
    success.querySelector("[data-who]").textContent = name;
    gsap.timeline()
      .to(form.querySelectorAll(".field, .type-pick, .btn"), { y: -20, opacity: 0, stagger: 0.04, duration: 0.4, ease: "power2.in" })
      .add(() => {
        form.querySelectorAll(".field, .type-pick, .btn").forEach((el) => (el.style.display = "none"));
        success.style.display = "flex";
      })
      .from(success, { y: 30, opacity: 0, duration: 0.6, ease: "power3.out" })
      .fromTo(success.querySelector("circle"), { strokeDasharray: 160, strokeDashoffset: 160 }, { strokeDashoffset: 0, duration: 0.7, ease: "power2.out" }, "-=0.2")
      .fromTo(success.querySelector("path"), { strokeDasharray: 40, strokeDashoffset: 40 }, { strokeDashoffset: 0, duration: 0.45, ease: "power2.out" }, "-=0.2");
  });
  form.querySelectorAll("input, select, textarea").forEach((i) =>
    i.addEventListener("input", () => i.closest(".field")?.classList.remove("is-invalid"))
  );

  /* ---------- FAQ: animate the answer height ---------- */
  document.querySelectorAll(".faq details").forEach((d) => {
    const summary = d.querySelector("summary");
    const answer = d.querySelector(".answer");
    summary.addEventListener("click", (e) => {
      e.preventDefault();
      if (d.open) {
        gsap.to(answer, { height: 0, duration: 0.5, ease: "power3.inOut", onComplete: () => (d.open = false) });
      } else {
        d.open = true;
        gsap.fromTo(answer, { height: 0 }, { height: "auto", duration: 0.6, ease: "power3.out" });
      }
    });
  });

  /* ---------- Entrance ---------- */
  const chars = window.DL.split(document.querySelector(".spot__text h1"));
  gsap.set(chars, { yPercent: 100, opacity: 0 });
  window.DL.onReady(() => {
    gsap.to(chars, { yPercent: 0, opacity: 1, stagger: { each: 0.04, from: "random" }, duration: 1, ease: "power4.out" });
    gsap.from(".spot__text p", { opacity: 0, y: 20, delay: 0.6, duration: 0.8 });
    gsap.from(".info-card", { x: -60, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: ".contact-grid", start: "top 80%" } });
    gsap.from(".form > *", { y: 40, opacity: 0, stagger: 0.06, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: ".form", start: "top 80%" } });
    gsap.from(".faq details", { y: 30, opacity: 0, stagger: 0.08, duration: 0.7, scrollTrigger: { trigger: ".faq", start: "top 85%" } });
  });
})();
