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

  /* Floating WhatsApp connect button — har demo website par */
  var WA_NUMBER = "919876543210";
  var WA_MESSAGES = {
    agency: "Hi Pixelory! Mujhe apne brand ke liye website/project ke baare me baat karni hai.",
    cafe: "Hi Brew & Co.! Mujhe menu aur table booking ke baare me jaanna hai.",
    clinic: "Hi CareWell Clinic! Mujhe doctor se consultation ke baare me poochhna hai.",
    coaching: "Hi BrightMinds! Mujhe classes aur demo ke baare me jaanna hai.",
    events: "Hi Shubh Events! Mujhe event planning ke baare me baat karni hai.",
    fashion: "Hi Threadly! Mujhe collection aur size ke baare me poochhna hai.",
    gym: "Hi IronPulse! Mujhe membership aur trial ke baare me jaanna hai.",
    portfolio: "Hi Aarav! Mujhe aapke saath ek project ke baare me baat karni hai.",
    realestate: "Hi Keynest Realty! Mujhe property options ke baare me jaanna hai.",
    restaurant: "Hi Tadka House! Mujhe table book karni hai / order karna hai.",
    salon: "Hi Glow Room! Mujhe appointment book karni hai.",
    travel: "Hi Wanderly! Mujhe trip packages ke baare me jaanna hai."
  };
  if (!document.querySelector(".wa-float")) {
    var body = document.body;
    var slug = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "").toLowerCase();
    var waNum = (body && body.getAttribute("data-wa-number")) || WA_NUMBER;
    var waMsg = (body && body.getAttribute("data-wa-message")) || WA_MESSAGES[slug] || "Hi! Mujhe aapki website par di gayi services ke baare me jaanna hai.";
    var wa = document.createElement("a");
    wa.className = "wa-float";
    wa.href = "https://wa.me/" + waNum + "?text=" + encodeURIComponent(waMsg);
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.setAttribute("aria-label", "WhatsApp par message karo");
    wa.innerHTML = '<span class="wa-float-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 004.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm5.83 14.15c-.25.7-1.45 1.33-2 1.4-.51.07-1.16.1-1.87-.12-.43-.13-.98-.31-1.69-.62-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.35.07.12.07.72-.18 1.42z"/></svg></span><span class="wa-float-txt">WhatsApp par baat karo</span>';
    body.appendChild(wa);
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
