/**
 * Cloudflare Worker for jagadguruttamdiwas.com
 *
 * SEO-safe, zero-flash edge language negotiation on `/`:
 *   1. Respects explicit user choice saved in `jgd_lang` cookie (`hi` | `en`)
 *      or explicit `?lang=hi` / `?lang=en` query parameter.
 *   2. Never redirects search crawlers, Lighthouse, or social link previewers
 *      so `/` (Hindi) and `/en/` (English) remain cleanly indexed with hreflang.
 *   3. For first-time human visitors on `/`, inspects `Accept-Language` q-weights:
 *      if English (`en`) ranks ahead of Hindi (`hi`), issues a `302` redirect to `/en/`
 *      (preserving query/UTM params; browsers preserve `#hash` fragments automatically),
 *      preventing Chrome's unwanted Translate popup on English devices.
 *   4. Always serves `/en/` directly as English when requested.
 */

const LANG_COOKIE = "jgd_lang";
const COOKIE_MAX_AGE = 31536000; // 1 year

const BOT_UA_RE =
  /bot|crawl|spider|slurp|mediapartners|adsbot|google-inspectiontool|lighthouse|pagespeed|whatsapp|facebookexternalhit|facebot|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|applebot|duckduckbot|yandex|baiduspider|bingpreview|embedly|vkshare|qwantify/i;

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "SAMEORIGIN",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
};

function readCookie(header, name) {
  if (!header) return null;
  const parts = header.split(";");
  for (const part of parts) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    if (k === name) return part.slice(idx + 1).trim();
  }
  return null;
}

function buildLangCookie(lang, isHttps) {
  return `${LANG_COOKIE}=${lang}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax${isHttps ? "; Secure" : ""}`;
}

/**
 * Returns "en" when Accept-Language prefers English strictly over Hindi,
 * otherwise "hi". Handles standard q-values (e.g. `en-IN,en;q=0.9,hi;q=0.8`).
 */
function detectPreferredLanguage(acceptLanguage) {
  if (!acceptLanguage) return "hi";

  let bestEn = -1;
  let bestHi = -1;

  const entries = acceptLanguage.split(",");
  for (let i = 0; i < entries.length; i++) {
    const raw = entries[i].trim();
    if (!raw) continue;

    const segments = raw.split(";");
    const tag = segments[0].trim().toLowerCase();
    let q = 1.0;

    for (let j = 1; j < segments.length; j++) {
      const param = segments[j].trim().toLowerCase();
      if (param.startsWith("q=")) {
        const parsed = parseFloat(param.slice(2));
        if (!Number.isNaN(parsed)) q = parsed;
      }
    }

    if (q <= 0) continue;

    // Tiny tie-breaker preserving left-to-right header order
    const score = q - i * 1e-6;

    if ((tag === "en" || tag.startsWith("en-")) && score > bestEn) {
      bestEn = score;
    } else if ((tag === "hi" || tag.startsWith("hi-")) && score > bestHi) {
      bestHi = score;
    }
  }

  return bestEn > bestHi ? "en" : "hi";
}

function withHeaders(response, extraHeaders) {
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    headers.set(k, v);
  }
  for (const [k, v] of Object.entries(extraHeaders)) {
    headers.set(k, v);
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const isHttps = url.protocol === "https:";
    const method = request.method.toUpperCase();

    // Only apply language routing on GET/HEAD for `/` and `/en` / `/en/`
    if (method !== "GET" && method !== "HEAD") {
      return env.ASSETS.fetch(request);
    }

    // 1. Explicit ?lang=hi or ?lang=en override (works even with JS disabled)
    const explicitLang = url.searchParams.get("lang");
    if (explicitLang === "hi" || explicitLang === "en") {
      const cleanUrl = new URL(url.toString());
      cleanUrl.searchParams.delete("lang");
      cleanUrl.pathname = explicitLang === "en" ? "/en/" : "/";

      return new Response(null, {
        status: 302,
        headers: {
          Location: cleanUrl.pathname + cleanUrl.search,
          "Set-Cookie": buildLangCookie(explicitLang, isHttps),
          "Cache-Control": "private, no-store",
          Vary: "Accept-Language, Cookie",
          ...SECURITY_HEADERS
        }
      });
    }

    // 2. Direct `/en` or `/en/` request: always serve English directly (never redirect away)
    if (pathname === "/en" || pathname === "/en/") {
      const assetResponse = await env.ASSETS.fetch(request);
      return withHeaders(assetResponse, {
        "Cache-Control": "public, max-age=0, must-revalidate",
        Vary: "Accept-Language, Cookie"
      });
    }

    // 3. Root `/` request: negotiate language safely
    if (pathname === "/") {
      const ua = request.headers.get("User-Agent") || "";
      const isBot = BOT_UA_RE.test(ua);

      if (!isBot) {
        const savedLang = readCookie(request.headers.get("Cookie"), LANG_COOKIE);
        let targetLang = savedLang === "hi" || savedLang === "en" ? savedLang : null;

        if (!targetLang) {
          targetLang = detectPreferredLanguage(request.headers.get("Accept-Language"));
        }

        if (targetLang === "en") {
          return new Response(null, {
            status: 302,
            headers: {
              Location: "/en/" + url.search,
              "Cache-Control": "private, no-store",
              Vary: "Accept-Language, Cookie",
              ...SECURITY_HEADERS
            }
          });
        }
      }

      const assetResponse = await env.ASSETS.fetch(request);
      return withHeaders(assetResponse, {
        "Cache-Control": isBot ? "public, max-age=0, must-revalidate" : "private, no-cache, must-revalidate",
        Vary: "Accept-Language, Cookie"
      });
    }

    return env.ASSETS.fetch(request);
  }
};
