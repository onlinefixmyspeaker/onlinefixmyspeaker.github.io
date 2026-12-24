/* Online Fix My Speaker — Webcam Test (local preview, device selector, snapshot; nothing is uploaded). */
(function () {
  "use strict";

  var START = document.getElementById("camStart");
  if (!START) return;
  var TOOL = document.getElementById("camTool");
  var STOP = document.getElementById("camStop");
  var SNAP = document.getElementById("camSnap");
  var DEV = document.getElementById("camDevice");
  var VIDEO = document.getElementById("camVideo");
  var PLACE = document.getElementById("camPlaceholder");
  var STATUS = document.getElementById("camStatus");
  var ERR = document.getElementById("camError");
  var RES = document.getElementById("camRes");
  var FPS = document.getElementById("camFps");
  var FACING = document.getElementById("camFacing");
  var WRAP = document.getElementById("camSnapWrap");
  var IMG = document.getElementById("camSnapImg");
  var DL = document.getElementById("camSnapDl");
  var NOTE = document.getElementById("camNote");

  var stream = null;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function setStatus(text) { if (STATUS) STATUS.textContent = text; }

  function updateStats() {
    if (!stream || !VIDEO) return;
    var vw = VIDEO.videoWidth || 0, vh = VIDEO.videoHeight || 0;
    if (RES) RES.textContent = vw && vh ? vw + " × " + vh : "—";
    var track = stream.getVideoTracks()[0];
    var s = {};
    try { s = (track && track.getSettings && track.getSettings()) || {}; } catch (e) {}
    if (FPS) FPS.textContent = s.frameRate ? Math.round(s.frameRate) + " fps" : "— fps";
    var facing = s.facingMode === "user" ? "Front (selfie)" : s.facingMode === "environment" ? "Rear" : s.facingMode ? s.facingMode : "—";
    if (FACING) FACING.textContent = facing;
  }

  function refreshDevices() {
    if (!DEV || !navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    navigator.mediaDevices.enumerateDevices().then(function (list) {
      var cams = list.filter(function (d) { return d.kind === "videoinput"; });
      if (!cams.length) return;
      var current = DEV.value;
      while (DEV.options.length > 1) DEV.remove(1);
      cams.forEach(function (d, i) {
        var opt = document.createElement("option");
        opt.value = d.deviceId || "";
        opt.textContent = d.label || ("Camera " + (i + 1));
        DEV.appendChild(opt);
      });
      if (current) DEV.value = current;
    }).catch(function () {});
  }

  function stop(resetLabel) {
    if (stream) {
      try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
      stream = null;
    }
    if (VIDEO) {
      try { VIDEO.pause(); } catch (e) {}
      VIDEO.srcObject = null;
      VIDEO.hidden = true;
    }
    if (PLACE) { PLACE.hidden = false; PLACE.textContent = "Camera preview will appear here"; }
    if (STOP) STOP.disabled = true;
    if (SNAP) SNAP.disabled = true;
    if (RES) RES.textContent = "—";
    if (FPS) FPS.textContent = "—";
    if (FACING) FACING.textContent = "—";
    if (resetLabel !== false) START.textContent = "▶ Start camera test";
    TOOL.setAttribute("data-state", "idle");
  }

  function handleError(e) {
    var name = (e && e.name) || "";
    if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") {
      return "Camera permission was blocked. Open the lock or camera icon in the address bar, allow Camera for this site, then press Start camera test again.";
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      return "No camera was found. Connect or enable a webcam and check your system privacy settings.";
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      return "Your camera is busy or unavailable. Close other apps or tabs using it (video calls, recording apps) and try again.";
    }
    if (name === "OverconstrainedError" || name === "ConstraintNotSatisfiedError") {
      return "The selected camera could not start with those settings. Pick another camera in the list or reconnect the device.";
    }
    return "Camera could not start" + (name ? " (" + name + ")" : "") + ". Check browser and system permissions, then try again.";
  }

  async function start(deviceId) {
    setError("");
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setError("This browser does not expose camera capture. Open this page over HTTPS in a recent Chrome, Edge, Firefox or Safari.");
      setStatus("Camera capture is not available in this browser.");
      return;
    }
    stop(false);
    START.textContent = "↻ Restart camera test";
    TOOL.setAttribute("data-state", "starting");
    setStatus("Requesting camera access…");
    if (STOP) STOP.disabled = false;
    var constraints = { video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false };
    if (deviceId) constraints.video.deviceId = { exact: deviceId };
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (e) {
      stop(true);
      setError(handleError(e));
      setStatus("Camera not started.");
      return;
    }
    try {
      VIDEO.srcObject = stream;
      VIDEO.hidden = false;
      if (PLACE) PLACE.hidden = true;
      await VIDEO.play().catch(function () {});
    } catch (e) {}
    updateStats();
    if (WRAP) WRAP.hidden = true;
    if (SNAP) SNAP.disabled = false;
    TOOL.setAttribute("data-state", "live");
    var track = stream.getVideoTracks()[0];
    var label = track && track.label ? track.label : "your camera";
    setStatus("Camera is live: " + label + ". Video stays in this browser tab — nothing is recorded or uploaded.");
    refreshDevices();
  }

  function snapshot() {
    if (!stream || !VIDEO || !VIDEO.videoWidth) return;
    try {
      var c = document.createElement("canvas");
      c.width = VIDEO.videoWidth;
      c.height = VIDEO.videoHeight;
      c.getContext("2d").drawImage(VIDEO, 0, 0, c.width, c.height);
      var url = c.toDataURL("image/png");
      if (IMG) IMG.src = url;
      if (DL) DL.href = url;
      if (WRAP) WRAP.hidden = false;
      if (NOTE) NOTE.textContent = "Snapshot captured at " + c.width + " × " + c.height + " px. It stays in this tab until you close it.";
    } catch (e) {
      if (NOTE) NOTE.textContent = "Snapshot could not be captured in this browser.";
    }
  }

  START.addEventListener("click", function () { start(DEV ? DEV.value : ""); });
  if (STOP) STOP.addEventListener("click", function () {
    stop(true);
    setStatus("Stopped. The camera was released.");
  });
  if (DEV) DEV.addEventListener("change", function () { if (stream) start(DEV.value); });
  if (SNAP) SNAP.addEventListener("click", snapshot);
  if (VIDEO) {
    VIDEO.addEventListener("loadedmetadata", updateStats);
    VIDEO.addEventListener("resize", updateStats);
  }
  window.addEventListener("pagehide", function () { stop(true); });
})();
