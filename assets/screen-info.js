/* Online Fix My Speaker — Screen Resolution Checker (live display, viewport, DPR and refresh-rate estimate). */
(function () {
  "use strict";

  var TOOL = document.getElementById("screenTool");
  if (!TOOL) return;
  function $(id) { return document.getElementById(id); }
  var COPY = $("resCopy");
  var NOTE = $("resNote");
  var copyTimer = 0;
  var measuredHz = null;

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function aspect(w, h) {
    var g = gcd(w, h) || 1;
    var rw = w / g, rh = h / g;
    if (rw > 32 || rh > 32) return (w / h).toFixed(2) + " : 1";
    return rw + " : " + rh;
  }
  function dprText(dpr) {
    return (Math.round(dpr * 100) / 100).toString() + "×";
  }
  function gather() {
    var sw = window.screen.width, sh = window.screen.height;
    var dpr = window.devicePixelRatio || 1;
    var orient = (window.screen.orientation && window.screen.orientation.type) || (window.innerHeight >= window.innerWidth ? "portrait-primary" : "landscape-primary");
    return {
      screen: sw + " × " + sh,
      physical: Math.round(sw * dpr) + " × " + Math.round(sh * dpr),
      viewport: window.innerWidth + " × " + window.innerHeight,
      windowSize: window.outerWidth + " × " + window.outerHeight,
      dpr: dprText(dpr),
      aspect: aspect(sw, sh),
      color: (window.screen.colorDepth || "—") + "-bit",
      orient: String(orient).replace("-primary", "").replace("-secondary", ""),
      touch: String(navigator.maxTouchPoints || 0),
      hz: measuredHz ? "~" + measuredHz + " Hz" : "measuring…"
    };
  }
  function render() {
    var d = gather();
    var map = { resScreen: d.screen, resPhysical: d.physical, resViewport: d.viewport, resWindow: d.windowSize, resDpr: d.dpr, resAspect: d.aspect, resColor: d.color, resOrient: d.orient, resTouch: d.touch, resHz: d.hz };
    Object.keys(map).forEach(function (id) { var el = $(id); if (el) el.textContent = map[id]; });
  }

  function measureHz() {
    if (!window.requestAnimationFrame) return;
    var samples = [], last = 0, start = 0;
    function step(ts) {
      if (!start) { start = ts; last = ts; }
      var dt = ts - last;
      if (dt > 0.5) samples.push(dt);
      last = ts;
      if (ts - start < 700) {
        requestAnimationFrame(step);
      } else if (samples.length >= 5) {
        samples.sort(function (a, b) { return a - b; });
        var median = samples[Math.floor(samples.length / 2)];
        var hz = 1000 / median;
        var common = [30, 48, 50, 60, 75, 90, 100, 120, 144, 165, 240, 360];
        var nearest = common.reduce(function (best, c) { return Math.abs(c - hz) < Math.abs(best - hz) ? c : best; }, 60);
        measuredHz = Math.abs(nearest - hz) / nearest < 0.08 ? nearest : Math.round(hz);
        render();
      } else {
        measuredHz = null;
        render();
      }
    }
    requestAnimationFrame(step);
  }

  function doCopy() {
    var d = gather();
    var text = "Screen resolution: " + d.screen + " (CSS px)\n" +
      "Physical pixels (approx.): " + d.physical + "\n" +
      "Viewport: " + d.viewport + "\n" +
      "Window: " + d.windowSize + "\n" +
      "Device pixel ratio: " + d.dpr + "\n" +
      "Aspect ratio: " + d.aspect + "\n" +
      "Color depth: " + d.color + "\n" +
      "Orientation: " + d.orient + "\n" +
      "Touch points: " + d.touch + "\n" +
      "Refresh rate estimate: " + d.hz + "\n" +
      "Source: https://onlinefixmyspeaker.github.io/screen-resolution-checker/";
    function done(ok) {
      if (!COPY) return;
      COPY.textContent = ok ? "Copied ✓" : "Copy failed — select values manually";
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { COPY.textContent = "Copy results"; }, 2200);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done(true); }, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      done(!!ok);
    } catch (e) { done(false); }
  }

  var resizeRaf = 0;
  function onResize() {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(render);
  }
  window.addEventListener("resize", onResize);
  window.addEventListener("orientationchange", function () { setTimeout(render, 120); });
  if (window.screen.orientation && window.screen.orientation.addEventListener) {
    window.screen.orientation.addEventListener("change", render);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { render(); measureHz(); } });
  if (COPY) COPY.addEventListener("click", doCopy);

  render();
  measureHz();
})();
