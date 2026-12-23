/* Online Fix My Speaker — cleaning tool + speaker test (vanilla JS, Web Audio API, no dependencies). */

(function () {
  "use strict";

  /* ---------- Config ---------- */
  var MODES = {
    water: { label: "Water Eject", hz: "165 Hz", duration: 60, freqLabel: "165 Hz", desc: "Pulsed low tone to help move light water droplets away from the speaker grille." },
    dust:  { label: "Dust Clean",  hz: "200–1,200 Hz", duration: 45, freqLabel: "Sweep", desc: "A slow rising-and-falling sweep to loosen light dust and lint from the grille." },
    deep:  { label: "Deep Clean",  hz: "165 Hz + sweep", duration: 90, freqLabel: "165 Hz", desc: "Alternates water-eject pulses and dust sweeps for a speaker that is still muffled." },
    call:  { label: "Call Speaker", hz: "300–600 Hz", duration: 45, freqLabel: "Sweep", desc: "A gentler mid-range sweep for quiet calls. Works only if your earpiece is also a stereo speaker." }
  };
  var NEXT_MODE = { water: "dust", dust: "deep", deep: "water", call: "water" };

  var CARD = document.getElementById("tool");
  var RING = document.getElementById("ringBar");
  var CIRC = 2 * Math.PI * 86; /* 540.35 */
  var TIME_TEXT = document.getElementById("timeText");
  var STATE_TEXT = document.getElementById("stateText");
  var FREQ_TEXT = document.getElementById("freqText");
  var MODE_DESC = document.getElementById("modeDesc");
  var START_BTN = document.getElementById("startBtn");
  var START_LABEL = document.getElementById("startLabel");
  var STOP_BTN = document.getElementById("stopBtn");
  var VOL = document.getElementById("vol");
  var VOL_OUT = document.getElementById("volOut");
  var SIDE_OUT = document.getElementById("sideOut");
  var SIDE_NOTE = document.getElementById("sideNote");
  var SIDE_HELP = document.getElementById("sideHelp");
  var DIAG_SIDE = document.getElementById("diagSide");
  var DIAG_ONLY_LABEL = document.getElementById("diagOnlyLabel");
  var DIAG_PLAY = document.getElementById("diagPlay");
  var DIAG_RESULT = document.getElementById("diagResult");
  var HEAR_BTNS = Array.prototype.slice.call(document.querySelectorAll("[data-hear]"));
  var ERROR_NOTE = document.getElementById("errorNote");
  var RESULT_PANEL = document.getElementById("resultPanel");
  var RESULT_TEXT = document.getElementById("resultText");
  var NEXT_MODE_BTN = document.getElementById("nextModeBtn");
  var TEST_STATUS = document.getElementById("testStatus");
  var VOICE_BTN = document.getElementById("voiceBtn");
  var modeBtns = Array.prototype.slice.call(document.querySelectorAll("[data-mode-btn]"));
  var sideBtns = Array.prototype.slice.call(document.querySelectorAll("[data-side-btn]"));
  var VIBE_BTN = document.getElementById("vibeToggle");
  var VIBE_TEST = document.getElementById("vibeTest");
  var VIBE_LABEL = document.getElementById("vibeLabel");
  var VIBE_NOTE = document.getElementById("vibeNote");
  var DL_BTN = document.getElementById("downloadWav");
  var DL_LABEL = document.getElementById("downloadWavLabel");
  var DL_NOTE = document.getElementById("downloadNote");

  /* Desktop Chrome exposes navigator.vibrate but has no vibration motor; gate to mobile (Android) devices. */
  var VIBE_UA = navigator.userAgent || "";
  var VIBE_IS_IOS = /iPhone|iPad|iPod/i.test(VIBE_UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var VIBE_IS_MOBILE = /Android|Mobile|Tablet/i.test(VIBE_UA) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
  var VIBE_SUPPORTED = typeof navigator.vibrate === "function" && VIBE_IS_MOBILE && !VIBE_IS_IOS;
  var VIBE = { enabled: VIBE_SUPPORTED, timer: null };

  var S = {
    mode: (CARD.getAttribute("data-mode") && MODES[CARD.getAttribute("data-mode")]) ? CARD.getAttribute("data-mode") : "water",
    side: "both",
    volume: 80,
    status: "idle", /* idle | running | paused | done */
    elapsed: 0,
    startedAt: 0,
    session: null,
    tickTimer: null,
    raf: 0,
    wakeLock: null,
    testNodes: null
  };

  try {
    var saved = JSON.parse(localStorage.getItem("ofms-prefs") || "{}");
    if (saved && (saved.side === "both" || saved.side === "left" || saved.side === "right")) S.side = saved.side;
    if (saved && typeof saved.volume === "number") S.volume = Math.min(100, Math.max(20, saved.volume));
    if (saved && typeof saved.vibe === "boolean") VIBE.enabled = VIBE_SUPPORTED && saved.vibe;
  } catch (e) {}

  function savePrefs() {
    try { localStorage.setItem("ofms-prefs", JSON.stringify({ side: S.side, volume: S.volume, vibe: VIBE.enabled })); } catch (e) {}
  }

  /* ---------- Vibration assist (Android phones with Chrome/Firefox; iPhones and computers have no web vibration) ---------- */
  function setVibeNote(text, feedback) {
    if (!VIBE_NOTE) return;
    VIBE_NOTE.textContent = text;
    VIBE_NOTE.classList.toggle("is-feedback", !!feedback);
  }
  function vibePatternFor(mode) {
    if (mode === "dust") return [180, 120];
    if (mode === "call") return [110, 190];
    if (mode === "deep") return [420, 160, 420, 160];
    return [320, 160];
  }
  function sendVibeTest(pattern) {
    if (!VIBE_SUPPORTED) return false;
    try {
      var ok = navigator.vibrate(pattern);
      if (ok === false) {
        stopVibration();
        VIBE_SUPPORTED = false;
        VIBE.enabled = false;
        updateVibeUI();
        setVibeNote("This browser refused vibration. Check site permissions or battery saver, then reload.", true);
        return false;
      }
      return true;
    } catch (e) {
      return false;
    }
  }
  function startVibration() {
    stopVibration();
    if (!VIBE_SUPPORTED || !VIBE.enabled || S.status !== "running") return;
    var pat = vibePatternFor(S.mode);
    var period = pat.reduce(function (a, b) { return a + b; }, 0) + 60;
    var beat = function () {
      if (!VIBE_SUPPORTED || !VIBE.enabled || S.status !== "running") return;
      try { navigator.vibrate(pat); } catch (e) {}
    };
    beat();
    VIBE.timer = setInterval(beat, period);
  }
  function stopVibration() {
    if (VIBE.timer) { clearInterval(VIBE.timer); VIBE.timer = null; }
    try { if (VIBE_SUPPORTED) navigator.vibrate(0); } catch (e) {}
  }
  function updateVibeUI() {
    if (!VIBE_BTN) return;
    VIBE_BTN.disabled = !VIBE_SUPPORTED;
    VIBE_BTN.setAttribute("aria-pressed", VIBE_SUPPORTED && VIBE.enabled ? "true" : "false");
    VIBE_BTN.classList.toggle("is-on", VIBE_SUPPORTED && VIBE.enabled);
    if (VIBE_TEST) VIBE_TEST.hidden = !VIBE_SUPPORTED;
    if (VIBE_LABEL) {
      if (!VIBE_SUPPORTED) VIBE_LABEL.textContent = "Vibration unavailable on this device";
      else VIBE_LABEL.textContent = "Vibration assist: " + (VIBE.enabled ? "On" : "Off");
    }
    setVibeNote(
      VIBE_SUPPORTED
        ? "Pulses while a cycle runs. Tap “Test buzz” to feel it."
        : "Web vibration needs an Android phone (Chrome/Firefox). iPhone, Safari and computers have no vibration motor for websites — sound still works.",
      false
    );
  }

  function fmt(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ":" + String(s).padStart(2, "0");
  }

  function setRing(fraction) {
    fraction = Math.min(1, Math.max(0, fraction));
    RING.style.strokeDashoffset = String(CIRC * (1 - fraction));
  }

  function showError(msg) {
    ERROR_NOTE.textContent = msg;
    ERROR_NOTE.classList.add("is-on");
    CARD.classList.add("is-error");
    CARD.classList.remove("is-running", "is-done");
  }

  function clearError() {
    ERROR_NOTE.textContent = "";
    ERROR_NOTE.classList.remove("is-on");
    CARD.classList.remove("is-error");
  }

  function updateModeUI() {
    var m = MODES[S.mode];
    MODE_DESC.textContent = m.desc;
    FREQ_TEXT.textContent = m.freqLabel;
    modeBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-mode-btn") === S.mode ? "true" : "false"); });
    CARD.setAttribute("data-mode", S.mode);
    if (S.status === "idle" || S.status === "done") {
      TIME_TEXT.textContent = fmt(m.duration);
      setRing(0);
    }
    if (DL_BTN && !DL_BTN.disabled) {
      if (DL_LABEL) DL_LABEL.textContent = "Download 30s WAV";
      if (DL_NOTE) DL_NOTE.textContent = "Generated on your device — play it offline.";
    }
    updateStartButton();
  }

  function channelGainsFor(side) {
    /* Hard channel split for Left/Right; both channels at a slightly reduced equal level for Both. */
    if (side === "left") return [1, 0];
    if (side === "right") return [0, 1];
    return [0.72, 0.72];
  }

  function applyChannelSide(leftGain, rightGain, side, ctx) {
    var g = channelGainsFor(side);
    try { leftGain.gain.setTargetAtTime(g[0], ctx.currentTime, 0.02); } catch (e) {}
    try { rightGain.gain.setTargetAtTime(g[1], ctx.currentTime, 0.02); } catch (e) {}
  }

  function updateSideNote() {
    if (SIDE_NOTE) {
      if (S.side === "both") {
        SIDE_NOTE.textContent = "Both channels play together — recommended for cleaning.";
      } else {
        SIDE_NOTE.textContent = "Sends only the " + S.side + " channel. If both speakers still play, open the check below.";
      }
    }
    if (DIAG_SIDE) DIAG_SIDE.textContent = S.side;
    if (DIAG_ONLY_LABEL) DIAG_ONLY_LABEL.textContent = S.side;
    if (DIAG_PLAY) DIAG_PLAY.textContent = "Play " + S.side.charAt(0).toUpperCase() + S.side.slice(1) + " test tone";
    if (DIAG_RESULT) DIAG_RESULT.textContent = "";
    if (SIDE_HELP) {
      var show = S.side !== "both";
      SIDE_HELP.hidden = !show;
      if (!show) SIDE_HELP.open = false;
    }
  }

  function updateSideUI() {
    sideBtns.forEach(function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-side-btn") === S.side ? "true" : "false"); });
    SIDE_OUT.textContent = S.side.charAt(0).toUpperCase() + S.side.slice(1);
    if (S.session && S.session.leftGain && S.session.rightGain) {
      applyChannelSide(S.session.leftGain, S.session.rightGain, S.side, S.session.ctx);
    }
    updateSideNote();
  }
  function masterFor(vol) { return 0.30 + (vol / 100) * 0.70; } /* 20→0.44, 70→0.79, 80→0.86, 100→1.00; soft-clipped by waveshaper */

  function updateVolUI() {
    VOL.value = String(S.volume);
    VOL_OUT.textContent = S.volume + "%";
    if (S.session && S.session.master) {
      try { S.session.master.gain.setTargetAtTime(masterFor(S.volume), S.session.ctx.currentTime, 0.04); } catch (e) {}
    }
  }

  function updateStartButton() {
    var m = MODES[S.mode];
    START_BTN.classList.remove("is-pause");
    if (S.status === "running") {
      START_BTN.classList.add("is-pause");
      START_LABEL.textContent = "Pause";
      START_BTN.setAttribute("aria-label", "Pause " + m.label);
    } else if (S.status === "paused") {
      START_LABEL.textContent = "Resume";
      START_BTN.setAttribute("aria-label", "Resume " + m.label);
    } else if (S.status === "done") {
      START_LABEL.textContent = "Run again";
      START_BTN.setAttribute("aria-label", "Run " + m.label + " again");
    } else {
      START_LABEL.textContent = "Start " + m.label;
      START_BTN.setAttribute("aria-label", "Start " + m.label);
    }
    STOP_BTN.disabled = (S.status === "idle" || S.status === "done");
  }

  function setStatus(status) {
    S.status = status;
    CARD.setAttribute("data-status", status);
    CARD.classList.toggle("is-running", status === "running");
    CARD.classList.toggle("is-done", status === "done");
    STATE_TEXT.textContent = status === "idle" ? "Ready" : status === "running" ? "Playing" : status === "paused" ? "Paused" : "Complete";
    updateStartButton();
  }

  /* ---------- Audio ---------- */
  var sharedCtx = null;
  function getAudioCtor() { return window.AudioContext || window.webkitAudioContext; }

  function getCtx() {
    var Ctor = getAudioCtor();
    if (!Ctor) {
      showError("This browser does not support the Web Audio API. Please open the page in a recent Safari, Chrome, Edge or Firefox.");
      return null;
    }
    if (!sharedCtx || sharedCtx.state === "closed") sharedCtx = new Ctor();
    return sharedCtx;
  }

  function toneAt(mode, t) {
    if (mode === "water") return 165;
    if (mode === "call") {
      var pc = (t % 6) / 6, triC = pc < 0.5 ? pc * 2 : 2 - pc * 2;
      return 300 * Math.pow(2, triC); /* 300 → 600 → 300 */
    }
    /* dust sweep 200 → 1200 → 200 over 8s */
    var p = (t % 8) / 8, tri = p < 0.5 ? p * 2 : 2 - p * 2;
    return 200 * Math.pow(6, tri);
  }

  function applyTone(session) {
    var ctx = session.ctx, mode = S.mode;
    var now = ctx.currentTime;
    var t = session.audioElapsed + (now - session.resumedAt);
    var env, depth, freq;
    if (mode === "water") { freq = 165; env = 0.52; depth = 0.30; }
    else if (mode === "dust") { freq = toneAt("dust", t); env = 0.56; depth = 0; }
    else if (mode === "call") { freq = toneAt("call", t); env = 0.40; depth = 0; }
    else { /* deep */
      var ph = t % 20;
      if (ph < 10) { freq = 165; env = 0.54; depth = 0.30; }
      else { freq = 200 * Math.pow(6, ((ph - 10) / 8) % 1 < 0.5 ? (((ph - 10) / 8) % 1) * 2 : 2 - (((ph - 10) / 8) % 1) * 2); env = 0.56; depth = 0; }
    }
    try {
      session.osc.frequency.setTargetAtTime(freq, now, 0.035);
      session.env.gain.setTargetAtTime(env, now, 0.06);
      session.lfoGain.gain.setTargetAtTime(depth, now, 0.08);
      session.lfo.frequency.setTargetAtTime(mode === "water" ? 0.85 : 1.35, now, 0.05);
    } catch (e) {}
  }

  function createSession() {
    var ctx = getCtx();
    if (!ctx) return null;
    var osc = ctx.createOscillator();
    var env = ctx.createGain();
    var lfo = ctx.createOscillator();
    var lfoGain = ctx.createGain();
    var master = ctx.createGain();
    var leftGain = ctx.createGain();
    var rightGain = ctx.createGain();
    var merger = ctx.createChannelMerger(2);
    var shaper = null;
    var cg = channelGainsFor(S.side);
    leftGain.gain.value = cg[0];
    rightGain.gain.value = cg[1];
    osc.type = "sine";
    try {
      /* Harmonic-rich periodic wave: the 165 Hz fundamental plus upper harmonics so small phone speakers sound full and loud. */
      var real = new Float32Array([0, 0, 0, 0, 0, 0, 0]);
      var imag = new Float32Array([0, 1, 0.32, 0.18, 0.09, 0.05, 0.03]);
      var wave = ctx.createPeriodicWave(real, imag, { disableNormalization: false });
      osc.setPeriodicWave(wave);
    } catch (e) { osc.type = "sine"; }
    try {
      /* Soft-clip limiter: raises perceived loudness while keeping peaks below full scale. */
      shaper = ctx.createWaveShaper();
      var n = 1024, curve = new Float32Array(n), k = 2.2, norm = Math.tanh(k);
      for (var i = 0; i < n; i++) { var x = (i / (n - 1)) * 2 - 1; curve[i] = Math.tanh(k * x) / norm; }
      shaper.curve = curve;
      shaper.oversample = "2x";
    } catch (e) { shaper = null; }
    osc.frequency.value = S.mode === "water" || S.mode === "deep" ? 165 : toneAt(S.mode, 0);
    env.gain.value = 0.5;
    lfo.type = "sine";
    lfo.frequency.value = 0.85;
    lfoGain.gain.value = 0;
    master.gain.value = 0;
    osc.connect(env);
    lfo.connect(lfoGain);
    lfoGain.connect(env.gain);
    env.connect(leftGain);
    env.connect(rightGain);
    leftGain.connect(merger, 0, 0);
    rightGain.connect(merger, 0, 1);
    if (shaper) { merger.connect(shaper); shaper.connect(master); } else { merger.connect(master); }
    master.connect(ctx.destination);
    osc.start();
    lfo.start();
    return { ctx: ctx, osc: osc, env: env, lfo: lfo, lfoGain: lfoGain, leftGain: leftGain, rightGain: rightGain, merger: merger, shaper: shaper, master: master, audioElapsed: 0, resumedAt: ctx.currentTime, ticker: 0 };
  }

  function stopTone(nodes) {
    if (!nodes) return;
    try { clearInterval(nodes.ticker); } catch (e) {}
    try {
      var now = nodes.ctx.currentTime;
      nodes.master.gain.cancelScheduledValues(now);
      nodes.master.gain.setTargetAtTime(0, now, 0.035);
    } catch (e) {}
    var osc = nodes.osc, lfo = nodes.lfo;
    setTimeout(function () {
      try { osc.stop(); } catch (e) {}
      try { lfo.stop(); } catch (e) {}
      try { osc.disconnect(); lfo.disconnect(); lfoGainDisconnect(nodes); } catch (e) {}
    }, 180);
  }
  function lfoGainDisconnect(nodes) {
    try { nodes.lfoGain.disconnect(); nodes.env.disconnect(); } catch (e) {}
    try { if (nodes.leftGain) nodes.leftGain.disconnect(); if (nodes.rightGain) nodes.rightGain.disconnect(); if (nodes.merger) nodes.merger.disconnect(); if (nodes.shaper) nodes.shaper.disconnect(); } catch (e) {}
    try { nodes.master.disconnect(); } catch (e) {}
  }

  async function acquireWakeLock() {
    try { if ("wakeLock" in navigator && navigator.wakeLock && !S.wakeLock) { S.wakeLock = await navigator.wakeLock.request("screen"); S.wakeLock.addEventListener("release", function () { S.wakeLock = null; }); } } catch (e) {}
  }
  function releaseWakeLock() { try { if (S.wakeLock) { S.wakeLock.release(); S.wakeLock = null; } } catch (e) {} }

  /* ---------- Run loop ---------- */
  function scheduleEndCue(sess, lead, now) {
    /* Audio-side safety stop, so a backgrounded tab cannot play past the timer. */
    try {
      now = (typeof now === "number") ? now : sess.ctx.currentTime;
      var remaining = MODES[S.mode].duration - S.elapsed;
      var endAt = now + remaining;
      var val = masterFor(S.volume);
      if (endAt - 0.14 > now + lead) {
        sess.master.gain.setValueAtTime(val, now + lead);
        sess.master.gain.setValueAtTime(val, endAt - 0.12);
        sess.master.gain.linearRampToValueAtTime(0.0001, endAt);
      } else {
        sess.master.gain.linearRampToValueAtTime(0.0001, Math.max(now + 0.06, endAt));
      }
    } catch (e) {}
  }

  function startCycle() {
    clearError();
    RESULT_PANEL.classList.remove("is-on");
    if (!getCtx()) return;
    if (!S.session) {
      S.session = createSession();
      if (!S.session) return;
    }
    var sess = S.session;
    sess.ctx.resume().then(function () {
      sess.audioElapsed = S.elapsed;
      sess.resumedAt = sess.ctx.currentTime;
      applyTone(sess);
      var now = sess.ctx.currentTime;
      try {
        sess.master.gain.cancelScheduledValues(now);
        sess.master.gain.setValueAtTime(0.0001, now);
        sess.master.gain.linearRampToValueAtTime(masterFor(S.volume), now + 0.16);
      } catch (e) {}
      scheduleEndCue(sess, 0.17, now);
      clearInterval(sess.ticker);
      sess.ticker = setInterval(function () { applyTone(sess); }, 60);
      S.startedAt = performance.now() - S.elapsed * 1000;
      setStatus("running");
      startVibration();
      acquireWakeLock();
      loop();
    }).catch(function () {
      showError("Audio could not start. Tap Start again, or check that your browser is not blocking sound on this page.");
    });
  }

  function elapsedNow() { return Math.min(MODES[S.mode].duration, (performance.now() - S.startedAt) / 1000); }

  function loop() {
    if (S.status !== "running") return;
    var d = MODES[S.mode].duration;
    var e = elapsedNow();
    S.elapsed = e;
    var remain = Math.max(0, d - e);
    TIME_TEXT.textContent = fmt(remain);
    setRing(e / d);
    if (S.mode === "deep") {
      var ph = e % 20;
      FREQ_TEXT.textContent = ph < 10 ? "165 Hz" : "Sweep";
    } else if (S.mode === "dust" || S.mode === "call") {
      FREQ_TEXT.textContent = "Sweep";
    } else {
      FREQ_TEXT.textContent = "165 Hz";
    }
    if (e >= d - 0.02) { finishCycle(); return; }
    S.raf = requestAnimationFrame(loop);
  }

  async function pauseCycle() {
    if (S.status !== "running") return;
    S.elapsed = elapsedNow();
    cancelAnimationFrame(S.raf);
    releaseWakeLock();
    stopVibration();
    setStatus("paused");
    if (S.session) {
      try { S.session.audioElapsed = S.elapsed; await S.session.ctx.suspend(); } catch (e) {}
    }
    TIME_TEXT.textContent = fmt(MODES[S.mode].duration - S.elapsed);
  }

  async function resumeCycle() {
    if (S.status !== "paused" || !S.session) return;
    try {
      var sess = S.session;
      sess.audioElapsed = S.elapsed;
      await sess.ctx.resume();
      var now = sess.ctx.currentTime;
      sess.resumedAt = now;
      try {
        sess.master.gain.cancelScheduledValues(now);
        sess.master.gain.setValueAtTime(0.0001, now);
        sess.master.gain.linearRampToValueAtTime(masterFor(S.volume), now + 0.1);
      } catch (e) {}
      scheduleEndCue(sess, 0.11, now);
      S.startedAt = performance.now() - S.elapsed * 1000;
      setStatus("running");
      startVibration();
      acquireWakeLock();
      loop();
    } catch (e) {
      showError("Could not resume audio. Tap Stop, then Start again.");
    }
  }

  function stopCycle() {
    if (S.status === "idle") return;
    cancelAnimationFrame(S.raf);
    releaseWakeLock();
    stopVibration();
    if (S.session) { stopTone(S.session); S.session = null; }
    S.elapsed = 0;
    TIME_TEXT.textContent = fmt(MODES[S.mode].duration);
    setRing(0);
    FREQ_TEXT.textContent = MODES[S.mode].freqLabel;
    clearError();
    RESULT_PANEL.classList.remove("is-on");
    setStatus("idle");
  }

  function finishCycle() {
    cancelAnimationFrame(S.raf);
    releaseWakeLock();
    stopVibration();
    if (S.session) { stopTone(S.session); S.session = null; }
    S.elapsed = MODES[S.mode].duration;
    TIME_TEXT.textContent = "0:00";
    setRing(1);
    setStatus("done");
    RESULT_TEXT.textContent = "Cycle complete. Test your speaker now — repeat only if it is still muffled or quiet.";
    NEXT_MODE_BTN.textContent = "Try " + MODES[NEXT_MODE[S.mode]].label + " →";
    RESULT_PANEL.classList.add("is-on");
    STATE_TEXT.textContent = "Complete";
  }

  /* ---------- Test tones & voice ---------- */
  function stopTestTone() {
    if (!S.testNodes) return;
    var old = S.testNodes;
    S.testNodes = null;
    try { if (old.osc) old.osc.onended = null; } catch (e) {}
    try { if (old.osc) old.osc.stop(); } catch (e) {}
    old.nodes.forEach(function (n) { try { n.disconnect && n.disconnect(); } catch (e) {} });
  }

  function playTestTone(side) {
    stopTestTone();
    if (!getCtx()) { TEST_STATUS.textContent = "Your browser does not support Web Audio, so the test tone cannot play."; return; }
    try {
      var ctx = sharedCtx;
      if (ctx.state === "suspended") ctx.resume();
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      var leftGain = ctx.createGain(), rightGain = ctx.createGain(), merger = ctx.createChannelMerger(2);
      var cg = channelGainsFor(side);
      leftGain.gain.value = cg[0]; rightGain.gain.value = cg[1];
      osc.type = "sine";
      gain.gain.value = 0.0001;
      var now = ctx.currentTime, end = now + 1.5;
      osc.frequency.setValueAtTime(1000, now);
      osc.frequency.setValueAtTime(500, now + 0.5);
      osc.frequency.setValueAtTime(300, now + 1.0);
      gain.gain.linearRampToValueAtTime(0.55, now + 0.04);
      gain.gain.setValueAtTime(0.55, end - 0.08);
      gain.gain.linearRampToValueAtTime(0.0001, end);
      osc.connect(gain);
      gain.connect(leftGain); gain.connect(rightGain);
      leftGain.connect(merger, 0, 0); rightGain.connect(merger, 0, 1);
      merger.connect(ctx.destination);
      osc.start(now); osc.stop(end + 0.03);
      var handle = { osc: osc, nodes: [osc, gain, leftGain, rightGain, merger] };
      S.testNodes = handle;
      var sideLabel = side === "both" ? "both channels" : side + " channel only";
      TEST_STATUS.textContent = "Playing " + sideLabel + " (1 kHz → 300 Hz). If both speakers sound equally loud, your device is mixing stereo to mono.";
      osc.onended = function () {
        if (S.testNodes !== handle) return;
        TEST_STATUS.textContent = "Test tone finished. A silent or much quieter side suggests a routing or hardware issue — not dirt alone.";
        S.testNodes = null;
      };
    } catch (e) {
      TEST_STATUS.textContent = "The test tone could not play in this browser.";
    }
  }

  function playVoiceTest() {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      TEST_STATUS.textContent = "Voice test is not supported in this browser. Play a familiar song or voice note instead.";
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance("This is a voice test. If this sentence sounds clear and full, your speaker is working.");
      u.lang = "en-US"; u.rate = 0.95; u.pitch = 1; u.volume = 1;
      TEST_STATUS.textContent = "Playing voice test… Listen for crisp consonants and no buzz.";
      u.onend = function () { TEST_STATUS.textContent = "Voice test finished. If speech sounded muffled, run a cleaning mode and test again."; };
      u.onerror = function () { TEST_STATUS.textContent = "Voice test was blocked by the browser. Try the tone test instead."; };
      window.speechSynthesis.speak(u);
    } catch (e) {
      TEST_STATUS.textContent = "Voice test could not play. Try the tone test instead.";
    }
  }

  /* ---------- Offline WAV export: 30 seconds rendered on-device, no upload ---------- */
  var WAV_SECONDS = 30, WAV_SR = 44100;
  function synthWavBlob(side, mode) {
    var sr = WAV_SR, n = sr * WAV_SECONDS;
    var ch = channelGainsFor(side);
    var master = masterFor(80);
    var harm = [0, 1, 0.32, 0.18, 0.09, 0.05, 0.03];
    var peak = 0, i, h, a, v;
    for (i = 0; i < 720; i++) {
      a = (i / 720) * Math.PI * 2; v = 0;
      for (h = 1; h < harm.length; h++) v += harm[h] * Math.sin(a * h);
      if (Math.abs(v) > peak) peak = Math.abs(v);
    }
    peak = peak || 1;
    var k = 2.2, norm = Math.tanh(k);
    var buf = new ArrayBuffer(44 + n * 4), dv = new DataView(buf);
    function tag(off, s) { for (var j = 0; j < s.length; j++) dv.setUint8(off + j, s.charCodeAt(j)); }
    tag(0, "RIFF"); dv.setUint32(4, 36 + n * 4, true); tag(8, "WAVE"); tag(12, "fmt ");
    dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 2, true);
    dv.setUint32(24, sr, true); dv.setUint32(28, sr * 4, true); dv.setUint16(32, 4, true); dv.setUint16(34, 16, true);
    tag(36, "data"); dv.setUint32(40, n * 4, true);
    var phase = 0, lfoRate = mode === "water" ? 0.85 : 1.35;
    for (i = 0; i < n; i++) {
      var t = i / sr, freq, env, depth;
      if (mode === "water") { freq = 165; env = 0.52; depth = 0.30; }
      else if (mode === "dust") { freq = toneAt("dust", t); env = 0.56; depth = 0; }
      else if (mode === "call") { freq = toneAt("call", t); env = 0.40; depth = 0; }
      else {
        var ph = t % 20;
        if (ph < 10) { freq = 165; env = 0.54; depth = 0.30; }
        else { var p = ((ph - 10) / 8) % 1; var tri = p < 0.5 ? p * 2 : 2 - p * 2; freq = 200 * Math.pow(6, tri); env = 0.56; depth = 0; }
      }
      phase += (Math.PI * 2 * freq) / sr;
      if (phase > Math.PI * 2) phase -= Math.PI * 2;
      var wave = 0;
      for (h = 1; h < harm.length; h++) wave += harm[h] * Math.sin(phase * h);
      wave /= peak;
      var amp = env + depth * Math.sin(Math.PI * 2 * lfoRate * t);
      if (amp < 0) amp = 0;
      var edge = 1;
      if (t < 0.02) edge = t / 0.02;
      if (t > WAV_SECONDS - 0.25) edge = Math.max(0, (WAV_SECONDS - t) / 0.25);
      var base = wave * amp;
      var l = Math.tanh(k * base * ch[0]) / norm * master * edge;
      var r = Math.tanh(k * base * ch[1]) / norm * master * edge;
      dv.setInt16(44 + i * 4, Math.max(-1, Math.min(1, l)) * 32767 | 0, true);
      dv.setInt16(44 + i * 4 + 2, Math.max(-1, Math.min(1, r)) * 32767 | 0, true);
    }
    return new Blob([buf], { type: "audio/wav" });
  }

  /* ---------- UI events ---------- */
  function selectMode(mode, scroll) {
    if (!MODES[mode] || mode === S.mode) { if (scroll) scrollToTool(); return; }
    if (S.status !== "idle") stopCycle();
    S.mode = mode;
    S.elapsed = 0;
    RESULT_PANEL.classList.remove("is-on");
    clearError();
    setStatus("idle");
    updateModeUI();
    savePrefs();
    if (scroll) scrollToTool();
  }

  function scrollToTool() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { CARD.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" }); } catch (e) { CARD.scrollIntoView(); }
    setTimeout(function () { try { START_BTN.focus({ preventScroll: true }); } catch (e) {} }, reduce ? 0 : 420);
  }

  modeBtns.forEach(function (b) { b.addEventListener("click", function () { selectMode(b.getAttribute("data-mode-btn"), false); }); });
  sideBtns.forEach(function (b) { b.addEventListener("click", function () { S.side = b.getAttribute("data-side-btn"); updateSideUI(); savePrefs(); }); });
  VOL.addEventListener("input", function () { S.volume = Number(VOL.value); updateVolUI(); savePrefs(); });
  if (VIBE_BTN) VIBE_BTN.addEventListener("click", function () {
    if (!VIBE_SUPPORTED) return;
    if (VIBE.enabled) {
      VIBE.enabled = false;
      stopVibration();
      updateVibeUI();
      savePrefs();
      return;
    }
    VIBE.enabled = true;
    updateVibeUI();
    savePrefs();
    if (sendVibeTest([300, 130, 300])) {
      setVibeNote("Test buzz sent — 2 pulses. If you felt nothing, check Android vibration / battery saver settings.", true);
      if (S.status === "running") startVibration();
    }
  });
  if (VIBE_TEST) VIBE_TEST.addEventListener("click", function () {
    if (!VIBE_SUPPORTED) return;
    if (sendVibeTest([280, 120, 280, 120, 480])) {
      setVibeNote("Test buzz sent — 3 pulses. If you felt nothing, check Android vibration settings, silent mode or battery saver.", true);
    }
  });

  if (DL_BTN) DL_BTN.addEventListener("click", function () {
    if (DL_BTN.disabled) return;
    DL_BTN.disabled = true;
    if (DL_LABEL) DL_LABEL.textContent = "Generating 30s audio…";
    if (DL_NOTE) DL_NOTE.textContent = "Rendering on your device — nothing is uploaded.";
    setTimeout(function () {
      try {
        var blob = synthWavBlob(S.side, S.mode);
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "online-fix-my-speaker-" + S.mode + "-" + S.side + "-30s.wav";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        if (DL_LABEL) DL_LABEL.textContent = "Download 30s WAV again";
        if (DL_NOTE) DL_NOTE.textContent = "Saved: " + MODES[S.mode].label + " (" + MODES[S.mode].hz + ", " + S.side + ") — 30s stereo WAV, plays offline.";
      } catch (e) {
        if (DL_LABEL) DL_LABEL.textContent = "Download 30s WAV";
        if (DL_NOTE) DL_NOTE.textContent = "Could not generate the WAV in this browser. Try Chrome, Edge or Safari.";
      }
      DL_BTN.disabled = false;
    }, 40);
  });

  START_BTN.addEventListener("click", function () {
    if (S.status === "running") pauseCycle();
    else if (S.status === "paused") resumeCycle();
    else { if (S.status === "done") { S.elapsed = 0; RESULT_PANEL.classList.remove("is-on"); setStatus("idle"); } startCycle(); }
  });
  STOP_BTN.addEventListener("click", stopCycle);
  NEXT_MODE_BTN.addEventListener("click", function () { selectMode(NEXT_MODE[S.mode], false); });

  Array.prototype.forEach.call(document.querySelectorAll("[data-test]"), function (b) {
    b.addEventListener("click", function () {
      if (S.status === "running" || S.status === "paused") stopCycle();
      var side = b.getAttribute("data-test");
      playTestTone(side);
      if (b.classList.contains("mini-btn")) { try { document.getElementById("speaker-test").scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {} }
    });
  });
  VOICE_BTN.addEventListener("click", function () {
    if (S.status === "running" || S.status === "paused") stopCycle();
    playVoiceTest();
  });

  Array.prototype.forEach.call(document.querySelectorAll("[data-suggest]"), function (b) {
    b.addEventListener("click", function () { selectMode(b.getAttribute("data-suggest"), true); });
  });
  Array.prototype.forEach.call(document.querySelectorAll("[data-scroll]"), function (b) {
    b.addEventListener("click", function () { var el = document.getElementById(b.getAttribute("data-scroll")); if (el) el.scrollIntoView({ behavior: "smooth", block: "center" }); });
  });

  if (DIAG_PLAY) DIAG_PLAY.addEventListener("click", function () {
    if (S.status === "running" || S.status === "paused") stopCycle();
    playTestTone(S.side);
  });
  HEAR_BTNS.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!DIAG_RESULT) return;
      var heard = btn.getAttribute("data-hear");
      if (heard === "only") {
        DIAG_RESULT.textContent = "Result: your output separates channels. Left/Right routing works on this device — you can use it for cleaning.";
      } else if (heard === "both") {
        DIAG_RESULT.textContent = "Result: your device is mixing stereo to mono (or has one physical speaker). No browser tool can force only one physical speaker here — use Both for cleaning; Left/Right only works on true stereo outputs.";
      } else {
        DIAG_RESULT.textContent = "No sound reached this channel. Check media volume and output routing, then try again.";
      }
    });
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden && S.status === "running") { /* tone timer is sample-based; keep running */ }
  });
  window.addEventListener("pagehide", function () { stopCycle(); stopTestTone(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} });

  /* ---------- Init ---------- */
  /* The server-rendered HTML already has the right default state for this page. Apply saved side/volume. */
  RING.style.strokeDasharray = String(CIRC);
  setRing(0);
  updateSideUI();
  updateVolUI();
  updateVibeUI();
  setStatus("idle");
  updateModeUI();
})();
