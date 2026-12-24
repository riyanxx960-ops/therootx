# Therootx Studio — Website + 12 Live Demos + Client Portal

Ye ek **100% static website** hai (HTML + CSS + JS, koi build step nahi). Isme 4 cheezein ek saath hain:

1. **Landing page** (`index.html`) — theme badalne wala hero, 12 ready demos ki gallery (filter + live preview modal), process, pricing, FAQ aur black "Open for your website project" CTA.
2. **12 alag demo websites** (`demos/*.html`) — har demo ka apna design, colours, fonts aur content.
3. **Client portal** (`auth.html` + `dashboard.html`) — register/login karo, demo chuno, project brief bhejo.
4. **Admin panel** (`admin.html`) — passcode se khulta hai; saare briefs, clients, status/notes update aur CSV export.

Sab kuch folder ke andar hai — `therootx/` ko copy karo, host karo, done.

---

## 1. Folder me kya hai

```
therootx/
├── index.html            # Landing page
├── 404.html              # Branded "page not found" page (GitHub Pages ise automatically use karta hai)
├── terms.html            # Terms, Privacy & Cancellation/Refund policy (signup checkbox + footer se linked)
├── styles.css            # Landing page ki CSS
├── app.js                # Landing page ka JS (theme switch, gallery, modal, mobile nav)
├── config.js             # ⭐ Sabse zaroori file — WhatsApp number, prices, demos, admin hash
├── store.js              # localStorage store (users, orders, admin session, WhatsApp link, CSV)
├── portal.css            # Auth + dashboard + admin ki shared CSS
├── portal-lang.js        # Portal ka EN (default) / Hinglish toggle layer (landing ke saath shared)
├── analytics.js          # Optional GA4 / Plausible / Search Console hook (default me kuch load nahi karta)
├── auth.html / auth.js           # Login / Signup / Password reset
├── dashboard.html / dashboard.js # Client dashboard + project brief form
├── admin.html / admin.js         # Admin panel
├── favicon.svg
├── vendor/sha256.min.js  # SHA-256 library (admin passcode hash ke liye)
├── tools/passcode.html   # Naya admin passcode → hash banane ka tool
├── assets/
│   ├── og-image.jpg      # Social share image (WhatsApp par link bhejne par dikhti hai)
│   └── shots/            # 12 demo thumbnails ({slug}.jpg)
├── demos/
│   ├── assets/
│   │   ├── base.css      # Demo pages ki shared chhoti CSS (reset + floating demo badge)
│   │   ├── demo.js       # Demo badge, demo form ka fake submit, mobile menu, year
│   │   └── img/          # Demo photos (Unsplash se, demo ke liye)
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
│   └── coaching.html     # BrightMinds — Coaching / Tuition
├── robots.txt            # (Custom domain lagane par sitemap URL update karein)
├── sitemap.xml           # (Custom domain lagane par URLs update karein)
├── .nojekyll             # GitHub Pages ke liye — ise delete na karein
└── README.md
```

---

## 2. Local preview kaise karein

**Sabse aasaan tarika (recommended):** folder ke andar terminal kholo aur ye chalao:

```bash
cd "/Users/noxbornhurt/Documents/Default Project/therootx"
python3 -m http.server 8000
```

Phir browser me kholo: **http://localhost:8000**

> `index.html` par double-click karke bhi khol sakte ho, lekin `python3 -m http.server` better hai — fonts, iframe preview modal aur localStorage sab cleanly kaam karte hain.
> Mobile par test karna ho to laptop aur phone same Wi-Fi par rakho, phir phone me kholo: `http://<laptop-ka-local-ip>:8000` (Mac par IP `ipconfig getifaddr en0` se milega).

Port 8000 busy ho to `8000` ki jagah `8080` ya `3000` likh do.

> **Live URL (GitHub Pages):** `https://riyanxx960-ops.github.io/therootx/` — repo public hai aur site live deploy ho chuki hai. Custom domain baad me connect kar sakte ho.

---

## 3. Admin panel kaise kholein

1. Browser me kholo: `http://localhost:8000/admin.html` (live: `https://riyanxx960-ops.github.io/therootx/admin.html`).
2. Default passcode owner ko alag se diya gaya hai (public repo me literal passcode nahi likha).
3. Login 2 ghante ke liye valid rehta hai; "Lock panel" se turant band kar sakte ho.

### Apna passcode kaise badlein (zaroor karein)

1. `tools/passcode.html` kholo (browser me).
2. Naya passcode type karo → **Generate hash** par click karo.
3. Jo 64-character hash mile, use `config.js` me `adminPassHash: "..."` me purane hash ki jagah paste kar do.
4. File save karo → ab naya passcode lagu ho jayega. (Purana passcode kaam nahi karega.)

> **Honest note:** Ye passcode sirf casual access rokne ke liye hai (SHA-256 hash browser me check hota hai). Isme koi sensitive server data nahi hai — briefs sirf usi browser ke localStorage me hote hain. Bank details, passwords ya documents kabhi isme mat daalo/maango.

---

## 4. `config.js` — kya-kya badal sakte ho

| Field | Kya karta hai |
|---|---|
| `brand`, `tagline` | Brand naam / tagline |
| `whatsapp` | WhatsApp number **country code ke saath, bina `+` ya space** (default `917828854123`). Saare WhatsApp buttons isi se bante hain. |
| `phoneDisplay` | Jo number screen par dikhega (default `+91 78288 54123`) |
| `email` | Optional. Bharne par footer me email link dikhega. Khali chhodo to nahi dikhega. |
| `instagram` | Optional. Poora URL daalo (jaise `https://instagram.com/therootx`). Bharne par footer me Instagram link dikhega. |
| `formEndpoint` | Optional. Formspree/Getform URL. Bharne par brief submit hone ke baad details (brief code ke saath) email par bhi jaate hain. |
| `googleSiteVerification` | Optional. Google Search Console "HTML tag" method ka `content="..."` value. Bharne par landing + terms par verification meta tag lag jata hai. |
| `analytics.ga4` / `analytics.plausibleDomain` | Optional. GA4 measurement ID (`G-...`) ya Plausible domain. Khali = koi analytics script load nahi hoti (default privacy-friendly). |
| `adminPassHash` | Admin passcode ka SHA-256 hash (upar section 3 dekho). |
| `domainAddon` | Domain pricing note (default `"At actuals"` — site par koi fixed domain price nahi dikhaya jata). |
| `plans` | Plan names / prices / notes — dashboard aur WhatsApp ticket me use hote hain. |
| `categories`, `demos` | Gallery ke filters aur 12 demo cards. Naya demo add karna ho to yahan entry banao, `assets/shots/{slug}.jpg` thumbnail daalo, aur `demos/{slug}.html` banao. |

**Pricing note:** `config.js` ke `plans` (Launch ₹10,000, Growth ₹20,000, Signature ₹30,000, E-com Setup ₹6,999, Not sure yet) dashboard/brief me use hote hain. Landing page ke pricing grid me sirf **3 cards** hain — Launch, Growth, Signature; **E-com Setup (`₹6,999`) ka apna alag A-to-Z section `#ecom` me hai** (pricing grid me duplicate card nahi hai), aur E-com offer JSON-LD, FAQ, chat, config aur dashboard plan selector me hai. Landing page ke pricing cards, FAQ answers aur WhatsApp plan text `index.html` me seedhe likhe hain. Agar price badalna ho to **dono jagah** (`config.js` + `index.html` pricing/FAQ/ecom sections + JSON-LD) check kar lena.

### WhatsApp + brief code + Formspree setup (optional)

- WhatsApp: kuch setup nahi chahiye — `config.js` me number sahi ho to brief bhejne par "WhatsApp par bhejo" button pre-filled message ke saath khulta hai (order ID, demo, package, business name, brief sab included).
- **Brief code (cross-device handoff, zero setup):** har WhatsApp message (aur optional email payload) ke end me ek compact `TXB1.…` code hota hai jisme brief ki poori detail encode hoti hai. Client kisi bhi device se bheje — aap us WhatsApp message/code ko admin panel me **Import brief** box me paste karke apne device par load kar sakte ho. Duplicate code safely skip ho jata hai. Code encrypted nahi hai — sirf Therootx ke saath share karna chahiye (terms me likha hai).
- Formspree (optional): [formspree.io](https://formspree.io) par free account bana kar ek form banao, uska endpoint URL `config.js` me `formEndpoint` me daal do. Ab har brief WhatsApp ke saath-saath email par bhi aayega (same `TXB1.…` brief code email body me bhi hota hai).

---

## 5. Client portal ka flow

1. Client `index.html` par demo dekhta hai → **"Use this demo →"** par click karta hai → `auth.html?mode=signup&next=dashboard.html?demo=cafe` khulta hai.
2. Signup me **naam, WhatsApp number, email, password (confirm) aur terms checkbox** bharta hai. (Signup ke baad login bhi wahi details se hota hai — email ya phone + password.)
3. Dashboard khulta hai jisme chuna hua demo + plan pre-selected hote hain. Brief form me:
   - Demo (12 me se koi bhi), business naam, category, city, deadline
   - Package (Launch / Growth / Signature / E-com Setup / Not sure yet)
   - Domain: "Naya domain chahiye (at actuals)" ya "Mera domain hai" (domain name input ke saath)
   - Pages (Home, About, Services/Menu, Gallery, Reviews, Pricing, Contact, Booking form, FAQ…)
   - Features (WhatsApp button, Click-to-call, Google Maps, Instagram link, Animations, Payment/UPI, Hindi+English, Offer banner…)
   - Notes (up to 600 characters)
4. Submit karne par **order ID** (jaise `BW-547-F8`) milta hai aur success panel par **Brief code** (`TXB1.…`) dikhta hai (copy button ke saath). Client:
   - **WhatsApp par brief bhejo** (pre-filled message ke saath `wa.me` link, jisme brief code bhi included hai) — ye primary handoff hai
   - chahe to "Brief copy karo" se text copy kare
   - chahe to email par bheje (agar Formspree set hai — payload me `briefCode` field bhi jaata hai)
5. Client "My projects" me apne saare orders aur status dekh sakta hai. Logout/login kaam karta hai. Password bhool jaye to login form me **Forgot?** → registered email + WhatsApp number + naya password daal kar **usi device/browser** par reset kar sakta hai (static site me email OTP nahi hota).
6. Aap **admin.html** me wahi browser khol kar (same browser + same origin par localStorage shared hota hai) order dekhte ho, status badalte ho (`New → Review → In progress → Delivered`, ya `Cancelled`), "Quick reply hint" ya apna note likh kar "Save" karte ho, aur **"WhatsApp reply bhejo"** se updated status/note ke saath client ko reply bhejte ho.
7. **Doosre device se aaya brief:** admin panel me **Import brief** button dabao → client ke WhatsApp message (ya sirf `TXB1.…` code) ko paste karo → **Import brief** (ya clipboard se paste) → brief aapke device ke admin panel + stats + clients me load ho jayega. Wahi code dobara paste karne par "duplicate skipped" message aata hai, dobara add nahi hota.
8. Admin me **Projects / Clients / Automation** tabs, search, status filter, "Brief copy karo", "Number copy karo", **CSV export** aur "Clear all data" (double confirm) bhi hai.
9. **Language:** landing, auth, dashboard aur admin sab **English default** hain; top-right `हिं` / `EN` toggle se Hinglish switch hota hai (choice `therootx_lang_v1` me yaad rehti hai aur landing ↔ portal shared hai).

> **Demo forms ka farq:** `demos/*.html` ke andar jo forms hain (table booking, appointment, enquiry, demo class, etc.) wo **sirf demo** hain — submit karne par koi data kahin save/nahi jata, bas ek green confirmation box dikhta hai. Asli lead capture portal ke brief form se hota hai (ya client ki final site par aap WhatsApp/Formspree/Google Form jod sakte ho).

---

## 6. Data kahan save hota hai — bilkul sach

Ye site **front-end only** hai. Koi server/database nahi hai. Isliye:

- **Users, orders, session aur admin session sab browser ke `localStorage` me hain** (keys: `therootx_users_v1`, `therootx_orders_v1`, `therootx_session_v1`, `therootx_admin_v1`).
- Iska matlab:
  - Client ka brief **sirf usi browser/device** me save hota hai jahan se usne form bhara. Aapke laptop ke browser me wo automatically **nahi** dikhega.
  - Aap admin.html apne browser me kholo ge to wahan sirf wahi orders dikhenge jo usi browser me bane hain (isliye testing ke baad "Clear all data" kar dena, taaki aapke asli clients ke saath dummy entries na mix hon).
  - Private/incognito window, doosra browser, ya "Clear site data" karne par data chala jata hai.
  - Admin panel ka data aur client ka data alag devices par alag hote hain — ye **real multi-user backend nahi hai**.
- Isliye asli business ke liye **WhatsApp handoff primary hai** (client ka brief seedha aapke WhatsApp par aata hai). Client ke WhatsApp message me jo `TXB1.…` **brief code** hota hai, use admin me **Import brief** se kisi bhi device par load kar sakte ho — isse cross-device gap fill hota hai bina server ke. **CSV export** aapke browser ke orders ka backup hai. Har order WhatsApp/email par bhi save rakho.
- **Brief code ki limits:** ye code client ke message me plain text hota hai (encrypted nahi), isliye brief ki details sirf Therootx ke saath share karni chahiye. Code me sirf brief ki fields hoti hain — password ya payment details kabhi include nahi hote.
- **Password reset ki limit:** static site me email/SMS OTP nahi ho sakta; reset sirf same browser/device par kaam karta hai jahan account bana tha, aur registered email + WhatsApp number dono match hone chahiye.

### Agar sach me multi-device portal chahiye (upgrade path)

1. **Sabse aasaan:** Formspree/Getform + WhatsApp hi rakho (zero backend, free). Client ka brief aapke email + WhatsApp par aata hai; portal sirf form-fill karne ke liye use hota hai.
2. **Firebase (Firestore + Auth) ya Supabase (Postgres + Auth):** free tier me real accounts + orders multi-device sync ho jayenge. `store.js` ke functions (`signup`, `login`, `createOrder`, `listOrders`, `updateOrder`) ko API calls se replace karna hoga; UI waisi hi rahegi.
3. **Google Sheets:** Formspree/Google Apps Script webhook se briefs seedha Google Sheet me bhej sakte ho (tab bhi multi-device backup milta hai).

---

## 7. Site ko live kaise karein (GitHub Pages — ₹0 hosting)

> **Current live site:** `https://riyanxx960-ops.github.io/therootx/` — ye already GitHub Pages par deploy hai (public repo `riyanxx960-ops/therootx`). Neeche wale steps dobara deploy karne ya kisi dusre GitHub account par daalne ke liye hain.

GitHub Pages static sites ke liye free hai, HTTPS bhi free milta hai, aur `therootx/` ki saari links relative hain — isliye ye `https://<username>.github.io/<repo-name>/` jaise subfolder par bhi sahi chalega.

### Step-by-step (bina coding, browser se)

1. [github.com](https://github.com) par login karo (account nahi hai to bana lo).
2. **New repository** banao, naam jaise `therootx`, Public rakho (Private repo par free GitHub Pages nahi milta unless plan ho), "Add a README" ko unchhoda (blank).
3. Repository me **Add file → Upload files** par click karo.
4. Apne computer se `therootx` folder ke **andar ki saari files aur folders** drag karo:
   - `index.html`, `styles.css`, `app.js`, `config.js`, `store.js`, `portal.css`, `portal-lang.js`, `analytics.js`, `auth.html`, `auth.js`, `dashboard.html`, `dashboard.js`, `admin.html`, `admin.js`, `favicon.svg`, `404.html`, `terms.html`, `robots.txt`, `sitemap.xml`, `README.md`
   - folders: `assets/`, `demos/`, `tools/`, `vendor/`
   - **`.nojekyll`** file bhi upload karo (hidden file hai; Finder me `Cmd + Shift + .` se dikhegi). Isse GitHub Pages aapki files ko bina chhede serve karta hai.
   - **`therootx` folder ko khud upload mat karo** — andar ki cheezein upload karo, taaki `index.html` root par ho.
5. Neeche **Commit changes** par click karo.
6. Repository me **Settings → Pages** kholo.
   - **Source:** `Deploy from a branch`
   - **Branch:** `main` (ya `master` jo repo me ho) aur folder `/ (root)` → **Save**.
7. 1–2 minute wait karo. Settings → Pages par URL dikhega:
   `https://<username>.github.io/therootx/`
8. Khol kar check karo: landing page, koi bhi demo, signup/login, admin panel, mobile view.

### Git se upload karna ho (optional, terminal)

Repo already GitHub par bana ho to:

```bash
cd "/Users/noxbornhurt/Documents/Default Project/therootx"
git init
git add .
git commit -m "Therootx studio website + 12 demos + client portal"
git branch -M main
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```

Phir Settings → Pages me branch `main` / root select kar lo.

### Alternative: Cloudflare Pages

1. [dash.cloudflare.com](https://dash.cloudflare.com) → **Workers & Pages → Create → Pages → Upload assets** (ya Git connect karo).
2. Project naam `therootx` rakho, `therootx` folder ki saari files upload karo (build command khali, output directory `/` ya `.`).
3. Free plan par bhi custom domain + HTTPS mil jata hai; static file size limit GitHub se zyada generous hai.

### Custom domain lagane par ye 3 cheezein update karein

Abhi `index.html` ka `og:image`, `robots.txt` aur `sitemap.xml` live GitHub Pages URL (`https://riyanxx960-ops.github.io/therootx/`) par set hain. Custom domain connect hone ke baad:

| File | Kya badalna hai |
|---|---|
| `index.html` | `og:image`: `https://aapka-domain.com/assets/og-image.jpg` (WhatsApp/Facebook par preview image ke liye). |
| `robots.txt` | `Sitemap: https://aapka-domain.com/sitemap.xml` |
| `sitemap.xml` | Sab `https://riyanxx960-ops.github.io/therootx/` ko `https://aapka-domain.com/` se replace karo. |
| `404.html` | Project-site subfolder ke alawa custom domain/rename repo par base path apne aap adjust hota hai; kuch manual nahi. |

> `VITE`/build jaisa koi step nahi hai. File save karo, repo me upload/commit karo, 1–2 minute me live.

---

## 8. Domain kharidna + connect karna

### Domain kahan se khareedein

- **Namecheap, GoDaddy, Hostinger, BigRock** ya **Cloudflare Registrar** (Cloudflare sabse sasta renewal deta hai, lekin uske liye domain pehle kisi aur registrar se lena padta hai ya transfer karna padta hai).
- Typical price: `.in` ₹700–1,200/saal, `.com` ₹900–1,600/saal (pehle saal ke offers kam ho sakte hain). Ye **actual registrar cost** hai — website par koi fixed domain price nahi dikhaya jata; domain client ke naam par actual cost par book hota hai aur DNS + SSL connect karna free hai. Renewal har saal actual cost par client ko bataya jayega (~₹1,000–1,500/saal typical).
- **Hamesha domain client ke naam/email par khareedo** (owner contact unka ho) — aap sirf manage karke handover karo. Isse trust banta hai aur future me transfer aasaan hota hai.
- Domain ka naam short, bolne me aasaan aur business se match kare — jaise `sharmachai.in`, `glowroompatna.com`.

### GitHub Pages se connect kaise karein

1. Domain khareedne ke baad registrar ke **DNS settings** kholo.
2. **Apex domain (therootx.in / therootx.com — bina www)** ke liye 4 `A` records banao:
   | Type | Name | Value |
   |---|---|---|
   | A | `@` | `185.199.108.153` |
   | A | `@` | `185.199.109.153` |
   | A | `@` | `185.199.110.153` |
   | A | `@` | `185.199.111.153` |
   Aur `www` ke liye 1 `CNAME` record:
   | Type | Name | Value |
   |---|---|---|
   | CNAME | `www` | `<username>.github.io` |
3. GitHub par repo → **Settings → Pages → Custom domain** me apna domain daalo (`therootx.in` ya `www.therootx.in`) → **Save**.
4. GitHub domain verify karne ke baad **Enforce HTTPS** par tick kar do (kabhi 5–30 min lag sakte hain jab tak SSL certificate ban jaye).
5. DNS propagate hone me 15 minute se 24–48 ghante lag sakte hain. Check karne ke liye terminal me:
   ```bash
   dig +short therootx.in A
   dig +short www.therootx.in CNAME
   ```
   (Output me upar wale 4 GitHub IPs aur `<username>.github.io` dikhna chahiye.)
6. **Cloudflare Pages** use kar rahe ho to Cloudflare me domain add karna sabse aasaan hai — nameservers Cloudflare ke set kar do, phir Pages → Custom domain me click karke record auto ban jate hain (proxy ON = orange cloud, SSL mode Full).

> Domain connect hone ke baad hi Google Search Console me `sitemap.xml` submit karo aur `index.html` ka `og:image` full URL karo. Jab tak custom domain nahi hai, GitHub Pages wala URL bhi kaam karta rahega — dono ek saath serve hote hain.

### Custom domain, Search Console aur Analytics — owner account steps

Ye teeno cheezein owner ke apne accounts/domain ke bina activate nahi ho sakti; code me hooks already ready hain:

1. **Custom domain (GitHub Pages):**
   - Upar wale DNS records set karo → repo **Settings → Pages → Custom domain** me domain daalo → Save → **Enforce HTTPS** tick karo.
   - GitHub apne aap repo ke root me `CNAME` file bana deta hai (ya khud `CNAME` file banao jisme sirf `therootx.in` likha ho). Ise delete mat karna.
   - `index.html` ka `og:image` full URL, `robots.txt` ka sitemap URL aur `sitemap.xml` ke URLs naye domain par update karo (table upar dekho).
2. **Google Search Console verification:**
   - [search.google.com/search-console](https://search.google.com/search-console) → **Add property** → apna domain ya URL-prefix property add karo.
   - **HTML tag** method chuno → jo `<meta name="google-site-verification" content="...">` mile, usme ka `content` value copy karke `config.js` me `googleSiteVerification: "..."` daalo. Push karne ke baad landing/terms page par ye meta tag automatically lag jayega (analytics.js).
   - Verify hone ke baad **Sitemaps** me `sitemap.xml` submit karo aur **URL Inspection** se homepage index karwao.
3. **Analytics (GA4 ya Plausible — koi ek):**
   - **GA4:** [analytics.google.com](https://analytics.google.com) → Admin → Create property → Data stream (Web) → Measurement ID (`G-XXXXXXXXXX`) copy karke `config.js` me `analytics.ga4` daalo.
   - **Plausible (privacy-friendly, paid):** [plausible.io](https://plausible.io) par site add karke domain (`therootx.in`) `config.js` me `analytics.plausibleDomain` daalo.
   - Khali chhodne par koi analytics script load nahi hoti. Analytics sirf landing + terms par load hoti hai; auth/dashboard/admin par nahi. Terms page ke section 06 me iski privacy note already hai.
4. **Terms:** cancellation/refund wording ab clear stage-wise table ke saath hai, lekin high-value projects se pehle ek baar lawyer se review karwana best practice hai (page par ye honest note bhi diya hai).

---

## 9. Demo se client handover tak ka workflow

1. **Demo dikhao:** Client ko `https://aapka-domain.com/` ka gallery link bhejo, ya WhatsApp par specific demo link (`/demos/fashion.html`). Modal preview me "Live preview" se full screen bhi khul jata hai.
2. **Brief lo:** Client se bolo "Use this demo →" par click karke free account bana kar brief bheje — ya aap khud form bhar ke WhatsApp par order confirm karo. Brief me demo, business naam, city, pages, features, domain choice sab aata hai.
3. **Advance & ticket:** 50% advance (UPI/bank) lo, order ID (`BW-XXXX-XX`) ko apne records me note karo. Admin me status `In progress` set karo.
4. **Client ki custom site banao (demo as-is deliver na karo):**
   - Demo sirf style/quality reference ke liye hai — **kisi bhi plan me demo ya template deliver nahi hota**. Client ki site fresh custom build karo (naya file/repo, jaise `client-site`), apne design system aur client ke content ke saath.
   - Brand naam, logo, colours, photos (client ke), menu/services, WhatsApp number, address, timings, testimonials (asli, permission ke saath) aur forms client ke hisaab se banao.
   - Demo ka floating badge `demos/assets/demo.js` se aata hai — client site me demo script/badge bilkul use na karo. Client ki site me "demo" jaisa koi shabd ya fake `+91 98765 43210` number na bache.
   - Demo ke saare content (photos, testimonials, stats, prices) sample hain — client ke asli content aur permissions hi use karo.
5. **Preview share karo:** GitHub par alag repo/branch ya Cloudflare Pages preview URL se draft dikhao. 2 revision rounds (plan ke hisaab se) complete karo.
6. **Domain + live:** Custom domain client ke naam par kharido, DNS connect karo, Enforce HTTPS on karo. Balances 50% live hone se pehle lo.
7. **Handover:**
   - GitHub repo/ownership (ya collaborator) aur domain registrar login client ko transfer karo; ek "handover note" me repo URL, hosting, domain, DNS, admin/Contact details likh do.
   - Client ki site se Therootx credit footer hataana ho to hata do (optional).
   - Aap apne records se client ka final WhatsApp/order status `Delivered` mark karo aur Care Plan (₹2,500/saal, optional) offer karo — isme 1–2 small updates/month + priority WhatsApp support hota hai.
8. **Baad ke changes:** Chhote updates Care Plan me, ya per-task quote. Har change ke liye naya repo commit/backup rakho.

### Demo me kya-milta-hai vs kya replace karna hai

| Cheez | Demo website |
|---|---|
| Brand name, copy, colours | Fictional sample (jaise Brew & Co., Tadka House) |
| Phone number | `+91 98765 43210` (fictional, "demo" marked) |
| Photos | Unsplash photos (demo ke liye) |
| Testimonials / stats / results | Fictional sample, "(demo)" labelled |
| Forms | Sirf dikhawe ke liye — koi data save nahi hota |
| Floating badge | `demos/assets/demo.js` inject karta hai — client site me hata dena |
| Footer credit | "Website demo by Therootx ✦ therootx" — demo me rehne do, client site me optional |

---

## 10. Kyu ye site "trust" karne layak dikhti hai

- **Har demo alag design** — sirf recolour nahi: food, wellness, real estate, fashion, travel, events, portfolio, agency, coaching sab ka apna layout, typography aur content tone.
- **Landing hero 4 themes** (mango → coral → mocha → matcha) har 4.2 second me auto-badalta hai, hover karne par ruk jata hai, aur dot par click karne se lock ho jata hai.
- **Demo gallery modal** me iframe preview + "Open in new tab" + "Use this demo".
- **Signup/login validation:** naam, phone (10 digit), email, password (min 6), confirm password, terms checkbox; duplicate email/phone block; password ka salted SHA-256 hash store hota hai — plaintext password localStorage me nahi jata.
- **Session-aware navigation:** login ke baad "Log in" → "My dashboard".
- **Admin:** search, status filter, order modal, quick reply hints, WhatsApp reply link, CSV export, clear data double-confirm.
- **Accessibility:** skip link (landing), focus styles, `aria-label`s, `prefers-reduced-motion` support, semantic HTML, alt text on images, 404 page.
- **Responsive:** 390px mobile se 1440px+ desktop tak test kiya gaya hai — mobile menus, 1-col grids aur forms sab kaam karte hain.

---

## 11. Customize tips

- **Landing ka colour:** `styles.css` ke top par `:root` variables me brand colours hain. Har theme `.hero[data-theme="..."]` me define hai. (Sirf colour badalna ho to `styles.css` me hex values replace karo.)
- **Ek demo ka design:** us demo ki HTML file ke andar `<style>` block sabse upar hai — `:root` variables (colours, fonts) wahi badlo. Content aur images bhi usi file me hain.
- **Naya demo add karna:**
  1. `demos/mera-demo.html` banao (kisi existing demo ko base bana sakte ho, par `assets/base.css` aur `assets/demo.js` zaroor include karo).
  2. Screenshot le kar `assets/shots/mera-demo.jpg` me save karo (1280×889 JPG; hero section ka 1440×1000 screenshot resize karke).
  3. `config.js` ke `demos` array me entry add karo: `{ slug: "mera-demo", name, category, label, tagline, color }` (category `categories` me se koi id ho).
  4. Landing page automatically naya card + filter count dikha dega.
- **Naya plan / price badalna:** `config.js` ke `plans` + `index.html` ke pricing section, CTA text aur FAQ answers (teeno jagah) update karo.
- **WhatsApp number badalna:** sirf `config.js` me `whatsapp` (aur `phoneDisplay`) badlo. `admin.html`/`dashboard.js`/`index.html` sab wahi se lete hain. `404.html` me WhatsApp link hardcoded hai — use bhi badalna ho to line dhoondh lo (`wa.me/917828854123`).
- **Formspree:** `config.js` me `formEndpoint` bhar do. Local preview par test karne se pehle endpoint live hona chahiye.

---

## 12. Pehle live jaane se pehle checklist

- [ ] `config.js` me WhatsApp number, `phoneDisplay`, (optional) email/instagram/formEndpoint sahi hain.
- [ ] Admin passcode badala hai (`tools/passcode.html` → hash → `config.js`), aur naya passcode kahin safe note kiya hai.
- [ ] Admin panel me test ke baad **Clear all data** kiya hai (dummy clients/orders na dikhein).
- [ ] `index.html` ka `og:image` full URL ban gaya hai.
- [ ] `robots.txt` aur `sitemap.xml` me apna domain lag gaya hai.
- [ ] (Optional) `config.js` me `googleSiteVerification`, `analytics.ga4` / `analytics.plausibleDomain` bhar ke Search Console verify + sitemap submit + analytics test kiya hai.
- [ ] Doosre device se ek test brief bhej kar admin me **Import brief** (TXB1… code) test kiya hai.
- [ ] Signup → logout → **Forgot?** password reset → naye password se login test kiya hai (same browser).
- [ ] Demo pages ke sample phone numbers/testimonials waise hi "(demo)" labelled hain (client site me replace karne hain).
- [ ] `.nojekyll` file upload ho gayi hai (GitHub Pages).
- [ ] Live URL par mobile (phone) se kholi: gallery, modal, signup, dashboard form, admin passcode, 404 page sab check kiya.

---

## 13. Credits & licenses

- **Photos (demo pages ke liye):** [Unsplash](https://unsplash.com) — Unsplash License ke andar free to use. Ye fictional demo businesses ke liye hain; asli client site me apni/client ki photos use karo. Demo pages ke footer me "Unsplash photos" credit diya gaya hai.
- **Fonts:** Google Fonts (Anton, Instrument Serif, Space Grotesk, Caveat, Playfair Display, Cormorant Garamond, Bebas Neue, Outfit, Fraunces, Manrope, DM Serif Display, Inter, Bodoni Moda, Archivo, Bricolage Grotesque, Plus Jakarta Sans, Marcellus, Mulish, Unbounded, Sora, Lora, aur kuch demo-specific) — sab open-source (OFL) hain.
- **SHA-256:** `vendor/sha256.min.js` (js-sha256, MIT license).
- **Code, design, copy:** Therootx Studio ke liye banaya gaya.

---

## 14. Chhoti troubleshooting

| Problem | Solution |
|---|---|
| Theme auto-cycle nahi dikh raha | System me "Reduce Motion" on ho to bhi cycle chalta hai (instant colour swap); page load hone ke 4.2 second baad pehla change hota hai. Dot par click karte hi lock ho jata hai — refresh karne par wapas auto. |
| Signup ke baad data gayab | Aapne browser ka data clear kiya ya doosra browser/incognito use kiya. Data localStorage me hai (section 6 padho). |
| Admin me client ka order nahi dikh raha | Client ne apne device/browser se brief bheja hoga — uske localStorage me hai, aapke me nahi. Client ke WhatsApp message me aaye `TXB1.…` brief code ko admin me **Import brief** me paste karo (ya Formspree/email se brief lo). |
| Password reset kaam nahi kar raha | Reset sirf usi browser/device par chalta hai jahan account bana tha, aur email + WhatsApp number dono registered hone chahiye. Doosre device par account dobara banao (ya WhatsApp par contact karo). |
| Analytics/Search Console verify nahi ho raha | Pehle custom domain + HTTPS live hona chahiye, phir `config.js` me ID/verification value bhar kar push karo; GA4/Plausible me data aane me kuch ghante lag sakte hain. |
| `python3 -m http.server` par fonts load nahi ho rahe | Internet connection check karo (Google Fonts online load hote hain). Offline demo ke liye fallback fonts already set hain. |
| GitHub Pages par 404 | Check karo `index.html` repo ke root me hai (folder ke andar nahi), `.nojekyll` upload hua hai, aur Settings → Pages me branch + `/ (root)` select hai. |
| Custom domain "not found" de raha | DNS records aur GitHub Pages custom domain spelling check karo; 24 ghante tak wait karo; Enforce HTTPS off karke page khol ke dekho. |

---

Koi bhi cheez badalni ho — colours, text, prices, naya demo, ya real backend (Firebase/Supabase) par shift karna ho — geometry clear hai: HTML/CSS/JS sab readable single-file structure me hai. Happy shipping! ✦
