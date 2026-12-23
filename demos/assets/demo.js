/* Therootx demo shared behaviour: badge, demo forms, mobile menu, year */
(function () {
  "use strict";

  /* Floating "Get this website" badge */
  if (!document.querySelector(".bw-badge")) {
    var badge = document.createElement("a");
    badge.className = "bw-badge";
    badge.href = "../index.html#contact";
    badge.target = "_top";
    badge.rel = "noopener";
    badge.setAttribute("aria-label", "Ye demo pasand aaya? Apni website Therootx se banao");
    badge.innerHTML = '<span class="bw-badge-dot" aria-hidden="true"></span><span>Ye demo pasand aaya?</span><b>Apni website Therootx se banao ↗</b>';
    document.body.appendChild(badge);
  }

  /* Demo forms: no network calls, just a friendly confirmation */
  var forms = document.querySelectorAll("form[data-demo-form]");
  Array.prototype.forEach.call(forms, function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (typeof form.checkValidity === "function" && !form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var msg = form.getAttribute("data-success") || "Dhanyavaad! Demo form submit ho gaya — asli website par ye details aapko seedha WhatsApp ya email par milengi.";
      var box = form.querySelector(".form-done");
      if (!box) {
        box = document.createElement("p");
        box.className = "form-done";
        box.setAttribute("role", "status");
        form.appendChild(box);
      }
      box.textContent = "\u2713 " + msg;
      box.style.cssText = "margin:14px 0 0;padding:12px 14px;border-radius:12px;background:rgba(31,138,76,.12);border:1.5px solid #1f8a4c;color:inherit;font-weight:600;font-size:.9rem;line-height:1.45";
      form.reset();
    });
  });

  /* Mobile menus: button[data-menu-btn="id"] toggles .is-open on that element */
  var menuBtns = document.querySelectorAll("[data-menu-btn]");
  Array.prototype.forEach.call(menuBtns, function (btn) {
    btn.addEventListener("click", function () {
      var target = document.getElementById(btn.getAttribute("data-menu-btn"));
      if (!target) return;
      var open = target.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  });

  var menuLinks = document.querySelectorAll("[data-menu] a");
  Array.prototype.forEach.call(menuLinks, function (link) {
    link.addEventListener("click", function () {
      var menu = link.closest("[data-menu]");
      if (menu) menu.classList.remove("is-open");
    });
  });

  /* Current year */
  var years = document.querySelectorAll("[data-year]");
  Array.prototype.forEach.call(years, function (el) {
    el.textContent = String(new Date().getFullYear());
  });
})();
