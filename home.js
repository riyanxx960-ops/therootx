/* ============================================================
   THEROOTX STUDIO — HOME PAGE JS
   ------------------------------------------------------------
   Small, dependency-free helpers for home.html:
     - WhatsApp links from config.js (number never written in HTML)
     - optional email / Instagram footer links
     - sticky header state + mobile menu
     - single-open FAQ accordion
     - light scroll reveal (skipped with Reduce Motion)
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.THEROOTX_CONFIG || {};

  function waNumber() {
    return String(cfg.whatsapp || "").replace(/\D/g, "");
  }

  function waLink(text) {
    var n = waNumber();
    if (!n) return "dashboard.html";
    return "https://wa.me/" + n + "?text=" + encodeURIComponent(text || "Hi Therootx! I'd like to talk about my website.");
  }

  function init() {
    /* ---------- Year ---------- */
    Array.prototype.forEach.call(document.querySelectorAll(".js-year"), function (el) {
      el.textContent = String(new Date().getFullYear());
    });

    /* ---------- WhatsApp links (number stays in config.js) ---------- */
    Array.prototype.forEach.call(document.querySelectorAll(".js-wa"), function (a) {
      var text = a.getAttribute("data-wa-text") || "Hi Therootx! I'd like to talk about my website.";
      a.setAttribute("href", waLink(text));
    });

    /* ---------- Optional email / Instagram links ---------- */
    var email = String(cfg.email || "").trim();
    var footEmail = document.getElementById("footEmail");
    var footEmailLink = document.getElementById("footEmailLink");
    if (email && footEmail && footEmailLink) {
      footEmailLink.href = "mailto:" + email;
      footEmail.hidden = false;
    }
    var insta = String(cfg.instagram || "").trim();
    var footInsta = document.getElementById("footInsta");
    var footInstaLink = document.getElementById("footInstaLink");
    if (insta && footInsta && footInstaLink) {
      footInstaLink.href = insta;
      footInsta.hidden = false;
    }

    /* ---------- Sticky header state ---------- */
    var header = document.getElementById("siteHeader");
    function onScroll() {
      if (header) header.classList.toggle("is-scrolled", (window.scrollY || window.pageYOffset || 0) > 12);
    }
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* ---------- Mobile menu ---------- */
    var toggle = document.getElementById("menuToggle");
    var nav = document.getElementById("primaryNav");
    if (header && toggle && nav) {
      function setMenu(open) {
        header.classList.toggle("nav-open", open);
        nav.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      }
      toggle.addEventListener("click", function (e) {
        e.stopPropagation();
        setMenu(!nav.classList.contains("is-open"));
      });
      Array.prototype.forEach.call(nav.querySelectorAll("a"), function (a) {
        a.addEventListener("click", function () { setMenu(false); });
      });
      document.addEventListener("click", function (e) {
        if (nav.classList.contains("is-open") && !header.contains(e.target)) setMenu(false);
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && nav.classList.contains("is-open")) {
          setMenu(false);
          toggle.focus();
        }
      });
      window.addEventListener("resize", function () {
        if (window.innerWidth > 960 && nav.classList.contains("is-open")) setMenu(false);
      });
    }

    /* ---------- FAQ: one open at a time ---------- */
    var faqItems = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));
    faqItems.forEach(function (item) {
      item.addEventListener("toggle", function () {
        if (!item.open) return;
        faqItems.forEach(function (other) {
          if (other !== item && other.open) other.open = false;
        });
      });
    });

    /* ---------- Scroll reveal ---------- */
    var reveals = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (!reveals.length) return;
    var reduce = !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (reduce || !("IntersectionObserver" in window)) {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach(function (el, i) {
      el.style.transitionDelay = (Math.min(i % 4, 3) * 70) + "ms";
      io.observe(el);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
