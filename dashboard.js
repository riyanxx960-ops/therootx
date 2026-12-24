/* ============================================================
   THEROOTX STUDIO — CLIENT DASHBOARD
   Bilingual (EN default / Hinglish) brief form -> order
   (localStorage) -> WhatsApp handoff with cross-device brief code
   ============================================================ */
(function () {
  "use strict";

  var Store = window.TherootxStore;
  var cfg = window.THEROOTX_CONFIG || {};
  if (!Store) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.escapeHTML;
  var T = function (en, hi) {
    var L = window.TxLang;
    return L && typeof L.t === "function" ? L.t(en, hi) : en;
  };

  /* ---------- Auth guard ---------- */
  var user = Store.currentUser();
  if (!user) {
    var back = "dashboard.html" + (window.location.search || "");
    window.location.replace("auth.html?mode=login&next=" + encodeURIComponent(back));
    return;
  }

  var urlParams = new URLSearchParams(window.location.search);
  var demos = Array.isArray(cfg.demos) ? cfg.demos : [];
  var plans = cfg.plans || {};
  var planOrder = ["launch", "growth", "signature", "ecom", "custom"].filter(function (id) { return plans[id]; });

  function validDemo(slug) {
    return demos.some(function (d) { return d.slug === slug; }) ? slug : "";
  }
  var prefillDemo = validDemo(urlParams.get("demo"));
  var prefillPlan = plans[urlParams.get("plan")] ? urlParams.get("plan") : "launch";

  var DEADLINES = {
    "flexible": { en: "Flexible — you suggest", hi: "Flexible — aap suggest karo" },
    "7-10-days": { en: "Urgent (7–10 days)", hi: "Jaldi chahiye (7–10 days)" },
    "2-3-weeks": { en: "2–3 weeks is fine", hi: "2–3 hafte me theek hai" },
    "1-month-plus": { en: "More than a month", hi: "1 mahine se zyada" }
  };
  function deadlineText(value) {
    var d = DEADLINES[value];
    return d ? T(d.en, d.hi) : T("Flexible", "Flexible");
  }

  function planName(p) {
    return T(p.nameEn || p.name || p.id, p.nameHi || p.name || p.nameEn || p.id);
  }
  function planNote(p) {
    return T(p.noteEn || p.note || "", p.note || p.noteEn || "");
  }
  function planTimeline(p) {
    return T(p.timeline || "", p.timelineHi || p.timeline || "");
  }

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 3400);
  }

  /* ---------- User header ---------- */
  function refreshHeaderText() {
    var first = user.name.split(/\s+/)[0] || user.name;
    $("#helloName").textContent = first;
    $("#helloLine").textContent = T(
      "Client dashboard · Member since " + Store.formatDate(user.createdAt),
      "Client dashboard · Member since " + Store.formatDate(user.createdAt)
    );

    var waGeneral = Store.waLink(T(
      "Hi Therootx! I'd like to talk about my website.",
      "Hi Therootx! Mujhe apni website ke baare me baat karni hai."
    ));
    $("#promoWa").href = waGeneral;
    $("#footWa").href = waGeneral;
    var waCustom = Store.waLink(T(
      "Hi Therootx! I want a design different from the demo list. Let's talk.",
      "Hi Therootx! Mujhe demo list ke alawa kuch aur design chahiye. Baat karte hain."
    ));
    $$(".js-wa-custom").forEach(function (a) { a.href = waCustom; });
  }

  function initHeader() {
    $("#userName").textContent = user.name;
    $("#userAvatar").textContent = Store.initials(user.name);
    $("#userPhone").textContent = "+91 " + user.phone;
    $("#year").textContent = String(new Date().getFullYear());
    refreshHeaderText();

    $("#logoutBtn").addEventListener("click", function () {
      Store.logout();
      window.location.href = "auth.html?mode=login";
    });
  }

  /* ---------- Demo picker ---------- */
  function renderDemoPicker() {
    var wrap = $("#demoPicker");
    var checkedEl = $('#demoPicker input[name="demo"]:checked');
    var keep = checkedEl ? checkedEl.value : prefillDemo;
    wrap.innerHTML = demos.map(function (d) {
      var checked = d.slug === keep ? " checked" : "";
      return (
        '<label class="demo-opt">' +
          '<input type="radio" name="demo" value="' + esc(d.slug) + '"' + checked + " />" +
          '<img src="assets/shots/' + esc(d.slug) + '.jpg" alt="" loading="lazy" width="320" height="200" />' +
          '<span class="demo-opt-check" aria-hidden="true">✓</span>' +
          '<span class="demo-opt-copy"><b>' + esc(d.name) + "</b><span>" + esc(d.label) + "</span></span>" +
        "</label>"
      );
    }).join("");
    updateDemoMeta();
  }

  function selectedDemo() {
    var checked = $('#demoPicker input[name="demo"]:checked');
    return checked ? Store.demoBySlug(checked.value) : null;
  }

  function updateDemoMeta() {
    var demo = selectedDemo();
    var txt = $("#demoSelectedText");
    var link = $("#demoPreviewLink");
    if (demo) {
      txt.innerHTML = T("Selected: ", "Selected: ") + "<strong>" + esc(demo.name) + "</strong> — " + esc(demo.label);
      link.href = "demos/" + demo.slug + ".html";
      link.hidden = false;
    } else {
      txt.textContent = T("No sample selected yet — pick one above.", "Abhi koi sample select nahi hai — upar se ek chuno.");
      link.hidden = true;
    }
    $("#errDemo").textContent = "";
  }

  /* ---------- Plan options ---------- */
  function renderPlanOptions() {
    var wrap = $("#planOptions");
    var checkedEl = $('#planOptions input[name="plan"]:checked');
    var keep = checkedEl ? checkedEl.value : prefillPlan;
    if (!plans[keep]) keep = prefillPlan;
    wrap.innerHTML = planOrder.map(function (id) {
      var p = plans[id];
      var checked = id === keep ? " checked" : "";
      return (
        '<label class="plan-opt">' +
          '<input type="radio" name="plan" value="' + esc(id) + '"' + checked + " />" +
          "<b>" + esc(planName(p)) + "</b>" +
          "<em>" + esc(p.price) + "</em>" +
          "<span>" + esc(planNote(p)) + " · " + esc(planTimeline(p)) + "</span>" +
        "</label>"
      );
    }).join("");
  }

  /* ---------- Domain choice ---------- */
  function initDomainToggle() {
    var wrap = $("#existingDomainWrap");
    function sync() {
      var val = ($('input[name="domainChoice"]:checked') || {}).value;
      wrap.classList.toggle("hidden", val !== "have");
    }
    $$('input[name="domainChoice"]').forEach(function (r) {
      r.addEventListener("change", sync);
    });
    sync();
  }

  /* ---------- Errors ---------- */
  function setFieldError(fieldId, errId, msg) {
    var wrap = document.getElementById(fieldId);
    if (wrap) wrap.classList.add("has-error");
    var err = document.getElementById(errId);
    if (err) err.textContent = msg;
  }
  function clearErrors() {
    $$("#briefForm .field.has-error").forEach(function (f) { f.classList.remove("has-error"); });
    $$("#briefForm .field-error").forEach(function (e) { e.textContent = ""; });
  }
  function scrollToEl(el) {
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- WhatsApp brief message (includes TXB1 brief code) ---------- */
  function buildMessage(order) {
    var plan = Store.planById(order.plan) || { name: order.plan, price: "" };
    var demoLink = order.demo ? new URL("demos/" + order.demo + ".html", window.location.href).href : "";
    var domainLine = order.domainChoice === "have"
      ? "Mera domain hai" + (order.domainName ? ": " + order.domainName : " (naam baad me batayenge)")
      : "Naya domain chahiye (at actuals — mere naam par register karna)";
    var code = Store.encodeBrief(order);
    var lines = [
      "Namaste Therootx! 👋",
      "Mujhe website banwani hai. Ye raha mera project brief:",
      "",
      "🧾 Order ID: " + order.id,
      // Brief code ko message me jaldi rakha hai taaki lamba message truncate ho
      // jaye to bhi admin import ke liye code safe rahe.
      code ? "🔐 Brief code (admin import): " + code : "",
      "🎨 Style reference: " + (order.demoName || "Custom / abhi decide nahi") + (order.demo ? " (" + order.demo + ")" : ""),
      demoLink ? "🔗 Sample link: " + demoLink : "",
      "📦 Package: " + plan.name + " — " + plan.price,
      "🌐 Domain: " + domainLine,
      "🏪 Business: " + (order.businessName || "—") + (order.category ? " (" + order.category + ")" : ""),
      "📍 City: " + (order.city || "—"),
      "📄 Pages: " + (order.pages && order.pages.length ? order.pages.join(", ") : "—"),
      "✨ Features: " + (order.features && order.features.length ? order.features.join(", ") : "—"),
      "⏳ Timeline: " + deadlineText(order.deadline),
      "📝 Notes: " + (order.notes || "—"),
      "",
      "👤 " + (order.userName || user.name),
      "📱 +91 " + (order.userPhone || user.phone),
      "✉️ " + (order.userEmail || user.email)
    ];
    return lines.filter(function (l) { return l !== ""; }).join("\n");
  }

  function copyText(text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(fallback);
    }
    return Promise.resolve(fallback());
  }

  /* ---------- Optional email endpoint (Formspree etc.) ---------- */
  var endpointState = null; // null | "sending" | "sent" | "failed"
  function renderEndpointNote() {
    if (!cfg.formEndpoint || !endpointState) return;
    var fine = $("#successFine");
    if (!fine) return;
    var note = $("#endpointNote");
    if (!note) {
      note = document.createElement("p");
      note.className = "success-fine";
      note.id = "endpointNote";
      fine.parentNode.insertBefore(note, fine);
    }
    if (endpointState === "sent") {
      note.textContent = T("✅ Brief sent by email too.", "✅ Brief email par bhi bhej diya gaya.");
    } else if (endpointState === "failed") {
      note.textContent = T(
        "⚠️ Email auto-send failed — use the WhatsApp button above to send the brief.",
        "⚠️ Email par auto-send nahi hua — upar wale WhatsApp button se brief bhej do."
      );
    } else {
      note.textContent = T("Sending brief by email…", "Brief email par bhej rahe hain…");
    }
  }

  function postToEndpoint(order) {
    if (!cfg.formEndpoint) return;
    endpointState = "sending";
    renderEndpointNote();

    var plan = Store.planById(order.plan) || {};
    fetch(cfg.formEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        orderId: order.id,
        name: order.userName,
        phone: "+91 " + order.userPhone,
        email: order.userEmail,
        demo: order.demoName + " (" + order.demo + ")",
        plan: plan.name + " " + plan.price,
        domain: order.domainChoice === "have" ? "Have: " + order.domainName : "Needs new domain (at actuals)",
        business: order.businessName,
        category: order.category,
        city: order.city,
        pages: order.pages.join(", "),
        features: order.features.join(", "),
        deadline: deadlineText(order.deadline),
        notes: order.notes,
        briefCode: Store.encodeBrief(order),
        _subject: "New website brief " + order.id + " — " + order.businessName
      })
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      endpointState = "sent";
      renderEndpointNote();
    }).catch(function () {
      endpointState = "failed";
      renderEndpointNote();
    });
  }

  /* ---------- Success panel ---------- */
  var lastMessage = "";
  var lastOrder = null;

  function renderSuccess(order) {
    lastMessage = buildMessage(order);
    var plan = Store.planById(order.plan) || { name: order.plan, price: "" };
    var first = user.name.split(/\s+/)[0] || user.name;

    $("#successSub").textContent = T(
      first + ", your brief is saved in the dashboard. Now send it to Therootx using the WhatsApp button below — the message opens pre-filled, just press send.",
      first + ", aapka brief dashboard me save ho gaya. Ab neeche wale WhatsApp button se ise seedha Therootx tak bhej do — message pehle se likha hua khulega, bas send dabana."
    );

    var domainVal = order.domainChoice === "have"
      ? T("My domain", "Mera domain") + (order.domainName ? ": " + order.domainName : T(" (later)", " (baad me)"))
      : T("New domain (at actuals)", "Naya domain (at actuals)");

    var cells = [
      [T("Order ID", "Order ID"), order.id],
      [T("Style reference", "Style reference"), order.demoName || T("Custom project", "Custom project")],
      [T("Package", "Package"), planName(plan) + " · " + plan.price],
      [T("Domain", "Domain"), domainVal],
      [T("Business", "Business"), (order.businessName || "—") + (order.city ? ", " + order.city : "")],
      [T("Created", "Created"), Store.formatDate(order.createdAt)]
    ];
    $("#successTicket").innerHTML = cells.map(function (c) {
      return "<div><span>" + esc(c[0]) + "</span><b>" + esc(c[1]) + "</b></div>";
    }).join("");

    var code = Store.encodeBrief(order);
    var codeBox = $("#successCodeBox");
    if (codeBox && code) {
      $("#successCode").textContent = code;
      codeBox.hidden = false;
    } else if (codeBox) {
      codeBox.hidden = true;
    }

    $("#successWa").href = Store.waLink(lastMessage);
    $("#successFine").textContent = cfg.formEndpoint
      ? T(
          "Your brief is saved in this dashboard (this browser only). The WhatsApp button opens a pre-filled message that includes a short brief code — send it to Therootx so the team can load your brief on any device. The same brief code is also sent with the email form.",
          "Aapka brief is dashboard me save ho gaya hai (isi browser me). WhatsApp button dabaane par message pehle se likha hua khulega jisme ek chhota brief code bhi hoga — use Therootx ko bhej do taaki team kisi bhi device par aapka brief load kar sake. Wahi brief code email form me bhi jaata hai."
        )
      : T(
          "Your brief is saved in this dashboard (this browser only). The WhatsApp button opens a pre-filled message that includes a short brief code — send it to Therootx so the team can load your brief on any device. (Email auto-send is currently off — WhatsApp is the primary channel.)",
          "Aapka brief is dashboard me save ho gaya hai (isi browser me). WhatsApp button dabaane par message pehle se likha hua khulega jisme ek chhota brief code bhi hoga — use Therootx ko bhej do taaki team kisi bhi device par aapka brief load kar sake. (Email auto-send abhi off hai — WhatsApp hi primary channel hai.)"
        );
    renderEndpointNote();
  }

  function showSuccess(order) {
    lastOrder = order;
    var oldNote = $("#endpointNote");
    if (oldNote) oldNote.remove();
    endpointState = null;
    renderSuccess(order);

    $("#formPanel").hidden = true;
    $("#successPanel").hidden = false;
    var sp = $("#successPanel");
    if (sp) {
      sp.classList.remove("reveal-init");
      sp.classList.add("is-visible");
    }
    postToEndpoint(order);
    scrollToEl(sp);
  }

  function backToForm() {
    $("#successPanel").hidden = true;
    $("#formPanel").hidden = false;
    lastOrder = null;
    resetForm();
    scrollToEl($("#formPanel"));
  }

  /* ---------- Orders list + stats ---------- */
  function orderCardHTML(o) {
    var plan = Store.planById(o.plan) || { name: o.plan, price: "" };
    var demo = Store.demoBySlug(o.demo);
    var wa = Store.waLink(buildMessage(o));
    var domainTxt = o.domainChoice === "have"
      ? T("Domain: ", "Domain: ") + (o.domainName || T("your domain", "aapka domain"))
      : T("New domain", "Naya domain");
    var status = o.status || "new";
    return (
      '<article class="order-card">' +
        '<div class="order-card-top">' +
          '<span class="order-id">' + esc(o.id) + "</span>" +
          '<span class="badge badge-' + esc(status) + '">' + esc(Store.orderStatusLabel(status)) + "</span>" +
        "</div>" +
        '<div class="order-demo">' +
          (demo ? '<img src="assets/shots/' + esc(demo.slug) + '.jpg" alt="" loading="lazy" width="116" height="80" />' : "") +
          "<div><b>" + esc(o.demoName || "Custom project") + "</b><span>" + esc(planName(plan)) + " · " + esc(plan.price) + " · " + esc(Store.formatDate(o.createdAt)) + "</span></div>" +
        "</div>" +
        '<ul class="order-meta">' +
          "<li>" + esc(o.businessName || "Business") + "</li>" +
          "<li>" + esc(o.city || "City") + "</li>" +
          "<li>" + esc(domainTxt) + "</li>" +
        "</ul>" +
        '<div class="order-card-actions">' +
          '<a class="btn btn-sm btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + esc(T("Send on WhatsApp", "WhatsApp par bhejo")) + "</a>" +
          (demo ? '<a class="btn btn-sm btn-ghost" href="demos/' + esc(demo.slug) + '.html" target="_blank" rel="noopener">' + esc(T("View sample ↗", "Sample dekho ↗")) + "</a>" : "") +
        "</div>" +
      "</article>"
    );
  }

  function renderOrders() {
    var orders = Store.ordersForUser(user.id);
    var list = $("#ordersList");
    $("#ordersCount").textContent = String(orders.length);

    if (!orders.length) {
      list.innerHTML =
        '<div class="empty-state">' +
          '<span class="empty-art" aria-hidden="true">📝</span>' +
          "<b>" + esc(T("No projects yet", "Abhi koi project nahi hai")) + "</b>" +
          "<p>" + esc(T("Fill the brief form on the left and send your first project — it takes 2 minutes.", "Left wala brief form bharo aur pehla project bhejo — 2 minute me ho jayega.")) + "</p>" +
        "</div>";
    } else {
      list.innerHTML = orders.map(orderCardHTML).join("");
    }

    var active = orders.filter(function (o) { return o.status === "review" || o.status === "progress"; }).length;
    $("#statTotal").textContent = String(orders.length);
    $("#statActive").textContent = String(active);
    var latest = orders[0];
    $("#statLatest").textContent = latest ? (latest.businessName || latest.demoName || latest.id) : "—";
  }

  /* ---------- Form helpers ---------- */
  var form = $("#briefForm");

  function checkedValues(name) {
    return $$('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; });
  }

  function resetForm() {
    form.reset();
    // defaults after reset
    $$('#demoPicker input[name="demo"]').forEach(function (r) { r.checked = false; });
    var launch = $('#planOptions input[value="launch"]');
    if (launch) launch.checked = true;
    var need = 'input[name="domainChoice"][value="need"]';
    var needEl = $(need, form);
    if (needEl) needEl.checked = true;
    $("#existingDomainWrap").classList.add("hidden");
    clearErrors();
    updateDemoMeta();
  }

  function initForm() {
    $("#demoPicker").addEventListener("change", function (e) {
      if (e.target && e.target.name === "demo") updateDemoMeta();
    });
    $("#pagesGroup").addEventListener("change", function () {
      $("#errPages").textContent = "";
    });
    ["businessName", "city"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", function () { el.closest(".field").classList.remove("has-error"); });
    });
    $("#businessCategory").addEventListener("change", function () {
      $("#fieldCategory").classList.remove("has-error");
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors();

      var demo = selectedDemo();
      var businessName = $("#businessName").value.trim();
      var category = $("#businessCategory").value;
      var city = $("#city").value.trim();
      var pages = checkedValues("pages");
      var firstBad = null;

      if (!demo) {
        $("#errDemo").textContent = T(
          "Pick a style reference sample first (or message us on WhatsApp for a custom style).",
          "Pehle ek style reference sample select karo (ya custom style ke liye WhatsApp karo)."
        );
        firstBad = firstBad || $("#demoPicker");
      }
      if (businessName.length < 2) {
        setFieldError("fieldBusinessName", "errBusinessName", T(
          "Enter your business name (at least 2 letters).",
          "Business ka naam likhein (kam se kam 2 letters)."
        ));
        firstBad = firstBad || $("#businessName");
      }
      if (!category) {
        setFieldError("fieldCategory", "errCategory", T(
          "Choose your business category.",
          "Business ki category chuno."
        ));
        firstBad = firstBad || $("#businessCategory");
      }
      if (city.length < 2) {
        setFieldError("fieldCity", "errCity", T(
          "Enter your city or area name.",
          "City ya area ka naam likhein."
        ));
        firstBad = firstBad || $("#city");
      }
      if (!pages.length) {
        $("#errPages").textContent = T(
          "Select at least one page.",
          "Kam se kam ek page select karo."
        );
        firstBad = firstBad || $("#pagesGroup");
      }
      if (firstBad) {
        scrollToEl(firstBad);
        if (firstBad.focus) firstBad.focus({ preventScroll: true });
        return;
      }

      var domainRadio = $('input[name="domainChoice"]:checked', form);
      var domainChoice = domainRadio ? domainRadio.value : "need";
      var planRadio = $('#planOptions input[name="plan"]:checked');
      var planId = planRadio ? planRadio.value : "launch";

      var res = Store.createOrder({
        demo: demo.slug,
        demoName: demo.name,
        plan: planId,
        domainChoice: domainChoice,
        domainName: domainChoice === "have" ? $("#existingDomain").value.trim() : "",
        businessName: businessName,
        category: category,
        city: city,
        pages: pages,
        features: checkedValues("features"),
        deadline: $("#deadline").value,
        notes: $("#notes").value.trim()
      });

      if (!res || !res.ok) {
        toast((res && res.error) || T("Brief was not saved — please try again.", "Brief save nahi hua — dobara try karein."));
        return;
      }

      renderOrders();
      showSuccess(res.order);
      toast(T("Brief saved! 🎉", "Brief save ho gaya! 🎉"));
    });

    $("#successCopy").addEventListener("click", function () {
      copyText(lastMessage).then(function (ok) {
        toast(ok
          ? T("Brief copied — paste it on WhatsApp or email.", "Brief copy ho gaya — WhatsApp ya email me paste kar do.")
          : T("Copy failed — use the WhatsApp button.", "Copy nahi hua — WhatsApp button use karo."));
      });
    });

    var codeCopy = $("#successCodeCopy");
    if (codeCopy) codeCopy.addEventListener("click", function () {
      if (!lastOrder) return;
      var code = Store.encodeBrief(lastOrder);
      if (!code) return;
      copyText(code).then(function (ok) {
        toast(ok
          ? T("Brief code copied — paste it in the admin import box.", "Brief code copy ho gaya — admin import box me paste kar do.")
          : T("Copy failed — select the code manually.", "Copy nahi hua — code manually select karo."));
      });
    });

    $("#successNew").addEventListener("click", backToForm);
  }

  /* ---------- Language change ---------- */
  if (window.TxLang && typeof window.TxLang.onChange === "function") {
    window.TxLang.onChange(function () {
      refreshHeaderText();
      renderDemoPicker();
      renderPlanOptions();
      renderOrders();
      if (lastOrder && !$("#successPanel").hidden) renderSuccess(lastOrder);
    });
  }

  /* ---------- Boot ---------- */
  initHeader();
  renderDemoPicker();
  renderPlanOptions();
  initDomainToggle();
  initForm();
  renderOrders();

  try {
    var flash = sessionStorage.getItem("therootx_flash");
    if (flash) {
      sessionStorage.removeItem("therootx_flash");
      setTimeout(function () { toast(flash); }, 350);
    }
  } catch (e) {}
})();
