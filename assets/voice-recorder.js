/* Online Fix My Speaker — Online Voice Recorder (local MediaRecorder, timer, playback, download; nothing uploaded). */
(function () {
  "use strict";

  var TOOL = document.getElementById("recTool");
  if (!TOOL) return;
  var START = document.getElementById("recStart");
  var STOP = document.getElementById("recStop");
  var PAUSE = document.getElementById("recPause");
  var STATUS = document.getElementById("recStatus");
  var TIME = document.getElementById("recTime");
  var ERR = document.getElementById("recError");
  var NOTE = document.getElementById("recNote");
  var AUDIO = document.getElementById("recAudio");
  var DL = document.getElementById("recDownload");
  var DEL = document.getElementById("recDelete");
  var BAR = document.getElementById("recBar");

  var stream = null, ctx = null, srcNode = null, an = null, buf = null, meterRaf = 0;
  var recorder = null, chunks = [], tick = 0, startedAt = 0, elapsedBefore = 0, state = "idle"; /* idle | recording | paused | stopped */
  var blobUrl = null, blobExt = "webm";

  function setError(msg) { if (!ERR) { return; } ERR.textContent = msg || ""; ERR.classList.toggle("is-on", !!msg); }
  function setStatus(text) { if (STATUS) STATUS.textContent = text; }
  function fmt(ms) {
    ms = Math.max(0, ms);
    var s = Math.floor(ms / 1000), m = Math.floor(s / 60);
    return m + ":" + String(s % 60).padStart(2, "0");
  }
  function elapsedMs() { return elapsedBefore + (state === "recording" ? Date.now() - startedAt : 0); }
  function pickMime() {
    var list = ["audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/mp4"];
    if (typeof MediaRecorder === "undefined" || !MediaRecorder.isTypeSupported) return "";
    for (var i = 0; i < list.length; i++) { if (MediaRecorder.isTypeSupported(list[i])) return list[i]; }
    return "";
  }
  function extFor(mime) {
    if (!mime) return "webm";
    if (mime.indexOf("mp4") >= 0) return "m4a";
    if (mime.indexOf("ogg") >= 0) return "ogg";
    return "webm";
  }
  function paint() {
    TOOL.setAttribute("data-state", state);
    if (START) {
      START.disabled = state === "recording" || state === "paused";
      START.textContent = state === "stopped" ? "● Record again" : "● Start recording";
    }
    if (STOP) STOP.disabled = !(state === "recording" || state === "paused");
    if (PAUSE) {
      PAUSE.disabled = !(state === "recording" || state === "paused");
      PAUSE.textContent = state === "paused" ? "▶ Resume" : "⏸ Pause";
    }
    if (DL) DL.hidden = !blobUrl;
    if (DEL) DEL.hidden = !blobUrl;
  }
  function meterLoop() {
    if (!an || state !== "recording") return;
    an.getFloatTimeDomainData(buf);
    var s = 0;
    for (var i = 0; i < buf.length; i++) s += buf[i] * buf[i];
    var rms = Math.sqrt(s / buf.length);
    var db = rms > 0 ? 20 * Math.log10(rms) : -90;
    var pct = Math.max(0, Math.min(100, (db + 60) / 60 * 100));
    if (BAR) { BAR.style.width = pct.toFixed(1) + "%"; BAR.classList.toggle("is-hot", db > -6); }
    meterRaf = requestAnimationFrame(meterLoop);
  }
  function releaseMic() {
    cancelAnimationFrame(meterRaf);
    meterRaf = 0;
    if (stream) { try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {} stream = null; }
    if (ctx) { try { ctx.close(); } catch (e) {} ctx = null; }
    srcNode = an = null;
    if (BAR) { BAR.style.width = "0%"; BAR.classList.remove("is-hot"); }
  }
  function beginTimer() {
    clearInterval(tick);
    startedAt = Date.now();
    tick = setInterval(function () {
      if (state === "recording") { if (TIME) TIME.textContent = fmt(elapsedMs()); }
    }, 200);
  }
  function handleError(e) {
    var name = (e && e.name) || "";
    if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return "Microphone permission was blocked. Allow Microphone from the address-bar icon, then press Start recording again.";
    if (name === "NotFoundError" || name === "DevicesNotFoundError") return "No microphone was found. Connect or enable one and check system sound settings.";
    if (name === "NotReadableError" || name === "TrackStartError") return "Your microphone is busy. Close calls, meetings or other recorder tabs and try again.";
    return "Recording could not start" + (name ? " (" + name + ")" : "") + ". Check browser and system permissions.";
  }
  async function start() {
    setError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("This browser does not expose microphone capture. Open the page over HTTPS in a recent Chrome, Edge, Firefox or Safari.");
      return;
    }
    if (typeof MediaRecorder === "undefined") {
      setError("MediaRecorder is not supported in this browser, so recording cannot run here. Try Chrome, Edge, Firefox or Safari.");
      return;
    }
    releaseMic();
    setStatus("Requesting microphone access…");
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) { setError(handleError(e)); setStatus("Recording not started."); releaseMic(); return; }
    var mime = pickMime();
    try {
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (e) {
      try { recorder = new MediaRecorder(stream); } catch (e2) { setError("Recording could not start in this browser."); releaseMic(); return; }
    }
    chunks = [];
    blobExt = extFor(recorder.mimeType || mime);
    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = function () {
      clearInterval(tick);
      var ms = elapsedMs();
      releaseMic();
      if (!chunks.length) {
        state = "stopped";
        paint();
        setStatus("No audio was captured. Check the microphone level and try again.");
        return;
      }
      var type = chunks[0].type || recorder.mimeType || "audio/webm";
      var blob = new Blob(chunks, { type: type });
      if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }
      blobUrl = URL.createObjectURL(blob);
      if (AUDIO) { AUDIO.src = blobUrl; AUDIO.hidden = false; try { AUDIO.load(); } catch (e) {} }
      if (DL) { DL.href = blobUrl; DL.download = "voice-recording." + blobExt; }
      state = "stopped";
      paint();
      setStatus("Recording saved in this tab — " + fmt(ms) + ", " + Math.max(1, Math.round(blob.size / 1024)) + " KB (" + blobExt.toUpperCase() + "). Play it back or download it; nothing was uploaded.");
      if (NOTE) NOTE.textContent = "Recording stays in this browser tab. Download it now if you want to keep it — closing or reloading the page discards it.";
    };
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        ctx = new AC();
        srcNode = ctx.createMediaStreamSource(stream);
        an = ctx.createAnalyser();
        an.fftSize = 1024;
        srcNode.connect(an);
        buf = new Float32Array(an.fftSize);
        if (ctx.state === "suspended") { try { await ctx.resume(); } catch (e) {} }
      }
    } catch (e) {}
    elapsedBefore = 0;
    if (TIME) TIME.textContent = "0:00";
    if (AUDIO) { AUDIO.pause(); }
    if (DL) DL.hidden = true;
    if (DEL) DEL.hidden = true;
    try { recorder.start(250); } catch (e) { setError("Recording could not start. Try reloading the page."); releaseMic(); return; }
    state = "recording";
    beginTimer();
    paint();
    setStatus("Recording… speak clearly at your normal distance. Press Pause or Stop whenever you are ready.");
    if (NOTE) NOTE.textContent = "Audio is recorded locally in your browser with MediaRecorder — nothing is uploaded.";
    meterLoop();
  }
  function stop() {
    if (state !== "recording" && state !== "paused") return;
    if (state === "paused") elapsedBefore = elapsedBefore;
    try { recorder.stop(); } catch (e) {}
  }
  function pauseResume() {
    if (state === "recording") {
      elapsedBefore = elapsedMs();
      try { recorder.pause(); } catch (e) { return; }
      state = "paused";
      clearInterval(tick);
      releaseMeterOnly();
      paint();
      setStatus("Paused at " + fmt(elapsedBefore) + ". Press Resume to continue or Stop to finish.");
    } else if (state === "paused") {
      try { recorder.resume(); } catch (e) { return; }
      state = "recording";
      beginTimer();
      if (an) meterLoop();
      paint();
      setStatus("Recording… press Pause or Stop whenever you are ready.");
    }
  }
  function releaseMeterOnly() {
    cancelAnimationFrame(meterRaf);
    meterRaf = 0;
    if (BAR) { BAR.style.width = "0%"; BAR.classList.remove("is-hot"); }
  }

  if (START) START.addEventListener("click", start);
  if (STOP) STOP.addEventListener("click", stop);
  if (PAUSE) PAUSE.addEventListener("click", pauseResume);
  if (DEL) DEL.addEventListener("click", function () {
    if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }
    blobUrl = null;
    if (AUDIO) { AUDIO.pause(); AUDIO.removeAttribute("src"); AUDIO.hidden = true; }
    elapsedBefore = 0; state = "idle";
    if (TIME) TIME.textContent = "0:00";
    paint();
    setStatus("Recording deleted. Press Start recording to make a new one.");
  });
  window.addEventListener("pagehide", function () {
    releaseMic();
    clearInterval(tick);
    if (blobUrl) { try { URL.revokeObjectURL(blobUrl); } catch (e) {} }
  });
  paint();
})();
