/* =========================================================
   Anishka Sinha — Portfolio interactions
   ========================================================= */
/* Always open a page at the top (the hero), not wherever the last visit was scrolled to */
if (!location.hash) {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);
}

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* 1. Stagger: children of [data-stagger] reveal one after another */
  document.querySelectorAll("[data-stagger]").forEach(group => {
    [...group.children].forEach((child, i) => {
      child.classList.add("reveal");
      child.style.setProperty("--d", i);
    });
  });

  /* 2. Count-up numbers: <span data-count="9800" data-decimals="0"> */
  const fmt = (n, dec) => n.toLocaleString("en-IN", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || "0", 10);
    if (reduceMotion) { el.textContent = fmt(target, dec); return; }
    const dur = 1600, start = performance.now();
    const tick = now => {
      const t = Math.min((now - start) / dur, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = fmt(target * eased, dec);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    // safety net: background tabs pause rAF, so always land on the final value
    setTimeout(() => { el.textContent = fmt(target, dec); }, dur + 150);
  }

  /* 3. One observer drives reveals, chart animations (.anim) and counters */
  const targets = document.querySelectorAll(".reveal, .anim, .timeline, .mark, .process, .curtain, [data-count]");
  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => { el.classList.add("is-visible"); if (el.dataset.count) countUp(el); });
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        if (el.dataset.count) countUp(el);
        // drop the stagger delay once revealed so later hovers respond instantly
        if (el.style.getPropertyValue("--d")) setTimeout(() => el.style.setProperty("--d", 0), 1600);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
    targets.forEach(el => io.observe(el));
  }

  /* 4. Subtle 3D tilt on case-study cards (mouse/trackpad only) */
  if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".card").forEach(card => {
      card.addEventListener("mousemove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) translateY(-6px)`;
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* 5. Reading-progress bar on case-study pages */
  const bar = document.querySelector(".progress");
  if (bar) {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    };
    addEventListener("scroll", update, { passive: true });
    update();
  }

  /* 6. Contact form → opens the visitor's email app, pre-filled (no server needed) */
  const form = document.getElementById("contact-form");
  if (form) {
    form.addEventListener("submit", e => {
      e.preventDefault();
      const f = new FormData(form);
      const subject = `${f.get("topic")} — from ${f.get("name")}`;
      const body = `${f.get("message")}\n\n— ${f.get("name")}`;
      location.href = `mailto:anishkasinha50432@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    });
  }

  /* 6b. Email links: on laptops/desktops open a Gmail compose window in a new tab
         (mailto often does nothing there); phones keep mailto, which opens their mail app */
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll('a[href^="mailto:"]').forEach(a => {
      const to = a.getAttribute("href").slice(7).split("?")[0];
      a.href = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(to)}&su=${encodeURIComponent("Hello Anishka")}`;
      a.target = "_blank"; a.rel = "noopener";
    });
  }

  /* 7. Footer year */
  document.querySelectorAll("[data-year]").forEach(el => { el.textContent = new Date().getFullYear(); });
})();

/* =========================================================
   Motion layer: loader, mini-nav, cursor, typing, parallax,
   magnetic buttons, back-to-top
   ========================================================= */
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* 1. Intro loader — only when the <head> script flagged this as the first page of the visit */
  if (document.documentElement.classList.contains("intro")) {
    const loader = document.createElement("div");
    loader.className = "loader";
    loader.setAttribute("aria-hidden", "true");
    loader.innerHTML = '<div class="loader__half loader__half--top"></div><div class="loader__half loader__half--bot"></div><div class="loader__inner"><div class="loader__mono"><div class="loader__as"><span>A</span><span>S</span></div></div><div class="loader__name">Anishka Sinha</div></div>';
    document.body.prepend(loader);
    setTimeout(() => loader.remove(), 2900);
  }

  /* 2. Mini-nav: a floating pill that slides in when you scroll back up */
  const nav = document.querySelector(".nav");
  if (nav) {
    const mini = document.createElement("nav");
    mini.className = "mini-nav";
    mini.setAttribute("aria-label", "Quick navigation");
    mini.innerHTML = '<a class="mono" href="/" aria-label="Home">AS</a>' + nav.innerHTML;
    document.body.appendChild(mini);
    let lastY = scrollY;
    addEventListener("scroll", () => {
      const y = scrollY;
      const pastHero = y > innerHeight * 0.6;
      mini.classList.toggle("is-shown", pastHero && y < lastY);
      lastY = y;
    }, { passive: true });
  }

  /* 3. Back-to-top button with a reading-progress ring */
  const top = document.createElement("button");
  top.className = "to-top";
  top.type = "button";
  top.setAttribute("aria-label", "Back to top");
  top.innerHTML = '<svg viewBox="0 0 50 50"><circle class="ring-bg" cx="25" cy="25" r="23"/><circle class="ring" cx="25" cy="25" r="23" pathLength="1"/></svg><span>↑</span>';
  document.body.appendChild(top);
  const ring = top.querySelector(".ring");
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    ring.style.strokeDashoffset = 1 - p;
    top.classList.toggle("is-shown", scrollY > 600);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 4. Typed role line in the hero */
  const typed = document.querySelector(".typed");
  if (typed) {
    const words = JSON.parse(typed.dataset.words);
    if (reduceMotion) { typed.textContent = words[0]; }
    else {
      let w = 0, i = 0, deleting = false;
      const startDelay = document.documentElement.classList.contains("intro") ? 3200 : 1700;
      const step = () => {
        const word = words[w];
        i += deleting ? -1 : 1;
        typed.textContent = word.slice(0, i);
        let wait = deleting ? 35 : 70;
        if (!deleting && i === word.length) { deleting = true; wait = 1800; }
        else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; wait = 350; }
        setTimeout(step, wait);
      };
      setTimeout(step, startDelay);
    }
  }

  if (reduceMotion) return;

  /* 5. Parallax: [data-parallax="0.1"] drifts with scroll */
  const para = [...document.querySelectorAll("[data-parallax]")];
  if (para.length) {
    let ticking = false;
    const update = () => {
      para.forEach(el => {
        const r = el.getBoundingClientRect();
        const offset = (r.top + r.height / 2 - innerHeight / 2) * parseFloat(el.dataset.parallax);
        el.style.translate = `0 ${(-offset).toFixed(1)}px`;
      });
      ticking = false;
    };
    addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
  }

  if (!finePointer) return;

  /* 6. Cursor: custom arrow (CSS) + trailing blush glow, a label pill over links, sparkles on click */
  const glow = document.createElement("div"); glow.className = "cursor-glow";
  const label = document.createElement("div"); label.className = "cursor-label";
  document.body.append(glow, label);
  let mx = -100, my = -100, gx = -100, gy = -100;
  addEventListener("mousemove", e => {
    mx = e.clientX; my = e.clientY;
    label.style.transform = `translate(${mx + 18}px, ${my + 20}px)`;
    document.documentElement.classList.add("has-cursor");
  });
  document.addEventListener("mouseleave", () => document.documentElement.classList.remove("has-cursor"));
  addEventListener("mousedown", e => {
    glow.classList.add("is-down");
    for (let i = 0; i < 7; i++) {
      const s = document.createElement("i"); s.className = "cursor-spark";
      const a = (i / 7) * Math.PI * 2, r = 22 + Math.random() * 14;
      s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px";
      s.style.setProperty("--sx", `${Math.cos(a) * r}px`); s.style.setProperty("--sy", `${Math.sin(a) * r}px`);
      if (i % 2) s.style.background = "#1C1B1A";
      document.body.appendChild(s); setTimeout(() => s.remove(), 750);
    }
  });
  addEventListener("mouseup", () => glow.classList.remove("is-down"));
  (function follow() {
    gx += (mx - gx) * 0.16; gy += (my - gy) * 0.16;
    glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(follow);
  })();
  const labelFor = el => {
    if (!el) return "";
    if (el.dataset.cursor) return el.dataset.cursor;
    const href = el.getAttribute("href") || "";
    if (href.includes("wa.me")) return "WhatsApp";
    if (href.startsWith("mailto:") || href.includes("mail.google.com")) return "Email me";
    if (href.includes("linkedin.com")) return "LinkedIn";
    if (href.includes("github.com")) return "GitHub";
    if (href.includes("coursera.org/verify")) return "Verify";
    if (href.endsWith(".pdf")) return "Résumé";
    if (el.classList.contains("card")) return "View project";
    return "";
  };
  document.addEventListener("mouseover", e => {
    const el = e.target.closest("a, button, .card, .tag, .chip, input, textarea, select");
    glow.classList.toggle("is-hover", !!el);
    const t = labelFor(e.target.closest("a, .card"));
    if (t) label.textContent = t;
    label.classList.toggle("is-shown", !!t);
  });

  /* 7. Magnetic pills: buttons lean toward the cursor */
  document.querySelectorAll(".pill:not(.card .pill)").forEach(btn => {
    btn.classList.add("magnetic");
    btn.addEventListener("mousemove", e => {
      const r = btn.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
    });
    btn.addEventListener("mouseleave", () => { btn.style.transform = ""; });
  });

  /* 8. Hero chips follow the mouse at different depths */
  const chips = document.querySelectorAll(".chip-float > span");
  const hero = document.querySelector(".hero");
  if (chips.length && hero) {
    hero.addEventListener("mousemove", e => {
      const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
      chips.forEach(c => {
        const d = parseFloat(c.parentElement.dataset.depth || 20);
        c.style.transform = `translate(${(x * d).toFixed(1)}px, ${(y * d).toFixed(1)}px)`;
      });
    });
  }
})();

/* Respect reduced-motion for the looping SVG scenes too */
if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
  document.querySelectorAll("svg").forEach(svg => { if (svg.pauseAnimations) svg.pauseAnimations(); });
}
