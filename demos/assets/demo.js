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
    badge.setAttribute("aria-label", "Like this demo? Build your website with Therootx");
    badge.innerHTML = '<span class="bw-badge-dot" aria-hidden="true"></span><span>Like this demo?</span><b>Build your website with Therootx ↗</b>';
    document.body.appendChild(badge);
  }

  /* Floating WhatsApp connect button — on every demo website */
  var WA_NUMBER = "919876543210";
  var WA_MESSAGES = {
    agency: "Hi Pixelory! I'd like to talk about a website or project for my brand.",
    cafe: "Hi Brew & Co.! I'd like to know about the menu and table booking.",
    clinic: "Hi CareWell Clinic! I'd like to ask about a doctor consultation.",
    coaching: "Hi BrightMinds! I'd like to know about the classes and a demo.",
    events: "Hi Shubh Events! I'd like to talk about event planning.",
    fashion: "Hi Threadly! I'd like to ask about the collection and sizes.",
    gym: "Hi IronPulse! I'd like to know about membership and a trial.",
    portfolio: "Hi Aarav! I'd like to talk about a project with you.",
    realestate: "Hi Keynest Realty! I'd like to know about property options.",
    restaurant: "Hi Tadka House! I'd like to book a table or place an order.",
    salon: "Hi Glow Room! I'd like to book an appointment.",
    travel: "Hi Wanderly! I'd like to know about trip packages.",
    advocate: "Hi Niti Legal! I'd like to ask about a consultation."
  };
  if (!document.querySelector(".wa-float")) {
    var body = document.body;
    var slug = (location.pathname.split("/").pop() || "").replace(/\.html?$/i, "").toLowerCase();
    var waNum = (body && body.getAttribute("data-wa-number")) || WA_NUMBER;
    var waMsg = (body && body.getAttribute("data-wa-message")) || WA_MESSAGES[slug] || "Hi! I'd like to know about the services on your website.";
    var wa = document.createElement("a");
    wa.className = "wa-float";
    wa.href = "https://wa.me/" + waNum + "?text=" + encodeURIComponent(waMsg);
    wa.target = "_blank";
    wa.rel = "noopener";
    wa.setAttribute("aria-label", "Chat with us on WhatsApp");
    wa.innerHTML = '<span class="wa-float-ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 004.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0012.04 2zm5.83 14.15c-.25.7-1.45 1.33-2 1.4-.51.07-1.16.1-1.87-.12-.43-.13-.98-.31-1.69-.62-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07 0-1.46.76-2.18 1.03-2.48.27-.3.59-.37.79-.37h.57c.18 0 .43-.07.67.51.25.6.84 2.05.91 2.2.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.26 1.64 2.04 1.13 1.01 2.08 1.32 2.38 1.47.3.15.47.12.64-.07.17-.2.74-.86.94-1.16.2-.3.4-.25.67-.15.27.1 1.72.81 2.02.96.3.15.49.22.56.35.07.12.07.72-.18 1.42z"/></svg></span><span class="wa-float-txt">Chat with us</span>';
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
      var msg = form.getAttribute("data-success") || "Thank you! Demo form submitted — on a real website these details reach you directly on WhatsApp or email.";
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
     AI ASSISTANT — DEMO PREVIEW (INCLUDED IN SIGNATURE)
     Every demo page gets a floating AI option. This is a free
     rule-based preview (generic answers); the real AI Assistant is
     included in the Signature plan, or a paid add-on (₹6,999,
     2–4 days extra) on Launch / Growth.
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
      travel: "Wanderly",
      advocate: "Niti Legal"
    };
    /* Signature-only alert: a short business + lead profile snapshot for each demo */
    var AI_ALERTS = {
      agency: {
        title: "Pixelory — Design & development studio",
        body: "Builds conversion-focused websites, e-commerce storefronts and UI/UX for D2C brands, startups and local businesses — strategy, design, development, speed & SEO. Projects from ₹25,000 (demo); book a discovery call.",
        profile: {
          photo: "assets/img/profiles/agency-1.jpg",
          initials: "AK",
          name: "Aarav Khanna",
          role: "Founder & Creative Director, Pixelory",
          meta: "B.Des (NID) · 9+ years in brand, product & web design (sample profile)"
        },
        facts: [
          { k: "Studio hours", v: "Mon–Sat 10am–7pm IST · remote-friendly" },
          { k: "Base", v: "India · clients across India & beyond" },
          { k: "Team", v: "5 designers, developers & strategists" },
          { k: "Projects", v: "Websites from ₹25,000 (demo)" }
        ]
      },
      advocate: {
        title: "Niti Legal — Advocates & legal consultants, Patna",
        body: "Adv. Ananya Verma's chamber handles civil, criminal, family, property, corporate and consumer matters. Paid consultations: 30-min session, sample fee ₹1,500 via WhatsApp; the advocate sets the final date and time.",
        profile: {
          photo: "assets/img/profiles/advocate-1.jpg",
          initials: "AV",
          name: "Adv. Ananya Verma",
          role: "Founder & Managing Partner, Niti Legal",
          meta: "LL.B., LL.M. · 13+ years at the bar · Civil, property & family law (sample profile)"
        },
        facts: [
          { k: "Chamber hours", v: "Mon–Sat 10am–7pm · Sunday closed" },
          { k: "Location", v: "Fraser Road, Patna" },
          { k: "First consultation", v: "30 min · ₹1,500 sample fee" },
          { k: "Practice areas", v: "Civil, criminal, family, property, corporate & consumer" }
        ]
      },
      cafe: {
        title: "Brew & Co. — Specialty coffee & bakehouse, Patna",
        body: "Coffee and cold brews, small bites and fresh bakes — Mango Boba Cooler ₹220, filter kaapi ₹110, butter croissant ₹140 (sample menu). Dine in, order online or book a table.",
        profile: {
          photo: "assets/img/profiles/cafe-1.jpg",
          initials: "IS",
          name: "Ira Sharma",
          role: "Founder & Head Barista, Brew & Co.",
          meta: "SCA-certified barista · 8+ years in specialty coffee (sample profile)"
        },
        facts: [
          { k: "Open hours", v: "Mon–Fri 8am–11pm · Sat 8am–11:30pm · Sun 9am–11pm" },
          { k: "Location", v: "12, Boring Road, Patna" },
          { k: "Sample menu", v: "Filter kaapi ₹110 · cold brew ₹190" },
          { k: "Services", v: "Dine in, takeaway, online orders & table booking" }
        ]
      },
      clinic: {
        title: "CareWell Clinic — Family clinic & diagnostics, Patna",
        body: "General medicine, paediatrics, women's health, basic diagnostics, diet & lifestyle care and health check-up packages. Online consultation sample fee ₹900 (regular ₹2,000); request a phone or video slot.",
        profile: {
          photo: "assets/img/profiles/clinic-1.jpg",
          initials: "MS",
          name: "Dr. Meera Sinha",
          role: "Chief Consultant, Internal Medicine, CareWell Clinic",
          meta: "MBBS, MD (Internal Medicine) · 15+ years of experience (sample profile)"
        },
        facts: [
          { k: "OPD hours", v: "Mon–Sat 9am–8pm · Sun 10am–1pm" },
          { k: "Location", v: "Bailey Road, Patna" },
          { k: "Online consult", v: "₹900 sample (regular ₹2,000)" },
          { k: "Serving Patna", v: "Caring for families since 2009" }
        ]
      },
      coaching: {
        title: "BrightMinds — Concept-first coaching, Class 6–12",
        body: "Small-batch CBSE/ICSE classes plus JEE & NEET foundation — concept classes, daily doubt clinic, weekly parent updates, tests and a free demo class.",
        profile: {
          photo: "assets/img/profiles/coaching-1.jpg",
          initials: "RS",
          name: "Ritu Sharma",
          role: "Founding Faculty, Physics, BrightMinds",
          meta: "M.Sc. Physics · 11 years of teaching experience (sample profile)"
        },
        facts: [
          { k: "Where", v: "Boring Road, Patna" },
          { k: "Batches", v: "Class 6–12 · CBSE & ICSE" },
          { k: "Hours", v: "Mon–Sat 10am–7pm" },
          { k: "Trial", v: "Free demo class — book a slot" }
        ]
      },
      events: {
        title: "Shubh Events — Wedding & event planner, Patna & pan-India",
        body: "Plans weddings, sangeet & haldi, birthdays and corporate events — decor, vendors, clear quotes and timeline. Event budgets from ₹1 lakh (demo); tell them about your occasion.",
        profile: {
          photo: "assets/img/profiles/events-1.jpg",
          initials: "SV",
          name: "Shubhangi Verma",
          role: "Founder & Lead Wedding Planner, Shubh Events",
          meta: "MBA (Event Management) · 11+ years · 500+ events planned (sample profile)"
        },
        facts: [
          { k: "Based in", v: "Patna · destination events pan-India" },
          { k: "Occasions", v: "Weddings, sangeet, haldi, corporate" },
          { k: "Event budgets", v: "From ₹1 lakh (demo)" },
          { k: "Planning", v: "Decor, vendors, timeline & on-day coordination" }
        ]
      },
      fashion: {
        title: "Threadly — Everyday fashion & new-season edit",
        body: "Curated new arrivals, women's and men's edits, lookbooks and festive co-ords — linen shirts, wide-leg denim, statement knits. Powder Blue Trench ₹3,499 (sample); 7-day easy exchange.",
        profile: {
          photo: "assets/img/profiles/fashion-1.jpg",
          initials: "TM",
          name: "Tara Malhotra",
          role: "Founder & Creative Director, Threadly",
          meta: "NIFT graduate · 9+ years in fashion design (sample profile)"
        },
        facts: [
          { k: "New season", v: "Everyday edits for women & men" },
          { k: "Shipping", v: "Free shipping above ₹1,499 (demo)" },
          { k: "Exchange", v: "7-day easy exchange" },
          { k: "Support", v: "Mon–Sat 10am–7pm · hello@threadly.in" }
        ]
      },
      gym: {
        title: "IronPulse Gym — Strength, HIIT & personal training, Patna",
        body: "Strength & powerlifting, HIIT & functional, 1-on-1 personal training and group classes. Plans: Starter ₹999/month, Pro ₹1,799/month, Elite ₹2,999/month (sample); free trial available.",
        profile: {
          photo: "assets/img/profiles/gym-1.jpg",
          initials: "AR",
          name: "Arjun Rathore",
          role: "Founder & Head Coach, IronPulse Gym",
          meta: "ACE-CPT · 12+ years in strength & conditioning (sample profile)"
        },
        facts: [
          { k: "Open hours", v: "Mon–Sat 5am–11pm · Sunday 6am–12pm", hl: true },
          { k: "Location", v: "Boring Road, Patna" },
          { k: "Trial & plans", v: "Free trial · from ₹999/month" },
          { k: "Programs", v: "Strength, HIIT, CrossFit, boxing, yoga & Zumba" }
        ]
      },
      portfolio: {
        title: "Aarav Mehta — Product & website designer, Patna / remote",
        body: "Works with founders and small teams on product design (UI/UX), websites & landing pages, design systems and brand identity. Product design from ₹45,000; websites from ₹25,000 (demo); 7+ years experience.",
        profile: {
          photo: "assets/img/profiles/portfolio-1.jpg",
          initials: "AM",
          name: "Aarav Mehta",
          role: "Product & Website Designer",
          meta: "B.Des (IIT Guwahati) · 7+ years in product & web design (sample profile)"
        },
        facts: [
          { k: "Based in", v: "Patna, India · remote worldwide" },
          { k: "Hours", v: "Mon–Sat 10am–7pm IST" },
          { k: "Experience", v: "7+ years · agency, fintech & freelance" },
          { k: "Starts at", v: "Websites ₹25,000 · product design ₹45,000 (demo)" }
        ]
      },
      realestate: {
        title: "Keynest Realty — Verified homes, plots & commercial spaces",
        body: "Verified properties in Patna and nearby — buy, rent or commercial, with clear titles, legal-check support and zero brokerage on new projects. Budgets from ₹50 lakh (demo); talk to an advisor for site visits.",
        profile: {
          photo: "assets/img/profiles/realestate-1.jpg",
          initials: "VS",
          name: "Vikram Sinha",
          role: "Founder & Principal Advisor, Keynest Realty",
          meta: "RERA-registered advisor · 14+ years in Patna real estate (sample profile)"
        },
        facts: [
          { k: "Office hours", v: "Mon–Sat 10am–7pm · Sunday by appointment" },
          { k: "Coverage", v: "Patna & nearby" },
          { k: "Budgets", v: "From ₹50 lakh (demo)" },
          { k: "Advisory", v: "Legal checks, loan support & site visits" }
        ]
      },
      restaurant: {
        title: "Tadka House — North-Indian family kitchen, Patna",
        body: "Dhaba-style thalis, tandoori platters, live tandoor, family dining and home delivery. Special thali ₹249 (sample); book a table for lunch or dinner.",
        profile: {
          photo: "assets/img/profiles/restaurant-1.jpg",
          initials: "RP",
          name: "Rameshwar Prasad",
          role: "Founder, Tadka House",
          meta: "25+ years in North-Indian kitchens · Patna (sample profile)"
        },
        facts: [
          { k: "Open daily", v: "11am–11pm · last order 10:30pm" },
          { k: "Location", v: "NH-30 Road, Patna" },
          { k: "Sample price", v: "Special thali ₹249" },
          { k: "Service", v: "Dine-in, takeaway, delivery & party orders" }
        ]
      },
      salon: {
        title: "Glow Room — Unisex salon & makeup studio, Lucknow",
        body: "Hair studio, bridal & makeup, skin and nails — haircuts, colour, keratin, facials, waxing and nails. Hair sessions from ₹599; bridal package ₹9,999 (sample); book an appointment in Hazratganj.",
        profile: {
          photo: "assets/img/profiles/salon-1.jpg",
          initials: "NB",
          name: "Nandini Bose",
          role: "Founder & Lead Stylist, Glow Room",
          meta: "Advanced hair & bridal certification · 12+ years in hair & makeup (sample profile)"
        },
        facts: [
          { k: "Studio timings", v: "Mon–Sun 10am–9pm · Tuesday closed" },
          { k: "Location", v: "Hazratganj, Lucknow" },
          { k: "Sample prices", v: "Hair from ₹599 · bridal ₹9,999" },
          { k: "Services", v: "Hair, colour, keratin, facials, waxing, nails & bridal" }
        ]
      },
      travel: {
        title: "Wanderly — Handcrafted holidays across India",
        body: "Plans Goa, Kerala, Agra & Jaipur and Himachal trips — weekend breaks, family holidays and honeymoons with stays, sightseeing and on-trip WhatsApp support. 4–6 day trips from ₹12,999/person (sample); plan your getaway.",
        profile: {
          photo: "assets/img/profiles/travel-1.jpg",
          initials: "IN",
          name: "Ishita Nair",
          role: "Founder & Trip Curator, Wanderly",
          meta: "IATA-certified travel consultant · 10+ years in custom holidays (sample profile)"
        },
        facts: [
          { k: "Trips", v: "Goa, Kerala, Agra & Jaipur, Himachal" },
          { k: "Format", v: "4–6 day trips · stays, transfers & sightseeing" },
          { k: "Support", v: "On-trip WhatsApp support" },
          { k: "From", v: "₹12,999/person (sample)" }
        ]
      }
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
      '<button type="button" class="tx-ai-toggle" id="txAiToggle" aria-expanded="false" aria-controls="txAiPanel" aria-label="Open AI Assistant demo preview">' +
        '<span class="tx-ai-spark" aria-hidden="true">✦</span>' +
        '<span class="tx-ai-toggle-copy"><b>AI Assistant</b><small>Included in Signature</small></span>' +
        '<span class="tx-ai-tag">Included</span>' +
      "</button>" +
      '<div class="tx-ai-alert" id="txAiAlert" role="status" hidden>' +
        '<div class="tx-ai-alert-head">' +
          '<span class="tx-ai-spark" aria-hidden="true">✦</span>' +
          '<span class="tx-ai-alert-kicker"><b>AI Assistant</b><small>Signature alert · ₹30,000 plan</small></span>' +
          '<button type="button" class="tx-ai-close" id="txAiAlertClose" aria-label="Dismiss Signature alert">✕</button>' +
        "</div>" +
        '<p class="tx-ai-alert-title" id="txAiAlertTitle"></p>' +
        '<p class="tx-ai-alert-body" id="txAiAlertBody"></p>' +
        '<div class="tx-ai-alert-profile" id="txAiAlertProfile" hidden>' +
          '<span class="tx-ai-profile-av" id="txAiProfileAv" aria-hidden="true"></span>' +
          '<span class="tx-ai-profile-copy">' +
            '<b id="txAiProfileName"></b>' +
            '<span id="txAiProfileRole"></span>' +
            '<small id="txAiProfileMeta"></small>' +
          '</span>' +
        '</div>' +
        '<div class="tx-ai-alert-facts" id="txAiAlertFacts" hidden></div>' +
        '<div class="tx-ai-alert-foot">' +
          '<span class="tx-ai-alert-meta">Business profile · sample details</span>' +
          '<button type="button" class="tx-ai-alert-ask" id="txAiAlertAsk">Ask AI Assistant →</button>' +
        "</div>" +
      "</div>" +
      '<div class="tx-ai-panel" id="txAiPanel" role="dialog" aria-modal="false" aria-label="AI Assistant demo preview" hidden>' +
        '<div class="tx-ai-head">' +
          '<span class="tx-ai-spark" aria-hidden="true">✦</span>' +
          '<span class="tx-ai-head-copy"><b>AI Assistant <i>preview</i></b><span><em aria-hidden="true"></em> ' + aiDemoName + ' · demo preview</span></span>' +
          '<button type="button" class="tx-ai-close" id="txAiClose" aria-label="Close AI preview">✕</button>' +
        "</div>" +
        '<div class="tx-ai-log" id="txAiLog" aria-live="polite"></div>' +
        '<div class="tx-ai-chips" id="txAiChips" aria-label="Quick questions">' +
          '<button type="button" data-tx-ai-q="services">Services / menu</button>' +
          '<button type="button" data-tx-ai-q="price">Price / cost</button>' +
          '<button type="button" data-tx-ai-q="book">Book / order</button>' +
          '<button type="button" data-tx-ai-q="ai">AI Assistant?</button>' +
        "</div>" +
        '<form class="tx-ai-form" id="txAiForm" autocomplete="off">' +
          '<input type="text" id="txAiInput" placeholder="Type your question… (demo preview)" aria-label="Ask the AI Assistant a question" maxlength="200" />' +
          "<button type=\"submit\">Send</button>" +
        "</form>" +
        '<div class="tx-ai-foot">' +
          "<span>Free preview — the real AI Assistant is included in the <b>Signature plan (₹30,000)</b>. On Launch or Growth it is a paid add-on of " + AI_ADDON_PRICE + " (2–4 days extra).</span>" +
          '<div class="tx-ai-cta">' +
            '<a class="tx-ai-btn is-wa" id="txAiWa" href="#" target="_blank" rel="noopener">Chat with us about AI Assistant ↗</a>' +
            '<a class="tx-ai-btn is-lime" href="../index.html#pricing" target="_top">See plans →</a>' +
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
    var aiAlert = document.getElementById("txAiAlert");
    var aiAlertTitle = document.getElementById("txAiAlertTitle");
    var aiAlertBody = document.getElementById("txAiAlertBody");
    var aiAlertFacts = document.getElementById("txAiAlertFacts");
    var aiAlertProfile = document.getElementById("txAiAlertProfile");
    var aiProfileAv = document.getElementById("txAiProfileAv");
    var aiProfileName = document.getElementById("txAiProfileName");
    var aiProfileRole = document.getElementById("txAiProfileRole");
    var aiProfileMeta = document.getElementById("txAiProfileMeta");
    var aiAlertClose = document.getElementById("txAiAlertClose");
    var aiAlertAsk = document.getElementById("txAiAlertAsk");
    var aiAlertInfo = AI_ALERTS[aiSlug];
    function renderAlertProfile(p) {
      if (!aiAlertProfile) return;
      if (!p || !p.name) { aiAlertProfile.hidden = true; return; }
      if (aiProfileAv) {
        aiProfileAv.innerHTML = "";
        if (p.photo) {
          var pav = document.createElement("img");
          pav.src = p.photo;
          pav.alt = "";
          pav.width = 52;
          pav.height = 52;
          pav.onerror = function () {
            this.remove();
            aiProfileAv.textContent = p.initials || "";
          };
          aiProfileAv.appendChild(pav);
        } else {
          aiProfileAv.textContent = p.initials || "";
        }
      }
      if (aiProfileName) aiProfileName.textContent = p.name;
      if (aiProfileRole) aiProfileRole.textContent = p.role || "";
      if (aiProfileMeta) aiProfileMeta.textContent = p.meta || "";
      aiAlertProfile.hidden = false;
    }
    function renderAlertFacts(facts) {
      if (!aiAlertFacts) return;
      aiAlertFacts.innerHTML = "";
      if (!facts || !facts.length) { aiAlertFacts.hidden = true; return; }
      facts.forEach(function (f) {
        var item = document.createElement("div");
        item.className = "tx-ai-fact" + (f.hl ? " is-hl" : "");
        var k = document.createElement("small");
        k.textContent = f.k;
        var v = document.createElement("b");
        v.textContent = f.v;
        item.appendChild(k);
        item.appendChild(v);
        aiAlertFacts.appendChild(item);
      });
      aiAlertFacts.hidden = false;
    }
    if (aiAlertInfo && aiAlertTitle && aiAlertBody) {
      aiAlertTitle.textContent = aiAlertInfo.title;
      aiAlertBody.textContent = aiAlertInfo.body;
      renderAlertProfile(aiAlertInfo.profile);
      renderAlertFacts(aiAlertInfo.facts);
    }
    var aiGreeted = false;
    var aiBusy = false;
    var alertTimer = 0;
    var alertHideTimer = 0;
    var alertEntry = 0;
    var alertDismissed = false;
    var lastPlanMode = null;
    var ALERT_DELAY = 900;
    var ALERT_VISIBLE_FOR = 12000;

    aiWa.href = "https://wa.me/" + AI_WA_NUMBER + "?text=" + encodeURIComponent(
      "Hi Therootx! I'd like to know more about the AI Assistant for a website like " + aiDemoName + " (included in Signature, or add-on " + AI_ADDON_PRICE + "). Please share the details."
    );

    function hideAlert() {
      window.clearTimeout(alertTimer);
      window.clearTimeout(alertHideTimer);
      if (aiAlert) aiAlert.hidden = true;
      aiRoot.classList.remove("has-alert");
    }

    function armAlert(entry) {
      window.clearTimeout(alertTimer);
      window.clearTimeout(alertHideTimer);
      if (!aiAlert || !aiAlertInfo) return;
      alertTimer = window.setTimeout(function () {
        if (entry !== alertEntry || alertDismissed) return;
        if (document.documentElement.getAttribute("data-plan") !== "signature") return;
        if (!aiPanel.hidden) return;
        aiAlert.hidden = false;
        aiRoot.classList.add("has-alert");
        alertHideTimer = window.setTimeout(function () {
          if (entry === alertEntry && aiAlert && !aiAlert.hidden) hideAlert();
        }, ALERT_VISIBLE_FOR);
      }, ALERT_DELAY);
    }

    /* Signature-only alert: appears when Signature opens, hides on Launch / Growth */
    document.addEventListener("txplanchange", function (e) {
      var mode = (e.detail || {}).mode;
      if (mode === "signature") {
        if (lastPlanMode !== "signature") {
          alertEntry++;
          alertDismissed = false;
          hideAlert();
          armAlert(alertEntry);
        }
      } else {
        alertEntry++;
        hideAlert();
      }
      lastPlanMode = mode;
    });
    if (aiAlertClose) {
      aiAlertClose.addEventListener("click", function () {
        alertDismissed = true;
        hideAlert();
      });
    }
    if (aiAlertAsk) {
      aiAlertAsk.addEventListener("click", function () {
        alertDismissed = true;
        hideAlert();
        aiOpen();
      });
    }

    function aiAnswer(raw) {
      var t = String(raw || "").toLowerCase();
      var has = function (re) { return re.test(t); };
      if (has(/\b(ai|addon|add-ons?|assistant|chatbot|signature)\b/)) {
        return "The AI Assistant is included in the Signature plan (₹30,000). On Launch or Growth, it is a paid add-on — " + AI_ADDON_PRICE + " (2–4 days extra). 24/7 AI chat + WhatsApp handoff, trained on your website content. Tap Chat with us below for details.";
      }
      if (has(/\b(hi|hello|hey|namaste|namaskar|hola)\b/) && t.split(/\s+/).length <= 4) {
        return "Hello! I'm the AI Assistant preview for " + aiDemoName + ". Ask me about services, pricing, booking or the AI Assistant.";
      }
      if (has(/\b(price|pricing|cost|rate|rates|fees|budget|charge|kitna|kitne|paise)\b/)) {
        return "This demo page has a pricing/rates section. On a real website, the AI Assistant answers exact rates from your price list and hands ready customers over to WhatsApp.";
      }
      if (has(/\b(book|booking|appointment|order|reserve|table|enquir|enquiry|admission|class|consult|visit|apply)\b/)) {
        return "The booking/enquiry form is ready on this page — or tap the WhatsApp button. With the AI Assistant add-on, AI collects details from customers 24/7 and sends them straight to your WhatsApp.";
      }
      if (has(/\b(service|services|menu|treatment|course|program|package|product|collection|room|property|properties|plan)\b/)) {
        return "The services/menu section is just below the hero on this demo. On a real website, the AI Assistant is trained on your entire site (services, prices, timings, FAQs), so every question gets an exact answer.";
      }
      if (has(/\b(time|timing|timings|open|close|address|location|where|contact|phone)\b/)) {
        return "Timings, address and contact details are in the contact/footer section of this page. The real AI Assistant answers all of this 24/7 — and connects to WhatsApp when needed.";
      }
      return "This is an AI Assistant demo preview, so I give generic answers. On a real website, AI is trained on your business content — included in Signature, or a paid add-on of " + AI_ADDON_PRICE + " (2–4 days extra). Tap Chat with us below for details.";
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
      aiAddMsg("Hello! I'm the <b>AI Assistant preview</b> for <b>" + aiDemoName + "</b>. Tap a chip below or type your question — on a real website, AI is trained on your content (included in Signature; add-on " + AI_ADDON_PRICE + " on other plans).", "bot");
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
      var typing = aiAddMsg("AI is thinking…", "bot", true);
      window.setTimeout(function () {
        if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
        aiAddMsg(aiAnswer(q), "bot");
        aiBusy = false;
      }, aiReduced ? 140 : 380);
    }

    function aiOpen() {
      hideAlert();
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
        services: "What services / menu do you offer?",
        price: "What are your prices?",
        book: "How do I book or order?",
        ai: "How does the AI Assistant work?"
      };
      aiAsk(map[b.getAttribute("data-tx-ai-q")] || b.textContent);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!aiPanel.hidden) { aiCloseFn(); return; }
      if (aiAlert && !aiAlert.hidden) { alertDismissed = true; hideAlert(); }
    });

    // Links with target="_top" open in the top window; route the widget CTA there too.
    aiRoot.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[target='_top']") : null;
      if (a && window.top !== window.self) {
        try { window.top.location.href = a.href; e.preventDefault(); } catch (err) {}
      }
    });
  }
})();
