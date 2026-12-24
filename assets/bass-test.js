/* Online Fix My Speaker — Bass & Subwoofer Test (20–200 Hz steady tone, presets and automatic sweep). */
(function () {
  "use strict";

  var TOOL = document.getElementById("bassTool");
  if (!TOOL) return;
  var PLAY = document.getElementById("bassPlay");
  var SWEEP = document.getElementById("bassSweep");
  var STOP = document.getElementById("bassStop");
  var FREQ = document.getElementById("bassFreq");
  var HZ = document.getElementById("bassHzOut");
  var HZ2 = document.getElementById("bassHzOut2");
  var MODE = document.getElementById("bassMode");
  var VOL = document.getElementById("bassVol");
  var VOL_OUT = document.getElementById("bassVolOut");
  var STATUS = document.getElementById("bassStatus");
  var ERR = document.getElementById("bassError");
  var PRESETS = Array.prototype.slice.call(document.querySelectorAll("[data-bass-hz]"));

  var MIN = 20, MAX = 200, SWEEP_SECONDS = 8, MAX_GAIN = 0.65;
  var state = { hz: 60, vol: 45, playing: false, sweeping: false };
  var ctx = null, osc = null, gain = null, sweepTimer = 0, sweepAt = 0;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function clampHz(hz) {
    hz = Math.round(Number(hz));
    if (!isFinite(hz)) hz = 60;
    return Math.max(MIN, Math.min(MAX, hz));
  }
  function gainFor(v) { return 0.0001 + (Math.max(0, Math.min(100, v)) / 100) * MAX_GAIN; }
  function statusText() {
    if (state.sweeping) return "Sweeping 20 → 200 Hz over 8 seconds, repeating. Listen for rattles at specific notes — press Stop to finish.";
    if (state.playing) return "Playing " + state.hz + " Hz bass at " + state.vol + "% volume. Start low and stop if the speaker rattles, buzzes or distorts.";
    return "Ready — " + state.hz + " Hz at " + state.vol + "% volume. Nothing plays until you press Play bass tone or Sweep.";
  }
  function paint() {
    if (HZ) HZ.textContent = state.hz + " Hz";
    if (HZ2) HZ2.textContent = state.hz + " Hz";
    if (MODE) MODE.textContent = state.sweeping ? "Auto sweep · 20 → 200 Hz · 8 s" : (state.playing ? "Steady tone" : "Steady tone · stopped");
    if (FREQ) FREQ.value = String(clampHz(state.hz));
    if (VOL) VOL.value = String(state.vol);
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
    if (STATUS) STATUS.textContent = statusText();
    if (STOP) STOP.disabled = !state.playing;
    if (SWEEP) {
      SWEEP.textContent = state.sweeping ? "■ Stop sweep" : "↔ Sweep 20 → 200 Hz";
      SWEEP.setAttribute("aria-pressed", state.sweeping ? "true" : "false");
    }
    TOOL.setAttribute("data-state", state.playing ? (state.sweeping ? "sweeping" : "playing") : "idle");
  }
  function stopOsc() {
    if (!osc) return;
    var o = osc, g = gain, c = ctx;
    osc = null; gain = null;
    try {
      if (c && g) {
        var now = c.currentTime;
        g.gain.cancelScheduledValues(now);
        g.gain.setTargetAtTime(0.0001, now, 0.02);
      }
      o.stop((c ? c.currentTime : 0) + 0.1);
    } catch (e) {}
    o.onended = function () { try { o.disconnect(); } catch (e) {} try { if (g) g.disconnect(); } catch (e) {} };
  }
  function stopAll() {
    if (sweepTimer) { clearInterval(sweepTimer); sweepTimer = 0; }
    stopOsc();
    state.sweeping = false;
    state.playing = false;
    paint();
  }
  async function ensureOsc() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { setError("Web Audio is not supported in this browser, so the bass test cannot play. Try a recent Chrome, Edge, Firefox or Safari."); return false; }
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
      await ctx.resume();
    } catch (e) {
      setError("Audio could not start in this browser.");
      return false;
    }
    stopOsc();
    try {
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = state.hz;
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      var now = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainFor(state.vol), now + 0.06);
      osc.start(now);
    } catch (e) {
      setError("The bass tone could not start. Press Stop, then try again.");
      return false;
    }
    return true;
  }
  async function playSteady() {
    setError("");
    if (sweepTimer) { clearInterval(sweepTimer); sweepTimer = 0; }
    state.sweeping = false;
    if (!(await ensureOsc())) { paint(); return; }
    state.playing = true;
    paint();
  }
  async function startSweep() {
    setError("");
    if (!(await ensureOsc())) { paint(); return; }
    state.playing = true;
    state.sweeping = true;
    sweepAt = performance.now();
    paint();
    sweepTimer = setInterval(function () {
      if (!state.sweeping || !osc || !ctx) return;
      var t = (performance.now() - sweepAt) / 1000;
      var phase = (t % SWEEP_SECONDS) / SWEEP_SECONDS;
      var hz = MIN * Math.pow(MAX / MIN, phase);
      state.hz = Math.min(MAX, Math.max(MIN, Math.round(hz)));
      try { osc.frequency.setTargetAtTime(hz, ctx.currentTime, 0.035); } catch (e) {}
      if (HZ) HZ.textContent = state.hz + " Hz";
      if (HZ2) HZ2.textContent = state.hz + " Hz";
      if (FREQ) FREQ.value = String(state.hz);
    }, 60);
  }

  PRESETS.forEach(function (b) {
    b.addEventListener("click", function () {
      state.hz = clampHz(b.getAttribute("data-bass-hz"));
      if (state.sweeping) { clearInterval(sweepTimer); sweepTimer = 0; state.sweeping = false; }
      if (state.playing && osc && ctx) { try { osc.frequency.setTargetAtTime(state.hz, ctx.currentTime, 0.03); } catch (e) {} }
      paint();
    });
  });
  if (FREQ) FREQ.addEventListener("input", function () {
    state.hz = clampHz(FREQ.value);
    if (state.sweeping) { clearInterval(sweepTimer); sweepTimer = 0; state.sweeping = false; }
    if (state.playing && osc && ctx) { try { osc.frequency.setTargetAtTime(state.hz, ctx.currentTime, 0.03); } catch (e) {} }
    paint();
  });
  if (VOL) VOL.addEventListener("input", function () {
    state.vol = Math.max(5, Math.min(100, Number(VOL.value) || 45));
    if (state.playing && gain && ctx) { try { gain.gain.setTargetAtTime(gainFor(state.vol), ctx.currentTime, 0.04); } catch (e) {} }
    paint();
  });
  if (PLAY) PLAY.addEventListener("click", playSteady);
  if (SWEEP) SWEEP.addEventListener("click", function () {
    if (state.sweeping) { stopAll(); if (STATUS) STATUS.textContent = "Sweep stopped. " + statusText(); return; }
    startSweep();
  });
  if (STOP) STOP.addEventListener("click", function () { stopAll(); if (STATUS) STATUS.textContent = "Stopped. " + statusText(); });
  window.addEventListener("pagehide", function () { stopAll(); });
  if (document.addEventListener) {
    document.addEventListener("visibilitychange", function () { if (document.hidden && state.playing) { stopAll(); if (STATUS) STATUS.textContent = "Stopped while the tab was in the background. " + statusText(); } });
  }
  paint();
})();
