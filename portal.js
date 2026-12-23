/* ============================================================
   THEROOTX STUDIO — PORTAL SHARED FX (auth · dashboard · admin)
   Transparent glass readiness + scroll reveals that also play
   when the OS "Reduce Motion" setting is on.
   ============================================================ */
(function () {
  "use strict";

  var docEl = document.documentElement;
  docEl.classList.add("portal-js");

  var reduce = false;
  try { reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  docEl.classList.toggle("portal-reduce", reduce);

  var observer = null;
  var parents = [];
  var counts = [];

  function revealNow(el) {
    el.classList.add("is-visible");
  }

  function observe(el) {
    if (!el || el.classList.contains("reveal-init") || el.classList.contains("is-visible")) return;
    el.classList.add("reveal-init");
    var parent = el.parentNode;
    var pi = parents.indexOf(parent);
    if (pi < 0) { parents.push(parent); counts.push(0); pi = parents.length - 1; }
    var n = counts[pi]++;
    if (n > 0) el.style.setProperty("transition-delay", (Math.min(n, 6) * 65) + "ms", "important");
    if (observer) observer.observe(el);
    else revealNow(el);
  }

  function scan(root) {
    var els = (root || document).querySelectorAll("[data-reveal]");
    Array.prototype.forEach.call(els, observe);
  }

  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        revealNow(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" });
  }

  /* Extra glow follows the pointer on glass cards (purely decorative) */
  function bindGlow() {
    if (reduce) return;
    if (!window.matchMedia || !window.matchMedia("(pointer: fine)").matches) return;
    document.addEventListener("pointermove", function (e) {
      var el = e.target && e.target.closest ? e.target.closest(".panel, .mini-stat, .order-card, .promo-card, .admin-stat, .auto-card, .auth-shell, .admin-gate-card") : null;
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty("--mx", Math.round(e.clientX - r.left) + "px");
      el.style.setProperty("--my", Math.round(e.clientY - r.top) + "px");
    }, { passive: true });
  }

  function revealInView() {
    Array.prototype.forEach.call(document.querySelectorAll(".reveal-init:not(.is-visible)"), function (el) {
      var r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0 && r.top < window.innerHeight && r.bottom > 0) revealNow(el);
    });
  }

  function boot() {
    scan(document);
    bindGlow();
    window.addEventListener("therootx:portal-refresh", function () { scan(document); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  // Safety net: anything still hidden after load (e.g. inside a newly shown panel) reveals itself.
  window.addEventListener("load", function () {
    window.setTimeout(revealInView, 350);
  });

  window.TherootxPortal = {
    refresh: function () {
      scan(document);
      window.setTimeout(revealInView, 60);
      window.setTimeout(revealInView, 420);
    },
    revealAll: function () {
      Array.prototype.forEach.call(document.querySelectorAll("[data-reveal]"), function (el) {
        el.classList.remove("reveal-init");
        el.style.removeProperty("transition-delay");
        revealNow(el);
      });
    }
  };
})();
