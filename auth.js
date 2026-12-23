/* ============================================================
   THEROOTX STUDIO — AUTH PAGE LOGIC
   Login / Signup + safe "next" redirect
   ============================================================ */
(function () {
  "use strict";

  var Store = window.TherootxStore;
  var $ = function (sel) { return document.querySelector(sel); };

  var params = new URLSearchParams(window.location.search);
  var mode = params.get("mode") === "signup" ? "signup" : "login";
  var next = sanitizeNext(params.get("next"));

  // Referral link (?ref=CODE) — friend ke signup par referrer ka code yaad rakho.
  // 200 Therootx Coins referrer ko tab milte hain jab ye friend website brief/order submit kare.
  var refFromUrl = params.get("ref");
  if (refFromUrl && Store && Store.rememberRef) {
    try { Store.rememberRef(refFromUrl); } catch (e) {}
  }

  function sanitizeNext(raw) {
    var fallback = "dashboard.html";
    if (!raw) return fallback;
    var val = String(raw).trim();
    if (!val || val.indexOf("//") !== -1 || /^[a-z]+:/i.test(val)) return fallback;
    if (!/^(dashboard\.html|admin\.html|demos\/|index\.html)/.test(val)) return fallback;
    return val;
  }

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

  /* ---------- Banners ---------- */
  function showBanner(text) {
    var b = $("#formBanner");
    $("#formBannerText").textContent = text;
    b.hidden = false;
  }
  function clearBanner() {
    $("#formBanner").hidden = true;
  }

  /* ---------- Field errors ---------- */
  function setError(fieldWrapId, errorId, message) {
    var wrap = document.getElementById(fieldWrapId);
    if (wrap) {
      wrap.classList.add("has-error");
      var input = wrap.querySelector(".input");
      if (input) input.setAttribute("aria-invalid", "true");
    }
    var err = document.getElementById(errorId);
    if (err) err.textContent = message;
  }
  function clearError(fieldWrapId, errorId) {
    var wrap = document.getElementById(fieldWrapId);
    if (wrap) {
      wrap.classList.remove("has-error");
      var input = wrap.querySelector(".input");
      if (input) input.removeAttribute("aria-invalid");
    }
    var err = document.getElementById(errorId);
    if (err) err.textContent = "";
  }
  function clearFormErrors(form) {
    var wraps = form.querySelectorAll(".field.has-error");
    for (var i = 0; i < wraps.length; i++) wraps[i].classList.remove("has-error");
    var inputs = form.querySelectorAll("[aria-invalid]");
    for (var j = 0; j < inputs.length; j++) inputs[j].removeAttribute("aria-invalid");
    var errs = form.querySelectorAll(".field-error");
    for (var k = 0; k < errs.length; k++) errs[k].textContent = "";
    var termsErr = $("#errTerms");
    if (termsErr) termsErr.textContent = "";
    clearBanner();
  }
  function focusInvalid(form) {
    var bad = form.querySelector(".field.has-error .input");
    if (bad) bad.focus();
  }

  /* ---------- Tabs ---------- */
  var loginForm = $("#loginForm");
  var signupForm = $("#signupForm");
  var tabLogin = $("#tabLogin");
  var tabSignup = $("#tabSignup");

  function setMode(newMode, updateUrl) {
    mode = newMode === "signup" ? "signup" : "login";
    var isSignup = mode === "signup";
    tabLogin.classList.toggle("is-active", !isSignup);
    tabSignup.classList.toggle("is-active", isSignup);
    tabLogin.setAttribute("aria-selected", String(!isSignup));
    tabSignup.setAttribute("aria-selected", String(isSignup));
    loginForm.hidden = isSignup;
    signupForm.hidden = !isSignup;
    document.title = (isSignup ? "Free account banao" : "Log in") + " — Therootx Studio";
    ["#loginForm", "#signupForm"].forEach(function (s) { clearFormErrors($(s)); });
    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      if (isSignup) url.searchParams.set("mode", "signup");
      else url.searchParams.delete("mode");
      try { history.replaceState(null, "", url.pathname + url.search + url.hash); } catch (e) {}
    }
  }

  tabLogin.addEventListener("click", function () { setMode("login", true); });
  tabSignup.addEventListener("click", function () { setMode("signup", true); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-mode-link]"), function (btn) {
    btn.addEventListener("click", function () { setMode(btn.getAttribute("data-mode-link"), true); });
  });

  /* ---------- Next chip + logged-in banner ---------- */
  function initNextAndSession() {
    var user = null;
    try { user = Store.currentUser(); } catch (e) {}

    if (next !== "dashboard.html") {
      var chip = $("#nextChip");
      var txt = $("#nextChipText");
      if (chip && txt) {
        txt.textContent = next.indexOf("demo=") !== -1
          ? "Login/register ke baad aapka chuna hua demo brief me pehle se selected milega."
          : "Login/register ke baad aapka project dashboard khulega.";
        chip.hidden = false;
      }
    }

    if (user) {
      var banner = $("#loggedBanner");
      var btext = $("#loggedBannerText");
      var cont = $("#loggedContinue");
      if (banner && btext && cont) {
        btext.textContent = "Aap " + user.name + " ke roop me pehle se logged in hain.";
        cont.href = next;
        cont.textContent = "Continue →";
        if (!$("#loggedLogout")) {
          var out = document.createElement("button");
          out.type = "button";
          out.id = "loggedLogout";
          out.className = "link-quiet";
          out.style.whiteSpace = "nowrap";
          out.textContent = "Logout";
          out.addEventListener("click", function () {
            Store.logout();
            banner.hidden = true;
            toast("Logout ho gaya. Ab dusre account se login kar sakte ho.");
          });
          banner.appendChild(out);
        }
        banner.hidden = false;
      }
    }
  }

  /* ---------- Password show/hide ---------- */
  Array.prototype.forEach.call(document.querySelectorAll("[data-toggle-pass]"), function (btn) {
    btn.addEventListener("click", function () {
      var input = document.getElementById(btn.getAttribute("data-toggle-pass"));
      if (!input) return;
      var show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.setAttribute("aria-label", show ? "Password chhupao" : "Password dikhao");
    });
  });

  /* ---------- Password strength ---------- */
  var suPass = $("#suPass");
  var meterBars = document.querySelectorAll("#passMeter i");
  var meterLabel = document.querySelector("#passMeter span");

  function updateMeter() {
    var v = suPass.value || "";
    var score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 10) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/\d/.test(v) || /[^A-Za-z0-9]/.test(v)) score++;
    if (!v) score = 0;
    for (var i = 0; i < meterBars.length; i++) meterBars[i].classList.toggle("is-on", i < score);
    var labels = ["Password strength", "Bahut kamzor", "Theek hai", "Achha", "Mazboot 💪"];
    if (meterLabel) meterLabel.textContent = labels[score] || labels[0];
  }
  if (suPass) suPass.addEventListener("input", function () {
    updateMeter();
    clearError("fieldPass", "errPass");
  });

  /* ---------- Phone formatting ---------- */
  var suPhone = $("#suPhone");
  if (suPhone) {
    suPhone.addEventListener("input", function () {
      var d = suPhone.value.replace(/\D/g, "");
      if (d.length > 10 && d.indexOf("91") === 0) d = d.slice(2);
      if (d.length > 10 && d.charAt(0) === "0") d = d.slice(1);
      d = d.slice(0, 10);
      var out = d.length > 5 ? d.slice(0, 5) + " " + d.slice(5) : d;
      suPhone.value = out;
      clearError("fieldPhone", "errPhone");
    });
  }

  /* ---------- Login ---------- */
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors(loginForm);

    var identifier = $("#loginId").value.trim();
    var password = $("#loginPass").value;
    var ok = true;

    if (!identifier) {
      setError("fieldLoginId", "errLoginId", "Email ya WhatsApp number daalein.");
      ok = false;
    }
    if (!password) {
      setError("fieldLoginPass", "errLoginPass", "Password daalein.");
      ok = false;
    }
    if (!ok) return focusInvalid(loginForm);

    var res;
    try {
      res = Store.login(identifier, password);
    } catch (err) {
      showBanner("Kuch technical dikkat aayi: " + (err && err.message ? err.message : "dobara try karein."));
      return;
    }

    if (!res.ok) {
      if (res.field === "identifier") setError("fieldLoginId", "errLoginId", res.error);
      else if (res.field === "password") setError("fieldLoginPass", "errLoginPass", res.error);
      else showBanner(res.error || "Login nahi ho paya.");
      return focusInvalid(loginForm);
    }

    var btn = loginForm.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = "Login ho raha hai…"; }
    try { sessionStorage.setItem("therootx_flash", "Welcome back, " + res.user.name.split(" ")[0] + "! 👋"); } catch (err2) {}
    window.location.href = next;
  });

  $("#forgotBtn").addEventListener("click", function () {
    toast("Abhi password reset automatic nahi hai — naya account bana lo ya WhatsApp par humse baat karo.");
  });

  /* ---------- Signup ---------- */
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors(signupForm);

    var name = $("#suName").value.trim();
    var phone = Store.normalizePhone(suPhone.value);
    var email = $("#suEmail").value.trim();
    var pass = suPass.value;
    var confirm = $("#suConfirm").value;
    var terms = $("#suTerms").checked;
    var ok = true;

    if (name.length < 2) { setError("fieldName", "errName", "Poora naam likhein (kam se kam 2 letters)."); ok = false; }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("fieldPhone", "errPhone", suPhone.value ? "10-digit ka sahi WhatsApp number daalein (6–9 se shuru)." : "WhatsApp number daalein.");
      ok = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("fieldEmail", "errEmail", email ? "Sahi email address daalein." : "Email daalein.");
      ok = false;
    }
    if (pass.length < 6) { setError("fieldPass", "errPass", "Password kam se kam 6 characters ka rakhein."); ok = false; }
    if (confirm !== pass || !confirm) { setError("fieldConfirm", "errConfirm", "Dono passwords match nahi kar rahe."); ok = false; }
    if (!terms) { $("#errTerms").textContent = "Aage badhne ke liye terms accept karein."; ok = false; }
    if (!ok) {
      var bad = signupForm.querySelector(".field.has-error .input");
      if (bad) bad.focus(); else $("#suTerms").focus();
      return;
    }

    var res;
    try {
      res = Store.signup({ name: name, phone: phone, email: email, password: pass, ref: Store.pendingRef ? Store.pendingRef() : "" });
    } catch (err) {
      showBanner("Kuch technical dikkat aayi: " + (err && err.message ? err.message : "dobara try karein."));
      return;
    }

    if (!res.ok) {
      if (res.field === "name") setError("fieldName", "errName", res.error);
      else if (res.field === "phone") setError("fieldPhone", "errPhone", res.error);
      else if (res.field === "email") setError("fieldEmail", "errEmail", res.error);
      else if (res.field === "password") setError("fieldPass", "errPass", res.error);
      else showBanner(res.error || "Account nahi ban paya.");
      return focusInvalid(signupForm);
    }

    var btn = signupForm.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = "Account ban raha hai…"; }
    try {
      sessionStorage.setItem("therootx_flash", "Account ban gaya, " + res.user.name.split(" ")[0] + "! Ab apna project brief bhejo. 🎉");
    } catch (err3) {}
    window.location.href = next;
  });

  /* ---------- Clear error on typing ---------- */
  [
    ["#loginId", "fieldLoginId", "errLoginId"],
    ["#loginPass", "fieldLoginPass", "errLoginPass"],
    ["#suName", "fieldName", "errName"],
    ["#suEmail", "fieldEmail", "errEmail"],
    ["#suConfirm", "fieldConfirm", "errConfirm"]
  ].forEach(function (row) {
    var el = $(row[0]);
    if (el) el.addEventListener("input", function () { clearError(row[1], row[2]); });
  });
  $("#suTerms").addEventListener("change", function () { $("#errTerms").textContent = ""; });

  /* ---------- Boot ---------- */
  var yearEl = $("#authYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  setMode(mode, false);
  initNextAndSession();

  // Referral link se aaye ho? Explain karo ki 200 Coins friend ko kab milenge.
  try {
    var pendingRef = Store.pendingRef ? Store.pendingRef() : "";
    if (pendingRef) {
      var chip = $("#nextChip");
      var txt = $("#nextChipText");
      if (chip && txt) {
        var prefix = next !== "dashboard.html" ? txt.textContent + " " : "";
        txt.textContent = prefix + "Aap referral link (" + pendingRef + ") se aaye ho — aapke friend ko 200 Therootx Coins tab milenge jab aap pehla project brief / website order submit karoge (sirf signup par nahi).";
        chip.hidden = false;
      }
    }
  } catch (e2) {}
})();
