/* Online Fix My Speaker — Dead Pixel & Screen Test (steady fullscreen colours + preview swatches + stuck-pixel fixer). */
(function () {
  "use strict";

  var TOOL = document.getElementById("pixelTool");
  if (!TOOL) return;
  var PREVIEW = document.getElementById("pixelPreview");
  var SWATCHES = Array.prototype.slice.call(TOOL.querySelectorAll("[data-swatch]"));
  var FULL = document.getElementById("pixelFull");
  var FIX = document.getElementById("pixelFix");
  var NOTE = document.getElementById("pixelNote");

  var COLORS = {
    white: { hex: "#ffffff", name: "White", dark: true },
    black: { hex: "#000000", name: "Black", dark: false },
    red: { hex: "#ff0000", name: "Red", dark: false },
    green: { hex: "#00ff00", name: "Green", dark: true },
    blue: { hex: "#0000ff", name: "Blue", dark: false },
    gray: { hex: "#808080", name: "Mid gray", dark: false }
  };
  var ORDER = ["white", "black", "red", "green", "blue", "gray"];
  var current = "white";
  var overlay = null, idx = 0, fsEntered = false, wantFs = false;
  var fixTimer = 0, fixIdx = 0, fixEnd = 0;
  var FIX_COLORS = ["#ff0000", "#00ff00", "#0000ff", "#ffffff", "#000000"];

  function setNote(text) { if (NOTE) NOTE.textContent = text; }
  function paintPreview(key) {
    current = COLORS[key] ? key : "white";
    if (PREVIEW) {
      PREVIEW.style.background = COLORS[current].hex;
      PREVIEW.setAttribute("data-color", current);
      PREVIEW.setAttribute("aria-label", "Preview area showing " + COLORS[current].name);
    }
    SWATCHES.forEach(function (b) {
      var on = b.getAttribute("data-swatch") === current;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function stopFixer(msg) {
    if (fixTimer) { clearInterval(fixTimer); fixTimer = 0; }
    if (FIX) FIX.textContent = "Flash stuck-pixel fixer";
    if (PREVIEW) PREVIEW.classList.remove("is-fixing");
    paintPreview(current);
    if (msg) setNote(msg);
  }
  function startFixer() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setNote("Reduced motion is enabled in your system settings, so the flashing fixer is paused. Use the steady fullscreen test instead.");
      return;
    }
    fixEnd = Date.now() + 20000;
    if (FIX) FIX.textContent = "■ Stop fixer";
    if (PREVIEW) PREVIEW.classList.add("is-fixing");
    setNote("Flashing high-contrast colors in the preview for up to 20 seconds. It may help a stuck (always-on) pixel and cannot repair a dead (always-off) one.");
    fixTimer = setInterval(function () {
      if (Date.now() > fixEnd) {
        stopFixer("Fixer finished after 20 seconds. Check your screen on solid white and solid black to see if anything changed.");
        return;
      }
      fixIdx = (fixIdx + 1) % FIX_COLORS.length;
      if (PREVIEW) PREVIEW.style.background = FIX_COLORS[fixIdx];
    }, 70);
  }

  function paintOverlay() {
    if (!overlay) return;
    var c = COLORS[ORDER[idx]];
    overlay.style.background = c.hex;
    var hint = overlay.querySelector(".pixel-overlay-hint");
    if (hint) {
      hint.textContent = c.name + " · " + (idx + 1) + " / " + ORDER.length + " — click, scroll or press → for next · ← previous · Esc to exit";
      hint.style.color = c.dark ? "#1a1a1a" : "#f5f5f5";
      hint.style.background = c.dark ? "rgba(255,255,255,.82)" : "rgba(0,0,0,.66)";
    }
  }
  function overlayNext() { idx = (idx + 1) % ORDER.length; paintOverlay(); }
  function overlayPrev() { idx = (idx - 1 + ORDER.length) % ORDER.length; paintOverlay(); }

  function onOverlayKey(e) {
    if (!overlay) return;
    if (e.key === "Escape" || e.key === "Esc") {
      e.preventDefault();
      if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (err) {} }
      closeOverlay();
      return;
    }
    if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") { e.preventDefault(); overlayNext(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); overlayPrev(); }
  }
  function onFsChange() {
    if (!overlay) return;
    if (document.fullscreenElement === overlay) { fsEntered = true; return; }
    if (fsEntered) { fsEntered = false; closeOverlay(); }
  }
  function closeOverlay() {
    if (!overlay) return;
    var el = overlay;
    overlay = null;
    document.removeEventListener("keydown", onOverlayKey);
    document.removeEventListener("fullscreenchange", onFsChange);
    if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (e) {} }
    if (el.parentNode) el.parentNode.removeChild(el);
    document.body.classList.remove("pixel-lock");
  }
  function openOverlay() {
    if (overlay) return;
    stopFixer();
    overlay = document.createElement("div");
    overlay.className = "pixel-overlay";
    overlay.id = "pixelOverlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Fullscreen dead pixel test. Press Escape to exit.");
    var hint = document.createElement("div");
    hint.className = "pixel-overlay-hint";
    hint.setAttribute("aria-live", "polite");
    overlay.appendChild(hint);
    document.body.appendChild(overlay);
    document.body.classList.add("pixel-lock");
    idx = Math.max(0, ORDER.indexOf(current));
    paintOverlay();
    overlay.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest(".pixel-overlay-hint")) return;
      overlayNext();
    });
    overlay.addEventListener("wheel", function (e) {
      e.preventDefault();
      if (e.deltaY >= 0) overlayNext(); else overlayPrev();
    }, { passive: false });
    document.addEventListener("keydown", onOverlayKey);
    document.addEventListener("fullscreenchange", onFsChange);
    fsEntered = false;
    if (overlay.requestFullscreen) {
      try {
        var p = overlay.requestFullscreen();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
  }

  SWATCHES.forEach(function (b) {
    b.addEventListener("click", function () {
      stopFixer();
      paintPreview(b.getAttribute("data-swatch"));
    });
  });
  if (FULL) FULL.addEventListener("click", openOverlay);
  if (FIX) FIX.addEventListener("click", function () { if (fixTimer) stopFixer("Fixer stopped."); else startFixer(); });
  window.addEventListener("pagehide", function () { stopFixer(); closeOverlay(); });

  paintPreview("white");
  TOOL.setAttribute("data-state", "idle");
})();
