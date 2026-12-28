/* ============================================================
   THEROOTX STUDIO — CLIENT DASHBOARD
   Brief form -> order (Supabase cloud or localStorage) -> WhatsApp handoff
   with cross-device brief code
   ============================================================ */
(function () {
  "use strict";

  var Store = window.TherootxStore;
  var cfg = window.THEROOTX_CONFIG || {};
  if (!Store) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.escapeHTML;

  /* ---------- Guest mode (login off) vs logged-in mode ---------- */
  var loginEnabled = Store.loginEnabled === true;
  var user = loginEnabled ? Store.currentUser() : null;
  var authReady = (typeof Store.whenReady === "function") ? Store.whenReady() : Promise.resolve(user);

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
    "flexible": "Flexible — you suggest",
    "7-10-days": "Urgent (7–10 days)",
    "2-3-weeks": "2–3 weeks is fine",
    "1-month-plus": "More than a month"
  };
  function deadlineText(value) {
    return DEADLINES[value] || "Flexible";
  }

  function planName(p) {
    return p.name || p.id || "";
  }
  function planNote(p) {
    return p.note || "";
  }
  function planTimeline(p) {
    return p.timeline || "";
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
    if (!loginEnabled || !user) {
      var hn = $("#helloName");
      var hl = $("#helloLine");
      if (hn) hn.textContent = "friend";
      if (hl) hl.textContent = "Project brief · No account needed · Saved in this browser";
    } else {
      var first = user.name.split(/\s+/)[0] || user.name;
      $("#helloName").textContent = first;
      $("#helloLine").textContent = "Client dashboard · Member since " + Store.formatDate(user.createdAt);
    }

    var waGeneral = Store.waLink("Hi Therootx! I'd like to talk about my website.");
    $("#promoWa").href = waGeneral;
    $("#footWa").href = waGeneral;
    var waCustom = Store.waLink("Hi Therootx! I want a design different from the demo list. Let's talk.");
    $$(".js-wa-custom").forEach(function (a) { a.href = waCustom; });
  }

  function initHeader() {
    $("#year").textContent = String(new Date().getFullYear());
    if (!loginEnabled || !user) {
      // Guest mode: no account chip, no logout button.
      var chip = $("#userChip");
      if (chip) { chip.hidden = true; chip.style.display = "none"; }
      var lo = $("#logoutBtn");
      if (lo) { lo.hidden = true; lo.style.display = "none"; }
      refreshHeaderText();
      return;
    }
    $("#userName").textContent = user.name;
    $("#userAvatar").textContent = Store.initials(user.name);
    $("#userPhone").textContent = user.phone ? "+91 " + user.phone : (user.email || "Client account");
    refreshHeaderText();

    $("#logoutBtn").addEventListener("click", function () {
      var btn = $("#logoutBtn");
      if (btn.disabled) return;
      btn.disabled = true;
      Promise.resolve()
        .then(function () { return Store.logout(); })
        .then(function () { window.location.href = "auth.html?mode=login"; })
        .catch(function () { window.location.href = "auth.html?mode=login"; });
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
      txt.innerHTML = "Selected: <strong>" + esc(demo.name) + "</strong> — " + esc(demo.label);
      link.href = "demos/" + demo.slug + ".html";
      link.hidden = false;
    } else {
      txt.textContent = "No sample selected yet — pick one above.";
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
      ? "I already have a domain" + (order.domainName ? ": " + order.domainName : " (will share the name later)")
      : "I need a new domain (at actuals — register it in my name)";
    var code = Store.encodeBrief(order);
    var contactName = order.userName || (user && user.name) || "";
    var contactPhone = order.userPhone || (user && user.phone) || "";
    var contactEmail = order.userEmail || (user && user.email) || "";
    var lines = [
      "Hi Therootx! 👋",
      "I'd like to get a website built. Here is my project brief:",
      "",
      "🧾 Order ID: " + order.id,
      // Keep the brief code near the top so it stays safe even if the long message gets truncated.
      code ? "🔐 Brief code (admin import): " + code : "",
      "🎨 Style reference: " + (order.demoName || "Custom / not decided yet") + (order.demo ? " (" + order.demo + ")" : ""),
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
      "👤 " + (contactName || "—"),
      "📱 +91 " + (contactPhone || "—"),
      "✉️ " + (contactEmail || "—")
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
      note.textContent = "✅ Brief sent by email too.";
    } else if (endpointState === "failed") {
      note.textContent = "⚠️ Email auto-send failed — use the WhatsApp button above to send the brief.";
    } else {
      note.textContent = "Sending brief by email…";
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
    var first = user && user.name ? (user.name.split(/\s+/)[0] || user.name) : "";
    if (!loginEnabled) {
      $("#successSub").textContent = "Your brief is saved in this browser. Now send it to Therootx using the WhatsApp button below — the message opens pre-filled, just press send.";
    } else {
      $("#successSub").textContent = first + ", your brief is saved in the dashboard. Now send it to Therootx using the WhatsApp button below — the message opens pre-filled, just press send.";
    }

    var domainVal = order.domainChoice === "have"
      ? "My domain" + (order.domainName ? ": " + order.domainName : " (later)")
      : "New domain (at actuals)";

    var cells = [
      ["Order ID", order.id],
      ["Style reference", order.demoName || "Custom project"],
      ["Package", planName(plan) + " · " + plan.price],
      ["Domain", domainVal],
      ["Business", (order.businessName || "—") + (order.city ? ", " + order.city : "")],
      ["Created", Store.formatDate(order.createdAt)]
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
    if (Store.cloudEnabled) {
      $("#successFine").textContent = "Your brief is saved to your account and syncs automatically on every device where you log in. The WhatsApp button opens a pre-filled message with a short brief code — press send so the team can get started."
        + (cfg.formEndpoint
          ? " A copy of the brief is also emailed automatically."
          : " (Email auto-send is currently off — WhatsApp is the primary channel.)");
    } else {
      $("#successFine").textContent = cfg.formEndpoint
        ? "Your brief is saved in this dashboard (this browser only). The WhatsApp button opens a pre-filled message that includes a short brief code — send it to Therootx so the team can load your brief on any device. The same brief code is also sent with the email form."
        : "Your brief is saved in this dashboard (this browser only). The WhatsApp button opens a pre-filled message that includes a short brief code — send it to Therootx so the team can load your brief on any device. (Email auto-send is currently off — WhatsApp is the primary channel.)";
    }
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
      ? "Domain: " + (o.domainName || "your domain")
      : "New domain";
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
          '<a class="btn btn-sm btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">' + "Send on WhatsApp" + "</a>" +
          (demo ? '<a class="btn btn-sm btn-ghost" href="demos/' + esc(demo.slug) + '.html" target="_blank" rel="noopener">' + "View sample ↗" + "</a>" : "") +
        "</div>" +
      "</article>"
    );
  }

  var ordersReq = 0;
  function listMessage(icon, title, body, retry) {
    return (
      '<div class="empty-state">' +
        '<span class="empty-art" aria-hidden="true">' + icon + "</span>" +
        "<b>" + esc(title) + "</b>" +
        "<p>" + esc(body) + "</p>" +
        (retry ? '<button type="button" class="btn btn-sm btn-ghost" data-retry-orders>Try again</button>' : "") +
      "</div>"
    );
  }

  function renderOrders() {
    var list = $("#ordersList");
    if (!list) return Promise.resolve();
    var token = ++ordersReq;
    list.classList.add("is-loading");
    return Promise.resolve().then(function () {
      return Store.listMyOrders();
    }).then(function (orders) {
      if (token !== ordersReq) return;
      list.classList.remove("is-loading");
      orders = Array.isArray(orders) ? orders : [];
      $("#ordersCount").textContent = String(orders.length);

      if (!orders.length) {
        list.innerHTML = listMessage("📝", "No projects yet", "Fill the brief form on the left and send your first project — it takes 2 minutes.");
      } else {
        list.innerHTML = orders.map(orderCardHTML).join("");
      }

      var active = orders.filter(function (o) { return o.status === "review" || o.status === "progress"; }).length;
      $("#statTotal").textContent = String(orders.length);
      $("#statActive").textContent = String(active);
      var latest = orders[0];
      $("#statLatest").textContent = latest ? (latest.businessName || latest.demoName || latest.id) : "—";
    }).catch(function (err) {
      if (token !== ordersReq) return;
      list.classList.remove("is-loading");
      $("#ordersCount").textContent = "0";
      list.innerHTML = listMessage("⚠️", "Could not load your projects", (err && err.message) || "Check your connection and try again.", true);
      var retry = list.querySelector("[data-retry-orders]");
      if (retry) retry.addEventListener("click", function () { renderOrders(); });
    });
  }

  /* ---------- Form helpers ---------- */
  var form = $("#briefForm");

  function checkedValues(name) {
    return $$('input[name="' + name + '"]:checked', form).map(function (i) { return i.value; });
  }

  function resetForm() {
    // Guest mode: keep the contact details so the next brief is quicker to fill.
    var keepContact = {
      name: $("#contactName") ? $("#contactName").value : "",
      phone: $("#contactPhone") ? $("#contactPhone").value : "",
      email: $("#contactEmail") ? $("#contactEmail").value : ""
    };
    form.reset();
    // defaults after reset
    $$('#demoPicker input[name="demo"]').forEach(function (r) { r.checked = false; });
    var launch = $('#planOptions input[value="launch"]');
    if (launch) launch.checked = true;
    var need = 'input[name="domainChoice"][value="need"]';
    var needEl = $(need, form);
    if (needEl) needEl.checked = true;
    $("#existingDomainWrap").classList.add("hidden");
    if (!loginEnabled) {
      if ($("#contactName")) $("#contactName").value = keepContact.name;
      if ($("#contactPhone")) $("#contactPhone").value = keepContact.phone;
      if ($("#contactEmail")) $("#contactEmail").value = keepContact.email;
    }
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
    // Contact fields are only used in guest mode (login off).
    if (loginEnabled) {
      ["fieldContactName", "fieldContactPhone", "fieldContactEmail"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) { el.hidden = true; el.style.display = "none"; }
      });
    }
    ["contactName", "contactPhone", "contactEmail", "businessName", "city"].forEach(function (id) {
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
      var contactName = loginEnabled ? "" : ($("#contactName").value.trim());
      var contactPhone = loginEnabled ? "" : Store.normalizePhone($("#contactPhone").value);
      var contactEmail = loginEnabled ? "" : Store.normalizeEmail($("#contactEmail").value);

      if (!loginEnabled) {
        if (contactName.length < 2) {
          setFieldError("fieldContactName", "errContactName", "Enter your name (at least 2 letters).");
          firstBad = firstBad || $("#contactName");
        }
        if (!/^[6-9]\d{9}$/.test(contactPhone)) {
          setFieldError("fieldContactPhone", "errContactPhone", "Enter a valid 10-digit WhatsApp number.");
          firstBad = firstBad || $("#contactPhone");
        }
        if (contactEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contactEmail)) {
          setFieldError("fieldContactEmail", "errContactEmail", "Enter a valid email address (or leave it blank).");
          firstBad = firstBad || $("#contactEmail");
        }
      }

      if (!demo) {
        $("#errDemo").textContent = "Pick a style reference sample first (or message us on WhatsApp for a custom style).";
        firstBad = firstBad || $("#demoPicker");
      }
      if (businessName.length < 2) {
        setFieldError("fieldBusinessName", "errBusinessName", "Enter your business name (at least 2 letters).");
        firstBad = firstBad || $("#businessName");
      }
      if (!category) {
        setFieldError("fieldCategory", "errCategory", "Choose your business category.");
        firstBad = firstBad || $("#businessCategory");
      }
      if (city.length < 2) {
        setFieldError("fieldCity", "errCity", "Enter your city or area name.");
        firstBad = firstBad || $("#city");
      }
      if (!pages.length) {
        $("#errPages").textContent = "Select at least one page.";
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

      var submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn && submitBtn.disabled) return;
      var payload = {
        userName: contactName,
        userPhone: contactPhone,
        userEmail: contactEmail,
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
      };

      if (submitBtn) submitBtn.disabled = true;
      Promise.resolve().then(function () {
        return Store.createOrder(payload);
      }).then(function (res) {
        if (submitBtn) submitBtn.disabled = false;
        if (!res || !res.ok) {
          toast((res && res.error) || "Brief was not saved — please try again.");
          return;
        }
        renderOrders();
        showSuccess(res.order);
        toast("Brief saved! 🎉");
      }).catch(function () {
        if (submitBtn) submitBtn.disabled = false;
        toast("Brief was not saved — check your connection and try again.");
      });
    });

    $("#successCopy").addEventListener("click", function () {
      copyText(lastMessage).then(function (ok) {
        toast(ok
          ? "Brief copied — paste it on WhatsApp or email."
          : "Copy failed — use the WhatsApp button.");
      });
    });

    var codeCopy = $("#successCodeCopy");
    if (codeCopy) codeCopy.addEventListener("click", function () {
      if (!lastOrder) return;
      var code = Store.encodeBrief(lastOrder);
      if (!code) return;
      copyText(code).then(function (ok) {
        toast(ok
          ? "Brief code copied — paste it in the admin import box."
          : "Copy failed — select the code manually.");
      });
    });

    $("#successNew").addEventListener("click", backToForm);
  }

  /* ---------- Boot ---------- */
  function boot(u) {
    if (loginEnabled) {
      if (!u) {
        var back = "dashboard.html" + (window.location.search || "");
        window.location.replace("auth.html?mode=login&next=" + encodeURIComponent(back));
        return;
      }
      user = Store.currentUser() || user || u;
    } else {
      user = null;
    }

    var main = $("#dashMain");
    if (main) main.hidden = false;
    if (window.TherootxPortal && window.TherootxPortal.refresh) window.TherootxPortal.refresh();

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
  }

  authReady.then(function (u) {
    boot(u);
  }).catch(function () {
    if (!loginEnabled) {
      boot(null);
      return;
    }
    var back = "dashboard.html" + (window.location.search || "");
    window.location.replace("auth.html?mode=login&next=" + encodeURIComponent(back));
  });
})();
