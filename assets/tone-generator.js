/* Online Fix My Speaker — Online Tone Generator (20 Hz – 20 kHz, sine/square/triangle/sawtooth). */
(function () {
  "use strict";

  var START = document.getElementById("toneStart");
  if (!START) return;
  var TOOL = document.getElementById("toneTool");
  var STOP = document.getElementById("toneStop");
  var FREQ = document.getElementById("toneFreq");
  var NUM = document.getElementById("toneHzNum");
  var HZ_OUT = document.getElementById("toneHzOut");
  var WAVE = document.getElementById("toneWave");
  var VOL = document.getElementById("toneVol");
  var VOL_OUT = document.getElementById("toneVolOut");
  var STATUS = document.getElementById("toneStatus");
  var ERR = document.getElementById("toneError");
  var PRESETS = Array.prototype.slice.call(document.querySelectorAll("[data-tone-hz]"));

  var MIN = 20, MAX = 20000, SLIDER_MAX = 1000;
  var MAX_GAIN = 0.45;
  var state = { hz: 440, wave: "sine", vol: 30, playing: false };
  var ctx = null, osc = null, gain = null;

  function sliderToHz(v) { return MIN * Math.pow(MAX / MIN, v / SLIDER_MAX); }
  function hzToSlider(hz) { return Math.round(SLIDER_MAX * Math.log(hz / MIN) / Math.log(MAX / MIN)); }
  function clampHz(hz) {
    hz = Math.round(Number(hz));
    if (!isFinite(hz)) hz = 440;
    return Math.max(MIN, Math.min(MAX, hz));
  }
  function fmtHz(hz) {
    if (hz >= 1000) {
      var k = hz / 1000;
      return (Math.abs(k - Math.round(k)) < 0.005 ? String(Math.round(k)) : k.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")) + " kHz";
    }
    return Math.round(hz) + " Hz";
  }
  function gainFor(v) { return 0.0001 + (Math.max(0, Math.min(100, v)) / 100) * MAX_GAIN; }
  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function waveName(w) {
    return { sine: "sine", square: "square", triangle: "triangle", sawtooth: "sawtooth" }[w] || w;
  }
  function statusText() {
    if (state.playing) {
      return "Playing " + fmtHz(state.hz) + " " + waveName(state.wave) + " at " + state.vol + "% volume. Lower the volume if it feels loud or harsh.";
    }
    return "Ready — " + fmtHz(state.hz) + " " + waveName(state.wave) + " at " + state.vol + "% volume. Nothing plays until you press Play tone.";
  }
  function render(updateSlider, updateNum) {
    if (updateSlider && FREQ) FREQ.value = String(hzToSlider(state.hz));
    if (updateNum && NUM) NUM.value = String(state.hz);
    if (HZ_OUT) HZ_OUT.textContent = fmtHz(state.hz);
    if (VOL_OUT) VOL_OUT.textContent = state.vol + "%";
    if (STATUS) STATUS.textContent = statusText();
    if (WAVE) WAVE.value = state.wave;
    if (VOL) VOL.value = String(state.vol);
  }
  function applyToOsc() {
    if (!osc || !gain || !ctx) return;
    var now = ctx.currentTime;
    try {
      osc.type = state.wave;
      osc.frequency.setTargetAtTime(state.hz, now, 0.02);
      gain.gain.setTargetAtTime(gainFor(state.vol), now, 0.03);
    } catch (e) {}
  }
  function stopOsc() {
    if (!osc) return;
    var oldOsc = osc, oldGain = gain, c = ctx;
    osc = null;
    gain = null;
    try {
      if (c && oldGain) {
        var now = c.currentTime;
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setTargetAtTime(0.0001, now, 0.015);
      }
      oldOsc.stop((c ? c.currentTime : 0) + 0.09);
    } catch (e) {}
    oldOsc.onended = function () {
      try { oldOsc.disconnect(); } catch (e) {}
      try { if (oldGain) oldGain.disconnect(); } catch (e) {}
    };
  }
  function stop(reason) {
    stopOsc();
    state.playing = false;
    TOOL.setAttribute("data-state", "idle");
    START.disabled = false;
    START.textContent = "▶ Play tone";
    if (STOP) STOP.disabled = true;
    if (STATUS) STATUS.textContent = reason || ("Stopped. " + statusText());
  }

  async function play() {
    setError("");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      setError("Web Audio is not supported in this browser, so the tone generator cannot play. Try a recent Chrome, Edge, Firefox or Safari.");
      return;
    }
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
    } catch (e) {
      setError("Audio could not start in this browser.");
      return;
    }
    stopOsc();
    try {
      await ctx.resume();
    } catch (e) {}
    osc = ctx.createOscillator();
    gain = ctx.createGain();
    osc.type = state.wave;
    osc.frequency.value = state.hz;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);
    var now = ctx.currentTime;
    try {
      gain.gain.cancelScheduledValues(now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(gainFor(state.vol), now + 0.05);
      osc.start(now);
    } catch (e) {
      setError("The tone could not start. Press Stop, then Play tone again.");
      stopOsc();
      return;
    }
    state.playing = true;
    TOOL.setAttribute("data-state", "playing");
    START.disabled = true;
    START.textContent = "● Playing…";
    if (STOP) STOP.disabled = false;
    render(false, false);
  }

  function setHz(hz, from) {
    state.hz = clampHz(hz);
    render(from !== "slider", from !== "num");
    applyToOsc();
  }

  if (FREQ) FREQ.addEventListener("input", function () { setHz(sliderToHz(Number(FREQ.value)), "slider"); });
  if (NUM) {
    NUM.addEventListener("change", function () { setHz(NUM.value, "num"); });
    NUM.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); setHz(NUM.value, "num"); } });
  }
  if (WAVE) WAVE.addEventListener("change", function () { state.wave = WAVE.value; render(false, false); applyToOsc(); });
  if (VOL) VOL.addEventListener("input", function () {
    state.vol = Math.max(0, Math.min(100, Number(VOL.value) || 0));
    render(false, false);
    applyToOsc();
  });
  PRESETS.forEach(function (b) {
    b.addEventListener("click", function () { setHz(Number(b.getAttribute("data-tone-hz")), "preset"); });
  });
  START.addEventListener("click", play);
  if (STOP) STOP.addEventListener("click", function () {
    stop();
    if (STATUS) STATUS.textContent = "Stopped. " + statusText();
  });
  window.addEventListener("pagehide", function () { stop(""); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && state.playing) { stop(); if (STATUS) STATUS.textContent = "Paused while the tab was in the background. " + statusText(); }
  });

  render(true, true);
  TOOL.setAttribute("data-state", "idle");
})();
