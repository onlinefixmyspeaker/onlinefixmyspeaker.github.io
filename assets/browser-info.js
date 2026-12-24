/* Online Fix My Speaker — What Is My Browser / Device Info (local detection only, nothing sent anywhere). */
(function () {
  "use strict";

  var TOOL = document.getElementById("brTool");
  if (!TOOL) return;
  function $(id) { return document.getElementById(id); }
  var COPY = $("brCopy");
  var copyTimer = 0;

  function parseBrowser(ua) {
    var m;
    if ((m = ua.match(/Edg(?:e|A|iOS)?\/([\d.]+)/))) return { name: "Microsoft Edge", version: m[1], engine: "Blink" };
    if ((m = ua.match(/OPR\/([\d.]+)/)) || (m = ua.match(/Opera\/([\d.]+)/))) return { name: "Opera", version: m[1], engine: "Blink" };
    if ((m = ua.match(/SamsungBrowser\/([\d.]+)/))) return { name: "Samsung Internet", version: m[1], engine: "Blink" };
    if ((m = ua.match(/Firefox\/([\d.]+)/))) return { name: "Firefox", version: m[1], engine: "Gecko" };
    if ((m = ua.match(/CriOS\/([\d.]+)/))) return { name: "Chrome (iOS)", version: m[1], engine: "WebKit" };
    if ((m = ua.match(/FxiOS\/([\d.]+)/))) return { name: "Firefox (iOS)", version: m[1], engine: "WebKit" };
    if ((m = ua.match(/Chrome\/([\d.]+)/))) return { name: "Google Chrome", version: m[1], engine: "Blink" };
    if ((m = ua.match(/Version\/([\d.]+).*Safari/))) return { name: "Safari", version: m[1], engine: "WebKit" };
    if (/Safari\//.test(ua)) return { name: "Safari", version: "—", engine: "WebKit" };
    return { name: "Unknown browser", version: "—", engine: "—" };
  }
  function parseOS(ua, platform) {
    if (/Windows NT 10\.0/.test(ua)) return "Windows 10 / 11";
    if (/Windows NT 6\.3/.test(ua)) return "Windows 8.1";
    if (/Windows NT 6\.1/.test(ua)) return "Windows 7";
    if (/Windows/.test(ua)) return "Windows";
    if (/iPhone|iPad|iPod/.test(ua)) return "iOS / iPadOS";
    var m;
    if ((m = ua.match(/Android ([\d.]+)/))) return "Android " + m[1];
    if ((m = ua.match(/Mac OS X ([\d_]+)/))) return "macOS " + m[1].replace(/_/g, ".").split(".").slice(0, 2).join(".");
    if (/CrOS/.test(ua)) return "ChromeOS";
    if (/Linux/.test(ua)) return "Linux";
    return platform || "Unknown";
  }
  function deviceType(ua) {
    var uad = navigator.userAgentData;
    if (/iPad|Tablet/i.test(ua) || (uad && uad.mobile === false && /Android/.test(ua) && !/Mobile/.test(ua))) return "Tablet";
    if (/Mobi|iPhone|Android.*Mobile|Windows Phone/i.test(ua) || (uad && uad.mobile)) return "Phone";
    return "Desktop / laptop";
  }
  function gather() {
    var ua = navigator.userAgent || "";
    var br = parseBrowser(ua);
    if (navigator.userAgentData && Array.isArray(navigator.userAgentData.brands)) {
      var brand = navigator.userAgentData.brands.find(function (b) { return /Chromium|Chrome|Edge|Opera/i.test(b.brand) && !/Not/i.test(b.brand); });
      if (brand && /Chrome/.test(br.name) === false && /Edge/.test(br.name) === false && /Opera/.test(br.name) === false) {
        br.name = brand.brand; br.version = brand.version;
      }
    }
    var scheme = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "Dark" : "Light";
    return {
      browser: br.name + " " + br.version,
      os: parseOS(ua, navigator.platform || ""),
      engine: br.engine,
      device: deviceType(ua),
      screen: window.screen.width + " × " + window.screen.height,
      viewport: window.innerWidth + " × " + window.innerHeight,
      dpr: (Math.round((window.devicePixelRatio || 1) * 100) / 100) + "×",
      lang: navigator.language || "—",
      tz: (function () { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "—"; } catch (e) { return "—"; } })(),
      cores: navigator.hardwareConcurrency ? String(navigator.hardwareConcurrency) : "Not exposed",
      memory: navigator.deviceMemory ? navigator.deviceMemory + " GB (approx.)" : "Not exposed",
      touch: String(navigator.maxTouchPoints || 0),
      cookies: navigator.cookieEnabled ? "Enabled" : "Disabled",
      dnt: (navigator.doNotTrack === "1" || window.doNotTrack === "1") ? "On" : "Off",
      scheme: scheme,
      ua: ua
    };
  }
  function render() {
    var d = gather();
    var map = { brBrowser: d.browser, brOs: d.os, brEngine: d.engine, brDevice: d.device, brScreen: d.screen, brViewport: d.viewport, brDpr: d.dpr, brLang: d.lang, brTz: d.tz, brCores: d.cores, brMemory: d.memory, brTouch: d.touch, brCookies: d.cookies, brDnt: d.dnt, brScheme: d.scheme, brUa: d.ua };
    Object.keys(map).forEach(function (id) { var el = $(id); if (el) el.textContent = map[id]; });
  }
  function copy() {
    var d = gather();
    var text = "Browser: " + d.browser + "\nOperating system: " + d.os + "\nEngine: " + d.engine + "\nDevice type: " + d.device + "\nScreen: " + d.screen + "\nViewport: " + d.viewport + "\nPixel ratio: " + d.dpr + "\nLanguage: " + d.lang + "\nTime zone: " + d.tz + "\nCPU cores: " + d.cores + "\nDevice memory: " + d.memory + "\nTouch points: " + d.touch + "\nCookies: " + d.cookies + "\nDo Not Track: " + d.dnt + "\nColor scheme: " + d.scheme + "\nUser agent: " + d.ua + "\nSource: https://onlinefixmyspeaker.github.io/what-is-my-browser/";
    function done(ok) {
      if (!COPY) return;
      COPY.textContent = ok ? "Copied ✓" : "Copy failed — select the text manually";
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { COPY.textContent = "Copy summary"; }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallback(text, done); });
    } else fallback(text, done);
  }
  function fallback(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.left = "-9999px";
      document.body.appendChild(ta); ta.select();
      var ok = document.execCommand("copy");
      ta.remove(); done(!!ok);
    } catch (e) { done(false); }
  }

  if (COPY) COPY.addEventListener("click", copy);
  window.addEventListener("resize", function () { var el = $("brViewport"); if (el) el.textContent = window.innerWidth + " × " + window.innerHeight; });
  if (window.matchMedia) {
    try {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      if (mq.addEventListener) mq.addEventListener("change", render);
    } catch (e) {}
  }
  render();
})();
