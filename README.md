# Therootx Studio — Website + 13 Live Demos + Client Portal

This is a **100% static website** (HTML + CSS + JS, no build step). It contains 6 things in one place:

1. **Landing page** (`index.html`) — a theme-switching hero, a gallery of 13 ready demos (filters + live preview modal), process, pricing, e-com setup, a client ratings & reviews section, FAQ and a black "Open for your website project" CTA.
2. **Alternate home page** (`home.html`) — a separate, simpler studio-style home page (hero, services, 6 selected samples, pricing + e-com, process, client ratings, FAQ, CTA). Kept separate from `index.html` and linked from the landing page footer ("New home page ↗"); its nav has "Home" to return to `index.html` (front page), plus links to demos, brief form and terms.
3. **13 separate demo websites** (`demos/*.html`) — each demo has its own design, colours, fonts and content.
4. **Brief form** (`dashboard.html`) — no account needed right now: pick a demo, fill the brief and send it on WhatsApp. (Client login/signup is OFF for now via `loginEnabled: false`; `auth.html` just redirects to the brief form.)
5. **Client ratings & reviews** (`#reviews` on `index.html` and `home.html`, powered by `reviews.js` + `reviews.css`) — real, owner-verified reviews from `config.js` → `reviews`, plus a star-rating form for clients. New ratings are **never auto-published**; they reach Therootx on WhatsApp (and optional email) for verification.
6. **Admin panel** (`admin.html`) — opens with a passcode; view all briefs and clients, update status/notes, export CSV, and see local rating submissions (with a **Copy for config** helper) in the **Ratings** tab.

Everything lives inside the folder — copy `therootx/`, host it, done.

---

## 1. What's in the folder

```
therootx/
├── index.html            # Landing page
├── home.html             # Alternate separate home page (studio front door — linked as "New home page ↗" in index.html footer)
├── home.css              # Home page CSS (standalone, shares brand tokens/fonts)
├── home.js               # Home page JS (WhatsApp links from config.js, mobile menu, FAQ, reveals)
├── 404.html              # Branded "page not found" page (GitHub Pages uses it automatically)
├── terms.html            # Terms & Conditions + Privacy Policy + Cancellation/Refund + Client ratings rules (one legal page, v5, linked in every footer)
├── styles.css            # Landing page CSS
├── app.js                # Landing page JS (theme switch, gallery, modal, mobile nav)
├── reviews.css           # Shared CSS for the Client ratings & reviews section (index.html + home.html)
├── reviews.js            # Shared JS for ratings: published reviews from config.js, star form, validation, WhatsApp/email handoff
├── config.js             # ⭐ Most important file — WhatsApp number, prices, demos, published reviews, admin hash
├── store.js              # Shared store: guest briefs in localStorage; Supabase cloud login only when loginEnabled: true
├── vendor/supabase.min.js # Supabase JS SDK v2 (MIT) — lazy-loaded only when login is enabled
├── supabase/schema.sql   # Database tables + RLS + signup trigger for cloud mode (already run in Supabase)
├── SUPABASE_SETUP.md     # Supabase project details + setup/owner guide (project ready; login is OFF for now)
├── portal.css            # Shared CSS for auth + dashboard + admin
├── analytics.js          # Optional GA4 / Plausible / Search Console hook (loads nothing by default)
├── auth.html / auth.js           # Login / Signup / Password reset (off for now — auth.html redirects to dashboard.html)
├── dashboard.html / dashboard.js # Project brief form + saved briefs (guest mode: no account needed)
├── admin.html / admin.js         # Admin panel
├── favicon.svg
├── vendor/sha256.min.js  # SHA-256 library (for the admin passcode hash)
├── tools/passcode.html   # Tool to generate a new admin passcode hash
├── tools/set-domain.py   # One-command custom-domain switch (URLs + CNAME; see section 8)
├── assets/
│   ├── og-image.jpg      # Social share image (shown when the link is shared on WhatsApp)
│   └── shots/            # 13 demo thumbnails ({slug}.jpg)
├── demos/
│   ├── assets/
│   │   ├── base.css      # Small shared CSS for demo pages (reset + floating demo badge)
│   │   ├── demo.js       # Demo badge, fake demo form submit, mobile menu, year
│   │   ├── img/          # Demo photos (Unsplash, for demo use)
│   │   │   └── profiles/ # 65 stock profile placeholders ({slug}-{1..5}.jpg, Pexels, 400×400)
│   ├── cafe.html         # Brew & Co. — Café (4 live themes)
│   ├── restaurant.html   # Tadka House — Restaurant
│   ├── salon.html        # Glow Room — Salon
│   ├── gym.html          # IronPulse — Gym
│   ├── clinic.html       # CareWell Clinic — Clinic
│   ├── realestate.html   # Keynest Realty — Real Estate
│   ├── fashion.html      # Threadly — Fashion / Boutique
│   ├── travel.html       # Wanderly — Travel
│   ├── events.html       # Shubh Events — Weddings & Events
│   ├── portfolio.html    # Aarav Mehta — Personal Portfolio
│   ├── agency.html       # Pixelory — Digital Agency
│   ├── coaching.html     # BrightMinds — Coaching / Tuition
│   └── advocate.html     # Niti Legal — Law Firm / Advocate (fictional demo)
├── business-card/        # Print-ready business card (front + back, 90×54 mm, 3 mm bleed, 300 DPI, QR)
├── robots.txt            # Sitemap URL (auto-updated by tools/set-domain.py)
├── sitemap.xml           # All public URLs (auto-updated by tools/set-domain.py)
├── .nojekyll             # For GitHub Pages — do not delete
└── README.md
```

---

## 2. How to preview locally

**Easiest way (recommended):** open a terminal inside the folder and run:

```bash
cd "/Users/noxbornhurt/Documents/Default Project/therootx"
python3 -m http.server 8000
```

Then open in your browser: **http://localhost:8000**

> You can also double-click `index.html`, but `python3 -m http.server` is better — fonts, the iframe preview modal and localStorage all work cleanly.
> To test on mobile, keep your laptop and phone on the same Wi-Fi, then open `http://<laptop-local-ip>:8000` on the phone (on Mac, find the IP with `ipconfig getifaddr en0`).

If port 8000 is busy, use `8080` or `3000` instead of `8000`.

> **Live URL (GitHub Pages):** `https://riyanxx960-ops.github.io/therootx/` — the repo is public and the site is already live. When you buy a custom domain, run `python3 tools/set-domain.py yourdomain.in` to switch every URL and write `CNAME` (section 8).

---

## 3. How to open the admin panel

1. Open in your browser: `http://localhost:8000/admin.html` (live: `https://riyanxx960-ops.github.io/therootx/admin.html`).
2. The default passcode is shared with the owner separately (the literal passcode is not written in the public repo).
3. Login stays valid for 2 hours; "Lock panel" ends it immediately.

### How to change your passcode (do this)

1. Open `tools/passcode.html` in a browser.
2. Type a new passcode → click **Generate hash**.
3. Copy the 64-character hash and paste it into `config.js` under `adminPassHash: "..."`, replacing the old hash.
4. Save the file → the new passcode takes effect. (The old passcode stops working.)

> **Honest note:** This passcode is only casual access protection (the SHA-256 hash is checked in the browser). There is no sensitive server data here — briefs exist only in that browser's localStorage. Never put or ask for bank details, passwords or documents here.

---

## 4. `config.js` — what you can change

| Field | What it does |
|---|---|
| `brand`, `tagline` | Brand name / tagline |
| `whatsapp` | WhatsApp number **with country code, no `+` or spaces** (default `917828854123`). Every WhatsApp button is built from this. The number is never printed as text on public pages — contact buttons say “Chat with us” / “Chat on WhatsApp” and open the chat directly. |
| `email` | Optional. When filled, an email link appears in the footer. Leave blank to hide it. |
| `instagram` | Optional. Enter the full URL (e.g. `https://instagram.com/therootx`). When filled, an Instagram link appears in the footer. |
| `formEndpoint` | Optional. Formspree/Getform URL. When filled, brief details (with the brief code) are also emailed after submit. |
| `loginEnabled` | **`false` right now** — client login/signup is off: no login links, no auth page (it redirects to `dashboard.html`), no Supabase SDK loads, and visitors go straight to the brief form (briefs saved in this browser + sent on WhatsApp). Set `loginEnabled: true` to bring back login/signup using the Supabase project below. |
| `supabase.url` / `supabase.anonKey` | **Filled** with Therootx's Supabase project (Mumbai, free tier): project URL + **publishable** key (`sb_publishable_...`) — kept ready for later, but **inactive while `loginEnabled` is `false`** (see `SUPABASE_SETUP.md`). Never put the secret / `service_role` key here. |
| `googleSiteVerification` | Optional. The `content="..."` value from Google Search Console's "HTML tag" method. When filled, the verification meta tag is added to the landing page + terms page. |
| `analytics.ga4` / `analytics.plausibleDomain` | Optional. GA4 measurement ID (`G-...`) or Plausible domain. Blank = no analytics script loads (privacy-friendly default). |
| `adminPassHash` | SHA-256 hash of the admin passcode (see section 3 above). |
| `domainAddon` | Domain pricing note (default `"At actuals"` — no fixed domain price is shown on the site). |
| `plans` | Plan names / prices / notes — used in the dashboard and WhatsApp ticket. |
| `reviews` | Real, verified client reviews shown in the **Client ratings** section on `index.html` and `home.html`. Default is `[]` (honest “No published reviews yet” state + the rating form). Add only reviews you have verified with the client's consent — never fake reviews. Format and workflow are below. |
| `categories`, `demos` | Gallery filters and 13 demo cards. To add a new demo, add an entry here, add an `assets/shots/{slug}.jpg` thumbnail, and create `demos/{slug}.html`. |

**Pricing note:** `plans` in `config.js` (Launch ₹10,000, Growth ₹20,000, E-com Setup ₹6,999, Not sure yet) are used in the dashboard/brief. The landing page pricing grid has only **2 cards** — Launch and Growth; **E-com Setup (`₹6,999`) has its own separate section in `#ecom`** (no duplicate card in the pricing grid), and the E-com offer is also in JSON-LD, FAQ, config and the dashboard plan selector. The landing page pricing cards, FAQ answers and WhatsApp plan text are written directly in `index.html`. If you change a price, **check both places** (`config.js` + `index.html` pricing/FAQ/ecom sections + JSON-LD).

**Plan copy rules (keep everywhere — landing, terms, config, all 13 demo pages):**
- Launch delivery: **3 days after receiving content**.
- Hosting: **free hosting setup on a free-tier plan (SSL included)** — always keep the “setup on a free-tier plan” qualifier so nobody reads it as lifetime free hosting. Domain is at actual cost.
- Team / expert **profiles**: Launch includes **1 profile** and Growth includes **3 profiles** (a bio block/page for a team member or expert with name, role, qualification, experience and focus). Extra profiles are quoted separately. Demo pages preview this as 1 / 3 visible sample profile cards and do not carry their own plan-card section.
- **Add-ons (all optional, charged extra):** Animation Pack ₹7,999 and Care Plan ₹2,500/year. Optional maintenance is ₹500–1,000/month.
- **Quoted separately on request (not part of Launch, Growth or E-com Setup):** payment gateway setup (UPI & cards; international cards subject to approval — gateway fees extra), basic order & customer records in a Google Sheet, and technical / local SEO.
- **E-com Setup (`₹6,999`)**: store setup, delivery & order settings, up to 30 product listings, logo + brand kit, 3 product thumbnails, payment / UPI + WhatsApp order flow, and **seller account setup on Amazon, Flipkart & Meesho** (platform fees/commissions, if any, at actual cost). Keep those three marketplace names in the `#ecom` section, FAQ, JSON-LD, terms table and `config.js` plan note. Do **not** use the "A to Z" heading claim.
- **Team / expert profiles on every demo**: all 13 demo pages include a `.tx-profiles#profiles` section with **3 sample profiles** (large full-width square photo from `demos/assets/img/profiles/{slug}-{n}.jpg` with initials fallback, name, role, education, experience, focus) placed just before the footer, where the old demo `#website-plans` cards used to be. The plan switcher previews the plan limit: **Launch shows 1 profile, Growth 3** (`html[data-plan="launch"] .tx-prof:nth-child(n+2)` is hidden in `demos/assets/base.css`). Both versions show a small “Need more profiles?” note card (`.tx-prof-more`) after the visible profiles with extra profiles quoted separately. Demo pages no longer repeat the `#website-plans` pricing cards — the demo planbar link “See plan prices ↗” goes to `../index.html#pricing` (main site plans). All profiles are fictional sample content, the photos are **stock placeholders from Pexels** (not real team members), and the lede says so (“Sample profiles (stock photos)…”). Never present them as real people.
- **No AI Assistant add-on / chat widget (Dec 2026):** the AI Assistant add-on (₹6,999), the “Rootx AI” chat widget on the landing page and the AI preview on all 13 demos were removed sitewide (landing, home, terms, `config.js`, demo JS/CSS). Do not add AI chat markup, CSS or pricing copy back unless the offer is actually reintroduced consistently everywhere.

### Client ratings & reviews — honest by design (added 2 Jan 2027)

**Where it shows:** the `#reviews` section on `index.html` (between E-com and the black project CTA, eyebrow `07`; FAQ becomes `08`) and on `home.html` (between Process and FAQ, kicker `05`; FAQ becomes `06`, CTA `07`). Both share `reviews.js` + `reviews.css`; the `Reviews` link is in both navs and footers.

**How it works:**
1. **Published reviews come only from `config.js` → `reviews`.** The page never invents reviews, never adds placeholder stars, and does not output `aggregateRating` JSON-LD. With the default `reviews: []`, the summary card shows an honest **NEW / No published reviews yet** state, and the rating form is still available.
2. **Rating form (clients):** 1–5 star picker (keyboard accessible), name, optional business/role, city, service and review text (15–600 characters), plus a consent checkbox. Validation is inline. On submit it is saved in the visitor's browser (`localStorage` key `therootx_ratings_v1`, max 50 records), a success panel opens, and a **Send on WhatsApp** button opens a pre-filled message to the number in `config.js` (`whatsapp`). If `formEndpoint` is set, a copy is also POSTed as JSON (`type: "client-rating"`) to Formspree/Getform.
3. **Nothing is auto-published.** A submitted rating appears on the public site **only** after the owner verifies the client/project and manually adds it to `config.js`.
4. **Owner workflow:** ask the client to submit the rating on the same browser/device (or ask them to send their star rating + review on WhatsApp) → open `admin.html` → **Ratings** tab → check the details → **Copy for config** (copies a ready one-line object) → paste it inside `reviews: [ … ]` in `config.js` → commit + push. The average score, star count and breakdown bars are computed in the browser from the valid published reviews only.
5. **Admin Ratings tab limits:** like briefs, the admin panel reads only this browser's `localStorage`. Ratings submitted on another device do **not** appear there automatically — they arrive through the WhatsApp message and/or Formspree email. The tab also has **Delete** (removes the local row) and never publishes anything by itself.

**`reviews` entry format (all fields except `name`, `rating`, `text` are optional):**

```js
reviews: [
  {
    name: "Client name",
    business: "Business / role",
    city: "City",
    rating: 5,                 // whole number 1–5 only
    project: "Growth",         // e.g. Launch, Growth, E-com Setup, Animation Pack, Care Plan
    date: "2027-01-02",        // YYYY-MM-DD, shown as "2 Jan 2027"
    text: "Their honest review in their own words."
  }
]
```

Invalid entries (rating not 1–5, missing name, text shorter than 5 characters) are skipped silently; all text is HTML-escaped when rendered. **Never write a review yourself, never buy ratings, never edit a client's star value.** Ask permission before posting, and remove a review if the client asks. The rules clients agree to are in `terms.html` section `07 Client ratings & reviews` (v5, 2 January 2027).

### Client agreement (outside this repo)

A printable client agreement lives next to this project in `../therootx-legal/Client-Agreement.html` (+ `Client-Agreement.pdf`). Use one signed copy per project, filled with that project's scope, price, timeline and revision rounds; it mirrors `terms.html` v5 and the plan prices in `config.js`. A simple handwritten or digital signature — or a written “I agree” on WhatsApp/email — is enough; no stamp paper or notarisation is needed for typical projects. Keep it outside the public website repo. The older summary for advocate review (`../therootx-legal/Terms-Privacy-Short-Form.html` + PDF) was also refreshed to v1.1 (2 Jan 2027) so it matches Terms v5.

### Business card (print-ready)

A two-sided business card lives in `business-card/` — dark ink front with the lime **X** mark and bold “WEBSITES that sell.”, lime back with **LET'S BUILD yours.**, services, WhatsApp number, website, and a QR code pointing to the live site.

- **Size:** 90 × 54 mm trim (standard Indian visiting card), 3 mm bleed (96 × 60 mm print file), 300 DPI.
- **Give to the printer:** `business-card/business-card-print.pdf` (2 pages: front + back, with bleed) or `business-card/business-card-front-print.png` + `business-card-back-print.png`.
- **For preview / WhatsApp:** `business-card/business-card-preview.png` (both sides), `business-card-front.png`, `business-card-back.png`.
- **QR code:** `business-card/qr-site.svg` → `https://riyanxx960-ops.github.io/therootx/`. After switching to a custom domain, regenerate the QR and the printed URL in the two HTML files.
- **Re-render after edits:** open `business-card-front.html` / `business-card-back.html` in Chrome (canvas is 1134 × 709 px) and export; full notes are in `business-card/README.md`.

### WhatsApp + brief code + Formspree setup (optional)

- WhatsApp: no setup needed — as long as the number in `config.js` is correct, the "Send on WhatsApp" button opens with a pre-filled message (order ID, demo, package, business name, brief all included).
- **Brief code (cross-device handoff, zero setup):** every WhatsApp message (and optional email payload) ends with a compact `TXB1.…` code that encodes the full brief details. The client can send from any device — paste that WhatsApp message/code into the admin panel's **Import brief** box to load it on your device. Duplicate codes are skipped safely. The code is not encrypted — share it only with Therootx (stated in the terms).
- Formspree (optional): create a free account at [formspree.io](https://formspree.io), create a form, and paste its endpoint URL into `formEndpoint` in `config.js`. Every brief then also arrives by email alongside WhatsApp (the same `TXB1.…` brief code is included in the email body).

---

## 5. Brief form flow (login is OFF for now)

> **Current mode:** `config.js` has `loginEnabled: false`. There is no login/signup on the public site — every CTA ("Get a website", "Start with Launch", "Build like this →", pricing buttons) opens `dashboard.html` directly, and `auth.html` redirects to the brief form.

1. The client views a demo on `index.html` → clicks **"Build like this →"** (or a plan button like **"Start with Growth"**) → `dashboard.html?demo=cafe&plan=…` opens with the chosen demo + plan pre-selected. No account is needed.
2. In the brief form they fill:
   - **Their details:** name, WhatsApp number (10 digits) and optional email
   - Demo (any of the 13), business name, category, city, deadline
   - Package (Launch / Growth / E-com Setup / Not sure yet)
   - Domain: "I need a new domain (at actuals)" or "I already have a domain" (with a domain name input)
   - Pages (Home, About, Services/Menu, Gallery, Reviews, Pricing, Contact, Booking form, FAQ…)
   - Features (WhatsApp button, Click-to-call, Google Maps, Instagram link, Animations, Payment/UPI, Hindi + English content, Offer banner…)
   - Notes (up to 600 characters)
3. After submit, the brief is saved in this browser's localStorage. The client gets an **order ID** (like `BW-547-F8`) and a **Brief code** (`TXB1.…`) on the success panel (with a copy button). The client can:
   - **Send the brief on WhatsApp** (a `wa.me` link with a pre-filled message that includes the brief code) — this is the primary handoff
   - Copy the text with "Copy brief"
   - Send it by email (if Formspree is set — the payload also includes a `briefCode` field)
4. In "My projects" the client sees all briefs saved in that browser. "Add another project" keeps their name / WhatsApp / email filled in for the next brief.
5. **On your side:** open **admin.html** in the same browser (same browser + same origin shares localStorage) to see the order, change status (`New → Review → In progress → Delivered`, or `Cancelled`), add a "Quick reply hint" or your own note and click "Save", then send the client a reply with the updated status/note via **"Send WhatsApp reply"**. Briefs submitted from other devices arrive by WhatsApp (or email if Formspree is set) — import them with the step below.
6. **Brief from another device:** click **Import brief** in the admin panel → paste the client's WhatsApp message (or just the `TXB1.…` code) → **Import brief** (or paste from clipboard) → the brief loads into your device's admin panel + stats + clients. Pasting the same code again shows "duplicate skipped" and does not add it twice.
7. Admin also has **Projects / Clients / Automation** tabs, search, status filter, "Copy brief", "Copy number", **CSV export** and "Clear all data" (double confirm).
8. **If you bring login back later:** set `loginEnabled: true` in `config.js` and push. CTAs then route through `auth.html?mode=signup&next=…` again and `dashboard.html` requires login (Supabase cloud mode uses the saved project keys; local account mode is used if the Supabase keys are blanked). Auth flow: signup (name, WhatsApp, email, password + terms checkbox) → auto login → dashboard → brief saved in Supabase → log in on another device to see the same "My projects". Setup notes: `SUPABASE_SETUP.md`.
9. **Language:** the landing page, dashboard and admin are all **English-only**.

> **Note on demo forms:** the forms inside `demos/*.html` (table booking, appointment, enquiry, demo class, etc.) are **demos only** — on submit nothing is saved anywhere, only a green confirmation box appears. Real lead capture happens through the portal's brief form (or you can add WhatsApp/Formspree/Google Form to the client's final site).

---

## 6. Where data is saved — the complete truth

**Right now the live site runs in guest mode (`config.js` → `loginEnabled: false`).** There are no client accounts or logins; briefs are saved in the visitor's own browser `localStorage` (this device only) and reach you through the pre-filled WhatsApp message (or optional Formspree email). The Supabase project below is still configured and ready, but it is **inactive** until `loginEnabled` is set back to `true`.

### Current: guest mode (login off)

- **No accounts, no passwords, no session.** Every brief is saved in the browser's `localStorage` (`therootx_orders_v1`) with the name / WhatsApp number / email typed in the brief form. The admin session lives in `therootx_admin_v1`.
- **Ratings** submitted through the rating form are saved in that browser's `localStorage` (`therootx_ratings_v1`, max 50) and show up in the admin **Ratings** tab on the same browser only. They reach Therootx through the pre-filled WhatsApp message (and optional Formspree email, if `formEndpoint` is set) — the public page does not change until the owner adds a verified review to `config.js` → `reviews`.
- A brief is saved **only in the browser/device** where it was filled. It does **not** automatically appear in your laptop's browser or on another phone.
- If you open admin.html in your browser, you only see briefs saved in that same browser (so run "Clear all data" after testing). Briefs from other devices reach you on WhatsApp — paste the message/code into **Import brief** to load them into your admin panel.
- A private/incognito window, another browser, or "Clear site data" wipes the data. Returning visitors see their earlier briefs in "My projects" on the same browser.
- The Supabase JS SDK (`vendor/supabase.min.js`) is **not loaded** on any page while `loginEnabled` is `false`.
- `auth.html` redirects to `dashboard.html`; old links like `auth.html?mode=signup&next=dashboard.html?plan=growth` still land on the right brief form.

### Optional later: cloud accounts (`loginEnabled: true`)

Full setup + day-to-day notes: **`SUPABASE_SETUP.md`**. The Therootx project is already created and wired up:

- **Project:** `therootx` — ref `eskosstfjjoezexuryyv`, South Asia (Mumbai) `ap-south-1`, free tier. Dashboard: https://supabase.com/dashboard/project/eskosstfjjoezexuryyv
- **Config:** `config.js` → `loginEnabled: true` switches login on; `supabase.url` = `https://eskosstfjjoezexuryyv.supabase.co`, `supabase.anonKey` = publishable key (`sb_publishable_...`). Safe in browser code because RLS is on; the secret / `service_role` key is **not** in the repo.
- **Database:** `supabase/schema.sql` has been run — `profiles` + `orders` tables, Row Level Security (a client can only read/create their own rows; updates/deletes of orders are blocked for clients) and the signup trigger. **DB password** is in the Mac login Keychain (service `therootx-supabase-db-password`, account `postgres`).
- **Auth URLs:** Site URL `https://riyanxx960-ops.github.io/therootx/`; Redirect URLs: `https://riyanxx960-ops.github.io/therootx/**`, `.../auth.html?mode=login`, `.../auth.html?mode=reset`, `http://localhost:8123/**`. After connecting a custom domain, update these in the Supabase dashboard too — `tools/set-domain.py` prints the exact new URLs.
- **Email confirmation:** OFF → signup logs the client in immediately on any device (password-reset emails still send; built-in sender is rate-limited, add custom SMTP later for heavy use).
- **Accounts** are handled by **Supabase Auth** (email + password, hashed by Supabase — never stored in the browser) and **profiles / briefs** live in Supabase Postgres. Log in on any phone/laptop → same account, same "My projects". Logout is per-device.
- **Password reset** = one-time email link (redirects to `auth.html?mode=reset`) → choose a new password.
- **Owner view:** Supabase Dashboard → **Table Editor → orders / profiles** (all devices, newest first; edit `status` + `admin_notes` there). The local **admin.html** panel stays local-only (localStorage + brief codes).
- Clearing browser data only clears the local cache/session — the account stays in Supabase (delete it from Supabase Dashboard → Authentication → Users; profile + orders cascade-delete).
- **Verified 27 Dec 2026 (real project, no mocks, login was temporarily ON):** signup → auto login → brief saved → reload → login in a second fresh browser context sees the same brief → logout → wrong password rejected → second account sees no projects; direct REST checks: publishable key alone returns no rows, cross-user reads return empty, forged insert for another user blocked by RLS (`42501`). Test rows were deleted afterwards (0 users / 0 profiles / 0 orders left).
- **Local account fallback:** if `loginEnabled: true` but the Supabase keys are blank, accounts stay in this browser's `localStorage` (`therootx_users_v1`, `therootx_session_v1`), passwords are salted SHA-256 hashes, and password reset works on the same browser when the registered email + WhatsApp number match.

### Always true in both modes

- **WhatsApp handoff is primary:** the client's pre-filled WhatsApp message (and optional Formspree email) includes a compact `TXB1.…` **brief code** that encodes the brief details — import it in admin on any device with **Import brief**. The code is plain text, not encrypted, and never contains passwords or payment details; share it only with Therootx.
- **Brief code limits:** this code is plain text in the client's message (not encrypted), so share brief details only with Therootx.
- **Admin panel** always reads from its own browser's localStorage (+ imported brief codes). It is not connected to Supabase.

---

## 7. How to take the site live (GitHub Pages — ₹0 hosting)

> **Current live site:** `https://riyanxx960-ops.github.io/therootx/` — already deployed on GitHub Pages (public repo `riyanxx960-ops/therootx`). The steps below are for re-deploying or moving to another GitHub account.

GitHub Pages is free for static sites, HTTPS comes free too, and all links in `therootx/` are relative — so it works correctly even under a subfolder like `https://<username>.github.io/<repo-name>/`.

### Step-by-step (no coding, from the browser)

1. Log in at [github.com](https://github.com) (create an account if you don't have one).
2. Create a **New repository**, named e.g. `therootx`, set it to Public (free GitHub Pages is not available on private repos unless on a paid plan), and leave "Add a README" unchecked (blank).
3. In the repository click **Add file → Upload files**.
4. Drag **all files and folders inside** your local `therootx` folder:
   - `index.html`, `styles.css`, `app.js`, `config.js`, `store.js`, `portal.css`, `analytics.js`, `auth.html`, `auth.js`, `dashboard.html`, `dashboard.js`, `admin.html`, `admin.js`, `favicon.svg`, `404.html`, `terms.html`, `robots.txt`, `sitemap.xml`, `README.md`, `SUPABASE_SETUP.md`
   - folders: `assets/`, `demos/`, `tools/`, `vendor/`, `supabase/`
   - also upload the **`.nojekyll`** file (it's hidden; in Finder press `Cmd + Shift + .` to see it). It lets GitHub Pages serve your files untouched.
   - **Do not upload the `therootx` folder itself** — upload its contents so `index.html` sits at the root.
5. Click **Commit changes** at the bottom.
6. In the repo open **Settings → Pages**.
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` (or `master`, whichever the repo uses) and folder `/ (root)` → **Save**.
7. Wait 1–2 minutes. Settings → Pages shows the URL:
   `https://<username>.github.io/therootx/`
8. Open and check: landing page, any demo, brief form, admin panel, mobile view.

### Uploading via Git (optional, terminal)

If the repo already exists on GitHub:

```bash
cd "/Users/noxbornhurt/Documents/Default Project/therootx"
git init
git add .
git commit -m "Therootx studio website + 13 demos + client portal"
git branch -M main
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```

Then select branch `main` / root in Settings → Pages.

### Alternative: Cloudflare Pages

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Upload assets** (or connect Git).
2. Name the project `therootx`, upload all files from the `therootx` folder (build command blank, output directory `/` or `.`).
3. The free plan includes a custom domain + HTTPS; static file size limits are more generous than GitHub's.

### After buying a custom domain: one command

Every absolute URL in the site (canonical, `og:url`, `og:image`, Twitter image, JSON-LD, `robots.txt`, `sitemap.xml`) currently starts with the GitHub Pages base `https://riyanxx960-ops.github.io/therootx/`. Once you know your domain (for example `therootx.in`), run from the repo root:

```bash
python3 tools/set-domain.py therootx.in --dry-run   # preview what changes (writes nothing)
python3 tools/set-domain.py therootx.in             # apply URLs + write CNAME
python3 tools/set-domain.py therootx.in --check     # verify every URL + CNAME matches
```

| File | What the script updates |
|---|---|
| `index.html` | `rel=canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD `@id` / `url` / `image` / `logo` / `publisher` |
| `home.html` | `rel=canonical`, `og:url`, `og:image`, JSON-LD URLs |
| `terms.html` | `rel=canonical`, `og:url`, `og:image` |
| `robots.txt` | `Sitemap: https://<domain>/sitemap.xml` |
| `sitemap.xml` | all 16 `<loc>` URLs (home, alternate home, terms + 13 demos) |
| `README.md`, `SUPABASE_SETUP.md` | site URLs in the docs (GitHub repo links are untouched) |
| `CNAME` (repo root) | your domain on a single line, e.g. `therootx.in` (use `--no-cname` if GitHub Pages already created it) |
| `404.html` | nothing manual — it already switches its base path automatically on a custom domain |

- Pass the exact host you want as canonical (`therootx.in` **or** `www.therootx.in` — GitHub redirects the other one automatically). Never pass a `.github.io` address or a path.
- To change domains again later, run the script with the new domain — it auto-detects the current base from `index.html` and replaces it everywhere.
- `--check` exits non-zero if any canonical / `og:url` / sitemap / robots / CNAME value is out of sync and is safe to run in CI or before every push.
- There is no build step. Commit + push after running the script; GitHub Pages serves the update in 1–2 minutes.

> Run the script **and** complete the DNS + GitHub Pages steps in section 8. The script does not touch your registrar or GitHub settings.

---

## 8. Buying + connecting a domain

### Where to buy a domain

- **Namecheap, GoDaddy, Hostinger, BigRock** or **Cloudflare Registrar** (Cloudflare gives the cheapest renewal, but you first need the domain at another registrar or transfer it there).
- Typical price: `.in` ₹700–1,200/year, `.com` ₹900–1,600/year (first-year offers can be lower). This is the **actual registrar cost** — no fixed domain price is shown on the website; the domain is booked in the client's name at actual cost and DNS + SSL connection is free. Renewal is quoted to the client at actual cost each year (~₹1,000–1,500/year typical).
- **Always buy the domain in the client's name/email** (their owner contact) — you only manage and hand it over. This builds trust and makes future transfers easy.
- Keep the domain name short, easy to say and matched to the business — e.g. `sharmachai.in`, `glowroompatna.com`.

### How to connect it to GitHub Pages

0. **Switch the site URLs and push first:** from the repo root run `python3 tools/set-domain.py yourdomain.in` (updates canonical / `og:url` / `og:image` / JSON-LD / sitemap / robots + writes the `CNAME` file), then commit and push: `git add -A && git commit -m "Connect custom domain" && git push`. Use the same canonical host in the GitHub Pages setting below (`therootx.in` or `www.therootx.in`).
1. After buying the domain, open the registrar's **DNS settings**.
2. For the **apex domain (therootx.in / therootx.com — without www)** create 4 `A` records:
   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   And 1 `CNAME` record for `www`:
   | Type | Name | Value |
   |---|---|---|
   | CNAME | `www` | `<username>.github.io` (for this repo: `riyanxx960-ops.github.io`) |
3. On GitHub: repo → **Settings → Pages → Custom domain**, enter your domain (`therootx.in` or `www.therootx.in`) → **Save** (the `CNAME` file is already in the repo, so GitHub keeps it).
4. After GitHub verifies the domain, tick **Enforce HTTPS** (it can take 5–30 minutes while the SSL certificate is issued).
5. DNS propagation can take 15 minutes to 24–48 hours. To check, run in a terminal:
   ```bash
   dig +short therootx.in A
   dig +short www.therootx.in CNAME
   curl -sI https://therootx.in/ | head -5
   ```
   (The output should show the 4 GitHub IPs above, `riyanxx960-ops.github.io`, and an HTTP 200/301 over HTTPS.)
6. If you are using **Cloudflare Pages**, adding the domain there is easiest — point the nameservers to Cloudflare, then click Pages → Custom domain and the records are created automatically (proxy ON = orange cloud, SSL mode Full). `CNAME` is harmless there; the script's URLs still apply.
7. Run `python3 tools/set-domain.py yourdomain.in --check` once more to confirm every URL + `CNAME` matches.

> After the domain is connected, verify the property in Google Search Console and submit `sitemap.xml`. The old GitHub Pages URL redirects to your custom domain once GitHub Pages verifies it. If you use Cloudflare DNS, keep the A/CNAME records **DNS-only (grey cloud)** until GitHub Pages verifies the domain and issues HTTPS, then you may enable proxying if you want.

### Custom domain, Search Console and Analytics — owner account steps

None of these three can be activated without the owner's own accounts/domain; the hooks are already ready in code:

1. **Custom domain (GitHub Pages):**
   - Run `python3 tools/set-domain.py yourdomain.in` (updates every canonical / OG / sitemap / robots URL and writes the `CNAME` file — see section 7 above), then commit + push.
   - Set the DNS records above → repo **Settings → Pages → Custom domain**, enter the same domain → Save → tick **Enforce HTTPS**. Do not delete the `CNAME` file.
2. **Google Search Console verification:**
   - [search.google.com/search-console](https://search.google.com/search-console) → **Add property** → add your domain or URL-prefix property.
   - Choose the **HTML tag** method → copy the `content` value from the `<meta name="google-site-verification" content="...">` tag you get and put it in `config.js` as `googleSiteVerification: "..."`. After pushing, this meta tag is added automatically to the landing/terms page (analytics.js).
   - Once verified, submit `sitemap.xml` under **Sitemaps** and use **URL Inspection** to request indexing of the homepage.
3. **Analytics (GA4 or Plausible — pick one):**
   - **GA4:** [analytics.google.com](https://analytics.google.com) → Admin → Create property → Data stream (Web) → copy the Measurement ID (`G-XXXXXXXXXX`) into `analytics.ga4` in `config.js`.
   - **Plausible (privacy-friendly, paid):** add the site at [plausible.io](https://plausible.io) and put the domain (`therootx.in`, without `www`) into `analytics.plausibleDomain` in `config.js`.
   - Leaving it blank loads no analytics script. Analytics loads only on the landing page + terms; not on auth/dashboard/admin. The privacy policy (with cookies, localStorage, analytics and data-rights details) is section 07 of `terms.html`.
4. **Terms & Conditions + Privacy Policy (`terms.html`):** one combined legal page covering plans/pricing, payment, revisions, demos & custom work, domain & Care Plan, terms of use, privacy policy (data collected, localStorage briefs, WhatsApp handoff, optional Formspree/Supabase/analytics, cookies, retention, security, user rights, children), stage-wise cancellation/refund table and contact/grievances. It is linked from the footer of `index.html`, `home.html`, `dashboard.html`, `404.html` and from the `auth.html` signup checkbox. Having a lawyer review it once before high-value projects is still best practice (the page carries this honest note too).

---

## 9. Workflow from demo to client handover

1. **Show a demo:** send the client the gallery link `https://your-domain.com/`, or a specific demo link on WhatsApp (`/demos/fashion.html`). The modal preview also opens full screen via "Live preview".
2. **Take the brief:** tell the client to open the demo, click "Build like this →" and send the brief (no account is needed while login is off — or fill the form yourself and confirm the order on WhatsApp). The brief includes name, WhatsApp number, demo, business name, city, pages, features, domain choice and more.
3. **Agreement + advance & ticket:** confirm scope, price, timeline and revision rounds in writing — fill and sign the client agreement in `../therootx-legal/Client-Agreement.html` (plus WhatsApp/email confirmation) — then take the 50% advance (UPI/bank), note the order ID (`BW-XXXX-XX`) in your records. Set the status to `In progress` in admin.
4. **Build the client's custom site (do not deliver the demo as-is):**
   - The demo is only a style/quality reference — **no demo or template is delivered in any plan**. Build the client's site fresh and custom (new file/repo, e.g. `client-site`), with your design system and the client's content.
   - Build brand name, logo, colours, photos (client's own), menu/services, WhatsApp number, address, timings, testimonials (real, with permission) and forms around the client.
   - The demo's floating badge comes from `demos/assets/demo.js` — do not use the demo script/badge on the client site. Leave no "demo" wording or fake `+91 98765 43210` number on the client site.
   - All demo content (photos, testimonials, stats, prices) is sample — use only the client's real content and permissions.
5. **Share a preview:** show a draft via a separate GitHub repo/branch or a Cloudflare Pages preview URL. Complete the plan's included revision rounds (Launch: 2, Growth: 3).
6. **Domain + live:** buy the custom domain in the client's name, connect DNS, turn on Enforce HTTPS. Collect the remaining 50% before going live.
7. **Handover:**
   - Transfer the GitHub repo/ownership (or collaborator access) and domain registrar login to the client; write a "handover note" with repo URL, hosting, domain, DNS and admin/contact details.
   - Remove the Therootx credit footer from the client's site if they want (optional).
   - Mark the client's final WhatsApp/order status as `Delivered` in your records. Offer optional maintenance at ₹500–1,000/month and/or the Care Plan (₹2,500/year, optional) — includes 1–2 small updates/month + priority WhatsApp support.
   - **Ask for an honest rating (optional, never pushy):** send the client the site link `…/#reviews` or ask them to share their star rating and review on WhatsApp. Verify it and publish it in `config.js` → `reviews` only with their consent (see “Client ratings & reviews” above). Never offer money or discounts in exchange for a review.
8. **Later changes:** small updates under optional maintenance (₹500–1,000/month) or the Care Plan (₹2,500/year), or per-task quotes. Keep a new repo commit/backup for every change.

### What comes in a demo vs what to replace

| Item | Demo website |
|---|---|
| Brand name, copy, colours | Fictional sample (like Brew & Co., Tadka House) |
| Phone number | `+91 98765 43210` (fictional, marked "demo") |
| Photos | Unsplash photos (for demo use) |
| Testimonials / stats / results | Fictional sample, labelled "(demo)" |
| Forms | For show only — no data is saved |
| Floating badge | Injected by `demos/assets/demo.js` — remove it on the client site |
| Footer credit | "Website demo by Therootx ✦ therootx" — keep on demos, optional on the client site |

---

## 10. Why this site looks trustworthy

- **Every demo has a different design** — not just a recolour: food, wellness, real estate, fashion, travel, events, portfolio, agency, coaching and law firm / advocate each have their own layout, typography and content tone.
- **Every demo has 2 plan versions** — Launch (₹10k) / Growth (₹20k) via the top switcher or `?plan=launch|growth` (any other value falls back to Growth): Launch is a light static landing page; Growth adds smooth spring reveals, counters, hover zoom, frosted nav, static ticker strips and (gym + advocate) hero background video. Both versions show the sample team / expert profiles section previewing the plan limit — Launch 1 profile, Growth 3 profiles. (The old floating AI Assistant preview was removed in Dec 2026.) Demo previews always play the selected tier's motion even when the device has OS Reduce Motion enabled (Launch is the static tier; the landing site itself still respects `prefers-reduced-motion`).
- **Advocate hero video:** `demos/advocate.html` uses `assets/video/advocate-hero.mp4` (Lady Justice statue, stock footage from Mixkit — free license) with a local poster `assets/img/advocate-hero-poster.jpg`; it plays in Growth and is hidden (static poster) in Launch. The same applies to `demos/gym.html`.
- **Landing hero has 4 themes** (mango → coral → mocha → matcha) that auto-change every 4.2 seconds, pause on hover, and lock when a dot is clicked.
- **Demo gallery modal** has an iframe preview + "Open in new tab" + "Build like this →" (opens the brief form with that demo pre-selected; no login needed while `loginEnabled` is `false`).
- **Brief form:** asks for name, WhatsApp number (10 digits) and optional email, plus demo, business details, plan, pages, features and notes; saved in this browser with a WhatsApp handoff + brief code.
- **Login/signup validation (only when `loginEnabled: true`):** name, phone (10 digits), email, password (min 6), confirm password, terms checkbox; duplicate email/phone blocked in local mode. Local mode stores a salted SHA-256 hash (no plaintext password in localStorage); cloud mode uses Supabase Auth.
- **Session-aware navigation (only when `loginEnabled: true`):** after login, "Log in" → "My dashboard".
- **Admin:** search, status filter, order modal, quick reply hints, WhatsApp reply link, CSV export, double-confirm clear data, and a **Ratings** tab (local submitted ratings + **Copy for config** + delete).
- **Client ratings & reviews:** only real, verified reviews from `config.js` → `reviews` are shown — with an honest “No published reviews yet” state until you add some; no fake reviews, placeholder stars or bought ratings; average + breakdown computed only from published reviews. New ratings need consent, are validated, are saved locally and are verified by the owner before publishing (full flow above).
- **Accessibility:** skip link (landing), focus styles, `aria-label`s, `prefers-reduced-motion` support on the landing site (demo showcase pages keep their tier motion so buyers can preview the animations; Launch is the static tier), semantic HTML, alt text on images, 404 page.
- **Responsive:** tested from 390px mobile up to 1440px+ desktop — mobile menus, 1-col grids and forms all work.

---

## 11. Customize tips

- **Landing colours:** brand colours are in the `:root` variables at the top of `styles.css`. Each theme is defined in `.hero[data-theme="..."]`. (To change only colours, replace the hex values in `styles.css`.)
- **A demo's design:** the demo's own HTML file has a `<style>` block at the top — edit the `:root` variables (colours, fonts) there. Content and images are in the same file.
- **Adding a new demo:**
  1. Create `demos/my-demo.html` (you can base it on an existing demo, but include `assets/base.css` and `assets/demo.js`).
  2. Take a screenshot and save it as `assets/shots/my-demo.jpg` (1280×889 JPG; resize a 1440×1000 screenshot of the hero section).
  3. Add an entry to the `demos` array in `config.js`: `{ slug: "my-demo", name, category, label, tagline, color }` (category must be an id from `categories`).
  4. The landing page automatically shows the new card + filter count.
- **Changing a plan / price:** update `plans` in `config.js` + the landing pricing section, CTA text and FAQ answers in `index.html` (all three places).
- **Changing the WhatsApp number:** change only `whatsapp` in `config.js` (country code, digits only). Every public page pulls from it — `index.html` (`app.js`), `home.html` (`home.js`), `terms.html` (inline script), `dashboard.html`/`admin.html`, and `404.html` (which loads `config.js` dynamically from the site base, so deep 404 URLs still work). No real number is hardcoded anywhere else; demo pages use the fictional `919876543210`. The number stays behind “Chat with us” / “Chat on WhatsApp” buttons — never printed as visible text.
- **Formspree:** fill `formEndpoint` in `config.js`. The endpoint must be live before you test it in local preview.

---

## 12. Pre-launch checklist

- [ ] WhatsApp number and (optional) email/instagram/formEndpoint are correct in `config.js`.
- [ ] Admin passcode has been changed (`tools/passcode.html` → hash → `config.js`), and the new passcode is noted somewhere safe.
- [ ] **Clear all data** has been run in admin after testing (no dummy clients/orders left).
- [ ] Custom domain wired: `python3 tools/set-domain.py yourdomain.in --check` passes (canonical, `og:url`, `og:image`, `robots.txt`, `sitemap.xml` and `CNAME` all use the live domain; the check reads `CNAME` automatically).
- [ ] `terms.html` (v5, 2 January 2027 — Terms & Conditions + Privacy Policy + Client ratings rules) is linked in the footer and opens correctly on mobile.
- [ ] `config.js` → `reviews` contains only real, verified client reviews (with consent) — or stays `[]`; no fake reviews or invented names. Tested the rating form at `#reviews` and the admin **Ratings** tab.
- [ ] Filled and signed client agreement (`../therootx-legal/Client-Agreement.html`) ready before taking the next advance.
- [ ] No AI Assistant / Rootx AI chat widget appears on the landing page, home page, terms page or any of the 13 demos.
- [ ] `config.js` has only the publishable Supabase key (`sb_publishable_...`), never a secret / `service_role` key, and `loginEnabled` is still `false` if login should stay off.
- [ ] (Optional) `googleSiteVerification`, `analytics.ga4` / `analytics.plausibleDomain` filled in `config.js`, Search Console verified, sitemap submitted and analytics tested.
- [ ] Sent a test brief from another device and tested **Import brief** (TXB1… code) in admin.
- [x] Guest brief flow tested (28 Dec 2026): landing CTA/plan/demo buttons open `dashboard.html` with demo + plan pre-selected, brief saves on this browser and survives reload, WhatsApp message + brief code include the typed name/number, `auth.html` redirects to the brief form, and no Supabase SDK loads.
- [x] Login temporarily OFF: `config.js` → `loginEnabled: false`. The Supabase project `eskosstfjjoezexuryyv` (schema, RLS, Site URL + Redirect URLs, publishable key in `config.js`) stays ready for when you flip `loginEnabled: true`. Earlier cloud test (27 Dec 2026, real project): signup → auto login → brief saved → login in a fresh second browser context saw the same brief → RLS blocked cross-user/forged access; test rows deleted. Local account mode was tested earlier too (signup → logout → Forgot? → login with new password).
- [ ] Demo pages' sample phone numbers/testimonials remain labelled "(demo)" (to be replaced on client sites).
- [ ] `.nojekyll` file is uploaded (GitHub Pages).
- [ ] Opened the live URL on mobile (phone): gallery, modal, brief form, admin passcode, 404 page all checked.

---

## 13. Credits & licenses

- **Photos (for demo pages):** [Unsplash](https://unsplash.com) — free to use under the Unsplash License. These are for fictional demo businesses; use your/client's own photos on a real client site. The demo page footers credit "Unsplash photos".
- **Profile photos (for demo profile cards + alert lead):** [Pexels](https://www.pexels.com) — free to use under the Pexels License, downloaded as 400×400 face-cropped stock placeholders into `demos/assets/img/profiles/` (the first two advocate photos and the portfolio founder photo are crops of existing demo images). They are stock placeholders, not real people; the profiles section says "Sample profiles (stock photos)" and the terms page explains this.
- **Stock video (advocate demo hero):** [Mixkit](https://mixkit.co) — free stock video license; “Lady of Justice at the Dublin Castle in Ireland” (clip 11041), trimmed/re-encoded for the web as `demos/assets/video/advocate-hero.mp4`.
- **Fonts:** Google Fonts (Anton, Instrument Serif, Space Grotesk, Caveat, Playfair Display, Cormorant Garamond, Bebas Neue, Outfit, Fraunces, Manrope, DM Serif Display, Inter, Bodoni Moda, Archivo, Bricolage Grotesque, Plus Jakarta Sans, Marcellus, Mulish, Unbounded, Sora, Lora, and a few demo-specific ones) — all open-source (OFL).
- **SHA-256:** `vendor/sha256.min.js` (js-sha256, MIT license).
- **Supabase JS SDK v2:** `vendor/supabase.min.js` (`@supabase/supabase-js`, MIT license; loaded only when login is enabled with Supabase keys).
- **Code, design, copy:** built for Therootx Studio.

---

## 14. Quick troubleshooting

| Problem | Solution |
|---|---|
| Theme auto-cycle not showing | Even with "Reduce Motion" on, the cycle still runs (instant colour swap); the first change happens 4.2 seconds after page load. Clicking a dot locks it — refresh to resume auto. |
| Briefs missing on another device | Login is OFF for now, so briefs live only in this browser's localStorage (see section 6) — on another device they arrive through WhatsApp/email; paste the `TXB1.…` brief code into admin **Import brief**. (If cloud login is enabled later, log in on the new device to see them.) |
| Rating doesn't show on the website | By design — submissions are never auto-published. Verify the client, then add the review to `reviews` in `config.js` (admin **Ratings** tab → **Copy for config**) and push. |
| Rating missing from admin **Ratings** tab | The tab reads this browser's localStorage only. Ratings from other devices reach you on WhatsApp (and Formspree email if `formEndpoint` is set); copy the review from there into `config.js` → `reviews`. |
| Reviews section shows "No published reviews yet" | `reviews` in `config.js` is empty (or has invalid entries — each needs `name`, whole-number `rating` 1–5, and `text` of 5+ characters). |
| Client's order not showing in admin | Admin reads this browser's localStorage only (+ imported brief codes). In cloud mode check **Supabase → Table Editor → orders** (all devices); in local mode paste the `TXB1.…` brief code from their WhatsApp message into **Import brief** (or use Formspree/email). |
| Password reset not working | Login is OFF for now (`loginEnabled: false`), so there is no password to reset — `auth.html` sends visitors to the brief form. If you re-enable login later: local account mode needs the same browser + matching email & WhatsApp number; cloud mode reset links are single-use, expire in ~1 hour, and are rate-limited on the built-in SMTP (add custom SMTP for real use). |
| Cloud login not working / "Cloud login script could not load" | Check `supabase.url` + `supabase.anonKey` in `config.js`, make sure `vendor/supabase.min.js` is deployed, `supabase/schema.sql` was run and the live URL is in Supabase Redirect URLs (`SUPABASE_SETUP.md`). |
| Analytics/Search Console not verifying | The custom domain + HTTPS must be live first, then fill the ID/verification value in `config.js` and push; GA4/Plausible can take a few hours to show data. |
| Fonts not loading with `python3 -m http.server` | Check your internet connection (Google Fonts loads online). Fallback fonts are already set for offline use. |
| 404 on GitHub Pages | Check that `index.html` is at the repo root (not inside a folder), `.nojekyll` is uploaded, and branch + `/ (root)` are selected in Settings → Pages. |
| Custom domain says "not found" | Check the DNS records and the custom domain spelling in GitHub Pages settings; wait up to 24 hours; uncheck Enforce HTTPS and open the page to check. |
| Moving to a different domain later | Run `python3 tools/set-domain.py newdomain.com`, update DNS + **Settings → Pages → Custom domain** + Search Console + Supabase Redirect URLs (if login is on), commit and push, then run `--check`. |

---

If you want to change anything — colours, text, prices, add a new demo, or turn the Supabase cloud login on/off (`loginEnabled` in `config.js`) — the structure is clear: HTML/CSS/JS are all in readable single-file form. Happy shipping! ✦
