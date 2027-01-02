/* ============================================================
   THEROOTX STUDIO — ADMIN PANEL
   Passcode gate (SHA-256), orders, clients, CSV, WhatsApp reply,
   cross-device brief import (TXB1… code from WhatsApp / email)
   ============================================================ */
(function () {
  "use strict";

  var Store = window.TherootxStore;
  var cfg = window.THEROOTX_CONFIG || {};
  if (!Store) return;

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = Store.escapeHTML;

  var state = {
    tab: "orders",
    orderQuery: "",
    statusFilter: "all",
    userQuery: "",
    openOrderId: null,
    lastFocus: null,
    selectedId: ""
  };

  /* ---------- Toast ---------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $("#toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 3200);
  }

  /* ---------- Gate ---------- */
  var gate = $("#adminGate");
  var app = $("#adminApp");
  var gateForm = $("#gateForm");
  var gatePass = $("#gatePass");

  function gateError(msg) {
    var box = $("#gateError");
    if (msg) {
      $("#gateErrorText").textContent = msg;
      box.hidden = false;
      $("#gateField").classList.add("has-error");
    } else {
      box.hidden = true;
      $("#gateField").classList.remove("has-error");
    }
  }

  function showGate() {
    app.hidden = true;
    gate.hidden = false;
    gateError("");
    gatePass.value = "";
    gatePass.type = "password";
    var tg = $("#gateToggle");
    if (tg) {
      tg.setAttribute("aria-pressed", "false");
      tg.setAttribute("aria-label", "Show passcode");
    }
    closeModal();
    setTimeout(function () { gatePass.focus(); }, 60);
  }

  function showApp() {
    gate.hidden = true;
    app.hidden = false;
    renderAll();
    // Automation: treat the current latest order as "old" — only a newly
    // arriving order should trigger an auto-digest.
    var latest = Store.listOrders()[0];
    autoState.lastKnownTopOrderId = latest ? latest.id : "";
    fillAutoOrderSelect();
    renderAutoPreview();
    if (window.TherootxPortal && window.TherootxPortal.refresh) window.TherootxPortal.refresh();
  }

  gateForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var pass = gatePass.value;
    if (!pass) {
      gateError("Enter the passcode first.");
      gatePass.focus();
      return;
    }
    var ok = false;
    try { ok = Store.adminLogin(pass); } catch (err) { ok = false; }
    if (!ok) {
      gateError("Incorrect passcode. Please try again.");
      gatePass.select();
      return;
    }
    gateError("");
    gatePass.value = "";
    showApp();
    toast("Welcome back, boss! 👋");
  });

  $("#gateToggle").addEventListener("click", function () {
    var show = gatePass.type === "password";
    gatePass.type = show ? "text" : "password";
    this.setAttribute("aria-pressed", String(show));
    this.setAttribute("aria-label", show ? "Hide passcode" : "Show passcode");
    gatePass.focus();
  });

  gatePass.addEventListener("input", function () { gateError(""); });

  $("#adminLogout").addEventListener("click", function () {
    Store.adminLogout();
    showGate();
    toast("Admin panel locked.");
  });

  /* ---------- Helpers ---------- */
  function domainLabel(o) {
    return o.domainChoice === "have"
      ? ("Own domain" + (o.domainName ? ": " + o.domainName : " (name later)"))
      : "New domain (at actuals)";
  }

  function planOf(o) {
    return Store.planById(o.plan) || { name: o.plan || "—", price: "", timeline: "", note: "" };
  }
  function planDisplayName(plan) {
    return plan.name || "—";
  }
  function deadlineText(value) {
    var map = {
      "flexible": "Flexible — you suggest",
      "7-10-days": "Urgent (7–10 days)",
      "2-3-weeks": "2–3 weeks is fine",
      "1-month-plus": "More than a month"
    };
    return map[value] || value || "Flexible";
  }

  function orderSearchText(o) {
    return [o.id, o.userName, o.userPhone, o.userEmail, o.businessName, o.city, o.category, o.demoName, o.demo].join(" ").toLowerCase();
  }

  function userProjects(userId) {
    return Store.listOrders().filter(function (o) { return o.userId === userId; });
  }

  /* ---------- Stats ---------- */
  function renderStats() {
    var orders = Store.listOrders();
    var users = Store.listUsers();
    var count = function (st) { return orders.filter(function (o) { return o.status === st; }).length; };
    $("#aTotal").textContent = String(orders.length);
    $("#aNew").textContent = String(count("new"));
    $("#aActive").textContent = String(count("review") + count("progress"));
    $("#aDelivered").textContent = String(count("delivered"));
    $("#tabOrdersCount").textContent = String(orders.length);
    $("#tabUsersCount").textContent = String(users.length);
    renderRatings();
    updateAutoTabCount();
  }

  /* ---------- Orders table ---------- */
  function orderRowHTML(o) {
    var plan = planOf(o);
    var wa = Store.waLink(buildReply(o, o.adminNotes || ""));
    var status = o.status || "new";
    return (
      "<tr>" +
        '<td class="col-id"><b>' + esc(o.id) + "</b><span class=\"col-sub\">" + esc(Store.formatDate(o.createdAt)) + "</span></td>" +
        '<td class="col-client"><b>' + esc(o.userName || "—") + "</b><span>+91 " + esc(o.userPhone || "") + "</span></td>" +
        '<td><b style="font-weight:600">' + esc(o.demoName || "Custom") + '</b><span class="col-sub">' + esc(planDisplayName(plan)) + (plan.price ? " · " + esc(plan.price) : "") + "</span></td>" +
        "<td>" + esc(o.domainChoice === "have" ? (o.domainName || "Own domain") : "New domain") + '<span class="col-sub">' + esc(o.businessName || "") + (o.city ? " · " + esc(o.city) : "") + "</span></td>" +
        '<td><span class="badge badge-' + esc(status) + '">' + esc(Store.orderStatusLabel(status)) + "</span></td>" +
        '<td class="col-actions">' +
          '<span class="row-actions">' +
            '<button type="button" class="btn btn-sm btn-ink" data-view="' + esc(o.id) + '">View</button>' +
            '<a class="btn btn-sm btn-ghost" href="' + esc(wa) + '" target="_blank" rel="noopener" title="Send WhatsApp message">WA ↗</a>' +
          "</span>" +
        "</td>" +
      "</tr>"
    );
  }

  function filteredOrders() {
    var q = state.orderQuery.trim().toLowerCase();
    return Store.listOrders().filter(function (o) {
      if (state.statusFilter !== "all" && (o.status || "new") !== state.statusFilter) return false;
      if (q && orderSearchText(o).indexOf(q) === -1) return false;
      return true;
    });
  }

  function renderOrders() {
    var all = Store.listOrders();
    var list = filteredOrders();
    var body = $("#ordersBody");

    if (!list.length) {
      body.innerHTML = '<tr><td colspan="6" class="table-empty">' +
        esc(all.length
          ? "No projects match this search/filter."
          : "No project briefs yet. As soon as a client sends a brief from their dashboard, it shows up here.") +
        "</td></tr>";
    } else {
      body.innerHTML = list.map(orderRowHTML).join("");
    }
    $("#ordersFoot").textContent = list.length + " of " + all.length + " projects shown";
  }

  /* ---------- Users table ---------- */
  function userRowHTML(u) {
    var orders = userProjects(u.id);
    var first = String(u.name || "").split(/\s+/)[0] || "there";
    var greeting = "Hello " + first + "! This is Therootx. I wanted to talk about your website project.";
    var wa = Store.waLink(greeting);
    return (
      "<tr>" +
        '<td class="col-client">' +
          '<span class="user-cell">' +
            '<span class="user-avatar" style="width:30px;height:30px;font-size:0.74rem" aria-hidden="true">' + esc(Store.initials(u.name)) + "</span>" +
            '<span class="user-cell-copy"><b>' + esc(u.name) + "</b>" +
              "<span>" + esc(u.email || "—") + "</span>" +
              "<span>" + esc(u.id) + " · joined " + esc(Store.formatDate(u.createdAt)) + "</span></span>" +
          "</span>" +
        "</td>" +
        "<td>+91 " + esc(u.phone) + "</td>" +
        '<td><b class="coin-num">' + orders.length + "</b>" + (orders.length ? '<span class="col-sub">' + esc(orders[0].businessName || orders[0].demoName || orders[0].id) + "</span>" : "") + "</td>" +
        '<td class="col-actions">' +
          '<span class="row-actions">' +
            '<button type="button" class="btn btn-sm btn-ghost" data-copy-phone="' + esc(u.phone) + '">Copy no.</button>' +
            '<a class="btn btn-sm btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp ↗</a>' +
          "</span>" +
        "</td>" +
      "</tr>"
    );
  }

  function renderUsers() {
    var q = state.userQuery.trim().toLowerCase();
    var all = Store.listUsers();
    var list = all.filter(function (u) {
      if (!q) return true;
      return (u.name + " " + u.phone + " " + u.email).toLowerCase().indexOf(q) !== -1;
    });
    var body = $("#usersBody");
    // Columns: Client | WhatsApp | Projects | Actions
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="4" class="table-empty">' +
        esc(all.length
          ? "No clients match this search."
          : "No clients have registered yet.") +
        "</td></tr>";
    } else {
      body.innerHTML = list.map(userRowHTML).join("");
    }
    $("#usersFoot").textContent = list.length + " of " + all.length + " clients shown";
  }

  /* ---------- Ratings inbox (local submissions only — never auto-published) ---------- */
  function ratingStars(n) {
    var v = Math.max(0, Math.min(5, Math.round(Number(n) || 0)));
    var out = "";
    for (var i = 1; i <= 5; i++) out += '<span class="' + (i <= v ? "is-on" : "") + '" aria-hidden="true">★</span>';
    return '<span class="rating-stars" role="img" aria-label="' + v + ' out of 5 stars">' + out + "</span>";
  }

  function ratingSnippet(r) {
    var datePart = String(r.createdAt || "").slice(0, 10);
    var obj = { name: String(r.name || "").trim() };
    if (String(r.business || "").trim()) obj.business = String(r.business).trim();
    if (String(r.city || "").trim()) obj.city = String(r.city).trim();
    obj.rating = Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5)));
    if (String(r.project || "").trim()) obj.project = String(r.project).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) obj.date = datePart;
    obj.text = String(r.text || "").replace(/\s+/g, " ").trim();
    var parts = Object.keys(obj).map(function (k) { return k + ": " + JSON.stringify(obj[k]); });
    return "{ " + parts.join(", ") + " }";
  }

  function ratingRowHTML(r) {
    var who = [r.business, r.city].filter(Boolean).join(" · ");
    var created = r.createdAt ? Store.formatDate(r.createdAt) : "—";
    return (
      "<tr>" +
        '<td class="col-rating"><span class="rating-score">' + ratingStars(r.rating) + "<b>" + esc(String(r.rating || "–")) + "/5</b></span></td>" +
        '<td class="col-client"><b>' + esc(r.name || "—") + "</b>" + (who ? '<span class="col-sub">' + esc(who) + "</span>" : "") + "</td>" +
        '<td class="col-review"><p>' + esc(r.text || "") + "</p>" +
          (r.project ? '<span class="rating-chip">' + esc(r.project) + "</span>" : "") + "</td>" +
        "<td>" + esc(created) + "</td>" +
        '<td class="col-actions">' +
          '<span class="row-actions">' +
            '<button type="button" class="btn btn-sm btn-ink" data-copy-rating="' + esc(r.id) + '">Copy for config</button>' +
            '<button type="button" class="btn btn-sm btn-ghost" data-del-rating="' + esc(r.id) + '">Delete</button>' +
          "</span>" +
        "</td>" +
      "</tr>"
    );
  }

  function renderRatings() {
    var body = $("#ratingsBody");
    if (!body) return;
    var list = Store.listRatings();
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="5" class="table-empty">' +
        "No ratings on this device yet. When a client submits the rating form on this browser, it lands here for verification — it is never published automatically." +
        "</td></tr>";
    } else {
      body.innerHTML = list.map(ratingRowHTML).join("");
    }
    var foot = $("#ratingsFoot");
    if (foot) foot.textContent = list.length + " rating" + (list.length === 1 ? "" : "s") + " on this device";
    var count = $("#tabRatingsCount");
    if (count) count.textContent = String(list.length);
    var pub = $("#ratingsPublished");
    if (pub) {
      var published = Array.isArray(cfg.reviews) ? cfg.reviews.filter(function (r) {
        var n = Number(r && r.rating);
        return r && typeof r === "object" && r.name && n >= 1 && n <= 5;
      }).length : 0;
      pub.textContent = published + " published on site";
    }
  }

  /* ---------- Tabs ---------- */
  function setTab(name) {
    state.tab = name === "users" ? "users" : name === "automation" ? "automation" : name === "ratings" ? "ratings" : "orders";
    $$(".admin-tab").forEach(function (b) {
      var on = b.getAttribute("data-tab") === state.tab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    $("#ordersView").hidden = state.tab !== "orders";
    $("#usersView").hidden = state.tab !== "users";
    var autoView = $("#automationView");
    if (autoView) autoView.hidden = state.tab !== "automation";
    var ratingsView = $("#ratingsView");
    if (ratingsView) ratingsView.hidden = state.tab !== "ratings";
    if (state.tab === "automation") {
      fillAutoOrderSelect();
      renderAutoPreview();
    }
    if (state.tab === "ratings") renderRatings();
    if (window.TherootxPortal && window.TherootxPortal.refresh) {
      window.setTimeout(window.TherootxPortal.refresh, 30);
    }
  }

  /* ============================================================
     CROSS-DEVICE BRIEF IMPORT (no server)
     Client dashboard adds a compact TXB1.… code to the WhatsApp
     message (and optional email form). Paste that message/code
     here on any device to load the brief into this admin panel.
     ============================================================ */
  var importPanel = $("#importPanel");

  function openImport() {
    if (!importPanel) return;
    setTab("orders");
    importPanel.hidden = false;
    var err = $("#importError");
    if (err) err.textContent = "";
    var btn = $("#importBriefBtn");
    if (btn) btn.setAttribute("aria-expanded", "true");
    window.setTimeout(function () {
      var ta = $("#importCode");
      if (!ta) return;
      try { importPanel.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}
      ta.focus();
    }, 40);
  }

  function closeImport() {
    if (!importPanel) return;
    importPanel.hidden = true;
    var err = $("#importError");
    if (err) err.textContent = "";
    var btn = $("#importBriefBtn");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  function runImport() {
    var ta = $("#importCode");
    var errEl = $("#importError");
    if (errEl) errEl.textContent = "";
    var raw = ta ? ta.value.trim() : "";
    if (!raw) {
      if (errEl) errEl.textContent = "Paste the WhatsApp message or TXB1… brief code first.";
      if (ta) ta.focus();
      return;
    }

    var matches = raw.match(/TXB1\.[A-Za-z0-9_-]+/g);
    var imported = 0;
    var duplicates = 0;
    var failed = 0;
    var lastError = "";
    var handled = false;

    function consumeOrder(order) {
      var res = Store.importOrder(order);
      if (res && res.ok && res.duplicate) {
        duplicates++;
        handled = true;
      } else if (res && res.ok) {
        imported++;
        handled = true;
        if (res.order) state.selectedId = res.order.id;
      } else {
        failed++;
        handled = true;
        lastError = (res && res.error) || "";
      }
    }

    if (matches && matches.length) {
      var seen = {};
      matches.forEach(function (code) {
        if (seen[code]) return;
        seen[code] = true;
        var order = Store.decodeBrief(code);
        if (!order) { failed++; handled = true; return; }
        consumeOrder(order);
      });
    } else {
      var obj = null;
      try { obj = JSON.parse(raw); } catch (e) { obj = null; }
      if (obj && typeof obj === "object") {
        var list = Array.isArray(obj) ? obj : [obj];
        list.forEach(function (item) { consumeOrder(item); });
      }
    }

    if (!handled) {
      if (errEl) errEl.textContent = "No valid TXB1… brief code found in the pasted text. Copy the full WhatsApp message or code and try again.";
      if (ta) ta.focus();
      return;
    }

    if (imported === 0 && duplicates === 0) {
      if (errEl) errEl.textContent = lastError || "Could not import this brief code. Check the code and try again.";
      if (ta) ta.focus();
      return;
    }

    renderAll();
    var latest = Store.listOrders()[0];
    autoState.lastKnownTopOrderId = latest ? latest.id : "";
    autoState.pending = null;
    fillAutoOrderSelect();
    renderAutoPreview();
    if (ta) ta.value = "";
    closeImport();

    var parts = [];
    if (imported) parts.push(imported + " brief" + (imported === 1 ? "" : "s") + " imported");
    if (duplicates) parts.push(duplicates + " duplicate skipped");
    if (failed) parts.push(failed + " failed");
    toast(parts.join(" · ") || "Brief imported ✓");
  }

  if ($("#importBriefBtn")) $("#importBriefBtn").addEventListener("click", function () {
    if (importPanel && !importPanel.hidden) closeImport();
    else openImport();
  });
  if ($("#importClose")) $("#importClose").addEventListener("click", closeImport);
  if ($("#importRun")) $("#importRun").addEventListener("click", runImport);
  if ($("#importPaste")) $("#importPaste").addEventListener("click", function () {
    var ta = $("#importCode");
    var errEl = $("#importError");
    if (!ta) return;
    if (navigator.clipboard && navigator.clipboard.readText && window.isSecureContext) {
      navigator.clipboard.readText().then(function (text) {
        if (text) {
          ta.value = text;
          if (errEl) errEl.textContent = "";
          ta.focus();
        } else {
          toast("Clipboard is empty — copy the WhatsApp message first.");
        }
      }).catch(function () {
        toast("Couldn't read the clipboard — paste manually with Ctrl/Cmd+V.");
        ta.focus();
      });
    } else {
      toast("Clipboard button isn't available here — paste manually with Ctrl/Cmd+V.");
      ta.focus();
    }
  });
  if ($("#importCode")) $("#importCode").addEventListener("input", function () {
    var err = $("#importError");
    if (err) err.textContent = "";
  });

  /* ============================================================
     WHATSAPP DETAIL AUTOMATION
     A ready-made WhatsApp digest with the full details of every new
     brief/order. Settings are saved in Store.KEYS.automation; when an
     order arrives in another tab, the "storage" event builds the
     digest instantly (client-side, no server).
     ============================================================ */
  var AUTO_PRESET_FULL_EN = [
    "🏪 *Therootx — New website brief*",
    "🧾 Order: {orderId}",
    "👤 Client: {client} · +91 {phone}",
    "✉️ Email: {email}",
    "🎨 Demo: {demo}",
    "🔗 Demo link: {demoLink}",
    "📦 Package: {plan} — {price} ({timeline})",
    "🌐 Domain: {domain}",
    "🏢 Business: {business} ({category})",
    "📍 City: {city}",
    "📄 Pages: {pages}",
    "✨ Features: {features}",
    "⏳ Timeline: {deadline}",
    "📝 Notes: {notes}",
    "🕒 Submitted: {date}"
  ].join("\n");

  var AUTO_PRESET_COMPACT_EN = [
    "🏪 *{orderId}* · {client} · {phone}",
    "🏢 {business} ({category}), {city}",
    "📦 {plan} — {price} · 🎨 {demo}",
    "🌐 {domain}",
    "📝 {notes}"
  ].join("\n");

  function fullPreset() { return AUTO_PRESET_FULL_EN; }
  function compactPreset() { return AUTO_PRESET_COMPACT_EN; }

  function localizePreset(value) {
    var v = String(value || "");
    if (!v) return v;
    if (v === AUTO_PRESET_COMPACT_EN) return compactPreset();
    var enLines = AUTO_PRESET_FULL_EN.split("\n");
    var vLines = v.split("\n");
    // Normalize the default full-detail preset (including the earlier default wording) to the current English preset.
    if (vLines.length === enLines.length && vLines.slice(1).join("\n") === enLines.slice(1).join("\n")) return fullPreset();
    return value;
  }

  var autoState = {
    settings: null,
    pending: null,
    lastKnownTopOrderId: "",
    currentDigest: ""
  };

  function defaultAutoSettings() {
    return {
      enabled: true,
      autoOpen: false,
      number: Store.digitsOnly(cfg.whatsapp || ""),
      template: fullPreset(),
      log: [],
      updatedAt: ""
    };
  }

  function loadAutoSettings() {
    var saved = null;
    try {
      var raw = localStorage.getItem(Store.KEYS.automation);
      if (raw) saved = JSON.parse(raw);
    } catch (e) { saved = null; }
    var def = defaultAutoSettings();
    if (!saved || typeof saved !== "object") return def;
    return {
      enabled: saved.enabled !== false,
      autoOpen: !!saved.autoOpen,
      number: Store.digitsOnly(saved.number || def.number) || def.number,
      template: typeof saved.template === "string" && saved.template.trim() ? localizePreset(saved.template) : fullPreset(),
      log: Array.isArray(saved.log) ? saved.log.slice(0, 12) : [],
      updatedAt: saved.updatedAt || ""
    };
  }

  function saveAutoSettings(settings) {
    autoState.settings = settings;
    try {
      localStorage.setItem(Store.KEYS.automation, JSON.stringify(settings));
      return true;
    } catch (e) {
      return false;
    }
  }

  function digestDomain(o) {
    return o.domainChoice === "have"
      ? ("Client's own domain" + (o.domainName ? ": " + o.domainName : " (name later)"))
      : "Needs a new domain (at actuals)";
  }

  function digestTokens(o) {
    var plan = planOf(o);
    var link = "";
    if (o.demo) {
      try { link = new URL("demos/" + o.demo + ".html", window.location.href).href; }
      catch (e) { link = "demos/" + o.demo + ".html"; }
    }
    var pages = (o.pages || []).join(", ") || "—";
    var features = (o.features || []).join(", ") || "—";
    var summary = [
      o.id,
      o.userName,
      o.businessName,
      o.city,
      planDisplayName(plan) + (plan.price ? " " + plan.price : ""),
      o.demoName,
      digestDomain(o)
    ].filter(Boolean).join(" · ");
    return {
      orderId: o.id || "—",
      client: o.userName || "—",
      phone: o.userPhone || "—",
      email: o.userEmail || "—",
      business: o.businessName || "—",
      category: o.category || "—",
      city: o.city || "—",
      demo: (o.demoName || "Custom") + (o.demo ? " (" + o.demo + ")" : ""),
      demoLink: link || "—",
      plan: planDisplayName(plan),
      price: plan.price || "—",
      timeline: plan.timeline || "—",
      domain: digestDomain(o),
      pages: pages,
      features: features,
      deadline: deadlineText(o.deadline),
      notes: o.notes || "—",
      date: Store.formatDateTime(o.createdAt),
      summary: summary
    };
  }

  function buildDigest(o, template) {
    if (!o) return "";
    var tpl = typeof template === "string" && template.trim() ? template : fullPreset();
    var map = digestTokens(o);
    return tpl.replace(/\{(\w+)\}/g, function (m, key) {
      return Object.prototype.hasOwnProperty.call(map, key) ? String(map[key]) : m;
    });
  }

  function digestWaLink(digest, number) {
    var num = Store.digitsOnly(number || (autoState.settings && autoState.settings.number) || cfg.whatsapp || "");
    return "https://wa.me/" + num + "?text=" + encodeURIComponent(digest || "");
  }

  function autoTemplateValue() {
    var tplEl = $("#autoTemplate");
    if (tplEl && typeof tplEl.value === "string" && tplEl.value.trim()) return tplEl.value;
    return (autoState.settings && autoState.settings.template) || fullPreset();
  }

  function currentAutoOrder() {
    var orders = Store.listOrders();
    if (!orders.length) return null;
    var id = state.selectedId || (autoState.pending && autoState.pending.orderId) || orders[0].id;
    for (var i = 0; i < orders.length; i++) if (orders[i].id === id) return orders[i];
    return orders[0];
  }

  function fillAutoForm() {
    var s = autoState.settings || defaultAutoSettings();
    var num = $("#autoNumber");
    if (num) num.value = s.number || Store.digitsOnly(cfg.whatsapp || "");
    var en = $("#autoEnabled");
    if (en) en.checked = s.enabled !== false;
    var ao = $("#autoOpen");
    if (ao) ao.checked = !!s.autoOpen;
    var tpl = $("#autoTemplate");
    var tplVal = localizePreset(s.template || fullPreset());
    if (tpl) tpl.value = tplVal;
    if (autoState.settings) autoState.settings.template = tplVal;
  }

  function fillAutoOrderSelect() {
    var sel = $("#autoOrderSelect");
    if (!sel) return;
    var orders = Store.listOrders();
    if (!orders.length) {
      sel.innerHTML = '<option value="">No orders yet</option>';
      sel.disabled = true;
      return;
    }
    var current = currentAutoOrder();
    sel.disabled = false;
    sel.innerHTML = orders.map(function (o, i) {
      return '<option value="' + esc(o.id) + '"' + (current && o.id === current.id ? " selected" : "") + ">" +
        esc(o.id) + " — " + esc(o.businessName || o.userName || "Order") + (i === 0 ? " (latest)" : "") +
        "</option>";
    }).join("");
  }

  function updateAutoTabCount() {
    var el = $("#tabAutomationCount");
    if (!el) return;
    var log = (autoState.settings && Array.isArray(autoState.settings.log)) ? autoState.settings.log.length : 0;
    var pending = autoState.pending ? 1 : 0;
    el.textContent = String(log + pending);
    el.classList.toggle("is-alert", pending > 0);
  }

  function renderAutoLog() {
    var log = (autoState.settings && Array.isArray(autoState.settings.log)) ? autoState.settings.log : [];
    var list = $("#autoLog");
    var count = $("#autoLogCount");
    if (count) count.textContent = log.length ? "(" + log.length + ")" : "";
    if (!list) return;
    if (!log.length) {
      list.innerHTML = '<li class="auto-empty">No digests sent yet. When a new brief arrives or you create a digest for any order and send it on WhatsApp, its history will show here.</li>';
      return;
    }
    list.innerHTML = log.map(function (item) {
      var link = digestWaLink(item.digest || "", autoState.settings && autoState.settings.number);
      return (
        '<li class="auto-log-row">' +
          '<span class="auto-log-copy"><b>' + esc(item.orderId || "Order") + " · " + esc(item.business || "Website brief") + "</b>" +
            "<span>" + esc(item.client || "") + (item.at ? " · " + esc(Store.formatDateTime(item.at)) : "") + "</span></span>" +
          '<a class="btn btn-sm btn-ghost" href="' + esc(link) + '" target="_blank" rel="noopener">Resend ↗</a>' +
        "</li>"
      );
    }).join("");
  }

  function renderAutoPreview() {
    var preview = $("#autoPreview");
    if (!preview) return;
    var order = currentAutoOrder();
    var waBtn = $("#autoWa");
    if (!order) {
      preview.textContent = "No brief/order yet. When a client sends a brief from the dashboard, their full WhatsApp digest will be ready here.";
      autoState.currentDigest = "";
      if (waBtn) { waBtn.href = "#"; waBtn.classList.add("is-off"); waBtn.setAttribute("aria-disabled", "true"); }
    } else {
      var digest = buildDigest(order, autoTemplateValue());
      autoState.currentDigest = digest;
      preview.textContent = digest;
      if (waBtn) {
        var num = ($("#autoNumber") && Store.digitsOnly($("#autoNumber").value)) || (autoState.settings && autoState.settings.number) || cfg.whatsapp;
        waBtn.href = digestWaLink(digest, num);
        waBtn.classList.remove("is-off");
        waBtn.removeAttribute("aria-disabled");
      }
    }

    var pend = $("#autoPending");
    if (pend) {
      var show = !!(autoState.pending && order && autoState.pending.orderId === order.id);
      pend.hidden = !show;
      if (show) {
        var pt = $("#autoPendingText");
        if (pt) pt.textContent = autoState.pending.orderId + " · " + (autoState.pending.business || "New brief") + " — digest is ready below. Send it on WhatsApp!";
      }
    }

    var st = $("#autoStatus");
    var stt = $("#autoStatusText");
    var enabled = autoState.settings ? autoState.settings.enabled !== false : true;
    if (st) st.classList.toggle("is-off", !enabled);
    if (stt) stt.textContent = enabled ? "Active" : "Paused";

    renderAutoLog();
    updateAutoTabCount();
  }

  function logDigestSent(order, digest) {
    if (!order || !digest) return;
    var settings = loadAutoSettings();
    var log = Array.isArray(settings.log) ? settings.log.slice() : [];
    log.unshift({
      orderId: order.id,
      business: order.businessName || order.userName || "",
      client: order.userName || "",
      at: new Date().toISOString(),
      digest: String(digest).slice(0, 4000)
    });
    settings.log = log.slice(0, 12);
    settings.updatedAt = new Date().toISOString();
    saveAutoSettings(settings);
    if (autoState.pending && autoState.pending.orderId === order.id) autoState.pending = null;
  }

  function initAutomation() {
    if (!$("#automationView")) return;
    autoState.settings = loadAutoSettings();
    fillAutoForm();
    fillAutoOrderSelect();
    renderAutoPreview();

    var orderSel = $("#autoOrderSelect");
    if (orderSel) orderSel.addEventListener("change", function () {
      state.selectedId = this.value;
      renderAutoPreview();
    });

    var tpl = $("#autoTemplate");
    if (tpl) tpl.addEventListener("input", function () { renderAutoPreview(); });

    var enabledEl = $("#autoEnabled");
    if (enabledEl) enabledEl.addEventListener("change", function () {
      if (autoState.settings) autoState.settings.enabled = this.checked;
      renderAutoPreview();
    });

    var numEl = $("#autoNumber");
    if (numEl) numEl.addEventListener("input", function () { renderAutoPreview(); });

    $$("[data-auto-preset]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (!tpl) return;
        tpl.value = b.getAttribute("data-auto-preset") === "compact" ? compactPreset() : fullPreset();
        renderAutoPreview();
        toast("Preset applied — don't forget to save.");
      });
    });

    var tokensBtn = $("#autoTokensBtn");
    if (tokensBtn) tokensBtn.addEventListener("click", function () {
      var t = $("#autoTokens");
      if (t) t.hidden = !t.hidden;
    });

    var saveBtn = $("#autoSave");
    if (saveBtn) saveBtn.addEventListener("click", function () {
      var num = Store.digitsOnly((numEl && numEl.value) || "") || Store.digitsOnly(cfg.whatsapp || "");
      if (num.length < 10 || num.length > 15) {
        toast("Enter a valid owner WhatsApp number — with country code, without + (e.g. 919876543210).");
        if (numEl) numEl.focus();
        return;
      }
      var prev = loadAutoSettings();
      var next = {
        enabled: enabledEl ? !!enabledEl.checked : true,
        autoOpen: !!($("#autoOpen") && $("#autoOpen").checked),
        number: num,
        template: (tpl && tpl.value.trim()) ? tpl.value : fullPreset(),
        log: prev.log || [],
        updatedAt: new Date().toISOString()
      };
      if (saveAutoSettings(next)) {
        if (numEl) numEl.value = num;
        renderAutoPreview();
        toast("Automation settings saved ✓");
      } else {
        toast("Settings not saved — browser storage is full/blocked.");
      }
    });

    var waBtn = $("#autoWa");
    if (waBtn) waBtn.addEventListener("click", function (e) {
      var order = currentAutoOrder();
      var digest = order ? buildDigest(order, autoTemplateValue()) : "";
      if (!order || !digest) {
        e.preventDefault();
        toast("Create a digest for an order first.");
        return;
      }
      // The link opens on its own (wa.me); here we only update history + clear pending.
      logDigestSent(order, digest);
      renderAutoPreview();
      toast("Digest is opening on WhatsApp — just press send!");
    });

    var copyBtn = $("#autoCopy");
    if (copyBtn) copyBtn.addEventListener("click", function () {
      var order = currentAutoOrder();
      var digest = order ? buildDigest(order, autoTemplateValue()) : "";
      if (!digest) { toast("There is no digest to copy."); return; }
      copyText(digest).then(function (ok) {
        toast(ok ? "WhatsApp digest copied." : "Copy failed — copy it manually from the preview.");
      });
    });

    var refreshBtn = $("#autoRefresh");
    if (refreshBtn) refreshBtn.addEventListener("click", function () {
      fillAutoOrderSelect();
      renderAutoPreview();
      toast("Digest refreshed.");
    });
  }

  function handleOrdersChanged() {
    var appVisible = !!(app && !app.hidden);
    var orders = Store.listOrders();
    var latest = orders[0];
    var latestId = latest ? latest.id : "";
    var prevTop = autoState.lastKnownTopOrderId;
    autoState.lastKnownTopOrderId = latestId;

    var settings = autoState.settings || loadAutoSettings();
    if (!settings.enabled || !latest || !latestId || latestId === prevTop) {
      if (appVisible) renderAll();
      return;
    }

    var digest = buildDigest(latest, settings.template);
    autoState.pending = {
      orderId: latestId,
      business: latest.businessName || latest.userName || "New brief",
      at: Date.now(),
      digest: digest
    };
    state.selectedId = latestId;

    if (appVisible) {
      renderAll();
      if (state.tab === "automation") {
        fillAutoOrderSelect();
        renderAutoPreview();
      } else {
        updateAutoTabCount();
      }
      toast("New brief arrived — WhatsApp digest is ready! (See the Automation tab)");
      if (settings.autoOpen) {
        var win = null;
        try { win = window.open(digestWaLink(digest, settings.number), "_blank", "noopener"); } catch (e) { win = null; }
        if (!win) toast("Popup blocked — tap 'Send digest on WhatsApp' in the Automation tab.");
      }
    }
  }

  window.addEventListener("storage", function (e) {
    if (!e || e.key !== Store.KEYS.orders) return;
    handleOrdersChanged();
  });

  /* ---------- WhatsApp reply builder ---------- */
  function statusReplyText(status) {
    switch (status) {
      case "new": return "We're reviewing your brief and will confirm the scope + timeline shortly.";
      case "review": return "We've gone through your brief. A few small details need confirming — please wait a bit, we'll update you shortly.";
      case "progress": return "Work on your website has started. We'll send the first design draft on WhatsApp soon.";
      case "delivered": return "Your website is live! The link and handover details have been sent to you. Message here if you have any questions.";
      case "cancelled": return "Your project has been marked as cancelled for now. If you'd like to start again, we can talk.";
      default: return "We're working on your brief.";
    }
  }

  function buildReply(o, adminNote) {
    var plan = planOf(o);
    var first = String(o.userName || "").split(/\s+/)[0] || "there";
    var noteLine = String(adminNote || "").trim() || statusReplyText(o.status || "new");
    var linesEn = [
      "Hello " + first + "! 👋",
      "This is Therootx — we've received your project brief " + o.id + ".",
      "",
      "📦 Package: " + planDisplayName(plan) + (plan.price ? " — " + plan.price : ""),
      "🎨 Demo: " + (o.demoName || "Custom project"),
      "📌 Status: " + Store.orderStatusLabel(o.status || "new"),
      "",
      noteLine,
      "",
      "— Team Therootx"
    ];
    return linesEn.filter(function (l, i, arr) { return !(l === "" && arr[i - 1] === ""); }).join("\n");
  }

  /* ---------- Order modal ---------- */
  var modal = $("#orderModal");

  function findOrder(id) {
    var orders = Store.listOrders();
    for (var i = 0; i < orders.length; i++) if (orders[i].id === id) return orders[i];
    return null;
  }

  function detailCell(label, value, span2) {
    return '<div' + (span2 ? ' class="span-2"' : "") + "><span>" + esc(label) + "</span>" +
      (Array.isArray(value) ? "<p>" + esc(value) : "<b>" + esc(value) + "</b>") + "</div>";
  }

  function modalBodyHTML(o) {
    var plan = planOf(o);
    var status = o.status || "new";
    var statuses = ["new", "review", "progress", "delivered", "cancelled"];
    var opts = statuses.map(function (s) {
      return '<option value="' + s + '"' + (s === status ? " selected" : "") + ">" + esc(Store.orderStatusLabel(s)) + "</option>";
    }).join("");

    return (
      '<div class="detail-grid">' +
        detailCell("Client", (o.userName || "—") + " · +91 " + (o.userPhone || "") + " · " + (o.userEmail || ""), true) +
        detailCell("Business", o.businessName || "—") +
        detailCell("Category", o.category || "—") +
        detailCell("City", o.city || "—") +
        detailCell("Demo", (o.demoName || "Custom") + (o.demo ? " (" + o.demo + ")" : "")) +
        detailCell("Package", planDisplayName(plan) + (plan.price ? " · " + plan.price : "") + (plan.timeline ? " · " + plan.timeline : "")) +
        detailCell("Domain", domainLabel(o)) +
        detailCell("Pages", (o.pages || []).join(", ") || "—", true) +
        detailCell("Features", (o.features || []).join(", ") || "—", true) +
        detailCell("Timeline", deadlineText(o.deadline)) +
        detailCell("Created", Store.formatDateTime(o.createdAt)) +
        detailCell("Order ID", o.id) +
        detailCell("Client notes", o.notes || "—", true) +
      "</div>" +

      '<div class="admin-edit">' +
        '<div class="field">' +
          '<label for="omStatus">Project status</label>' +
          '<select class="select" id="omStatus">' + opts + "</select>" +
        "</div>" +
        '<div class="field">' +
          "<label>Quick reply hint</label>" +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:3px">' +
            '<button type="button" class="btn btn-sm btn-ghost" data-fill-note="price">Price + advance</button>' +
            '<button type="button" class="btn btn-sm btn-ghost" data-fill-note="content">Ask for content</button>' +
          "</div>" +
        "</div>" +
        '<div class="field span-2">' +
          '<label for="omNotes">What should the admin note / WhatsApp reply say? <span>max 500 characters · optional</span></label>' +
          '<textarea class="textarea" id="omNotes" maxlength="500" placeholder="Leave blank to use the ready-made message for the selected status. Or write your own message here.">' + esc(o.adminNotes || "") + "</textarea>" +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px">' +
            '<button type="button" class="btn btn-sm btn-ink" id="omSave">Save status & note</button>' +
            '<span style="font-size:0.75rem;color:var(--muted)">This note is saved only in the admin panel.</span>' +
          "</div>" +
        "</div>" +
      "</div>"
    );
  }

  function updateReplyLink() {
    if (!state.openOrderId) return;
    var o = findOrder(state.openOrderId);
    if (!o) return;
    var statusEl = $("#omStatus");
    var notesEl = $("#omNotes");
    var preview = {
      id: o.id,
      status: statusEl ? statusEl.value : o.status,
      plan: o.plan,
      demoName: o.demoName,
      userName: o.userName
    };
    var note = notesEl ? notesEl.value : "";
    $("#omWa").href = Store.waLink(buildReply(preview, note));
  }

  function bindModalBody(o) {
    var statusEl = $("#omStatus");
    var notesEl = $("#omNotes");
    if (statusEl) statusEl.addEventListener("change", function () { updateReplyLink(); });
    if (notesEl) notesEl.addEventListener("input", function () { updateReplyLink(); });
    var saveBtn = $("#omSave");
    if (saveBtn) saveBtn.addEventListener("click", saveModal);

    $$("[data-fill-note]", $("#omBody")).forEach(function (b) {
      b.addEventListener("click", function () {
        if (!notesEl) return;
        var type = b.getAttribute("data-fill-note");
        if (type === "price") {
          var plan = planOf(o);
          notesEl.value = "You liked the " + (o.demoName || "demo") + " design — the " + planDisplayName(plan) + " package is " + plan.price + ". We'll start work on a 50% advance (" + advanceText(plan.price) + "), with the balance before the website goes live. Shall I send the payment details?";
        } else {
          notesEl.value = "Your website base is ready! Now send us your business logo, 4–6 photos, services/menu list and address/timings on WhatsApp. As soon as we get them, we'll add them to your site.";
        }
        updateReplyLink();
        notesEl.focus();
      });
    });
  }

  function openModal(id) {
    var o = findOrder(id);
    if (!o) return;
    state.openOrderId = id;
    state.lastFocus = document.activeElement;
    $("#omTitle").textContent = o.id;
    $("#omDate").textContent = Store.formatDateTime(o.createdAt);
    $("#omBody").innerHTML = modalBodyHTML(o);
    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    updateReplyLink();
    bindModalBody(o);
    setTimeout(function () { var x = $("#omClose"); if (x) x.focus(); }, 50);
  }

  function advanceText(price) {
    var m = String(price || "").replace(/[^\d]/g, "");
    if (!m) return "50%";
    var n = Math.round(parseInt(m, 10) / 2);
    return "₹" + n.toLocaleString("en-IN");
  }

  function saveModal() {
    if (!state.openOrderId) return;
    var statusEl = $("#omStatus");
    var notesEl = $("#omNotes");
    var updated = Store.updateOrder(state.openOrderId, {
      status: statusEl ? statusEl.value : "new",
      adminNotes: notesEl ? notesEl.value.trim() : ""
    });
    if (!updated) { toast("Order was not saved."); return; }
    renderStats();
    renderOrders();
    renderUsers();
    updateReplyLink();
    toast("Order updated ✓");
  }

  function closeModal() {
    if (!modal || !modal.classList.contains("is-open")) return;
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    state.openOrderId = null;
    if (state.lastFocus && typeof state.lastFocus.focus === "function") {
      try { state.lastFocus.focus(); } catch (e) {}
    }
  }

  $("#omClose").addEventListener("click", closeModal);
  modal.addEventListener("click", function (e) {
    if (e.target.closest("[data-close-modal]")) closeModal();
  });

  $("#omCopy").addEventListener("click", function () {
    if (!state.openOrderId) return;
    var o = findOrder(state.openOrderId);
    if (!o) return;
    var notesEl = $("#omNotes");
    var statusEl = $("#omStatus");
    var o2 = Object.assign({}, o, { status: statusEl ? statusEl.value : o.status });
    var text = buildReply(o2, notesEl ? notesEl.value : "");
    copyText(text).then(function (ok) {
      toast(ok
        ? "WhatsApp reply copied — paste it anywhere."
        : "Copy failed — copy it manually from the textarea.");
    });
  });

  $("#omDelete").addEventListener("click", function () {
    if (!state.openOrderId) return;
    var id = state.openOrderId;
    var sure = window.confirm("Delete order " + id + " permanently? This cannot be undone.");
    if (!sure) return;
    Store.deleteOrder(id);
    closeModal();
    renderAll();
    toast("Order deleted.");
  });

  /* ---------- Copy text helper ---------- */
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

  /* ---------- Events ---------- */
  $$(".admin-tab").forEach(function (b) {
    b.addEventListener("click", function () { setTab(b.getAttribute("data-tab")); });
  });

  $("#orderSearch").addEventListener("input", function () {
    state.orderQuery = this.value;
    renderOrders();
  });

  $("#statusFilter").addEventListener("change", function () {
    state.statusFilter = this.value;
    renderOrders();
  });

  $("#userSearch").addEventListener("input", function () {
    state.userQuery = this.value;
    renderUsers();
  });

  $("#ordersBody").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-view]");
    if (!btn) return;
    openModal(btn.getAttribute("data-view"));
  });

  $("#usersBody").addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy-phone]");
    if (!btn) return;
    var phone = btn.getAttribute("data-copy-phone");
    copyText("+91 " + phone).then(function (ok) {
      toast(ok ? "Phone copied: +91 " + phone : "Copy failed.");
    });
  });

  var ratingsBody = $("#ratingsBody");
  if (ratingsBody) {
    ratingsBody.addEventListener("click", function (e) {
      var copyBtn = e.target.closest("[data-copy-rating]");
      if (copyBtn) {
        var id = copyBtn.getAttribute("data-copy-rating");
        var rec = Store.listRatings().filter(function (r) { return r.id === id; })[0];
        if (!rec) return;
        copyText(ratingSnippet(rec)).then(function (ok) {
          toast(ok ? "Review line copied — paste it inside reviews: [ … ] in config.js ✓" : "Copy failed.");
        });
        return;
      }
      var delBtn = e.target.closest("[data-del-rating]");
      if (!delBtn) return;
      var did = delBtn.getAttribute("data-del-rating");
      if (!window.confirm("Delete this rating from this device? This cannot be undone.")) return;
      Store.deleteRating(did);
      renderRatings();
      toast("Rating deleted from this device.");
    });
  }

  var ratingsRefresh = $("#ratingsRefresh");
  if (ratingsRefresh) {
    ratingsRefresh.addEventListener("click", function () {
      renderRatings();
      toast("Ratings refreshed.");
    });
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  /* ---------- CSV export ---------- */
  $("#exportCsv").addEventListener("click", function () {
    var orders = Store.listOrders();
    if (!orders.length) {
      toast("There are no orders to export yet.");
      return;
    }
    var rows = [["Order ID", "Created At", "Status", "Client Name", "WhatsApp", "Email", "Business", "Category", "City", "Demo", "Package", "Domain Choice", "Domain Name", "Pages", "Features", "Timeline", "Client Notes", "Admin Notes"]];
    orders.forEach(function (o) {
      var plan = planOf(o);
      rows.push([
        o.id,
        Store.formatDateTime(o.createdAt),
        Store.orderStatusLabel(o.status || "new"),
        o.userName || "",
        "+91 " + (o.userPhone || ""),
        o.userEmail || "",
        o.businessName || "",
        o.category || "",
        o.city || "",
        (o.demoName || "") + (o.demo ? " (" + o.demo + ")" : ""),
        planDisplayName(plan) + (plan.price ? " " + plan.price : ""),
        o.domainChoice === "have" ? "Client's own domain" : "New domain (at actuals)",
        o.domainName || "",
        (o.pages || []).join("; "),
        (o.features || []).join("; "),
        deadlineText(o.deadline),
        o.notes || "",
        o.adminNotes || ""
      ]);
    });
    var d = new Date();
    var stamp = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    Store.downloadCSV("therootx-projects-" + stamp + ".csv", rows);
    toast(orders.length + " projects exported to CSV ✓");
  });

  /* ---------- Clear all data ---------- */
  $("#clearData").addEventListener("click", function () {
    var orders = Store.listOrders().length;
    var users = Store.listUsers().length;
    var ratings = Store.listRatings().length;
    var sure = window.confirm("Clear all data?\n\n" + orders + " projects, " + users + " registered clients and " + ratings + " local ratings will be permanently deleted from this browser. Export a CSV first!\n\nContinue?");
    if (!sure) return;
    var really = window.confirm("Asking one last time — are you sure you want to delete everything?");
    if (!really) return;
    try {
      localStorage.removeItem(Store.KEYS.orders);
      localStorage.removeItem(Store.KEYS.users);
      localStorage.removeItem(Store.KEYS.session);
      localStorage.removeItem(Store.KEYS.ratings);
    } catch (e) {}
    autoState.pending = null;
    autoState.lastKnownTopOrderId = "";
    state.selectedId = "";
    renderAll();
    if (state.tab === "automation") { fillAutoOrderSelect(); renderAutoPreview(); }
    toast("All demo data cleared.");
  });

  /* ---------- Render all ---------- */
  function renderAll() {
    renderStats();
    renderOrders();
    renderUsers();
    setTab(state.tab);
  }

  /* ---------- Boot ---------- */
  initAutomation();

  var unlocked = false;
  try { unlocked = Store.adminUnlocked(); } catch (e) {}
  if (unlocked) {
    showApp();
  } else {
    showGate();
  }
})();
