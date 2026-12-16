/* ==========================================================================
   Shared layout for every page:
   nav, footer, first-visit loader, page-transition curtain,
   custom cursor, Lenis smooth scroll and small text-split helpers.

   Page scripts wait for the intro to finish with:
     DL.onReady(() => { ...page animations... })
   ========================================================================== */
(function () {
  const BRAND = window.SITE.brand;
  const page = document.body.dataset.page || "";
  const html = document.documentElement;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  gsap.registerPlugin(ScrollTrigger);

  const LINKS = [
    { href: "index.html", label: "Home", id: "home" },
    { href: "bikes.html", label: "Bikes", id: "bikes" },
    { href: "cars.html", label: "Cars", id: "cars" },
    { href: "brands.html", label: "Brands", id: "brands" },
    { href: "build.html", label: "Build", id: "build" },
    { href: "ride.html", label: "Ride", id: "ride" },
  ];

  /* ---------- Nav ---------- */
  const nav = document.createElement("nav");
  nav.className = "nav";
  nav.setAttribute("aria-label", "Main");
  nav.innerHTML = `
    <a class="nav__logo" href="index.html">${BRAND}</a>
    <div class="nav__links">
      <span class="nav__pill" aria-hidden="true"></span>
      ${LINKS.map((l) => `<a class="nav__link${l.id === page ? " is-active" : ""}" href="${l.href}"${l.id === page ? ' aria-current="page"' : ""}>${l.label}</a>`).join("")}
    </div>
    <a class="nav__cta" href="contact.html" aria-label="Book a test ride" title="Book a test ride">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>
    </a>
    <button class="nav__burger" aria-label="Open menu" aria-expanded="false">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 8h16M4 16h16"/></svg>
    </button>`;
  document.body.prepend(nav);

  const menu = document.createElement("div");
  menu.className = "menu";
  // Extra pages that live in the menu and footer but not in the pill nav
  const MORE = [
    { href: "compare.html", label: "Compare", id: "compare" },
    { href: "finder.html", label: "Finder", id: "finder" },
  ];
  menu.innerHTML = [...LINKS, ...MORE, { href: "contact.html", label: "Contact", id: "contact" }]
    .map((l) => `<a href="${l.href}" class="${l.id === page ? "is-active" : ""}">${l.label}</a>`)
    .join("");
  document.body.appendChild(menu);
  const burger = nav.querySelector(".nav__burger");
  burger.addEventListener("click", () => {
    const open = menu.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
  });

  // Sliding pill behind the active / hovered link
  const pill = nav.querySelector(".nav__pill");
  const linkEls = [...nav.querySelectorAll(".nav__link")];
  const active = nav.querySelector(".nav__link.is-active");
  function movePill(el) {
    if (!el) { pill.style.opacity = 0; return; }
    pill.style.opacity = 1;
    pill.style.width = el.offsetWidth + "px";
    pill.style.transform = `translateX(${el.offsetLeft}px)`;
  }
  linkEls.forEach((el) => {
    el.addEventListener("mouseenter", () => { movePill(el); linkEls.forEach((l) => l.classList.toggle("is-active", l === el)); });
  });
  nav.querySelector(".nav__links").addEventListener("mouseleave", () => {
    movePill(active);
    linkEls.forEach((l) => l.classList.toggle("is-active", l === active));
  });
  requestAnimationFrame(() => movePill(active));
  document.fonts.ready.then(() => movePill(active)); // re-measure once the web font is in
  window.addEventListener("resize", () => movePill(active));

  /* ---------- Footer ---------- */
  const footer = document.querySelector("footer[data-footer]");
  if (footer) {
    footer.className = "footer";
    footer.innerHTML = `
      <div class="container">
        <div class="footer__grid">
          <div>
            <a class="nav__logo" href="index.html" style="font-size:34px">${BRAND}</a>
            <p class="muted" style="max-width:340px">${window.SITE.tagline}</p>
          </div>
          <div><h4>Explore</h4><ul>${[...LINKS, ...MORE].map((l) => `<li><a href="${l.href}">${l.label}</a></li>`).join("")}</ul></div>
          <div><h4>Showroom</h4><ul>
            <li>${window.SITE.address}</li>
            <li><a href="tel:${window.SITE.phone.replace(/\s/g, "")}">${window.SITE.phone}</a></li>
            <li><a href="mailto:${window.SITE.email}">${window.SITE.email}</a></li>
          </ul></div>
          <div><h4>Hours</h4><ul>${window.SITE.hours.map((h) => `<li>${h}</li>`).join("")}</ul></div>
        </div>
        <div class="footer__big" aria-hidden="true">${BRAND}</div>
        <div class="footer__base">
          <span>© ${new Date().getFullYear()} ${BRAND}. Specs are indicative, confirm with the manufacturer before purchase.</span>
          <a href="credits.html">Photo &amp; model credits</a>
        </div>
      </div>`;
  }

  /* ---------- Smooth scroll (Lenis) wired to ScrollTrigger ---------- */
  let lenis = null;
  if (window.Lenis && !reduce) {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // Hide the nav while scrolling down, show it when scrolling up
  let lastY = 0;
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate(self) {
      const y = self.scroll();
      nav.classList.toggle("is-hidden", y > 160 && y > lastY && !menu.classList.contains("is-open"));
      lastY = y;
    },
  });

  /* ---------- Ready queue ---------- */
  const readyFns = [];
  let isReady = false;
  function fireReady() {
    isReady = true;
    lenis && lenis.start();
    readyFns.splice(0).forEach((fn) => fn());
    ScrollTrigger.refresh();
  }

  /* ---------- Curtain (page transitions) ---------- */
  const curtain = document.createElement("div");
  curtain.className = "curtain";
  curtain.innerHTML = "<span></span>";
  document.body.appendChild(curtain);
  // GSAP reads the CSS translateY(100%) as pixels; clear it so yPercent alone moves the curtain
  gsap.set(curtain, { y: 0, yPercent: 100 });
  const label = curtain.querySelector("span");

  const firstVisit = html.classList.contains("first");
  const entering = html.classList.contains("entering");
  sessionStorage.setItem("dl-seen", "1");

  if (firstVisit) {
    runLoader();
  } else if (entering) {
    sessionStorage.removeItem("dl-nav");
    label.textContent = document.title.split("|")[0].trim();
    gsap.set(curtain, { yPercent: 0 });
    html.classList.remove("entering");
    lenis && lenis.stop();
    gsap.to(curtain, { yPercent: -100, duration: 0.9, ease: "power4.inOut", delay: 0.15, onStart: fireReady });
  } else {
    fireReady();
  }

  function runLoader() {
    lenis && lenis.stop();
    const loader = document.createElement("div");
    loader.className = "loader";
    loader.innerHTML = `
      <svg viewBox="0 0 520 120" aria-hidden="true"><path d="M0 70 H150 C170 70 175 60 185 60 S198 70 210 70 L228 70 L240 18 L256 108 L270 44 L280 70 H300 C312 70 316 62 326 62 S340 70 350 70 H520"/></svg>
      <div class="loader__brand">${BRAND} · Car &amp; Bike Showroom</div>
      <div class="loader__count">0</div>`;
    document.body.appendChild(loader);
    html.classList.remove("first");
    const path = loader.querySelector("path");
    const len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    const counter = { v: 0 };
    const pageLoaded = new Promise((r) => (document.readyState === "complete" ? r() : window.addEventListener("load", r, { once: true })));
    const tl = gsap.timeline();
    tl.to(path, { strokeDashoffset: 0, duration: 1.6, ease: "power2.inOut" }, 0)
      .to(counter, { v: 100, duration: 1.8, ease: "power2.out", onUpdate: () => (loader.querySelector(".loader__count").textContent = Math.round(counter.v)) }, 0);
    // Wait for the page to load, but never hold the visitor longer than ~3.5 s
    const loadedOrTimeout = Promise.race([pageLoaded, new Promise((r) => setTimeout(r, 3500))]);
    Promise.all([loadedOrTimeout, new Promise((r) => tl.eventCallback("onComplete", r))]).then(() => {
      gsap.timeline({ onComplete: () => loader.remove() })
        .to(path, { opacity: 0, duration: 0.3 })
        .to(loader, { yPercent: -100, duration: 1, ease: "power4.inOut" })
        .add(fireReady, "-=0.55");
    });
  }

  // Intercept internal links: curtain up, then navigate
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.href, location.href);
    if (a.target === "_blank" || url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) {
      if (url.hash) return;
      e.preventDefault();
      return;
    }
    e.preventDefault();
    menu.classList.remove("is-open");
    label.textContent = (a.dataset.label || a.textContent || "").trim().slice(0, 18) || BRAND;
    sessionStorage.setItem("dl-nav", "1");
    gsap.fromTo(curtain, { yPercent: 100 }, { yPercent: 0, duration: 0.7, ease: "power4.inOut", onComplete: () => (location.href = url.href) });
  });
  // Back/forward cache: make sure the curtain is not stuck over the page
  window.addEventListener("pageshow", (e) => { if (e.persisted) gsap.set(curtain, { yPercent: 100 }); });

  /* ---------- Cursor ---------- */
  if (finePointer && !reduce) {
    const ring = document.createElement("div");
    ring.className = "cursor";
    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    document.body.append(ring, dot);
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    window.addEventListener("pointermove", (e) => {
      gsap.set(dot, { x: e.clientX, y: e.clientY });
      rx(e.clientX);
      ry(e.clientY);
    });
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("a, button, [data-cursor], label, summary, select");
      ring.classList.toggle("is-hover", !!t);
      ring.textContent = (t && t.dataset.cursor) || "";
      ring.classList.toggle("has-label", !!ring.textContent); // filled only when it carries a word
    });
  }

  /* ---------- Helpers shared with page scripts ---------- */
  // Wrap every character (or word) inside el in a span, keeping nested tags like <em>.
  function split(el, type = "chars") {
    const out = [];
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          const parts = type === "words" ? n.textContent.split(/(\s+)/) : [...n.textContent];
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const s = document.createElement("span");
            s.className = type === "words" ? "word" : "ch";
            s.style.display = "inline-block";
            s.textContent = p;
            frag.appendChild(s);
            out.push(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") {
          walk(n);
        }
      });
    };
    walk(el);
    return out;
  }

  // Count a number up when it scrolls into view: <b data-count="420" data-suffix="+">
  function counters(scope = document) {
    scope.querySelectorAll("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count);
      const o = { v: 0 };
      gsap.to(o, {
        v: end,
        duration: 2,
        ease: "power3.out",
        scrollTrigger: { trigger: el, start: "top 92%" },
        onUpdate: () => (el.textContent = Math.round(o.v) + (el.dataset.suffix || "")),
      });
    });
  }

  window.DL = {
    lenis,
    reduce,
    finePointer,
    split,
    counters,
    onReady(fn) { isReady ? fn() : readyFns.push(fn); },
  };
})();
