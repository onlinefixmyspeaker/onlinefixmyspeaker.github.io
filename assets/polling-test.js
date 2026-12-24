/* Online Fix My Speaker — Mouse Polling Rate Test (estimated report rate from raw pointer events over 2.5 s). */
(function () {
  "use strict";

  var TOOL = document.getElementById("pollTool");
  if (!TOOL) return;
  var PAD = document.getElementById("pollPad");
  var RATE = document.getElementById("pollRate");
  var EVENTS = document.getElementById("pollEvents");
  var LIVE = document.getElementById("pollLive");
  var SOURCE = document.getElementById("pollSource");
  var START = document.getElementById("pollStart");
  var NOTE = document.getElementById("pollNote");
  var ERR = document.getElementById("pollError");

  var DURATION = 2500;
  var COMMON = [125, 250, 500, 1000, 2000, 4000, 8000];
  var useRaw = typeof window.PointerEvent !== "undefined" && ("onpointerrawupdate" in window);
  var evtName = useRaw ? "pointerrawupdate" : "mousemove";
  var measuring = false, count = 0, startAt = 0, tick = 0, endTimer = 0, lastShown = -1;

  function setNote(text) { if (NOTE) NOTE.textContent = text; }
  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function snap(raw) {
    var best = null;
    for (var i = 0; i < COMMON.length; i++) {
      var c = COMMON[i];
      if (Math.abs(c - raw) / c <= 0.15 && (best === null || Math.abs(c - raw) < Math.abs(best - raw))) best = c;
    }
    return best !== null ? best : Math.round(raw);
  }
  function onMove(e) {
    if (!measuring || !PAD) return;
    if (e && e.target && !(e.target === PAD || (PAD.contains && PAD.contains(e.target)))) return;
    count += 1;
  }
  function updateLive() {
    if (!measuring) return;
    var elapsed = Math.max(0.05, (performance.now() - startAt) / 1000);
    if (EVENTS && count !== lastShown) { EVENTS.textContent = String(count); lastShown = count; }
    if (LIVE) LIVE.textContent = count > 0 ? "~" + Math.round(count / elapsed) + " Hz" : "— Hz";
  }
  function finish() {
    measuring = false;
    clearInterval(tick);
    tick = 0;
    var raw = count / (DURATION / 1000);
    var hz = snap(raw);
    if (EVENTS) EVENTS.textContent = String(count);
    if (LIVE) LIVE.textContent = "— Hz";
    if (START) { START.disabled = false; START.textContent = "▶ Test again"; }
    TOOL.setAttribute("data-state", "done");
    if (count < 25) {
      if (RATE) RATE.textContent = "— Hz";
      setNote("Not enough movement was detected (" + count + " events). Press the button, then move the mouse quickly in circles inside the box for the full 2.5 seconds.");
      return;
    }
    if (RATE) RATE.textContent = "~" + hz + " Hz";
    var matched = COMMON.indexOf(hz) !== -1 && Math.abs(hz - raw) / hz <= 0.15;
    var confidence = matched ? "close to a standard " + hz + " Hz rate" : "raw estimate " + Math.round(raw) + " Hz, no standard rate matched";
    var advice = matched ? "" : (useRaw ? " Try moving the mouse faster and more continuously." : " Use Chrome or Edge for raw pointer events and move faster.");
    setNote("Estimated " + hz + " Hz (" + confidence + ") from " + count + " events in " + (DURATION / 1000) + " seconds." + advice + " Browsers and displays can cap event delivery, so treat this as an estimate, not a lab measurement.");
  }
  function start() {
    if (measuring) return;
    setError("");
    measuring = true;
    count = 0;
    lastShown = -1;
    startAt = performance.now();
    TOOL.setAttribute("data-state", "measuring");
    if (RATE) RATE.textContent = "Move…";
    if (EVENTS) EVENTS.textContent = "0";
    if (LIVE) LIVE.textContent = "— Hz";
    if (START) { START.disabled = true; START.textContent = "● Move the mouse inside the box…"; }
    setNote("Measuring for 2.5 seconds — keep moving the mouse quickly in circles inside the box.");
    tick = setInterval(updateLive, 100);
    clearTimeout(endTimer);
    endTimer = setTimeout(finish, DURATION);
  }

  /* Capture on document so pointerrawupdate (which does not bubble) is seen wherever the pointer is over the pad. */
  document.addEventListener(evtName, onMove, { passive: true, capture: true });
  if (START) START.addEventListener("click", start);
  if (SOURCE) SOURCE.textContent = useRaw ? "raw pointer" : "mousemove";
  window.addEventListener("pagehide", function () { clearInterval(tick); clearTimeout(endTimer); });
  TOOL.setAttribute("data-state", "idle");
})();
