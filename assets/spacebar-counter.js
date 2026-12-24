/* Online Fix My Speaker — Spacebar Counter (counts SPACE presses over 10 / 30 / 60 seconds; tap pad on touchscreens). */
(function () {
  "use strict";

  var TOOL = document.getElementById("sbTool");
  if (!TOOL) return;
  var PAD = document.getElementById("sbPad");
  var COUNT = document.getElementById("sbCount");
  var TIME = document.getElementById("sbTime");
  var CPS = document.getElementById("sbCps");
  var BEST = document.getElementById("sbBest");
  var RESET = document.getElementById("sbReset");
  var STATUS = document.getElementById("sbStatus");
  var DURS = Array.prototype.slice.call(TOOL.querySelectorAll("[data-sb-dur]"));
  var state = { dur: 10, running: false, done: false, presses: 0, startedAt: 0, endAt: 0 };
  var tick = 0, best = 0;

  try { best = Number(localStorage.getItem("ofms-spacebar-best")) || 0; } catch (e) {}
  function paint() {
    if (COUNT) COUNT.textContent = String(state.presses);
    if (BEST) BEST.textContent = best > 0 ? best.toFixed(1) + " CPS" : "—";
    TOOL.setAttribute("data-state", state.done ? "done" : (state.running ? "running" : "idle"));
    DURS.forEach(function (b) {
      var on = Number(b.getAttribute("data-sb-dur")) === state.dur;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.disabled = state.running;
    });
    if (PAD) { PAD.classList.toggle("is-running", state.running); PAD.classList.toggle("is-done", state.done); }
    if (RESET) RESET.disabled = state.running;
  }
  function finish() {
    clearInterval(tick);
    tick = 0;
    state.running = false;
    state.done = true;
    var cps = state.presses / state.dur;
    if (TIME) TIME.textContent = "0.0 s";
    if (CPS) CPS.textContent = cps.toFixed(2) + " CPS";
    if (state.presses > 0 && cps > best) { best = cps; try { localStorage.setItem("ofms-spacebar-best", String(best)); } catch (e) {} }
    paint();
    if (STATUS) STATUS.textContent = "Done: " + state.presses + " presses in " + state.dur + " seconds (" + cps.toFixed(2) + " CPS). Press Reset to try again or choose another duration.";
  }
  function press() {
    if (state.done) return;
    if (!state.running) {
      state.running = true;
      state.done = false;
      state.presses = 0;
      state.startedAt = Date.now();
      state.endAt = state.startedAt + state.dur * 1000;
      if (CPS) CPS.textContent = "— CPS";
      clearInterval(tick);
      tick = setInterval(function () {
        var left = state.endAt - Date.now();
        if (left <= 0) { if (TIME) TIME.textContent = "0.0 s"; finish(); return; }
        if (TIME) TIME.textContent = (left / 1000).toFixed(1) + " s";
        var el = Math.max(0.05, (Date.now() - state.startedAt) / 1000);
        if (CPS) CPS.textContent = (state.presses / el).toFixed(1) + " CPS (live)";
      }, 80);
    }
    state.presses += 1;
    if (COUNT) COUNT.textContent = String(state.presses);
    if (Date.now() >= state.endAt) finish();
    paint();
  }
  function reset() {
    clearInterval(tick);
    tick = 0;
    state.running = false;
    state.done = false;
    state.presses = 0;
    state.startedAt = 0;
    state.endAt = 0;
    if (TIME) TIME.textContent = state.dur + ".0 s";
    if (CPS) CPS.textContent = "— CPS";
    if (STATUS) STATUS.textContent = "Press the SPACEBAR (or tap the pad) to start counting. The timer begins on your first press.";
    paint();
  }
  function isField(t) {
    if (!t || !t.tagName) return false;
    var tag = t.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
  }

  window.addEventListener("keydown", function (e) {
    if (e.code !== "Space" && e.key !== " " && e.key !== "Spacebar") return;
    if (isField(e.target)) return;
    if (e.target && e.target.closest && e.target.closest("summary")) return;
    e.preventDefault();
    if (e.repeat) return;
    press();
  });
  if (PAD) PAD.addEventListener("pointerdown", function (e) { if (e.button !== undefined && e.button !== 0) return; e.preventDefault(); press(); });
  if (RESET) RESET.addEventListener("click", reset);
  DURS.forEach(function (b) {
    b.addEventListener("click", function () { state.dur = Number(b.getAttribute("data-sb-dur")) || 10; reset(); });
  });
  window.addEventListener("pagehide", function () { clearInterval(tick); });
  if (TIME) TIME.textContent = state.dur + ".0 s";
  if (STATUS) STATUS.textContent = "Press the SPACEBAR (or tap the pad) to start counting. The timer begins on your first press.";
  paint();
})();
