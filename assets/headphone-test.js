/* Online Fix My Speaker — Headphone Test (left/right ear, centre, pan sweep and bass check). */
(function () {
  "use strict";

  var TOOL = document.getElementById("hpTool");
  if (!TOOL) return;
  var NOW = document.getElementById("hpNow");
  var HINT = document.getElementById("hpHint");
  var VOL = document.getElementById("hpVol");
  var VOL_OUT = document.getElementById("hpVolOut");
  var STOP = document.getElementById("hpStop");
  var STATUS = document.getElementById("hpStatus");
  var ERR = document.getElementById("hpError");
  var TILES = Array.prototype.slice.call(TOOL.querySelectorAll("[data-hp-mode]"));

  var LABELS = { left: "Left ear", right: "Right ear", both: "Centre", pan: "Pan sweep", bass: "Bass 40 Hz" };
  var SHORT = {
    left: "Left channel only", right: "Right channel only", both: "Both channels equally",
    pan: "Glides left → right over 4 s", bass: "40 Hz tone in both ears"
  };
  var state = { mode: null, vol: 30 };
  var ctx = null, osc = null, env = null, leftGain = null, rightGain = null, merger = null, master = null, panTimer = 0, panAt = 0;
  var MAX_MASTER = 0.55, PAN_SECONDS = 4;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function masterFor(v) { return 0.0001 + (Math.max(0, Math.min(100, v)) / 100) * MAX_MASTER; }
  function paint() {
    TILES.forEach(function (b) {
      var on = b.getAttribute("data-hp-mode") === state.mode;
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.classList.toggle("is-on", on);
    });
    if (NOW) NOW.textContent = state.mode ? LABELS[state.mode] : "Stopped";
    if (HINT) HINT.textContent = state.mode ? SHORT[state.mode] : "Choose a headphone test below";
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
    if (STOP) STOP.disabled = !state.mode;
    TOOL.setAttribute("data-state", state.mode ? "playing" : "idle");
  }
  function statusFor(mode) {
    if (mode === "left") return "Playing a 440 Hz tone in the LEFT ear only. If you also hear it in your right ear, check for Mono Audio or a loose connection.";
    if (mode === "right") return "Playing a 440 Hz tone in the RIGHT ear only. If you also hear it in your left ear, check for Mono Audio or a loose connection.";
    if (mode === "both") return "Playing 440 Hz equally in both ears. The tone should feel centred; a clear pull to one side suggests a channel imbalance.";
    if (mode === "pan") return "Pan sweep: the tone glides smoothly from left to right over 4 seconds. Listen for gaps, crackles or sudden jumps along the way.";
    return "Playing a 40 Hz bass tone in both channels. Small earbuds and laptop-style headphones may barely reproduce it — that is normal.";
  }
  function stopOsc() {
    if (panTimer) { clearInterval(panTimer); panTimer = 0; }
    if (!osc) return;
    var o = osc, g = env, m = master, c = ctx;
    osc = env = master = null;
    var lg = leftGain, rg = rightGain, mg = merger;
    leftGain = rightGain = merger = null;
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
      try { if (lg) lg.disconnect(); if (rg) rg.disconnect(); if (mg) mg.disconnect(); } catch (e) {}
    };
  }
  function stop(silent) {
    stopOsc();
    state.mode = null;
    paint();
    if (!silent && STATUS) STATUS.textContent = "Stopped. Pick a test to play again.";
  }
  function onPanTick() {
    if (state.mode !== "pan" || !leftGain || !rightGain || !ctx) return;
    var t = (performance.now() - panAt) / 1000;
    if (t >= PAN_SECONDS) {
      stop(true);
      if (STATUS) STATUS.textContent = "Pan sweep finished. If it jumped from one side to the other or dropped out mid-way, try another cable or port.";
      paint();
      return;
    }
    var theta = (t / PAN_SECONDS) * (Math.PI / 2);
    /* Equal-power pan: left cos → right sin keeps loudness constant across the sweep. */
    try {
      leftGain.gain.setTargetAtTime(Math.cos(theta), ctx.currentTime, 0.03);
      rightGain.gain.setTargetAtTime(Math.sin(theta), ctx.currentTime, 0.03);
    } catch (e) {}
  }
  async function start(mode) {
    setError("");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      setError("Web Audio is not supported in this browser, so the headphone test cannot play. Try a recent Chrome, Edge, Firefox or Safari.");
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
      var isBass = mode === "bass";
      osc.type = "sine";
      osc.frequency.value = isBass ? 40 : 440;
      var gl = 0, gr = 0;
      if (mode === "left") { gl = 1; gr = 0; }
      else if (mode === "right") { gl = 0; gr = 1; }
      else if (mode === "pan") { gl = 1; gr = 0; }
      else { gl = 0.72; gr = 0.72; }
      leftGain.gain.value = gl;
      rightGain.gain.value = gr;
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
      setError("The headphone test tone could not start. Press Stop, then try again.");
      stopOsc();
      return;
    }
    state.mode = mode;
    paint();
    if (STATUS) STATUS.textContent = statusFor(mode);
    if (mode === "pan") {
      panAt = performance.now();
      panTimer = setInterval(onPanTick, 40);
    }
  }

  TILES.forEach(function (b) {
    b.addEventListener("click", function () {
      var mode = b.getAttribute("data-hp-mode");
      if (state.mode === mode) { stop(); return; }
      start(mode);
    });
  });
  if (STOP) STOP.addEventListener("click", function () { stop(); });
  if (VOL) VOL.addEventListener("input", function () {
    state.vol = Math.max(5, Math.min(100, Number(VOL.value) || 30));
    if (master && ctx && state.mode) { try { master.gain.setTargetAtTime(masterFor(state.vol), ctx.currentTime, 0.04); } catch (e) {} }
    paint();
  });
  window.addEventListener("pagehide", function () { stop(true); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && state.mode) { stop(true); if (STATUS) STATUS.textContent = "Stopped while the tab was in the background. Pick a test to play again."; } });
  paint();
})();
