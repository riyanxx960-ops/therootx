/* ============================================================
   THEROOTX STUDIO — PORTAL LANGUAGE (EN default · Hinglish toggle)
   ------------------------------------------------------------
   Auth, dashboard aur admin pages ke liye shared language layer.
   - Default language English hai (landing page jaisa).
   - Jo user landing par Hinglish chunta hai, portal bhi Hinglish
     me khulta hai (same localStorage key: therootx_lang_v1).
   - Static HTML: English default + `data-hi`, `data-hi-placeholder`,
     `data-hi-aria-label`, `data-hi-title`, `data-hi-content`.
   - Dynamic JS strings: `TxLang.t("English", "Hinglish")`.
   ============================================================ */
(function () {
  "use strict";

  var KEY = "therootx_lang_v1";
  var current = "en";

  function readLang() {
    try {
      var v = localStorage.getItem(KEY);
      if (v === "en" || v === "hi") return v;
    } catch (e) {}
    return "en";
  }

  // Read the saved language right away (before DOMContentLoaded) so older
  // portal scripts rendering dynamic strings via TxLang.t() during boot
  // already use the saved choice.
  current = readLang();

  function t(en, hi) {
    return current === "hi" ? hi : en;
  }

  function all(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function capture(ctx) {
    all("[data-hi]", ctx).forEach(function (el) {
      if (typeof el.__enHTML !== "string") el.__enHTML = el.innerHTML;
    });
    all("[data-hi-placeholder]", ctx).forEach(function (el) {
      if (typeof el.__enPlaceholder !== "string") el.__enPlaceholder = el.getAttribute("placeholder") || "";
    });
    all("[data-hi-aria-label]", ctx).forEach(function (el) {
      if (typeof el.__enAria !== "string") el.__enAria = el.getAttribute("aria-label") || "";
    });
    all("[data-hi-title]", ctx).forEach(function (el) {
      if (typeof el.__enTitle !== "string") el.__enTitle = el.getAttribute("title") || "";
    });
    all("[data-hi-content]", ctx).forEach(function (el) {
      if (typeof el.__enContent !== "string") el.__enContent = el.getAttribute("content") || "";
    });
  }

  function apply(ctx) {
    ctx = ctx || document;

    all("[data-hi]", ctx).forEach(function (el) {
      if (typeof el.__enHTML !== "string") el.__enHTML = el.innerHTML;
      var hi = el.getAttribute("data-hi");
      var html = current === "hi" && hi !== null ? hi : el.__enHTML;
      if (typeof html === "string" && el.innerHTML !== html) el.innerHTML = html;
    });

    all("[data-hi-placeholder]", ctx).forEach(function (el) {
      if (typeof el.__enPlaceholder !== "string") el.__enPlaceholder = el.getAttribute("placeholder") || "";
      var hi = el.getAttribute("data-hi-placeholder");
      el.setAttribute("placeholder", current === "hi" && hi !== null ? hi : el.__enPlaceholder);
    });

    all("[data-hi-aria-label]", ctx).forEach(function (el) {
      if (typeof el.__enAria !== "string") el.__enAria = el.getAttribute("aria-label") || "";
      var hi = el.getAttribute("data-hi-aria-label");
      el.setAttribute("aria-label", current === "hi" && hi !== null ? hi : el.__enAria);
    });

    all("[data-hi-title]", ctx).forEach(function (el) {
      if (typeof el.__enTitle !== "string") el.__enTitle = el.getAttribute("title") || "";
      var hi = el.getAttribute("data-hi-title");
      el.setAttribute("title", current === "hi" && hi !== null ? hi : el.__enTitle);
    });

    all("[data-hi-content]", ctx).forEach(function (el) {
      if (typeof el.__enContent !== "string") el.__enContent = el.getAttribute("content") || "";
      var hi = el.getAttribute("data-hi-content");
      el.setAttribute("content", current === "hi" && hi !== null ? hi : el.__enContent);
    });

    all("[data-lang-toggle]", ctx).forEach(function (btn) {
      btn.textContent = current === "en" ? "हिं" : "EN";
      btn.classList.toggle("is-en", current === "en");
      btn.setAttribute("aria-label", current === "en" ? "Hinglish me dekho" : "Switch to English");
      btn.setAttribute("title", current === "en" ? "Hinglish me dekho" : "Switch to English");
    });

    document.documentElement.setAttribute("lang", current === "en" ? "en" : "hi");
  }

  function emit() {
    window.dispatchEvent(new CustomEvent("therootx:lang", { detail: { lang: current } }));
  }

  function set(lang, persist, silent) {
    current = lang === "hi" ? "hi" : "en";
    if (persist) {
      try { localStorage.setItem(KEY, current); } catch (e) {}
    }
    capture(document);
    apply(document);
    if (!silent) emit();
  }

  function toggle() {
    set(current === "en" ? "hi" : "en", true, false);
  }

  function init() {
    current = readLang();
    capture(document);
    apply(document);

    all("[data-lang-toggle]").forEach(function (btn) {
      btn.addEventListener("click", toggle);
    });

    window.addEventListener("storage", function (e) {
      if (!e || e.key !== KEY) return;
      var next = e.newValue === "hi" ? "hi" : "en";
      if (next === current) return;
      set(next, false, false);
    });
  }

  window.TxLang = {
    get: function () { return current; },
    isHi: function () { return current === "hi"; },
    t: t,
    set: set,
    toggle: toggle,
    apply: function (root) { capture(root || document); apply(root || document); },
    onChange: function (fn) {
      window.addEventListener("therootx:lang", function () { fn(current); });
      return fn;
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
