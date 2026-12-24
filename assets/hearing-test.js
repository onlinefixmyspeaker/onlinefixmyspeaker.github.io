/* Online Fix My Speaker — Hearing Frequency Test (guided 1 kHz – 20 kHz self-check; not a medical test). */
(function () {
  "use strict";

  var TOOL = document.getElementById("hearTool");
  if (!TOOL) return;
  var PROGRESS = document.getElementById("hearProgress");
  var FREQ_EL = document.getElementById("hearFreq");
  var STATUS = document.getElementById("hearStatus");
  var PLAY = document.getElementById("hearPlay");
  var YES = document.getElementById("hearYes");
  var NO = document.getElementById("hearNo");
  var RESTART = document.getElementById("hearRestart");
  var RESULTS = document.getElementById("hearResults");
  var SUMMARY = document.getElementById("hearSummary");
  var ERR = document.getElementById("hearError");

  var FREQS = [1000, 8000, 10000, 12000, 14000, 16000, 18000, 20000];
  var GAIN = 0.22, DURATION = 1.5;
  var idx = 0, played = false, playing = false, done = false, results = [], answers = [];
  var ctx = null, osc = null, gain = null, stopTimer = 0;

  function fmtHz(hz) { return hz >= 1000 ? (hz % 1000 === 0 ? (hz / 1000) + " kHz" : (hz / 1000).toFixed(1) + " kHz") : hz + " Hz"; }
  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function setStatus(text) { if (STATUS) STATUS.textContent = text; }

  function paint() {
    var hz = FREQS[idx];
    if (PROGRESS) PROGRESS.textContent = done ? "Test complete" : "Tone " + (idx + 1) + " of " + FREQS.length;
    if (FREQ_EL) FREQ_EL.textContent = fmtHz(hz);
    if (PLAY) {
      PLAY.disabled = playing || done;
      PLAY.textContent = playing ? "● Playing…" : (played ? "↻ Replay tone" : "▶ Play tone");
    }
    if (YES) YES.disabled = !played || done;
    if (NO) NO.disabled = !played || done;
    TOOL.setAttribute("data-state", done ? "done" : (playing ? "playing" : "idle"));
  }
  function renderResults() {
    if (!RESULTS) return;
    if (!results.length) {
      RESULTS.innerHTML = '<tr><td colspan="2" class="hear-empty">Answers will appear here as you go.</td></tr>';
      return;
    }
    RESULTS.innerHTML = results.map(function (r) {
      return '<tr><td>' + fmtHz(r.hz) + '</td><td class="' + (r.heard ? "hear-ok" : "hear-no") + '">' + (r.heard ? "Heard ✓" : "Not heard ✕") + '</td></tr>';
    }).join("");
  }
  function feedback(hz) {
    if (hz === 1000) return "You did not hear the 1 kHz baseline tone. Check that the device volume is up, headphones are connected properly and you are using a browser that can play sound, then restart the test.";
    if (hz >= 16000) return "You heard " + fmtHz(hz) + " — that is in the upper range of human hearing. Normal for younger ears and good headphones or speakers.";
    if (hz >= 12000) return "You heard " + fmtHz(hz) + " — a solid high-frequency result.";
    return "You heard " + fmtHz(hz) + ".";
  }
  function stopTone() {
    clearTimeout(stopTimer);
    stopTimer = 0;
    if (osc) {
      try { osc.onended = null; } catch (e) {}
      try { osc.stop(); } catch (e) {}
      try { osc.disconnect(); } catch (e) {}
      osc = null;
    }
    if (gain) { try { gain.disconnect(); } catch (e) {} gain = null; }
  }
  async function playTone() {
    if (playing || done) return;
    setError("");
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      setError("Web Audio is not supported in this browser, so the test tone cannot play. Try a recent Chrome, Edge, Firefox or Safari.");
      return;
    }
    try {
      if (!ctx || ctx.state === "closed") ctx = new AC();
      await ctx.resume();
    } catch (e) {
      setError("Audio could not start in this browser. Press Play tone again.");
      return;
    }
    stopTone();
    var hz = FREQS[idx];
    try {
      osc = ctx.createOscillator();
      gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = hz;
      gain.gain.value = 0.0001;
      osc.connect(gain);
      gain.connect(ctx.destination);
      var now = ctx.currentTime, end = now + DURATION;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(GAIN, now + 0.04);
      gain.gain.setValueAtTime(GAIN, end - 0.12);
      gain.gain.linearRampToValueAtTime(0.0001, end);
      osc.start(now);
      osc.stop(end + 0.03);
    } catch (e) {
      setError("The tone could not play in this browser.");
      stopTone();
      return;
    }
    playing = true;
    played = false;
    paint();
    setStatus("Playing " + fmtHz(hz) + " for 1.5 seconds at a low volume. Listen, then answer below.");
    var handle = osc;
    handle.onended = function () {
      if (osc !== handle) return;
      playing = false;
      played = true;
      paint();
      setStatus("Tone finished. Did you hear " + fmtHz(hz) + "? If you are unsure, replay it once at the same volume.");
    };
    stopTimer = setTimeout(function () {
      if (osc === handle && playing) { playing = false; played = true; paint(); }
    }, (DURATION + 0.25) * 1000);
  }
  function answer(heard) {
    if (done || !played) return;
    var hz = FREQS[idx];
    results.push({ hz: hz, heard: heard });
    answers.push(heard);
    renderResults();
    if (hz === 1000 && !heard) {
      setStatus("Baseline tone not heard. Check volume, headphones and browser sound, then press Restart test.");
    }
    if (idx + 1 >= FREQS.length) {
      done = true;
      playing = false;
      paint();
      var heardList = results.filter(function (r) { return r.heard; }).map(function (r) { return r.hz; });
      var highest = heardList.length ? Math.max.apply(null, heardList) : 0;
      var text = highest ? "Highest frequency you heard: " + fmtHz(highest) + ". " + feedback(highest) : feedback(0);
      if (SUMMARY) SUMMARY.textContent = text + " Remember: headphones, speaker quality, volume and your age all affect this. It is not a hearing diagnosis.";
      setStatus("Test complete. Review your answers below or press Restart test to try again with different headphones.");
      return;
    }
    idx += 1;
    played = false;
    playing = false;
    paint();
    setStatus("Next: " + fmtHz(FREQS[idx]) + ". Press Play tone when ready.");
  }
  function restart() {
    stopTone();
    idx = 0; played = false; playing = false; done = false; results = []; answers = [];
    renderResults();
    if (SUMMARY) SUMMARY.textContent = "";
    setStatus("Press Play tone, listen for 1.5 seconds, then answer honestly: did you hear it?");
    paint();
  }

  if (PLAY) PLAY.addEventListener("click", playTone);
  if (YES) YES.addEventListener("click", function () { answer(true); });
  if (NO) NO.addEventListener("click", function () { answer(false); });
  if (RESTART) RESTART.addEventListener("click", restart);
  window.addEventListener("pagehide", function () { stopTone(); });
  renderResults();
  paint();
})();
