/* ============================================================
   THEROOTX STUDIO — SITE CONFIG
   ------------------------------------------------------------
   Yahan apni details badlo, poori website update ho jayegi.
   1) whatsapp  -> country code ke saath, bina + ya space
   2) email     -> optional (khali chhodne par WhatsApp hi dikhega)
   3) instagram -> optional poora URL
   4) formEndpoint -> optional Formspree/Getform URL (email copy of briefs)
   5) adminPassHash -> admin.html ka SHA-256 hash
      (naya hash tools/passcode.html se banao)
   6) analytics  -> optional GA4 / Plausible IDs (khali = koi tracking nahi)
   7) demos -> demo gallery ka data (cards isi se bante hain)
   ============================================================ */

window.THEROOTX_CONFIG = {
  brand: "therootx",
  tagline: "Websites that sell.",
  whatsapp: "917828854123",
  phoneDisplay: "+91 78288 54123",
  email: "",
  instagram: "",
  formEndpoint: "",

  // Google Search Console verification (optional). Search Console me
  // "HTML tag" method chuno aur content="..." ki value yahan paste karo.
  // Khali = koi meta tag nahi.
  googleSiteVerification: "",

  // Optional analytics (README me setup steps hain). Khali chhodne par koi
  // analytics script load nahi hoti — privacy-friendly default.
  analytics: {
    ga4: "",              // jaise "G-XXXXXXXXXX"
    plausibleDomain: ""   // jaise "therootx.in" (Plausible script)
  },

  // admin.html login (SHA-256 of passcode). Passcode user ke paas private hai.
  adminPassHash: "6ff48ec9ddb6cc88917e3574e43c578581a116b7b907de5cbc3d777c099ed058",

  plans: {
    launch: {
      id: "launch",
      name: "Launch",
      price: "₹10,000",
      priceShort: "10k",
      note: "Basic website — naye businesses & local shops ke liye",
      noteEn: "Basic website for new businesses & local shops",
      timeline: "3 days",
      timelineHi: "3 din"
    },
    growth: {
      id: "growth",
      name: "Growth",
      price: "₹20,000",
      priceShort: "20k",
      note: "Growing brands ke liye — 8 custom pages tak + animations & content polish",
      noteEn: "For growing brands — up to 8 custom pages + animations & content polish",
      timeline: "10–14 days",
      timelineHi: "10–14 din"
    },
    signature: {
      id: "signature",
      name: "Signature",
      price: "₹30,000",
      priceShort: "30k",
      note: "12 pages tak, high-performance animated website + AI assistant included",
      noteEn: "Up to 12 pages, high-performance animated website + AI assistant included",
      timeline: "14–18 days",
      timelineHi: "14–18 din"
    },
    ecom: {
      id: "ecom",
      name: "E-com Setup",
      price: "₹6,999",
      priceShort: "7k",
      note: "Complete e-commerce setup: store, delivery & orders, listings, logo & thumbnails",
      noteEn: "Complete e-commerce setup: store, delivery & orders, listings, logo & thumbnails",
      timeline: "10–14 days",
      timelineHi: "10–14 din"
    },
    custom: {
      id: "custom",
      name: "Not sure yet",
      nameHi: "Abhi pakka nahi",
      price: "Let's talk",
      priceShort: "custom",
      note: "Pehle baat karte hain, phir decide karenge",
      noteEn: "Let's talk first, then decide",
      timeline: "Flexible",
      timelineHi: "Flexible"
    }
  },

  // Domain add-on: koi fixed price website par nahi dikhata — domain
  // client ke naam par, market/actual cost par book hota hai.
  domainAddon: "At actuals",

  // Optional paid add-ons (plans se alag, extra price par)
  addons: {
    animation: {
      id: "animation",
      name: "Animation Pack",
      price: "₹7,999",
      priceShort: "8k",
      note: "Premium scroll scenes, parallax, reveal FX aur micro-interactions",
      timeline: "3–5 days extra"
    },
    ai: {
      id: "ai",
      name: "AI Assistant",
      price: "₹6,999",
      priceShort: "7k",
      note: "24/7 AI chat widget + WhatsApp handoff, aapki site ke content se trained",
      timeline: "2–4 days extra"
    }
  },

  carePlan: {
    id: "care",
    name: "Care Plan",
    price: "₹2,500",
    period: "/ year",
    note: "Website live hone ke baad updates, backup, uptime aur priority support"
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
    }
  ]
};
