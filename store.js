/* ============================================================
   THEROOTX STUDIO — SHARED STORE (no dependencies)
   ------------------------------------------------------------
   Accounts, session, orders aur admin login sab yahin se chalte
   hain. Data browser ke localStorage me save hota hai (is device
   par). Har page pe config.js ke baad load karein.
   ============================================================ */
(function () {
  "use strict";

  var KEYS = {
    users: "therootx_users_v1",
    session: "therootx_session_v1",
    orders: "therootx_orders_v1",
    admin: "therootx_admin_v1",
    automation: "therootx_automation_v1"
  };

  /* ---------- SHA-256 (vendor/sha256.min.js — MIT, js-sha256) ---------- */
  function hashText(text) {
    var fn = typeof sha256 === "function" ? sha256 : window.sha256;
    if (!fn) throw new Error("sha256 library missing: vendor/sha256.min.js load karein.");
    return fn(String(text));
  }

  /* ---------- Storage helpers ---------- */
  function read(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  function cfg() {
    return window.THEROOTX_CONFIG || {};
  }

  function T(en, hi) {
    var L = window.TxLang;
    return L && typeof L.t === "function" ? L.t(en, hi) : en;
  }

  var STORAGE_ERROR = "Browser storage is full/blocked. Close the private window or free up space and try again.";
  var STORAGE_ERROR_HI = "Browser storage full/blocked hai. Private window band karke ya jagah khaali karke dobara try karein.";

  /* ---------- Tiny utilities ---------- */
  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function digitsOnly(str) {
    return String(str || "").replace(/\D/g, "");
  }

  function normalizePhone(str) {
    var d = digitsOnly(str);
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    if (d.length === 11 && d.indexOf("0") === 0) d = d.slice(1);
    return d;
  }

  function normalizeEmail(str) {
    return String(str || "").trim().toLowerCase();
  }

  function randomHex(len) {
    var out = "";
    try {
      var arr = new Uint8Array(Math.ceil(len / 2));
      crypto.getRandomValues(arr);
      for (var i = 0; i < arr.length; i++) out += ("0" + arr[i].toString(16)).slice(-2);
      return out.slice(0, len);
    } catch (e) {
      for (var j = 0; j < len; j++) out += Math.floor(Math.random() * 16).toString(16);
      return out;
    }
  }

  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + randomHex(4);
  }

  function initials(name) {
    var parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    var first = parts[0].charAt(0);
    var last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : "";
    return (first + last).toUpperCase();
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  }

  function formatDateTime(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return (
      d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) +
      ", " +
      d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit", hour12: true })
    );
  }

  function waLink(text) {
    var number = digitsOnly(cfg().whatsapp || "");
    return "https://wa.me/" + number + (text ? "?text=" + encodeURIComponent(text) : "");
  }

  function demoBySlug(slug) {
    var demos = cfg().demos || [];
    for (var i = 0; i < demos.length; i++) if (demos[i].slug === slug) return demos[i];
    return null;
  }

  function planById(id) {
    var plans = cfg().plans || {};
    return plans[id] || null;
  }

  /* ---------- Users & session ---------- */
  function rawUsers() {
    var list = read(KEYS.users, []);
    return Array.isArray(list) ? list : [];
  }

  function publicUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      phone: u.phone,
      email: u.email,
      createdAt: u.createdAt
    };
  }

  function listUsers() {
    return rawUsers().map(publicUser);
  }

  function setSession(userId) {
    write(KEYS.session, { userId: userId, at: Date.now() });
  }

  function signup(data) {
    data = data || {};
    var name = String(data.name || "").trim();
    var phone = normalizePhone(data.phone);
    var email = normalizeEmail(data.email);
    var password = String(data.password || "");

    if (name.length < 2) return { ok: false, field: "name", error: T("Please enter your full name (at least 2 letters).", "Poora naam likhein (kam se kam 2 letters).") };
    if (!/^[6-9]\d{9}$/.test(phone)) return { ok: false, field: "phone", error: T("Enter a valid 10-digit WhatsApp number.", "10-digit ka sahi WhatsApp number daalein.") };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, field: "email", error: T("Enter a valid email address.", "Sahi email address daalein.") };
    if (password.length < 6) return { ok: false, field: "password", error: T("Password must be at least 6 characters.", "Password kam se kam 6 characters ka rakhein.") };

    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email) return { ok: false, field: "email", error: T("This email is already registered. Please log in.", "Ye email pehle se registered hai. Login karein.") };
      if (users[i].phone === phone) return { ok: false, field: "phone", error: T("This WhatsApp number is already registered. Please log in.", "Ye WhatsApp number pehle se registered hai. Login karein.") };
    }

    var salt = randomHex(24);
    var user = {
      id: uid("u"),
      name: name,
      phone: phone,
      email: email,
      salt: salt,
      passHash: hashText(salt + ":" + password),
      createdAt: new Date().toISOString()
    };
    users.push(user);
    if (!write(KEYS.users, users)) return { ok: false, field: "form", error: T(STORAGE_ERROR, STORAGE_ERROR_HI) };
    setSession(user.id);
    return { ok: true, user: publicUser(user) };
  }

  function login(identifier, password) {
    identifier = String(identifier || "").trim();
    password = String(password || "");
    if (!identifier) return { ok: false, field: "identifier", error: T("Enter your email or WhatsApp number.", "Email ya WhatsApp number daalein.") };
    if (!password) return { ok: false, field: "password", error: T("Enter your password.", "Password daalein.") };

    var users = rawUsers();
    var found = null;
    var email = normalizeEmail(identifier);
    var phone = normalizePhone(identifier);
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email || (phone.length === 10 && users[i].phone === phone)) {
        found = users[i];
        break;
      }
    }
    if (!found) return { ok: false, field: "identifier", error: T("No account found with this email/number. Please register first.", "Is email/number se koi account nahi mila. Pehle register karein.") };
    var check = hashText(found.salt + ":" + password);
    if (check !== found.passHash) return { ok: false, field: "password", error: T("Incorrect password. Please try again.", "Password galat hai. Dobara try karein.") };
    setSession(found.id);
    return { ok: true, user: publicUser(found) };
  }

  function currentUser() {
    var session = read(KEYS.session, null);
    if (!session || !session.userId) return null;
    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === session.userId) return publicUser(users[i]);
    }
    return null;
  }

  function logout() {
    try {
      localStorage.removeItem(KEYS.session);
    } catch (e) {}
  }

  /* ---------- Password reset (local account on this device) ---------- */
  function resetPassword(data) {
    data = data || {};
    var email = normalizeEmail(data.email);
    var phone = normalizePhone(data.phone);
    var password = String(data.password || "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { ok: false, field: "email", error: T("Enter the email address you signed up with.", "Jis email se account banaya tha wo daalein.") };
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return { ok: false, field: "phone", error: T("Enter the 10-digit WhatsApp number linked to your account.", "Account se juda 10-digit WhatsApp number daalein.") };
    }
    if (password.length < 6) {
      return { ok: false, field: "password", error: T("Password must be at least 6 characters.", "Password kam se kam 6 characters ka rakhein.") };
    }

    var users = rawUsers();
    var found = null;
    for (var i = 0; i < users.length; i++) {
      if (users[i].passHash && users[i].email === email && users[i].phone === phone) {
        found = users[i];
        break;
      }
    }
    if (!found) {
      return { ok: false, field: "form", error: T("No account matches this email + WhatsApp number. Check both details or create a new account.", "Is email + WhatsApp number se koi account match nahi hua. Dono details check karein ya naya account banayein.") };
    }

    var salt = randomHex(24);
    found.salt = salt;
    found.passHash = hashText(salt + ":" + password);
    found.updatedAt = new Date().toISOString();
    if (!write(KEYS.users, users)) return { ok: false, field: "form", error: T(STORAGE_ERROR, STORAGE_ERROR_HI) };
    return { ok: true, user: publicUser(found) };
  }

  /* ---------- WhatsApp Brief code (cross-device handoff, no server) ----------
     Client dashboard WhatsApp message me ek compact `TXB1.…` code judta hai.
     Admin kisi bhi device par us message/code ko paste karke brief import kar sakta hai. */
  var BRIEF_PREFIX = "TXB1.";

  function utf8ToB64Url(str) {
    var bytes;
    if (typeof TextEncoder !== "undefined") bytes = new TextEncoder().encode(str);
    else {
      var esc = unescape(encodeURIComponent(str));
      bytes = new Uint8Array(esc.length);
      for (var i = 0; i < esc.length; i++) bytes[i] = esc.charCodeAt(i);
    }
    var bin = "";
    for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }

  function b64UrlToUtf8(str) {
    var s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s);
    if (typeof TextDecoder !== "undefined") {
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }
    return decodeURIComponent(escape(bin));
  }

  function briefPayload(order) {
    order = order || {};
    return {
      v: 1,
      id: order.id || "",
      uid: order.userId || "",
      n: order.userName || "",
      ph: order.userPhone || "",
      em: order.userEmail || "",
      ds: order.demo || "",
      dn: order.demoName || "",
      pl: order.plan || "launch",
      dc: order.domainChoice === "have" ? "have" : "need",
      dom: order.domainName || "",
      b: order.businessName || "",
      cat: order.category || "",
      c: order.city || "",
      pg: Array.isArray(order.pages) ? order.pages : [],
      f: Array.isArray(order.features) ? order.features : [],
      dl: order.deadline || "",
      nt: order.notes || "",
      st: order.status || "new",
      cr: order.createdAt || new Date().toISOString()
    };
  }

  function encodeBrief(order) {
    try {
      return BRIEF_PREFIX + utf8ToB64Url(JSON.stringify(briefPayload(order)));
    } catch (e) {
      return "";
    }
  }

  function validStatus(st) {
    return ["new", "review", "progress", "delivered", "cancelled"].indexOf(st) !== -1 ? st : "new";
  }

  function safeIso(value, fallback) {
    var d = new Date(value);
    if (isNaN(d.getTime())) d = fallback ? new Date(fallback) : new Date();
    return d.toISOString();
  }

  function orderFromCompact(p) {
    if (!p || typeof p !== "object") return null;
    var rawId = String(p.id || "").trim().slice(0, 48);
    if (rawId && !/^[A-Za-z0-9_-]+$/.test(rawId)) rawId = "";
    var pages = Array.isArray(p.pg) ? p.pg.map(function (x) { return String(x).slice(0, 80); }).slice(0, 24) : [];
    var features = Array.isArray(p.f) ? p.f.map(function (x) { return String(x).slice(0, 80); }).slice(0, 24) : [];
    var planId = String(p.pl || "launch");
    var demo = String(p.ds || "");
    return {
      id: rawId,
      userId: String(p.uid || "").slice(0, 48),
      userName: String(p.n || "").trim().slice(0, 80),
      userPhone: normalizePhone(p.ph || ""),
      userEmail: normalizeEmail(p.em || "").slice(0, 120),
      demo: /^[a-z0-9-]+$/i.test(demo) ? demo : "",
      demoName: String(p.dn || "").trim().slice(0, 80),
      plan: /^[a-z0-9-]+$/i.test(planId) ? planId : "launch",
      domainChoice: p.dc === "have" ? "have" : "need",
      domainName: String(p.dom || "").trim().slice(0, 100),
      businessName: String(p.b || "").trim().slice(0, 100),
      category: String(p.cat || "").trim().slice(0, 80),
      city: String(p.c || "").trim().slice(0, 80),
      pages: pages,
      features: features,
      deadline: String(p.dl || "").slice(0, 40),
      notes: String(p.nt || "").trim().slice(0, 600),
      status: validStatus(p.st),
      createdAt: safeIso(p.cr),
      adminNotes: ""
    };
  }

  function decodeBrief(text) {
    if (!text) return null;
    var raw = String(text);
    var m = raw.match(/TXB1\.[A-Za-z0-9_-]+/);
    if (!m) {
      // Allow pasting just the base64url part after the prefix
      var trimmed = raw.trim();
      if (/^[A-Za-z0-9_-]{30,}$/.test(trimmed)) m = [trimmed];
      else return null;
    }
    var code = m[0].indexOf(BRIEF_PREFIX) === 0 ? m[0].slice(BRIEF_PREFIX.length) : m[0];
    try {
      var payload = JSON.parse(b64UrlToUtf8(code));
      if (!payload || typeof payload !== "object") return null;
      if (payload.v !== 1) return null;
      return orderFromCompact(payload);
    } catch (e) {
      return null;
    }
  }

  function importOrder(data) {
    var order = null;
    if (data && typeof data === "object") {
      if (data.v === 1 && data.n !== undefined) order = orderFromCompact(data);
      else if (Array.isArray(data.pages) || data.businessName || data.userPhone) {
        order = {
          id: String(data.id || "").trim().slice(0, 48),
          userId: String(data.userId || "").slice(0, 48),
          userName: String(data.userName || "").trim().slice(0, 80),
          userPhone: normalizePhone(data.userPhone || ""),
          userEmail: normalizeEmail(data.userEmail || "").slice(0, 120),
          demo: /^[a-z0-9-]+$/i.test(String(data.demo || "")) ? String(data.demo) : "",
          demoName: String(data.demoName || "").trim().slice(0, 80),
          plan: String(data.plan || "launch"),
          domainChoice: data.domainChoice === "have" ? "have" : "need",
          domainName: String(data.domainName || "").trim().slice(0, 100),
          businessName: String(data.businessName || "").trim().slice(0, 100),
          category: String(data.category || "").trim().slice(0, 80),
          city: String(data.city || "").trim().slice(0, 80),
          pages: Array.isArray(data.pages) ? data.pages.map(String).slice(0, 24) : [],
          features: Array.isArray(data.features) ? data.features.map(String).slice(0, 24) : [],
          deadline: String(data.deadline || "").slice(0, 40),
          notes: String(data.notes || "").trim().slice(0, 600),
          status: validStatus(data.status),
          createdAt: safeIso(data.createdAt),
          adminNotes: ""
        };
      }
    }
    if (!order || !order.userName || !order.userPhone || !order.businessName) {
      return { ok: false, error: T("This brief code is missing required details (name, WhatsApp number or business name).", "Is brief code me zaroori details (naam, WhatsApp number ya business naam) missing hain.") };
    }
    if (!/^[6-9]\d{9}$/.test(order.userPhone)) {
      return { ok: false, error: T("The WhatsApp number in this brief code is not a valid 10-digit Indian number.", "Is brief code ka WhatsApp number sahi 10-digit Indian number nahi hai.") };
    }

    var orders = rawOrders();
    if (order.id) {
      for (var i = 0; i < orders.length; i++) {
        if (orders[i].id === order.id) return { ok: true, duplicate: true, order: orders[i], user: null };
      }
    }

    var users = rawUsers();
    var user = null;
    for (var j = 0; j < users.length; j++) {
      if (users[j].phone === order.userPhone || (order.userEmail && users[j].email === order.userEmail)) {
        user = users[j];
        break;
      }
    }
    var usersChanged = false;
    if (!user) {
      user = {
        id: uid("u"),
        name: order.userName,
        phone: order.userPhone,
        email: order.userEmail || "",
        imported: true,
        createdAt: order.createdAt || new Date().toISOString()
      };
      users.push(user);
      usersChanged = true;
    }

    var finalOrder = {
      id: order.id || newOrderId(orders),
      userId: user.id,
      userName: order.userName,
      userPhone: order.userPhone,
      userEmail: order.userEmail || user.email || "",
      demo: order.demo,
      demoName: order.demoName,
      plan: order.plan,
      domainChoice: order.domainChoice,
      domainName: order.domainName,
      businessName: order.businessName,
      category: order.category,
      city: order.city,
      pages: order.pages,
      features: order.features,
      deadline: order.deadline,
      notes: order.notes,
      status: order.status,
      adminNotes: order.adminNotes || "",
      createdAt: order.createdAt,
      importedAt: new Date().toISOString(),
      source: "whatsapp-code"
    };
    orders.push(finalOrder);

    if ((usersChanged && !write(KEYS.users, users)) || !write(KEYS.orders, orders)) {
      return { ok: false, error: T(STORAGE_ERROR, STORAGE_ERROR_HI) };
    }
    return { ok: true, duplicate: false, order: finalOrder, user: publicUser(user) };
  }

  /* ---------- Orders / project briefs ---------- */
  function rawOrders() {
    var list = read(KEYS.orders, []);
    return Array.isArray(list) ? list : [];
  }

  function newOrderId(existing) {
    for (var tries = 0; tries < 20; tries++) {
      var id = "BW-" + randomHex(3).toUpperCase() + "-" + randomHex(2).toUpperCase();
      var clash = false;
      for (var i = 0; i < existing.length; i++) if (existing[i].id === id) clash = true;
      if (!clash) return id;
    }
    return "BW-" + Date.now().toString(36).toUpperCase();
  }

  function listOrders() {
    return rawOrders().slice().sort(function (a, b) {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }

  function ordersForUser(userId) {
    return listOrders().filter(function (o) {
      return o.userId === userId;
    });
  }

  function createOrder(data) {
    var orders = rawOrders();
    var user = currentUser();
    var order = {
      id: newOrderId(orders),
      userId: (user && user.id) || data.userId || "",
      userName: (user && user.name) || data.userName || "",
      userPhone: (user && user.phone) || data.userPhone || "",
      userEmail: (user && user.email) || data.userEmail || "",
      demo: data.demo || "",
      demoName: data.demoName || "",
      plan: data.plan || "launch",
      domainChoice: data.domainChoice || "need",
      domainName: String(data.domainName || "").trim(),
      businessName: String(data.businessName || "").trim(),
      category: String(data.category || "").trim(),
      city: String(data.city || "").trim(),
      pages: Array.isArray(data.pages) ? data.pages : [],
      features: Array.isArray(data.features) ? data.features : [],
      deadline: data.deadline || "",
      notes: String(data.notes || "").trim(),
      status: "new",
      createdAt: new Date().toISOString()
    };
    orders.push(order);
    if (!write(KEYS.orders, orders)) return { ok: false, error: T("Storage is full/blocked — data was not saved.", "Storage full/blocked hai — data save nahi hua.") };

    return { ok: true, order: order };
  }

  function updateOrder(id, patch) {
    var orders = rawOrders();
    var updated = null;
    for (var i = 0; i < orders.length; i++) {
      if (orders[i].id === id) {
        for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) orders[i][k] = patch[k];
        updated = orders[i];
      }
    }
    if (!updated) return null;
    write(KEYS.orders, orders);
    return updated;
  }

  function deleteOrder(id) {
    var orders = rawOrders().filter(function (o) {
      return o.id !== id;
    });
    write(KEYS.orders, orders);
  }

  function orderStatusLabel(status) {
    var map = {
      new: "New",
      review: "Review",
      progress: "In progress",
      delivered: "Delivered",
      cancelled: "Cancelled"
    };
    return map[status] || status || "New";
  }

  /* ---------- CSV download ---------- */
  function csvCell(v) {
    var s = Array.isArray(v) ? v.join("; ") : v == null ? "" : String(v);
    return '"' + s.replace(/"/g, '""') + '"';
  }

  function downloadCSV(filename, rows) {
    var csv = "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
    var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---------- Admin session ---------- */
  function adminUnlocked() {
    var s = read(KEYS.admin, null);
    return !!(s && s.expiresAt && s.expiresAt > Date.now());
  }

  function adminLogin(passcode) {
    var config = cfg();
    if (!passcode) return false;
    if (hashText(passcode) !== config.adminPassHash) return false;
    write(KEYS.admin, { expiresAt: Date.now() + 2 * 60 * 60 * 1000 });
    return true;
  }

  function adminLogout() {
    try {
      localStorage.removeItem(KEYS.admin);
    } catch (e) {}
  }

  window.TherootxStore = {
    KEYS: KEYS,
    hashText: hashText,
    escapeHTML: escapeHTML,
    digitsOnly: digitsOnly,
    normalizePhone: normalizePhone,
    normalizeEmail: normalizeEmail,
    randomHex: randomHex,
    initials: initials,
    formatDate: formatDate,
    formatDateTime: formatDateTime,
    waLink: waLink,
    demoBySlug: demoBySlug,
    planById: planById,
    signup: signup,
    login: login,
    logout: logout,
    currentUser: currentUser,
    listUsers: listUsers,
    listOrders: listOrders,
    ordersForUser: ordersForUser,
    encodeBrief: encodeBrief,
    decodeBrief: decodeBrief,
    importOrder: importOrder,
    resetPassword: resetPassword,
    createOrder: createOrder,
    updateOrder: updateOrder,
    deleteOrder: deleteOrder,
    orderStatusLabel: orderStatusLabel,
    downloadCSV: downloadCSV,
    adminUnlocked: adminUnlocked,
    adminLogin: adminLogin,
    adminLogout: adminLogout
  };
})();
