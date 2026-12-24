/* Online Fix My Speaker — Monitor Refresh Rate & Motion Test (rAF measurement + moving-block smoothness). */
(function () {
  "use strict";

  var TOOL = document.getElementById("refreshTool");
  if (!TOOL) return;
  var HZ = document.getElementById("refreshHz");
  var MS = document.getElementById("refreshMs");
  var FRAMES = document.getElementById("refreshFrames");
  var VERDICT = document.getElementById("refreshVerdict");
  var STATUS = document.getElementById("refreshStatus");
  var START = document.getElementById("refreshStart");
  var TRACKS = Array.prototype.slice.call(document.querySelectorAll(".ufo-track"));
  var DOTS = Array.prototype.slice.call(document.querySelectorAll(".ufo-dot"));
  var COMMON = [24, 30, 48, 50, 60, 72, 75, 90, 100, 120, 144, 165, 240, 360];
  var SPEED = 0.42; /* px per ms across every track */
  var measuring = false, moveRaf = 0, measureRaf = 0;

  function snapHz(raw) {
    var best = null;
    for (var i = 0; i < COMMON.length; i++) {
      var c = COMMON[i];
      if (Math.abs(c - raw) / c <= 0.06 && (best === null || Math.abs(c - raw) < Math.abs(best - raw))) best = c;
    }
    return best !== null ? { hz: best, matched: true } : { hz: Math.round(raw), matched: false };
  }
  function verdictFor(hz) {
    if (hz <= 30) return "Low refresh rate";
    if (hz <= 75) return "Standard 60 Hz class";
    if (hz <= 120) return "Smooth 90–120 Hz class";
    return "High refresh 144 Hz+";
  }
  function paintMeasure(hz, matched, median, count) {
    if (HZ) HZ.textContent = "~" + hz + " Hz";
    if (MS) MS.textContent = median.toFixed(2) + " ms";
    if (FRAMES) FRAMES.textContent = String(count);
    if (VERDICT) VERDICT.textContent = verdictFor(hz);
    if (STATUS) STATUS.textContent = "Measured " + count + " frames over 1.5 seconds" + (matched ? " — matches a standard " + hz + " Hz rate." : " — raw estimate " + Math.round(1000 / median) + " Hz (no standard rate within 6%).") + " Browsers can cap animation to 60 Hz on battery saver or in background tabs.";
  }
  function measure() {
    if (measuring) return;
    measuring = true;
    if (START) { START.disabled = true; START.textContent = "Measuring…"; }
    if (STATUS) STATUS.textContent = "Measuring frame timing for 1.5 seconds — keep this tab visible and still.";
    var dts = [], last = 0, first = 0;
    function step(ts) {
      if (!first) { first = ts; last = ts; }
      var dt = ts - last;
      last = ts;
      if (dt > 0.5 && dt < 200) dts.push(dt);
      if (ts - first < 1500) {
        measureRaf = requestAnimationFrame(step);
      } else {
        measuring = false;
        if (START) { START.disabled = false; START.textContent = "↻ Measure again"; }
        if (dts.length < 8) {
          if (HZ) HZ.textContent = "— Hz";
          if (STATUS) STATUS.textContent = "Not enough frames were captured. Keep this tab in the foreground and press Measure again.";
          return;
        }
        dts.sort(function (a, b) { return a - b; });
        var median = dts[Math.floor(dts.length / 2)];
        var raw = 1000 / median;
        var s = snapHz(raw);
        paintMeasure(s.hz, s.matched, median, dts.length);
      }
    }
    measureRaf = requestAnimationFrame(step);
  }
  function move(ts) {
    if (!DOTS.length) return;
    for (var i = 0; i < DOTS.length; i++) {
      var track = TRACKS[i], dot = DOTS[i];
      var w = track ? track.clientWidth : 0;
      if (!w) continue;
      var span = Math.max(1, w - 18);
      var x = (ts * SPEED) % span;
      dot.style.transform = "translateX(" + x.toFixed(1) + "px)";
    }
    moveRaf = requestAnimationFrame(move);
  }

  if (START) START.addEventListener("click", measure);
  document.addEventListener("visibilitychange", function () {
    if (!document.hidden) {
      if (moveRaf) cancelAnimationFrame(moveRaf);
      moveRaf = requestAnimationFrame(move);
      if (!measuring) setTimeout(measure, 250);
    }
  });
  window.addEventListener("pagehide", function () { cancelAnimationFrame(moveRaf); cancelAnimationFrame(measureRaf); });

  moveRaf = requestAnimationFrame(move);
  setTimeout(measure, 300);
})();
