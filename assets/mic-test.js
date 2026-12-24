/* Online Fix My Speaker — Microphone Test (local only, nothing is uploaded). */
(function () {
  "use strict";

  var START = document.getElementById("micStart");
  if (!START) return;
  var TOOL = document.getElementById("micTool");
  var STOP = document.getElementById("micStop");
  var REC = document.getElementById("micRecord");
  var PLAY = document.getElementById("micPlay");
  var AUDIO = document.getElementById("micAudio");
  var DEV = document.getElementById("micDevice");
  var STATUS = document.getElementById("micStatus");
  var ERR = document.getElementById("micError");
  var NOTE = document.getElementById("micNote");
  var BAR = document.getElementById("micBar");
  var DB = document.getElementById("micDb");
  var PEAK = document.getElementById("micPeak");
  var LEFT = document.getElementById("micLeft");
  var RIGHT = document.getElementById("micRight");
  var CANVAS = document.getElementById("micWave");
  var C2D = CANVAS ? CANVAS.getContext("2d") : null;

  var stream = null, ctx = null, srcNode = null, splitter = null, anL = null, anR = null, anM = null;
  var bufL = null, bufR = null, bufM = null;
  var raf = 0, peakVal = -Infinity;
  var recorder = null, chunks = [], recTimer = 0, recActive = false, recUrl = null;
  var MAX_REC_MS = 5000;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function setStatus(text) { if (STATUS) STATUS.textContent = text; }
  function getAC() { return window.AudioContext || window.webkitAudioContext; }

  function fmtDb(db) {
    if (!isFinite(db) || db < -90) return "— dBFS";
    return (db > 0 ? "+" : "") + db.toFixed(1) + " dBFS";
  }
  function rmsOf(buf) {
    var s = 0;
    for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    return Math.sqrt(s / buf.length);
  }
  function toDb(r) { return r > 0 ? 20 * Math.log10(r) : -Infinity; }

  function clearCanvas() {
    if (!C2D || !CANVAS) return;
    C2D.clearRect(0, 0, CANVAS.width, CANVAS.height);
    C2D.strokeStyle = "#d8d3c7";
    C2D.lineWidth = 2;
    C2D.beginPath();
    C2D.moveTo(0, CANVAS.height / 2);
    C2D.lineTo(CANVAS.width, CANVAS.height / 2);
    C2D.stroke();
  }

  function drawWave(buf) {
    if (!C2D || !CANVAS) return;
    var w = CANVAS.width, h = CANVAS.height, mid = h / 2;
    C2D.clearRect(0, 0, w, h);
    C2D.strokeStyle = "#e8e3d9";
    C2D.lineWidth = 1;
    C2D.beginPath();
    C2D.moveTo(0, mid);
    C2D.lineTo(w, mid);
    C2D.stroke();
    C2D.strokeStyle = "#1f4dff";
    C2D.lineWidth = 2;
    C2D.beginPath();
    var step = Math.max(1, Math.floor(buf.length / w));
    var x = 0;
    for (var i = 0; i < buf.length; i += step) {
      var v = Math.max(-1, Math.min(1, buf[i]));
      var y = mid - v * (mid - 4);
      if (x === 0) C2D.moveTo(0, y); else C2D.lineTo(x, y);
      x += 1;
    }
    C2D.stroke();
  }

  function loop() {
    if (!anM) return;
    anM.getFloatTimeDomainData(bufM);
    if (anL) anL.getFloatTimeDomainData(bufL);
    if (anR) anR.getFloatTimeDomainData(bufR);
    var db = toDb(rmsOf(bufM));
    if (isFinite(db)) peakVal = Math.max(peakVal, db);
    var pct = Math.max(0, Math.min(100, ((isFinite(db) ? db : -90) + 60) / 60 * 100));
    if (BAR) {
      BAR.style.width = pct.toFixed(1) + "%";
      BAR.classList.toggle("is-hot", db > -6);
    }
    if (DB) DB.textContent = fmtDb(db);
    if (PEAK) PEAK.textContent = isFinite(peakVal) && peakVal > -90 ? peakVal.toFixed(1) + " dBFS" : "— dBFS";
    if (LEFT) LEFT.textContent = fmtDb(toDb(rmsOf(bufL)));
    if (RIGHT) RIGHT.textContent = fmtDb(toDb(rmsOf(bufR)));
    drawWave(bufM);
    raf = requestAnimationFrame(loop);
  }

  function refreshDevices() {
    if (!DEV || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (list) {
      var inputs = list.filter(function (d) { return d.kind === "audioinput"; });
      if (!inputs.length) return;
      var current = DEV.value;
      while (DEV.options.length > 1) DEV.remove(1);
      inputs.forEach(function (d, idx) {
        var opt = document.createElement("option");
        opt.value = d.deviceId || "";
        opt.textContent = d.label || ("Microphone " + (idx + 1));
        DEV.appendChild(opt);
      });
      if (current) DEV.value = current;
    }).catch(function () {});
  }

  function stopPlayback() {
    if (AUDIO) {
      try { AUDIO.pause(); } catch (e) {}
    }
  }

  function stopRecording() {
    if (recorder && recActive) {
      try { recorder.stop(); } catch (e) {}
    }
  }

  function stopAll(resetLabel) {
    cancelAnimationFrame(raf);
    raf = 0;
    stopRecording();
    clearTimeout(recTimer);
    if (stream) {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      stream = null;
    }
    if (ctx) {
      try { ctx.close(); } catch (e) {}
      ctx = null;
    }
    srcNode = splitter = anL = anR = anM = null;
    if (BAR) { BAR.style.width = "0%"; BAR.classList.remove("is-hot"); }
    if (DB) DB.textContent = "— dBFS";
    if (PEAK) PEAK.textContent = "— dBFS";
    if (LEFT) LEFT.textContent = "—";
    if (RIGHT) RIGHT.textContent = "—";
    peakVal = -Infinity;
    clearCanvas();
    if (STOP) STOP.disabled = true;
    if (REC) { REC.disabled = true; REC.textContent = "● Record 5s"; }
    recActive = false;
    if (resetLabel !== false) START.textContent = "▶ Start mic test";
    TOOL.setAttribute("data-state", "idle");
  }

  function handleError(e) {
    var name = (e && e.name) || "";
    if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
      return "Microphone permission was blocked. Open the lock or tune icon in the address bar, allow Microphone for this site, then press Start mic test again.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "No microphone was found. Connect or enable a microphone and check your system sound settings.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "Your microphone is busy or unavailable. Close other tabs or apps using it (calls, meetings, recorders) and try again.";
    }
    return "Microphone could not start" + (name ? " (" + name + ")" : "") + ". Check browser and system permissions, then try again.";
  }

  function onRecorderStop() {
    recActive = false;
    clearTimeout(recTimer);
    if (REC) { REC.disabled = !stream; REC.textContent = "● Record 5s"; }
    if (!chunks.length) {
      if (NOTE) NOTE.textContent = "No audio was captured — check that the input level above moves while you speak.";
      return;
    }
    var blob = new Blob(chunks, { type: chunks[0].type || "audio/webm" });
    if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} }
    recUrl = URL.createObjectURL(blob);
    if (AUDIO) {
      AUDIO.src = recUrl;
      AUDIO.hidden = false;
      try { AUDIO.load(); } catch (e) {}
    }
    if (PLAY) PLAY.hidden = false;
    if (NOTE) NOTE.textContent = "Recording ready (" + Math.max(1, Math.round(blob.size / 1024)) + " KB). Press Play recording to hear yourself — it stays in this tab only.";
    setStatus("Recording complete. Play it back, record again, or keep testing live.");
  }

  async function start(deviceId) {
    setError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("This browser does not expose microphone capture. Open this page over HTTPS in a recent Chrome, Edge, Firefox or Safari.");
      setStatus("Microphone capture is not available in this browser.");
      return;
    }
    if (!getAC()) {
      setError("Web Audio is not supported in this browser, so the live level meter cannot run.");
      return;
    }
    stopAll(false);
    START.textContent = "↻ Restart mic test";
    TOOL.setAttribute("data-state", "starting");
    setStatus("Requesting microphone access…");
    if (STOP) STOP.disabled = false;

    var constraints = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
    if (deviceId) constraints.audio.deviceId = { exact: deviceId };
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (e) {
      stopAll(true);
      setError(handleError(e));
      setStatus("Microphone not started.");
      return;
    }

    try {
      var AC = getAC();
      ctx = new AC();
      srcNode = ctx.createMediaStreamSource(stream);
      splitter = ctx.createChannelSplitter(2);
      anM = ctx.createAnalyser(); anM.fftSize = 2048;
      anL = ctx.createAnalyser(); anL.fftSize = 2048;
      anR = ctx.createAnalyser(); anR.fftSize = 2048;
      srcNode.connect(anM);
      srcNode.connect(splitter);
      splitter.connect(anL, 0);
      splitter.connect(anR, 1);
      bufM = new Float32Array(anM.fftSize);
      bufL = new Float32Array(anL.fftSize);
      bufR = new Float32Array(anR.fftSize);
      if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) {} }
    } catch (e) {
      stopAll(true);
      setError("The audio meter could not start in this browser. Try reloading the page.");
      setStatus("Microphone not started.");
      return;
    }

    peakVal = -Infinity;
    if (REC) REC.disabled = false;
    TOOL.setAttribute("data-state", "live");
    setStatus("Listening… speak or tap the microphone. The level updates live — nothing is recorded until you press Record 5s.");
    refreshDevices();
    loop();
  }

  function startRecording() {
    if (!stream || recActive) return;
    if (typeof MediaRecorder === "undefined") {
      if (NOTE) NOTE.textContent = "Recording is not supported in this browser — the live meter above still works.";
      return;
    }
    chunks = [];
    try {
      recorder = new MediaRecorder(stream);
    } catch (e) {
      if (NOTE) NOTE.textContent = "Recording could not start in this browser — the live meter above still works.";
      return;
    }
    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = onRecorderStop;
    try {
      recorder.start();
    } catch (e) {
      if (NOTE) NOTE.textContent = "Recording could not start — press Stop, then Start mic test again.";
      return;
    }
    recActive = true;
    if (REC) { REC.disabled = true; REC.textContent = "● Recording…"; }
    if (PLAY) PLAY.hidden = true;
    setStatus("Recording 5 seconds… speak normally at your usual distance.");
    recTimer = setTimeout(stopRecording, MAX_REC_MS);
  }

  START.addEventListener("click", function () { start(DEV ? DEV.value : ""); });
  if (STOP) STOP.addEventListener("click", function () {
    stopAll(true);
    setStatus("Stopped. The microphone was released.");
    if (NOTE) NOTE.textContent = "Microphone stopped. Any recording from this session stays in this tab until you close it or record again.";
  });
  if (DEV) DEV.addEventListener("change", function () { if (stream) start(DEV.value); });
  if (REC) REC.addEventListener("click", startRecording);
  if (PLAY) PLAY.addEventListener("click", function () {
    if (!AUDIO || !AUDIO.src) return;
    stopPlayback();
    var p = AUDIO.play();
    if (p && p.catch) p.catch(function () { setStatus("Playback was blocked — use the audio player controls below."); });
  });
  window.addEventListener("pagehide", function () {
    stopAll(true);
    if (recUrl) { try { URL.revokeObjectURL(recUrl); } catch (e) {} }
  });

  clearCanvas();
})();
