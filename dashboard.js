/* ============================================================
   THEROOTX STUDIO — CLIENT DASHBOARD
   Brief form -> order (localStorage) -> WhatsApp handoff
   ============================================================ */
(function () {
  "use strict";

  var Store = window.TherootxStore;
  var cfg = window.THEROOTX_CONFIG || {};
  if (!Store) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.escapeHTML;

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
    "flexible": "Flexible — aap suggest karo",
    "7-10-days": "Jaldi chahiye (7–10 days)",
    "2-3-weeks": "2–3 hafte me theek hai",
    "1-month-plus": "1 mahine se zyada"
  };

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
  function initHeader() {
    var first = user.name.split(/\s+/)[0] || user.name;
    $("#helloName").textContent = first;
    $("#userName").textContent = user.name;
    $("#userAvatar").textContent = Store.initials(user.name);
    $("#userPhone").textContent = "+91 " + user.phone;
    $("#helloLine").textContent = "Client dashboard · Member since " + Store.formatDate(user.createdAt);
    $("#year").textContent = String(new Date().getFullYear());

    var waGeneral = Store.waLink("Hi Therootx! Mujhe apni website ke baare me baat karni hai.");
    $("#promoWa").href = waGeneral;
    $("#footWa").href = waGeneral;
    $$(".js-wa-custom").forEach(function (a) {
      a.href = Store.waLink("Hi Therootx! Mujhe demo list ke alawa kuch aur design chahiye. Baat karte hain.");
    });

    $("#logoutBtn").addEventListener("click", function () {
      Store.logout();
      window.location.href = "auth.html?mode=login";
    });
  }

  /* ---------- Demo picker ---------- */
  function renderDemoPicker() {
    var wrap = $("#demoPicker");
    wrap.innerHTML = demos.map(function (d) {
      var checked = d.slug === prefillDemo ? " checked" : "";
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
      txt.textContent = "Abhi koi sample select nahi hai — upar se ek chuno.";
      link.hidden = true;
    }
    $("#errDemo").textContent = "";
  }

  /* ---------- Plan options ---------- */
  function renderPlanOptions() {
    var wrap = $("#planOptions");
    wrap.innerHTML = planOrder.map(function (id) {
      var p = plans[id];
      var checked = id === prefillPlan ? " checked" : "";
      return (
        '<label class="plan-opt">' +
          '<input type="radio" name="plan" value="' + esc(id) + '"' + checked + " />" +
          "<b>" + esc(p.name) + "</b>" +
          "<em>" + esc(p.price) + "</em>" +
          "<span>" + esc(p.note) + " · " + esc(p.timeline) + "</span>" +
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

  /* ---------- WhatsApp brief message ---------- */
  function buildMessage(order) {
    var plan = Store.planById(order.plan) || { name: order.plan, price: "" };
    var demoLink = order.demo ? new URL("demos/" + order.demo + ".html", window.location.href).href : "";
    var domainLine = order.domainChoice === "have"
      ? "Mera domain hai" + (order.domainName ? ": " + order.domainName : " (naam baad me batayenge)")
      : "Naya domain chahiye (at actuals — mere naam par register karna)";
    var lines = [
      "Namaste Therootx! 👋",
      "Mujhe website banwani hai. Ye raha mera project brief:",
      "",
      "🧾 Order ID: " + order.id,
      "🎨 Style reference: " + (order.demoName || "Custom / abhi decide nahi") + (order.demo ? " (" + order.demo + ")" : ""),
      demoLink ? "🔗 Sample link: " + demoLink : "",
      "📦 Package: " + plan.name + " — " + plan.price,
      "🌐 Domain: " + domainLine,
      "🏪 Business: " + (order.businessName || "—") + (order.category ? " (" + order.category + ")" : ""),
      "📍 City: " + (order.city || "—"),
      "📄 Pages: " + (order.pages && order.pages.length ? order.pages.join(", ") : "—"),
      "✨ Features: " + (order.features && order.features.length ? order.features.join(", ") : "—"),
      "⏳ Timeline: " + (DEADLINES[order.deadline] || order.deadline || "Flexible"),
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
  function postToEndpoint(order) {
    if (!cfg.formEndpoint) return;
    var note = document.createElement("p");
    note.className = "success-fine";
    note.id = "endpointNote";
    note.textContent = "Brief email par bhej rahe hain…";
    var fine = $("#successFine");
    fine.parentNode.insertBefore(note, fine);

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
        deadline: DEADLINES[order.deadline] || order.deadline,
        notes: order.notes,
        _subject: "New website brief " + order.id + " — " + order.businessName
      })
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      note.textContent = "✅ Brief email par bhi bhej diya gaya.";
    }).catch(function () {
      note.textContent = "⚠️ Email par auto-send nahi hua — upar wale WhatsApp button se brief bhej do.";
    });
  }

  /* ---------- Success panel ---------- */
  var lastMessage = "";

  function showSuccess(order) {
    lastMessage = buildMessage(order);
    var plan = Store.planById(order.plan) || { name: order.plan, price: "" };
    var first = user.name.split(/\s+/)[0] || user.name;

    $("#successSub").textContent = first + ", aapka brief dashboard me save ho gaya. Ab neeche wale WhatsApp button se ise seedha Therootx tak bhej do — message pehle se likha hua khulega, bas send dabana.";

    var domainVal = order.domainChoice === "have"
      ? "Mera domain" + (order.domainName ? ": " + order.domainName : " (baad me)")
      : "Naya domain (at actuals)";

    var cells = [
      ["Order ID", order.id],
      ["Style reference", order.demoName || "Custom project"],
      ["Package", plan.name + " · " + plan.price],
      ["Domain", domainVal],
      ["Business", (order.businessName || "—") + (order.city ? ", " + order.city : "")],
      ["Created", Store.formatDate(order.createdAt)]
    ];
    $("#successTicket").innerHTML = cells.map(function (c) {
      return "<div><span>" + esc(c[0]) + "</span><b>" + esc(c[1]) + "</b></div>";
    }).join("");

    $("#successWa").href = Store.waLink(lastMessage);
    var oldNote = $("#endpointNote");
    if (oldNote) oldNote.remove();
    $("#successFine").textContent = cfg.formEndpoint
      ? "Aapka brief is dashboard me save ho gaya hai (isi browser me). WhatsApp button dabaane par message pehle se likha hua khulega — bas send dabana."
      : "Aapka brief is dashboard me save ho gaya hai (isi browser me). WhatsApp button dabaane par message pehle se likha hua khulega — bas send dabana. (Note: email auto-send abhi off hai, WhatsApp hi primary channel hai.)";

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
    resetForm();
    scrollToEl($("#formPanel"));
  }

  /* ---------- Orders list + stats ---------- */
  function orderCardHTML(o) {
    var plan = Store.planById(o.plan) || { name: o.plan, price: "" };
    var demo = Store.demoBySlug(o.demo);
    var wa = Store.waLink(buildMessage(o));
    var domainTxt = o.domainChoice === "have" ? ("Domain: " + (o.domainName || "aapka domain")) : "Naya domain";
    var status = o.status || "new";
    return (
      '<article class="order-card">' +
        '<div class="order-card-top">' +
          '<span class="order-id">' + esc(o.id) + "</span>" +
          '<span class="badge badge-' + esc(status) + '">' + esc(Store.orderStatusLabel(status)) + "</span>" +
        "</div>" +
        '<div class="order-demo">' +
          (demo ? '<img src="assets/shots/' + esc(demo.slug) + '.jpg" alt="" loading="lazy" width="116" height="80" />' : "") +
          "<div><b>" + esc(o.demoName || "Custom project") + "</b><span>" + esc(plan.name) + " · " + esc(plan.price) + " · " + esc(Store.formatDate(o.createdAt)) + "</span></div>" +
        "</div>" +
        '<ul class="order-meta">' +
          "<li>" + esc(o.businessName || "Business") + "</li>" +
          "<li>" + esc(o.city || "City") + "</li>" +
          "<li>" + esc(domainTxt) + "</li>" +
        "</ul>" +
        '<div class="order-card-actions">' +
          '<a class="btn btn-sm btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp par bhejo</a>' +
          (demo ? '<a class="btn btn-sm btn-ghost" href="demos/' + esc(demo.slug) + '.html" target="_blank" rel="noopener">Sample dekho ↗</a>' : "") +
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
          "<b>Abhi koi project nahi hai</b>" +
          "<p>Left wala brief form bharo aur pehla project bhejo — 2 minute me ho jayega.</p>" +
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
        $("#errDemo").textContent = "Pehle ek style reference sample select karo (ya custom style ke liye WhatsApp karo).";
        firstBad = firstBad || $("#demoPicker");
      }
      if (businessName.length < 2) {
        setFieldError("fieldBusinessName", "errBusinessName", "Business ka naam likhein (kam se kam 2 letters).");
        firstBad = firstBad || $("#businessName");
      }
      if (!category) {
        setFieldError("fieldCategory", "errCategory", "Business ki category chuno.");
        firstBad = firstBad || $("#businessCategory");
      }
      if (city.length < 2) {
        setFieldError("fieldCity", "errCity", "City ya area ka naam likhein.");
        firstBad = firstBad || $("#city");
      }
      if (!pages.length) {
        $("#errPages").textContent = "Kam se kam ek page select karo.";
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
        toast((res && res.error) || "Brief save nahi hua — dobara try karein.");
        return;
      }

      renderOrders();
      showSuccess(res.order);
      toast("Brief save ho gaya! 🎉");
    });

    $("#successCopy").addEventListener("click", function () {
      copyText(lastMessage).then(function (ok) {
        toast(ok ? "Brief copy ho gaya — WhatsApp ya email me paste kar do." : "Copy nahi hua — WhatsApp button use karo.");
      });
    });

    $("#successNew").addEventListener("click", backToForm);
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
