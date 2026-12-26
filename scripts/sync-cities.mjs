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
      const hasPhone = Boolean(city.phone && city.phone.trim());
      const coordLabel = lang === "hi" ? "संपर्क:" : city.phoneDisplay.includes("/") ? "Coordinators:" : "Coordinator:";
      const joinLabel =
        city.whatsappGroupUrl || hasPhone
          ? lang === "hi"
            ? "व्हाट्सएप ग्रुप से जुड़ें"
            : "Join WhatsApp Group"
          : lang === "hi"
            ? "व्हाट्सएप चैनल से जुड़ें"
            : "Follow WhatsApp Channel";
      const callLabel = lang === "hi" ? "कॉल करें" : c.maps.length > 1 ? "Call Coordinator" : "Call";
      const shareLabel = lang === "hi" ? "व्हाट्सएप साझा →" : "Share on WhatsApp →";
      const calLabel = lang === "hi" ? "कैलेंडर में जोड़ें" : "Add to Calendar";

      const fallbackWaMsg =
        lang === "hi"
          ? `राधे राधे! कृपया मुझे ${c.name} जगद्‌गुरूत्तम दिवस 2027 रथ यात्रा व्हाट्सएप ग्रुप में जोड़ें।`
          : `Radhey Radhey! Please add me to the ${c.name} Jagadguruttam Diwas 2027 Rath Yatra WhatsApp group.`;
      const waHref = city.whatsappGroupUrl
        ? city.whatsappGroupUrl
        : hasPhone
          ? `https://wa.me/91${city.phone}?text=${encodeURIComponent(fallbackWaMsg)}`
          : "https://whatsapp.com/channel/0029Vb6qRftEwEk1so2iYz0S";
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

      const phoneRow = hasPhone
        ? `\n                <div class="jgd-detail-row">
                  ${ICONS.phone}
                  <div><strong>${coordLabel}</strong> ${city.phoneDisplay}</div>
                </div>`
        : "";

      const callButton = hasPhone
        ? `\n                <a href="tel:+91${city.phone}" class="${callClass}">${callLabel}</a>`
        : "";

      const mapButtons = c.maps
        .map((m) => {
          const dest = m.query ? encodeURIComponent(m.query) : `${m.lat},${m.lng}`;
          const mapClass =
            !hasPhone && c.maps.length === 1
              ? "jgd-btn jgd-btn--outline jgd-btn--sm jgd-btn--span-2"
              : "jgd-btn jgd-btn--outline jgd-btn--sm";
          return `                <a href="https://www.google.com/maps/dir/?api=1&amp;destination=${dest}" target="_blank" rel="noopener" class="${mapClass}">${m.label}</a>`;
        })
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
${detailRows}${phoneRow}
              </div>
            </div>

            <div>
              <div class="jgd-city-card__actions">
                <a href="${waHref}" target="_blank" rel="noopener" class="jgd-btn jgd-btn--primary jgd-btn--sm">${joinLabel}</a>${callButton}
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
  const pageUrl = isHi ? "https://jagadguruttamdiwas.com/" : "https://jagadguruttamdiwas.com/en/";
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
    url: "https://jagadguruttamdiwas.com/",
    name: isHi ? "जगद्गुरूत्तम दिवस" : "Jagadguruttam Diwas",
    alternateName: ["Jagadguruttam Divas", "Jagadguruttam Diwas 2027", "जगद्गुरूत्तम दिवस 2027"],
    inLanguage: ["hi-IN", "en-IN"],
    publisher: { "@id": "https://jagadguruttamdiwas.com/#organization" }
  };

  const webpage = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: isHi
      ? "जगद्गुरूत्तम दिवस 2027 (14 जनवरी) – रथ यात्रा, 1957 इतिहास व टी.वी. समय"
      : "Jagadguruttam Diwas 2027 (14 Jan) – Rath Yatra, 1957 History & TV Timings",
    description: isHi
      ? "14 जनवरी 2027 को जगद्गुरूत्तम श्री कृपालु जी महाराज के सम्मान में 70वाँ जगद्गुरूत्तम दिवस। महू, इंदौर, मुंबई, गोवा, सूरत व चालीसगाँव रथ यात्रा, 1957 काशी इतिहास व दैनिक प्रवचन टी.वी. समय जानें।"
      : "Celebrate the 70th Jagadguruttam Diwas (14 January 2027) honouring Jagadguru Shri Kripalu Ji Maharaj. Join 2027 Rath Yatra in Mhow, Indore, Mumbai, Goa, Surat & Chalisgaon, read the 1957 Kashi history & check daily TV timings.",
    inLanguage: isHi ? "hi-IN" : "en-IN",
    datePublished: "2026-12-18",
    dateModified: "2026-12-20",
    isPartOf: { "@id": "https://jagadguruttamdiwas.com/#website" },
    about: { "@id": "https://jagadguruttamdiwas.com/#jagadguru-shri-kripalu-ji-maharaj" },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: "https://jagadguruttamdiwas.com/assets/hero-1957-clean.jpg"
    }
  };

  const breadcrumbs = {
    "@type": "BreadcrumbList",
    itemListElement: isHi
      ? [
          { "@type": "ListItem", position: 1, name: "जगद्गुरूत्तम दिवस 2027", item: "https://jagadguruttamdiwas.com/" }
        ]
      : [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://jagadguruttamdiwas.com/" },
          { "@type": "ListItem", position: 2, name: "Jagadguruttam Diwas 2027 (English)", item: "https://jagadguruttamdiwas.com/en/" }
        ]
  };

  const person = {
    "@type": "Person",
    "@id": "https://jagadguruttamdiwas.com/#jagadguru-shri-kripalu-ji-maharaj",
    name: isHi ? "जगद्गुरूत्तम श्री कृपालु जी महाराज" : "Jagadguru Shri Kripalu Ji Maharaj",
    alternateName: [
      "Jagadguruttam",
      "Jagadguru Kripalu Maharaj",
      "Jagadguru Shri Kripaluji Maharaj",
      "Shri Kripalu Ji Maharaj",
      "Kripalu Ji Maharaj",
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

  const videoCatalog = [
    {
      id: "mJdcpRad_AE",
      hiName: "कैसे जगद्गुरूत्तम श्री कृपालु जी महाराज ने की जीवों पर कृपा?",
      hiDesc: "कैसे बने जगद्गुरु श्री कृपालु जी महाराज संसार के पाँचवें मूल जगद्गुरु और क्या है उनकी उपाधि का माहात्म्य?",
      enName: "Innumerable Graces of Jagadguruttam Shri Kripalu Ji Maharaj",
      enDesc: "How Shri Kripalu Ji Maharaj became the fifth original Jagadguru, the significance of the title, and how He personified it to bless countless souls."
    },
    {
      id: "o8EwSusX13Q",
      hiName: "विश्व को कैसे मिले जगद्गुरु?",
      hiDesc: "श्री कृपालु जी महाराज जगद्गुरूत्तम कैसे बने? जगद्गुरूत्तम बनने की अलौकिक एवं प्रेरणादायी गाथा।",
      enName: "A Brief Introduction to the Divine Life of Jagadguruttam",
      enDesc: "An inspirational biography of the divine saga behind Shri Kripalu Ji Maharaj being honoured as Jagadguruttam."
    },
    {
      id: "nfdzA24zM5o",
      hiName: "सारे टेंशन की केवल एक जड़ और एक इलाज!",
      hiDesc: "इस प्रवचन में जगद्गुरु श्री कृपालु जी महाराज समझा रहे हैं कि अपनी कामनाओं की दिशा बदलकर हम किस प्रकार सदा के लिए आनंद प्राप्त कर सकते हैं।",
      enName: "One Root Cause and One Cure for All Tension",
      enDesc: "Jagadguru Shri Kripalu Ji Maharaj explains how redirecting our desires frees us from sorrow and leads to eternal bliss."
    },
    {
      id: "jcgLRx7LUwI",
      hiName: "हांगकांग प्रवचन — जगद्गुरु श्री कृपालु जी महाराज",
      hiDesc: "2007 के विश्व भ्रमण के दौरान हांगकांग में दिया गया भावविभोर करने वाला दिव्य प्रवचन।",
      enName: "Hong Kong Speech — Jagadguru Shri Kripalu Ji Maharaj",
      enDesc: "A moving lecture delivered in Hong Kong during His 2007 world tour out of boundless love for spiritual seekers."
    },
    {
      id: "4XiDz2F-xHQ",
      hiName: "भगवान् प्राप्ति का सबसे सरल मार्ग",
      hiDesc: "सन् 2002 में जगन्नाथ पुरी में मुमुक्षु साधकों को दिया गया संक्षिप्त एवं सारगर्भित प्रवचन।",
      enName: "The Shortest Path to God",
      enDesc: "A concise master lecture given to sincere spiritual seekers in Jagannath Puri in 2002 (English subtitled)."
    },
    {
      id: "3Ad4glom4vc",
      hiName: "श्री कृष्ण इस संसार में क्यों अवतरित होते हैं?",
      hiDesc: "इस जन्माष्टमी प्रवचन में जगद्गुरु श्री कृपालु जी महाराज भगवद्-अवतरण के गूढ़ शास्त्रीय रहस्य प्रकट करते हैं।",
      enName: "Why Shri Krishna Appears in Our World?",
      enDesc: "In this Janmashtami discourse, Jagadguru Shri Kripalu Ji Maharaj reveals the divine scriptural secrets behind the descension of God."
    }
  ];

  const videos = videoCatalog.map((v) => ({
    "@type": "VideoObject",
    name: isHi ? v.hiName : v.enName,
    description: isHi ? v.hiDesc : v.enDesc,
    thumbnailUrl: `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
    embedUrl: `https://www.youtube.com/embed/${v.id}`,
    contentUrl: `https://www.youtube.com/watch?v=${v.id}`,
    publisher: { "@id": "https://jagadguruttamdiwas.com/#organization" }
  }));

  const faq = isHi
    ? {
        "@type": "FAQPage",
        mainEntity: [
          {
            "@type": "Question",
            name: "जगद्गुरूत्तम दिवस २०२७ कब मनाया जा रहा है?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "जगद्गुरूत्तम दिवस की ऐतिहासिक ७०वीं वर्षगाँठ १४ जनवरी २०२७ (मकर संक्रांति) को मनाई जा रही है — इसी पावन दिन १४ जनवरी १९५७ को काशी विद्वत्परिषत् ने जगद्गुरु श्री कृपालु जी महाराज को “जगद्गुरूत्तम” की उपाधि से अलंकृत किया था।"
            }
          },
          {
            "@type": "Question",
            name: "विश्व इतिहास के पाँच मूल जगद्गुरु कौन हैं?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "विश्व इतिहास के पाँच मूल जगद्गुरु हैं — जगद्गुरु श्री शंकराचार्य, जगद्गुरु श्री निम्बार्काचार्य, जगद्गुरु श्री रामानुजाचार्य, जगद्गुरु श्री माध्वाचार्य एवं पाँचवें मूल जगद्गुरु — जगद्गुरूत्तम श्री कृपालु जी महाराज, जिन्होंने १४ जनवरी १९५७ को काशी विद्वत्परिषत् के समक्ष सभी दार्शनिक सिद्धांतों का अद्वितीय समन्वय प्रस्तुत किया।"
            }
          },
          {
            "@type": "Question",
            name: "क्या रथ यात्रा में सम्मिलित होने के लिए किसी पंजीकरण या शुल्क की आवश्यकता है?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "नहीं — रथ यात्रा एवं नगर संकीर्तन में सहभागिता पूर्णतः निःशुल्क है और आप परिवार व मित्रों के साथ सीधे पधार सकते हैं। मार्ग व समय की अद्यतन सूचना के लिए अपने शहर के संयोजक से संपर्क करें अथवा हमारे आधिकारिक व्हाट्सएप चैनल को फॉलो करें।"
            }
          },
          {
            "@type": "Question",
            name: "यदि मेरे शहर की जानकारी अभी सूची में नहीं है तो क्या करें?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "जैसे-जैसे स्थानीय सत्संग केंद्र २०२७ के मार्ग व समय सुनिश्चित कर रहे हैं, नए शहर यहाँ जोड़े जा रहे हैं। तुरंत सूचना पाने के लिए हमारे आधिकारिक व्हाट्सएप चैनल से जुड़ें।"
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
              text: "Jagadguruttam Diwas 2027 marks the historic 70th Anniversary and is celebrated on 14 January 2027 (Makar Sankranti), commemorating 14 January 1957 when Kashi Vidwat Parishat honoured Jagadguru Shri Kripalu Ji Maharaj as the fifth original Jagadguru and Jagadguruttam."
            }
          },
          {
            "@type": "Question",
            name: "Who are the Five Original Jagadgurus in world history?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "The Five Original Jagadgurus in world history are Jagadguru Shri Shankaracharya, Jagadguru Shri Nimbarkacharya, Jagadguru Shri Ramanujacharya, Jagadguru Shri Madhvacharya, and the fifth original Jagadguru — Jagadguruttam Shri Kripalu Ji Maharaj, who reconciled all Vedic philosophies before 500 scholars of Kashi Vidwat Parishat on 14 January 1957."
            }
          },
          {
            "@type": "Question",
            name: "Is there any fee or registration required to join a Rath Yatra?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "No — participation in the Rath Yatra and Nagar Sankirtan is completely free and open to everyone with family and friends. Simply tap Join WhatsApp Group or call your city coordinator for route updates, or follow our Official WhatsApp Channel."
            }
          },
          {
            "@type": "Question",
            name: "What if my city is not listed yet for 2027?",
            acceptedAnswer: {
              "@type": "Answer",
              text: "We are updating venues and timings as local satsang chapters confirm their 2027 routes. Follow our Official WhatsApp Channel to be notified immediately when new cities are announced."
            }
          }
        ]
      };

  return `  <script type="application/ld+json">\n${JSON.stringify(
    { "@context": "https://schema.org", "@graph": [website, webpage, breadcrumbs, organization, person, ...events, ...videos, faq] },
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
