# Jagadguruttam Diwas — Official Website (2027 · 70th Anniversary)

Serene, devotional, bilingual static website for **Jagadguruttam Diwas** (`https://jagadguruttamdiwas.com/` & `https://jagadguruttamdiwas.com/en/`), hosted on **Cloudflare Workers Static Assets** for instant mobile performance across India.

## Structure

- `public/index.html` — Hindi homepage (`/`)
- `public/en/index.html` — English homepage (`/en/`)
- `public/data/cities.json` — Single source of truth for all Rath Yatra & Nagar Sankirtan 2027 cities
- `scripts/sync-cities.mjs` — Zero-dependency script that pre-renders `cities.json` into static HTML cards, filter pills, and Schema.org `Event` JSON-LD on both `/` and `/en/`
- `public/assets/` — Self-contained images, SVG wordmarks, lotus ornament, OG WhatsApp card, CSS, and vanilla JS
- `docs/2026-12-18-redesign-and-rathyatra-2027-plan.md` — Full design specification & 27-day Rath Yatra 2027 promotion plan

## Updating Rath Yatra Cities (30 Seconds)

1. Edit `public/data/cities.json` (add a new city, update timings, or paste a city `whatsappGroupUrl`).
2. Sync both Hindi and English HTML + SEO Event schema:
   ```bash
   npm run sync:cities
   ```
3. Preview locally:
   ```bash
   npm run dev
   ```
4. Deploy to Cloudflare Workers Static Assets:
   ```bash
   npm run deploy
   ```

## Connecting `jagadguruttamdiwas.com`

Once previewed and approved on `*.workers.dev`:
1. Add `jagadguruttamdiwas.com` to Cloudflare DNS (or point Custom Domain directly from the Worker's **Settings → Domains & Routes** once on Cloudflare).
2. Add custom domains `jagadguruttamdiwas.com` and `www.jagadguruttamdiwas.com` to the `jagadguruttamdiwas` Worker.
3. Submit `https://jagadguruttamdiwas.com/sitemap.xml` in Google Search Console and request indexing for `/` and `/en/`.
