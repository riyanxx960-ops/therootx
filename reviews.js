/* ============================================================
   THEROOTX STUDIO — CLIENT RATINGS & REVIEWS (shared)
   ------------------------------------------------------------
   Used by index.html and home.html. No dependencies.
   - Published reviews come ONLY from config.js -> reviews[].
     They must be real, verified client reviews. Nothing is
     invented or rendered from hardcoded samples.
   - New ratings are validated, saved in this browser
     (localStorage key: therootx_ratings_v1), sent to Therootx
     on WhatsApp (pre-filled) and optionally by Formspree email
     when config.js -> formEndpoint is set.
   - A submitted rating is NOT auto-published. The owner verifies
     it and adds it to reviews[] in config.js.
   ============================================================ */
(function () {
  "use strict";

  var STORAGE_KEY = "therootx_ratings_v1";
  var MAX_STORED = 50;
  var MAX_TEXT = 600;
  var MIN_TEXT = 15;
  var PROJECTS = ["Launch", "Growth", "E-com Setup", "Animation Pack", "Care Plan", "Other / not sure"];
  var STAR_WORDS = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Very good", 5: "Excellent" };
  var AVATAR_TONES = ["lime", "purple", "coral", "sun"];
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function config() {
    return window.THEROOTX_CONFIG || {};
  }

  /* ---------- Small helpers ---------- */
  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function clean(value, max) {
    var s = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
    return max ? s.slice(0, max) : s;
  }

  function cleanMultiline(value, max) {
    var s = String(value == null ? "" : value)
      .replace(/\r\n?/g, "\n")
      .replace(/[ \t]+\n/g, "\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
    return max ? s.slice(0, max) : s;
  }

  function initials(name) {
    var parts = clean(name, 80).split(" ").filter(Boolean);
    if (!parts.length) return "★";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function waNumber() {
    return String(config().whatsapp || "").replace(/\D/g, "");
  }

  function waLink(text) {
    var n = waNumber();
    return n ? "https://wa.me/" + n + "?text=" + encodeURIComponent(text || "") : "";
  }

  /* ---------- Published reviews (config.js -> reviews) ---------- */
  function normalizePublished(raw) {
    if (!raw || typeof raw !== "object") return null;
    var rating = Number(raw.rating);
    if (!isFinite(rating) || Math.floor(rating) !== rating || rating < 1 || rating > 5) return null;
    var name = clean(raw.name, 60);
    var text = cleanMultiline(raw.text, 700);
    if (!name || text.length < 5) return null;
    return {
      name: name,
      business: clean(raw.business, 90),
      city: clean(raw.city, 60),
      rating: rating,
      project: clean(raw.project, 40),
      date: clean(raw.date, 24),
      text: text
    };
  }

  function getPublished() {
    var raw = config().reviews;
    if (!Array.isArray(raw)) return [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var item = normalizePublished(raw[i]);
      if (item) out.push(item);
    }
    return out;
  }

  function computeStats(list) {
    var buckets = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    var sum = 0;
    for (var i = 0; i < list.length; i++) {
      buckets[list[i].rating]++;
      sum += list[i].rating;
    }
    return {
      count: list.length,
      avg: list.length ? sum / list.length : 0,
      buckets: buckets
    };
  }

  function formatDate(value) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value || "");
    if (!m) return clean(value, 24);
    var monthIndex = Number(m[2]) - 1;
    if (monthIndex < 0 || monthIndex > 11) return clean(value, 24);
    return Number(m[3]) + " " + MONTHS[monthIndex] + " " + m[1];
  }

  function starsHTML(rating, label) {
    var on = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
    var html = '<span class="txr-stars" role="img" aria-label="' + esc(label || (on + " out of 5 stars")) + '">';
    for (var i = 1; i <= 5; i++) {
      html += '<span class="txr-st' + (i <= on ? " is-on" : "") + '" aria-hidden="true">★</span>';
    }
    return html + "</span>";
  }

  /* ---------- Markup: summary (left) ---------- */
  function summaryHTML(list, stats) {
    var has = stats.count > 0;
    var score = has
      ? '<div class="txr-score"><span class="txr-score-num">' + stats.avg.toFixed(1) + '</span><span class="txr-score-den">/5</span></div>'
      : '<div class="txr-score is-empty"><span class="txr-score-new">New</span></div>';
    var sub = has
      ? '<p class="txr-count">Based on <b>' + stats.count + '</b> published client review' + (stats.count === 1 ? "" : "s") + '.</p>'
      : '<p class="txr-count"><b>No published reviews yet.</b> Be the first to rate.</p>';

    var body = "";
    if (has) {
      var bars = "";
      for (var r = 5; r >= 1; r--) {
        var n = stats.buckets[r];
        var pct = Math.round((n / stats.count) * 100);
        bars +=
          '<div class="txr-bar-row">' +
            '<span class="txr-bar-label" aria-hidden="true">' + r + ' <i>★</i></span>' +
            '<span class="txr-bar-track" aria-hidden="true"><span class="txr-bar-fill" style="width:' + pct + '%"></span></span>' +
            '<span class="txr-bar-count" aria-hidden="true">' + n + '</span>' +
          '</div>';
      }
      body = '<div class="txr-bars" aria-label="Rating breakdown">' + bars + "</div>";
    } else {
      body =
        '<div class="txr-empty-note">' +
          '<span class="txr-empty-mark" aria-hidden="true">★</span>' +
          '<p><b>No ratings yet — and that\'s okay.</b> We only show reviews from real completed projects, so nothing appears here until a client shares one.</p>' +
        '</div>';
    }

    return (
      '<aside class="txr-summary" aria-label="Client rating summary">' +
        '<div class="txr-summary-top">' +
          '<p class="txr-tag">Client rating</p>' +
          '<span class="txr-verified"><span aria-hidden="true">✓</span> Verified clients</span>' +
        '</div>' +
        '<div class="txr-score-row">' +
          score +
          '<div class="txr-score-side">' +
            starsHTML(has ? stats.avg : 0, has ? ("Average rating " + stats.avg.toFixed(1) + " out of 5") : "No published ratings yet") +
            sub +
          '</div>' +
        '</div>' +
        body +
        '<p class="txr-honest"><span class="txr-honest-mark" aria-hidden="true">✓</span><span><b>Honest by design.</b> Every review is checked against a real project before it is published. No fake stars, ever.</span></p>' +
      '</aside>'
    );
  }

  /* ---------- Markup: form (right) ---------- */
  function starPickerHTML() {
    var out = "";
    for (var v = 1; v <= 5; v++) {
      out +=
        '<label class="txr-pick-opt" data-value="' + v + '">' +
          '<input type="radio" name="txrRating" value="' + v + '" aria-label="' + v + ' star' + (v === 1 ? "" : "s") + ' — ' + STAR_WORDS[v] + '">' +
          '<span class="txr-pick-star" aria-hidden="true">★</span>' +
        '</label>';
    }
    return out;
  }

  function projectOptionsHTML() {
    var out = '<option value="">Select a service (optional)</option>';
    for (var i = 0; i < PROJECTS.length; i++) {
      out += '<option value="' + esc(PROJECTS[i]) + '">' + esc(PROJECTS[i]) + "</option>";
    }
    return out;
  }

  function formHTML() {
    return (
      '<div class="txr-form-card">' +
        '<form class="txr-form" id="txrForm" novalidate>' +
          '<div class="txr-form-head">' +
            '<p class="txr-tag">Worked with Therootx?</p>' +
            '<h3>Rate your <em>experience.</em></h3>' +
            '<p>Share an honest rating. Send it to our team on WhatsApp — after we verify it against a real project, it can appear right here on the site.</p>' +
          '</div>' +

          '<fieldset class="txr-field txr-field-stars">' +
            '<legend id="txrRatingLegend">Your rating <span class="txr-req" aria-hidden="true">*</span></legend>' +
            '<div class="txr-star-picker" id="txrStarPicker" aria-describedby="txrStarLabel txrRatingErr">' + starPickerHTML() + "</div>" +
            '<p class="txr-star-label" id="txrStarLabel" aria-live="polite">Tap a star to rate</p>' +
            '<p class="txr-err" id="txrRatingErr" role="alert"></p>' +
          '</fieldset>' +

          '<div class="txr-fields-2">' +
            '<div class="txr-field">' +
              '<label for="txrName">Your name <span class="txr-req" aria-hidden="true">*</span></label>' +
              '<input class="txr-input" type="text" id="txrName" name="name" maxlength="60" autocomplete="name" placeholder="e.g. Priya Sharma" aria-describedby="txrNameErr" />' +
              '<p class="txr-err" id="txrNameErr" role="alert"></p>' +
            '</div>' +
            '<div class="txr-field">' +
              '<label for="txrBusiness">Business / role <span class="txr-opt">optional</span></label>' +
              '<input class="txr-input" type="text" id="txrBusiness" name="business" maxlength="80" autocomplete="organization" placeholder="e.g. Glow Room, Owner" />' +
            '</div>' +
          '</div>' +

          '<div class="txr-fields-2">' +
            '<div class="txr-field">' +
              '<label for="txrCity">City <span class="txr-opt">optional</span></label>' +
              '<input class="txr-input" type="text" id="txrCity" name="city" maxlength="50" autocomplete="address-level2" placeholder="e.g. Patna" />' +
            '</div>' +
            '<div class="txr-field">' +
              '<label for="txrProject">What did we build? <span class="txr-opt">optional</span></label>' +
              '<select class="txr-select" id="txrProject" name="project">' + projectOptionsHTML() + "</select>" +
            '</div>' +
          '</div>' +

          '<div class="txr-field">' +
            '<label for="txrText">Your review <span class="txr-req" aria-hidden="true">*</span></label>' +
            '<textarea class="txr-textarea" id="txrText" name="review" rows="4" maxlength="' + MAX_TEXT + '" placeholder="What did you like? How was the process and the support after launch?" aria-describedby="txrTextErr txrChar"></textarea>' +
            '<div class="txr-meta"><span>At least ' + MIN_TEXT + ' characters</span><span id="txrChar">0 / ' + MAX_TEXT + '</span></div>' +
            '<p class="txr-err" id="txrTextErr" role="alert"></p>' +
          '</div>' +

          '<label class="txr-consent">' +
            '<input type="checkbox" id="txrConsent" name="consent" aria-describedby="txrConsentErr" />' +
            '<span>I confirm this is my own honest experience, and I allow Therootx to publish it on its website and social pages with the details I entered above. <a href="terms.html" target="_blank" rel="noopener">Privacy &amp; terms</a></span>' +
          '</label>' +
          '<p class="txr-err" id="txrConsentErr" role="alert"></p>' +

          '<input class="txr-hp" type="text" name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" />' +

          '<div class="txr-submit-row">' +
            '<button type="submit" class="btn btn-ink txr-submit" id="txrSubmit"><span>Submit my rating</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>' +
            '<p class="txr-privacy">No account needed. Saved in this browser and sent on WhatsApp for verification — see <a href="terms.html" target="_blank" rel="noopener">Privacy</a>.</p>' +
          '</div>' +
        '</form>' +

        '<div class="txr-success" id="txrSuccess" tabindex="-1" hidden>' +
          '<div class="txr-success-mark" aria-hidden="true">★</div>' +
          '<p class="txr-tag">Rating received</p>' +
          '<h3 id="txrSuccessTitle">Thank you — <em>rating saved.</em></h3>' +
          '<p class="txr-success-text" id="txrSuccessText"></p>' +
          '<div class="txr-success-actions">' +
            '<a class="btn btn-lime txr-wa" id="txrWa" href="#" target="_blank" rel="noopener"><span>Send on WhatsApp</span> ↗</a>' +
            '<button type="button" class="btn btn-ghost" id="txrAgain">Submit another</button>' +
          '</div>' +
          '<p class="txr-success-fine" id="txrEndpointNote" hidden></p>' +
          '<p class="txr-success-fine">Not published yet — we verify each review first. Nothing appears publicly until it is confirmed and added to the site.</p>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- Markup: published reviews ---------- */
  function reviewCardHTML(item, index) {
    var metaBits = [];
    if (item.project) metaBits.push(item.project);
    if (item.date) metaBits.push(formatDate(item.date));
    var meta = metaBits.length ? '<span class="txr-review-tag">' + esc(metaBits.join(" · ")) + "</span>" : "";
    var where = [item.business, item.city].filter(Boolean).join(" · ");
    var tone = AVATAR_TONES[index % AVATAR_TONES.length];
    return (
      '<article class="txr-review">' +
        '<div class="txr-review-top">' +
          starsHTML(item.rating, "Rated " + item.rating + " out of 5 stars") +
          '<span class="txr-review-score" aria-hidden="true">' + item.rating + '.0</span>' +
        '</div>' +
        '<p class="txr-review-text">“' + esc(item.text) + '”</p>' +
        '<footer class="txr-review-by">' +
          '<span class="txr-avatar txr-av-' + tone + '" aria-hidden="true">' + esc(initials(item.name)) + '</span>' +
          '<span class="txr-review-who"><b>' + esc(item.name) + "</b>" + (where ? "<span>" + esc(where) + "</span>" : "") + "</span>" +
          meta +
        '</footer>' +
      '</article>'
    );
  }

  function publishedHTML(list) {
    if (!list.length) return "";
    var cards = "";
    for (var i = 0; i < list.length; i++) cards += reviewCardHTML(list[i], i);
    return (
      '<div class="txr-reviews" id="txrPublished">' +
        '<div class="txr-reviews-head">' +
          '<h3>Published reviews <span id="txrPubCount">(' + list.length + ')</span></h3>' +
          '<p>Verified after delivery · shown in the order added</p>' +
        '</div>' +
        '<div class="txr-review-grid" id="txrReviewGrid">' + cards + '</div>' +
      '</div>'
    );
  }

  /* ---------- Local storage (owner admin reads the same key) ---------- */
  function readStoredRatings() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveLocalRating(record) {
    try {
      var list = readStoredRatings();
      list.unshift(record);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_STORED)));
      return true;
    } catch (e) {
      return false;
    }
  }

  /* ---------- Message + optional email copy ---------- */
  function buildMessage(record) {
    var lines = [
      "Hi Therootx! Here is my honest rating:",
      "",
      "Rating: " + record.rating + "/5 — " + STAR_WORDS[record.rating],
      "Name: " + record.name
    ];
    if (record.business) lines.push("Business / role: " + record.business);
    if (record.city) lines.push("City: " + record.city);
    if (record.project) lines.push("Service: " + record.project);
    lines.push("", "Review: " + record.text, "", "I confirm this is my own honest experience and Therootx may publish it on its website and social pages with the details I entered above.");
    return lines.join("\n");
  }

  function postToEndpoint(root, record) {
    var url = String(config().formEndpoint || "").trim();
    if (!url) return;
    var note = root.querySelector("#txrEndpointNote");
    if (note) {
      note.hidden = false;
      note.textContent = "Sending a copy by email…";
    }
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        type: "client-rating",
        rating: record.rating + "/5",
        name: record.name,
        business: record.business,
        city: record.city,
        project: record.project,
        review: record.text,
        consent: "yes",
        submittedAt: record.createdAt,
        _subject: "New client rating " + record.rating + "/5 — " + record.name
      })
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      if (note) note.textContent = "A copy was also sent to Therootx by email.";
    }).catch(function () {
      if (note) note.textContent = "Email copy could not be sent — use the WhatsApp button above.";
    });
  }

  /* ---------- Wire one root ---------- */
  function initRoot(root) {
    var published = getPublished();
    var stats = computeStats(published);
    root.innerHTML = '<div class="txr-layout">' + summaryHTML(published, stats) + formHTML() + "</div>" + publishedHTML(published);
    root.setAttribute("data-txr-ready", "true");

    var form = root.querySelector("#txrForm");
    var success = root.querySelector("#txrSuccess");
    if (!form || !success) return;

    var picker = root.querySelector("#txrStarPicker");
    var starLabel = root.querySelector("#txrStarLabel");
    var radios = Array.prototype.slice.call(root.querySelectorAll('input[name="txrRating"]'));
    var nameEl = root.querySelector("#txrName");
    var businessEl = root.querySelector("#txrBusiness");
    var cityEl = root.querySelector("#txrCity");
    var projectEl = root.querySelector("#txrProject");
    var textEl = root.querySelector("#txrText");
    var consentEl = root.querySelector("#txrConsent");
    var charEl = root.querySelector("#txrChar");
    var honeypot = root.querySelector('input[name="_gotcha"]');
    var againBtn = root.querySelector("#txrAgain");

    function selectedRating() {
      var checked = root.querySelector('input[name="txrRating"]:checked');
      return checked ? Number(checked.value) : 0;
    }

    function paintStars(value) {
      var opts = root.querySelectorAll(".txr-pick-opt");
      Array.prototype.forEach.call(opts, function (opt) {
        opt.classList.toggle("is-on", Number(opt.getAttribute("data-value")) <= value);
      });
      if (starLabel) {
        starLabel.textContent = value ? (STAR_WORDS[value] + " · " + value + " / 5") : "Tap a star to rate";
        starLabel.classList.toggle("has-value", !!value);
      }
    }

    function setErr(id, msg) {
      var el = root.querySelector("#" + id);
      if (el) el.textContent = msg || "";
    }

    function mark(el, bad) {
      if (!el) return;
      if (bad) el.setAttribute("aria-invalid", "true");
      else el.removeAttribute("aria-invalid");
    }

    function markStars(bad) {
      radios.forEach(function (r) {
        if (bad) r.setAttribute("aria-invalid", "true");
        else r.removeAttribute("aria-invalid");
      });
    }

    function clearErrors() {
      ["txrRatingErr", "txrNameErr", "txrTextErr", "txrConsentErr"].forEach(function (id) { setErr(id, ""); });
      markStars(false);
      mark(nameEl, false);
      mark(textEl, false);
      mark(consentEl, false);
    }

    function updateChar() {
      if (charEl && textEl) charEl.textContent = textEl.value.length + " / " + MAX_TEXT;
    }

    function resetForm() {
      form.reset();
      paintStars(0);
      clearErrors();
      updateChar();
      success.hidden = true;
      form.hidden = false;
      var note = root.querySelector("#txrEndpointNote");
      if (note) { note.hidden = true; note.textContent = ""; }
      var first = radios[0];
      if (first) first.focus();
    }

    /* Star picker */
    radios.forEach(function (radio) {
      var opt = radio.parentNode;
      radio.addEventListener("focus", function () { if (opt) opt.classList.add("is-focus"); });
      radio.addEventListener("blur", function () { if (opt) opt.classList.remove("is-focus"); });
      radio.addEventListener("change", function () {
        var value = selectedRating();
        paintStars(value);
        setErr("txrRatingErr", "");
        markStars(false);
      });
    });

    /* Inline error clearing + character count */
    nameEl.addEventListener("input", function () { setErr("txrNameErr", ""); mark(nameEl, false); });
    textEl.addEventListener("input", function () { setErr("txrTextErr", ""); mark(textEl, false); updateChar(); });
    consentEl.addEventListener("change", function () { setErr("txrConsentErr", ""); mark(consentEl, false); });

    /* Submit */
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      clearErrors();

      if (honeypot && honeypot.value) return; // silent spam trap

      var rating = selectedRating();
      var name = clean(nameEl.value, 60);
      var business = clean(businessEl.value, 80);
      var city = clean(cityEl.value, 50);
      var project = clean(projectEl.value, 40);
      var text = cleanMultiline(textEl.value, MAX_TEXT);

      var firstBad = null;
      var bad = false;

      if (!rating || rating < 1 || rating > 5) {
        setErr("txrRatingErr", "Please pick a star rating from 1 to 5.");
        markStars(true);
        bad = true;
        firstBad = firstBad || radios[0];
      }
      if (name.length < 2) {
        setErr("txrNameErr", "Please enter your name (at least 2 characters).");
        mark(nameEl, true);
        bad = true;
        firstBad = firstBad || nameEl;
      }
      if (text.length < MIN_TEXT) {
        setErr("txrTextErr", "Please write at least " + MIN_TEXT + " characters about your experience.");
        mark(textEl, true);
        bad = true;
        firstBad = firstBad || textEl;
      }
      if (!consentEl.checked) {
        setErr("txrConsentErr", "Please tick the consent box so we can publish your review.");
        mark(consentEl, true);
        bad = true;
        firstBad = firstBad || consentEl;
      }

      if (bad) {
        if (firstBad && firstBad.focus) firstBad.focus();
        return;
      }

      var record = {
        id: "RT-" + Date.now().toString(36).toUpperCase() + "-" + Math.random().toString(36).slice(2, 6).toUpperCase(),
        rating: rating,
        name: name,
        business: business,
        city: city,
        project: project,
        text: text,
        consent: true,
        createdAt: new Date().toISOString(),
        source: (location.pathname.split("/").pop() || "index.html")
      };
      var saved = saveLocalRating(record);

      var first = name.split(/\s+/)[0] || name;
      var successTitle = root.querySelector("#txrSuccessTitle");
      var successText = root.querySelector("#txrSuccessText");
      var waBtn = root.querySelector("#txrWa");
      var endpointNote = root.querySelector("#txrEndpointNote");

      if (successTitle) {
        successTitle.innerHTML = saved ? 'Thank you, ' + esc(first) + ' — <em>rating saved.</em>' : 'Thank you, ' + esc(first) + ' — <em>rating ready.</em>';
      }
      if (successText) {
        successText.textContent =
          "Your " + rating + "★ rating (" + STAR_WORDS[rating] + ") is " + (saved ? "saved in this browser" : "ready") +
          ". Tap the WhatsApp button below and press send so our team receives it — we verify each review, then publish it here if everything checks out.";
      }
      if (endpointNote) { endpointNote.hidden = true; endpointNote.textContent = ""; }

      var link = waLink(buildMessage(record));
      if (waBtn) {
        if (link) {
          waBtn.href = link;
          waBtn.hidden = false;
        } else {
          waBtn.hidden = true;
        }
      }

      form.hidden = true;
      success.hidden = false;
      try { success.focus({ preventScroll: true }); } catch (err) { success.focus(); }
      try { success.scrollIntoView({ block: "nearest" }); } catch (err2) {}

      postToEndpoint(root, record);
    });

    againBtn.addEventListener("click", resetForm);

    paintStars(0);
    updateChar();
  }

  function refresh() {
    var roots = document.querySelectorAll("[data-txr]");
    Array.prototype.forEach.call(roots, initRoot);
  }

  function boot() {
    refresh();
  }

  window.TherootxReviews = {
    refresh: refresh,
    getPublished: getPublished,
    storageKey: STORAGE_KEY
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
