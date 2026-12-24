/* Online Fix My Speaker — Aspect Ratio Calculator (ratio from dimensions + matching standard sizes). */
(function () {
  "use strict";

  var TOOL = document.getElementById("aspTool");
  if (!TOOL) return;
  var W = document.getElementById("aspW");
  var H = document.getElementById("aspH");
  var RATIO = document.getElementById("aspRatio");
  var DEC = document.getElementById("aspDec");
  var ORIENT = document.getElementById("aspOrient");
  var SIZES = document.getElementById("aspSizes");
  var PRESETS = Array.prototype.slice.call(TOOL.querySelectorAll("[data-aspect]"));

  var COMMON = [[16 / 9, "16 : 9"], [16 / 10, "16 : 10"], [4 / 3, "4 : 3"], [21 / 9, "21 : 9"], [3 / 2, "3 : 2"], [9 / 16, "9 : 16"], [4 / 5, "4 : 5"], [1, "1 : 1"]];
  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function ratioText(w, h) {
    var r = w / h;
    for (var i = 0; i < COMMON.length; i++) {
      if (Math.abs(r - COMMON[i][0]) / COMMON[i][0] <= 0.015) return COMMON[i][1];
    }
    var g = gcd(w, h) || 1;
    var rw = w / g, rh = h / g;
    if (rw > 40 || rh > 40) return r.toFixed(3) + " : 1";
    return rw + " : " + rh;
  }
  function calc() {
    var w = Math.round(Number(W && W.value) || 0);
    var h = Math.round(Number(H && H.value) || 0);
    if (w <= 0 || h <= 0) {
      if (RATIO) RATIO.textContent = "—";
      if (DEC) DEC.textContent = "—";
      if (ORIENT) ORIENT.textContent = "Enter width and height above 0";
      if (SIZES) SIZES.innerHTML = "";
      return;
    }
    var r = w / h;
    if (RATIO) RATIO.textContent = ratioText(w, h);
    if (DEC) DEC.textContent = r.toFixed(3) + " (width ÷ height)";
    if (ORIENT) ORIENT.textContent = Math.abs(r - 1) < 0.005 ? "Square" : (r > 1 ? "Landscape" : "Portrait");
    if (SIZES) {
      var basis = [720, 1080, 1440, 2160];
      var chips = basis.map(function (n) {
        var cw, ch;
        if (r >= 1) { ch = n; cw = Math.round(n * r); } else { cw = n; ch = Math.round(n / r); }
        return '<span class="size-chip">' + cw + " × " + ch + "</span>";
      });
      SIZES.innerHTML = chips.join("");
    }
  }
  PRESETS.forEach(function (b) {
    b.addEventListener("click", function () {
      var p = (b.getAttribute("data-aspect") || "16:9").split(":");
      var lw = Number(p[0]) || 16, lh = Number(p[1]) || 9;
      if (W) W.value = lw * 80;
      if (H) H.value = lh * 80;
      calc();
    });
  });
  [W, H].forEach(function (el) { if (el) el.addEventListener("input", calc); });
  calc();
})();
