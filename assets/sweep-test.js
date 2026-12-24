/* Online Fix My Speaker — Speaker Frequency Sweep Test (logarithmic 20 Hz → 20 kHz sweep with live frequency readout). */
(function () {
  "use strict";

  var TOOL = document.getElementById("sweepTool");
  if (!TOOL) return;
  var START = document.getElementById("sweepStart");
  var STOP = document.getElementById("sweepStop");
  var RANGE = document.getElementById("sweepRange");
  var DUR = document.getElementById("sweepDur");
  var VOL = document.getElementById("sweepVol");
  var VOL_OUT = document.getElementById("sweepVolOut");
  var NOW = document.getElementById("sweepNow");
  var HZ = document.getElementById("sweepHz");
  var BAR = document.getElementById("sweepBar");
  var STATUS = document.getElementById("sweepStatus");
  var ERR = document.getElementById("sweepError");
  var RANGES = { full: [20, 20000], low: [20, 1000], high: [1000, 20000], sub: [20, 200] };
  var MAX_GAIN = 0.45;
  var state = { range: "full", dur: 20, vol: 30, playing: false };
  var ctx = null, osc = null, gain = null, tick = 0, startAt = 0, lastUi = 0;

  function setError(msg) { if (!ERR) return; ERR.textContent = msg || ""; ERR.classList.toggle("is-on", !!msg); }
  function gainFor(v) { return 0.0001 + (Math.max(0, Math.min(100, v)) / 100) * MAX_GAIN; }
  function fmtHz(hz) {
    if (hz >= 1000) { var k = hz / 1000; return (Math.abs(k - Math.round(k)) < 0.05 ? String(Math.round(k)) : k.toFixed(1)) + " kHz"; }
    return Math.round(hz) + " Hz";
  }
  function currentRange() { return RANGES[(RANGE && RANGE.value) || state.range] || RANGES.full; }
  function paint() {
    var r = currentRange();
    if (NOW) NOW.textContent = fmtHz(r[0]) + " → " + fmtHz(r[1]);
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
    if (START) { START.disabled = state.playing; START.textContent = state.playing ? "● Sweeping…" : "▶ Start sweep"; }
    if (STOP) STOP.disabled = !state.playing;
    TOOL.setAttribute("data-state", state.playing ? "sweeping" : "idle");
  }
  function stopOsc() {
    if (!osc) return;
    var o = osc, g = gain, c = ctx;
    osc = null; gain = null;
    try {
      if (c && g) { var now = c.currentTime; g.gain.cancelScheduledValues(now); g.gain.setTargetAtTime(0.0001, now, 0.03); }
      o.stop((c ? c.currentTime : 0) + 0.12);
    } catch (e) {}
    o.onended = function () { try { o.disconnect(); } catch (e) {} try { if (g) g.disconnect(); } catch (e) {} };
  }
  function finish(message) {
    if (tick) { clearInterval(tick); tick = 0; }
    stopOsc();
    state.playing = false;
    paint();
    if (STATUS) STATUS.textContent = message || "Sweep finished. Listen again with a different range or volume.";
  }
  async function start() {
    if (state.playing) return;
    setError("");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { setError("Web Audio is not supported in this browser, so the sweep cannot play. Try a recent Chrome, Edge, Firefox or Safari."); return; }
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
      await ctx.resume();
    } catch (e) { setError("Audio could not start in this browser."); return; }
    var r = currentRange(), lo = r[0], hi = r[1];
    var dur = Math.max(5, Math.min(120, Number((DUR && DUR.value) || state.dur) || 20));
    stopOsc();
    try {
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = lo;
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      var now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainFor(state.vol), now + 0.12);
      osc.start(now);
    } catch (e) { setError("The sweep could not start. Press Stop, then try again."); stopOsc(); return; }
    state.playing = true;
    state.range = (RANGE && RANGE.value) || "full";
    state.dur = dur;
    startAt = performance.now();
    lastUi = 0;
    paint();
    if (HZ) HZ.textContent = fmtHz(lo);
    if (BAR) BAR.style.width = "0%";
    if (STATUS) STATUS.textContent = "Sweeping " + fmtHz(lo) + " → " + fmtHz(hi) + " over " + dur + " seconds. Keep the volume low; listen for rattles, buzzes or notes that disappear.";
    tick = setInterval(function () {
      if (!state.playing || !osc || !ctx) return;
      var t = (performance.now() - startAt) / 1000;
      var p = Math.min(1, t / dur);
      var hz = lo * Math.pow(hi / lo, p);
      try { osc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.03); } catch (e) {}
      var nowTs = performance.now();
      if (nowTs - lastUi > 70 || p >= 1) {
        lastUi = nowTs;
        if (HZ) HZ.textContent = fmtHz(hz);
        if (BAR) BAR.style.width = (p * 100).toFixed(1) + "%";
      }
      if (p >= 1) finish("Sweep complete (" + fmtHz(lo) + " → " + fmtHz(hi) + " in " + dur + " s). Repeat at a lower volume to compare, or switch range to focus on bass or treble.");
    }, 40);
  }

  if (START) START.addEventListener("click", start);
  if (STOP) STOP.addEventListener("click", function () { finish("Stopped. Press Start sweep to run again."); });
  if (RANGE) RANGE.addEventListener("change", function () { state.range = RANGE.value; if (!state.playing) paint(); });
  if (DUR) DUR.addEventListener("change", function () { state.dur = Number(DUR.value) || 20; });
  if (VOL) VOL.addEventListener("input", function () {
    state.vol = Math.max(5, Math.min(100, Number(VOL.value) || 30));
    if (gain && ctx && state.playing) { try { gain.gain.setTargetAtTime(gainFor(state.vol), ctx.currentTime, 0.04); } catch (e) {} }
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
  });
  window.addEventListener("pagehide", function () { if (state.playing) finish(""); else if (tick) clearInterval(tick); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && state.playing) finish("Stopped while the tab was in the background. Press Start sweep to run it again."); });
  paint();
})();
