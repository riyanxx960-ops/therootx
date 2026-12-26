# Therootx Studio — Website + 13 Live Demos + Client Portal

This is a **100% static website** (HTML + CSS + JS, no build step). It contains 4 things in one place:

1. **Landing page** (`index.html`) — a theme-switching hero, a gallery of 13 ready demos (filters + live preview modal), process, pricing, FAQ and a black "Open for your website project" CTA.
2. **13 separate demo websites** (`demos/*.html`) — each demo has its own design, colours, fonts and content.
3. **Client portal** (`auth.html` + `dashboard.html`) — register/login, pick a demo and send a project brief.
4. **Admin panel** (`admin.html`) — opens with a passcode; view all briefs and clients, update status/notes and export CSV.

Everything lives inside the folder — copy `therootx/`, host it, done.

---

## 1. What's in the folder

```
therootx/
├── index.html            # Landing page
├── 404.html              # Branded "page not found" page (GitHub Pages uses it automatically)
├── terms.html            # Terms, Privacy & Cancellation/Refund policy (linked from signup checkbox + footer)
├── styles.css            # Landing page CSS
├── app.js                # Landing page JS (theme switch, gallery, modal, mobile nav)
├── config.js             # ⭐ Most important file — WhatsApp number, prices, demos, admin hash
├── store.js              # Accounts/orders store: Supabase cloud mode when keys are set, else localStorage
├── vendor/supabase.min.js # Supabase JS SDK v2 (MIT) — lazy-loaded only when cloud mode is enabled
├── supabase/schema.sql   # Database tables + RLS + signup trigger for cloud mode (run once in Supabase)
├── SUPABASE_SETUP.md     # Supabase project details + setup/owner guide (cloud login is ON)
├── portal.css            # Shared CSS for auth + dashboard + admin
├── analytics.js          # Optional GA4 / Plausible / Search Console hook (loads nothing by default)
├── auth.html / auth.js           # Login / Signup / Password reset
├── dashboard.html / dashboard.js # Client dashboard + project brief form
├── admin.html / admin.js         # Admin panel
├── favicon.svg
├── vendor/sha256.min.js  # SHA-256 library (for the admin passcode hash)
├── tools/passcode.html   # Tool to generate a new admin passcode hash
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
├── robots.txt            # (Update the sitemap URL after connecting a custom domain)
├── sitemap.xml           # (Update the URLs after connecting a custom domain)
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

> **Live URL (GitHub Pages):** `https://riyanxx960-ops.github.io/therootx/` — the repo is public and the site is already live. A custom domain can be connected later.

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
| `supabase.url` / `supabase.anonKey` | **Currently filled** with Therootx's Supabase project (Mumbai, free tier): project URL + **publishable** key (`sb_publishable_...`, the new anon/public key) — real multi-device login + brief sync is **ON** (see `SUPABASE_SETUP.md`). Clear both strings to switch back to local demo mode (accounts stay in this browser's localStorage). Never put the secret / `service_role` key here. |
| `googleSiteVerification` | Optional. The `content="..."` value from Google Search Console's "HTML tag" method. When filled, the verification meta tag is added to the landing page + terms page. |
| `analytics.ga4` / `analytics.plausibleDomain` | Optional. GA4 measurement ID (`G-...`) or Plausible domain. Blank = no analytics script loads (privacy-friendly default). |
| `adminPassHash` | SHA-256 hash of the admin passcode (see section 3 above). |
| `domainAddon` | Domain pricing note (default `"At actuals"` — no fixed domain price is shown on the site). |
| `plans` | Plan names / prices / notes — used in the dashboard and WhatsApp ticket. |
| `categories`, `demos` | Gallery filters and 13 demo cards. To add a new demo, add an entry here, add an `assets/shots/{slug}.jpg` thumbnail, and create `demos/{slug}.html`. |

**Pricing note:** `plans` in `config.js` (Launch ₹10,000, Growth ₹20,000, Signature ₹30,000, E-com Setup ₹6,999, Not sure yet) are used in the dashboard/brief. The landing page pricing grid has only **3 cards** — Launch, Growth, Signature; **E-com Setup (`₹6,999`) has its own separate A-to-Z section in `#ecom`** (no duplicate card in the pricing grid), and the E-com offer is also in JSON-LD, FAQ, chat, config and the dashboard plan selector. The landing page pricing cards, FAQ answers and WhatsApp plan text are written directly in `index.html`. If you change a price, **check both places** (`config.js` + `index.html` pricing/FAQ/ecom sections + JSON-LD).

**Plan copy rules (keep everywhere — landing, terms, config, chat, all 13 demo pages):**
- Launch delivery: **3 days after receiving content**.
- Hosting: **free hosting setup on a free-tier plan (SSL included)** — always keep the “setup on a free-tier plan” qualifier so nobody reads it as lifetime free hosting. Domain is at actual cost.
- Use **Premium** for Signature motion.
- Team / expert **profiles**: Launch includes **1 profile**, Growth includes **3 profiles**, Signature includes **5 profiles** (a bio block/page for a team member or expert with name, role, qualification, experience and focus). Extra profiles are quoted separately. Demo pages preview this as 1 / 3 / 5 visible sample profile cards and do not carry their own plan-card section.
- Signature includes: **payment gateway setup (UPI & cards; international cards subject to approval — gateway fees extra)**, **basic order & customer records in a Google Sheet**, **AI assistant setup included (usage charges, if any, billed monthly at actual cost)**, and **7 days of free bug fixes after delivery · optional maintenance ₹500–1,000/month**.
- **Team / expert profiles on every demo**: all 13 demo pages include a `.tx-profiles#profiles` section with **5 sample profiles** (circular photo from `demos/assets/img/profiles/{slug}-{n}.jpg` with initials fallback, name, role, education, experience, focus) placed just before the footer, where the old demo `#website-plans` cards used to be. The plan switcher previews the plan limit: **Launch shows 1 profile, Growth 3, Signature 5** (`html[data-plan="launch"] .tx-prof:nth-child(n+2)` and `html[data-plan="growth"] .tx-prof:nth-child(n+4)` are hidden in `demos/assets/base.css`). Launch and Growth show a small “More profiles unlock as you grow” note card (`.tx-prof-more`) after the visible profiles; Signature hides it. Demo pages no longer repeat the `#website-plans` pricing cards — the demo planbar link “See plan prices ↗” goes to `../index.html#pricing` (main site plans). All profiles are fictional sample content, the photos are **stock placeholders from Pexels** (not real team members), and the lede says so (“Sample profiles (stock photos)…”). Never present them as real people.
- Signature-only **business alert**: `demos/assets/demo.js` auto-shows a larger per-demo business snapshot when Signature opens — a **lead profile** (initials, name, role, qualification + experience, marked sample profile) plus **what the business does** and **4 profile facts** (hours, location, services, sample fees) on all 13 demos. It is hidden in Launch/Growth, dismissible, auto-hides after 12s and opens the AI panel on “Ask AI Assistant”. The gym alert and gym page highlight open/close hours.

### WhatsApp + brief code + Formspree setup (optional)

- WhatsApp: no setup needed — as long as the number in `config.js` is correct, the "Send on WhatsApp" button opens with a pre-filled message (order ID, demo, package, business name, brief all included).
- **Brief code (cross-device handoff, zero setup):** every WhatsApp message (and optional email payload) ends with a compact `TXB1.…` code that encodes the full brief details. The client can send from any device — paste that WhatsApp message/code into the admin panel's **Import brief** box to load it on your device. Duplicate codes are skipped safely. The code is not encrypted — share it only with Therootx (stated in the terms).
- Formspree (optional): create a free account at [formspree.io](https://formspree.io), create a form, and paste its endpoint URL into `formEndpoint` in `config.js`. Every brief then also arrives by email alongside WhatsApp (the same `TXB1.…` brief code is included in the email body).

---

## 5. Client portal flow

1. The client views a demo on `index.html` → clicks **"Use this demo →"** → `auth.html?mode=signup&next=dashboard.html?demo=cafe` opens.
2. On signup they fill in **name, WhatsApp number, email, password (confirm) and the terms checkbox**.
   - **Cloud mode — currently ON** (`config.js` has the Therootx Supabase project keys): login is by **email + password** on any device. In this project "Confirm email" is OFF, so signup logs the client in immediately (no email needed); if you turn it ON in Supabase, the site shows a "Check your inbox" banner + **Resend link** button. Password reset uses an email link to set a new password.
   - **Local demo mode** (only if both Supabase strings are cleared): the account is saved in that browser's localStorage; login accepts email or WhatsApp number + password.
3. The dashboard opens with the chosen demo + plan pre-selected. In the brief form:
   - Demo (any of the 13), business name, category, city, deadline
   - Package (Launch / Growth / Signature / E-com Setup / Not sure yet)
   - Domain: "I need a new domain (at actuals)" or "I already have a domain" (with a domain name input)
   - Pages (Home, About, Services/Menu, Gallery, Reviews, Pricing, Contact, Booking form, FAQ…)
   - Features (WhatsApp button, Click-to-call, Google Maps, Instagram link, Animations, Payment/UPI, Hindi + English content, Offer banner…)
   - Notes (up to 600 characters)
4. After submit, the client gets an **order ID** (like `BW-547-F8`) and a **Brief code** (`TXB1.…`) appears on the success panel (with a copy button). The client can:
   - **Send the brief on WhatsApp** (a `wa.me` link with a pre-filled message that includes the brief code) — this is the primary handoff
   - Copy the text with "Copy brief"
   - Send it by email (if Formspree is set — the payload also includes a `briefCode` field)
5. In "My projects" the client can see all their orders and statuses. Logout/login works. If they forget their password, **Forgot?** on the login form → registered email + WhatsApp number + new password resets it on **that same device/browser** (a static site has no email OTP).
6. **Local demo mode:** you open **admin.html** in the same browser (same browser + same origin shares localStorage) to see the order, change status (`New → Review → In progress → Delivered`, or `Cancelled`), add a "Quick reply hint" or your own note and click "Save", then send the client a reply with the updated status/note via **"Send WhatsApp reply"**. **Cloud mode:** briefs from every device land in your Supabase project (`Table Editor → orders`) where you can update `status` / `admin_notes`; the admin panel keeps reading localStorage + imported brief codes (it is not connected to Supabase on purpose, so no extra admin login is needed).
7. **Brief from another device:** click **Import brief** in the admin panel → paste the client's WhatsApp message (or just the `TXB1.…` code) → **Import brief** (or paste from clipboard) → the brief loads into your device's admin panel + stats + clients. Pasting the same code again shows "duplicate skipped" and does not add it twice.
8. Admin also has **Projects / Clients / Automation** tabs, search, status filter, "Copy brief", "Copy number", **CSV export** and "Clear all data" (double confirm).
9. **Language:** the landing page, auth, dashboard and admin are all **English-only**.

> **Note on demo forms:** the forms inside `demos/*.html` (table booking, appointment, enquiry, demo class, etc.) are **demos only** — on submit nothing is saved anywhere, only a green confirmation box appears. Real lead capture happens through the portal's brief form (or you can add WhatsApp/Formspree/Google Form to the client's final site).

---

## 6. Where data is saved — the complete truth

The site runs in one of **two modes**, chosen by `config.js`. **Right now it runs in Cloud mode (B)** — the Therootx Supabase project keys are filled in `config.js`. If both strings are cleared, it falls back to Local demo mode (A).

### A) Local demo mode (Supabase keys blank)

- **Users, orders, session and admin session all live in the browser's `localStorage`** (keys: `therootx_users_v1`, `therootx_orders_v1`, `therootx_session_v1`, `therootx_admin_v1`).
- A client's brief is saved **only in the browser/device** where they filled the form. It does **not** automatically appear in your laptop's browser.
- If you open admin.html in your browser, you only see orders created in that same browser (so run "Clear all data" after testing, to avoid mixing dummy entries with real clients).
- A private/incognito window, another browser, or "Clear site data" wipes the data.
- **Password reset** works only in the same browser/device where the account was created, and both the registered email + WhatsApp number must match.
- Passwords are stored as a salted SHA-256 hash in localStorage — no plaintext password.

### B) Cloud mode — real multi-device login (currently ON)

Full setup + day-to-day notes: **`SUPABASE_SETUP.md`**. The Therootx project is already created and wired up:

- **Project:** `therootx` — ref `eskosstfjjoezexuryyv`, South Asia (Mumbai) `ap-south-1`, free tier. Dashboard: https://supabase.com/dashboard/project/eskosstfjjoezexuryyv
- **Config:** `config.js` → `supabase.url` = `https://eskosstfjjoezexuryyv.supabase.co`, `supabase.anonKey` = publishable key (`sb_publishable_...`). Safe in browser code because RLS is on; the secret / `service_role` key is **not** in the repo.
- **Database:** `supabase/schema.sql` has been run — `profiles` + `orders` tables, Row Level Security (a client can only read/create their own rows; updates/deletes of orders are blocked for clients) and the signup trigger. **DB password** is in the Mac login Keychain (service `therootx-supabase-db-password`, account `postgres`).
- **Auth URLs:** Site URL `https://riyanxx960-ops.github.io/therootx/`; Redirect URLs: `https://riyanxx960-ops.github.io/therootx/**`, `.../auth.html?mode=login`, `.../auth.html?mode=reset`, `http://localhost:8123/**`.
- **Email confirmation:** OFF → signup logs the client in immediately on any device (password-reset emails still send; built-in sender is rate-limited, add custom SMTP later for heavy use).
- **Accounts** are handled by **Supabase Auth** (email + password, hashed by Supabase — never stored in the browser) and **profiles / briefs** live in Supabase Postgres. Log in on any phone/laptop → same account, same "My projects". Logout is per-device.
- **Password reset** = one-time email link (redirects to `auth.html?mode=reset`) → choose a new password.
- **Owner view:** Supabase Dashboard → **Table Editor → orders / profiles** (all devices, newest first; edit `status` + `admin_notes` there). The local **admin.html** panel stays local-only (localStorage + brief codes).
- Clearing browser data only clears the local cache/session — the account stays in Supabase (delete it from Supabase Dashboard → Authentication → Users; profile + orders cascade-delete).
- **Verified 27 Dec 2026 (real project, no mocks):** signup → auto login → brief saved → reload → login in a second fresh browser context sees the same brief → logout → wrong password rejected → second account sees no projects; direct REST checks: publishable key alone returns no rows, cross-user reads return empty, forged insert for another user blocked by RLS (`42501`). Test rows were deleted afterwards.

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
8. Open and check: landing page, any demo, signup/login, admin panel, mobile view.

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

### After connecting a custom domain, update these files

Currently `index.html`'s `og:image`, `robots.txt` and `sitemap.xml` point to the live GitHub Pages URL (`https://riyanxx960-ops.github.io/therootx/`). Once the custom domain is connected:

| File | What to change |
|---|---|
| `index.html` | `og:image`: `https://your-domain.com/assets/og-image.jpg` (preview image on WhatsApp/Facebook). Also update canonical/og/Twitter URLs if present. |
| `robots.txt` | `Sitemap: https://your-domain.com/sitemap.xml` |
| `sitemap.xml` | Replace every `https://riyanxx960-ops.github.io/therootx/` with `https://your-domain.com/`. |
| `404.html` | Automatically adjusts its base path for a custom domain/renamed repo besides the project-site subfolder; nothing manual. |

> There is no `VITE`/build step. Save the file, upload/commit to the repo, and it's live in 1–2 minutes.

---

## 8. Buying + connecting a domain

### Where to buy a domain

- **Namecheap, GoDaddy, Hostinger, BigRock** or **Cloudflare Registrar** (Cloudflare gives the cheapest renewal, but you first need the domain at another registrar or transfer it there).
- Typical price: `.in` ₹700–1,200/year, `.com` ₹900–1,600/year (first-year offers can be lower). This is the **actual registrar cost** — no fixed domain price is shown on the website; the domain is booked in the client's name at actual cost and DNS + SSL connection is free. Renewal is quoted to the client at actual cost each year (~₹1,000–1,500/year typical).
- **Always buy the domain in the client's name/email** (their owner contact) — you only manage and hand it over. This builds trust and makes future transfers easy.
- Keep the domain name short, easy to say and matched to the business — e.g. `sharmachai.in`, `glowroompatna.com`.

### How to connect it to GitHub Pages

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
   | CNAME | `www` | `<username>.github.io` |
3. On GitHub: repo → **Settings → Pages → Custom domain**, enter your domain (`therootx.in` or `www.therootx.in`) → **Save**.
4. After GitHub verifies the domain, tick **Enforce HTTPS** (it can take 5–30 minutes while the SSL certificate is issued).
5. DNS propagation can take 15 minutes to 24–48 hours. To check, run in a terminal:
   ```bash
   dig +short therootx.in A
   dig +short www.therootx.in CNAME
   ```
   (The output should show the 4 GitHub IPs above and `<username>.github.io`.)
6. If you are using **Cloudflare Pages**, adding the domain there is easiest — point the nameservers to Cloudflare, then click Pages → Custom domain and the records are created automatically (proxy ON = orange cloud, SSL mode Full).

> After the domain is connected, submit `sitemap.xml` in Google Search Console and switch `index.html`'s `og:image` to the full URL. Until the custom domain exists, the GitHub Pages URL keeps working too — both serve together.

### Custom domain, Search Console and Analytics — owner account steps

None of these three can be activated without the owner's own accounts/domain; the hooks are already ready in code:

1. **Custom domain (GitHub Pages):**
   - Set the DNS records above → repo **Settings → Pages → Custom domain**, enter the domain → Save → tick **Enforce HTTPS**.
   - GitHub automatically creates a `CNAME` file at the repo root (or create a `CNAME` file yourself containing just `therootx.in`). Do not delete it.
   - Update `index.html`'s `og:image` to the full URL, the sitemap URL in `robots.txt`, and the URLs in `sitemap.xml` to the new domain (see the table above).
2. **Google Search Console verification:**
   - [search.google.com/search-console](https://search.google.com/search-console) → **Add property** → add your domain or URL-prefix property.
   - Choose the **HTML tag** method → copy the `content` value from the `<meta name="google-site-verification" content="...">` tag you get and put it in `config.js` as `googleSiteVerification: "..."`. After pushing, this meta tag is added automatically to the landing/terms page (analytics.js).
   - Once verified, submit `sitemap.xml` under **Sitemaps** and use **URL Inspection** to request indexing of the homepage.
3. **Analytics (GA4 or Plausible — pick one):**
   - **GA4:** [analytics.google.com](https://analytics.google.com) → Admin → Create property → Data stream (Web) → copy the Measurement ID (`G-XXXXXXXXXX`) into `analytics.ga4` in `config.js`.
   - **Plausible (privacy-friendly, paid):** add the site at [plausible.io](https://plausible.io) and put the domain (`therootx.in`) into `analytics.plausibleDomain` in `config.js`.
   - Leaving it blank loads no analytics script. Analytics loads only on the landing page + terms; not on auth/dashboard/admin. The privacy note is already in section 06 of the terms page.
4. **Terms:** the cancellation/refund wording now uses a clear stage-wise table, but having a lawyer review it once before high-value projects is still best practice (the page carries this honest note too).

---

## 9. Workflow from demo to client handover

1. **Show a demo:** send the client the gallery link `https://your-domain.com/`, or a specific demo link on WhatsApp (`/demos/fashion.html`). The modal preview also opens full screen via "Live preview".
2. **Take the brief:** tell the client to click "Use this demo →", create a free account and send the brief — or fill the form yourself and confirm the order on WhatsApp. The brief includes demo, business name, city, pages, features, domain choice and more.
3. **Advance & ticket:** take the 50% advance (UPI/bank), note the order ID (`BW-XXXX-XX`) in your records. Set the status to `In progress` in admin.
4. **Build the client's custom site (do not deliver the demo as-is):**
   - The demo is only a style/quality reference — **no demo or template is delivered in any plan**. Build the client's site fresh and custom (new file/repo, e.g. `client-site`), with your design system and the client's content.
   - Build brand name, logo, colours, photos (client's own), menu/services, WhatsApp number, address, timings, testimonials (real, with permission) and forms around the client.
   - The demo's floating badge comes from `demos/assets/demo.js` — do not use the demo script/badge on the client site. Leave no "demo" wording or fake `+91 98765 43210` number on the client site.
   - All demo content (photos, testimonials, stats, prices) is sample — use only the client's real content and permissions.
5. **Share a preview:** show a draft via a separate GitHub repo/branch or a Cloudflare Pages preview URL. Complete 2 revision rounds (as per plan).
6. **Domain + live:** buy the custom domain in the client's name, connect DNS, turn on Enforce HTTPS. Collect the remaining 50% before going live.
7. **Handover:**
   - Transfer the GitHub repo/ownership (or collaborator access) and domain registrar login to the client; write a "handover note" with repo URL, hosting, domain, DNS and admin/contact details.
   - Remove the Therootx credit footer from the client's site if they want (optional).
   - Mark the client's final WhatsApp/order status as `Delivered` in your records and note the included **7 days of free bug fixes after delivery** (Signature). Offer optional maintenance at ₹500–1,000/month and/or the Care Plan (₹2,500/year, optional) — includes 1–2 small updates/month + priority WhatsApp support.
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
- **Every demo has 3 plan versions** — Launch (₹10k) / Growth (₹20k) / Signature (₹30k) via the top switcher or `?plan=launch|growth|signature`: Launch is a light static landing page, Growth adds smooth spring reveals, counters, hover zoom, frosted nav, static ticker strips and (gym + advocate) hero background video, Signature adds the cinematic layer (focus-pull reveals & media, word-by-word hero & section titles, floating accents, left-to-right scrolling tickers on every demo, parallax + scroll progress), the AI Assistant and a Signature-only auto alert with a lead profile (name, role, education, experience) and business facts (services, hours/location, sample fees) on all 13 demos. Every demo also has a sample team / expert profiles section that previews the plan limit — Launch 1, Growth 3, Signature 5 visible profiles. The alert lead avatar uses the matching profile photo (`profile.photo` in `AI_ALERTS`), falling back to initials if the image fails. The alert is hidden in Launch/Growth, dismissible, auto-hides after ~12s and "Ask AI Assistant" opens the AI panel. The gym alert and gym page highlight open/close hours (hero badge, contact card and footer). Demo previews always play the selected tier's motion even when the device has OS Reduce Motion enabled (Launch is the static tier; the landing site itself still respects `prefers-reduced-motion`).
- **Advocate hero video:** `demos/advocate.html` uses `assets/video/advocate-hero.mp4` (Lady Justice statue, stock footage from Mixkit — free license) with a local poster `assets/img/advocate-hero-poster.jpg`; it plays in Growth + Signature and is hidden (static poster) in Launch.
- **Landing hero has 4 themes** (mango → coral → mocha → matcha) that auto-change every 4.2 seconds, pause on hover, and lock when a dot is clicked.
- **Demo gallery modal** has an iframe preview + "Open in new tab" + "Use this demo".
- **Signup/login validation:** name, phone (10 digits), email, password (min 6), confirm password, terms checkbox; duplicate email/phone blocked in local mode. Local mode stores a salted SHA-256 hash (no plaintext password in localStorage); cloud mode uses Supabase Auth.
- **Session-aware navigation:** after login, "Log in" → "My dashboard".
- **Admin:** search, status filter, order modal, quick reply hints, WhatsApp reply link, CSV export, double-confirm clear data.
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
- **Changing the WhatsApp number:** change only `whatsapp` in `config.js`. `admin.html`/`dashboard.js`/`index.html` all pull from it. The WhatsApp link in `404.html` and `terms.html` is hardcoded — find and update it too (`wa.me/917828854123`). The number stays behind “Chat with us” / “Chat on WhatsApp” buttons; it is not printed as text on the site.
- **Formspree:** fill `formEndpoint` in `config.js`. The endpoint must be live before you test it in local preview.

---

## 12. Pre-launch checklist

- [ ] WhatsApp number and (optional) email/instagram/formEndpoint are correct in `config.js`.
- [ ] Admin passcode has been changed (`tools/passcode.html` → hash → `config.js`), and the new passcode is noted somewhere safe.
- [ ] **Clear all data** has been run in admin after testing (no dummy clients/orders left).
- [ ] `index.html`'s `og:image` is a full URL.
- [ ] `robots.txt` and `sitemap.xml` use your domain.
- [ ] (Optional) `googleSiteVerification`, `analytics.ga4` / `analytics.plausibleDomain` filled in `config.js`, Search Console verified, sitemap submitted and analytics tested.
- [ ] Sent a test brief from another device and tested **Import brief** (TXB1… code) in admin.
- [x] Local mode tested: signup → logout → **Forgot?** password reset → login with the new password. Cloud mode tested on 27 Dec 2026: real signup/login/brief sync across two fresh browser contexts + RLS checks; test one **password-reset email link** once with a real inbox (built-in sender is rate-limited).
- [x] Cloud mode is ON: Therootx Supabase project `eskosstfjjoezexuryyv` — `supabase/schema.sql` run, Site URL + Redirect URLs saved, `vendor/supabase.min.js` deployed, and only the **publishable** key (not secret/`service_role`) is in `config.js`.
- [ ] Demo pages' sample phone numbers/testimonials remain labelled "(demo)" (to be replaced on client sites).
- [ ] `.nojekyll` file is uploaded (GitHub Pages).
- [ ] Opened the live URL on mobile (phone): gallery, modal, signup, dashboard form, admin passcode, 404 page all checked.

---

## 13. Credits & licenses

- **Photos (for demo pages):** [Unsplash](https://unsplash.com) — free to use under the Unsplash License. These are for fictional demo businesses; use your/client's own photos on a real client site. The demo page footers credit "Unsplash photos".
- **Profile photos (for demo profile cards + alert lead):** [Pexels](https://www.pexels.com) — free to use under the Pexels License, downloaded as 400×400 face-cropped stock placeholders into `demos/assets/img/profiles/` (the first two advocate photos and the portfolio founder photo are crops of existing demo images). They are stock placeholders, not real people; the profiles section says "Sample profiles (stock photos)" and the terms page explains this.
- **Stock video (advocate demo hero):** [Mixkit](https://mixkit.co) — free stock video license; “Lady of Justice at the Dublin Castle in Ireland” (clip 11041), trimmed/re-encoded for the web as `demos/assets/video/advocate-hero.mp4`.
- **Fonts:** Google Fonts (Anton, Instrument Serif, Space Grotesk, Caveat, Playfair Display, Cormorant Garamond, Bebas Neue, Outfit, Fraunces, Manrope, DM Serif Display, Inter, Bodoni Moda, Archivo, Bricolage Grotesque, Plus Jakarta Sans, Marcellus, Mulish, Unbounded, Sora, Lora, and a few demo-specific ones) — all open-source (OFL).
- **SHA-256:** `vendor/sha256.min.js` (js-sha256, MIT license).
- **Supabase JS SDK v2:** `vendor/supabase.min.js` (`@supabase/supabase-js`, MIT license; loaded only when cloud mode is configured).
- **Code, design, copy:** built for Therootx Studio.

---

## 14. Quick troubleshooting

| Problem | Solution |
|---|---|
| Theme auto-cycle not showing | Even with "Reduce Motion" on, the cycle still runs (instant colour swap); the first change happens 4.2 seconds after page load. Clicking a dot locks it — refresh to resume auto. |
| Data gone after signup | You cleared browser data or used another browser/incognito. In local mode data lives in localStorage (see section 6). In cloud mode the account is in Supabase — just log in again on the new device. |
| Client's order not showing in admin | Admin reads this browser's localStorage only (+ imported brief codes). In cloud mode check **Supabase → Table Editor → orders** (all devices); in local mode paste the `TXB1.…` brief code from their WhatsApp message into **Import brief** (or use Formspree/email). |
| Password reset not working | Local mode: reset works only in the same browser/device where the account was created, and both email + WhatsApp number must match. Cloud mode: the reset link must be opened on the same device/browser where it was requested, is single-use and expires in ~1 hour; check `SUPABASE_SETUP.md` section 9. |
| Cloud login not working / "Cloud login script could not load" | Check `supabase.url` + `supabase.anonKey` in `config.js`, make sure `vendor/supabase.min.js` is deployed, `supabase/schema.sql` was run and the live URL is in Supabase Redirect URLs (`SUPABASE_SETUP.md`). |
| Analytics/Search Console not verifying | The custom domain + HTTPS must be live first, then fill the ID/verification value in `config.js` and push; GA4/Plausible can take a few hours to show data. |
| Fonts not loading with `python3 -m http.server` | Check your internet connection (Google Fonts loads online). Fallback fonts are already set for offline use. |
| 404 on GitHub Pages | Check that `index.html` is at the repo root (not inside a folder), `.nojekyll` is uploaded, and branch + `/ (root)` are selected in Settings → Pages. |
| Custom domain says "not found" | Check the DNS records and the custom domain spelling in GitHub Pages settings; wait up to 24 hours; uncheck Enforce HTTPS and open the page to check. |

---

If you want to change anything — colours, text, prices, add a new demo, or turn on the built-in Supabase cloud login — the structure is clear: HTML/CSS/JS are all in readable single-file form. Happy shipping! ✦
