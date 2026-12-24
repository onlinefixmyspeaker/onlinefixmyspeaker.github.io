/* Online Fix My Speaker — Backlight Bleed & Black Screen Test (fullscreen solid black, white, dark gray). */
(function () {
  "use strict";

  var TOOL = document.getElementById("blTool");
  if (!TOOL) return;
  var STAGE = document.getElementById("blStage");
  var FULL = document.getElementById("blFull");
  var HINT = document.getElementById("blHint");
  var TILES = Array.prototype.slice.call(TOOL.querySelectorAll("[data-bl-mode]"));
  var MODES = {
    black: { css: "#000000", hint: "Pure black. In a dark room, look along the edges and corners for bright patches (backlight bleed) or a silver glow (IPS glow)." },
    dark: { css: "#0d0d0d", hint: "Near-black. Uniform dark gray should look even from edge to edge — blotches or clouding show as lighter patches." },
    gray: { css: "#808080", hint: "Mid gray. Look for darker blobs, bright spots or uneven tint (vignetting or dirty screen effect) across the panel." },
    white: { css: "#ffffff", hint: "Pure white. Check for dust, smudges, yellow or pink tint and brightness unevenness from centre to corners." }
  };

  function apply(key) {
    if (!MODES[key]) return;
    if (STAGE) {
      STAGE.style.background = MODES[key].css;
      STAGE.setAttribute("data-mode", key);
      STAGE.setAttribute("aria-label", key + " fullscreen test screen");
    }
    if (HINT) HINT.textContent = MODES[key].hint;
    TILES.forEach(function (b) {
      var on = b.getAttribute("data-bl-mode") === key;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function syncFull() {
    if (!FULL) return;
    var on = document.fullscreenElement === STAGE;
    FULL.textContent = on ? "✕ Exit fullscreen" : "⛶ Start fullscreen test";
    FULL.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function toggleFull() {
    if (!STAGE) return;
    if (document.fullscreenElement === STAGE) { try { document.exitFullscreen(); } catch (e) {} return; }
    var p;
    try { p = STAGE.requestFullscreen(); } catch (e) { p = null; }
    if (p && p.catch) p.catch(function () { if (HINT) HINT.textContent = "Fullscreen was blocked by the browser — press F11 (or use the browser’s fullscreen option), then look at the test area. The screen stays off until you exit."; });
    else if (!STAGE.requestFullscreen && HINT) HINT.textContent = "Fullscreen is not supported in this browser — press F11 to enter fullscreen.";
  }

  TILES.forEach(function (b) { b.addEventListener("click", function () { apply(b.getAttribute("data-bl-mode")); }); });
  if (FULL) FULL.addEventListener("click", toggleFull);
  if (STAGE) STAGE.addEventListener("click", function () { /* keep the test screen distraction-free */ });
  document.addEventListener("fullscreenchange", syncFull);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Escape" || e.key === "Esc") && document.fullscreenElement === STAGE) {
      e.preventDefault();
      try { document.exitFullscreen(); } catch (err) {}
    }
  });
  window.addEventListener("pagehide", function () { if (document.fullscreenElement === STAGE) { try { document.exitFullscreen(); } catch (e) {} } });

  apply("black");
  syncFull();
})();
