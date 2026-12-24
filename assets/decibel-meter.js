/* Online Fix My Speaker — Decibel Meter (uncalibrated sound level estimate from microphone dBFS + offset). */
(function () {
  "use strict";

  var START = document.getElementById("dbStart");
  if (!START) return;
  var TOOL = document.getElementById("dbTool");
  var STOP = document.getElementById("dbStop");
  var RESET = document.getElementById("dbReset");
  var VALUE = document.getElementById("dbValue");
  var PEAK = document.getElementById("dbPeak");
  var AVG = document.getElementById("dbAvg");
  var MIN = document.getElementById("dbMin");
  var DBFS = document.getElementById("dbDbfs");
  var BAR = document.getElementById("dbBar");
  var CAL = document.getElementById("dbCal");
  var STATUS = document.getElementById("dbStatus");
  var ERR = document.getElementById("dbError");

  var stream = null, ctx = null, srcNode = null, an = null, buf = null, raf = 0;
  var peak = -Infinity, min = Infinity, avg = null;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function setStatus(text) { if (STATUS) STATUS.textContent = text; }
  function offset() {
    var v = CAL ? Number(CAL.value) : 90;
    if (!isFinite(v)) v = 90;
    return Math.max(50, Math.min(140, v));
  }
  function rmsOf(b) {
    var s = 0;
    for (var i = 0; i < b.length; i++) s += b[i] * b[i];
    return Math.sqrt(s / b.length);
  }
  function resetStats() {
    peak = -Infinity; min = Infinity; avg = null;
    if (PEAK) PEAK.textContent = "— dB";
    if (AVG) AVG.textContent = "— dB";
    if (MIN) MIN.textContent = "— dB";
  }
  function fmt(n, unit) { return isFinite(n) ? Math.round(n) + " " + unit : "— " + unit; }
  function handleError(e) {
    var name = (e && e.name) || "";
    if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return "Microphone permission was blocked. Allow Microphone from the address-bar icon, then press Start decibel meter again.";
    if (name === "NotFoundError" || name === "DevicesNotFoundError") return "No microphone was found. Connect or enable a microphone and check system sound settings.";
    if (name === "NotReadableError" || name === "TrackStartError") return "Your microphone is busy. Close other tabs or apps using it, then try again.";
    return "The microphone could not start" + (name ? " (" + name + ")" : "") + ". Check browser and system permissions.";
  }
  function loop() {
    if (!an) return;
    an.getFloatTimeDomainData(buf);
    var rms = rmsOf(buf);
    var dbfs = rms > 0 ? 20 * Math.log10(rms) : -Infinity;
    var spl = dbfs + offset();
    if (DBFS) DBFS.textContent = isFinite(dbfs) && dbfs > -90 ? dbfs.toFixed(1) + " dBFS" : "— dBFS";
    if (isFinite(spl) && spl > offset() - 75) {
      var shown = Math.max(0, Math.min(140, spl));
      if (VALUE) VALUE.textContent = String(Math.round(shown));
      if (shown > peak) { peak = shown; if (PEAK) PEAK.textContent = fmt(peak, "dB"); }
      if (shown < min) { min = shown; if (MIN) MIN.textContent = fmt(min, "dB"); }
      avg = avg === null ? shown : avg + (shown - avg) * 0.03;
      if (AVG) AVG.textContent = fmt(avg, "dB");
      if (BAR) {
        BAR.style.width = Math.max(0, Math.min(100, (shown - 30) / 80 * 100)).toFixed(1) + "%";
        BAR.classList.toggle("is-hot", shown >= 85);
      }
    } else {
      if (VALUE) VALUE.textContent = "—";
      if (BAR) { BAR.style.width = "0%"; BAR.classList.remove("is-hot"); }
    }
    raf = requestAnimationFrame(loop);
  }
  function stop(resetLabel) {
    cancelAnimationFrame(raf);
    raf = 0;
    if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} stream = null; }
    if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; }
    srcNode = an = null;
    if (STOP) STOP.disabled = true;
    if (VALUE) VALUE.textContent = "—";
    if (DBFS) DBFS.textContent = "— dBFS";
    if (BAR) { BAR.style.width = "0%"; BAR.classList.remove("is-hot"); }
    if (resetLabel !== false) START.textContent = "▶ Start decibel meter";
    TOOL.setAttribute("data-state", "idle");
  }
  async function start() {
    setError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("This browser does not expose microphone capture. Open this page over HTTPS in a recent Chrome, Edge, Firefox or Safari.");
      return;
    }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) { setError("Web Audio is not supported in this browser, so the meter cannot run."); return; }
    stop(false);
    START.textContent = "↻ Restart decibel meter";
    TOOL.setAttribute("data-state", "starting");
    setStatus("Requesting microphone access…");
    if (STOP) STOP.disabled = false;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch (e) {
      stop(true);
      setError(handleError(e));
      setStatus("Meter not started.");
      return;
    }
    try {
      ctx = new AC();
      srcNode = ctx.createMediaStreamSource(stream);
      an = ctx.createAnalyser();
      an.fftSize = 2048;
      an.smoothingTimeConstant = 0.3;
      srcNode.connect(an);
      buf = new Float32Array(an.fftSize);
      if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) {} }
    } catch (e) {
      stop(true);
      setError("The audio meter could not start in this browser. Reload the page and try again.");
      return;
    }
    resetStats();
    TOOL.setAttribute("data-state", "live");
    setStatus("Listening… offset is " + offset() + " dB. Move the phone or laptop slowly and keep it pointed at the sound source. Estimate only — nothing is recorded.");
    loop();
  }

  START.addEventListener("click", start);
  if (STOP) STOP.addEventListener("click", function () {
    stop(true);
    setStatus("Stopped. The microphone was released.");
  });
  if (RESET) RESET.addEventListener("click", function () {
    resetStats();
    setStatus("Peak, average and minimum cleared.");
  });
  if (CAL) CAL.addEventListener("input", function () {
    var v = Math.max(50, Math.min(140, Number(CAL.value) || 90));
    if (stream) setStatus("Offset set to " + v + " dB. Readings update instantly.");
  });
  window.addEventListener("pagehide", function () { stop(true); });
})();
