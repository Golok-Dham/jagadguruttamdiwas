/* ==========================================================================
   Jagadguruttam Diwas 2027 — Interactive Enhancements (Zero Dependencies)
   - Live IST Countdown to 14 January 2027
   - City Filter Pills + Direct Deep-Link Routing (#rathyatra-<city>)
   - Click-to-Play Lightweight YouTube Cards
   - Mobile Navigation Drawer
   ========================================================================== */
(function () {
  "use strict";

  // 1. Live Countdown to 14 January 2027 00:00:00 IST (+05:30)
  function initCountdown() {
    var container = document.getElementById("jgd-countdown");
    if (!container) return;

    var targetTime = new Date("2027-01-14T00:00:00+05:30").getTime();
    var isHindi = document.documentElement.lang === "hi";
    var daysEl = container.querySelector("[data-unit='days']");
    var hoursEl = container.querySelector("[data-unit='hours']");
    var minsEl = container.querySelector("[data-unit='mins']");

    function pad(n) {
      return n < 10 ? "0" + n : String(n);
    }

    function update() {
      var now = Date.now();
      var diff = targetTime - now;

      if (diff <= 0) {
        container.innerHTML =
          '<div class="jgd-countdown__live">' +
          (isHindi
            ? "आज पावन ७०वाँ उत्सव — १४ जनवरी २०२७"
            : "Celebrating Today — 14 January 2027") +
          "</div>";
        return;
      }

      var days = Math.floor(diff / (1000 * 60 * 60 * 24));
      var hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      var mins = Math.floor((diff / (1000 * 60)) % 60);

      if (daysEl) daysEl.textContent = pad(days);
      if (hoursEl) hoursEl.textContent = pad(hours);
      if (minsEl) minsEl.textContent = pad(mins);
    }

    update();
    setInterval(update, 30000);
  }

  // 2. City Filter Pills + Deep-Link Highlight (#rathyatra-<slug>)
  function initCityHub() {
    var pills = Array.prototype.slice.call(
      document.querySelectorAll(".jgd-pill[data-city]")
    );
    var cards = Array.prototype.slice.call(
      document.querySelectorAll(".jgd-city-card[data-city]")
    );
    if (!pills.length || !cards.length) return;

    function selectCity(slug, scrollToCard) {
      pills.forEach(function (pill) {
        var active = pill.getAttribute("data-city") === slug;
        pill.classList.toggle("is-active", active);
        pill.setAttribute("aria-pressed", active ? "true" : "false");
      });

      var targetCard = null;
      cards.forEach(function (card) {
        var cardSlug = card.getAttribute("data-city");
        var show = slug === "all" || cardSlug === slug;
        card.classList.toggle("is-hidden", !show);
        card.classList.toggle("is-highlighted", slug !== "all" && cardSlug === slug);
        if (cardSlug === slug) targetCard = card;
      });

      if (scrollToCard && targetCard) {
        setTimeout(function () {
          targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 80);
      }
    }

    pills.forEach(function (pill) {
      pill.addEventListener("click", function () {
        var slug = pill.getAttribute("data-city");
        selectCity(slug, false);
        if (history.replaceState) {
          var newHash = slug === "all" ? "#rathyatra" : "#rathyatra-" + slug;
          history.replaceState(null, "", newHash);
        }
      });
    });

    function checkHash() {
      var hash = window.location.hash || "";
      if (hash.indexOf("#rathyatra-") === 0) {
        var slug = hash.replace("#rathyatra-", "").toLowerCase();
        var exists = cards.some(function (c) {
          return c.getAttribute("data-city") === slug;
        });
        if (exists) {
          selectCity(slug, true);
        }
      }
    }

    checkHash();
    window.addEventListener("hashchange", checkHash);
  }

  // 3. Click-to-Play Lightweight YouTube Cards
  function initVideoCards() {
    var buttons = document.querySelectorAll(".jgd-video-thumb[data-video-id]");
    Array.prototype.forEach.call(buttons, function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-video-id");
        var title = btn.getAttribute("data-video-title") || "Divine Discourse";
        var wrapper = document.createElement("div");
        wrapper.className = "jgd-video-embed";
        wrapper.innerHTML =
          '<iframe src="https://www.youtube.com/embed/' +
          encodeURIComponent(id) +
          '?autoplay=1&rel=0" title="' +
          title.replace(/"/g, "&quot;") +
          '" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>';
        btn.parentNode.replaceChild(wrapper, btn);
      });
    });
  }

  // 4. Mobile Navigation Toggle
  function initMobileMenu() {
    var toggle = document.getElementById("jgd-menu-toggle");
    var drawer = document.getElementById("jgd-mobile-nav");
    if (!toggle || !drawer) return;

    toggle.addEventListener("click", function () {
      var isOpen = drawer.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    var links = drawer.querySelectorAll("a");
    Array.prototype.forEach.call(links, function (link) {
      link.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // 5. Persist Explicit Language Choice (1-year cookie for edge negotiation)
  function initLanguagePreference() {
    var langLinks = document.querySelectorAll('a[lang="hi"], a[lang="en"]');
    Array.prototype.forEach.call(langLinks, function (link) {
      link.addEventListener("click", function () {
        var chosen = link.getAttribute("lang");
        if (chosen === "hi" || chosen === "en") {
          var secure = window.location.protocol === "https:" ? "; Secure" : "";
          document.cookie =
            "jgd_lang=" +
            chosen +
            "; Path=/; Max-Age=31536000; SameSite=Lax" +
            secure;
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initCountdown();
    initCityHub();
    initVideoCards();
    initMobileMenu();
    initLanguagePreference();
  });
})();
