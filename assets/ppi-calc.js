/* Online Fix My Speaker — PPI Calculator (pixels per inch, dot pitch, megapixels, sharpness verdict). */
(function () {
  "use strict";

  var TOOL = document.getElementById("ppiTool");
  if (!TOOL) return;
  var W = document.getElementById("ppiW");
  var H = document.getElementById("ppiH");
  var DIAG = document.getElementById("ppiDiag");
  var OUT = document.getElementById("ppiOut");
  var PITCH = document.getElementById("ppiPitch");
  var MP = document.getElementById("ppiMp");
  var ASPECT = document.getElementById("ppiAspect");
  var VERDICT = document.getElementById("ppiVerdict");
  var PRESETS = Array.prototype.slice.call(TOOL.querySelectorAll("[data-ppi-preset]"));

  var COMMON = [[16 / 9, "16 : 9"], [16 / 10, "16 : 10"], [4 / 3, "4 : 3"], [21 / 9, "21 : 9"], [3 / 2, "3 : 2"], [9 / 16, "9 : 16"], [4 / 5, "4 : 5"], [1, "1 : 1"]];
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function ratioText(w, h) {
    var r = w / h;
    for (var i = 0; i < COMMON.length; i++) {
      if (Math.abs(r - COMMON[i][0]) / COMMON[i][0] <= 0.025) return COMMON[i][1];
    }
    var g = gcd(Math.round(w), Math.round(h)) || 1;
    var rw = Math.round(w) / g, rh = Math.round(h) / g;
    if (rw > 40 || rh > 40) return r.toFixed(2) + " : 1";
    return rw + " : " + rh;
  }
  function verdict(ppi) {
    if (ppi < 90) return "Low density — individual pixels are visible at normal distance; fine for TVs and large displays.";
    if (ppi < 140) return "Standard desktop density — crisp for most work and games at normal viewing distance.";
    if (ppi < 190) return "Sharp — text looks clean and pixels are hard to spot without leaning in.";
    if (ppi < 260) return "Very sharp — a high-density desktop or laptop panel; scaling is usually needed for comfortable text.";
    return "HiDPI / flagship phone density — pixels are effectively invisible at normal viewing distance.";
  }
  function calc() {
    var w = Math.max(1, Number(W && W.value) || 0);
    var h = Math.max(1, Number(H && H.value) || 0);
    var d = Number(DIAG && DIAG.value) || 0;
    if (!w || !h || d <= 0) {
      if (OUT) OUT.textContent = "— PPI";
      if (PITCH) PITCH.textContent = "— mm";
      if (MP) MP.textContent = "— MP";
      if (ASPECT) ASPECT.textContent = "—";
      if (VERDICT) VERDICT.textContent = "Enter a width, height and diagonal above 0 to calculate.";
      return;
    }
    var diagPx = Math.sqrt(w * w + h * h);
    var ppi = diagPx / d;
    var pitch = 25.4 / ppi;
    var mp = (w * h) / 1e6;
    if (OUT) OUT.textContent = ppi.toFixed(1) + " PPI";
    if (PITCH) PITCH.textContent = pitch.toFixed(3) + " mm";
    if (MP) MP.textContent = mp >= 10 ? mp.toFixed(1) + " MP" : mp.toFixed(2) + " MP";
    if (ASPECT) ASPECT.textContent = ratioText(w, h);
    if (VERDICT) VERDICT.textContent = verdict(ppi) + " At " + Math.round(d) + " inches and " + Math.round(ppi) + " PPI, each pixel is about " + pitch.toFixed(2) + " mm wide.";
  }

  PRESETS.forEach(function (b) {
    b.addEventListener("click", function () {
      var p = (b.getAttribute("data-ppi-preset") || "1920,1080,27").split(",");
      if (W) W.value = p[0];
      if (H) H.value = p[1];
      if (DIAG) DIAG.value = p[2];
      calc();
    });
  });
  [W, H, DIAG].forEach(function (el) { if (el) el.addEventListener("input", calc); });
  calc();
})();
