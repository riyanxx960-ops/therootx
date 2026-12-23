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
    ref: "therootx_ref_v1",
    automation: "therootx_automation_v1"
  };
  var REFERRAL_COINS = 200;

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

  /* ---------- Referral / Therootx Coins helpers ---------- */
  function getRefCode(u) {
    if (!u) return "";
    if (u.refCode) return String(u.refCode).toUpperCase();
    var tail = String(u.id || "").replace(/[^a-z0-9]/gi, "").slice(-5).toUpperCase() || "USER";
    return "TX" + tail;
  }

  function rememberRef(code) {
    code = String(code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "").slice(0, 24);
    if (!code) return "";
    write(KEYS.ref, { code: code, at: Date.now() });
    return code;
  }

  function pendingRef() {
    var saved = read(KEYS.ref, null);
    if (!saved) return "";
    if (saved.at && Date.now() - saved.at > 45 * 24 * 60 * 60 * 1000) return "";
    return String(saved.code || "").toUpperCase();
  }

  function clearPendingRef() {
    try { localStorage.removeItem(KEYS.ref); } catch (e) {}
  }

  function findReferrer(refCode, newEmail, newPhone) {
    refCode = String(refCode || "").trim().toUpperCase();
    if (!refCode) return null;
    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      var u = users[i];
      if (getRefCode(u) !== refCode && u.id !== refCode) continue;
      if (normalizeEmail(u.email) === newEmail || normalizePhone(u.phone) === newPhone) return null;
      return u;
    }
    return null;
  }

  function publicUser(u) {
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      phone: u.phone,
      email: u.email,
      createdAt: u.createdAt,
      refCode: getRefCode(u),
      coins: Number(u.coins || 0),
      referredBy: u.referredBy || "",
      refRewarded: !!u.refRewarded,
      coinHistory: Array.isArray(u.coinHistory) ? u.coinHistory.slice(0, 30) : []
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

    if (name.length < 2) return { ok: false, field: "name", error: "Poora naam likhein (kam se kam 2 letters)." };
    if (!/^[6-9]\d{9}$/.test(phone)) return { ok: false, field: "phone", error: "10-digit ka sahi WhatsApp number daalein." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, field: "email", error: "Sahi email address daalein." };
    if (password.length < 6) return { ok: false, field: "password", error: "Password kam se kam 6 characters ka rakhein." };

    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email) return { ok: false, field: "email", error: "Ye email pehle se registered hai. Login karein." };
      if (users[i].phone === phone) return { ok: false, field: "phone", error: "Ye WhatsApp number pehle se registered hai. Login karein." };
    }

    var salt = randomHex(24);
    var usedCodes = {};
    for (var c = 0; c < users.length; c++) usedCodes[getRefCode(users[c])] = true;
    var prefix = (name.replace(/[^a-zA-Z]/g, "").slice(0, 3) || "TX").toUpperCase();
    var refCode = "";
    do {
      refCode = prefix + randomHex(3).toUpperCase();
    } while (usedCodes[refCode]);
    var referrer = findReferrer(data.ref || pendingRef(), email, phone);
    var user = {
      id: uid("u"),
      name: name,
      phone: phone,
      email: email,
      salt: salt,
      passHash: hashText(salt + ":" + password),
      createdAt: new Date().toISOString(),
      refCode: refCode,
      coins: 0,
      referredBy: referrer ? getRefCode(referrer) : "",
      refRewarded: false,
      referrals: []
    };
    users.push(user);
    if (!write(KEYS.users, users)) return { ok: false, field: "form", error: "Browser storage full/blocked hai. Private window band karke try karein." };
    if (referrer) clearPendingRef();
    setSession(user.id);
    return { ok: true, user: publicUser(user) };
  }

  function login(identifier, password) {
    identifier = String(identifier || "").trim();
    password = String(password || "");
    if (!identifier) return { ok: false, field: "identifier", error: "Email ya WhatsApp number daalein." };
    if (!password) return { ok: false, field: "password", error: "Password daalein." };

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
    if (!found) return { ok: false, field: "identifier", error: "Is email/number se koi account nahi mila. Pehle register karein." };
    var check = hashText(found.salt + ":" + password);
    if (check !== found.passHash) return { ok: false, field: "password", error: "Password galat hai. Dobara try karein." };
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
    if (!write(KEYS.orders, orders)) return { ok: false, error: "Storage full/blocked hai — data save nahi hua." };

    // Referral reward: 200 Therootx Coins (1 coin = ₹1) sirf tab jab referred
    // user apna pehla website brief/order submit kare — sirf signup par nahi.
    var buyerId = order.userId;
    if (buyerId) {
      var users = rawUsers();
      var buyer = null, referrer = null;
      for (var i = 0; i < users.length; i++) if (users[i].id === buyerId) buyer = users[i];
      if (buyer && buyer.referredBy && !buyer.refRewarded) {
        for (var j = 0; j < users.length; j++) {
          if (getRefCode(users[j]) === String(buyer.referredBy).toUpperCase() && users[j].id !== buyer.id) {
            referrer = users[j];
            break;
          }
        }
        if (referrer) {
          var coins = Number(cfg().referralCoins || REFERRAL_COINS);
          referrer.coins = Number(referrer.coins || 0) + coins;
          referrer.referrals = Array.isArray(referrer.referrals) ? referrer.referrals : [];
          referrer.referrals.push({ name: buyer.name, orderId: order.id, business: order.businessName, coins: coins, at: new Date().toISOString() });
          referrer.coinHistory = Array.isArray(referrer.coinHistory) ? referrer.coinHistory : [];
          referrer.coinHistory.unshift({
            type: "referral",
            coins: coins,
            value: coins * Number(cfg().coinValue || 1),
            note: "Referral reward — " + buyer.name + " (" + order.id + ")",
            at: new Date().toISOString()
          });
          buyer.refRewarded = true;
          buyer.refRewardedAt = new Date().toISOString();
          buyer.refRewardedOrder = order.id;
          order.refReward = coins;
          order.refRewardTo = referrer.name;
          var orderIdx = orders.length - 1;
          orders[orderIdx] = order;
          write(KEYS.orders, orders);
          write(KEYS.users, users);
        }
      }
    }
    return { ok: true, order: order };
  }

  function referralsForUser(userId) {
    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === userId) {
        return (Array.isArray(users[i].referrals) ? users[i].referrals : []).slice().reverse();
      }
    }
    return [];
  }

  function coinsIssued() {
    var users = rawUsers();
    var total = 0;
    for (var i = 0; i < users.length; i++) {
      var hist = Array.isArray(users[i].coinHistory) ? users[i].coinHistory : [];
      var redeemed = 0;
      for (var h = 0; h < hist.length; h++) {
        if (hist[h].type === "redeem") redeemed += Math.abs(Number(hist[h].coins || 0));
      }
      total += Number(users[i].coins || 0) + redeemed;
    }
    return total;
  }

  // 1 Therootx Coin = ₹1. Coins redeem request dashboard se aati hai; owner
  // WhatsApp par confirm karta hai. Balance turant hold ho jata hai.
  function redeemCoins(userId, coins, note) {
    var amount = Math.floor(Number(coins));
    if (!isFinite(amount) || amount < 200) return { ok: false, error: "Kam se kam 200 coins (₹200) redeem kar sakte ho." };
    var users = rawUsers();
    var target = null;
    for (var i = 0; i < users.length; i++) if (users[i].id === userId) target = users[i];
    if (!target) return { ok: false, error: "Account nahi mila." };
    var balance = Number(target.coins || 0);
    if (amount > balance) return { ok: false, error: "Itne coins wallet me nahi hain." };
    target.coins = balance - amount;
    target.coinHistory = Array.isArray(target.coinHistory) ? target.coinHistory : [];
    var entry = {
      type: "redeem",
      coins: -amount,
      value: amount * Number(cfg().coinValue || 1),
      note: String(note || "Discount / add-on redeem request").slice(0, 160),
      at: new Date().toISOString()
    };
    target.coinHistory.unshift(entry);
    if (!write(KEYS.users, users)) return { ok: false, error: "Storage full/blocked hai." };
    return { ok: true, balance: target.coins, redemption: entry, user: publicUser(target) };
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
    getRefCode: getRefCode,
    rememberRef: rememberRef,
    pendingRef: pendingRef,
    clearPendingRef: clearPendingRef,
    referralsForUser: referralsForUser,
    coinsIssued: coinsIssued,
    redeemCoins: redeemCoins,
    signup: signup,
    login: login,
    logout: logout,
    currentUser: currentUser,
    listUsers: listUsers,
    listOrders: listOrders,
    ordersForUser: ordersForUser,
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
