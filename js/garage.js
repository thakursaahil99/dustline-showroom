/* ==========================================================================
   Garage pages, built from window.BRANDS / window.MODELS (js/catalog.js):
     brands.html   every maker, filter cars / bikes
     brand.html    ?id=<brand>  a maker's 2025 and 2026 line-up
     model.html    ?id=<model>  one machine: gauges, spec sheet, photo credit
     compare.html  ?ids=a,b,c   side by side, plus a simulated 400 m drag race
     finder.html   five questions, then the best matches
   The page is chosen by <body data-view="...">.
   Load order: data.js, catalog-photos.js, catalog.js, garage.js, layout.js
   (this file sets the tab title before layout.js reads it for the curtain;
   it builds the page on DOMContentLoaded, once layout.js has run).
   ========================================================================== */
(function () {
  const view = document.body.dataset.view;
  const q = new URLSearchParams(location.search);
  const B = window.BRANDS;
  const M = window.MODELS;
  const SPEC = window.SPEC;
  const modelById = (id) => M.find((m) => m.id === id);
  const brandById = (id) => B.find((b) => b.id === id);
  const SITE = window.SITE.brand;

  const brand = view === "brand" ? brandById(q.get("id")) || B[0] : null;
  const model = view === "model" ? modelById(q.get("id")) || M[0] : null;
  if (brand) document.title = `${brand.name} | ${SITE}`;
  if (model) document.title = `${model.full} | ${SITE}`;

  /* ---------- Small helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const kindLabel = (k, plural = true) => (k === "car" ? (plural ? "Cars" : "Car") : plural ? "Bikes" : "Bike");
  const reduce = () => window.DL && window.DL.reduce;

  const SIL = {
    car: `<svg viewBox="0 0 200 80" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true"><path d="M8 60 L12 46 Q18 39 40 36 L62 33 Q80 19 102 17 L128 17 Q147 19 162 33 L183 37 Q193 41 193 52 L192 60 M24 60 H36 M60 60 H144 M168 60 H182"/><path d="M70 33 L84 22 Q92 19 102 19 L104 33 Z M112 33 L113 19 L127 19 Q140 21 150 33 Z"/><circle cx="48" cy="60" r="12"/><circle cx="156" cy="60" r="12"/></svg>`,
    bike: `<svg viewBox="0 0 200 100" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><circle cx="44" cy="72" r="22"/><circle cx="158" cy="72" r="22"/><path d="M44 72 L78 46 L116 46 L158 72 M78 46 L96 72 L116 46 M116 46 L132 24 L148 22 M70 40 Q86 30 104 38 M58 46 L36 44 M132 24 L158 72"/></svg>`,
  };

  // A photo when we have one, otherwise a brand-coloured stand-in
  function pic(m, eager) {
    if (m.photo) return `<div class="pic"><img src="${m.photo}" alt="${esc(m.full)}" ${eager ? "" : 'loading="lazy"'} decoding="async" /></div>`;
    return `<div class="pic"><div class="pic__ph">${SIL[m.kind]}<b>${esc(m.name)}</b><small>Photo coming soon</small></div></div>`;
  }

  const LIC = { by: ["CC BY", "by"], "by-sa": ["CC BY-SA", "by-sa"], cc0: ["CC0", null], pdm: ["Public domain", null] };
  function creditHTML(m) {
    const c = m.credit;
    if (!c) return "No licensed photo of this model yet, so a drawing stands in.";
    const [name, slug] = LIC[c.license] || [c.license, null];
    const v = c.lv ? ` ${c.lv}` : "";
    const lic = slug
      ? `<a href="https://creativecommons.org/licenses/${slug}/${c.lv || "4.0"}/" target="_blank" rel="noopener">${name}${v}</a>`
      : c.license === "cc0"
        ? `<a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a>`
        : name;
    return `Photo: <a href="${esc(c.landing)}" target="_blank" rel="noopener">${esc(c.creator || "Wikimedia Commons contributor")}</a>, ${lic}, via Wikimedia Commons.`;
  }

  // Three headline numbers for a card
  function keySpecs(m) {
    const third = m.kind === "car"
      ? ["0–100", m.accel ? m.accel.toFixed(1) + " s" : "N/A"]
      : ["Weight", m.weight ? m.weight + " kg" : "N/A"];
    return [["Power", m.ps.toLocaleString("en-IN") + " PS"], ["Torque", m.nm.toLocaleString("en-IN") + " Nm"], third];
  }
  function card(m, extra = "") {
    return `<a class="mcard rv" href="model.html?id=${m.id}" data-label="${esc(m.name)}" style="--bc:${m.brand.color}" data-cursor="Open">
      <span class="mcard__year${m.year >= 2026 ? " is-new" : ""}">${m.year}</span>${m.electric ? '<span class="mcard__ev">Electric</span>' : ""}
      ${pic(m)}
      <div class="mcard__body">
        <span class="mcard__brand">${esc(m.brand.name)}</span>
        <h3>${esc(m.name)}</h3>
        <span class="mcard__type">${esc(m.body)} · ${esc(m.engine)}</span>
        ${extra}
        <div class="mcard__specs">${keySpecs(m).map(([k, v]) => `<div>${k}<b>${v}</b></div>`).join("")}</div>
      </div>
    </a>`;
  }

  function reveal(scope = document) {
    const els = $$(".rv", scope).filter((el) => !el.dataset.rv);
    els.forEach((el) => (el.dataset.rv = 1));
    if (reduce() || !els.length) return;
    gsap.set(els, { y: 60, autoAlpha: 0 });
    ScrollTrigger.batch(els, {
      start: "top 92%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, ease: "power3.out", stagger: 0.08, overwrite: true }),
    });
  }

  // Split a heading into words that rise from a mask
  // (walks text nodes, so nested spans such as .accent keep their styling)
  function words(el) {
    const out = [];
    const walk = (node) =>
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) return frag.append(" ");
            const w = document.createElement("span");
            const inner = document.createElement("span");
            w.className = "w";
            inner.textContent = p;
            w.append(inner);
            frag.append(w);
            out.push(inner);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== "BR") walk(n);
      });
    walk(el);
    return out;
  }

  const best = (kind, key, lower) => {
    const vals = M.filter((m) => m.kind === kind && m[key] != null);
    return vals.reduce((a, b) => (lower ? (b[key] < a[key] ? b : a) : b[key] > a[key] ? b : a));
  };
  const ptw = (m) => (m.weight ? Math.round((m.ps / m.weight) * 1000) : null); // PS per tonne

  /* ======================================================================
     brands.html
     ====================================================================== */
  function viewBrands() {
    $("[data-n-brands]").textContent = B.length;
    $("[data-n-models]").textContent = M.length;

    // Rows of brand names drifting behind the title, nudged by scroll speed
    const rows = $$(".g-row");
    rows.forEach((row, i) => {
      const shift = i * 8;
      const list = B.slice(shift).concat(B.slice(0, shift));
      const names = (i % 2 ? list.reverse() : list)
        .map((b) => `<span style="color:${b.color}">${esc(b.name)}</span>`)
        .join("");
      row.innerHTML = names + names;
    });
    if (!reduce()) {
      const loops = rows.map((row, i) =>
        gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 60 + i * 12, ease: "none", repeat: -1 })
      );
      ScrollTrigger.create({
        onUpdate: (self) => {
          const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 300, 8);
          loops.forEach((t) => gsap.to(t, { timeScale: boost, duration: 0.2, overwrite: true, onComplete: () => gsap.to(t, { timeScale: 1, duration: 1.2 }) }));
        },
      });
    }

    const grid = $(".bgrid");
    grid.innerHTML = B.map((b) => {
      const y25 = b.models.filter((m) => m.year === 2025).length;
      const y26 = b.models.filter((m) => m.year >= 2026).length;
      const fan = [...b.models].sort((a, c) => !!c.photo - !!a.photo || c.ps - a.ps).slice(0, 3);
      return `<a class="btile" href="brand.html?id=${b.id}" data-label="${esc(b.name)}" data-kind="${b.kind}" style="--bc:${b.color}" data-cursor="Open">
        <div class="btile__kind"><span>${kindLabel(b.kind)} · since ${b.since}</span><i></i></div>
        <div class="btile__fan">${fan.map((m) => pic(m)).join("")}</div>
        <h3>${esc(b.name)}</h3>
        <div class="btile__meta">${esc(b.from)}</div>
        <p class="btile__line">${esc(b.line)}</p>
        <div class="btile__foot"><span><b>${b.models.length} models</b>${y25 ? ` · 2025 ×${y25}` : ""}${y26 ? ` · 2026 ×${y26}` : ""}</span><span class="btile__go">→</span></div>
      </a>`;
    }).join("");

    const tabs = $$(".g-tabs button");
    tabs.forEach((t) =>
      t.addEventListener("click", () => {
        const k = t.dataset.kind;
        const tiles = $$(".btile", grid);
        const state = window.Flip && !reduce() ? Flip.getState(tiles) : null;
        tabs.forEach((x) => x.setAttribute("aria-pressed", x === t));
        tiles.forEach((el) => (el.style.display = k === "all" || el.dataset.kind === k ? "" : "none"));
        if (state) Flip.from(state, { duration: 0.7, ease: "power3.inOut", absolute: true, scale: true, onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.6 }), onLeave: (els) => gsap.to(els, { opacity: 0, scale: 0.8, duration: 0.4 }) });
        ScrollTrigger.refresh();
      })
    );

    words($(".g-hero h1"));
    DL.onReady(() => {
      if (reduce()) return;
      gsap.from(".g-hero h1 .w > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.06 });
      gsap.from(".g-hero .lead, .g-hero .eyebrow", { y: 30, autoAlpha: 0, duration: 1, delay: 0.3, stagger: 0.1 });
      gsap.from(".btile", { y: 80, autoAlpha: 0, rotate: () => gsap.utils.random(-3, 3), duration: 1, ease: "power3.out", stagger: { each: 0.05, from: "start" }, scrollTrigger: { trigger: ".bgrid", start: "top 85%" } });
    });
  }

  /* ======================================================================
     brand.html
     ====================================================================== */
  function viewBrand() {
    const b = brand;
    const root = $("[data-brand]");
    root.style.setProperty("--bc", b.color);
    const top = [...b.models].sort((a, c) => !!c.photo - !!a.photo || c.ps - a.ps)[0];
    const strongest = [...b.models].sort((a, c) => c.ps - a.ps)[0];
    const fastest = [...b.models].filter((m) => m.top).sort((a, c) => c.top - a.top)[0];
    const n26 = b.models.filter((m) => m.year >= 2026).length;
    root.innerHTML = `
      <section class="bhero">
        <div class="bhero__ghost" aria-hidden="true">${esc(b.name)} · ${esc(b.name)} · ${esc(b.name)}</div>
        <div class="bhero__pic">${pic(top, true)}</div>
        <div class="container bhero__in">
          <a class="g-back" href="brands.html">← All makers</a>
          <p class="eyebrow">${kindLabel(b.kind)} · ${esc(b.from)} · since ${b.since}</p>
          <h1>${esc(b.name)}</h1>
          <p class="bhero__line">${esc(b.line)}</p>
          <div class="bhero__stats">
            <div><b data-count="${b.models.length}">0</b><span>Models on the floor</span></div>
            ${n26 ? `<div><b data-count="${n26}">0</b><span>New for 2026</span></div>` : ""}
            <div><b data-count="${strongest.ps}">0</b><span>PS, ${esc(strongest.name)}</span></div>
            ${fastest ? `<div><b data-count="${fastest.top}">0</b><span>km/h, ${esc(fastest.name)}</span></div>` : ""}
          </div>
        </div>
      </section>
      <section class="hs">
        <div class="container hs__head">
          <h2>The 2025–26<br />line-up</h2>
          <p class="g-note">${b.models.length} models. Scroll sideways through the floor, or tap one for the full sheet.</p>
        </div>
        <div class="hs__track">${b.models.map((m) => card(m)).join("")}</div>
        <div class="hs__progress"><i></i></div>
      </section>
      <section class="section" style="padding-top:40px">
        <div class="container">
          <p class="eyebrow">Other ${kindLabel(b.kind).toLowerCase()} makers</p>
          <div class="chips" style="margin-top:20px">${B.filter((x) => x.kind === b.kind && x !== b).map((x) => `<a href="brand.html?id=${x.id}" style="--bc:${x.color}"><i></i>${esc(x.name)}</a>`).join("")}</div>
          <div class="actions" style="display:flex;gap:12px;flex-wrap:wrap;margin-top:50px">
            <a class="btn" href="compare.html?ids=${b.models.slice(0, 3).map((m) => m.id).join(",")}">Compare ${esc(b.name)} models <span class="arrow">→</span></a>
            <a class="btn btn--ghost" href="finder.html">Not sure? Take the quiz <span class="arrow">→</span></a>
          </div>
        </div>
      </section>`;

    DL.counters && DL.counters(root);
    const track = $(".hs__track");
    const mm = gsap.matchMedia();
    mm.add("(min-width: 761px)", () => {
      const dist = () => Math.max(0, track.scrollWidth - innerWidth);
      if (dist() < 40 || reduce()) return;
      gsap.to(track, {
        x: () => -dist(),
        ease: "none",
        scrollTrigger: { trigger: ".hs", start: "top top", end: () => "+=" + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true },
      });
      gsap.to(".hs__progress i", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".hs", start: "top top", end: () => "+=" + dist(), scrub: true } });
      gsap.from(".hs .mcard", { rotateY: -18, transformPerspective: 900, transformOrigin: "0% 50%", ease: "none", stagger: 0.1, scrollTrigger: { trigger: ".hs", start: "top top", end: () => "+=" + dist(), scrub: true } });
    });
    mm.add("(max-width: 760px)", () => reveal(track));

    DL.onReady(() => {
      if (reduce()) return;
      gsap.from(".bhero h1", { yPercent: 40, autoAlpha: 0, duration: 1.2, ease: "power4.out" });
      gsap.from(".bhero__pic", { clipPath: "inset(0 0 0 100%)", duration: 1.4, ease: "power4.inOut" });
      gsap.from(".bhero__line, .bhero__stats > div, .bhero .eyebrow, .g-back", { y: 30, autoAlpha: 0, duration: 0.9, stagger: 0.07, delay: 0.3 });
      gsap.to(".bhero__ghost", { xPercent: -30, ease: "none", scrollTrigger: { trigger: ".bhero", start: "top top", end: "bottom top", scrub: true } });
      gsap.to(".bhero__pic", { yPercent: 18, ease: "none", scrollTrigger: { trigger: ".bhero", start: "top top", end: "bottom top", scrub: true } });
    });
  }

  /* ======================================================================
     model.html
     ====================================================================== */
  function gaugeSVG() {
    const C = 2 * Math.PI * 80;
    const arc = C * 0.75;
    let ticks = "";
    for (let i = 0; i <= 10; i++) {
      const a = ((135 + i * 27) * Math.PI) / 180;
      const r1 = 92, r2 = i % 5 ? 97 : 101;
      ticks += `<line class="tick" x1="${100 + r1 * Math.cos(a)}" y1="${100 + r1 * Math.sin(a)}" x2="${100 + r2 * Math.cos(a)}" y2="${100 + r2 * Math.sin(a)}" stroke-width="2"/>`;
    }
    return `<svg viewBox="0 0 200 175" aria-hidden="true">${ticks}
      <circle class="track" cx="100" cy="100" r="80" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="${arc} ${C}" transform="rotate(135 100 100)"/>
      <circle class="fill" cx="100" cy="100" r="80" fill="none" stroke-width="12" stroke-linecap="round" stroke-dasharray="${arc} ${C}" stroke-dashoffset="${arc}" transform="rotate(135 100 100)"/></svg>`;
  }

  function viewModel() {
    const m = model;
    const b = m.brand;
    const root = $("[data-model]");
    root.style.setProperty("--bc", b.color);
    const kind = m.kind;
    const G = [
      { key: "ps", lab: "Power", unit: "PS", v: m.ps, ref: best(kind, "ps") },
      { key: "nm", lab: "Torque", unit: "Nm", v: m.nm, ref: best(kind, "nm") },
      { key: "top", lab: "Top speed", unit: "km/h", v: m.top, ref: best(kind, "top") },
      kind === "car"
        ? { key: "accel", lab: "0–100 km/h", unit: "s", v: m.accel, ref: best(kind, "accel", true), lower: true, dec: 1 }
        : { key: "ptw", lab: "Power to weight", unit: "PS/t", v: ptw(m), ref: M.filter((x) => x.kind === "bike" && x.weight).reduce((a, c) => (ptw(c) > ptw(a) ? c : a)), refV: (x) => ptw(x) },
    ];
    const rows = ["engine", "ps", "nm", kind === "car" ? "accel" : "weight", "top", "gearbox", "drive", "body", "year"];
    const fam = b.models;
    const idx = fam.indexOf(m);
    const prev = fam[(idx - 1 + fam.length) % fam.length];
    const next = fam[(idx + 1) % fam.length];
    const rivals = M.filter((x) => x.kind === kind && x !== m && x.brand !== b)
      .map((x) => ({ x, d: Math.abs(x.ps - m.ps) + (x.body === m.body ? 0 : 120) }))
      .sort((a, c) => a.d - c.d)
      .slice(0, 3)
      .map((r) => r.x);

    root.innerHTML = `
      <section class="mhero">
        <div class="mhero__pic">${pic(m, true)}</div>
        <div class="container">
          <a class="g-back" href="brand.html?id=${b.id}">← ${esc(b.name)} line-up</a>
          <div class="tags">${m.year >= 2026 ? '<span class="hot">New for 2026</span>' : `<span>${m.year}</span>`}${m.electric ? '<span class="ev">Electric</span>' : ""}<span>${esc(m.body)}</span><span>${esc(b.from)}</span></div>
          <p class="eyebrow">${esc(b.name)}</p>
          <h1>${esc(m.name)}</h1>
          <p class="mhero__blurb">${esc(m.blurb)}</p>
          <div class="actions">
            <a class="btn" href="contact.html">Book a test ${kind === "car" ? "drive" : "ride"} <span class="arrow">→</span></a>
            <a class="btn btn--ghost" href="compare.html?ids=${[m, ...rivals.slice(0, 2)].map((x) => x.id).join(",")}">Compare with rivals <span class="arrow">→</span></a>
          </div>
        </div>
      </section>
      <section class="section" style="padding-top:60px">
        <div class="container">
          <div class="section-head"><h2>By the<br />numbers</h2><p>Each dial is measured against the best ${kindLabel(kind, false).toLowerCase()} in the showroom on that figure.</p></div>
          <div class="gauges">${G.map((g) => {
            const refV = g.refV ? g.refV(g.ref) : g.ref[g.key];
            const frac = g.v == null ? 0 : g.lower ? refV / g.v : g.v / refV;
            return `<div class="gauge rv${g.v == null ? " is-na" : ""}" data-frac="${Math.min(1, frac)}" data-v="${g.v ?? ""}" data-dec="${g.dec || 0}">
              ${gaugeSVG()}
              <div class="gauge__val">${g.v == null ? "Not stated" : `<span>0</span><small>${g.unit}</small>`}</div>
              <div class="gauge__lab">${g.lab}</div>
              <div class="gauge__vs">${g.ref === m ? "Best in the showroom" : `Best: ${esc(g.ref.full)}`}</div>
            </div>`;
          }).join("")}</div>
        </div>
      </section>
      <section class="section" style="padding-top:0">
        <div class="container">
          <div class="section-head"><h2>Spec<br />sheet</h2><p>Manufacturer figures, mostly European or Indian spec. Output and weight vary by market, so confirm before you buy.</p></div>
          <dl class="sheet">${rows.map((k) => {
            const s = SPEC[k];
            const lab = typeof s.label === "function" ? s.label(m) : s.label;
            return `<div class="rv"><dt>${lab}</dt><dd>${esc(s.text(m))}</dd></div>`;
          }).join("")}${kind === "bike" && ptw(m) ? `<div class="rv"><dt>Power to weight</dt><dd>${ptw(m)} PS per tonne</dd></div>` : ""}</dl>
          <p class="credit-line">${creditHTML(m)}</p>
        </div>
      </section>
      ${rivals.length ? `<section class="section" style="padding-top:0"><div class="container">
        <div class="section-head"><h2>Closest<br />rivals</h2><p>Other ${kindLabel(kind).toLowerCase()} with similar power from different makers.</p></div>
        <div class="mgrid">${rivals.map((x) => card(x)).join("")}</div></div></section>` : ""}
      <section class="section" style="padding-top:0"><div class="container">
        <div class="pager">
          <a href="model.html?id=${prev.id}"><small>← Previous ${esc(b.name)}</small><b>${esc(prev.name)}</b></a>
          <a href="model.html?id=${next.id}"><small>Next ${esc(b.name)} →</small><b>${esc(next.name)}</b></a>
        </div>
      </div></section>`;

    reveal(root);
    // Dials fill and count up when they scroll in
    $$(".gauge", root).forEach((el) => {
      const fill = $(".fill", el);
      const arc = parseFloat(fill.getAttribute("stroke-dasharray"));
      const frac = +el.dataset.frac;
      const num = $(".gauge__val span", el);
      const v = +el.dataset.v;
      const dec = +el.dataset.dec;
      if (reduce()) {
        fill.setAttribute("stroke-dashoffset", arc * (1 - frac));
        if (num) num.textContent = v.toFixed(dec);
        return;
      }
      const o = { f: 0 };
      ScrollTrigger.create({
        trigger: el,
        start: "top 85%",
        once: true,
        onEnter: () =>
          gsap.to(o, {
            f: 1,
            duration: 1.8,
            delay: 0.15,
            ease: "back.out(1.6)", // the needle blips past and settles, like a rev counter
            onUpdate: () => {
              const t = Math.min(o.f, 1 / Math.max(frac, 0.01));
              fill.setAttribute("stroke-dashoffset", arc * (1 - frac * t));
              if (num) num.textContent = (v * Math.min(o.f, 1)).toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
            },
          }),
      });
    });

    DL.onReady(() => {
      if (reduce()) return;
      const w = words($(".mhero h1"));
      gsap.from(w, { yPercent: 110, duration: 1.2, ease: "power4.out", stagger: 0.08, delay: 0.1 });
      gsap.fromTo(".mhero__pic .pic", { clipPath: "inset(18% 12% 18% 12% round 30px)", scale: 1.15 }, { clipPath: "inset(0% 0% 0% 0% round 0px)", scale: 1, duration: 1.6, ease: "power4.inOut" });
      gsap.from(".mhero .tags span, .mhero .eyebrow, .mhero__blurb, .mhero .actions > *, .mhero .g-back", { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.05, delay: 0.5 });
      if ($(".mhero__pic img")) gsap.to(".mhero__pic .pic img", { yPercent: 12, scale: 1.08, ease: "none", scrollTrigger: { trigger: ".mhero", start: "top top", end: "bottom top", scrub: true } });
    });
  }

  /* ======================================================================
     compare.html (+ drag race)
     ====================================================================== */
  // Claimed figures where published; otherwise a rough estimate, flagged
  function perf(m) {
    let est = false;
    let t100 = m.accel;
    let vmax = m.top;
    if (!t100) {
      est = true;
      if (m.kind === "bike") t100 = 2.2 + 0.85 / (m.ps / (m.weight || 200));
      else t100 = 1.5 + 780 / ((m.ps / (/4x4|SUV/.test(m.body) ? 2100 : 1700)) * 1000);
    }
    if (!vmax) {
      est = true;
      vmax = m.kind === "bike" ? Math.min(299, 28 * Math.pow(m.ps, 0.45)) : Math.min(300, 120 + 0.28 * m.ps);
    }
    vmax = Math.max(vmax, 110);
    const tau = -t100 / Math.log(1 - 100 / vmax); // v(t) = vmax(1 - e^(-t/tau)) reaches 100 km/h at t100
    const V = vmax / 3.6;
    const dist = (t) => V * (t - tau * (1 - Math.exp(-t / tau)));
    let lo = 0, hi = 60;
    for (let i = 0; i < 50; i++) { const mid = (lo + hi) / 2; dist(mid) < 402 ? (lo = mid) : (hi = mid); }
    return { est, dist, t402: hi, t100 };
  }

  function viewCompare() {
    let ids = (q.get("ids") || "").split(",").map(modelById).filter(Boolean);
    let kind = ids[0] ? ids[0].kind : "car";
    const defaults = (k) => B.filter((b) => b.kind === k).slice(0, 3).map((b) => [...b.models].sort((a, c) => c.ps - a.ps)[0]);
    let picks = ids.filter((m) => m.kind === kind).slice(0, 3);
    for (const d of defaults(kind)) if (picks.length < 3 && !picks.includes(d)) picks.push(d);

    const slots = $(".cmp-slots");
    const rowsEl = $(".cmp-rows");
    const tabs = $$(".g-tabs button");

    const ROWS = {
      car: [["ps", "Power", false], ["nm", "Torque", false], ["accel", "0–100 km/h", true], ["top", "Top speed", false], ["engine"], ["gearbox"], ["drive"], ["body"], ["year"]],
      bike: [["ps", "Power", false], ["nm", "Torque", false], ["weight", "Weight", true], ["ptw", "Power to weight", false], ["top", "Top speed", false], ["engine"], ["gearbox"], ["drive"], ["body"], ["year"]],
    };
    const options = (k, sel) =>
      B.filter((b) => b.kind === k)
        .map((b) => `<optgroup label="${esc(b.name)}">${b.models.map((m) => `<option value="${m.id}"${m === sel ? " selected" : ""}>${esc(m.full)} (${m.year})</option>`).join("")}</optgroup>`)
        .join("");

    function render(animate) {
      tabs.forEach((t) => t.setAttribute("aria-pressed", t.dataset.kind === kind));
      slots.innerHTML = picks.map((m, i) => `<div class="cmp-slot" style="--bc:${m.brand.color}">
          <a href="model.html?id=${m.id}" aria-label="Open ${esc(m.full)}">${pic(m)}</a>
          <div class="cmp-slot__in">
            <label class="sr-only" for="cmp${i}">Machine ${i + 1}</label>
            <select id="cmp${i}" data-i="${i}">${options(kind, m)}</select>
            <div class="cmp-slot__brand">${esc(m.brand.name)} · ${m.year}</div>
            <h3>${esc(m.name)}</h3>
          </div></div>`).join("");
      rowsEl.innerHTML = ROWS[kind].map(([key, lab, lower]) => {
        if (lab === undefined) {
          const s = SPEC[key];
          return `<div class="cmp-row"><span>${typeof s.label === "function" ? "Engine" : s.label}</span>${picks.map((m) => `<div class="cmp-cell cmp-text">${esc(s.text(m))}</div>`).join("")}</div>`;
        }
        const val = (m) => (key === "ptw" ? ptw(m) : m[key]);
        const vals = picks.map(val).filter((v) => v != null);
        const top = lower ? Math.min(...vals) : Math.max(...vals);
        const text = (m) => (key === "ptw" ? (ptw(m) ? ptw(m) + " PS/t" : "Not stated") : SPEC[key].text(m));
        return `<div class="cmp-row"><span>${lab}</span>${picks.map((m) => {
          const v = val(m);
          const frac = v == null ? 0 : lower ? top / v : v / top;
          const isBest = v != null && v === top && vals.length > 1;
          return `<div class="cmp-cell${isBest ? " is-best" : ""}" style="--bc:${m.brand.color}"><b>${text(m)}</b><div class="cmp-bar"><i data-w="${frac}" style="transform:scaleX(${animate ? 0 : frac})"></i></div></div>`;
        }).join("")}</div>`;
      }).join("");
      if (animate && !reduce()) gsap.to($$(".cmp-bar i", rowsEl), { scaleX: (i, el) => +el.dataset.w, duration: 1.1, ease: "power3.out", stagger: 0.03 });
      else $$(".cmp-bar i", rowsEl).forEach((el) => (el.style.transform = `scaleX(${el.dataset.w})`));
      history.replaceState(null, "", `compare.html?ids=${picks.map((m) => m.id).join(",")}`);
      setupLanes();
    }

    slots.addEventListener("change", (e) => {
      const s = e.target.closest("select");
      if (!s) return;
      picks[+s.dataset.i] = modelById(s.value);
      render(true);
    });
    tabs.forEach((t) =>
      t.addEventListener("click", () => {
        if (t.dataset.kind === kind) return;
        kind = t.dataset.kind;
        picks = defaults(kind);
        render(true);
      })
    );

    /* ----- drag race ----- */
    const lanes = $(".lanes");
    const lights = $(".race__lights");
    const result = $(".race__result");
    const goBtn = $("[data-race]");
    let raceTl = null;
    function setupLanes() {
      raceTl && raceTl.kill();
      lights.classList.remove("go");
      $$("i", lights).forEach((l) => l.classList.remove("on"));
      result.textContent = "Lights out when you're ready";
      lanes.innerHTML = picks.map((m) => `<div class="lane" style="--bc:${m.brand.color}"><div class="lane__trail"></div>
        <span class="lane__name">${esc(m.name)}</span><div class="lane__car">${pic(m)}</div><div class="lane__time"></div></div>`).join("");
    }
    goBtn.addEventListener("click", () => {
      setupLanes();
      goBtn.disabled = true;
      const P = picks.map(perf);
      const slowest = Math.max(...P.map((p) => p.t402));
      const speed = Math.max(1, slowest / 6.5); // keep the show under ~7 s
      const laneEls = $$(".lane", lanes);
      const o = { t: 0 };
      const lightEls = $$("i", lights);
      raceTl = gsap.timeline({ onComplete: () => (goBtn.disabled = false) });
      lightEls.forEach((l, i) => raceTl.call(() => l.classList.add("on"), null, 0.1 + i * 0.6));
      raceTl.call(() => lights.classList.add("go"), null, 0.1 + lightEls.length * 0.6 + gsap.utils.random(0.2, 0.6));
      raceTl.to(o, {
        t: slowest,
        duration: slowest / speed,
        ease: "none",
        onUpdate: () => {
          laneEls.forEach((lane, i) => {
            const car = $(".lane__car", lane);
            const finish = lane.clientWidth - 96 - car.offsetWidth - 10;
            const done = o.t >= P[i].t402 - 0.002; // GSAP rounds tweened values to 4 decimals
            const t = done ? P[i].t402 : o.t;
            const x = (P[i].dist(t) / 402) * finish;
            car.style.transform = `translate(${x}px, -50%)`;
            $(".lane__trail", lane).style.width = `${x + 20}px`;
            const tm = $(".lane__time", lane);
            if (done && !tm.textContent) {
              tm.textContent = P[i].t402.toFixed(2) + " s" + (P[i].est ? "*" : "");
              gsap.fromTo(tm, { opacity: 0, x: 20 }, { opacity: 1, x: 0, duration: 0.4 });
            }
          });
        },
      });
      raceTl.call(() => {
        const order = picks.map((m, i) => ({ m, t: P[i].t402, est: P[i].est })).sort((a, c) => a.t - c.t);
        const gap = order[1] ? (order[1].t - order[0].t).toFixed(2) : 0;
        result.textContent = `${order[0].m.name} wins${order[1] ? ` by ${gap} s` : ""}`;
        if (!reduce()) gsap.from(result, { y: 20, autoAlpha: 0, duration: 0.6 });
      });
    });

    render(false);
    DL.onReady(() => {
      if (reduce()) return;
      words($(".g-hero h1"));
      gsap.from(".g-hero h1 .w > span", { yPercent: 110, duration: 1.1, ease: "power4.out", stagger: 0.06 });
      gsap.from(".cmp-slot", { y: 70, autoAlpha: 0, duration: 1, ease: "power3.out", stagger: 0.1, delay: 0.2 });
      ScrollTrigger.create({ trigger: ".cmp-rows", start: "top 80%", once: true, onEnter: () => gsap.fromTo($$(".cmp-bar i"), { scaleX: 0 }, { scaleX: (i, el) => +el.dataset.w, duration: 1.1, ease: "power3.out", stagger: 0.03 }) });
    });
  }

  /* ======================================================================
     finder.html
     ====================================================================== */
  const USE = {
    track: ["Supercar", "Sports car", "Coupe", "Performance hatch", "Muscle", "Superbike", "Supersport", "Hyper naked"],
    daily: ["SUV", "Electric hatch", "Electric saloon", "Electric SUV", "Performance hatch", "Coupe", "Naked", "Roadster", "Classic", "Scrambler"],
    long: ["Grand tourer", "Performance saloon", "Performance estate", "Electric saloon", "Performance SUV", "Electric SUV", "Sport tourer", "Tourer", "Adventure", "Cruiser"],
    dirt: ["4x4", "Electric 4x4", "SUV", "Adventure", "Scrambler"],
    show: ["Supercar", "Muscle", "Grand tourer", "Performance SUV", "Cruiser", "Hyper naked", "Classic", "Superbike"],
  };
  const BANDS = { car: [250, 600], bike: [60, 160] };
  const band = (m) => { const [a, b] = BANDS[m.kind]; return m.ps < a ? 0 : m.ps <= b ? 1 : 2; };
  const QS = [
    { key: "kind", q: "Two wheels or four?", opts: [["bike", "🏍️", "Two wheels", "Wind in the face, lean in the corners."], ["car", "🏎️", "Four wheels", "Doors, a roof and a passenger seat."], ["any", "⚡", "Show me both", "I just want the right machine."]] },
    { key: "use", q: "Where will it spend most of its life?", opts: [["track", "🏁", "Track days", "Fast roads, apexes, lap times."], ["daily", "🏙️", "Every day", "Commute, errands, weekend coffee."], ["long", "🛣️", "Long trips", "Big miles, comfort and luggage."], ["dirt", "🏜️", "Off the tarmac", "Sand, gravel, trails, river crossings."], ["show", "✨", "Turning heads", "It should look as fast as it is."]] },
    { key: "fuel", q: "Petrol or electric?", opts: [["petrol", "⛽", "Petrol", "I want to hear it."], ["ev", "🔌", "Electric", "Instant torque, no fuel stops."], ["any", "🤷", "Either", "Whatever fits best."]] },
    { key: "power", q: "How much shove do you want?", opts: [["0", "🙂", "Easy", "Friendly and forgiving."], ["1", "😏", "Plenty", "Quick enough to grin."], ["2", "😈", "Unhinged", "As much as they'll sell me."]] },
    { key: "year", q: "Does it have to be brand new for 2026?", opts: [["2026", "🆕", "2026 only", "The newest metal on the floor."], ["any", "📅", "2025 is fine", "Show me the best of both years."]] },
  ];

  function viewFinder() {
    const stage = $(".fq__stage");
    const bar = $(".fq__progress i");
    const res = $(".fres");
    const answers = {};
    let step = 0;

    function ask(i, dir = 1) {
      step = i;
      bar.style.width = `${(i / QS.length) * 100}%`;
      const Q = QS[i];
      stage.innerHTML = `<p class="fq__step">Question ${i + 1} of ${QS.length}</p>
        <h1>${esc(Q.q)}</h1>
        <div class="fq__opts">${Q.opts.map(([v, e, t, d]) => `<button class="fq__opt" data-v="${v}"><em aria-hidden="true">${e}</em><b>${t}</b><span>${d}</span></button>`).join("")}</div>
        <div class="fq__nav">${i ? '<button data-back>← Back</button>' : ""}<button data-restart>Start over</button></div>`;
      if (!reduce()) {
        const w = words($("h1", stage));
        gsap.from(w, { yPercent: 110 * dir, duration: 0.9, ease: "power4.out", stagger: 0.04 });
        gsap.from($$(".fq__opt", stage), { y: 50, autoAlpha: 0, rotate: () => gsap.utils.random(-4, 4), duration: 0.8, ease: "back.out(1.4)", stagger: 0.06, delay: 0.15 });
      }
    }
    function leave(cb) {
      if (reduce()) return cb();
      gsap.to($$(".fq__opt, h1 .w > span, .fq__step", stage), { y: -40, autoAlpha: 0, duration: 0.35, stagger: 0.02, ease: "power2.in", onComplete: cb });
    }
    stage.addEventListener("click", (e) => {
      const o = e.target.closest(".fq__opt");
      if (e.target.closest("[data-back]")) return leave(() => ask(step - 1, -1));
      if (e.target.closest("[data-restart]")) { res.hidden = true; return leave(() => ask(0)); }
      if (!o) return;
      answers[QS[step].key] = o.dataset.v;
      if (!reduce()) gsap.to(o, { scale: 1.04, duration: 0.15, yoyo: true, repeat: 1 });
      if (step < QS.length - 1) leave(() => ask(step + 1));
      else leave(results);
    });

    function results() {
      bar.style.width = "100%";
      const a = answers;
      const pool = M.filter((m) => a.kind === "any" || m.kind === a.kind);
      const scored = pool.map((m) => {
        let s = 0;
        const why = [];
        if (USE[a.use].includes(m.body)) { s += 40; why.push(QS[1].opts.find((o) => o[0] === a.use)[2]); }
        if (a.fuel === "any") s += 20;
        else if ((a.fuel === "ev") === m.electric) { s += 20; why.push(m.electric ? "Electric" : "Petrol"); }
        const d = Math.abs(band(m) - +a.power);
        if (d === 0) { s += 25; why.push(QS[3].opts[+a.power][2] + " power"); } else if (d === 1) s += 10;
        if (a.year === "any") s += 15;
        else if (m.year >= 2026) { s += 15; why.push("New for 2026"); }
        return { m, s, why };
      }).sort((x, y) => y.s - x.s || y.m.ps - x.m.ps).slice(0, 6);

      stage.innerHTML = `<p class="fq__step">Done</p><h1>Here's your shortlist</h1>
        <div class="fq__nav"><button data-restart>↻ Start over</button></div>`;
      if (!reduce()) gsap.from(words($("h1", stage)), { yPercent: 110, duration: 0.9, ease: "power4.out", stagger: 0.05 });
      res.hidden = false;
      $(".fres__grid", res).innerHTML = scored.map(({ m, s, why }) =>
        card(m, `<div class="match"><div class="match__txt"><span>Match</span><b>${s}%</b></div><div class="match__bar"><i style="width:${s}%"></i></div>${why.length ? `<div class="why">${why.map((w) => `<span>${esc(w)}</span>`).join("")}</div>` : ""}</div>`)
      ).join("");
      $(".fres__cmp", res).href = `compare.html?ids=${scored.filter((x) => x.m.kind === scored[0].m.kind).slice(0, 3).map((x) => x.m.id).join(",")}`;
      ScrollTrigger.refresh();
      const cards = $$(".mcard", res);
      cards.forEach((c) => (c.dataset.rv = 1));
      if (!reduce()) gsap.fromTo(cards, { y: 120, autoAlpha: 0, rotateX: -25, transformPerspective: 900 }, { y: 0, autoAlpha: 1, rotateX: 0, duration: 1.1, ease: "power3.out", stagger: 0.09, delay: 0.3 });
      if (!reduce()) gsap.from($$(".match__bar i", res), { width: 0, duration: 1.4, ease: "power3.out", stagger: 0.09, delay: 0.6 });
      setTimeout(() => (window.DL.lenis ? window.DL.lenis.scrollTo(res, { offset: -100 }) : res.scrollIntoView({ behavior: "smooth" })), 500);
    }
    res.addEventListener("click", (e) => {
      if (e.target.closest("[data-restart]")) { e.preventDefault(); res.hidden = true; window.scrollTo(0, 0); ask(0); }
    });
    DL.onReady(() => ask(0));
  }

  document.addEventListener("DOMContentLoaded", () => {
    ({ brands: viewBrands, brand: viewBrand, model: viewModel, compare: viewCompare, finder: viewFinder })[view]();
    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
})();
