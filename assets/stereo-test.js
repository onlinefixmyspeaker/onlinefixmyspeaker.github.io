/* Online Fix My Speaker — Stereo & Channel Test (hard L/R routing via ChannelMerger, both, centre and out-of-phase). */
(function () {
  "use strict";

  var TOOL = document.getElementById("stereoTool");
  if (!TOOL) return;
  var NOW = document.getElementById("stereoNow");
  var HINT = document.getElementById("stereoHint");
  var TONE_OUT = document.getElementById("stereoToneOut");
  var FREQ = document.getElementById("stereoFreq");
  var VOL = document.getElementById("stereoVol");
  var VOL_OUT = document.getElementById("stereoVolOut");
  var STOP = document.getElementById("stereoStop");
  var STATUS = document.getElementById("stereoStatus");
  var ERR = document.getElementById("stereoError");
  var TILES = Array.prototype.slice.call(TOOL.querySelectorAll("[data-stereo-mode]"));

  var LABELS = { left: "Left only", right: "Right only", both: "Both (centre)", phase: "Out of phase" };
  var SHORT = {
    left: "LEFT channel only — right channel silent",
    right: "RIGHT channel only — left channel silent",
    both: "Both channels · equal level",
    phase: "Right channel inverted · out of phase"
  };
  var state = { mode: null, hz: 440, vol: 35 };
  var ctx = null, osc = null, env = null, master = null, leftGain = null, rightGain = null, merger = null;
  var MAX_MASTER = 0.5;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function gainsFor(mode) {
    /* Hard channel split: unused channel is muted completely. Phase inverts the right channel. */
    if (mode === "left") return [1, 0];
    if (mode === "right") return [0, 1];
    if (mode === "phase") return [1, -1];
    return [0.7, 0.7];
  }
  function masterFor(v) { return 0.0001 + (Math.max(0, Math.min(100, v)) / 100) * MAX_MASTER; }
  function paint() {
    TILES.forEach(function (b) {
      var on = b.getAttribute("data-stereo-mode") === state.mode;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("is-on", on);
    });
    if (NOW) NOW.textContent = state.mode ? LABELS[state.mode] : "Stopped";
    if (HINT) HINT.textContent = state.mode ? SHORT[state.mode] : "Choose a channel test below";
    if (TONE_OUT) TONE_OUT.textContent = state.hz + " Hz";
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
    if (STOP) STOP.disabled = !state.mode;
    TOOL.setAttribute("data-state", state.mode ? "playing" : "idle");
  }
  function statusFor(mode) {
    var hz = state.hz + " Hz";
    if (mode === "left") return "Playing " + hz + " in the LEFT channel only. You should hear it only on the left (left ear with headphones); the right side should be silent.";
    if (mode === "right") return "Playing " + hz + " in the RIGHT channel only. You should hear it only on the right (right ear with headphones); the left side should be silent.";
    if (mode === "both") return "Playing " + hz + " in both channels at equal level. With headphones the tone should feel centred between your ears.";
    return "Playing " + hz + " out of phase: the same tone with the right channel inverted. On headphones it may sound diffuse or “inside your head”; a mono-summing device will partly cancel it.";
  }
  function stopOsc() {
    if (!osc) return;
    var o = osc, g = env, m = master, c = ctx;
    osc = env = master = leftGain = rightGain = merger = null;
    try {
      if (c && m) {
        var now = c.currentTime;
        m.gain.cancelScheduledValues(now);
        m.gain.setTargetAtTime(0.0001, now, 0.02);
      }
      o.stop((c ? c.currentTime : 0) + 0.1);
    } catch (e) {}
    o.onended = function () {
      try { o.disconnect(); } catch (e) {}
      try { g && g.disconnect(); } catch (e) {}
      try { m && m.disconnect(); } catch (e) {}
      try { if (leftGain) leftGain.disconnect(); if (rightGain) rightGain.disconnect(); if (merger) merger.disconnect(); } catch (e) {}
    };
  }
  function stop(silent) {
    stopOsc();
    state.mode = null;
    paint();
    if (!silent && STATUS) STATUS.textContent = "Stopped. Pick a test to play again.";
  }
  async function start(mode) {
    setError("");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      setError("Web Audio is not supported in this browser, so the channel test cannot play. Try a recent Chrome, Edge, Firefox or Safari.");
      return;
    }
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
      await ctx.resume();
    } catch (e) {
      setError("Audio could not start in this browser.");
      return;
    }
    stopOsc();
    try {
      osc = ctx.createOscillator();
      env = ctx.createGain();
      leftGain = ctx.createGain();
      rightGain = ctx.createGain();
      merger = ctx.createChannelMerger(2);
      master = ctx.createGain();
      var g = gainsFor(mode);
      osc.type = "sine";
      osc.frequency.value = state.hz;
      leftGain.gain.value = g[0];
      rightGain.gain.value = g[1];
      env.gain.value = 0.0001;
      master.gain.value = masterFor(state.vol);
      osc.connect(env);
      env.connect(leftGain);
      env.connect(rightGain);
      leftGain.connect(merger, 0, 0);
      rightGain.connect(merger, 0, 1);
      merger.connect(master);
      master.connect(ctx.destination);
      var now = ctx.currentTime;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(1, now + 0.05);
      osc.start(now);
    } catch (e) {
      setError("The test tone could not start. Press Stop, then try again.");
      stopOsc();
      return;
    }
    state.mode = mode;
    paint();
    if (STATUS) STATUS.textContent = statusFor(mode);
  }

  TILES.forEach(function (b) {
    b.addEventListener("click", function () {
      var mode = b.getAttribute("data-stereo-mode");
      if (state.mode === mode) { stop(); return; }
      start(mode);
    });
  });
  if (STOP) STOP.addEventListener("click", function () { stop(); });
  if (FREQ) FREQ.addEventListener("change", function () {
    state.hz = Number(FREQ.value) || 440;
    if (osc && ctx) { try { osc.frequency.setTargetAtTime(state.hz, ctx.currentTime, 0.03); } catch (e) {} }
    paint();
    if (state.mode && STATUS) STATUS.textContent = statusFor(state.mode);
  });
  if (VOL) VOL.addEventListener("input", function () {
    state.vol = Math.max(5, Math.min(100, Number(VOL.value) || 35));
    if (master && ctx && state.mode) { try { master.gain.setTargetAtTime(masterFor(state.vol), ctx.currentTime, 0.04); } catch (e) {} }
    paint();
  });
  window.addEventListener("pagehide", function () { stop(true); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && state.mode) { stop(true); if (STATUS) STATUS.textContent = "Stopped while the tab was in the background. Pick a test to play again."; } });
  paint();
})();
