/* ============================================================
   THEROOTX STUDIO — SITE CONFIG
   ------------------------------------------------------------
   Change your details here and the whole website updates.
   1) whatsapp  -> country code included, no + or spaces
   2) email     -> optional (leave blank to show WhatsApp only)
   3) instagram -> optional full URL
   4) formEndpoint -> optional Formspree/Getform URL (email copy of briefs)
   5) adminPassHash -> SHA-256 hash for admin.html
      (generate a new hash with tools/passcode.html)
   6) analytics  -> optional GA4 / Plausible IDs (blank = no tracking)
   7) demos -> demo gallery data (cards are built from this)
   8) loginEnabled -> client login/signup switch (OFF for now)
   9) supabase -> optional real multi-device login (see SUPABASE_SETUP.md)
   ============================================================ */

window.THEROOTX_CONFIG = {
  brand: "therootx",
  tagline: "Websites that sell.",
  whatsapp: "917828854123",
  email: "",
  instagram: "",
  formEndpoint: "",

  // Client login / signup (OFF for now).
  // false = no login needed: visitors go straight to the brief form
  //         (dashboard.html), briefs are saved in this browser + sent on
  //         WhatsApp. auth.html redirects to dashboard.html and the Supabase
  //         SDK is never loaded.
  // true  = bring back login/signup using the Supabase project below.
  loginEnabled: false,

  // Real multi-device login + brief sync — Therootx Supabase project
  // (Mumbai / ap-south-1, free tier). Only used when loginEnabled is true.
  // The publishable key is safe for browser code ONLY because Row Level
  // Security is enabled on every table (see supabase/schema.sql). NEVER put
  // the secret / service_role key here. Setup notes: SUPABASE_SETUP.md.
  supabase: {
    url: "https://eskosstfjjoezexuryyv.supabase.co",
    anonKey: "sb_publishable_ybbC4MQeyKIZOH6ld4FGOw_vvLF97hz"
  },

  // Google Search Console verification (optional). Choose the
  // "HTML tag" method in Search Console and paste the content="..." value here.
  // Blank = no meta tag.
  googleSiteVerification: "",

  // Optional analytics (setup steps are in the README). When left blank,
  // no analytics script loads — privacy-friendly default.
  analytics: {
    ga4: "",              // e.g. "G-XXXXXXXXXX"
    plausibleDomain: ""   // e.g. "therootx.in" (Plausible script)
  },

  // admin.html login (SHA-256 of passcode). Keep the passcode private.
  adminPassHash: "6ff48ec9ddb6cc88917e3574e43c578581a116b7b907de5cbc3d777c099ed058",

  plans: {
    launch: {
      id: "launch",
      name: "Launch",
      price: "₹10,000",
      priceShort: "10k",
      note: "Basic website for new businesses & local shops — up to 5 basic pages, 1 team / expert profile",
      timeline: "3 days after receiving content"
    },
    growth: {
      id: "growth",
      name: "Growth",
      price: "₹20,000",
      priceShort: "20k",
      note: "For growing brands — up to 8 custom pages, 3 team / expert profiles, smooth spring animations, animated counters & content polish",
      timeline: "10–14 days"
    },
    signature: {
      id: "signature",
      name: "Signature",
      price: "₹30,000",
      priceShort: "30k",
      note: "Up to 12 premium pages, 5 team / expert profiles, premium cinematic animation (word-by-word hero and section titles, focus-pull media, left-to-right scrolling tickers, parallax, scroll progress) + AI assistant included, payment gateway setup (gateway fees extra), Google Sheet order records, 7-day bug fixes + optional maintenance ₹500–1,000/month",
      timeline: "14–18 days"
    },
    ecom: {
      id: "ecom",
      name: "E-com Setup",
      price: "₹6,999",
      priceShort: "7k",
      note: "Complete e-commerce setup: store, delivery & orders, listings, logo & thumbnails + Amazon, Flipkart & Meesho seller setup",
      timeline: "10–14 days"
    },
    custom: {
      id: "custom",
      name: "Not sure yet",
      price: "Let's talk",
      priceShort: "custom",
      note: "Let's talk first, then decide",
      timeline: "Flexible"
    }
  },

  // Domain add-on: no fixed price is shown on the website — domains are
  // booked in the client's name at market/actual cost.
  domainAddon: "At actuals",

  // Optional paid add-ons (separate from plans, at extra cost)
  addons: {
    animation: {
      id: "animation",
      name: "Animation Pack",
      price: "₹7,999",
      priceShort: "8k",
      note: "Cinematic scroll scenes, word-by-word hero and section titles, focus-pull media, floating accents, left-to-right scrolling tickers, parallax, scroll progress, reveals and micro-interactions",
      timeline: "3–5 days extra"
    },
    ai: {
      id: "ai",
      name: "AI Assistant",
      price: "₹6,999",
      priceShort: "7k",
      note: "24/7 AI chat widget + WhatsApp handoff, trained on your site content; setup included, AI usage charges, if any, billed monthly at actual cost",
      timeline: "2–4 days extra"
    }
  },

  carePlan: {
    id: "care",
    name: "Care Plan",
    price: "₹2,500",
    period: "/ year",
    note: "Updates, backups, uptime checks and priority support after your website goes live"
  },

  categories: [
    { id: "all", label: "All demos" },
    { id: "food", label: "Food & Drink" },
    { id: "wellness", label: "Beauty & Wellness" },
    { id: "lifestyle", label: "Lifestyle & Living" },
    { id: "portfolio", label: "Portfolio" },
    { id: "business", label: "Business" }
  ],

  demos: [
    {
      slug: "cafe",
      name: "Brew & Co.",
      category: "food",
      label: "Café & Bakery",
      tagline: "Bold coffee-shop site with 4 live themes, menu & drink carousel.",
      color: "#f2a44a"
    },
    {
      slug: "restaurant",
      name: "Tadka House",
      category: "food",
      label: "Restaurant",
      tagline: "Warm North-Indian restaurant site with tabbed menu & table booking.",
      color: "#6e1b14"
    },
    {
      slug: "salon",
      name: "Glow Room",
      category: "wellness",
      label: "Salon & Spa",
      tagline: "Soft, elegant salon site with services, gallery & booking form.",
      color: "#e9765b"
    },
    {
      slug: "gym",
      name: "IronPulse",
      category: "wellness",
      label: "Gym & Fitness",
      tagline: "High-energy gym site with programs & membership plans.",
      color: "#d9ff3f"
    },
    {
      slug: "clinic",
      name: "CareWell Clinic",
      category: "wellness",
      label: "Clinic & Health",
      tagline: "Clinic site with services, appointments & online WhatsApp/video consult (₹900).",
      color: "#0f6b63"
    },
    {
      slug: "realestate",
      name: "Keynest Realty",
      category: "lifestyle",
      label: "Real Estate",
      tagline: "Premium property site with listings, search bar & advisor CTA.",
      color: "#101c2c"
    },
    {
      slug: "fashion",
      name: "Threadly",
      category: "lifestyle",
      label: "Fashion & Boutique",
      tagline: "Editorial fashion storefront with new-arrival grid & lookbook.",
      color: "#c2282f"
    },
    {
      slug: "travel",
      name: "Wanderly",
      category: "lifestyle",
      label: "Travel & Tours",
      tagline: "Bright travel agency site with destinations & holiday packages.",
      color: "#0d6e6e"
    },
    {
      slug: "events",
      name: "Shubh Events",
      category: "lifestyle",
      label: "Weddings & Events",
      tagline: "Elegant event planner site with gallery & enquiry form.",
      color: "#5a1a25"
    },
    {
      slug: "portfolio",
      name: "Aarav Mehta",
      category: "portfolio",
      label: "Personal Portfolio",
      tagline: "Bold personal portfolio for designers, developers & freelancers.",
      color: "#ff5b2e"
    },
    {
      slug: "agency",
      name: "Pixelory",
      category: "business",
      label: "Digital Agency",
      tagline: "Dark, bold agency site with services, numbers & case studies.",
      color: "#8f6bff"
    },
    {
      slug: "coaching",
      name: "BrightMinds",
      category: "business",
      label: "Coaching & Tuition",
      tagline: "Friendly coaching site with courses, results & demo-class form.",
      color: "#1f4fd8"
    },
    {
      slug: "advocate",
      name: "Niti Legal",
      category: "business",
      label: "Law Firm & Advocate",
      tagline: "Refined chamber site with practice areas, process & consultation booking.",
      color: "#14231e"
    }
  ]
};
