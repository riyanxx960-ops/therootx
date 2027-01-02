/* ============================================================
   THEROOTX STUDIO — SHARED STORE (no dependencies)
   ------------------------------------------------------------
   Accounts, session, orders and admin login run here.
   Two modes:
   - Cloud mode (when config.js has supabase.url + supabase.anonKey): real
     login + brief sync across devices via Supabase. Load vendor/supabase.min.js
     before this file on auth.html + dashboard.html.
   - Local mode (no Supabase keys): accounts and briefs stay in this browser's
     localStorage (on this device only).
   Load this after config.js on every page.
   ============================================================ */
(function () {
  "use strict";

  var KEYS = {
    users: "therootx_users_v1",
    session: "therootx_session_v1",
    orders: "therootx_orders_v1",
    ratings: "therootx_ratings_v1",
    admin: "therootx_admin_v1",
    automation: "therootx_automation_v1",
    cloudUser: "therootx_cloud_user_v1"
  };

  /* ---------- SHA-256 (vendor/sha256.min.js — MIT, js-sha256) ---------- */
  function hashText(text) {
    var fn = typeof sha256 === "function" ? sha256 : window.sha256;
    if (!fn) throw new Error("sha256 library missing: load vendor/sha256.min.js.");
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

  var STORAGE_ERROR = "Browser storage is full/blocked. Close the private window or free up space and try again.";

  /* ---------- Cloud mode (Supabase) — real multi-device login ----------
     Turns on only when config.js has supabase.url + supabase.anonKey. The
     Supabase JS SDK (vendor/supabase.min.js) is then lazy-loaded on demand;
     without keys nothing extra loads and everything stays local (localStorage),
     exactly like before. Setup: SUPABASE_SETUP.md */
  var CLOUD_SDK_ERROR = "Cloud login script could not load. Check your internet connection and reload this page.";
  // Client login/signup is opt-in via config.js `loginEnabled: true`.
  // While it is false/absent the site runs in guest mode: no login needed,
  // no Supabase SDK loads, and briefs are saved in this browser only.
  var loginEnabled = cfg().loginEnabled === true;
  var cloud = { client: null, user: null, recovery: false, recoveryError: "", ready: null, started: false };
  var cloudSdkPromise = null;
  var cloudCfg = (function () {
    if (!loginEnabled) return null;
    var c = cfg().supabase || {};
    var url = String(c.url || "").trim().replace(/\/+$/, "");
    var key = String(c.anonKey || "").trim();
    return url && key ? { url: url, key: key } : null;
  })();

  function cloudConfigured() {
    return !!cloudCfg;
  }

  function loadCloudSdk() {
    if (typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") {
      return Promise.resolve(window.supabase);
    }
    if (!cloudSdkPromise) {
      cloudSdkPromise = new Promise(function (resolve) {
        try {
          var s = document.createElement("script");
          s.src = "vendor/supabase.min.js";
          s.async = true;
          s.onload = function () {
            resolve((window.supabase && typeof window.supabase.createClient === "function") ? window.supabase : null);
          };
          s.onerror = function () { resolve(null); };
          (document.head || document.documentElement).appendChild(s);
        } catch (e) {
          resolve(null);
        }
      });
    }
    return cloudSdkPromise;
  }

  function ensureCloudClient() {
    if (!cloudCfg) return Promise.resolve(null);
    return loadCloudSdk().then(cloudClient);
  }

  function cloudClient(lib) {
    if (!cloudCfg) return null;
    var api = lib || ((typeof window !== "undefined" && window.supabase && typeof window.supabase.createClient === "function") ? window.supabase : null);
    if (!api) return null;
    if (!cloud.client) {
      cloud.client = api.createClient(cloudCfg.url, cloudCfg.key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: "implicit"
        }
      });
    }
    return cloud.client;
  }

  function authEvent() {
    try {
      window.dispatchEvent(new CustomEvent("therootx:auth"));
    } catch (e) {}
  }

  function getCachedCloudUser() {
    if (cloud.user) return cloud.user;
    var u = read(KEYS.cloudUser, null);
    if (u && u.id) {
      cloud.user = u;
      return u;
    }
    return null;
  }

  function cacheCloudUser(u) {
    cloud.user = u || null;
    try {
      if (u) localStorage.setItem(KEYS.cloudUser, JSON.stringify(u));
      else localStorage.removeItem(KEYS.cloudUser);
    } catch (e) {}
  }

  function clearCloudUser() {
    cacheCloudUser(null);
  }

  function siteUrl(path) {
    var p = window.location.pathname || "/";
    return window.location.origin + p.replace(/[^/]*$/, "") + path;
  }

  function cloudMsg(err, fallback) {
    if (!err) return fallback || "Something went wrong. Please try again.";
    if (typeof err === "string") return err;
    return err.message || err.error_description || err.msg || fallback || "Something went wrong. Please try again.";
  }

  function publicFromAuth(authUser, profile) {
    authUser = authUser || {};
    profile = profile || {};
    var meta = authUser.user_metadata || {};
    var name = String(profile.name || meta.name || "").trim();
    var email = String(profile.email || authUser.email || "").trim();
    if (!name) name = email ? email.split("@")[0] : "Client";
    return {
      id: authUser.id,
      name: name,
      phone: String(profile.phone || meta.phone || ""),
      email: email,
      createdAt: profile.created_at || authUser.created_at || new Date().toISOString()
    };
  }

  /* Fetch (or create) the public profile row, then cache it for all pages. */
  function readProfile(authUser, opts) {
    opts = opts || {};
    var client = cloud.client;
    if (!client || !authUser) return Promise.resolve(null);
    return Promise.resolve(client.from("profiles").select("id,name,phone,email,created_at").eq("id", authUser.id).maybeSingle()).then(function (res) {
      if (res && res.data) return publicFromAuth(authUser, res.data);
      if (res && res.error && res.error.code !== "PGRST116") return publicFromAuth(authUser, {});
      var meta = authUser.user_metadata || {};
      return Promise.resolve(client.from("profiles").insert({
        id: authUser.id,
        name: String(meta.name || ""),
        phone: String(meta.phone || ""),
        email: authUser.email || ""
      }).select("id,name,phone,email,created_at").maybeSingle()).then(function (r2) {
        return publicFromAuth(authUser, (r2 && r2.data) || {});
      });
    }).catch(function () {
      return publicFromAuth(authUser, {});
    }).then(function (u) {
      cacheCloudUser(u);
      if (!opts.silent) authEvent();
      return u;
    });
  }

  function detectRecoveryFromUrl() {
    try {
      var h = String(window.location.hash || "");
      var q = new URLSearchParams(window.location.search);
      if (/(^|[#&?])type=recovery(&|$)/.test(h) || q.get("type") === "recovery") cloud.recovery = true;
      var m = /(?:^|[#&?])error_description=([^&]+)/.exec(h);
      var errText = q.get("error_description") || (m ? m[1] : "");
      if (errText) {
        try { errText = decodeURIComponent(errText.replace(/\+/g, " ")); } catch (e) {}
        cloud.recoveryError = errText;
      }
    } catch (e) {}
  }

  function initCloud() {
    if (cloud.ready) return cloud.ready;
    detectRecoveryFromUrl();
    cloud.ready = ensureCloudClient().then(function (client) {
      if (!client) return getCachedCloudUser();
      if (!cloud.started) {
        cloud.started = true;
        try {
          client.auth.onAuthStateChange(function (event, session) {
            if (event === "PASSWORD_RECOVERY") {
              cloud.recovery = true;
              cloud.recoveryError = "";
              authEvent();
            }
            // Defer Supabase calls made from inside this callback (supabase-js rule).
            setTimeout(function () {
              if (session && session.user) {
                if (event === "SIGNED_OUT") return;
                readProfile(session.user, { silent: true });
              } else if (event === "SIGNED_OUT") {
                clearCloudUser();
                authEvent();
              }
            }, 0);
          });
        } catch (e) {}
      }
      return Promise.resolve(client.auth.getSession()).then(function (res) {
        var session = (res && res.data && res.data.session) || null;
        if (session && session.user) return readProfile(session.user, { silent: true });
        clearCloudUser();
        return null;
      }).catch(function () {
        return getCachedCloudUser();
      });
    }).then(function (u) {
      setTimeout(authEvent, 0);
      return u;
    });
    return cloud.ready;
  }

  function whenReady(cb) {
    if (!loginEnabled) {
      var guestReady = Promise.resolve(null);
      if (typeof cb === "function") guestReady.then(cb);
      return guestReady;
    }
    var p = cloudConfigured() ? initCloud() : Promise.resolve(null);
    p = p.then(function () { return currentUser(); });
    if (typeof cb === "function") p.then(cb);
    return p;
  }

  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", function (e) {
      if (e && e.key === KEYS.cloudUser) {
        cloud.user = null;
        authEvent();
      }
    });
  }

  function mapCloudSignupError(err) {
    var m = cloudMsg(err, "Could not create the account.");
    var low = m.toLowerCase();
    if (low.indexOf("rate limit") !== -1 || low.indexOf("too many") !== -1) {
      return { ok: false, field: "form", error: "Too many attempts right now. Please wait a minute and try again." };
    }
    if (low.indexOf("already") !== -1 || low.indexOf("exists") !== -1) {
      return { ok: false, field: "email", error: "This email is already registered. Please log in." };
    }
    if (low.indexOf("password") !== -1) return { ok: false, field: "password", error: m };
    if (low.indexOf("email") !== -1 || low.indexOf("invalid") !== -1) return { ok: false, field: "email", error: m };
    return { ok: false, field: "form", error: m };
  }

  function cloudSignup(data) {
    data = data || {};
    var name = String(data.name || "").trim();
    var phone = normalizePhone(data.phone);
    var email = normalizeEmail(data.email);
    var password = String(data.password || "");

    if (name.length < 2) return { ok: false, field: "name", error: "Please enter your full name (at least 2 letters)." };
    if (!/^[6-9]\d{9}$/.test(phone)) return { ok: false, field: "phone", error: "Enter a valid 10-digit WhatsApp number." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, field: "email", error: "Enter a valid email address." };
    if (password.length < 6) return { ok: false, field: "password", error: "Password must be at least 6 characters." };

    return ensureCloudClient().then(function (client) {
      if (!client) return { ok: false, field: "form", error: CLOUD_SDK_ERROR };
      return Promise.resolve(client.auth.signUp({
        email: email,
        password: password,
        options: {
          data: { name: name, phone: phone },
          emailRedirectTo: siteUrl("auth.html?mode=login")
        }
      })).then(function (res) {
        if (res.error) return mapCloudSignupError(res.error);
        var au = res.data && res.data.user;
        var session = res.data && res.data.session;
        if (session && au) {
          return readProfile(au, { silent: true }).then(function (u) {
            return { ok: true, user: u };
          });
        }
        return {
          ok: true,
          pending: true,
          user: { name: name, phone: phone, email: email },
          message: "Account created! Check your inbox and click the confirmation link, then log in."
        };
      });
    }).catch(function (err) {
      return { ok: false, field: "form", error: cloudMsg(err) };
    });
  }

  function cloudLogin(identifier, password) {
    identifier = String(identifier || "").trim();
    password = String(password || "");
    if (!identifier) return { ok: false, field: "identifier", error: "Enter your email address." };
    if (identifier.indexOf("@") === -1) {
      return { ok: false, field: "identifier", error: "Cloud accounts log in with email. Enter the email you signed up with." };
    }
    var email = normalizeEmail(identifier);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { ok: false, field: "identifier", error: "Enter a valid email address." };
    }
    if (!password) return { ok: false, field: "password", error: "Enter your password." };

    return ensureCloudClient().then(function (client) {
      if (!client) return { ok: false, field: "form", error: CLOUD_SDK_ERROR };
      return Promise.resolve(client.auth.signInWithPassword({ email: email, password: password })).then(function (res) {
        if (res.error) {
          var m = cloudMsg(res.error, "Could not log in.");
          var low = m.toLowerCase();
          if (low.indexOf("invalid login") !== -1 || low.indexOf("invalid credentials") !== -1) {
            return { ok: false, field: "password", error: "Incorrect email or password. Please try again." };
          }
          if (low.indexOf("not confirmed") !== -1 || low.indexOf("email not confirmed") !== -1) {
            return { ok: false, field: "form", notConfirmed: true, email: email, error: "Please confirm your email first — open the link we emailed you, then log in." };
          }
          if (low.indexOf("rate limit") !== -1 || low.indexOf("too many") !== -1) {
            return { ok: false, field: "form", error: "Too many attempts. Please wait a minute and try again." };
          }
          return { ok: false, field: "form", error: m };
        }
        var au = res.data && res.data.user;
        if (!au) return { ok: false, field: "form", error: "Could not log in. Please try again." };
        return readProfile(au, { silent: true }).then(function (u) {
          return { ok: true, user: u };
        });
      });
    }).catch(function (err) {
      return { ok: false, field: "form", error: cloudMsg(err) };
    });
  }

  function cloudLogout() {
    clearCloudUser();
    if (!cloudCfg) return Promise.resolve();
    // scope "local": logging out on this device must not sign out other devices.
    return ensureCloudClient().then(function (client) {
      if (!client) return;
      return Promise.resolve(client.auth.signOut({ scope: "local" })).catch(function () {});
    }).catch(function () {});
  }

  function cloudResendConfirmation(email) {
    email = normalizeEmail(email || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { ok: false, field: "email", error: "Enter your email address first." };
    }
    return ensureCloudClient().then(function (client) {
      if (!client) return { ok: false, error: CLOUD_SDK_ERROR };
      return Promise.resolve(client.auth.resend({
        type: "signup",
        email: email,
        options: { emailRedirectTo: siteUrl("auth.html?mode=login") }
      })).then(function (res) {
        if (res.error) {
          var m = cloudMsg(res.error, "Could not resend the email.");
          if (/rate limit|too many/i.test(m)) return { ok: false, error: "Please wait a minute before requesting another email." };
          return { ok: false, error: m };
        }
        return { ok: true, email: email };
      });
    }).catch(function (err) {
      return { ok: false, error: cloudMsg(err) };
    });
  }

  function cloudRequestPasswordReset(email) {
    email = normalizeEmail(email || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { ok: false, field: "email", error: "Enter the email address you signed up with." };
    }
    return ensureCloudClient().then(function (client) {
      if (!client) return { ok: false, field: "form", error: CLOUD_SDK_ERROR };
      return Promise.resolve(client.auth.resetPasswordForEmail(email, { redirectTo: siteUrl("auth.html?mode=reset") })).then(function (res) {
        if (res.error) {
          var m = cloudMsg(res.error, "Could not send the reset link.");
          if (/rate limit|too many/i.test(m)) return { ok: false, field: "form", error: "Too many attempts. Please wait a minute and try again." };
          return { ok: false, field: "email", error: m };
        }
        return { ok: true, email: email };
      });
    }).catch(function (err) {
      return { ok: false, field: "form", error: cloudMsg(err) };
    });
  }

  function cloudCompletePasswordReset(password) {
    password = String(password || "");
    if (password.length < 6) return { ok: false, field: "password", error: "New password must be at least 6 characters." };
    return ensureCloudClient().then(function (client) {
      if (!client) return { ok: false, field: "form", error: CLOUD_SDK_ERROR };
      return Promise.resolve(client.auth.updateUser({ password: password })).then(function (res) {
        if (res.error) {
          var m = cloudMsg(res.error, "Could not update the password.");
          if (/should be different|same as/i.test(m)) m = "Choose a password different from your old password.";
          else if (/session|expired|token/i.test(m)) m = "Your reset link has expired. Request a new link and try again.";
          return { ok: false, field: "form", error: m };
        }
        cloud.recovery = false;
        return { ok: true };
      });
    }).catch(function (err) {
      return { ok: false, field: "form", error: cloudMsg(err) };
    });
  }

  /* ---------- Cloud orders (briefs) ---------- */
  function rowToOrder(row) {
    row = row || {};
    return {
      id: row.id,
      userId: row.user_id,
      userName: row.user_name || "",
      userPhone: row.user_phone || "",
      userEmail: row.user_email || "",
      demo: row.demo || "",
      demoName: row.demo_name || "",
      plan: row.plan || "launch",
      domainChoice: row.domain_choice === "have" ? "have" : "need",
      domainName: row.domain_name || "",
      businessName: row.business_name || "",
      category: row.category || "",
      city: row.city || "",
      pages: Array.isArray(row.pages) ? row.pages : [],
      features: Array.isArray(row.features) ? row.features : [],
      deadline: row.deadline || "",
      notes: row.notes || "",
      status: validStatus(row.status),
      adminNotes: row.admin_notes || "",
      createdAt: row.created_at || new Date().toISOString()
    };
  }

  function orderToRow(order) {
    return {
      id: order.id,
      user_id: order.userId,
      user_name: order.userName || "",
      user_phone: order.userPhone || "",
      user_email: order.userEmail || "",
      demo: order.demo || "",
      demo_name: order.demoName || "",
      plan: order.plan || "launch",
      domain_choice: order.domainChoice === "have" ? "have" : "need",
      domain_name: order.domainName || "",
      business_name: order.businessName || "",
      category: order.category || "",
      city: order.city || "",
      pages: Array.isArray(order.pages) ? order.pages : [],
      features: Array.isArray(order.features) ? order.features : [],
      deadline: order.deadline || "",
      notes: order.notes || "",
      status: order.status || "new"
    };
  }

  function cloudCreateOrder(data) {
    data = data || {};
    var user = getCachedCloudUser();
    if (!user) return { ok: false, error: "Please log in again to send a brief." };

    var order = {
      id: newOrderId([]),
      userId: user.id,
      userName: user.name || "",
      userPhone: user.phone || "",
      userEmail: user.email || "",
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

    return ensureCloudClient().then(function (client) {
      if (!client) return { ok: false, error: CLOUD_SDK_ERROR };
      var attempts = 0;
      function tryInsert() {
        attempts++;
        return Promise.resolve(client.from("orders").insert(orderToRow(order)).select("*").maybeSingle()).then(function (res) {
          if (res.error) {
            if (res.error.code === "23505" && attempts < 4) {
              order.id = newOrderId([order.id]);
              return tryInsert();
            }
            var code = res.error.code;
            var raw = cloudMsg(res.error, "Could not save your brief. Please try again.");
            var msg = (code === "42501" || /row-level security|permission/i.test(raw))
              ? "Your login session expired. Please log out and log in again, then resend the brief."
              : (code === "42P01" || code === "PGRST205")
                ? "The cloud database is not set up yet. Run supabase/schema.sql in your Supabase project (see SUPABASE_SETUP.md)."
                : raw;
            return { ok: false, error: msg };
          }
          return { ok: true, order: res.data ? rowToOrder(res.data) : order };
        });
      }
      return tryInsert();
    }).catch(function (err) {
      return { ok: false, error: cloudMsg(err, "Could not save your brief. Check your connection and try again.") };
    });
  }

  function listMyOrders() {
    if (cloudConfigured()) {
      return ensureCloudClient().then(function (client) {
        if (!client) throw new Error(CLOUD_SDK_ERROR);
        var u = getCachedCloudUser();
        if (!u) throw new Error("Please log in again.");
        return Promise.resolve(client.from("orders").select("*").eq("user_id", u.id).order("created_at", { ascending: false })).then(function (res) {
          if (res.error) {
            var raw = cloudMsg(res.error, "Could not load your projects.");
            if (res.error.code === "42P01" || res.error.code === "PGRST205") {
              throw new Error("The cloud database is not set up yet. Run supabase/schema.sql in your Supabase project (see SUPABASE_SETUP.md).");
            }
            throw new Error(raw);
          }
          return (res.data || []).map(rowToOrder);
        }, function (err) {
          throw new Error(cloudMsg(err, "Could not load your projects. Check your connection and try again."));
        });
      });
    }
    // Guest mode (login off): every brief saved in this browser is shown.
    if (!loginEnabled) return Promise.resolve(listOrders());
    var lu = currentUser();
    return Promise.resolve(lu ? ordersForUser(lu.id) : []);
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
    if (cloudConfigured()) return cloudSignup(data);
    data = data || {};
    var name = String(data.name || "").trim();
    var phone = normalizePhone(data.phone);
    var email = normalizeEmail(data.email);
    var password = String(data.password || "");

    if (name.length < 2) return { ok: false, field: "name", error: "Please enter your full name (at least 2 letters)." };
    if (!/^[6-9]\d{9}$/.test(phone)) return { ok: false, field: "phone", error: "Enter a valid 10-digit WhatsApp number." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return { ok: false, field: "email", error: "Enter a valid email address." };
    if (password.length < 6) return { ok: false, field: "password", error: "Password must be at least 6 characters." };

    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].email === email) return { ok: false, field: "email", error: "This email is already registered. Please log in." };
      if (users[i].phone === phone) return { ok: false, field: "phone", error: "This WhatsApp number is already registered. Please log in." };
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
    if (!write(KEYS.users, users)) return { ok: false, field: "form", error: STORAGE_ERROR };
    setSession(user.id);
    return { ok: true, user: publicUser(user) };
  }

  function login(identifier, password) {
    if (cloudConfigured()) return cloudLogin(identifier, password);
    identifier = String(identifier || "").trim();
    password = String(password || "");
    if (!identifier) return { ok: false, field: "identifier", error: "Enter your email or WhatsApp number." };
    if (!password) return { ok: false, field: "password", error: "Enter your password." };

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
    if (!found) return { ok: false, field: "identifier", error: "No account found with this email/number. Please register first." };
    var check = hashText(found.salt + ":" + password);
    if (check !== found.passHash) return { ok: false, field: "password", error: "Incorrect password. Please try again." };
    setSession(found.id);
    return { ok: true, user: publicUser(found) };
  }

  function currentUser() {
    if (cloudConfigured()) return getCachedCloudUser();
    var session = read(KEYS.session, null);
    if (!session || !session.userId) return null;
    var users = rawUsers();
    for (var i = 0; i < users.length; i++) {
      if (users[i].id === session.userId) return publicUser(users[i]);
    }
    return null;
  }

  function logout() {
    if (cloudConfigured()) return cloudLogout();
    try {
      localStorage.removeItem(KEYS.session);
    } catch (e) {}
  }

  /* ---------- Password reset (local account on this device) ---------- */
  function resetPassword(data) {
    if (cloudConfigured()) return cloudRequestPasswordReset(data && data.email);
    data = data || {};
    var email = normalizeEmail(data.email);
    var phone = normalizePhone(data.phone);
    var password = String(data.password || "");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      return { ok: false, field: "email", error: "Enter the email address you signed up with." };
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      return { ok: false, field: "phone", error: "Enter the 10-digit WhatsApp number linked to your account." };
    }
    if (password.length < 6) {
      return { ok: false, field: "password", error: "Password must be at least 6 characters." };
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
      return { ok: false, field: "form", error: "No account matches this email + WhatsApp number. Check both details or create a new account." };
    }

    var salt = randomHex(24);
    found.salt = salt;
    found.passHash = hashText(salt + ":" + password);
    found.updatedAt = new Date().toISOString();
    if (!write(KEYS.users, users)) return { ok: false, field: "form", error: STORAGE_ERROR };
    return { ok: true, user: publicUser(found) };
  }

  /* ---------- WhatsApp Brief code (cross-device handoff, no server) ----------
     The client dashboard adds a compact `TXB1.…` code to the WhatsApp message.
     The admin can paste that message/code on any device to import the brief. */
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
      return { ok: false, error: "This brief code is missing required details (name, WhatsApp number or business name)." };
    }
    if (!/^[6-9]\d{9}$/.test(order.userPhone)) {
      return { ok: false, error: "The WhatsApp number in this brief code is not a valid 10-digit Indian number." };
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
      return { ok: false, error: STORAGE_ERROR };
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
    if (cloudConfigured()) return cloudCreateOrder(data);
    var orders = rawOrders();
    // Guest mode ignores any stale local account session so the contact
    // details typed in the brief form are always the ones saved.
    var user = loginEnabled ? currentUser() : null;
    var order = {
      id: newOrderId(orders),
      userId: (user && user.id) || data.userId || (loginEnabled ? "" : "guest"),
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
    if (!write(KEYS.orders, orders)) return { ok: false, error: "Storage is full/blocked — data was not saved." };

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

  /* ---------- Client ratings (submitted with reviews.js, saved on this device) ---------- */
  function listRatings() {
    var list = read(KEYS.ratings, []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) { return item && typeof item === "object"; });
  }

  function deleteRating(id) {
    var list = listRatings().filter(function (item) { return item.id !== id; });
    write(KEYS.ratings, list);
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
    loginEnabled: loginEnabled,
    cloudEnabled: cloudConfigured(),
    whenReady: whenReady,
    signup: signup,
    login: login,
    logout: logout,
    currentUser: currentUser,
    listUsers: listUsers,
    listOrders: listOrders,
    ordersForUser: ordersForUser,
    listMyOrders: listMyOrders,
    requestPasswordReset: cloudRequestPasswordReset,
    completePasswordReset: cloudCompletePasswordReset,
    resendConfirmation: cloudResendConfirmation,
    isRecovery: function () { return !!cloud.recovery; },
    recoveryError: function () { return cloud.recoveryError || ""; },
    encodeBrief: encodeBrief,
    decodeBrief: decodeBrief,
    importOrder: importOrder,
    resetPassword: resetPassword,
    createOrder: createOrder,
    updateOrder: updateOrder,
    deleteOrder: deleteOrder,
    orderStatusLabel: orderStatusLabel,
    listRatings: listRatings,
    deleteRating: deleteRating,
    downloadCSV: downloadCSV,
    adminUnlocked: adminUnlocked,
    adminLogin: adminLogin,
    adminLogout: adminLogout
  };
})();
