/* Online Fix My Speaker — cookie consent + consent-gated Google Analytics 4. No analytics loads before "Accept analytics". */
(function () {
  "use strict";

  var GA_ID = "G-4DH3CKL335";
  var STORAGE_KEY = "ofms-consent";
  var stored = null;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch (e) {}
  var gaLoaded = false;

  function loadGA() {
    if (gaLoaded || window.__ofmsGaLoaded) return;
    gaLoaded = true;
    window.__ofmsGaLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID, { anonymize_ip: true });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    s.setAttribute("data-consent-ga", "1");
    document.head.appendChild(s);
  }
  function clearGaCookies() {
    try {
      var parts = document.cookie ? document.cookie.split(";") : [];
      for (var i = 0; i < parts.length; i++) {
        var name = parts[i].split("=")[0].trim();
        if (name.indexOf("_ga") === 0 || name.indexOf("_gid") === 0) {
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
          document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=" + location.hostname;
          if (location.hostname.indexOf(".") !== -1) document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=." + location.hostname.replace(/^www\./, "");
        }
      }
    } catch (e) {}
  }
  function save(value) {
    stored = value;
    try { localStorage.setItem(STORAGE_KEY, value); } catch (e) {}
  }

  function buildBanner() {
    var wrap = document.createElement("div");
    wrap.className = "consent-banner";
    wrap.id = "cookieBanner";
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Cookie and analytics consent");
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="consent-card">' +
        '<div class="consent-copy">' +
          '<strong>Cookies &amp; analytics</strong>' +
          '<p>We use Google Analytics 4 to count visits and see which pages are useful. It loads only if you press <b>Accept analytics</b>, and it sets Google’s <code>_ga</code> cookies. No ads run today — if ads are added later, this notice and our <a href="/privacy/">Privacy Policy</a> will explain before they go live.</p>' +
        '</div>' +
        '<div class="consent-actions">' +
          '<button type="button" class="consent-btn consent-accept" data-consent="granted">Accept analytics</button>' +
          '<button type="button" class="consent-btn consent-decline" data-consent="denied">Decline</button>' +
          '<a class="consent-link" href="/privacy/">Privacy Policy</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function (e) {
      var btn = e.target && e.target.closest ? e.target.closest("[data-consent]") : null;
      if (!btn) return;
      var choice = btn.getAttribute("data-consent");
      var previous = stored;
      save(choice);
      if (choice === "granted") {
        loadGA();
        wrap.hidden = true;
      } else {
        clearGaCookies();
        wrap.hidden = true;
        if (previous === "granted") { try { location.reload(); } catch (err) {} }
      }
    });
    return wrap;
  }

  function init() {
    if (!document.body) return;
    var banner = buildBanner();
    document.addEventListener("click", function (e) {
      var t = e.target && e.target.closest ? e.target.closest("[data-cookie-settings]") : null;
      if (!t) return;
      e.preventDefault();
      banner.hidden = false;
      var first = banner.querySelector(".consent-accept");
      if (first) { try { first.focus(); } catch (err) {} }
    });
    if (stored === "granted") {
      loadGA();
    } else if (stored === "denied") {
      clearGaCookies();
    } else {
      banner.hidden = false;
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
