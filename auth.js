/* ============================================================
   THEROOTX STUDIO — AUTH PAGE LOGIC
   Login / Signup / Password reset + safe "next" redirect
   ============================================================ */
(function () {
  "use strict";

  var Store = window.TherootxStore;
  var $ = function (sel) { return document.querySelector(sel); };
  var params = new URLSearchParams(window.location.search);
  var mode = params.get("mode") === "signup" ? "signup" : "login";
  var resetOpen = false;
  var next = sanitizeNext(params.get("next"));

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
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, 3600);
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
    if (!form) return;
    var wraps = form.querySelectorAll(".field.has-error");
    for (var i = 0; i < wraps.length; i++) wraps[i].classList.remove("has-error");
    var inputs = form.querySelectorAll("[aria-invalid]");
    for (var j = 0; j < inputs.length; j++) inputs[j].removeAttribute("aria-invalid");
    var errs = form.querySelectorAll(".field-error");
    for (var k = 0; k < errs.length; k++) errs[k].textContent = "";
    var termsErr = $("#errTerms");
    if (termsErr) termsErr.textContent = "";
    if (form === loginForm) clearBanner();
  }
  function focusInvalid(form) {
    var bad = form.querySelector(".field.has-error .input");
    if (bad) bad.focus();
  }

  /* ---------- Forms & tabs ---------- */
  var loginForm = $("#loginForm");
  var signupForm = $("#signupForm");
  var resetForm = $("#resetForm");
  var tabLogin = $("#tabLogin");
  var tabSignup = $("#tabSignup");

  function updateTitle() {
    var text;
    if (resetOpen) {
      text = "Reset password — Therootx Studio";
    } else if (mode === "signup") {
      text = "Create free account — Therootx Studio";
    } else {
      text = "Log in — Therootx Studio";
    }
    document.title = text;
  }

  function setMode(newMode, updateUrl) {
    mode = newMode === "signup" ? "signup" : "login";
    resetOpen = false;
    var isSignup = mode === "signup";
    tabLogin.classList.toggle("is-active", !isSignup);
    tabSignup.classList.toggle("is-active", isSignup);
    tabLogin.setAttribute("aria-selected", String(!isSignup));
    tabSignup.setAttribute("aria-selected", String(isSignup));
    loginForm.hidden = isSignup;
    signupForm.hidden = !isSignup;
    resetForm.hidden = true;
    updateTitle();
    ["#loginForm", "#signupForm", "#resetForm"].forEach(function (s) { clearFormErrors($(s)); });
    if (updateUrl && window.history && history.replaceState) {
      var url = new URL(window.location.href);
      if (isSignup) url.searchParams.set("mode", "signup");
      else url.searchParams.delete("mode");
      try { history.replaceState(null, "", url.pathname + url.search + url.hash); } catch (e) {}
    }
  }

  function openReset() {
    resetOpen = true;
    loginForm.hidden = true;
    signupForm.hidden = true;
    resetForm.hidden = false;
    tabLogin.classList.remove("is-active");
    tabSignup.classList.remove("is-active");
    tabLogin.setAttribute("aria-selected", "false");
    tabSignup.setAttribute("aria-selected", "false");
    ["#loginForm", "#signupForm", "#resetForm"].forEach(function (s) { clearFormErrors($(s)); });
    updateTitle();

    // Pre-fill from whatever the user already typed as login identifier.
    var loginId = ($("#loginId").value || "").trim();
    if (loginId && !$("#resetEmail").value && !$("#resetPhone").value) {
      if (loginId.indexOf("@") !== -1) $("#resetEmail").value = loginId;
      else {
        var d = Store.digitsOnly(loginId).replace(/^91(?=\d{10}$)/, "").replace(/^0(?=\d{10}$)/, "");
        if (d.length === 10) $("#resetPhone").value = d.slice(0, 5) + " " + d.slice(5);
      }
    }
    var target = loginId && loginId.indexOf("@") === -1 && !$("#resetEmail").value ? $("#resetEmail") : ($("#resetEmail").value ? $("#resetPhone") : $("#resetEmail"));
    if (target) target.focus();
  }

  tabLogin.addEventListener("click", function () { setMode("login", true); });
  tabSignup.addEventListener("click", function () { setMode("signup", true); });
  Array.prototype.forEach.call(document.querySelectorAll("[data-mode-link]"), function (btn) {
    btn.addEventListener("click", function () { setMode(btn.getAttribute("data-mode-link"), true); });
  });

  /* ---------- Next chip + logged-in banner ---------- */
  function refreshSessionUI() {
    var user = null;
    try { user = Store.currentUser(); } catch (e) {}

    var chip = $("#nextChip");
    var txt = $("#nextChipText");
    if (chip && txt) {
      if (next !== "dashboard.html") {
        txt.textContent = next.indexOf("demo=") !== -1
          ? "After login/signup, your chosen demo will be pre-selected in the brief."
          : "After login/signup, your project dashboard will open.";
        chip.hidden = false;
      } else {
        chip.hidden = true;
      }
    }

    if (user) {
      var banner = $("#loggedBanner");
      var btext = $("#loggedBannerText");
      var cont = $("#loggedContinue");
      if (banner && btext && cont) {
        btext.textContent = "You're already logged in as " + user.name + ".";
        cont.href = next;
        cont.textContent = "Continue →";
        if (!$("#loggedLogout")) {
          var out = document.createElement("button");
          out.type = "button";
          out.id = "loggedLogout";
          out.className = "link-quiet";
          out.style.whiteSpace = "nowrap";
          out.addEventListener("click", function () {
            Store.logout();
            banner.hidden = true;
            toast("Logged out. You can log in with another account now.");
          });
          banner.appendChild(out);
        }
        var logoutBtn = $("#loggedLogout");
        if (logoutBtn) logoutBtn.textContent = "Logout";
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
      btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
  });

  /* ---------- Password strength ---------- */
  var suPass = $("#suPass");
  var meterBars = document.querySelectorAll("#passMeter i");
  var meterLabel = document.querySelector("#passMeter span");

  function updateMeter() {
    if (!suPass) return;
    var v = suPass.value || "";
    var score = 0;
    if (v.length >= 6) score++;
    if (v.length >= 10) score++;
    if (/[A-Z]/.test(v) && /[a-z]/.test(v)) score++;
    if (/\d/.test(v) || /[^A-Za-z0-9]/.test(v)) score++;
    if (!v) score = 0;
    for (var i = 0; i < meterBars.length; i++) meterBars[i].classList.toggle("is-on", i < score);
    var labels = ["Password strength", "Very weak", "Okay", "Good", "Strong 💪"];
    if (meterLabel) meterLabel.textContent = labels[score] || labels[0];
  }
  if (suPass) suPass.addEventListener("input", function () {
    updateMeter();
    clearError("fieldPass", "errPass");
  });

  /* ---------- Phone formatting ---------- */
  function bindPhoneFormat(el, fieldId, errId) {
    if (!el) return;
    el.addEventListener("input", function () {
      var d = el.value.replace(/\D/g, "");
      if (d.length > 10 && d.indexOf("91") === 0) d = d.slice(2);
      if (d.length > 10 && d.charAt(0) === "0") d = d.slice(1);
      d = d.slice(0, 10);
      var out = d.length > 5 ? d.slice(0, 5) + " " + d.slice(5) : d;
      el.value = out;
      if (fieldId && errId) clearError(fieldId, errId);
    });
  }
  var suPhone = $("#suPhone");
  bindPhoneFormat(suPhone, "fieldPhone", "errPhone");
  bindPhoneFormat($("#resetPhone"), "fieldResetPhone", "errResetPhone");

  /* ---------- Login ---------- */
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors(loginForm);

    var identifier = $("#loginId").value.trim();
    var password = $("#loginPass").value;
    var ok = true;

    if (!identifier) {
      setError("fieldLoginId", "errLoginId", "Enter your email or WhatsApp number.");
      ok = false;
    }
    if (!password) {
      setError("fieldLoginPass", "errLoginPass", "Enter your password.");
      ok = false;
    }
    if (!ok) return focusInvalid(loginForm);

    var res;
    try {
      res = Store.login(identifier, password);
    } catch (err) {
      showBanner("Something went wrong: " + (err && err.message ? err.message : "please try again."));
      return;
    }

    if (!res.ok) {
      if (res.field === "identifier") setError("fieldLoginId", "errLoginId", res.error);
      else if (res.field === "password") setError("fieldLoginPass", "errLoginPass", res.error);
      else showBanner(res.error || "Could not log in.");
      return focusInvalid(loginForm);
    }

    var btn = loginForm.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = "Logging in…"; }
    try { sessionStorage.setItem("therootx_flash", "Welcome back, " + res.user.name.split(" ")[0] + "! 👋"); } catch (err2) {}
    window.location.href = next;
  });

  $("#forgotBtn").addEventListener("click", openReset);
  $("#resetBack").addEventListener("click", function () {
    setMode("login", true);
    var id = $("#loginId");
    if (id) id.focus();
  });

  /* ---------- Password reset ---------- */
  resetForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors(resetForm);
    clearBanner();

    var email = $("#resetEmail").value.trim();
    var phone = Store.normalizePhone($("#resetPhone").value);
    var pass = $("#resetPass").value;
    var confirm = $("#resetConfirm").value;
    var ok = true;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("fieldResetEmail", "errResetEmail", email ? "Enter a valid email address." : "Enter the email you signed up with.");
      ok = false;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("fieldResetPhone", "errResetPhone", "Enter the 10-digit WhatsApp number linked to your account.");
      ok = false;
    }
    if (pass.length < 6) {
      setError("fieldResetPass", "errResetPass", "New password must be at least 6 characters.");
      ok = false;
    }
    if (confirm !== pass || !confirm) {
      setError("fieldResetConfirm", "errResetConfirm", "Both passwords do not match.");
      ok = false;
    }
    if (!ok) {
      var firstBad = resetForm.querySelector(".field.has-error .input");
      if (firstBad) firstBad.focus();
      return;
    }

    var res;
    try {
      res = Store.resetPassword({ email: email, phone: phone, password: pass });
    } catch (err) {
      showBanner("Something went wrong: " + (err && err.message ? err.message : "please try again."));
      return;
    }

    if (!res.ok) {
      if (res.field === "email") setError("fieldResetEmail", "errResetEmail", res.error);
      else if (res.field === "phone") setError("fieldResetPhone", "errResetPhone", res.error);
      else if (res.field === "password") setError("fieldResetPass", "errResetPass", res.error);
      else showBanner(res.error || "Could not reset the password.");
      var bad = resetForm.querySelector(".field.has-error .input");
      if (bad) bad.focus();
      return;
    }

    resetForm.reset();
    setMode("login", true);
    $("#loginId").value = email;
    $("#loginPass").value = "";
    toast("Password updated — log in with your new password.");
    $("#loginPass").focus();
  });

  /* ---------- Signup ---------- */
  signupForm.addEventListener("submit", function (e) {
    e.preventDefault();
    clearFormErrors(signupForm);
    clearBanner();

    var name = $("#suName").value.trim();
    var phone = Store.normalizePhone(suPhone.value);
    var email = $("#suEmail").value.trim();
    var pass = suPass.value;
    var confirm = $("#suConfirm").value;
    var terms = $("#suTerms").checked;
    var ok = true;

    if (name.length < 2) { setError("fieldName", "errName", "Please enter your full name (at least 2 letters)."); ok = false; }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setError("fieldPhone", "errPhone", suPhone.value ? "Enter a valid 10-digit WhatsApp number (starts with 6–9)." : "Enter your WhatsApp number.");
      ok = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError("fieldEmail", "errEmail", email ? "Enter a valid email address." : "Enter your email.");
      ok = false;
    }
    if (pass.length < 6) { setError("fieldPass", "errPass", "Password must be at least 6 characters."); ok = false; }
    if (confirm !== pass || !confirm) { setError("fieldConfirm", "errConfirm", "Both passwords do not match."); ok = false; }
    if (!terms) { $("#errTerms").textContent = "Please accept the terms to continue."; ok = false; }
    if (!ok) {
      var bad = signupForm.querySelector(".field.has-error .input");
      if (bad) bad.focus(); else $("#suTerms").focus();
      return;
    }

    var res;
    try {
      res = Store.signup({ name: name, phone: phone, email: email, password: pass });
    } catch (err) {
      showBanner("Something went wrong: " + (err && err.message ? err.message : "please try again."));
      return;
    }

    if (!res.ok) {
      if (res.field === "name") setError("fieldName", "errName", res.error);
      else if (res.field === "phone") setError("fieldPhone", "errPhone", res.error);
      else if (res.field === "email") setError("fieldEmail", "errEmail", res.error);
      else if (res.field === "password") setError("fieldPass", "errPass", res.error);
      else showBanner(res.error || "Could not create the account.");
      return focusInvalid(signupForm);
    }

    var btn = signupForm.querySelector('button[type="submit"]');
    if (btn) { btn.disabled = true; btn.textContent = "Creating account…"; }
    try {
      sessionStorage.setItem("therootx_flash", "Account created, " + res.user.name.split(" ")[0] + "! Now send your project brief. 🎉");
    } catch (err3) {}
    window.location.href = next;
  });

  /* ---------- Clear error on typing ---------- */
  [
    ["#loginId", "fieldLoginId", "errLoginId"],
    ["#loginPass", "fieldLoginPass", "errLoginPass"],
    ["#suName", "fieldName", "errName"],
    ["#suEmail", "fieldEmail", "errEmail"],
    ["#suConfirm", "fieldConfirm", "errConfirm"],
    ["#resetEmail", "fieldResetEmail", "errResetEmail"],
    ["#resetPass", "fieldResetPass", "errResetPass"],
    ["#resetConfirm", "fieldResetConfirm", "errResetConfirm"]
  ].forEach(function (row) {
    var el = $(row[0]);
    if (el) el.addEventListener("input", function () { clearError(row[1], row[2]); });
  });
  $("#suTerms").addEventListener("change", function () { $("#errTerms").textContent = ""; });

  /* ---------- Boot ---------- */
  var yearEl = $("#authYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  setMode(mode, false);
  refreshSessionUI();
})();
