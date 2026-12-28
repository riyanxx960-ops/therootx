/* ============================================================
   THEROOTX STUDIO — LANDING SCRIPT
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.THEROOTX_CONFIG || {};
  var Store = window.TherootxStore || null;
  var loginEnabled = cfg.loginEnabled === true;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = false;
  try {
    reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (e) {}
  // Phone / touch devices: STATIC zero-lag mode — no scroll FX, parallax, pinned
  // scenes, reveals or auto-cycle; only native touch scroll. (Desktop keeps the
  // cinematic motion.)
  var phoneMQ = null;
  try {
    phoneMQ = window.matchMedia("(hover: none) and (pointer: coarse)");
  } catch (e) {}
  var phoneMode = !!(phoneMQ && phoneMQ.matches);

  /* ---------- Shared links / year / account aware nav ---------- */
  function initCommon() {
    if (Store) {
      $$("a.js-wa").forEach(function (a) {
        a.href = Store.waLink(a.getAttribute("data-wa-text") || "Hi Therootx! I want to get a website built. Let's talk.");
        a.target = "_blank";
        a.rel = "noopener";
      });

      var ctaLinks = $$("[data-cta-link]").map(function (el) {
        return { el: el, html: el.innerHTML, href: el.getAttribute("href") };
      });
      // Links that open the brief form directly in the HTML.
      var dashLinks = loginEnabled ? $$('a[href^="dashboard.html"]').map(function (el) {
        return { el: el, href: el.getAttribute("href") };
      }) : [];
      var applyAuthLinks = function () {
        // Login is OFF for now: hide every account link and keep all CTAs
        // pointing straight at the brief form (dashboard.html).
        if (!loginEnabled) {
          $$("[data-account-link]").forEach(function (el) {
            el.hidden = true;
            el.style.display = "none";
          });
          ctaLinks.forEach(function (item) {
            if (item.href) item.el.href = item.href;
            if (item.el.closest(".nav-mobile-actions") && item.html) item.el.innerHTML = item.html;
          });
          return;
        }
        var user = null;
        try { user = Store.currentUser(); } catch (e) {}
        $$("[data-account-link]").forEach(function (el) {
          el.hidden = false;
          el.style.display = "";
          el.textContent = user ? "My dashboard" : "Log in";
          el.href = user ? "dashboard.html" : "auth.html";
        });
        dashLinks.forEach(function (item) {
          item.el.href = user ? item.href : "auth.html?mode=signup&next=" + encodeURIComponent(item.href);
        });
        ctaLinks.forEach(function (item) {
          var el = item.el;
          if (user) {
            el.href = "dashboard.html";
            if (el.classList.contains("nav-login")) return;
            if (el.closest(".nav-mobile-actions")) el.textContent = "New project";
          } else {
            el.href = "auth.html?mode=signup";
            if (el.closest(".nav-mobile-actions") && item.html) el.innerHTML = item.html;
          }
        });
      };
      applyAuthLinks();
      window.addEventListener("therootx:auth", applyAuthLinks);
      if (typeof Store.whenReady === "function") Store.whenReady().then(applyAuthLinks).catch(function () {});
    }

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
  // Each colour theme is paired with a full real demo website preview.
  // The browser frame shows the demo's desktop screenshot, the phone frame its mobile screenshot.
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
      // Even with Reduced Motion, a soft fade runs (no scale/move).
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

    // Phone: the hero stays static on a single theme — no auto-cycle, image swap,
    // preload or fade animation (nothing competing with scroll).
    if (phoneMode) return;

    // Pause auto-cycle when the hero is off-screen — while scrolling down,
    // there is no image swap/decode/animation work every 4.2s.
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

    // Preload the remaining demo screenshots in the background so switching feels instant.
    if (document.readyState === "complete") {
      window.setTimeout(preloadHeroSites, 900);
    } else {
      window.addEventListener("load", function () { window.setTimeout(preloadHeroSites, 900); });
    }

    // Every 4.2s the next demo + theme changes automatically — it does not stop on hover, click or scroll.
    // (Pauses when the tab is hidden or the hero is off-screen; still runs with a soft fade under reduced motion.)
    setInterval(function () {
      if (document.hidden || !heroVisible) return;
      apply(order[(index + 1) % order.length]);
    }, 4200);
  }

  /* ---------- Reveal on scroll ---------- */
  var revealObserver = null;
  function initReveal() {
    // Phone: all content is visible immediately, no reveal transition.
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
    if (!loginEnabled) return next;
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
      grid.innerHTML = '<div class="demo-empty">No samples in this category yet — message us on WhatsApp for a custom website!</div>';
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
      return "Hi! I'm <b>Rootx AI</b> — ask me about pricing, demos, process, e-commerce setup, domain, AI Assistant or add-ons.<br>Try a quick chip below, or type your question.";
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
      el.setAttribute("aria-label", "Typing…");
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
        return "<b>Domain & hosting</b>\nDomain is booked in your name at <b>actual / market cost</b> — no fixed domain price is shown on the site. Already have a domain? Connecting it is free.\nWe set up <b>free hosting on a free-tier plan</b> (GitHub Pages / Cloudflare Pages) with SSL included. Paid hosting is only needed if your project requires a database, login system or similar backend, and is billed at actual cost in your name.";
      }
      if (has(/\b(e-?com|ecommerce|online store|store setup|amazon|flipkart|meesho|product listing|product thumbnail|marketplace|seller|shopify)\b/)) {
        return "<b>Complete E-commerce Setup — ₹6,999</b>\n• Complete store setup + delivery & order settings\n• Up to 30 product listings\n• Logo + brand kit, 3 product thumbnails\n• Payment / UPI + WhatsApp order flow\n• Seller account setup on Amazon, Flipkart & Meesho (platform fees, if any, at actuals)\nTimeline: 10–14 days. " + link("#ecom", "See E-com section →");
      }
      if (has(/\b(ai|chatbot|chat bot|chat assistant|assistant|automation|auto update|whatsapp update)\b/)) {
        return "<b>AI Assistant (paid add-on) — ₹6,999</b>\nA 24/7 AI chat widget on your own website: answers customer questions, captures leads and hands over to WhatsApp. Included in the <b>Signature ₹30,000</b> plan. Setup is included; third-party AI usage charges, if any, are billed monthly at actual cost. All 13 demos have an AI preview option.\nThis chat on Therootx is free — for your site it's a paid add-on. " + link("#pricing", "See pricing →");
      }
      if (has(/\b(animation|motion|scroll effect|scroll scene|parallax|add-?on|addon|extra)\b/)) {
        return "<b>Animation Pack (paid add-on) — ₹7,999</b>\nPremium cinematic scroll scenes, word-by-word hero and section titles, focus-pull media, floating accents, left-to-right scrolling tickers, parallax, scroll progress and micro-interactions on any plan. Signature already includes advanced animation and AI Assistant. Care Plan is optional at ₹2,500/year. " + link("#pricing", "See add-ons →");
      }
      if (has(/\b(care|maintenance|support|update|backup|uptime|bug|fix|fixes)\b/)) {
        return "<b>Maintenance & support</b>\nSignature includes <b>7 days of free bug fixes after delivery</b> for issues in the delivered scope. After that, optional maintenance is <b>₹500–1,000/month</b> depending on update needs.\n<b>Care Plan — ₹2,500/year (optional):</b> 1–2 small updates every month, backup + uptime check, domain renewal reminders and hosting/SSL fixes. " + link("#pricing", "See pricing →");
      }
      if (has(/\b(payment|advance|upi|bank|emi|instal?ment|refund|token|gateway|google sheet|records?)\b/)) {
        return "<b>Payment & records</b>\nNo payment to send a brief. Once scope is confirmed: <b>50% advance</b> to start, <b>50% before going live</b> via UPI / bank transfer. Free hosting setup on a free-tier plan (SSL included); domain is at actual cost.\nSignature also includes <b>payment gateway setup</b> (UPI &amp; cards; international cards subject to approval — gateway fees extra) and <b>basic order &amp; customer records in a Google Sheet</b>.";
      }
      if (has(/\b(process|how it works|how does|step|register|sign ?up|start|kaise shuru|order|timeline|days|kitne din|delivery|time)\b/)) {
        var step2 = loginEnabled ? "2. Register free & send your brief (5 min)" : "2. Send your brief — no account needed (2 min)";
        return "<b>How it works — 4 steps</b>\n1. Share your idea — no demo needed (2 min)\n" + step2 + "\n3. We design & build it custom, you review (as per plan)\n4. Site goes live + full handover\nLaunch 3 days after receiving content · Growth 10–14 days · Signature 14–18 days · E-com 10–14 days. " + (loginEnabled ? link("auth.html?mode=signup", "Register free →") : link("dashboard.html", "Send your brief →"));
      }
      if (has(/\b(whatsapp|contact|human|talk|call|phone|baat|agent|owner)\b/)) {
        return "Want to talk directly? Tap <b>Chat with us</b> below this chat — replies usually within a few hours.";
      }
      if (has(/\b(demo|demos|sample|portfolio|design|template|example)\b/)) {
        return "There are <b>13 sample websites</b> — café, restaurant, salon, gym, clinic, real estate, fashion, travel, events, portfolio, agency, coaching and law firm (advocate). They are only examples of our work — no demo or template is delivered in any plan; your website is custom-built from scratch with your logo, colours and content. " + link("#demos", "See samples →");
      }
      if (has(/\b(seo|google|ranking|search console|business profile|listing)\b/)) {
        return "<b>SEO & Google</b>\nBasic on-page SEO + Search Console setup is included. Growth adds Google Business Profile setup; Signature adds technical SEO + schema + local SEO. " + link("#pricing", "See plans →");
      }
      if (has(/\b(profiles?|bios?|team|faculty|trainers?|stylists?|doctors?)\b/)) {
        return "<b>Team / expert profiles</b>\nProfiles show a team member or expert with name, role, qualification, experience and focus details. Launch <b>₹10,000 — 1 profile</b>, Growth <b>₹20,000 — 3 profiles</b>, Signature <b>₹30,000 — 5 profiles</b>. All 13 demos preview sample profiles by plan; extra profiles are quoted separately. " + link("#pricing", "See plans →");
      }
      if (has(/\b(hi|hello|hey|namaste|namaskar|hola|salaam)\b/) && t.split(/\s+/).length <= 5) {
        return "Hello! How can I help with your website? Ask about pricing, e-com setup, domain or AI add-on.";
      }
      if (has(/\b(prices?|pricing|costs?|plans?|packages?|budget|charges?|fees?|kitna|kitne|kharcha|rates?)\b/)) {
        return "<b>Plans</b>\n• Launch — ₹10,000 (up to 5 basic pages, 1 profile, no heavy animations, delivery in 3 days after receiving content)\n• Growth — ₹20,000 (up to 8 custom pages, 3 profiles + smooth spring animations, animated counters & content polish)\n• Signature — ₹30,000 (up to 12 pages, 5 profiles, premium cinematic animations incl. left-to-right scrolling tickers + AI assistant included, payment gateway setup — gateway fees extra, basic Google Sheet order records, 7-day free bug fixes after delivery, optional maintenance ₹500–1,000/month)\n• E-com Setup — ₹6,999 (complete store setup, delivery & order settings, up to 30 listings, logo, brand kit, 3 thumbnails)\n\nProfiles: Launch 1 · Growth 3 · Signature 5. Free hosting setup on a free-tier plan (SSL included). Optional: Animation Pack ₹7,999 · AI Assistant ₹6,999 (AI usage charges, if any, billed monthly at actual cost) · Care Plan ₹2,500/year. Domain is separate at actual cost. " + link("#pricing", "See full pricing →");
      }
      return "I didn't quite catch that. I can answer questions about <b>pricing, plans, e-com setup, domain, AI Assistant, animations, process and payments</b>. Type a keyword or pick a chip. For anything else, tap <b>Chat with us</b> below this chat.";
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
          pricing: "What are your plans and prices?",
          ecom: "Tell me about e-commerce setup.",
          ai: "Tell me about the AI add-on.",
          domain: "What about domain and hosting?",
          process: "How does the process work?"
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

    window.TherootxChat = { open: openChat, close: closeChat, ask: ask };
  }

  /* ---------- Smooth scroll (Lenis) + scroll-driven FX ---------- */
  // On phone/touch this whole block is skipped: native touch scroll + static layout
  // (the CSS phone block puts scenes back into normal flow).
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
      // Native scroll (browser-composited smooth on phone, zero JS per frame).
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
    // Phone: zero scroll-linked JS. A small Lenis stub only for the modal lock
    // (the same html classes real Lenis applies, so scroll locks when a modal is open).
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
    // --hp is consumed only on these elements (with CSS @property inherits:false,
    // only these small elements recalculate, not the whole hero subtree).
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

      // ---- READ PHASE: all measurements first, then style writes ----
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
  // #process is no longer scroll-pinned: only 1 card shows at a time.
  // It moves manually via the left/right arrow buttons, dots, keyboard ← → and
  // mouse drag/touch swipe. No auto-play.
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

    // Keyboard ← → (when the process section is on screen and the user is not typing in an input)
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
