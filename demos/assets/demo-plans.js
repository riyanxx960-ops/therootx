/* Therootx demo plan versions — Launch / Growth / Signature.
   One demo, three versions:
   - Launch: simple landing page (fewer sections, no heavy animations)
   - Growth: full site with smooth scroll reveals (light on phones)
   - Signature (default): cinematic reveals, image zoom, hero parallax,
     animated counters, scroll progress + AI Assistant. */
(function () {
  "use strict";

  var root = document.documentElement;
  var body = document.body;
  if (!body || !root || root.hasAttribute("data-tx-plans")) return;
  root.setAttribute("data-tx-plans", "1");

  var slug = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "").toLowerCase();
  root.setAttribute("data-demo", slug);
  var MODES = ["launch", "growth", "signature"];
  var INFO = {
    launch: {
      label: "Launch",
      price: "₹10k",
      title: "Launch — simple landing page (₹10,000)",
      toast: "Launch view · simple landing page, no heavy animations"
    },
    growth: {
      label: "Growth",
      price: "₹20k",
      title: "Growth — full site with smooth scroll animations (₹20,000)",
      toast: "Growth view · full site with smooth scroll animations"
    },
    signature: {
      label: "Signature",
      price: "₹30k",
      title: "Signature — cinematic scroll animations + AI Assistant (₹30,000)",
      toast: "Signature view · cinematic scroll animations + AI Assistant"
    }
  };

  /* Per-demo animation targets (all selectors verified on each demo page) */
  var CONFIG = {
    agency: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      count: ".hero-stats b",
      items: [
        "#services .sec-head", "#services .bento > *", "#services .bento-cta",
        "#work .sec-head", "#work .work-grid > *", "#work .work-note",
        "#process .sec-head", "#process .proc-grid > *",
        "#why .why-grid > *",
        "#contact .cta-panel"
      ]
    },
    cafe: {
      hero: ".hero-inner > .hero-kicker, .hero-inner > .stage, .hero-inner > .hero-card",
      parallax: ".hero .stage",
      items: [
        "#menu .section-head", "#menu .menu-layout > *",
        "#story .story-art", "#story .story-copy",
        "#visit .visit-info", "#visit .visit-form"
      ]
    },
    clinic: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      items: [
        ".quick .quick-item",
        "#services .sec-head", "#services .svc-grid > *",
        "#about .about-grid > *",
        "#consult .sec-head", "#consult .consult-grid > *",
        "#visit .sec-head", "#visit .steps-grid > *",
        "#appointment .appt-grid > *"
      ]
    },
    coaching: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      count: ".stats .stat b",
      items: [
        ".stats .stat",
        "#programs .sec-head", "#programs .prog-grid > *",
        "#why .why-grid > *",
        "#faculty .sec-head", "#faculty .fac-grid > *", "#faculty .fac-note", "#faculty .day",
        "#results .sec-head", "#results .res-grid > *", "#results .res-note",
        "#book .book-grid > *"
      ]
    },
    events: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      count: ".hero-meta b",
      items: [
        "#services .sec-head", "#services .svc-grid > *",
        "#gallery .sec-head", "#gallery .gal-grid > *",
        "#process .sec-head", "#process .proc-grid > *",
        "#enquire .enq-grid > *"
      ]
    },
    fashion: {
      hero: ".hero .hero-copy > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      items: [
        "#new .sec-head", "#new .filters", "#new .prod-grid > *", "#new .wrap > p",
        "#look .look-media", "#look .look-copy",
        "#values .val-grid > *",
        ".news .news-box > *"
      ]
    },
    gym: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      count: ".hero-stats b",
      items: [
        "#programs .sec-head", "#programs .prog-grid > *",
        "#schedule .split-grid > *",
        "#plans .sec-head", "#plans .plans-grid > *", "#plans .plans-note",
        "#join .join-grid > *"
      ]
    },
    portfolio: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      count: ".hero-meta b",
      items: [
        "#work .sec-head", "#work .work-grid > *",
        "#about .about-grid > *",
        "#services .sec-head", "#services .svc-list > *", "#services .services-note",
        "#contact .contact-grid > *"
      ]
    },
    realestate: {
      hero: ".hero .hero-in > *",
      parallax: ".hero .hero-bg",
      count: ".stats .stat b",
      items: [
        ".stats .stat",
        "#listings .sec-head", "#listings .list-grid > *", "#listings .list-more",
        "#why .why-grid > *",
        "#sell .sell-grid > *"
      ]
    },
    restaurant: {
      hero: ".hero .hero-copy > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      count: ".hero-meta b",
      items: [
        "#menu .sec-head", "#menu .tabs", "#menu .menu-grid > *",
        "#story .story-imgs", "#story .story-copy",
        "#experience .sec-head", "#experience .exp-grid > *",
        "#reserve .reserve-grid > *"
      ]
    },
    salon: {
      hero: ".hero .hero-copy > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      items: [
        "#services .sec-head", "#services .svc-grid > *",
        "#gallery .sec-head", "#gallery .gal-grid > *",
        "#ritual .ritual-grid > *",
        "#booking .booking-grid > *"
      ]
    },
    travel: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      parallax: ".hero .hero-art",
      items: [
        "#destinations .sec-head", "#destinations .dest-grid > *",
        "#why .why-grid > *",
        "#included .sec-head", "#included .inc-grid > *", "#included .inc-note",
        "#enquire .enq-grid > *"
      ]
    }
  };
  var cfg = CONFIG[slug] || { items: [] };

  /* Reduced motion: keep everything static and visible */
  var mq = null;
  var motionOK = true;
  try {
    mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    motionOK = !mq.matches;
  } catch (e) {}

  /* ------------------------------------------------------------
     Launch: hide links that point to sections not in Launch
     ------------------------------------------------------------ */
  var launchHideTargets = Array.prototype.slice.call(document.querySelectorAll("[data-launch-hide]"));
  var launchHiddenLinks = [];
  Array.prototype.forEach.call(document.querySelectorAll('a[href^="#"]'), function (a) {
    if (a.closest(".tx-planbar")) return;
    var href = a.getAttribute("href") || "";
    if (href.length < 2) return;
    var id = href.slice(1);
    try { id = decodeURIComponent(id); } catch (e) {}
    var target = document.getElementById(id);
    if (!target) return;
    for (var i = 0; i < launchHideTargets.length; i++) {
      var hid = launchHideTargets[i];
      if (hid === target || hid.contains(target)) {
        launchHiddenLinks.push(a.closest("li") || a);
        return;
      }
    }
  });

  /* ------------------------------------------------------------
     Build the fixed top switcher, toast and scroll progress bar
     ------------------------------------------------------------ */
  var bar = document.createElement("div");
  bar.className = "tx-planbar";
  bar.id = "txPlanbar";
  bar.setAttribute("role", "group");
  bar.setAttribute("aria-label", "Demo version switcher");
  var tabsHtml = MODES.map(function (m) {
    var inf = INFO[m];
    return '<button type="button" data-plan-btn="' + m + '" aria-pressed="false" title="' + inf.title + '">' +
      (m === "signature" ? '<span class="tx-planbar-star" aria-hidden="true">✦</span>' : "") +
      '<span class="tx-planbar-name">' + inf.label + '</span>' +
      '<span class="tx-planbar-p">' + inf.price + '</span>' +
      "</button>";
  }).join("");
  bar.innerHTML =
    '<div class="tx-planbar-in">' +
      '<span class="tx-planbar-label"><i aria-hidden="true"></i>Therootx demo · 3 versions</span>' +
      '<div class="tx-planbar-tabs" role="group" aria-label="Choose a plan version">' + tabsHtml + "</div>" +
      '<a class="tx-planbar-link" href="#website-plans">See plan prices ↓</a>' +
    "</div>";
  body.insertBefore(bar, body.firstChild);

  var buttons = bar.querySelectorAll("[data-plan-btn]");
  Array.prototype.forEach.call(buttons, function (btn) {
    btn.addEventListener("click", function () {
      applyMode(btn.getAttribute("data-plan-btn"), { announce: true, updateUrl: true });
    });
  });
  bar.addEventListener("keydown", function (e) {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    var list = Array.prototype.slice.call(buttons);
    var i = list.indexOf(document.activeElement);
    if (i === -1) return;
    e.preventDefault();
    var n = (i + (e.key === "ArrowRight" ? 1 : -1) + list.length) % list.length;
    list[n].focus();
  });

  var toast = document.createElement("div");
  toast.className = "tx-plan-toast";
  toast.id = "txPlanToast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  toast.hidden = true;
  body.appendChild(toast);
  var toastTimer = 0;
  function showToast(mode) {
    toast.textContent = INFO[mode].toast;
    toast.hidden = false;
    toast.style.animation = "none";
    void toast.offsetWidth;
    toast.style.animation = "";
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { toast.hidden = true; }, 3000);
  }

  var progress = document.createElement("div");
  progress.className = "tx-progress";
  progress.setAttribute("aria-hidden", "true");
  body.appendChild(progress);

  /* Keep fixed / sticky / absolute headers below the fixed switcher bar,
     and offset in-page anchor scrolling by the header height. */
  function syncHeaderOffsets() {
    var els = document.querySelectorAll("header, nav, .nav, .head, .feature-card, .enq-info");
    var navH = 0;
    Array.prototype.forEach.call(els, function (el) {
      if (el.closest(".tx-planbar") || el.closest("#txAi") || el.closest(".tx-ai")) return;
      var cs = window.getComputedStyle(el);
      var pos = cs.position;
      var isHeader = el.matches("header, nav, .nav, .head");
      var shift = pos === "fixed" || pos === "sticky" || (pos === "absolute" && isHeader);
      if (shift) {
        if (!el.hasAttribute("data-tx-top")) {
          var t = cs.top;
          if (!t || t === "auto") t = "0px";
          el.setAttribute("data-tx-top", t);
        }
        el.style.setProperty("top", "calc(var(--tx-bar-h, 44px) + " + el.getAttribute("data-tx-top") + ")", "important");
        if (isHeader && (pos === "fixed" || pos === "sticky")) {
          navH = Math.max(navH, Math.round(el.getBoundingClientRect().height));
        }
      } else if (el.hasAttribute("data-tx-top")) {
        el.style.removeProperty("top");
        el.removeAttribute("data-tx-top");
      }
    });
    root.style.setProperty("--tx-nav-h", navH + "px");
  }

  /* ------------------------------------------------------------
     Reveal animations (Growth + Signature, motion allowed)
     ------------------------------------------------------------ */
  var rvEls = [];
  var rvObserver = null;
  var revealActive = false;

  function revealGroupSelectors() {
    var groups = [];
    if (cfg.hero) groups.push(cfg.hero);
    (cfg.items || []).forEach(function (s) { groups.push(s); });
    groups.push("#website-plans .txp-head");
    groups.push("#website-plans .txp-grid > .txp-card");
    groups.push("#website-plans .txp-foot");
    return groups;
  }

  function setupReveals() {
    if (revealActive) return;
    revealActive = true;
    var seen = [];
    revealGroupSelectors().forEach(function (sel) {
      var els = document.querySelectorAll(sel);
      Array.prototype.forEach.call(els, function (el, i) {
        if (!el || el.nodeType !== 1 || seen.indexOf(el) !== -1) return;
        if (el.closest(".tx-planbar, .tx-ai")) return;
        seen.push(el);
        el.classList.add("tx-rv");
        if (i > 0) el.style.setProperty("--tx-i", String(Math.min(i, 5)));
        rvEls.push(el);
      });
    });
    rvEls.forEach(function (el) {
      if (el.tagName !== "IMG" && el.querySelector("img")) el.classList.add("tx-rv-media");
    });
    if (!("IntersectionObserver" in window)) {
      rvEls.forEach(function (el) { el.classList.add("tx-in"); });
      return;
    }
    rvObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (rvObserver) rvObserver.unobserve(el);
        void el.offsetWidth;
        el.classList.add("tx-in");
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.05 });
    rvEls.forEach(function (el) { rvObserver.observe(el); });
  }

  function teardownReveals() {
    if (rvObserver) { rvObserver.disconnect(); rvObserver = null; }
    rvEls.forEach(function (el) {
      el.classList.remove("tx-rv", "tx-rv-media", "tx-in");
      el.style.removeProperty("--tx-i");
    });
    rvEls = [];
    revealActive = false;
  }

  /* ------------------------------------------------------------
     Signature: animated number counters (stats)
     ------------------------------------------------------------ */
  var countRecords = [];
  var countObserver = null;

  function setupCount() {
    if (countRecords.length || !cfg.count) return;
    var els = document.querySelectorAll(cfg.count);
    if (!els.length) return;
    Array.prototype.forEach.call(els, function (el) {
      var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      var node = null;
      var info = null;
      while (walker.nextNode()) {
        var n = walker.currentNode;
        if (!/\d/.test(n.nodeValue || "")) continue;
        var m = (n.nodeValue || "").match(/^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
        /* skip values like "11am–11pm" where digits follow the first number */
        if (m && !/\d/.test(m[3])) { node = n; info = m; break; }
      }
      if (!node || !info) return;
      var target = parseFloat(info[2].replace(/,/g, ""));
      if (!isFinite(target) || target <= 0) return;
      countRecords.push({
        el: el,
        node: node,
        prefix: info[1],
        num: info[2],
        suffix: info[3],
        target: target,
        decimals: info[2].indexOf(".") !== -1 ? info[2].split(".")[1].length : 0,
        useComma: info[2].indexOf(",") !== -1,
        done: false,
        raf: 0
      });
    });
    if (!countRecords.length) return;
    if (!("IntersectionObserver" in window)) {
      countRecords.forEach(function (r) { r.done = true; });
      return;
    }
    countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (countObserver) countObserver.unobserve(el);
        for (var i = 0; i < countRecords.length; i++) {
          if (countRecords[i].el === el) { runCount(countRecords[i]); break; }
        }
      });
    }, { threshold: 0.35 });
    countRecords.forEach(function (r) { countObserver.observe(r.el); });
  }

  function formatCount(v, rec) {
    var s = v.toFixed(rec.decimals);
    if (rec.useComma) {
      var parts = s.split(".");
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
      s = parts.join(".");
    }
    return s;
  }

  function runCount(rec) {
    if (rec.done) return;
    rec.done = true;
    var start = 0;
    var dur = 900;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      if (t >= 1 || currentMode !== "signature" || !motionOK) {
        rec.node.nodeValue = rec.prefix + rec.num + rec.suffix;
        return;
      }
      rec.node.nodeValue = rec.prefix + formatCount(rec.target * e, rec) + rec.suffix;
      rec.raf = window.requestAnimationFrame(step);
    }
    rec.raf = window.requestAnimationFrame(step);
  }

  function teardownCount() {
    if (countObserver) { countObserver.disconnect(); countObserver = null; }
    countRecords.forEach(function (r) {
      if (r.raf) window.cancelAnimationFrame(r.raf);
      try { r.node.nodeValue = r.prefix + r.num + r.suffix; } catch (e) {}
    });
    countRecords = [];
  }

  /* ------------------------------------------------------------
     Signature: scroll progress bar + hero parallax
     ------------------------------------------------------------ */
  var parallaxEls = cfg.parallax ? Array.prototype.slice.call(document.querySelectorAll(cfg.parallax)) : [];
  var scrollTicking = false;
  var parallaxOn = false;

  function resetParallax() {
    if (!parallaxOn) return;
    parallaxEls.forEach(function (el) { el.style.transform = ""; });
    parallaxOn = false;
  }

  function updateScrollUI() {
    var y = window.scrollY || window.pageYOffset || 0;
    if (currentMode === "signature") {
      var doc = document.documentElement;
      var max = Math.max(0, doc.scrollHeight - window.innerHeight);
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + p.toFixed(4) + ")";
      /* Desktop-only, capped parallax — phones stay light (no scroll-linked transforms) */
      if (motionOK && window.innerWidth >= 900 && parallaxEls.length) {
        var py = Math.min(y * 0.06, 34);
        parallaxEls.forEach(function (el) { el.style.transform = "translate3d(0, " + py.toFixed(1) + "px, 0)"; });
        parallaxOn = true;
      } else {
        resetParallax();
      }
    } else {
      progress.style.transform = "scaleX(0)";
      resetParallax();
    }
  }

  function onScroll() {
    if (scrollTicking) return;
    scrollTicking = true;
    window.requestAnimationFrame(function () {
      scrollTicking = false;
      updateScrollUI();
    });
  }

  /* ------------------------------------------------------------
     Mode switching
     ------------------------------------------------------------ */
  var currentMode = "signature";
  var panelEl = document.getElementById("txAiPanel");
  var aiCloseBtn = document.getElementById("txAiClose");

  function applyMode(mode, opts) {
    if (MODES.indexOf(mode) === -1) mode = "signature";
    opts = opts || {};
    currentMode = mode;
    root.setAttribute("data-plan", mode);
    body.classList.remove("plan-launch", "plan-growth", "plan-signature");
    body.classList.add("plan-" + mode);
    Array.prototype.forEach.call(buttons, function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-plan-btn") === mode ? "true" : "false");
    });
    if (mode !== "signature" && panelEl && !panelEl.hidden && aiCloseBtn) aiCloseBtn.click();
    var hideLinks = mode === "launch";
    launchHiddenLinks.forEach(function (el) { el.classList.toggle("tx-lh", hideLinks); });
    var motion = motionOK && mode !== "launch";
    if (motion) {
      root.classList.add("tx-motion");
      setupReveals();
      if (mode === "signature") setupCount(); else teardownCount();
    } else {
      teardownReveals();
      teardownCount();
      root.classList.remove("tx-motion");
    }
    if (!(motion && mode === "signature")) resetParallax();
    updateScrollUI();
    if (opts.updateUrl) setUrlPlan(mode);
    if (opts.announce) showToast(mode);
  }

  function getModeFromUrl() {
    try {
      var m = new URLSearchParams(location.search).get("plan");
      if (m) {
        m = m.toLowerCase();
        if (MODES.indexOf(m) !== -1) return m;
      }
    } catch (e) {}
    return null;
  }

  function setUrlPlan(mode) {
    try {
      var u = new URL(location.href);
      if (u.searchParams.get("plan") === mode) return;
      u.searchParams.set("plan", mode);
      history.replaceState(null, "", u.pathname + "?" + u.searchParams.toString() + u.hash);
    } catch (e) {}
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  root.classList.add("tx-has-planbar");
  root.classList.toggle("tx-reduced", !motionOK);
  syncHeaderOffsets();
  applyMode(getModeFromUrl() || "signature", { announce: false, updateUrl: false });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("load", function () {
    syncHeaderOffsets();
    updateScrollUI();
  });
  window.addEventListener("resize", function () {
    syncHeaderOffsets();
    updateScrollUI();
  });
  if (mq) {
    var onMqChange = function () {
      motionOK = !mq.matches;
      root.classList.toggle("tx-reduced", !motionOK);
      applyMode(currentMode, { announce: false, updateUrl: false });
    };
    if (mq.addEventListener) mq.addEventListener("change", onMqChange);
    else if (mq.addListener) mq.addListener(onMqChange);
  }
})();
