/* ============================================================
   THEROOTX STUDIO — ADMIN PANEL
   Passcode gate (SHA-256), orders, clients, CSV, WhatsApp reply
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
    lastFocus: null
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
    if (tg) tg.setAttribute("aria-pressed", "false");
    closeModal();
    setTimeout(function () { gatePass.focus(); }, 60);
  }

  function showApp() {
    gate.hidden = true;
    app.hidden = false;
    renderAll();
  }

  gateForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var pass = gatePass.value;
    if (!pass) {
      gateError("Pehle passcode daalo.");
      gatePass.focus();
      return;
    }
    var ok = false;
    try { ok = Store.adminLogin(pass); } catch (err) { ok = false; }
    if (!ok) {
      gateError("Passcode galat hai. Dobara try karo.");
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
    this.setAttribute("aria-label", show ? "Passcode chhupao" : "Passcode dikhao");
    gatePass.focus();
  });

  gatePass.addEventListener("input", function () { gateError(""); });

  $("#adminLogout").addEventListener("click", function () {
    Store.adminLogout();
    showGate();
    toast("Admin panel lock ho gaya.");
  });

  /* ---------- Helpers ---------- */
  function domainLabel(o) {
    return o.domainChoice === "have"
      ? ("Mera domain" + (o.domainName ? ": " + o.domainName : " (naam baad me)"))
      : "Naya domain (+₹1,500)";
  }

  function planOf(o) {
    return Store.planById(o.plan) || { name: o.plan || "—", price: "", timeline: "" };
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
        '<td><b style="font-weight:600">' + esc(o.demoName || "Custom") + '</b><span class="col-sub">' + esc(plan.name) + (plan.price ? " · " + esc(plan.price) : "") + "</span></td>" +
        "<td>" + esc(o.domainChoice === "have" ? (o.domainName || "Mera domain") : "Naya domain") + '<span class="col-sub">' + esc(o.businessName || "") + (o.city ? " · " + esc(o.city) : "") + "</span></td>" +
        '<td><span class="badge badge-' + esc(status) + '">' + esc(Store.orderStatusLabel(status)) + "</span></td>" +
        '<td class="col-actions">' +
          '<span class="row-actions">' +
            '<button type="button" class="btn btn-sm btn-ink" data-view="' + esc(o.id) + '">View</button>' +
            '<a class="btn btn-sm btn-ghost" href="' + esc(wa) + '" target="_blank" rel="noopener" title="WhatsApp message bhejo">WA ↗</a>' +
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
        (all.length ? "Is search/filter se koi project nahi mila." : "Abhi tak koi project brief nahi aaya. Client dashboard se brief bhejte hi yahan dikhega.") +
        "</td></tr>";
    } else {
      body.innerHTML = list.map(orderRowHTML).join("");
    }
    $("#ordersFoot").textContent = list.length + " of " + all.length + " projects dikh rahe hain";
  }

  /* ---------- Users table ---------- */
  function userRowHTML(u) {
    var orders = userProjects(u.id);
    var wa = Store.waLink("Namaste " + u.name.split(/\s+/)[0] + "! Therootx se baat kar rahe hain. Aapke website project ke baare me baat karni thi.");
    return (
      "<tr>" +
        '<td class="col-client">' +
          '<span style="display:inline-flex;align-items:center;gap:9px">' +
            '<span class="user-avatar" style="width:30px;height:30px;font-size:0.74rem" aria-hidden="true">' + esc(Store.initials(u.name)) + "</span>" +
            "<span><b>" + esc(u.name) + "</b><span>Joined " + esc(Store.formatDate(u.createdAt)) + "</span></span>" +
          "</span>" +
        "</td>" +
        "<td>+91 " + esc(u.phone) + "</td>" +
        '<td style="word-break:break-word">' + esc(u.email) + "</td>" +
        "<td>" + orders.length + "</td>" +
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
    // Users table doesn't have a WhatsApp column separate from actions; keep cells aligned:
    // Columns: Client | WhatsApp | Email | Joined | Projects | Actions
    if (!list.length) {
      body.innerHTML = '<tr><td colspan="6" class="table-empty">' +
        (all.length ? "Is search se koi client nahi mila." : "Abhi tak koi client register nahi hua.") +
        "</td></tr>";
    } else {
      body.innerHTML = list.map(function (u) {
        var orders = userProjects(u.id);
        var wa = Store.waLink("Namaste " + u.name.split(/\s+/)[0] + "! Therootx se baat kar rahe hain. Aapke website project ke baare me baat karni thi.");
        return (
          "<tr>" +
            '<td class="col-client">' +
              '<span style="display:inline-flex;align-items:center;gap:9px">' +
                '<span class="user-avatar" style="width:30px;height:30px;font-size:0.74rem" aria-hidden="true">' + esc(Store.initials(u.name)) + "</span>" +
                "<span><b>" + esc(u.name) + '</b><span>' + esc(u.id) + "</span></span>" +
              "</span>" +
            "</td>" +
            "<td>+91 " + esc(u.phone) + "</td>" +
            '<td style="word-break:break-word">' + esc(u.email) + "</td>" +
            "<td>" + esc(Store.formatDate(u.createdAt)) + "</td>" +
            "<td>" + orders.length + (orders.length ? " · " + esc(orders[0].businessName || orders[0].demoName || "") : "") + "</td>" +
            '<td class="col-actions">' +
              '<span class="row-actions">' +
                '<button type="button" class="btn btn-sm btn-ghost" data-copy-phone="' + esc(u.phone) + '">Copy no.</button>' +
                '<a class="btn btn-sm btn-wa" href="' + esc(wa) + '" target="_blank" rel="noopener">WhatsApp ↗</a>' +
              "</span>" +
            "</td>" +
          "</tr>"
        );
      }).join("");
    }
    $("#usersFoot").textContent = list.length + " of " + all.length + " clients dikh rahe hain";
  }

  /* ---------- Tabs ---------- */
  function setTab(name) {
    state.tab = name === "users" ? "users" : "orders";
    $$(".admin-tab").forEach(function (b) {
      var on = b.getAttribute("data-tab") === state.tab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    $("#ordersView").hidden = state.tab !== "orders";
    $("#usersView").hidden = state.tab !== "users";
  }

  /* ---------- WhatsApp reply builder ---------- */
  function statusReplyText(status) {
    switch (status) {
      case "new": return "Hum aapka brief review kar rahe hain aur jaldi hi scope + timeline confirm karenge.";
      case "review": return "Humne aapka brief dekh liya hai. Kuch chhoti details confirm karni hain — bas thoda wait karo, hum jaldi update denge.";
      case "progress": return "Aapki website ka kaam shuru ho chuka hai. Pehla design draft jaldi hi aapko WhatsApp par bhejenge.";
      case "delivered": return "Aapki website live ho chuki hai! Link aur handover details aapko bhej di gayi hain. Koi bhi doubt ho to yahin message karo.";
      case "cancelled": return "Aapka project abhi cancel mark kiya gaya hai. Agar dobara shuru karna ho to humse baat kar sakte ho.";
      default: return "Hum aapke brief par kaam kar rahe hain.";
    }
  }

  function buildReply(o, adminNote) {
    var plan = planOf(o);
    var first = String(o.userName || "").split(/\s+/)[0] || "ji";
    var noteLine = String(adminNote || "").trim() || statusReplyText(o.status || "new");
    var lines = [
      "Namaste " + first + "! 👋",
      "Therootx se baat kar rahe hain — aapka project brief " + o.id + " mil gaya hai.",
      "",
      "📦 Package: " + plan.name + (plan.price ? " — " + plan.price : ""),
      "🎨 Demo: " + (o.demoName || "Custom project"),
      "📌 Status: " + Store.orderStatusLabel(o.status || "new"),
      "",
      noteLine,
      "",
      "— Team Therootx"
    ];
    return lines.filter(function (l, i, arr) { return !(l === "" && arr[i - 1] === ""); }).join("\n");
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
        detailCell("Client", (o.userName || "—") + " · +91 " + (o.userPhone || "") + " · " + (o.userEmail || "") , true) +
        detailCell("Business", o.businessName || "—") +
        detailCell("Category", o.category || "—") +
        detailCell("City", o.city || "—") +
        detailCell("Demo", (o.demoName || "Custom") + (o.demo ? " (" + o.demo + ")" : "")) +
        detailCell("Package", plan.name + (plan.price ? " · " + plan.price : "") + (plan.timeline ? " · " + plan.timeline : "")) +
        detailCell("Domain", domainLabel(o)) +
        detailCell("Pages", (o.pages || []).join(", ") || "—", true) +
        detailCell("Features", (o.features || []).join(", ") || "—", true) +
        detailCell("Created", Store.formatDateTime(o.createdAt)) +
        detailCell("Order ID", o.id) +
        detailCell("Client ke notes", o.notes || "—", true) +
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
            '<button type="button" class="btn btn-sm btn-ghost" data-fill-note="content">Content maango</button>' +
          "</div>" +
        "</div>" +
        '<div class="field span-2">' +
          '<label for="omNotes">Admin note / WhatsApp reply me kya likhna hai <span>max 500 characters · optional</span></label>' +
          '<textarea class="textarea" id="omNotes" maxlength="500" placeholder="Khaali chhodne par status ke hisaab se ready-made message jayega. Yahan apna message likh sakte ho.">' + esc(o.adminNotes || "") + "</textarea>" +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:10px">' +
            '<button type="button" class="btn btn-sm btn-ink" id="omSave">Save status &amp; note</button>' +
            '<span style="font-size:0.75rem;color:var(--muted)">Ye note sirf admin panel me save hota hai.</span>' +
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
          notesEl.value = "Aapne " + (o.demoName || "demo") + " design pasand kiya hai — " + plan.name + " package " + plan.price + " ka hai. 50% advance (" + advanceText(plan.price) + ") par hum kaam shuru kar denge, baaki website live hone se pehle. Bhej doon payment details?";
        } else {
          notesEl.value = "Aapki website ka base taiyaar hai! Ab hume aapke business ka logo, 4–6 photos, services/menu list aur address/timings WhatsApp par bhej do. Milte hi hum aapki site par laga denge.";
        }
        updateReplyLink();
        notesEl.focus();
      });
    });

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
    if (!updated) { toast("Order save nahi hua."); return; }
    renderStats();
    renderOrders();
    renderUsers();
    updateReplyLink();
    toast("Order update ho gaya ✓");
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
      toast(ok ? "WhatsApp reply copy ho gaya — kahin bhi paste karo." : "Copy nahi hua — textarea se manually copy karo.");
    });
  });

  $("#omDelete").addEventListener("click", function () {
    if (!state.openOrderId) return;
    var id = state.openOrderId;
    var sure = window.confirm("Order " + id + " ko hamesha ke liye delete karna hai? Ye wapas nahi aayega.");
    if (!sure) return;
    Store.deleteOrder(id);
    closeModal();
    renderAll();
    toast("Order delete ho gaya.");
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
      toast(ok ? ("Phone copy ho gaya: +91 " + phone) : "Copy nahi hua.");
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  /* ---------- CSV export ---------- */
  $("#exportCsv").addEventListener("click", function () {
    var orders = Store.listOrders();
    if (!orders.length) {
      toast("Abhi export karne ke liye koi order nahi hai.");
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
        plan.name + (plan.price ? " " + plan.price : ""),
        o.domainChoice === "have" ? "Client ka domain" : "Naya domain (+Rs 1,500)",
        o.domainName || "",
        (o.pages || []).join("; "),
        (o.features || []).join("; "),
        o.deadline || "",
        o.notes || "",
        o.adminNotes || ""
      ]);
    });
    var d = new Date();
    var stamp = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
    Store.downloadCSV("therootx-projects-" + stamp + ".csv", rows);
    toast(orders.length + " projects CSV me export ho gaye ✓");
  });

  /* ---------- Clear all data ---------- */
  $("#clearData").addEventListener("click", function () {
    var orders = Store.listOrders().length;
    var users = Store.listUsers().length;
    var sure = window.confirm(
      "Clear all data?\n\n" + orders + " projects aur " + users + " registered clients is browser se hamesha ke liye delete ho jayenge. Pehle CSV export kar lo!\n\nAage badhna hai?"
    );
    if (!sure) return;
    var really = window.confirm("Aakhri baar poochh rahe hain — pakka delete karna hai?");
    if (!really) return;
    try {
      localStorage.removeItem(Store.KEYS.orders);
      localStorage.removeItem(Store.KEYS.users);
      localStorage.removeItem(Store.KEYS.session);
    } catch (e) {}
    renderAll();
    toast("Saara demo data clear ho gaya.");
  });

  /* ---------- Render all ---------- */
  function renderAll() {
    renderStats();
    renderOrders();
    renderUsers();
    setTab(state.tab);
  }

  /* ---------- Boot ---------- */
  var unlocked = false;
  try { unlocked = Store.adminUnlocked(); } catch (e) {}
  if (unlocked) {
    showApp();
  } else {
    showGate();
  }
})();
