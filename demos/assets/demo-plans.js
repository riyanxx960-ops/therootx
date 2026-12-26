/* Therootx demo plan versions — Launch / Growth / Signature.
   One demo, three versions:
   - Launch: simple landing page (fewer sections, no heavy animations)
   - Growth: full site with smooth iOS-style spring reveals, gentle image
     settle, counters, press feedback, frosted nav + hover zoom
   - Signature (default): world-class cinematic layer — focus-pull
     reveals, word-by-word hero & section titles, slow image push-in,
     floating hero accents, cursor + scroll depth, progress bar,
     counters + AI Assistant. */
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
      title: "Growth — full site with smooth spring animations & polished UI (₹20,000)",
      toast: "Growth view · smooth spring animations, polished UI & counters"
    },
    signature: {
      label: "Signature",
      price: "₹30k",
      title: "Signature — world-class cinematic animations + AI Assistant (₹30,000)",
      toast: "Signature view · cinematic scroll animations + AI Assistant"
    }
  };

  /* Per-demo animation targets (all selectors verified on each demo page) */
  var CONFIG = {
    agency: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      title: ".hero h1",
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
      title: ".hero h1",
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
      title: ".hero h1",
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
      title: ".hero h1",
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
      title: ".hero h1",
      parallax: ".hero .hero-art",
      items: [
        "#new .sec-head", "#new .filters", "#new .prod-grid > *", "#new .wrap > p",
        "#look .look-media", "#look .look-copy",
        "#values .val-grid > *",
        ".news .news-box > *"
      ]
    },
    gym: {
      hero: ".hero .hero-grid > div:first-child > *, .hero-art > *",
      title: ".hero h1",
      parallax: ".hero .hero-art",
      count: ".hero-stats b",
      items: [
        "#programs .sec-head", "#programs .prog-shell",
        "#schedule .split-col > .eyebrow", "#schedule .split-col > h3", "#schedule .split-col > p",
        "#schedule .time-table li", "#schedule .perks li",
        "#plans .sec-head", "#plans .plans-grid > *", "#plans .plans-note",
        "#join .join-grid > *"
      ]
    },
    portfolio: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      title: ".hero h1",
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
      title: ".hero h1",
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
      title: ".hero h1",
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
      title: ".hero h1",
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
      title: ".hero h1",
      parallax: ".hero .hero-art",
      items: [
        "#destinations .sec-head", "#destinations .dest-grid > *",
        "#why .why-grid > *",
        "#included .sec-head", "#included .inc-grid > *", "#included .inc-note",
        "#enquire .enq-grid > *"
      ]
    },
    advocate: {
      hero: ".hero .hero-grid > div:first-child > *, .hero .hero-art",
      title: ".hero h1",
      parallax: ".hero .hero-art",
      count: ".hero-stats b",
      items: [
        ".trust .trust-item",
        "#practice .sec-head", "#practice .prac-grid > *",
        "#about .about-grid > *",
        "#process .sec-head", "#process .proc-grid > *",
        "#faq .sec-head", "#faq .faq-grid > *",
        "#consult .consult-grid > *"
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
      '<div class="tx-planbar-tabs" role="group" aria-label="Choose a plan version">' +
        '<span class="tx-planbar-thumb" aria-hidden="true"></span>' + tabsHtml +
      "</div>" +
      '<a class="tx-planbar-link" href="#website-plans">See plan prices ↓</a>' +
    "</div>";
  body.insertBefore(bar, body.firstChild);

  var buttons = bar.querySelectorAll("[data-plan-btn]");
  var tabsEl = bar.querySelector(".tx-planbar-tabs");
  var thumbEl = bar.querySelector(".tx-planbar-thumb");
  var thumbReady = false;

  function positionThumb(mode) {
    if (!tabsEl || !thumbEl) return;
    var active = null;
    Array.prototype.forEach.call(buttons, function (b) {
      if (b.getAttribute("data-plan-btn") === mode) active = b;
    });
    if (!active) return;
    tabsEl.style.setProperty("--tx-thumb-x", active.offsetLeft + "px");
    tabsEl.style.setProperty("--tx-thumb-w", active.offsetWidth + "px");
    if (!thumbReady) {
      void thumbEl.offsetWidth;
      tabsEl.classList.add("tx-thumb-ready");
      thumbReady = true;
    }
  }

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
    applyMode(list[n].getAttribute("data-plan-btn"), { announce: false, updateUrl: true });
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
      if (isHeader && (pos === "fixed" || pos === "sticky")) el.classList.add("tx-glass-nav");
      else el.classList.remove("tx-glass-nav");
    });
    root.style.setProperty("--tx-nav-h", navH + "px");
  }

  /* ------------------------------------------------------------
     Reveal animations (Growth + Signature, motion allowed)
     ------------------------------------------------------------ */
  var rvEls = [];
  var heroEls = [];
  var h2Els = [];
  var floatEls = [];
  var rvObserver = null;
  var revealActive = false;
  var splitOriginals = [];

  function revealGroupSelectors() {
    var groups = [];
    if (cfg.hero) groups.push(cfg.hero);
    (cfg.items || []).forEach(function (s) { groups.push(s); });
    groups.push("#website-plans .txp-head");
    groups.push("#website-plans .txp-grid > .txp-card");
    groups.push("#website-plans .txp-foot");
    return groups;
  }

  /* Signature: split headlines into word spans for a cinematic rise */
  function splitTitle(el, kind) {
    if (!el || el.getAttribute("data-tx-split") === "1") return;
    splitOriginals.push({ el: el, html: el.innerHTML });
    var maxIdx = kind === "h2" ? 11 : 12;
    var wordIdx = 0;
    function addWordsToFragment(text) {
      var frag = document.createDocumentFragment();
      var parts = String(text || "").split(/(\s+)/);
      parts.forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        var w = document.createElement("span");
        w.className = "tx-word";
        w.style.setProperty("--tx-wi", String(Math.min(wordIdx, maxIdx)));
        wordIdx++;
        w.textContent = part;
        frag.appendChild(w);
      });
      return frag;
    }
    function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          if (!/\S/.test(child.nodeValue || "")) return;
          node.replaceChild(addWordsToFragment(child.nodeValue), child);
        } else if (child.nodeType === 1) {
          var tag = child.tagName;
          if (tag === "BR" || tag === "SVG" || tag === "SCRIPT" || tag === "STYLE") return;
          var cs = window.getComputedStyle(child);
          var bg = cs.backgroundColor || "";
          var atomic = cs.backgroundImage !== "none" ||
            cs.backgroundClip === "text" || cs.webkitBackgroundClip === "text" ||
            (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent");
          if (atomic) {
            var w = document.createElement("span");
            w.className = "tx-word";
            w.style.setProperty("--tx-wi", String(Math.min(wordIdx, maxIdx)));
            wordIdx++;
            var parent = child.parentNode;
            parent.insertBefore(w, child);
            w.appendChild(child);
          } else {
            walk(child);
          }
        }
      });
    }
    walk(el);
    if (!wordIdx) {
      splitOriginals.pop();
      return;
    }
    el.setAttribute("data-tx-split", "1");
    el.classList.add("tx-split");
    if (kind === "h2") el.classList.add("tx-split-h2");
  }

  function restoreTitles() {
    splitOriginals.forEach(function (item) {
      try {
        item.el.innerHTML = item.html;
        item.el.classList.remove("tx-split", "tx-split-h2", "tx-words-in");
        item.el.removeAttribute("data-tx-split");
      } catch (e) {}
    });
    splitOriginals = [];
  }

  function setupReveals() {
    if (revealActive) return;
    revealActive = true;
    var seen = [];
    var titleEls = [];
    if (currentMode === "signature" && cfg.title) {
      Array.prototype.forEach.call(document.querySelectorAll(cfg.title), function (el) {
        if (el.closest(".tx-planbar, .tx-ai")) return;
        titleEls.push(el);
        splitTitle(el);
      });
    }
    if (currentMode === "signature") {
      /* Signature: section headings reveal word-by-word as they enter */
      Array.prototype.forEach.call(document.querySelectorAll("h2"), function (el) {
        if (el.closest(".tx-planbar, .tx-ai, #txAiPanel, .txp, .sr-only, [hidden]")) return;
        if (el.classList.contains("tx-split") || el.hasAttribute("data-tx-split")) return;
        if (el.querySelector("a, button, input, textarea, select")) return;
        splitTitle(el, "h2");
        if (el.classList.contains("tx-split-h2")) h2Els.push(el);
      });
    }
    var heroMatch = [];
    if (cfg.hero) {
      Array.prototype.forEach.call(document.querySelectorAll(cfg.hero), function (el) {
        heroMatch.push(el);
      });
    }
    revealGroupSelectors().forEach(function (sel) {
      var els = document.querySelectorAll(sel);
      Array.prototype.forEach.call(els, function (el, i) {
        if (!el || el.nodeType !== 1 || seen.indexOf(el) !== -1) return;
        if (el.closest(".tx-planbar, .tx-ai")) return;
        /* Signature titles are animated word-by-word instead of as one block */
        if (titleEls.indexOf(el) !== -1) return;
        seen.push(el);
        el.classList.add("tx-rv");
        if (i > 0) el.style.setProperty("--tx-i", String(Math.min(i, 5)));
        rvEls.push(el);
        if (heroMatch.indexOf(el) !== -1) heroEls.push(el);
      });
    });
    rvEls.forEach(function (el) {
      if (el.tagName !== "IMG" && el.querySelector("img") && !el.hasAttribute("data-tx-plain")) el.classList.add("tx-rv-media");
    });
    /* Clipped media without a built-in hover zoom gets a soft Growth/Signature zoom */
    function imgHasHoverTransition(img) {
      var cs = window.getComputedStyle(img);
      var props = (cs.transitionProperty || "all").split(",");
      var durs = (cs.transitionDuration || "0s").split(",");
      for (var i = 0; i < durs.length; i++) {
        if (parseFloat(durs[i]) > 0) {
          var prop = props[Math.min(i, props.length - 1)] || "all";
          if (/transform|scale|all/.test(prop)) return true;
        }
      }
      return false;
    }
    Array.prototype.forEach.call(document.querySelectorAll(".tx-rv-media"), function (root) {
      var imgs = Array.prototype.slice.call(root.querySelectorAll("img"));
      Array.prototype.forEach.call(imgs, function (img) {
        if (img.closest(".tx-planbar, .tx-ai")) return;
        if (imgHasHoverTransition(img)) return;
        /* Nearest clipped ancestor inside the revealed media group */
        var box = img.parentElement;
        while (box && box !== root.parentElement) {
          var cs = window.getComputedStyle(box);
          if (/hidden|clip/.test(cs.overflow + " " + cs.overflowY)) break;
          if (box === root) { box = null; break; }
          box = box.parentElement;
        }
        if (!box || box === document.body || box === document.documentElement) return;
        var boxImgs = box.querySelectorAll("img");
        for (var i = 0; i < boxImgs.length; i++) {
          if (imgHasHoverTransition(boxImgs[i])) return;
        }
        box.classList.add("tx-zoom");
      });
    });
    if (currentMode === "signature") {
      /* Signature: large media gets a cinematic focus-pull reveal */
      Array.prototype.forEach.call(document.querySelectorAll(".tx-rv-media"), function (root) {
        if (root.closest(".tx-planbar, .tx-ai, #txAiPanel")) return;
        var imgs = root.querySelectorAll("img");
        for (var i = 0; i < imgs.length; i++) {
          var r = imgs[i].getBoundingClientRect();
          if ((r.width >= 240 && r.height >= 140) || (r.height >= 220 && r.width >= 140)) {
            root.classList.add("tx-cine-media");
            break;
          }
        }
      });
      /* Signature: gentle ambient drift on floating hero accents */
      var FLOAT_RE = /(float|tag|badge|sticker|seal|stamp|orb|live|pill|rating|hand|ha-card|price|name-card)/i;
      var NO_FLOAT_RE = /(cap|caption|watermark|bg|shade|word|script|inset|slot|outline|small|deco|thumb|arrow|dot|icon|logo|avatar|face|photo|img)/i;
      Array.prototype.forEach.call(document.querySelectorAll(".hero *"), function (el) {
        if (el.closest(".tx-planbar, .tx-ai, #txAiPanel, .nav, header, nav, form")) return;
        var cs = window.getComputedStyle(el);
        if (!/absolute|fixed/.test(cs.position)) return;
        if (cs.animationName && cs.animationName !== "none") return;
        if (el.classList.contains("tx-rv")) return;
        if (cs.display === "none" || cs.visibility === "hidden") return;
        var r = el.getBoundingClientRect();
        if (r.width < 24 || r.height < 20 || r.width > 560 || r.height > 560) return;
        if (r.width > window.innerWidth * 0.6) return;
        var tokens = (el.getAttribute("class") || "").split(/\s+/);
        var hit = false, blocked = false;
        tokens.forEach(function (t) {
          if (!t) return;
          if (FLOAT_RE.test(t)) hit = true;
          if (NO_FLOAT_RE.test(t)) blocked = true;
        });
        if (!hit || blocked) return;
        el.classList.add("tx-float");
        var k = floatEls.length;
        el.style.setProperty("--tx-float-dur", (6.2 + (k % 3) * 0.9).toFixed(1) + "s");
        el.style.setProperty("--tx-float-delay", (-(k * 0.85)).toFixed(2) + "s");
        el.style.setProperty("--tx-float-d", (7 + (k % 3) * 2) + "px");
        el.style.setProperty("--tx-float-r", (k % 2 ? "-0.7deg" : "0.7deg"));
        floatEls.push(el);
      });
    }
    if (!("IntersectionObserver" in window)) {
      rvEls.forEach(function (el) { el.classList.add("tx-in"); });
      titleEls.forEach(function (el) { el.classList.add("tx-words-in"); });
      h2Els.forEach(function (el) { el.classList.add("tx-words-in"); });
      return;
    }
    rvObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        if (rvObserver) rvObserver.unobserve(el);
        if (el.classList.contains("tx-split-h2")) {
          el.classList.add("tx-words-in");
          return;
        }
        void el.offsetWidth;
        el.classList.add("tx-in");
      });
    }, { rootMargin: "0px 0px -7% 0px", threshold: 0.05 });
    rvEls.forEach(function (el) {
      if (heroEls.indexOf(el) === -1) rvObserver.observe(el);
    });
    h2Els.forEach(function (el) { rvObserver.observe(el); });
    /* Hero entrance plays immediately on load (never waits for scroll) */
    window.requestAnimationFrame(function () {
      heroEls.forEach(function (el) {
        if (el.classList.contains("tx-rv")) el.classList.add("tx-in");
      });
      titleEls.forEach(function (el) {
        if (el.classList.contains("tx-split")) el.classList.add("tx-words-in");
      });
    });
  }

  function teardownReveals() {
    if (rvObserver) { rvObserver.disconnect(); rvObserver = null; }
    restoreTitles();
    rvEls.forEach(function (el) {
      el.classList.remove("tx-rv", "tx-rv-media", "tx-in", "tx-zoom", "tx-cine-media");
      el.style.removeProperty("--tx-i");
    });
    Array.prototype.forEach.call(document.querySelectorAll(".tx-zoom, .tx-cine-media"), function (el) {
      el.classList.remove("tx-zoom", "tx-cine-media");
    });
    floatEls.forEach(function (el) {
      el.classList.remove("tx-float");
      el.style.removeProperty("--tx-float-dur");
      el.style.removeProperty("--tx-float-delay");
      el.style.removeProperty("--tx-float-d");
      el.style.removeProperty("--tx-float-r");
    });
    rvEls = [];
    heroEls = [];
    h2Els = [];
    floatEls = [];
    revealActive = false;
  }

  /* ------------------------------------------------------------
     Animated number counters (Growth + Signature)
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
    var dur = currentMode === "signature" ? 1200 : 750;
    function step(ts) {
      if (!start) start = ts;
      var t = Math.min(1, (ts - start) / dur);
      var e = 1 - Math.pow(1 - t, 3);
      if (t >= 1 || currentMode === "launch" || !motionOK) {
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
     Signature: scroll progress bar, desktop hero parallax + cursor depth
     ------------------------------------------------------------ */
  var parallaxEls = cfg.parallax ? Array.prototype.slice.call(document.querySelectorAll(cfg.parallax)) : [];
  var scrollTicking = false;
  var parallaxOn = false;
  var pointerX = 0;
  var pointerY = 0;
  var parallaxRaf = 0;

  function resetParallax() {
    if (!parallaxOn) return;
    parallaxEls.forEach(function (el) { el.style.transform = ""; });
    parallaxOn = false;
  }

  function parallaxReady() {
    return currentMode === "signature" && motionOK && window.innerWidth >= 900 && parallaxEls.length > 0;
  }

  function applyParallax() {
    if (!parallaxReady()) { resetParallax(); return; }
    var y = window.scrollY || window.pageYOffset || 0;
    var py = Math.min(y * 0.075, 44);
    parallaxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var fullBleed = r.width >= window.innerWidth * 0.85;
      var tx = fullBleed ? 0 : pointerX * 8;
      var ty = py + (fullBleed ? 0 : pointerY * 5);
      el.style.transform = (Math.abs(tx) < 0.01 && Math.abs(ty) < 0.01)
        ? ""
        : "translate3d(" + tx.toFixed(2) + "px, " + ty.toFixed(2) + "px, 0)";
    });
    parallaxOn = true;
  }

  function updateScrollUI() {
    var y = window.scrollY || window.pageYOffset || 0;
    root.classList.toggle("tx-scrolled", y > 28);
    if (currentMode === "signature") {
      var doc = document.documentElement;
      var max = Math.max(0, doc.scrollHeight - window.innerHeight);
      var p = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      progress.style.transform = "scaleX(" + p.toFixed(4) + ")";
      /* Desktop-only, capped depth — phones stay light (no scroll-linked transforms) */
      applyParallax();
    } else {
      progress.style.transform = "scaleX(0)";
      resetParallax();
    }
  }

  function onPointerMove(e) {
    if (!parallaxReady() || (e.pointerType && e.pointerType !== "mouse")) return;
    var hero = document.querySelector(".hero");
    if (!hero) return;
    var r = hero.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) return;
    pointerX = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2)));
    pointerY = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2)));
    if (parallaxRaf) return;
    parallaxRaf = window.requestAnimationFrame(function () {
      parallaxRaf = 0;
      applyParallax();
    });
  }

  function onPointerLeave() {
    if (!pointerX && !pointerY) return;
    pointerX = 0;
    pointerY = 0;
    applyParallax();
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
     Press feedback: iOS-style spring press on buttons & CTAs
     (Web Animations API — does not clash with demo CSS transitions)
     ------------------------------------------------------------ */
  var PRESS_SEL = ".btn, .txp-btn, .nav-cta, .btn-nav, .prog-btn, .prop-cta, .submit-btn, .hc-btn, .why-cta, .pill, .radio-pill, .prog-arrow, .prog-dot, button[type='submit']";
  var pressEl = null;
  var pressAnim = null;

  function pressTarget(e) {
    if (!motionOK || currentMode === "launch") return null;
    if (e.pointerType === "mouse" && e.button !== 0) return null;
    var t = e.target && e.target.closest ? e.target.closest(PRESS_SEL) : null;
    if (!t || t.closest(".tx-planbar, .tx-ai") || t.disabled) return null;
    if (!/^(A|BUTTON|LABEL)$/.test(t.tagName) && t.getAttribute("role") !== "button") return null;
    return t;
  }

  function releasePress(spring) {
    if (!pressEl) return;
    var el = pressEl;
    pressEl = null;
    if (pressAnim) {
      try { pressAnim.cancel(); } catch (e) {}
      pressAnim = null;
    }
    if (!spring || !motionOK || typeof el.animate !== "function" || !el.isConnected) return;
    try {
      el.animate(
        [{ scale: 0.955 }, { scale: 1 }],
        { duration: 360, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" }
      );
    } catch (e) {}
  }

  document.addEventListener("pointerdown", function (e) {
    var t = pressTarget(e);
    if (!t || typeof t.animate !== "function") return;
    releasePress(false);
    pressEl = t;
    try {
      pressAnim = t.animate(
        [{ scale: 1 }, { scale: 0.955 }],
        { duration: 110, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "forwards" }
      );
    } catch (err) { pressAnim = null; }
  }, { passive: true });
  window.addEventListener("pointerup", function () { releasePress(true); }, { passive: true });
  window.addEventListener("pointercancel", function () { releasePress(true); }, { passive: true });
  window.addEventListener("blur", function () { releasePress(false); });

  /* ------------------------------------------------------------
     Scrolling strips (tickers / marquees): expand every track from
     2 to 6 identical groups so the Signature left → right loop
     stays seamless and gap-free on wide screens.
     ------------------------------------------------------------ */
  function setupTickerTracks() {
    var tracks = document.querySelectorAll(".ticker-track, .mq-track, .marquee-track, .bigtick-track, .strip-track");
    Array.prototype.forEach.call(tracks, function (track) {
      if (track.getAttribute("data-tx-strip") === "1") return;
      var groups = Array.prototype.filter.call(track.children, function (el) { return el.nodeType === 1; });
      if (groups.length !== 2) return;
      function sig(el) {
        return (el.className || "") + "|" + (el.textContent || "").replace(/\s+/g, " ").trim();
      }
      if (sig(groups[0]) !== sig(groups[1])) return;
      for (var i = 0; i < 4; i++) track.appendChild(groups[i % 2].cloneNode(true));
      track.setAttribute("data-tx-strip", "1");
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
    positionThumb(mode);
    if (mode !== "signature" && panelEl && !panelEl.hidden && aiCloseBtn) aiCloseBtn.click();
    var hideLinks = mode === "launch";
    launchHiddenLinks.forEach(function (el) { el.classList.toggle("tx-lh", hideLinks); });
    var motion = motionOK && mode !== "launch";
    if (motion) {
      /* Replay reveals/counters so each switch previews that tier's motion */
      if (revealActive) teardownReveals();
      if (countRecords.length || countObserver) teardownCount();
      root.classList.add("tx-motion");
      setupReveals();
      setupCount();
    } else {
      teardownReveals();
      teardownCount();
      root.classList.remove("tx-motion");
    }
    if (!(motion && mode === "signature")) {
      pointerX = 0;
      pointerY = 0;
      resetParallax();
    }
    updateScrollUI();
    if (opts.updateUrl) setUrlPlan(mode);
    if (opts.announce) showToast(mode);
    try {
      document.dispatchEvent(new CustomEvent("txplanchange", { detail: { mode: mode, motion: motion } }));
    } catch (e) {}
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
  setupTickerTracks();
  syncHeaderOffsets();
  applyMode(getModeFromUrl() || "signature", { announce: false, updateUrl: false });
  window.requestAnimationFrame(function () { positionThumb(currentMode); });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("mouseleave", onPointerLeave);
  window.addEventListener("blur", onPointerLeave);
  window.addEventListener("load", function () {
    syncHeaderOffsets();
    positionThumb(currentMode);
    updateScrollUI();
  });
  window.addEventListener("resize", function () {
    syncHeaderOffsets();
    positionThumb(currentMode);
    updateScrollUI();
  });
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { positionThumb(currentMode); }).catch(function () {});
  }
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
