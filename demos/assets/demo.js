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

  /* ============================================================
     AI ASSISTANT — DEMO PREVIEW + PAID ADD-ON UPSELL
     Har demo page par ek floating AI option. Ye ek free rule-based
     preview hai (generic jawab); asli AI Assistant paid add-on hai
     (₹6,999, 2–4 din extra) — Signature plan me included.
     ============================================================ */
  if (!document.querySelector(".tx-ai")) {
    var AI_NAMES = {
      agency: "Pixelory",
      cafe: "Brew & Co.",
      clinic: "CareWell Clinic",
      coaching: "BrightMinds",
      events: "Shubh Events",
      fashion: "Threadly",
      gym: "IronPulse",
      portfolio: "Aarav Mehta",
      realestate: "Keynest Realty",
      restaurant: "Tadka House",
      salon: "Glow Room",
      travel: "Wanderly"
    };
    var aiSlug = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "").toLowerCase();
    var aiDemoName = AI_NAMES[aiSlug] || "this website";
    var AI_WA_NUMBER = "917828854123";
    var AI_ADDON_PRICE = "₹6,999";
    var aiReduced = false;
    try { aiReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

    var aiRoot = document.createElement("div");
    aiRoot.className = "tx-ai";
    aiRoot.id = "txAi";
    aiRoot.innerHTML =
      '<button type="button" class="tx-ai-toggle" id="txAiToggle" aria-expanded="false" aria-controls="txAiPanel" aria-label="AI Assistant demo preview kholo">' +
        '<span class="tx-ai-spark" aria-hidden="true">✦</span>' +
        '<span class="tx-ai-toggle-copy"><b>AI Assistant</b><small>Demo preview · Add-on ' + AI_ADDON_PRICE + '</small></span>' +
        '<span class="tx-ai-tag">Add-on</span>' +
      "</button>" +
      '<div class="tx-ai-panel" id="txAiPanel" role="dialog" aria-modal="false" aria-label="AI Assistant demo preview" hidden>' +
        '<div class="tx-ai-head">' +
          '<span class="tx-ai-spark" aria-hidden="true">✦</span>' +
          '<span class="tx-ai-head-copy"><b>AI Assistant <i>preview</i></b><span><em aria-hidden="true"></em> ' + aiDemoName + ' · demo preview</span></span>' +
          '<button type="button" class="tx-ai-close" id="txAiClose" aria-label="AI preview band karo">✕</button>' +
        "</div>" +
        '<div class="tx-ai-log" id="txAiLog" aria-live="polite"></div>' +
        '<div class="tx-ai-chips" id="txAiChips" aria-label="Quick questions">' +
          '<button type="button" data-tx-ai-q="services">Services / menu</button>' +
          '<button type="button" data-tx-ai-q="price">Price / cost</button>' +
          '<button type="button" data-tx-ai-q="book">Book / order</button>' +
          '<button type="button" data-tx-ai-q="ai">AI add-on?</button>' +
        "</div>" +
        '<form class="tx-ai-form" id="txAiForm" autocomplete="off">' +
          '<input type="text" id="txAiInput" placeholder="Apna sawaal likho… (demo preview)" aria-label="AI Assistant se sawaal poocho" maxlength="200" />' +
          "<button type=\"submit\">Bhejo</button>" +
        "</form>" +
        '<div class="tx-ai-foot">' +
          "<span>Free preview — har demo par AI option hai. Asli AI Assistant <b>paid add-on " + AI_ADDON_PRICE + "</b> (2–4 din extra); Signature plan me included.</span>" +
          '<div class="tx-ai-cta">' +
            '<a class="tx-ai-btn is-wa" id="txAiWa" href="#" target="_blank" rel="noopener">AI add-on WhatsApp par poocho ↗</a>' +
            '<a class="tx-ai-btn is-lime" href="../index.html#pricing" target="_top">Plans dekho →</a>' +
          "</div>" +
        "</div>" +
      "</div>";
    document.body.appendChild(aiRoot);

    var aiToggle = document.getElementById("txAiToggle");
    var aiPanel = document.getElementById("txAiPanel");
    var aiClose = document.getElementById("txAiClose");
    var aiLog = document.getElementById("txAiLog");
    var aiForm = document.getElementById("txAiForm");
    var aiInput = document.getElementById("txAiInput");
    var aiChips = document.getElementById("txAiChips");
    var aiWa = document.getElementById("txAiWa");
    var aiGreeted = false;
    var aiBusy = false;

    aiWa.href = "https://wa.me/" + AI_WA_NUMBER + "?text=" + encodeURIComponent(
      "Hi Therootx! Mujhe " + aiDemoName + " jaisi website par AI Assistant add-on (" + AI_ADDON_PRICE + ") chahiye. Detail batao."
    );

    function aiAnswer(raw) {
      var t = String(raw || "").toLowerCase();
      var has = function (re) { return re.test(t); };
      if (has(/\b(ai|addon|add-ons?|assistant|chatbot|signature)\b/)) {
        return "AI Assistant paid add-on hai — " + AI_ADDON_PRICE + " (2–4 din extra). 24/7 AI chat + WhatsApp handoff, aapki website ke content se trained. Signature plan (₹25,000) me AI assistant included hai. Detail ke liye WhatsApp: +91 78288 54123.";
      }
      if (has(/\b(hi|hello|hey|namaste|namaskar|hola)\b/) && t.split(/\s+/).length <= 4) {
        return "Namaste! Main " + aiDemoName + " ka AI Assistant preview hoon. Services, pricing ya booking ke baare me poocho — ya 'AI add-on' likho.";
      }
      if (has(/\b(price|pricing|cost|rate|rates|fees|budget|charge|kitna|kitne|paise)\b/)) {
        return "Is demo page par pricing/rates section maujood hai. Asli website par AI Assistant aapki price list se exact rates batata hai aur ready customer ko WhatsApp par handoff kar deta hai.";
      }
      if (has(/\b(book|booking|appointment|order|reserve|table|enquir|enquiry|admission|class|consult|visit|apply)\b/)) {
        return "Booking/enquiry form is page par ready hai — ya WhatsApp button dabao. AI Assistant add-on ke saath AI 24/7 customer se details leta hai aur seedha aapke WhatsApp par bhej deta hai.";
      }
      if (has(/\b(service|services|menu|treatment|course|program|package|product|collection|room|property|properties|plan)\b/)) {
        return "Is demo me services/menu section hero ke neeche hai. Asli AI Assistant aapki poori website (services, prices, timings, FAQs) se trained hota hai, isliye har sawaal ka exact jawab deta hai.";
      }
      if (has(/\b(time|timing|timings|open|close|address|location|where|contact|phone)\b/)) {
        return "Timings, address aur contact is page ke contact/footer section me hain. Real AI Assistant in sab ka jawab 24/7 deta hai — aur zarurat pade to WhatsApp par connect kar deta hai.";
      }
      return "Ye AI Assistant ka demo preview hai, isliye generic jawab deta hoon. Asli website par AI aapke business ke content se trained hota hai — AI Assistant add-on " + AI_ADDON_PRICE + " (2–4 din extra). Detail: WhatsApp +91 78288 54123.";
    }

    function aiAddMsg(html, who, typing) {
      var row = document.createElement("div");
      row.className = "tx-ai-msg is-" + who + (typing ? " is-typing" : "");
      var bubble = document.createElement("div");
      bubble.className = "tx-ai-bubble";
      bubble.innerHTML = html;
      row.appendChild(bubble);
      aiLog.appendChild(row);
      aiLog.scrollTop = aiLog.scrollHeight;
      return row;
    }

    function aiGreeting() {
      if (aiGreeted) return;
      aiGreeted = true;
      aiAddMsg("Namaste! Main <b>" + aiDemoName + "</b> ka <b>AI Assistant preview</b> hoon. Neeche chips dabao ya apna sawaal likho — asli website par AI aapke content se trained hota hai (paid add-on " + AI_ADDON_PRICE + ").", "bot");
    }

    function aiAsk(raw) {
      var q = String(raw || "").trim();
      if (!q || aiBusy) return;
      aiGreeting();
      var userBubble = document.createElement("b");
      userBubble.textContent = q;
      var row = aiAddMsg("", "user");
      row.querySelector(".tx-ai-bubble").appendChild(userBubble);
      aiInput.value = "";
      aiBusy = true;
      var typing = aiAddMsg("AI soch raha hai…", "bot", true);
      window.setTimeout(function () {
        if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
        aiAddMsg(aiAnswer(q), "bot");
        aiBusy = false;
      }, aiReduced ? 140 : 380);
    }

    function aiOpen() {
      aiPanel.hidden = false;
      aiRoot.classList.add("is-open");
      aiToggle.setAttribute("aria-expanded", "true");
      aiGreeting();
      window.setTimeout(function () {
        try { aiInput.focus({ preventScroll: true }); } catch (e) { aiInput.focus(); }
      }, 60);
    }
    function aiCloseFn() {
      aiPanel.hidden = true;
      aiRoot.classList.remove("is-open");
      aiToggle.setAttribute("aria-expanded", "false");
      try { aiToggle.focus({ preventScroll: true }); } catch (e) {}
    }

    aiToggle.addEventListener("click", function () {
      if (aiPanel.hidden) aiOpen(); else aiCloseFn();
    });
    aiClose.addEventListener("click", aiCloseFn);
    aiForm.addEventListener("submit", function (e) {
      e.preventDefault();
      aiAsk(aiInput.value);
    });
    aiChips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-tx-ai-q]");
      if (!b) return;
      var map = {
        services: "Services / menu kya hai?",
        price: "Price kitna hai?",
        book: "Book kaise karun?",
        ai: "AI add-on kitne ka hai?"
      };
      aiAsk(map[b.getAttribute("data-tx-ai-q")] || b.textContent);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !aiPanel.hidden) aiCloseFn();
    });

    // Demo pages ke andar links "_top" par khulte hain; widget ka CTA top window me jaye.
    aiRoot.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[target='_top']") : null;
      if (a && window.top !== window.self) {
        try { window.top.location.href = a.href; e.preventDefault(); } catch (err) {}
      }
    });
  }
})();
