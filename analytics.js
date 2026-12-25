/* ============================================================
   THEROOTX STUDIO — OPTIONAL ANALYTICS + SEARCH CONSOLE HOOK
   ------------------------------------------------------------
   If the IDs in config.js are blank, this file loads nothing.
   Scripts are injected only when values are filled in:
     - googleSiteVerification : Search Console HTML-tag verification
     - analytics.ga4          : GA4 measurement ID (G-XXXXXXXXXX)
     - analytics.plausibleDomain : Plausible domain (e.g. therootx.in)
   ============================================================ */
(function () {
  "use strict";

  var cfg = window.THEROOTX_CONFIG || {};
  var a = cfg.analytics || {};
  var head = document.head || document.getElementsByTagName("head")[0];
  if (!head) return;

  var verification = String(cfg.googleSiteVerification || "").trim();
  if (verification && !document.querySelector('meta[name="google-site-verification"]')) {
    var meta = document.createElement("meta");
    meta.setAttribute("name", "google-site-verification");
    meta.setAttribute("content", verification);
    head.appendChild(meta);
  }

  var ga = String(a.ga4 || "").trim();
  if (/^G-[A-Z0-9]+$/i.test(ga) && !window.gtag) {
    var gaScript = document.createElement("script");
    gaScript.async = true;
    gaScript.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(ga);
    head.appendChild(gaScript);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ga, { anonymize_ip: true });
  }

  var plausible = String(a.plausibleDomain || "").trim();
  if (plausible && !document.querySelector("script[data-domain]")) {
    var pScript = document.createElement("script");
    pScript.defer = true;
    pScript.setAttribute("data-domain", plausible);
    pScript.src = "https://plausible.io/js/script.js";
    head.appendChild(pScript);
  }
})();
