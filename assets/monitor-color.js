/* Online Fix My Speaker — Monitor Color & Banding Test (gradients, gray steps, color bars, shadow/highlight clipping). */
(function () {
  "use strict";

  var TOOL = document.getElementById("colorTool");
  if (!TOOL) return;
  var STAGE = document.getElementById("colorStage");
  var NOW = document.getElementById("colorNow");
  var FULL = document.getElementById("colorFull");
  var HINT = document.getElementById("colorHint");
  var TILES = Array.prototype.slice.call(TOOL.querySelectorAll("[data-color-pattern]"));

  function hardBands(colors) {
    var n = colors.length;
    return "linear-gradient(90deg," + colors.map(function (c, i) {
      return c + " " + ((i * 100) / n).toFixed(2) + "% " + (((i + 1) * 100) / n).toFixed(2) + "%";
    }).join(",") + ")";
  }
  var PATTERNS = {
    ramp: { name: "Gray ramp", css: "linear-gradient(90deg,#000 0%,#fff 100%)", hint: "A smooth black-to-white ramp. Smooth blends mean good bit depth; visible vertical stripes are banding." },
    steps: { name: "Gray steps", css: hardBands(["#000000", "#191919", "#333333", "#4c4c4c", "#666666", "#7f7f7f", "#999999", "#b2b2b2", "#cccccc", "#e5e5e5", "#ffffff"]), hint: "Eleven hard gray steps. Each step should look clearly different from its neighbours on a calibrated screen." },
    bars: { name: "Color bars", css: hardBands(["#ffffff", "#ffff00", "#00ffff", "#00ff00", "#ff00ff", "#ff0000", "#0000ff", "#000000"]), hint: "Seven color bars plus black. Every bar should be pure and evenly wide; a missing or tinted bar points to a cable or color-space problem." },
    red: { name: "Red ramp", css: "linear-gradient(90deg,#000,#f00)", hint: "Black to full red. Gradients in a single channel are the strictest banding test." },
    green: { name: "Green ramp", css: "linear-gradient(90deg,#000,#0f0)", hint: "Black to full green. Smooth transitions here suggest 8-bit or better output." },
    blue: { name: "Blue ramp", css: "linear-gradient(90deg,#000,#00f)", hint: "Black to full blue. Faint vertical stripes in the dark end show banding most clearly here." },
    shadow: { name: "Shadow detail", css: hardBands(["#000000", "#020202", "#050505", "#0a0a0a", "#111111", "#1f1f1f"]), hint: "Very dark steps. If several left blocks look identical black, your black level is crushing shadow detail." },
    highlight: { name: "Highlight detail", css: hardBands(["#ffffff", "#fdfdfd", "#fafafa", "#f5f5f5", "#eeeeee", "#e0e0e0"]), hint: "Very bright steps. If several right blocks look identical white, highlights are clipping." }
  };

  function apply(key) {
    if (!PATTERNS[key]) return;
    if (STAGE) {
      STAGE.style.background = PATTERNS[key].css;
      STAGE.setAttribute("data-pattern", key);
      STAGE.setAttribute("aria-label", PATTERNS[key].name + " monitor test pattern");
    }
    if (NOW) NOW.textContent = PATTERNS[key].name;
    if (HINT) HINT.textContent = PATTERNS[key].hint;
    TILES.forEach(function (b) {
      var on = b.getAttribute("data-color-pattern") === key;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function syncFull() {
    if (!FULL) return;
    var on = document.fullscreenElement === STAGE;
    FULL.textContent = on ? "✕ Exit fullscreen" : "⛶ Open fullscreen";
    FULL.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function toggleFull() {
    if (!STAGE) return;
    if (document.fullscreenElement === STAGE) { try { document.exitFullscreen(); } catch (e) {} return; }
    var p;
    try { p = STAGE.requestFullscreen(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () { if (HINT) HINT.textContent = "Fullscreen was blocked by the browser — press F11 (or use the browser’s fullscreen option) after selecting a pattern."; });
    else if (!STAGE.requestFullscreen && HINT) HINT.textContent = "Fullscreen is not supported in this browser — press F11 to enter fullscreen.";
  }

  TILES.forEach(function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-color-pattern")); }); });
  if (FULL) FULL.addEventListener("click", toggleFull);
  if (STAGE) STAGE.addEventListener("dblclick", toggleFull);
  document.addEventListener("fullscreenchange", syncFull);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Escape" || e.key === "Esc") && document.fullscreenElement === STAGE) {
      e.preventDefault();
      try { document.exitFullscreen(); } catch (err) {}
    }
  });
  window.addEventListener("pagehide", function () { if (document.fullscreenElement === STAGE) { try { document.exitFullscreen(); } catch (e) {} } });

  apply("ramp");
  syncFull();
})();
