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
  // Phone / touch devices: STATIC zero-lag mode — koi scroll FX/parallax/pinned
  // scene/reveal/auto-cycle nahi, sirf native touch scroll. (Desktop ka cinematic
  // motion waise hi rehta hai.)
  var phoneMQ = null;
  try {
    phoneMQ = window.matchMedia("(hover: none) and (pointer: coarse)");
  } catch (e) {}
  var phoneMode = !!(phoneMQ && phoneMQ.matches);
  var currentLang = "en";
  function L(en, hi) { return currentLang === "en" ? en : hi; }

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

    var wasScrolled = null;
    function onScroll() {
      var scrolled = (window.scrollY || window.pageYOffset || 0) > 24;
      if (scrolled === wasScrolled) return;
      wasScrolled = scrolled;
      nav.classList.toggle("is-scrolled", scrolled);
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

    apply(hero.getAttribute("data-theme") || "mango");

    // Phone: hero ek hi theme par static — koi auto-cycle, image swap, preload
    // ya fade animation nahi (scroll ke saath compete karne wala kaam zero).
    if (phoneMode) return;

    // Hero screen se bahar ho to auto-cycle pause — neeche scroll karte waqt
    // har 4.2s me image swap/decode/animation ka kaam nahi hota.
    var heroVisible = true;
    if ("IntersectionObserver" in window) {
      try {
        new IntersectionObserver(function (entries) {
          heroVisible = entries[entries.length - 1].isIntersecting;
        }, { threshold: 0.01 }).observe(hero);
      } catch (e) {}
    }

    function preloadHeroSites() {
      if (typeof window.Image !== "function") return;
      var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
      if (conn && conn.saveData) return;
      var phoneFrame = $(".phone-frame", hero);
      var showPhone = phoneFrame ? window.getComputedStyle(phoneFrame).display !== "none" : true;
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

    // Baaki demo screenshots ko background me preload karo taaki switching turant lage.
    if (document.readyState === "complete") {
      window.setTimeout(preloadHeroSites, 900);
    } else {
      window.addEventListener("load", function () { window.setTimeout(preloadHeroSites, 900); });
    }

    // Har 4.2s me agla demo + theme apne aap badalta hai — hover, click ya scroll se rukta nahi.
    // (Tab hidden ya hero screen se bahar ho to pause; reduced motion me bhi soft fade ke saath chalta hai.)
    setInterval(function () {
      if (document.hidden || !heroVisible) return;
      apply(order[(index + 1) % order.length]);
    }, 4200);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = null;
  function initReveal() {
    // Phone: sab content turant visible, koi reveal transition nahi.
    if (phoneMode || !("IntersectionObserver" in window)) return;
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

  /* ---------- English / Hinglish toggle ---------- */
  function initLangToggle() {
    var els = $$("[data-en]");
    els.forEach(function (el) {
      if (typeof el.__hiHTML !== "string") el.__hiHTML = el.innerHTML;
    });

    // Default site language is English; a saved user choice (EN / Hinglish) wins.
    var saved = "en";
    try {
      var st = localStorage.getItem("therootx_lang_v1");
      if (st === "en" || st === "hi") saved = st;
    } catch (e) {}

    function apply(mode, persist) {
      currentLang = mode === "en" ? "en" : "hi";
      els.forEach(function (el) {
        var en = el.getAttribute("data-en");
        var html = currentLang === "en" && en !== null ? en : el.__hiHTML;
        if (typeof html === "string" && el.innerHTML !== html) el.innerHTML = html;
      });
      $$("[data-en-placeholder]").forEach(function (el) {
        var en = el.getAttribute("data-en-placeholder");
        var hi = el.getAttribute("data-hi-placeholder") || el.getAttribute("placeholder") || "";
        if (!el.hasAttribute("data-hi-placeholder")) el.setAttribute("data-hi-placeholder", hi);
        el.setAttribute("placeholder", currentLang === "en" ? en : hi);
      });
      $$("[data-lang-toggle]").forEach(function (btn) {
        btn.textContent = currentLang === "en" ? "हिं" : "EN";
        btn.classList.toggle("is-en", currentLang === "en");
        btn.setAttribute("aria-label", currentLang === "en" ? "Hinglish me dekho" : "Switch to English");
        btn.setAttribute("title", currentLang === "en" ? "Hinglish me dekho" : "Switch to English");
      });
      document.documentElement.setAttribute("lang", currentLang === "en" ? "en" : "hi");
      if (persist) {
        try { localStorage.setItem("therootx_lang_v1", currentLang); } catch (e2) {}
      }
      window.dispatchEvent(new CustomEvent("therootx:lang", { detail: { lang: currentLang } }));
      // Section heights badalte hain — scroll-driven values ko turant refresh karo.
      window.setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 0);
    }

    $$("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        apply(currentLang === "en" ? "hi" : "en", true);
      });
    });

    apply(saved, false);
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
        '<button type="button" class="demo-thumb" data-preview="' + demo.slug + '" aria-label="Preview ' + demo.name + " sample website" + '" style="background:' + (demo.color || "#ece4d3") + '">' +
          '<img src="assets/shots/' + demo.slug + '.jpg" alt="' + demo.name + ' — ' + demo.label + ' sample website" loading="lazy" width="1280" height="800" />' +
          '<span class="thumb-chip">' + demo.label + "</span>" +
          '<span class="thumb-num">' + num + "</span>" +
          '<span class="demo-thumb-hover"><span>▶ Live preview</span></span>' +
        "</button>" +
        '<div class="demo-body">' +
          '<div class="demo-title-row">' +
            '<h3 class="demo-name">' + demo.name + "</h3>" +
            '<span class="demo-cat">Sample ' + num + "</span>" +
          "</div>" +
          '<p class="demo-tagline">' + demo.tagline + "</p>" +
          '<div class="demo-foot">' +
            '<button type="button" class="demo-preview-btn" data-preview="' + demo.slug + '">Live preview ↗</button>' +
            '<a class="btn btn-ink demo-use-btn" href="' + signupUrl({ demo: demo.slug }) + '">Build like this →</a>' +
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
      grid.innerHTML = '<div class="demo-empty">Is category me abhi koi sample nahi hai — WhatsApp par custom website ke liye poocho!</div>';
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
    els.label.textContent = demo.label + " · Sample website";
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

  /* ---------- Rootx AI chat (free site assistant, rule-based; no network) ---------- */
  function initChat() {
    var root = $("#aiChat");
    var toggle = $("#aiChatToggle");
    var panel = $("#aiChatPanel");
    var log = $("#aiChatLog");
    var form = $("#aiChatForm");
    var input = $("#aiChatInput");
    var closeBtn = $("#aiChatClose");
    if (!root || !toggle || !panel || !log || !form || !input) return;

    var greeted = false;
    var busy = false;
    var greetEl = null;
    var replyTimer = null;

    function esc(t) {
      return String(t).replace(/[&<>"']/g, function (c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    }

    function greetingHTML() {
      return L(
        "Namaste! I'm <b>Rootx AI</b> — ask me about pricing, demos, process, e-commerce setup, domain, AI Assistant or add-ons.<br>Try a quick chip below, or type your question.",
        "Namaste! Main <b>Rootx AI</b> hoon — pricing, demos, process, e-commerce setup, domain, AI Assistant ya add-ons ke baare me kuch bhi poocho.<br>Neeche quick chip dabao ya apna sawaal likho."
      );
    }

    function addMsg(html, who, extraClass) {
      var el = document.createElement("div");
      el.className = "ai-msg " + (who === "user" ? "is-user" : "is-bot") + (extraClass ? " " + extraClass : "");
      if (who === "user") el.textContent = html; else el.innerHTML = html;
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    function setTyping() {
      var el = document.createElement("div");
      el.className = "ai-msg is-bot is-typing";
      el.setAttribute("aria-label", L("Typing…", "Type kar raha hoon…"));
      el.innerHTML = "<i></i><i></i><i></i>";
      log.appendChild(el);
      log.scrollTop = log.scrollHeight;
      return el;
    }

    function link(href, label) {
      return '<a href="' + href + '">' + label + "</a>";
    }

    function answerFor(raw) {
      var t = String(raw || "").toLowerCase();
      var has = function (re) { return re.test(t); };

      if (has(/\b(domain|url|website name|\.com|\.in|dns|hosting)\b/)) {
        return L(
          "<b>Domain & hosting</b>\nDomain is booked in your name at <b>actual / market cost</b> — no fixed domain price is shown on the site. Already have a domain? Connecting it is free.\nStatic hosting + SSL setup is <b>FREE</b> (GitHub Pages / Cloudflare Pages).",
          "<b>Domain & hosting</b>\nDomain aapke naam par <b>actual / market cost</b> par book hota hai — site par koi fixed domain price nahi dikhaya jata. Apna domain hai? Connect karna free hai.\nStatic hosting + SSL setup <b>FREE</b> hai (GitHub Pages / Cloudflare Pages)."
        );
      }
      if (has(/\b(e-?com|ecommerce|online store|store setup|amazon|flipkart|product listing|product thumbnail|marketplace|seller|shopify)\b/)) {
        return L(
          "<b>Complete E-commerce Setup — ₹6,999</b>\n• Store setup + product listing (up to 30 products)\n• Logo + brand kit, 3 product thumbnails\n• Payment / UPI + WhatsApp order flow\n• Marketplace listing guidance (Amazon / Flipkart)\nTimeline: 10–14 days. " + link("#ecom", "E-com section dekho →"),
          "<b>Complete E-commerce Setup — ₹6,999</b>\n• Store setup + product listing (30 products tak)\n• Logo + brand kit, 3 product thumbnails\n• Payment / UPI + WhatsApp order flow\n• Marketplace listing guidance (Amazon / Flipkart)\nTimeline: 10–14 days. " + link("#ecom", "E-com section dekho →")
        );
      }
      if (has(/\b(ai|chatbot|chat bot|chat assistant|assistant|automation|auto update|whatsapp update)\b/)) {
        return L(
          "<b>AI Assistant (paid add-on) — ₹6,999</b>\nA 24/7 AI chat widget on your own website: answers customer questions, captures leads and hands over to WhatsApp. Included free in the <b>Signature ₹30,000</b> plan (with 1-year Care Plan). All 12 demos have an AI preview option.\nThis chat on Therootx is free — for your site it's a paid add-on. " + link("#pricing", "Pricing dekho →"),
          "<b>AI Assistant (paid add-on) — ₹6,999</b>\nAapki website par 24/7 AI chat widget: customer ke sawaal answer kare, leads capture kare aur WhatsApp par handover kare. <b>Signature ₹30,000</b> plan me free included hai (1 saal ke Care Plan ke saath). Saare 12 demos par AI preview option hai.\nTherootx par ye chat free hai — aapki site ke liye ye paid add-on hai. " + link("#pricing", "Pricing dekho →")
        );
      }
      if (has(/\b(animation|motion|scroll effect|scroll scene|parallax|add-?on|addon|extra)\b/)) {
        return L(
          "<b>Animation Pack (paid add-on) — ₹7,999</b>\nPremium cinematic scroll scenes, parallax, reveals and micro-interactions on any plan. Signature already includes advanced animation, AI Assistant and a 1-year Care Plan. Extra Care Plan is ₹2,500/year. " + link("#pricing", "Add-ons dekho →"),
          "<b>Animation Pack (paid add-on) — ₹7,999</b>\nKisi bhi plan par premium cinematic scroll scenes, parallax, reveals aur micro-interactions. Signature me advanced animation, AI Assistant aur 1 saal ka Care Plan already included hai. Extra Care Plan ₹2,500/saal hai. " + link("#pricing", "Add-ons dekho →")
        );
      }
      if (has(/\b(care|maintenance|support|update|backup|uptime)\b/)) {
        return L(
          "<b>Care Plan — ₹2,500/year (optional)</b>\nAfter launch: 1–2 small updates every month, backup + uptime check, domain renewal reminders and hosting/SSL fixes. " + link("#pricing", "Pricing dekho →"),
          "<b>Care Plan — ₹2,500/saal (optional)</b>\nSite live hone ke baad: har month 1–2 chhote updates, backup + uptime check, domain renewal reminder aur hosting/SSL issue fix. " + link("#pricing", "Pricing dekho →")
        );
      }
      if (has(/\b(payment|advance|upi|bank|emi|instal?ment|refund|token)\b/)) {
        return L(
          "<b>Payment</b>\nNo payment to send a brief. Once scope is confirmed: <b>50% advance</b> to start, <b>50% before going live</b> via UPI / bank transfer. Hosting + SSL setup is free; domain is at actual cost.",
          "<b>Payment</b>\nBrief bhejne ke liye koi payment nahi. Scope confirm hone par: shuru karne ke liye <b>50% advance</b>, <b>live hone se pehle 50%</b> — UPI / bank transfer se. Hosting + SSL setup free; domain actual cost par."
        );
      }
      if (has(/\b(process|how it works|how does|step|register|sign ?up|start|kaise shuru|order|timeline|days|kitne din|delivery|time)\b/)) {
        return L(
          "<b>How it works — 4 steps</b>\n1. Share your idea — no demo needed (2 min)\n2. Register free & send your brief (5 min)\n3. We design & build it custom, you review (as per plan)\n4. Site goes live + full handover\nLaunch 3 days · Growth 10–14 · Signature 14–18 · E-com 10–14. " + link("auth.html?mode=signup", "Register free →"),
          "<b>How it works — 4 steps</b>\n1. Apna idea bhejo — koi demo zaroori nahi (2 min)\n2. Free register karo & brief bhejo (5 min)\n3. Hum custom design & build karte hain, aap review karo (plan ke hisaab se)\n4. Site live + poora handover\nLaunch 3 din · Growth 10–14 · Signature 14–18 · E-com 10–14. " + link("auth.html?mode=signup", "Register free →")
        );
      }
      if (has(/\b(whatsapp|contact|human|talk|call|phone|baat|agent|owner)\b/)) {
        return L(
          "Seedha baat karni hai? WhatsApp par message karo: <b>+91 78288 54123</b> — reply usually within a few hours. Use the WhatsApp link below this chat.",
          "Seedha baat karni hai? WhatsApp par message karo: <b>+91 78288 54123</b> — reply usually kuch hi ghanton me. Is chat ke neeche WhatsApp link hai."
        );
      }
      if (has(/\b(demo|demos|sample|portfolio|design|template|example)\b/)) {
        return L(
          "There are <b>12 sample websites</b> — café, restaurant, salon, gym, clinic, real estate, fashion, travel, events, portfolio, agency and coaching. They are only examples of our work — no demo or template is delivered in any plan; your website is custom-built from scratch with your logo, colours and content. " + link("#demos", "See samples →"),
          "<b>12 sample websites</b> hain — café, restaurant, salon, gym, clinic, real estate, fashion, travel, events, portfolio, agency aur coaching. Ye sirf hamare kaam ke examples hain — kisi bhi plan me demo ya template deliver nahi hota; aapki website aapke logo, colours aur content ke saath scratch se custom banti hai. " + link("#demos", "Samples dekho →")
        );
      }
      if (has(/\b(seo|google|ranking|search console|business profile|listing)\b/)) {
        return L(
          "<b>SEO & Google</b>\nBasic on-page SEO + Search Console setup is included. Growth adds Google Business Profile setup; Signature adds technical SEO + schema + local SEO and a 1-year Care Plan. " + link("#pricing", "Plans dekho →"),
          "<b>SEO & Google</b>\nBasic on-page SEO + Search Console setup included hai. Growth me Google Business Profile setup; Signature me technical SEO + schema + local SEO aur 1 saal ka Care Plan. " + link("#pricing", "Plans dekho →")
        );
      }
      if (has(/\b(hi|hello|hey|namaste|namaskar|hola|salaam)\b/) && t.split(/\s+/).length <= 5) {
        return L(
          "Hello! How can I help with your website? Ask about pricing, e-com setup, domain or AI add-on.",
          "Namaste! Aapki website me kaise help karun? Pricing, e-com setup, domain ya AI add-on ke baare me poocho."
        );
      }
      if (has(/\b(prices?|pricing|costs?|plans?|packages?|budget|charges?|fees?|kitna|kitne|kharcha|rates?)\b/)) {
        return L(
          "<b>Plans</b>\n• Launch — ₹10,000 (up to 5 basic pages, no heavy animations, delivery in 3 days)\n• Growth — ₹20,000 (up to 8 custom pages + custom animations + content polish)\n• Signature — ₹30,000 (up to 12 pages, high-performance animated website + AI assistant + 1-year Care Plan included)\n• E-com Setup — ₹6,999 (complete store setup, listing, logo, thumbnails)\n\nOptional: Animation Pack ₹7,999 · AI Assistant ₹6,999 · Care Plan ₹2,500/year. Domain is separate at actual cost. " + link("#pricing", "Full pricing dekho →"),
          "<b>Plans</b>\n• Launch — ₹10,000 (5 basic pages tak, koi heavy animations nahi, 3 din me delivery)\n• Growth — ₹20,000 (8 custom pages tak + custom animations + content polish)\n• Signature — ₹30,000 (12 pages tak, high-performance animated website + AI assistant + 1 saal Care Plan included)\n• E-com Setup — ₹6,999 (complete store setup, listing, logo, thumbnails)\n\nOptional: Animation Pack ₹7,999 · AI Assistant ₹6,999 · Care Plan ₹2,500/saal. Domain actual cost par alag. " + link("#pricing", "Full pricing dekho →")
        );
      }
      return L(
        "I didn't quite catch that. I can answer questions about <b>pricing, plans, e-com setup, domain, AI Assistant, animations, process and payments</b>. Type a keyword or pick a chip. For anything else, WhatsApp us: +91 78288 54123.",
        "Ye sawaal mujhe clear nahi mila. Main <b>pricing, plans, e-com setup, domain, AI Assistant, animations, process aur payment</b> ke baare me answer kar sakta hoon. Koi keyword likho ya chip dabao. Baaki kisi cheez ke liye WhatsApp karo: +91 78288 54123."
      );
    }

    function ensureGreeting() {
      if (greeted) return;
      greeted = true;
      greetEl = addMsg(greetingHTML(), "bot");
    }

    function ask(text) {
      var q = String(text || "").trim();
      if (!q || busy) return;
      ensureGreeting();
      addMsg(q, "user");
      input.value = "";
      busy = true;
      var typing = setTyping();
      var delay = reduceMotion ? 220 : 420;
      replyTimer = setTimeout(function () {
        if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
        addMsg(answerFor(q), "bot");
        busy = false;
      }, delay);
    }

    function openChat() {
      panel.hidden = false;
      root.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
      ensureGreeting();
      window.setTimeout(function () {
        try { input.focus({ preventScroll: true }); } catch (e) { input.focus(); }
      }, 60);
    }

    function closeChat() {
      panel.hidden = true;
      root.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      if (toggle.focus) toggle.focus({ preventScroll: true });
    }

    toggle.addEventListener("click", function () {
      if (panel.hidden) openChat(); else closeChat();
    });
    if (closeBtn) closeBtn.addEventListener("click", closeChat);

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      ask(input.value);
    });

    var chips = $("#aiChatChips");
    if (chips) {
      chips.addEventListener("click", function (e) {
        var b = e.target.closest("[data-chat-q]");
        if (!b) return;
        var map = {
          pricing: L("What are your plans and prices?", "Plans aur prices kya hain?"),
          ecom: L("Tell me about e-commerce setup.", "E-commerce setup ke baare me batao."),
          ai: L("Tell me about the AI add-on.", "AI add-on ke baare me batao."),
          domain: L("What about domain and hosting?", "Domain aur hosting ka kya scene hai?"),
          process: L("How does the process work?", "Process kaise kaam karta hai?")
        };
        ask(map[b.getAttribute("data-chat-q")] || b.textContent);
      });
    }

    log.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeChat();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !panel.hidden) closeChat();
    });

    // Language badalne par chat UI strings + greeting update karo
    window.addEventListener("therootx:lang", function () {
      var sub = root.querySelector("[data-chat-sub]");
      var online = root.querySelector("[data-chat-online]");
      input.placeholder = L("Type your question…", "Apna sawaal likho…");
      input.setAttribute("aria-label", L("Type your question", "Apna sawaal likho"));
      toggle.setAttribute("aria-label", L("Ask Rootx AI a question", "Rootx AI se apna sawaal poocho"));
      if (sub) sub.textContent = L("Ask, get instant answers", "Poocho, turant jawab");
      if (online) online.textContent = L("Online · free help, 24/7", "Online · free help, 24/7");
      if (greetEl && log.children.length === 1) greetEl.innerHTML = greetingHTML();
    });
    // Fire once so placeholder matches the initial language state
    window.dispatchEvent(new CustomEvent("therootx:lang", { detail: { lang: currentLang } }));

    window.TherootxChat = { open: openChat, close: closeChat, ask: ask };
  }

  /* ---------- Smooth scroll (Lenis) + scroll-driven FX ---------- */
  // Phone/touch par ye poora block skip: native touch scroll + static layout
  // (CSS phone block scenes ko normal flow me kar deta hai).
  function onAnchorClick(e, lenis) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href || href === "#" || href.indexOf("#demo-") === 0) return;
    var target = document.getElementById(href.slice(1));
    if (!target) return;
    e.preventDefault();
    var offset = target.hasAttribute("data-scene") && !phoneMode ? 0 : 86;
    if (lenis && !phoneMode) {
      lenis.scrollTo(target, { offset: -offset, duration: 1.25 });
    } else {
      // Native scroll (phone par browser-composited smooth, zero JS per frame).
      var top = Math.max(0, Math.round(target.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0) - offset));
      try {
        window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      } catch (err) {
        window.scrollTo(0, top);
      }
    }
    try { history.replaceState(null, "", href); } catch (err) {}
  }

  function initScrollFX() {
    // Phone: zero scroll-linked JS. Lenis ke sirf modal lock ke liye chhota stub
    // (wahi html classes jo asli Lenis lagata hai, taaki modal open par scroll lock ho).
    if (phoneMode) {
      if (!window.TherootxLenis) {
        try { document.documentElement.classList.add("lenis", "lenis-smooth"); } catch (e) {}
        window.TherootxLenis = {
          options: { syncTouch: false },
          isStopped: false,
          stop: function () {
            this.isStopped = true;
            document.documentElement.classList.add("lenis-stopped");
          },
          start: function () {
            this.isStopped = false;
            document.documentElement.classList.remove("lenis-stopped");
          }
        };
      }
      document.addEventListener("click", function (e) { onAnchorClick(e, null); });
      return;
    }

    var hero = $(".hero");
    var nav = $("#siteNav");
    var parallaxEls = $$("[data-parallax]");
    var parallaxSpeed = parallaxEls.map(function (el) { return parseFloat(el.getAttribute("data-parallax")) || 0; });
    var scenes = $$("[data-scene]").map(function (el) {
      return { el: el, cards: $$(".step-card", el), process: el.classList.contains("scene-process") };
    });
    var pinQuery = window.matchMedia ? window.matchMedia("(min-height: 541px)") : null;
    var pinOK = !pinQuery || pinQuery.matches;
    var cineEls = $$("[data-cine]");
    // --hp inhi elements par consume hota hai (CSS @property inherits:false ke saath
    // sirf ye chhote elements recalc hote hain, poora hero subtree nahi).
    var hpEls = hero ? $$(".hero-title, .line-a, .line-b, .browser-frame, .phone-frame, .sticker-orbit, .sticker-from, .sticker-open, .hero-foot, .ticker-track", hero) : [];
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
    var parallaxRects = new Array(parallaxEls.length);
    var cineRects = new Array(cineEls.length);
    var sceneRects = new Array(scenes.length);

    function clamp01(n) { return n < 0 ? 0 : n > 1 ? 1 : n; }

    function update() {
      var y = window.scrollY || window.pageYOffset || 0;
      if (y === lastY) return;
      lastY = y;

      // ---- READ PHASE: pehle saare measurements, phir koi style write nahi ----
      var docH = progress ? document.documentElement.scrollHeight : 0;
      var hh = hero ? (hero.offsetHeight || vh) : 0;
      var i;
      for (i = 0; i < parallaxEls.length; i++) parallaxRects[i] = parallaxEls[i].getBoundingClientRect();
      for (i = 0; i < cineEls.length; i++) cineRects[i] = cineEls[i].getBoundingClientRect();
      for (i = 0; i < scenes.length; i++) sceneRects[i] = scenes[i].el.getBoundingClientRect();

      // ---- WRITE PHASE ----
      if (progress) {
        var max = Math.max(1, docH - vh);
        progress.style.transform = "scaleX(" + clamp01(y / max).toFixed(4) + ")";
      }

      if (hero && y <= hh + vh) {
        var hp = clamp01(y / Math.max(hh * 0.82, 1)).toFixed(4);
        hero.style.setProperty("--hp", hp);
        for (i = 0; i < hpEls.length; i++) hpEls[i].style.setProperty("--hp", hp);
      }

      for (i = 0; i < parallaxEls.length; i++) {
        var r = parallaxRects[i];
        if (r.bottom < -160 || r.top > vh + 160) continue;
        var d = ((r.top + r.height / 2) - vh / 2) / (vh / 2 + r.height / 2);
        if (d > 1) d = 1; else if (d < -1) d = -1;
        parallaxEls[i].style.translate = "0 " + (d * parallaxSpeed[i] * 100).toFixed(1) + "px";
      }

      // Cinematic transparent sections: --cp 0 -> 1 while the section crosses the viewport
      for (i = 0; i < cineEls.length; i++) {
        var cr = cineRects[i];
        if (cr.bottom < -200 || cr.top > vh + 200) continue;
        var cp = clamp01((vh - cr.top) / Math.max(1, vh + cr.height)).toFixed(4);
        cineEls[i].style.setProperty("--cp", cp);
      }

      // Pinned cinematic scenes: sticky panel stays framed while --sp runs 0 -> 1
      for (i = 0; i < scenes.length; i++) {
        var sc = scenes[i];
        var sr = sceneRects[i];
        var active = pinOK && sr.top < vh && sr.bottom > 0;
        if (sc.el.classList.contains("scene-anim") !== active) sc.el.classList.toggle("scene-anim", active);
        if (!active) continue;
        var range = Math.max(1, sr.height - vh);
        var sp = clamp01(-sr.top / range);
        sc.el.style.setProperty("--sp", sp.toFixed(4));
        if (sc.process) {
          var done = sp > 0.86;
          if (sc.el.classList.contains("is-complete") !== done) sc.el.classList.toggle("is-complete", done);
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

    var rafId = 0;
    function raf(time) {
      rafId = 0;
      if (lenis) lenis.raf(time);
      update();
      rafId = window.requestAnimationFrame(raf);
    }
    if (window.requestAnimationFrame) rafId = window.requestAnimationFrame(raf);

    document.addEventListener("click", function (e) { onAnchorClick(e, lenis); });

    update();
  }

  /* ---------- Process steps: manual 1-card carousel ---------- */
  // #process ab scroll-pinned nahi hai: ek time par sirf 1 card dikhta hai.
  // Left/right arrow buttons, dots, keyboard ← → aur mouse drag/touch swipe se
  // manually move hota hai. Koi auto-play nahi.
  function initProcessSteps() {
    var deck = $("[data-step-deck]");
    if (!deck) return;
    var grid = $(".steps-grid", deck);
    var cards = $$(".step-card", deck);
    if (!grid || !cards.length) return;

    var prev = $("[data-step-prev]", deck);
    var next = $("[data-step-next]", deck);
    var dots = $$("[data-step-to]", deck);
    var nowEl = $("[data-step-now]", deck);
    var totalEl = $("[data-step-total]", deck);
    var section = deck.closest(".scene-process") || deck;
    var total = cards.length;
    var idx = 0;

    function pad2(n) { return (n < 10 ? "0" : "") + n; }

    function render() {
      grid.style.setProperty("--step-index", String(idx));
      grid.setAttribute("data-step-index", String(idx));
      for (var i = 0; i < cards.length; i++) {
        var active = i === idx;
        cards[i].classList.toggle("is-active", active);
        if (active) cards[i].setAttribute("aria-hidden", "false");
        else cards[i].setAttribute("aria-hidden", "true");
        if ("inert" in cards[i]) cards[i].inert = !active;
        else if (active) cards[i].removeAttribute("inert");
        else cards[i].setAttribute("inert", "");
      }
      for (var d = 0; d < dots.length; d++) {
        var on = d === idx;
        dots[d].classList.toggle("is-active", on);
        dots[d].setAttribute("aria-selected", on ? "true" : "false");
        if (on) dots[d].setAttribute("aria-current", "true");
        else dots[d].removeAttribute("aria-current");
      }
      if (prev) {
        prev.disabled = idx === 0;
        prev.setAttribute("aria-disabled", String(idx === 0));
      }
      if (next) {
        next.disabled = idx === total - 1;
        next.setAttribute("aria-disabled", String(idx === total - 1));
      }
      if (nowEl) nowEl.textContent = pad2(idx + 1);
      if (totalEl) totalEl.textContent = pad2(total);
    }

    function go(n) {
      n = Math.max(0, Math.min(total - 1, n));
      if (n === idx) return;
      idx = n;
      render();
    }

    if (prev) prev.addEventListener("click", function () { go(idx - 1); });
    if (next) next.addEventListener("click", function () { go(idx + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { go(i); });
    });

    // Keyboard ← → (jab process section screen par ho aur user kisi input me na likh raha ho)
    document.addEventListener("keydown", function (e) {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
      var t = e.target;
      if (t && t.closest && t.closest("input, textarea, select, [contenteditable='true'], .ai-chat, #demoModal, #siteNav")) return;
      var modal = $("#demoModal");
      if (modal && modal.classList.contains("is-open")) return;
      var r = section.getBoundingClientRect();
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;
      var overlap = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (overlap < Math.min(220, r.height * 0.35)) return;
      if (e.key === "ArrowLeft") go(idx - 1);
      else if (e.key === "ArrowRight") go(idx + 1);
      else if (e.key === "Home") go(0);
      else go(total - 1);
      e.preventDefault();
    });

    // Touch swipe (horizontal)
    var touchX = null, touchY = null;
    deck.addEventListener("touchstart", function (e) {
      if (e.touches.length !== 1) { touchX = null; return; }
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    }, { passive: true });
    deck.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var t = e.changedTouches && e.changedTouches[0];
      if (!t) { touchX = null; return; }
      var dx = t.clientX - touchX;
      var dy = t.clientY - touchY;
      touchX = touchY = null;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.25) go(dx < 0 ? idx + 1 : idx - 1);
    }, { passive: true });
    deck.addEventListener("touchcancel", function () { touchX = touchY = null; }, { passive: true });

    // Mouse / pen drag on card
    var dragX = null, dragY = null, dragging = false;
    var viewport = $(".steps-viewport", deck);
    if (viewport) {
      viewport.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "touch" || (e.pointerType === "mouse" && e.button !== 0)) return;
        if (e.target.closest && e.target.closest("button, a, input, textarea, select")) return;
        dragging = true;
        dragX = e.clientX;
        dragY = e.clientY;
      });
    }
    window.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      if (e.cancelable && Math.abs(e.clientX - dragX) > 8) e.preventDefault();
    }, { passive: false });
    function endDrag(e) {
      if (!dragging) return;
      dragging = false;
      var dx = e.clientX - dragX;
      var dy = e.clientY - dragY;
      dragX = dragY = null;
      if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.25) go(dx < 0 ? idx + 1 : idx - 1);
    }
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", function () { dragging = false; dragX = dragY = null; });

    render();
  }

  /* ---------- Boot ---------- */
  function boot() {
    initCommon();
    initNav();
    initScrollFX();
    initProcessSteps();
    initHeroThemes();
    initReveal();
    initGallery();
    initModal();
    initFaq();
    initChat();
  }

  // app.js sits at the end of <body>, so the DOM is already parsed here — apply the
  // language (English default) immediately so no Hinglish text flashes before boot.
  initLangToggle();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
