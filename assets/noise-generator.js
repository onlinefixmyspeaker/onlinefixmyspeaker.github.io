/* Online Fix My Speaker — White, Pink & Brown Noise Generator (Web Audio noise buffer, volume, sleep timer). */
(function () {
  "use strict";

  var TOOL = document.getElementById("noiseTool");
  if (!TOOL) return;
  var TYPES = Array.prototype.slice.call(TOOL.querySelectorAll("[data-noise-type]"));
  var VOL = document.getElementById("noiseVol");
  var VOL_OUT = document.getElementById("noiseVolOut");
  var TIMER = document.getElementById("noiseTimer");
  var START = document.getElementById("noiseStart");
  var STOP = document.getElementById("noiseStop");
  var STATUS = document.getElementById("noiseStatus");
  var TIME_LEFT = document.getElementById("noiseTimeLeft");
  var ERR = document.getElementById("noiseError");
  var state = { type: "white", vol: 35, playing: false };
  var ctx = null, src = null, gain = null, buffers = {};
  var timerInt = 0, endAt = 0;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function gainFor(v) { return 0.0001 + (Math.max(0, Math.min(100, v)) / 100) * 0.85; }
  function makeBuffer(type) {
    if (buffers[type]) return buffers[type];
    var len = Math.floor(ctx.sampleRate * 4);
    var buf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = buf.getChannelData(0), i;
    if (type === "white") {
      for (i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.6;
    } else if (type === "pink") {
      var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
        b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
        d[i] = (b0 + b1 + b2 + b3 + b4 + b5 + w * 0.5362 + b6) * 0.9; b6 = w * 0.115926;
      }
    } else {
      var last = 0;
      for (i = 0; i < len; i++) {
        var wn = Math.random() * 2 - 1;
        last = (last + 0.02 * wn) / 1.02;
        d[i] = Math.max(-1, Math.min(1, last * 3.5 * 0.9));
      }
    }
    buffers[type] = buf;
    return buf;
  }
  function stopSource() {
    if (!src) return;
    var old = src; src = null;
    try { old.stop(); } catch (e) {}
    old.onended = function () { try { old.disconnect(); } catch (e) {} };
  }
  function startSource(ramp) {
    src = ctx.createBufferSource();
    src.buffer = makeBuffer(state.type);
    src.loop = true;
    src.connect(gain);
    if (ramp) {
      var now = ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainFor(state.vol), now + 0.5);
    }
    src.start();
  }
  function paint() {
    TYPES.forEach(function (b) {
      var on = b.getAttribute("data-noise-type") === state.type;
      b.classList.toggle("is-on", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
    if (VOL) VOL.value = String(state.vol);
    if (STOP) STOP.disabled = !state.playing;
    if (START) { START.disabled = state.playing; START.textContent = state.playing ? "● Playing…" : "▶ Play noise"; }
    TOOL.setAttribute("data-state", state.playing ? "playing" : "idle");
  }
  function timerMinutes() { return TIMER ? Number(TIMER.value) || 0 : 0; }
  function fmtLeft(ms) {
    ms = Math.max(0, ms);
    var s = Math.ceil(ms / 1000), m = Math.floor(s / 60);
    return m + ":" + String(s % 60).padStart(2, "0");
  }
  function clearTimer() {
    if (timerInt) { clearInterval(timerInt); timerInt = 0; }
    endAt = 0;
    if (TIME_LEFT) TIME_LEFT.textContent = "—";
  }
  function beginTimer() {
    var mins = timerMinutes();
    if (!mins) { if (TIME_LEFT) TIME_LEFT.textContent = "Off"; return; }
    endAt = Date.now() + mins * 60000;
    if (TIME_LEFT) TIME_LEFT.textContent = fmtLeft(endAt - Date.now());
    timerInt = setInterval(function () {
      var left = endAt - Date.now();
      if (left <= 0) {
        clearTimer();
        stop("Sleep timer finished — noise stopped.");
        return;
      }
      if (TIME_LEFT) TIME_LEFT.textContent = fmtLeft(left);
    }, 500);
  }
  function statusText() {
    var names = { white: "White noise", pink: "Pink noise", brown: "Brown noise" };
    if (!state.playing) return "Ready — " + names[state.type] + " at " + state.vol + "% volume. Nothing plays until you press Play noise.";
    return "Playing " + names[state.type] + " at " + state.vol + "% volume. Keep the level comfortable — long sessions should stay quiet.";
  }
  async function play() {
    setError("");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { setError("Web Audio is not supported in this browser, so the noise generator cannot play. Try a recent Chrome, Edge, Firefox or Safari."); return; }
    try {
      if (!ctx || ctx.state === "closed") { ctx = new AC(); buffers = {}; }
      await ctx.resume();
    } catch (e) { setError("Audio could not start in this browser."); return; }
    if (!gain) { gain = ctx.createGain(); gain.gain.value = 0.0001; gain.connect(ctx.destination); }
    stopSource();
    try { startSource(true); } catch (e) { setError("The noise could not start. Press Stop, then try again."); return; }
    state.playing = true;
    clearTimer();
    beginTimer();
    paint();
    if (STATUS) STATUS.textContent = statusText();
  }
  function stop(message) {
    stopSource();
    state.playing = false;
    clearTimer();
    if (gain && ctx) { try { gain.gain.cancelScheduledValues(ctx.currentTime); gain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); } catch (e) {} }
    paint();
    if (STATUS) STATUS.textContent = message || statusText();
  }

  TYPES.forEach(function (b) {
    b.addEventListener("click", function () {
      state.type = b.getAttribute("data-noise-type") || "white";
      if (state.playing && ctx) { stopSource(); startSource(false); try { gain.gain.setTargetAtTime(gainFor(state.vol), ctx.currentTime, 0.05); } catch (e) {} }
      paint();
      if (STATUS) STATUS.textContent = statusText();
    });
  });
  if (VOL) VOL.addEventListener("input", function () {
    state.vol = Math.max(0, Math.min(100, Number(VOL.value) || 0));
    if (gain && ctx && state.playing) { try { gain.gain.setTargetAtTime(gainFor(state.vol), ctx.currentTime, 0.06); } catch (e) {} }
    paint();
    if (STATUS) STATUS.textContent = statusText();
  });
  if (TIMER) TIMER.addEventListener("change", function () {
    if (!state.playing) return;
    clearTimer();
    beginTimer();
  });
  if (START) START.addEventListener("click", play);
  if (STOP) STOP.addEventListener("click", function () { stop(); });
  window.addEventListener("pagehide", function () { stop(); });
  if (TIME_LEFT) TIME_LEFT.textContent = "Off";
  paint();
})();
