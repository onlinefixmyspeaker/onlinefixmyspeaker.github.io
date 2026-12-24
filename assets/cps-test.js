/* Online Fix My Speaker — CPS Test (clicks per second over 1 / 5 / 10 / 30 seconds, best score saved locally). */
(function () {
  "use strict";

  var TOOL = document.getElementById("cpsTool");
  if (!TOOL) return;
  var PAD = document.getElementById("cpsPad");
  var COUNT = document.getElementById("cpsCount");
  var TIMER = document.getElementById("cpsTimer");
  var RESULT = document.getElementById("cpsResult");
  var BEST = document.getElementById("cpsBest");
  var RATING = document.getElementById("cpsRating");
  var RESET = document.getElementById("cpsReset");
  var NOTE = document.getElementById("cpsNote");
  var DURS = Array.prototype.slice.call(TOOL.querySelectorAll("[data-cps-dur]"));
  var state = { dur: 5, running: false, done: false, clicks: 0, startedAt: 0, endAt: 0 };
  var tick = 0, best = 0;

  try { best = Number(localStorage.getItem("ofms-cps-best")) || 0; } catch (e) {}
  function fmtBest() { return best > 0 ? best.toFixed(1) + " CPS" : "—"; }
  function rateFor(cps) {
    if (cps >= 10) return "Elite — faster than almost any normal mouse clicker.";
    if (cps >= 8) return "Very fast — well above average.";
    if (cps >= 6) return "Fast — above the typical 4–6 CPS range.";
    if (cps >= 4) return "Average — typical for most people.";
    return "Relaxed pace — most people improve with a few tries.";
  }
  function paint() {
    if (COUNT) COUNT.textContent = String(state.clicks);
    if (BEST) BEST.textContent = fmtBest();
    TOOL.setAttribute("data-state", state.done ? "done" : (state.running ? "running" : "idle"));
    DURS.forEach(function (b) {
      var on = Number(b.getAttribute("data-cps-dur")) === state.dur;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.disabled = state.running;
    });
    if (PAD) {
      PAD.classList.toggle("is-running", state.running);
      PAD.classList.toggle("is-done", state.done);
    }
    if (RESET) RESET.disabled = state.running;
  }
  function finish() {
    clearInterval(tick);
    tick = 0;
    state.running = false;
    state.done = true;
    var cps = state.clicks / state.dur;
    if (TIMER) TIMER.textContent = "0.00 s";
    if (RESULT) RESULT.textContent = cps.toFixed(2) + " CPS";
    if (RATING) RATING.textContent = rateFor(cps);
    if (state.clicks > 0 && cps > best) {
      best = cps;
      try { localStorage.setItem("ofms-cps-best", String(best)); } catch (e) {}
    }
    if (BEST) BEST.textContent = fmtBest();
    if (PAD) PAD.setAttribute("aria-label", "Test finished: " + state.clicks + " clicks in " + state.dur + " seconds. Press Reset to try again.");
    paint();
    if (NOTE) NOTE.textContent = "Finished: " + state.clicks + " clicks in " + state.dur + " s = " + cps.toFixed(2) + " CPS. Press Reset or pick another duration, then click the pad or tap it on a touchscreen.";
  }
  function start() {
    state.running = true;
    state.done = false;
    state.clicks = 0;
    state.startedAt = Date.now();
    state.endAt = state.startedAt + state.dur * 1000;
    if (RESULT) RESULT.textContent = "— CPS";
    if (RATING) RATING.textContent = "Click as fast as you can until the timer ends.";
    paint();
    clearInterval(tick);
    tick = setInterval(function () {
      var left = state.endAt - Date.now();
      if (left <= 0) { if (TIMER) TIMER.textContent = "0.00 s"; finish(); return; }
      if (TIMER) TIMER.textContent = (left / 1000).toFixed(2) + " s";
      if (RESULT) RESULT.textContent = ((state.clicks / Math.max(0.05, (Date.now() - state.startedAt) / 1000))).toFixed(1) + " CPS (live)";
    }, 50);
  }
  function registerClick(e) {
    if (e && e.button !== undefined && e.button !== 0) return;
    if (e && e.preventDefault) e.preventDefault();
    if (state.done) return;
    if (!state.running) start();
    state.clicks += 1;
    if (COUNT) COUNT.textContent = String(state.clicks);
    if (Date.now() >= state.endAt) finish();
  }
  function reset() {
    clearInterval(tick);
    tick = 0;
    state.running = false;
    state.done = false;
    state.clicks = 0;
    state.startedAt = 0;
    state.endAt = 0;
    if (TIMER) TIMER.textContent = state.dur + ".00 s";
    if (RESULT) RESULT.textContent = "— CPS";
    if (RATING) RATING.textContent = "Pick a duration, then click the pad as fast as you can.";
    if (NOTE) NOTE.textContent = "The timer starts on your first click. Use a mouse, trackpad or tap the pad on a touchscreen — holding a key or button does not count as extra clicks.";
    paint();
    if (PAD) PAD.setAttribute("aria-label", "Click here as fast as you can for " + state.dur + " seconds to measure clicks per second");
  }

  if (PAD) PAD.addEventListener("pointerdown", registerClick);
  if (RESET) RESET.addEventListener("click", reset);
  DURS.forEach(function (b) {
    b.addEventListener("click", function () {
      state.dur = Number(b.getAttribute("data-cps-dur")) || 5;
      reset();
    });
  });
  window.addEventListener("pagehide", function () { clearInterval(tick); });
  if (TIMER) TIMER.textContent = state.dur + ".00 s";
  if (NOTE) NOTE.textContent = "The timer starts on your first click. Use a mouse, trackpad or tap the pad on a touchscreen — holding a key or button does not count as extra clicks.";
  paint();
})();
