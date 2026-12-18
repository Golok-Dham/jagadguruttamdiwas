# Jagadguruttam Diwas 2027 — Website Redesign & Rath Yatra Promotion Specification

**Date:** 2026-12-18  
**Target Event:** 70th Anniversary of Jagadguruttam Diwas — **14 January 2027** (1957–2027)  
**Target Site:** `https://jagadguruttamdiwas.com/` (Hindi default, Page ID `3470`) & `https://jagadguruttamdiwas.com/en/` (English, Page ID `551`)  
**Existing WordPress Stack:** WordPress `6.7.12` · Salient `v16.1.3` (Material skin) · WPBakery `v7.1` · Polylang (Hindi + English)

---

## 1. Strategic Objective & Scope

Update `jagadguruttamdiwas.com` from a dated 2016-era Salient layout into a **modern, serene, devotional minimalistic** bilingual experience celebrating the **70th Anniversary (14 January 2027)**, paired with an executable **27-day multi-channel promotion plan (18 Dec 2026 – 14 Jan 2027)**.

- **Primary Visitor & Campaign Goal:** Maximize in-person turnout at Rath Yatra & Nagar Sankirtan across **5–10 cities** by making it effortless for devotees to find their nearest city, contact local coordinators, get directions, and join their city's WhatsApp announcement group.
- **Technical Strategy (Approach A):** Preserve Salient + Polylang (zero theme migration risk or URL/SEO breakage). Deliver a serene **Warm Sandalwood & Ivory** design system via Salient Custom CSS paired with clean, responsive modular HTML/WPBakery sections deployed first to **Draft/Private Preview pages** for visual sign-off before replacing the live Hindi and English homepages.

---

## 2. Visual Design System — *Warm Sandalwood & Ivory*

### 2.1 Color Tokens (Replacing Cyan `#d2f4f8` & Mint `#28d39a`)

| Role | Name | Hex | Usage |
|---|---|---|---|
| Primary Canvas | Warm Alabaster | `#FAF7F2` | Main page background |
| Elevated Card Surface | Soft Ivory | `#FFFDF9` | City cards, TV schedule card, museum photo mat-frame |
| Alternate Section Band | Sandalwood Mist | `#F2EAE0` | Subtle band alternation (Rath Yatra hub, Video section) |
| Primary Ink | Deep Espresso | `#2C221E` | Headings, body copy, high-contrast labels |
| Secondary Ink | Warm Stone | `#6B5D54` | Captions, pull-quotes, metadata (WCAG AA compliant on ivory) |
| Primary Devotional Accent | Burnished Saffron | `#C86D2D` | Primary CTAs (`Join Rath Yatra`, `Join WhatsApp Group`), active pills |
| Accent Hover | Deep Saffron | `#A8551E` | Primary button hover/focus states |
| Sacred Divider / Badge | Antique Gold | `#C9A461` | 1px hairlines, `70th Anniversary` eyebrow badge, museum mat border |
| Soft Border | Warm Sand | `#E5D9C8` | Card borders, input dividers, subtle table rows |
| Footer Surface | Deep Temple Umber | `#231B17` | Footer background with `#EAE2D8` primary text & `#B8A99A` muted text |

### 2.2 Typography (Bilingual Pairing)

- **English (`/en/`)**
  - **Display / Section Headings / Quotes:** `Cormorant Garamond` (weights 500, 600, 700, italic 400) — refined devotional editorial serif.
  - **Body / UI / Buttons / Cards:** `Plus Jakarta Sans` (weights 400, 500, 600) — crisp modern readability on mobile.
- **Hindi (`/`)**
  - **Display / Section Headings / Quotes:** `Noto Serif Devanagari` (weights 500, 600, 700) — solemn classical Devanagari presence.
  - **Body / UI / Buttons / Cards:** `Noto Sans Devanagari` (weights 400, 500, 600) — clean legibility for schedules, routes, and city buttons.
- **Scale & Rhythm:** Fluid `clamp()` display sizes (Hero H1 `clamp(2.25rem, 4.5vw, 3.75rem)`), generous line-height (`1.65–1.75` for body, `1.2` for headings), `max-width: 1140px` centered container, and `72px–96px` vertical section breathing room (`48px–64px` on mobile).

---

## 3. Page Architecture & Component Design

Both `/en/` and `/` share identical structure, visual hierarchy, and anchor IDs.

### 3.1 Minimal Sticky Header
- Semi-translucent ivory backdrop (`rgba(250, 247, 242, 0.94)` with subtle bottom border `#E5D9C8`).
- Left: Existing `Jagadguruttam Diwas` wordmark cleanly styled.
- Center/Right: `Rath Yatra 2027` (`#rathyatra`), `1957 Legacy` (`#about`), `Videos & TV` (`#videos`), Language Toggle (`हिन्दी` on `/en/` · `English` on `/`), and a subtle saffron pill CTA (`Find Rath Yatra` / `रथ यात्रा खोजें`).

### 3.2 Editorial 70th Anniversary Hero (`#home`)
- **Replaces:** Boxy `385px` Nectar Slider with text overlapping the historical photo.
- **Layout:** Asymmetric 2-column editorial split on Warm Alabaster `#FAF7F2` (stacks cleanly on mobile with text first, framed photo below):
  - **Left Column:**
    - Antique gold eyebrow pill: `70TH ANNIVERSARY · 14 JANUARY 2027` / `७०वाँ वार्षिक उत्सव · १४ जनवरी २०२७`
    - Serif H1: `Jagadguruttam Diwas` / `जगद्गुरुत्तम दिवस`
    - 2-line devotional subtitle honoring the historic 14 January 1957 title bestowed by Kashi Vidwat Parishat upon Jagadguru Shri Kripalu Ji Maharaj.
    - **Live Minimal Countdown Timer** (`Days · Hours · Minutes` until `2027-01-14T00:00:00+05:30`, gracefully switching on 14 Jan 2027 to `"Celebrating Today — 14 January 2027"` / `"आज पावन उत्सव — १४ जनवरी २०२७"`).
    - **Dual CTAs:** Primary Saffron solid button `Join a Rath Yatra` (`#rathyatra`) + Secondary outlined espresso button `Read the 1957 Story` (`#about`).
  - **Right Column:**
    - Museum-style archival frame (`#FFFDF9` mat padding, subtle `1px solid #C9A461` inner rule, soft shadow) presenting `JagadguruShriKripaluJiMaharajReceivingTitle-1.jpg` cleanly with **zero overlaid text**, plus an archival caption underneath (`14 January 1957 · Kashi Vidwat Parishat, Varanasi`).

### 3.3 Rath Yatra 2027 Interactive City Hub (`#rathyatra`)
- Promoted directly beneath the Hero so campaign traffic (WhatsApp forwards, Meta ads, printed QR codes, TV viewers) reaches city details immediately without scrolling past 6 heavy video embeds.
- **Devotional Lead-in:** Centered Kabir couplet (`"Both Guru and God are standing before me..."` / `"गुरु गोविन्द दोऊ खड़े..."`) framed with delicate top/bottom antique gold rules, followed by brief historical context on Jagadguruttam Diwas Rath Yatra & Nagar Sankirtan.
- **City Filter Pill Bar + Deep-Link Routing:**
  - Interactive filter buttons (`All Cities` + each confirmed city).
  - Lightweight inline script reads `window.location.hash` (e.g., `#rathyatra-mumbai`, `#rathyatra-mhow`, `#rathyatra-goa`, `#rathyatra-surat`, `#rathyatra-chalisgaon`, `#rathyatra-indore`) to auto-select, highlight, and smoothly scroll to that city card on page load.
- **Responsive City Card Grid (2 columns desktop, 1 column mobile):**
  - Each card (`id="rathyatra-<slug>"`) displays:
    1. **City & State Header** + **Date & Time Pill** (e.g., `14 Jan 2027 · 4:00 PM onwards`).
    2. **Venue / Starting Point & Satsang Details** (clearly formatted address + secondary session timing if applicable, e.g., Mhow's morning & afternoon processions or Goa's evening Satsang).
    3. **Coordinator Contact Line** (verified phone number).
    4. **Three One-Tap Action Buttons:**
       - **Primary (Saffron):** `Join WhatsApp Group` (links directly to city WhatsApp invite URL; falls back cleanly to a pre-filled `https://wa.me/91<phone>?text=...` coordinator message when a group link is not yet supplied).
       - **Secondary (Outline):** `Call Coordinator` (`tel:+91...`).
       - **Secondary (Outline):** `Get Directions` (opens Google Maps directions URL directly in native Maps app; replaces fixed `600×450` iframes and eliminates the Google Places `PERMISSION_DENIED` console error).
    5. **Micro-action Footer Link:** `Share this Rath Yatra on WhatsApp` — opens `https://wa.me/?text=...` pre-filled with that city's date, starting point, and direct deep-link URL.

### 3.4 The Historic Day — 14 January 1957 (`#about`)
- Clean editorial 2-column story on Warm Alabaster `#FAF7F2`:
  - Left: Historical narrative of Kashi Vidwat Parishat's title *Jagadguruttam* with refined antique-gold left-border quote styling, high-contrast Warm Stone/Espresso typography, and a clean button linking to `https://golokdham.in/jagadguruttam/` (localized in Hindi on `/`).
  - Right: Museum-framed B&W archival portrait (`Jagadguruttam-Shri-Kripalu-Mahaprabhu.jpg`).
  - Lower row: Centered devotional quote (`"His natural scholarliness..."` — restored in Hindi on `/` as well so both languages match) alongside a neatly framed card of the 5 Original Jagadgurus collage (`jagadguru-divas-title-image-copy_orig.jpg`).

### 3.5 Divine Discourses & TV Broadcast Schedule (`#videos`)
- **Surface:** Sandalwood Mist `#F2EAE0`.
- **Lightweight Video Grid (3×2 desktop, 1-column mobile):**
  - Renders clean high-resolution YouTube poster thumbnails (`i.ytimg.com/vi/<ID>/hqdefault.jpg`) with a serene centered play button; clicking swaps in the YouTube iframe (`autoplay=1`). Eliminates 6 simultaneous iframe loads on initial page render and dramatically improves mobile speed.
  - Fixes the untranslated 3rd YouTube card on `/en/` so all 6 titles and descriptions are in natural English on `/en/` and natural Hindi on `/`.
- **TV Broadcast Schedule Card:**
  - Elevated Soft Ivory card (`#FFFDF9`) displaying the 5 channels (`News India 18`, `News 24`, `Bharat Samachar`, `Sadhna TV`, `Sanskar TV`) in a clean, mobile-responsive layout with day badges (`Daily`, `Mon–Fri`, `Mon–Sat`) and crisp timing typography.

### 3.6 Complete Devotional Footer
- Replaces the empty black `#footer-outer` bar using Salient Footer Widgets / Custom Footer styling in Deep Temple Umber `#231B17`:
  - Column 1: `Jagadguruttam Diwas` wordmark + short 70th Anniversary devotional tribute (1957–2027).
  - Column 2: Quick Navigation (`Rath Yatra 2027`, `1957 Legacy`, `Videos & TV`) + Language Switcher (`English` / `हिन्दी`).
  - Column 3: Official Links (`Golokdham` — `https://golokdham.in/jagadguruttam/`) + Copyright line (`© 2027 Jagadguruttam Diwas`).

### 3.7 Bilingual Content & Pre-Publish Verification Checklist
Before publishing the Draft previews to live:
1. **Fix Chalisgaon heading bug:** Ensure inner heading reads `Chalisgaon, Maharashtra` (not `Surat`).
2. **Verify 2027 City Data:** Confirm exact 2027 dates, start times, venues, coordinator phone numbers (including filling the missing Mumbai number), Google Maps direction URLs, and city WhatsApp group invite URLs for all 5–10 cities (baseline: Indore, Mhow, Mumbai, Goa, Surat, Chalisgaon, plus any newly added 2027 cities).
3. **Verify 2027 TV Broadcast Timings:** Confirm the 5 channel time slots are unchanged for Jan 2027.
4. **Open Graph / WhatsApp Preview Metadata:** Set clean OG title (`Jagadguruttam Diwas 2027 — 70th Anniversary & Rath Yatra`), description, and 1200×630 devotional preview image on both `/` and `/en/`.

---

## 4. WordPress Editing & Safe Rollout Workflow

1. **Authenticated Browser Access:** Open `wp-admin` in the browser so the user logs in directly (credentials never pasted into chat).
2. **Pre-Edit Safety Snapshot:** Inspect existing Salient Theme Options, Media Library, Polylang page linkage (`551` ↔ `3470`), and copy/back up the current raw WPBakery content of both pages + existing Custom CSS locally into this project folder before making changes.
3. **Local Prototype Preview First (Fast Iteration):** Build a clean local HTML/CSS preview reflecting the exact Salient Custom CSS + modular blocks so the visual design can be inspected and polished before touching WordPress.
4. **Draft / Private Preview Pages in WordPress:** Apply the scoped CSS in Salient Custom CSS (scoped under `.jgd-2027` wrapper so the live published pages stay 100% visually unaffected while testing!) and create two Draft preview pages (English + Hindi) inside WordPress.
5. **User Review & Go-Live:** Once approved on desktop and mobile viewports, swap the approved content onto Page `551` (`/en/`) and Page `3470` (`/`), update Footer widgets + OG metadata, verify Polylang switching, and test every WhatsApp/tel/Maps/deep-link button live.

---

## 5. 27-Day Multi-Channel Promotion Plan — Rath Yatra 2027

**Campaign Window:** 18 December 2026 – 14 January 2027 (27 days)  
**Core Narrative:** **70 Years of Jagadguruttam Diwas (1957–2027)** — *"Walk together in Guru-bhakti and Nagar Sankirtan."*  
**Official WhatsApp Channel:** `https://whatsapp.com/channel/0029Vb6qRftEwEk1so2iYz0S`  
**Two-Tier WhatsApp & Conversion Funnel:**
1. **National Broadcast Layer (Official WhatsApp Channel):** Featured prominently on the homepage, footer, TV lower-thirds, and social bios so every devotee across India/abroad can follow in 1 tap with full phone-number privacy and zero group-chat noise. Every Channel post carries WhatsApp's native *"View Channel"* forward link for effortless family forwarding.
2. **Local City Action Layer:** `Channel / Reel / Geo-Ad / Print QR` → `jagadguruttamdiwas.com/#rathyatra-<city>` → `1-Tap Join City WhatsApp Group / Call Coordinator / Get Directions` → `In-Person Attendance`.

### 5.1 City Coordinator Promo Kit (Prepared in Week 1 for Every City)
Each city coordinator receives a compact digital folder containing:
1. **Print-Ready QR Poster (A4 & A3):** Warm Sandalwood & Ivory design matching the website, featuring city name, date/time, starting landmark, coordinator phone, and a scannable QR code pointing to `https://jagadguruttamdiwas.com/#rathyatra-<city>?utm_source=print&utm_campaign=<city>2027`.
2. **WhatsApp Square Invite (`1080×1080`) & Status Vertical (`1080×1920`):** Instant-read date, starting point, and website URL.
3. **3 Ready-to-Forward Bilingual WhatsApp Messages:** (a) Initial Announcement (Weeks 1–2), (b) "Invite 5 Families" Reminder (Week 3), (c) Eve-of-Event Final Reminder (Jan 12–13).
4. **Admin-Only WhatsApp Announcement Group Setup Guide:** Group naming convention (`Jagadguruttam Diwas 2027 · <City> Rath Yatra`), admin-only messaging setting (prevents mute/spam), and pinned welcome message with route & timings.

### 5.2 Week-by-Week Execution Schedule

#### Week 1 (18–24 Dec 2026) — Launch & Coordinator Activation
- **Website:** Publish redesigned `/en/` and `/` with confirmed 2027 cities, WhatsApp invite links, and OG WhatsApp previews.
- **WhatsApp:** Create/verify admin-only city WhatsApp groups; seed each group with core local satsang members so incoming visitors join an active community.
- **Kit Distribution:** Deliver customized City Promo Kits to all city coordinators and confirm printing deadlines for local flyers/banners.

#### Week 2 (25–31 Dec 2026) — Devotional Storytelling & Offline Seeding
- **Organic Social (Instagram Reels, YouTube Shorts, Facebook):** Publish 3–4 short (30–45s) devotional videos:
  1. *70 Years Ago in Kashi (14 Jan 1957)* — archival photo tribute + call to celebrate in 2027.
  2. *Glimpses of Past Rath Yatra Sankirtan* — joyful devotional footage ending with city list & website URL.
  3. *Short Discourse Excerpt* — Guru-mahima clip with end-card pointing to `jagadguruttamdiwas.com`.
- **Offline Outreach:** Volunteers place QR posters at local temples, bhajan mandalis, satsang halls, and housing society noticeboards during high-footfall year-end / pre-Sankranti weeks.
- **TV Discourse Channels:** Add a brief lower-third/end-card mention (`Join the 70th Anniversary Rath Yatra in your city · jagadguruttamdiwas.com`) across the 5 daily TV broadcast slots.

#### Week 3 (1–7 Jan 2027) — Hyper-Local Geo-Targeted Ads & Grassroots Wave
- **Paid Geo-Targeted Meta (Instagram + Facebook) & YouTube Ads:**
  - **Targeting:** 5–15 km radius around each Rath Yatra starting point (Indore/Mhow, Vile Parle Mumbai, Porvorim Goa, Adajan Surat, Chalisgaon, plus any additional confirmed cities); broad devotional/spiritual/cultural interest layering or clean geo-broad targeting in Hindi + English (plus Marathi/Gujarati headline hooks where relevant).
  - **Objective & Destination:** Link clicks / Landing Page Views directly to `https://jagadguruttamdiwas.com/#rathyatra-<city>?utm_source=meta&utm_campaign=<city>2027`.
  - **Creative Rule:** First 2 seconds clearly show **City Name + 14 Jan 2027 + Starting Landmark** on a warm devotional visual/clip so local residents immediately recognize their own neighborhood.
- **WhatsApp "Invite 5 Families" Push:** Each city coordinator shares a warm personal invitation message asking core devotees to forward the 1-tap city link to 5 local family/neighborhood groups.

#### Week 4 (8–14 Jan 2027) — Final Countdown, Reminders & Live Day Momentum
- **Jan 8–10 (T-6 to T-4):** Post route map, arrival/parking tips, dress/prasad notes, and Satsang timings inside each city WhatsApp group; reallocate remaining ad budget toward cities with strongest click-to-group join velocity.
- **Jan 11–12 (T-3 to T-2):** Publish countdown Reels/Shorts (`3 Days to 70th Jagadguruttam Diwas`) and final print/temple hand-distribution push.
- **Jan 13 (Eve of Makar Sankranti / Jagadguruttam Diwas):**
  - Coordinators send a short, heartfelt **30-second voice note** inside each city WhatsApp group welcoming families for tomorrow.
  - Synchronized **WhatsApp Status Blitz** by volunteers using the 9:16 "Tomorrow · Join Us" graphic.
- **Jan 14, 2027 (Jagadguruttam Diwas — Event Day):**
  - Morning reminder pinned in every city WhatsApp group (start time + Google Maps pin + coordinator number).
  - Real-time short video clips & photos from morning Rath Yatras (e.g., Mhow, Chalisgaon) shared to Instagram Stories, YouTube Shorts, and evening-city WhatsApp groups (Mumbai, Goa, Surat) to inspire strong afternoon/evening attendance and build visual media for 2028.

### 5.3 Simple Measurement & Weekly Checkpoints
- **Primary KPI:** Weekly **City WhatsApp Group member count** per city (strongest leading indicator of family attendance).
- **Channel Attribution:** Lightweight UTM query strings (`utm_source=meta|youtube|print|tv|whatsapp`, `utm_campaign=<city>2027`) checked weekly in WordPress/analytics or shortened QR link counts to see which channels bring the most city traffic.
- **Weekly 15-Minute Coordinator Sync (Dec 24, Dec 31, Jan 7, Jan 12):** Confirm WhatsApp group headcount, route/permit readiness, and any website timing/venue updates needed.
