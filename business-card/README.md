# Therootx — Business card (print-ready)

Two-sided visiting card: **dark ink front** with the lime X mark and bold “WEBSITES that sell.”; **lime back** with “LET'S BUILD yours.”, WhatsApp number, website, services and a QR code to the live site.

## Files

| File | What it is |
|---|---|
| `business-card-preview.png` | Both sides side by side (for WhatsApp / quick viewing) |
| `business-card-front.png`, `business-card-back.png` | Trim-size preview PNGs (1064 × 639 px = 90 × 54 mm @ 300 DPI) |
| `business-card-front-print.png`, `business-card-back-print.png` | Print PNGs **with 3 mm bleed** (1134 × 709 px = 96 × 60 mm @ 300 DPI) |
| `business-card-print.pdf` | **Give this to the printer** — 2 pages (front, back), 96 × 60 mm with bleed, 300 DPI |
| `business-card-front.html`, `business-card-back.html` | Editable source (1134 × 709 px canvas) |
| `business-card.css` | Shared styles (palette, type, wordmark) |
| `qr-site.svg` | QR code to `https://riyanxx960-ops.github.io/therootx/` |

## Print specs

- **Trim size:** 90 × 54 mm (standard Indian visiting card)
- **Bleed:** 3 mm on all sides → print file is 96 × 60 mm
- **Safe margin:** important text is kept ~4 mm inside the trim
- **Resolution:** 300 DPI
- **Suggested stock/finish:** 300–350 gsm art card, matte lamination (front dark + back lime looks best matte; rounded corners optional)
- The PDF/PNGs are RGB. Ask the printer to convert to CMYK as per their press; colours are brand hex `#15140F` (ink), `#D9F24B` (lime), `#FBF8F1` (cream).

## Editing

- The card includes the real WhatsApp number `+91 78288 54123` and website URL `riyanxx960-ops.github.io/therootx`.
- **After a custom domain is connected:** replace the URL text in `business-card-back.html` (and front foot if needed), and regenerate `qr-site.svg` for the new URL, then re-export the PNG/PDF.
- Personal name, designation, email or Instagram can be added on the back once those details are decided.
- To re-export: open each HTML in Chrome at 1134 × 709 px and screenshot, then crop `35 px` bleed on every side for the trim preview (35 + 1064 + 35 = 1134; 35 + 639 + 35 = 709).
