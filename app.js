/* ============================================================
   THEROOTX STUDIO — LANDING SCRIPT
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.THEROOTX_CONFIG || {};
  var Store = window.TherootxStore || null;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}

  /* ---------- Shared links / year / account aware nav ---------- */
  function initCommon() {
    if (Store) {
      $$("a.js-wa").forEach(function (a) {
        a.href = Store.waLink(a.getAttribute("data-wa-text") || "Hi Therootx! Mujhe website banwani hai.");
        a.target = "_blank";
        a.rel = "noopener";
      });

      var user = Store.currentUser();
      if (user) {
        $$("[data-account-link]").forEach(function (el) {
          el.textContent = "My dashboard";
          el.href = "dashboard.html";
        });
        $$("[data-cta-link]").forEach(function (el) {
          el.href = "dashboard.html";
          if (el.classList.contains("nav-login")) return;
          if (el.closest(".nav-mobile-actions")) el.textContent = "New project";
        });
      }
    }

    $$("[data-phone-display]").forEach(function (el) {
      if (cfg.phoneDisplay) el.textContent = cfg.phoneDisplay;
    });
    if (cfg.email) {
      var fe = $("#footEmail");
      var fea = $("[data-email-link]");
      if (fe && fea) {
        fea.href = "mailto:" + cfg.email;
        fea.textContent = cfg.email;
        fe.hidden = false;
      }
    }
    if (cfg.instagram) {
      var fi = $("#footInsta");
      var fia = $("[data-insta-link]");
      if (fi && fia) {
        fia.href = cfg.instagram;
        fi.hidden = false;
      }
    }
    $$(".js-year").forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  /* ---------- Mobile nav ---------- */
  function initNav() {
    var nav = $("#siteNav");
    var toggle = $("#navToggle");
    var links = $("#navLinks");
    if (!nav || !toggle || !links) return;

    function closeMenu() {
      nav.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }

    function onScroll() {
      nav.classList.toggle("is-scrolled", window.scrollY > 24);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("menu-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });

    $$("a", links).forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (nav.classList.contains("menu-open") && !nav.contains(e.target)) closeMenu();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("menu-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeMenu();
    });
  }

  /* ---------- Hero theme + featured website switcher ---------- */
  // Har colour theme ke saath ek poora real demo website preview jodta hai.
  // Browser frame me demo ka desktop screenshot, phone frame me uska mobile screenshot.
  var HERO_SITES = {
    mango: {
      slug: "cafe",
      url: "brewandco.in",
      img: "assets/shots/cafe.jpg",
      phoneImg: "assets/shots/cafe-m.jpg"
    },
    coral: {
      slug: "salon",
      url: "glowroom.in",
      img: "assets/shots/salon.jpg",
      phoneImg: "assets/shots/salon-m.jpg"
    },
    mocha: {
      slug: "restaurant",
      url: "tadkahouse.in",
      img: "assets/shots/restaurant.jpg",
      phoneImg: "assets/shots/restaurant-m.jpg"
    },
    matcha: {
      slug: "clinic",
      url: "carewellclinic.in",
      img: "assets/shots/clinic.jpg",
      phoneImg: "assets/shots/clinic-m.jpg"
    }
  };
  var HERO_THEME_COLORS = {
    matcha: "#cfe07a",
    mango: "#f3a44b",
    coral: "#ef8d87",
    mocha: "#b47a5c"
  };

  function initHeroThemes() {
    var hero = $(".hero");
    if (!hero) return;
    var order = ["mango", "coral", "mocha", "matcha"];
    var index = Math.max(0, order.indexOf(hero.getAttribute("data-theme") || "mango"));

    var siteEls = {
      url: $(".browser-url-text", hero),
      shot: $(".mock-shot", hero),
      phoneShot: $(".phone-shot", hero),
      mockSite: $(".mock-site", hero),
      mockPhone: $(".phone-screen", hero)
    };
    var lastSite = null;

    function swapImage(img, src) {
      if (!img || !src) return;
      if (img.getAttribute("src") !== src) img.setAttribute("src", src);
    }

    function pulsePreview() {
      if (typeof Element.prototype.animate !== "function") return;
      // Reduced Motion me bhi soft fade chalta hai (koi scale/move nahi).
      var frames = reduceMotion
        ? [{ opacity: 0.25 }, { opacity: 1 }]
        : [{ opacity: 0.35, transform: "scale(1.015)" }, { opacity: 1, transform: "scale(1)" }];
      [siteEls.shot, siteEls.phoneShot].forEach(function (img) {
        if (!img) return;
        img.animate(frames, {
          duration: reduceMotion ? 460 : 420,
          easing: "cubic-bezier(0.2, 0.7, 0.2, 1)"
        });
      });
    }

    function applySite(name) {
      var site = HERO_SITES[name] || HERO_SITES.mango;
      var changed = lastSite !== null && lastSite !== name;

      if (siteEls.url) siteEls.url.textContent = site.url;
      swapImage(siteEls.shot, site.img);
      swapImage(siteEls.phoneShot, site.phoneImg);
      if (siteEls.mockSite) siteEls.mockSite.setAttribute("data-site", site.slug);
      if (siteEls.mockPhone) siteEls.mockPhone.setAttribute("data-site", site.slug);
      if (changed) pulsePreview();
      lastSite = name;
    }

    function apply(name) {
      if (!HERO_SITES[name]) name = "mango";
      hero.setAttribute("data-theme", name);
      index = Math.max(0, order.indexOf(name));
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", HERO_THEME_COLORS[name] || "#f3a44b");
      applySite(name);
    }

    function preloadHeroSites() {
      if (typeof window.Image !== "function") return;
      var showPhone = !window.matchMedia || !window.matchMedia("(max-width: 820px)").matches;
      Object.keys(HERO_SITES).forEach(function (key) {
        var site = HERO_SITES[key];
        var shot = new window.Image();
        shot.src = site.img;
        if (showPhone) {
          var phone = new window.Image();
          phone.src = site.phoneImg;
        }
      });
    }

    apply(hero.getAttribute("data-theme") || "mango");

    // Baaki demo screenshots ko background me preload karo taaki switching turant lage.
    if (document.readyState === "complete") {
      window.setTimeout(preloadHeroSites, 900);
    } else {
      window.addEventListener("load", function () { window.setTimeout(preloadHeroSites, 900); });
    }

    // Har 4.2s me agla demo + theme apne aap badalta hai — hover, click ya scroll se rukta nahi.
    // (Sirf tab hidden hone par pause hota hai; reduced motion me bhi soft fade ke saath chalta hai.)
    setInterval(function () {
      if (document.hidden) return;
      apply(order[(index + 1) % order.length]);
    }, 4200);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = null;
  function initReveal() {
    if (!("IntersectionObserver" in window)) return;
    revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -36px 0px" });

    observeReveals($$("[data-reveal]"));
  }

  function observeReveals(elements) {
    if (!revealObserver) return;
    var parents = [];
    var counts = [];
    elements.forEach(function (el) {
      if (el.classList.contains("reveal-init")) return;
      var pi = parents.indexOf(el.parentNode);
      if (pi < 0) { parents.push(el.parentNode); counts.push(0); pi = parents.length - 1; }
      var n = counts[pi]++;
      if (n > 0) el.style.setProperty("transition-delay", (Math.min(n, 5) * 70) + "ms", "important");
      el.classList.add("reveal-init");
      revealObserver.observe(el);
    });
  }

  /* ---------- Demo gallery ---------- */
  var demos = Array.isArray(cfg.demos) ? cfg.demos.slice() : [];
  var categories = Array.isArray(cfg.categories) ? cfg.categories : [{ id: "all", label: "All demos" }];
  var activeCategory = "all";

  function signupUrl(params) {
    params = params || {};
    var q = [];
    if (params.demo) q.push("demo=" + encodeURIComponent(params.demo));
    if (params.plan) q.push("plan=" + encodeURIComponent(params.plan));
    var next = "dashboard.html" + (q.length ? "?" + q.join("&") : "");
    return "auth.html?mode=signup&next=" + encodeURIComponent(next);
  }

  function demoCardHTML(demo, i) {
    var num = (i + 1 < 10 ? "0" : "") + (i + 1);
    return (
      '<article class="demo-card" data-slug="' + demo.slug + '">' +
        '<button type="button" class="demo-thumb" data-preview="' + demo.slug + '" aria-label="Preview ' + demo.name + " live demo" + '" style="background:' + (demo.color || "#ece4d3") + '">' +
          '<img src="assets/shots/' + demo.slug + '.jpg" alt="' + demo.name + ' — ' + demo.label + ' website demo" loading="lazy" width="1280" height="800" />' +
          '<span class="thumb-chip">' + demo.label + "</span>" +
          '<span class="thumb-num">' + num + "</span>" +
          '<span class="demo-thumb-hover"><span>▶ Live preview</span></span>' +
        "</button>" +
        '<div class="demo-body">' +
          '<div class="demo-title-row">' +
            '<h3 class="demo-name">' + demo.name + "</h3>" +
            '<span class="demo-cat">Demo ' + num + "</span>" +
          "</div>" +
          '<p class="demo-tagline">' + demo.tagline + "</p>" +
          '<div class="demo-foot">' +
            '<button type="button" class="demo-preview-btn" data-preview="' + demo.slug + '">Live preview ↗</button>' +
            '<a class="btn btn-ink demo-use-btn" href="' + signupUrl({ demo: demo.slug }) + '">Use this demo →</a>' +
          "</div>" +
        "</div>" +
      "</article>"
    );
  }

  function renderFilters() {
    var wrap = $("#demoFilters");
    if (!wrap) return;
    wrap.innerHTML = categories.map(function (cat) {
      var count = cat.id === "all" ? demos.length : demos.filter(function (d) { return d.category === cat.id; }).length;
      if (cat.id !== "all" && !count) return "";
      var active = cat.id === activeCategory;
      return '<button type="button" class="filter-btn' + (active ? " is-active" : "") + '" data-filter="' + cat.id + '" aria-pressed="' + (active ? "true" : "false") + '">' +
        cat.label + "<sup>" + count + "</sup></button>";
    }).join("");
  }

  function renderDemos() {
    var grid = $("#demoGrid");
    if (!grid) return;
    var list = activeCategory === "all" ? demos : demos.filter(function (d) { return d.category === activeCategory; });
    if (!list.length) {
      grid.innerHTML = '<div class="demo-empty">Is category me abhi koi demo nahi hai — WhatsApp par custom demo maango!</div>';
      return;
    }
    grid.innerHTML = list.map(demoCardHTML).join("");
    observeReveals($$(".demo-card", grid));
  }

  function initGallery() {
    var filters = $("#demoFilters");
    var grid = $("#demoGrid");
    if (!filters || !grid) return;

    renderFilters();
    renderDemos();

    filters.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;
      activeCategory = btn.getAttribute("data-filter");
      renderFilters();
      renderDemos();
    });

    grid.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-preview]");
      if (!trigger) return;
      e.preventDefault();
      openDemoModal(trigger.getAttribute("data-preview"));
    });
  }

  /* ---------- Demo preview modal ---------- */
  var modalState = { lastFocus: null, closeBtn: null };

  function getModalEls() {
    return {
      modal: $("#demoModal"),
      iframe: $("#modalIframe"),
      loader: $("#modalLoader"),
      title: $("#modalTitle"),
      label: $("#modalLabel"),
      openTab: $("#modalOpenTab"),
      useBtn: $("#modalUse"),
      closeBtn: $(".modal-close", $("#demoModal"))
    };
  }

  function openDemoModal(slug) {
    var demo = demos.filter(function (d) { return d.slug === slug; })[0];
    if (!demo) return;
    var els = getModalEls();
    if (!els.modal) return;

    modalState.lastFocus = document.activeElement;
    modalState.closeBtn = els.closeBtn;
    els.title.textContent = demo.name;
    els.label.textContent = demo.label + " · Live demo";
    els.openTab.href = "demos/" + demo.slug + ".html";
    els.useBtn.href = signupUrl({ demo: demo.slug });
    els.loader.classList.remove("is-hidden");
    els.iframe.src = "demos/" + demo.slug + ".html";
    els.modal.classList.add("is-open");
    els.modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (window.TherootxLenis) window.TherootxLenis.stop();
    window.setTimeout(function () { if (els.closeBtn) els.closeBtn.focus(); }, 60);
    if (window.history && history.replaceState) {
      try { history.replaceState(null, "", "#demo-" + demo.slug); } catch (e) {}
    }
  }

  function closeDemoModal() {
    var els = getModalEls();
    if (!els.modal || !els.modal.classList.contains("is-open")) return;
    els.modal.classList.remove("is-open");
    els.modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (window.TherootxLenis) window.TherootxLenis.start();
    window.setTimeout(function () {
      if (!els.modal.classList.contains("is-open")) els.iframe.src = "about:blank";
    }, 280);
    if (window.history && history.replaceState && location.hash.indexOf("#demo-") === 0) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    }
    if (modalState.lastFocus && typeof modalState.lastFocus.focus === "function") {
      modalState.lastFocus.focus();
    }
  }

  function initModal() {
    var els = getModalEls();
    if (!els.modal) return;

    if (els.iframe) {
      els.iframe.addEventListener("load", function () {
        if (els.iframe.src && els.iframe.src !== "about:blank") {
          window.setTimeout(function () { els.loader.classList.add("is-hidden"); }, 120);
        }
      });
    }

    els.modal.addEventListener("click", function (e) {
      if (e.target.closest("[data-close-modal]")) closeDemoModal();
    });

    document.addEventListener("keydown", function (e) {
      if (!els.modal.classList.contains("is-open")) return;
      if (e.key === "Escape") {
        closeDemoModal();
        return;
      }
      if (e.key === "Tab") {
        var focusables = $$("a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex='-1'])", els.modal).filter(function (el) {
          return el.offsetParent !== null;
        });
        if (!focusables.length) return;
        var first = focusables[0];
        var last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    // Deep link: #demo-cafe opens preview directly
    if (location.hash.indexOf("#demo-") === 0) {
      var slug = location.hash.replace("#demo-", "");
      window.setTimeout(function () { openDemoModal(slug); }, 450);
    }
  }

  /* ---------- FAQ: one open at a time ---------- */
  function initFaq() {
    var items = $$(".faq-item");
    items.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        items.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });
  }

  /* ---------- Toast (reserved for future actions) ---------- */
  var toastTimer = null;
  function showToast(message) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 2800);
  }
  window.TherootxToast = showToast;

  /* ---------- Smooth scroll (Lenis) + scroll-driven FX ---------- */
  function initScrollFX() {
    var hero = $(".hero");
    var nav = $("#siteNav");
    var parallaxEls = $$("[data-parallax]");
    var scenes = $$("[data-scene]").map(function (el) {
      return { el: el, cards: $$(".step-card", el), process: el.classList.contains("scene-process") };
    });
    var pinQuery = window.matchMedia ? window.matchMedia("(min-height: 541px)") : null;
    var pinOK = !pinQuery || pinQuery.matches;
    var lenis = null;

    if (typeof window.Lenis === "function") {
      lenis = new window.Lenis({
        lerp: 0.085,
        wheelMultiplier: 1.05,
        smoothWheel: true,
        syncTouch: false,
        anchors: false
      });
      window.TherootxLenis = lenis;
    }

    // Thin reading-progress line at the top
    if (nav && !$(".scroll-progress", nav)) {
      var bar = document.createElement("span");
      bar.className = "scroll-progress";
      bar.setAttribute("aria-hidden", "true");
      nav.appendChild(bar);
    }
    var progress = nav ? $(".scroll-progress", nav) : null;
    var vh = window.innerHeight || 800;
    var lastY = -1;

    function clamp01(n) { return n < 0 ? 0 : n > 1 ? 1 : n; }

    function update() {
      var y = window.scrollY || window.pageYOffset || 0;
      if (y === lastY) return;
      lastY = y;

      if (progress) {
        var max = Math.max(1, document.documentElement.scrollHeight - vh);
        progress.style.transform = "scaleX(" + clamp01(y / max).toFixed(4) + ")";
      }

      if (hero) {
        var hh = hero.offsetHeight || vh;
        if (y <= hh + vh) {
          var p = clamp01(y / Math.max(hh * 0.82, 1));
          hero.style.setProperty("--hp", p.toFixed(4));
        }
      }

      for (var i = 0; i < parallaxEls.length; i++) {
        var el = parallaxEls[i];
        var r = el.getBoundingClientRect();
        if (r.bottom < -160 || r.top > vh + 160) continue;
        var speed = parseFloat(el.getAttribute("data-parallax")) || 0;
        var d = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
        if (d > 1) d = 1; else if (d < -1) d = -1;
        el.style.translate = "0 " + (d * speed * 100).toFixed(1) + "px";
      }

      // Pinned cinematic scenes: sticky panel stays framed while --sp runs 0 -> 1
      for (var s = 0; s < scenes.length; s++) {
        var sc = scenes[s];
        var sr = sc.el.getBoundingClientRect();
        var active = pinOK && sr.top < vh && sr.bottom > 0;
        if (sc.el.classList.contains("scene-anim") !== active) sc.el.classList.toggle("scene-anim", active);
        if (!active) continue;
        var range = Math.max(1, sr.height - vh);
        var sp = clamp01(-sr.top / range);
        sc.el.style.setProperty("--sp", sp.toFixed(4));
        if (sc.process) {
          var dp = sp * Math.max(0, sc.cards.length - 1);
          sc.el.style.setProperty("--dp", dp.toFixed(4));
          for (var c = 0; c < sc.cards.length; c++) {
            sc.cards[c].style.setProperty("--o", (c - dp).toFixed(3));
          }
        }
      }
    }

    window.addEventListener("resize", function () {
      vh = window.innerHeight || 800;
      pinOK = !pinQuery || pinQuery.matches;
      lastY = -1;
      update();
    }, { passive: true });
    if (pinQuery && pinQuery.addEventListener) {
      pinQuery.addEventListener("change", function () {
        pinOK = pinQuery.matches;
        lastY = -1;
        update();
      });
    }
    window.addEventListener("load", function () { lastY = -1; update(); });
    if (!lenis) window.addEventListener("scroll", update, { passive: true });

    function raf(time) {
      if (lenis) lenis.raf(time);
      update();
      window.requestAnimationFrame(raf);
    }
    if (window.requestAnimationFrame) window.requestAnimationFrame(raf);

    // Smooth in-page anchor scroll (nav, footer, CTAs)
    document.addEventListener("click", function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var href = a.getAttribute("href");
      if (!href || href === "#" || href.indexOf("#demo-") === 0) return;
      var target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      var offset = target.hasAttribute("data-scene") ? 0 : -86;
      if (lenis) lenis.scrollTo(target, { offset: offset, duration: 1.25 });
      else target.scrollIntoView({ behavior: "smooth", block: "start" });
      try { history.replaceState(null, "", href); } catch (err) {}
    });

    update();
  }

  /* ---------- Boot ---------- */
  function boot() {
    initCommon();
    initNav();
    initScrollFX();
    initHeroThemes();
    initReveal();
    initGallery();
    initModal();
    initFaq();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
