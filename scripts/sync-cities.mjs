#!/usr/bin/env node
/**
 * Syncs public/data/cities.json into pre-rendered HTML & JSON-LD inside:
 *   - public/index.html (Hindi)
 *   - public/en/index.html (English)
 *
 * Run: npm run sync:cities
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const citiesPath = path.join(rootDir, "public", "data", "cities.json");
const cities = JSON.parse(fs.readFileSync(citiesPath, "utf8"));

const ICONS = {
  clock: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`
};

function renderPills(lang) {
  const allLabel = lang === "hi" ? `सभी शहर (${cities.length})` : `All Cities (${cities.length})`;
  const lines = [
    `          <button type="button" class="jgd-pill is-active" data-city="all" aria-pressed="true">${allLabel}</button>`
  ];
  for (const city of cities) {
    lines.push(
      `          <button type="button" class="jgd-pill" data-city="${city.slug}" aria-pressed="false">${city[lang].pill}</button>`
    );
  }
  return lines.join("\n");
}

function toGCalUtc(isoStr) {
  const d = new Date(isoStr);
  return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function buildCalendarUrl(city, lang) {
  const c = city[lang];
  const title = lang === "hi" ? c.calendarTitle : city.en.schemaName;
  const dates = `${toGCalUtc(city.startDateIso)}/${toGCalUtc(city.endDateIso)}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates,
    location: c.calendarLocation || city.en.schemaLocation,
    details: c.calendarDesc || c.shareText
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function renderCards(lang) {
  return cities
    .map((city) => {
      const c = city[lang];
      const coordLabel = lang === "hi" ? "संपर्क:" : city.phoneDisplay.includes("/") ? "Coordinators:" : "Coordinator:";
      const joinLabel = lang === "hi" ? "व्हाट्सएप ग्रुप से जुड़ें" : "Join WhatsApp Group";
      const callLabel = lang === "hi" ? "कॉल करें" : c.maps.length > 1 ? "Call Coordinator" : "Call";
      const shareLabel = lang === "hi" ? "व्हाट्सएप साझा →" : "Share on WhatsApp →";
      const calLabel = lang === "hi" ? "कैलेंडर में जोड़ें" : "Add to Calendar";

      const fallbackWaMsg =
        lang === "hi"
          ? `राधे राधे! कृपया मुझे ${c.name} जगद्‌गुरूत्तम दिवस 2027 रथ यात्रा व्हाट्सएप ग्रुप में जोड़ें।`
          : `Radhey Radhey! Please add me to the ${c.name} Jagadguruttam Diwas 2027 Rath Yatra WhatsApp group.`;
      const waHref = city.whatsappGroupUrl
        ? city.whatsappGroupUrl
        : `https://wa.me/91${city.phone}?text=${encodeURIComponent(fallbackWaMsg)}`;
      const shareHref = `https://wa.me/?text=${encodeURIComponent(c.shareText)}`;
      const calHref = buildCalendarUrl(city, lang).replace(/&/g, "&amp;");
      const callClass = c.maps.length > 1 ? "jgd-btn jgd-btn--outline jgd-btn--sm jgd-btn--span-2" : "jgd-btn jgd-btn--outline jgd-btn--sm";

      const detailRows = c.details
        .map(
          (d) => `                <div class="jgd-detail-row">
                  ${ICONS[d.icon] || ICONS.pin}
                  <div>${d.html}</div>
                </div>`
        )
        .join("\n");

      const mapButtons = c.maps
        .map(
          (m) =>
            `                <a href="https://www.google.com/maps/dir/?api=1&amp;destination=${m.lat},${m.lng}" target="_blank" rel="noopener" class="jgd-btn jgd-btn--outline jgd-btn--sm">${m.label}</a>`
        )
        .join("\n");

      return `          <!-- ${city.en.name} -->
          <article id="rathyatra-${city.slug}" class="jgd-city-card" data-city="${city.slug}">
            <div>
              <div class="jgd-city-card__top">
                <div>
                  <h3 class="jgd-city-card__name">${c.name}</h3>
                  <div class="jgd-city-card__state">${c.state}</div>
                </div>
                <span class="jgd-date-badge">${c.dateBadge}</span>
              </div>

              <div class="jgd-city-card__details" style="margin-top: 18px;">
${detailRows}
                <div class="jgd-detail-row">
                  ${ICONS.phone}
                  <div><strong>${coordLabel}</strong> ${city.phoneDisplay}</div>
                </div>
              </div>
            </div>

            <div>
              <div class="jgd-city-card__actions">
                <a href="${waHref}" target="_blank" rel="noopener" class="jgd-btn jgd-btn--primary jgd-btn--sm">${joinLabel}</a>
                <a href="tel:+91${city.phone}" class="${callClass}">${callLabel}</a>
${mapButtons}
              </div>
              <div class="jgd-city-card__footer" style="margin-top: 16px;">
                <a class="jgd-cal-link" target="_blank" rel="noopener" href="${calHref}">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                  ${calLabel}
                </a>
                <a class="jgd-share-link" target="_blank" rel="noopener" href="${shareHref}">${shareLabel}</a>
              </div>
            </div>
          </article>`;
    })
    .join("\n\n");
}

function renderEventSchema(lang) {
  const isHi = lang === "hi";
  const ogImage = isHi
    ? "https://jagadguruttamdiwas.com/assets/og-card-hi.png"
    : "https://jagadguruttamdiwas.com/assets/og-card-en.png";

  const organization = {
    "@type": "Organization",
    "@id": "https://jagadguruttamdiwas.com/#organization",
    name: isHi ? "जगद्गुरूत्तम दिवस · गोलोकधाम" : "Jagadguruttam Diwas · Golokdham",
    url: "https://jagadguruttamdiwas.com/",
    logo: "https://jagadguruttamdiwas.com/assets/favicon.png",
    sameAs: [
      "https://golokdham.in/jagadguruttam/",
      "https://whatsapp.com/channel/0029Vb6qRftEwEk1so2iYz0S",
      "https://www.youtube.com/@JagadguruKripaluJiMaharaj",
      "https://www.youtube.com/@JKPIndia"
    ]
  };

  const website = {
    "@type": "WebSite",
    "@id": "https://jagadguruttamdiwas.com/#website",
    url: isHi ? "https://jagadguruttamdiwas.com/" : "https://jagadguruttamdiwas.com/en/",
    name: isHi ? "जगद्गुरूत्तम दिवस" : "Jagadguruttam Diwas",
    inLanguage: isHi ? "hi-IN" : "en-IN",
    publisher: { "@id": "https://jagadguruttamdiwas.com/#organization" }
  };

  const person = {
    "@type": "Person",
    "@id": "https://jagadguruttamdiwas.com/#jagadguru-shri-kripalu-ji-maharaj",
    name: isHi ? "जगद्गुरूत्तम श्री कृपालु जी महाराज" : "Jagadguru Shri Kripalu Ji Maharaj",
    alternateName: [
      "Jagadguruttam",
      "Jagadguru Kripalu Maharaj",
      "Shri Kripalu Ji Maharaj",
      "जगद्गुरूत्तम श्री कृपालु महाप्रभु"
    ],
    description: isHi
      ? "१४ जनवरी १९५७ को काशी विद्वत्परिषत् द्वारा 'जगद्गुरूत्तम' (विश्व के पाँचवें मूल जगद्गुरु) की उपाधि से विभूषित एवं निष्काम भक्ति के प्रवर्तक।"
      : "Fifth original Jagadguru in world history, honoured with the title of Jagadguruttam by Kashi Vidwat Parishat on 14 January 1957 and propounder of selfless devotion to Shri Radha Krishna.",
    image: "https://jagadguruttamdiwas.com/assets/portrait-1957-singhasan.jpg",
    sameAs: [
      "https://golokdham.in/jagadguruttam/",
      "https://www.youtube.com/@JagadguruKripaluJiMaharaj"
    ]
  };

  const events = cities.map((city) => {
    const eventUrl = `https://jagadguruttamdiwas.com/${lang === "en" ? "en/" : ""}#rathyatra-${city.slug}`;
    return {
      "@type": "Event",
      name: isHi ? city.hi.calendarTitle : city.en.schemaName,
      description: isHi ? city.hi.calendarDesc : city.en.calendarDesc,
      startDate: city.startDateIso,
      endDate: city.endDateIso,
      eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
      eventStatus: "https://schema.org/EventScheduled",
      isAccessibleForFree: true,
      inLanguage: isHi ? "hi-IN" : "en-IN",
      image: [ogImage, "https://jagadguruttamdiwas.com/assets/rath-yatra-illustration.jpg"],
      url: eventUrl,
      organizer: { "@id": "https://jagadguruttamdiwas.com/#organization" },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: eventUrl
      },
      location: {
        "@type": "Place",
        name: city.en.schemaLocation,
        address: {
          "@type": "PostalAddress",
          addressLocality: city.en.name,
          addressRegion: city.regionCode,
          addressCountry: "IN"
        }
      }
    };
  });

  const faq = isHi
    ? {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "जगद्गुरूत्तम दिवस 2027 कब मनाया जा रहा है?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "जगद्गुरूत्तम दिवस की 70वीं पावन वर्षगाँठ 14 जनवरी 2027 (मकर संक्रांति) को मनाई जा रही है। इसी दिन 14 जनवरी 1957 को काशी विद्वत्परिषत् ने जगद्गुरु श्री कृपालु जी महाराज को जगद्गुरूत्तम की उपाधि से विभूषित किया था।"
            }
          },
          {
            "@type": "Question",
            name: "अपने शहर की रथ यात्रा एवं नगर संकीर्तन में कैसे सम्मिलित हों?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "रथ यात्रा 2027 अनुभाग में अपना शहर चुनें, समय व आरंभ स्थल देखें, संयोजक से संपर्क करें या आधिकारिक व्हाट्सएप चैनल को फॉलो करें। सहभागिता पूर्णतः निःशुल्क एवं सपरिवार खुली है।"
            }
          },
          {
            "@type": "Question",
            name: "जगद्गुरूत्तम श्री कृपालु जी महाराज एवं सुश्री ब्रज परिकरी देवी जी के दैनिक प्रवचन टी.वी. पर कब आते हैं?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "श्री महाराज जी के दिव्य प्रवचन न्यूज़ 18 इंडिया (प्रातः 5:30–5:55), न्यूज़ 24 (प्रातः 6:00–6:25), भारत समाचार (प्रातः 6:50–7:15), साधना टीवी (प्रातः 8:15–8:40) व संस्कार टीवी (सोम–शनि सायं 8:30–8:55) पर तथा सुश्री ब्रज परिकरी देवी जी के प्रवचन संस्कार टीवी पर प्रतिदिन सायं 7:50–8:10 प्रसारित होते हैं।"
            }
          }
        ]
      }
    : {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "When is Jagadguruttam Diwas 2027 celebrated?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Jagadguruttam Diwas 2027 marks the 70th Anniversary and is celebrated on Thursday, 14 January 2027 (Makar Sankranti), commemorating 14 January 1957 when Kashi Vidwat Parishat honoured Jagadguru Shri Kripalu Ji Maharaj with the title of Jagadguruttam."
            }
          },
          {
            "@type": "Question",
            name: "How can I join the Rath Yatra and Nagar Sankirtan in my city?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Select your city in the Rath Yatra 2027 section to view exact start timings, starting landmarks, and Google Maps directions, or follow our official WhatsApp Channel for live updates and newly added cities. Participation is free and open to families."
            }
          },
          {
            "@type": "Question",
            name: "Where can I watch Jagadguru Shri Kripalu Ji Maharaj's and Sushri Braj Parikari Devi Ji's discourses on TV and YouTube?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "Daily divine discourses by Shri Maharaj Ji air on News 18 India (Daily 5:30–5:55 AM), News 24 (Daily 6:00–6:25 AM), Bharat Samachar (Daily 6:50–7:15 AM), Sadhna TV (Daily 8:15–8:40 AM), Sanskar TV (Mon–Sat 8:30–8:55 PM IST), and YouTube Live at @JagadguruKripaluJiMaharaj daily at 7:30 AM & 8:00 PM IST. Sushri Braj Parikari Devi Ji's discourses air daily on Sanskar TV from 7:50 to 8:10 PM IST."
            }
          }
        ]
      };

  return `  <script type="application/ld+json">\n${JSON.stringify(
    { "@context": "https://schema.org", "@graph": [website, organization, person, ...events, faq] },
    null,
    2
  )}\n  </script>`;
}

function replaceBlock(html, marker, replacement) {
  const start = `<!-- ${marker}:START -->`;
  const end = `<!-- ${marker}:END -->`;
  const startIdx = html.indexOf(start);
  const endIdx = html.indexOf(end);
  if (startIdx === -1 || endIdx === -1) {
    throw new Error(`Missing markers ${start} / ${end}`);
  }
  return html.slice(0, startIdx + start.length) + "\n" + replacement + "\n" + html.slice(endIdx);
}

for (const { file, lang } of [
  { file: path.join(rootDir, "public", "index.html"), lang: "hi" },
  { file: path.join(rootDir, "public", "en", "index.html"), lang: "en" }
]) {
  let html = fs.readFileSync(file, "utf8");
  html = replaceBlock(html, "CITIES:SCHEMA", renderEventSchema(lang));
  html = replaceBlock(html, "CITIES:PILLS", renderPills(lang));
  html = replaceBlock(html, "CITIES:CARDS", renderCards(lang));
  if (lang === "hi") {
    html = html.replace(/जगद्\u200cगु/g, "जगद्गु").replace(/जगद्गु/g, "जगद्\u200cगु");
  }
  fs.writeFileSync(file, html, "utf8");
  console.log(`Synced ${cities.length} cities into ${path.relative(rootDir, file)}`);
}
