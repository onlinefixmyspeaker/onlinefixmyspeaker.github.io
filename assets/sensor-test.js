/* Online Fix My Speaker — Phone Sensor Test (accelerometer, gyroscope, tilt level and compass heading). */
(function () {
  "use strict";

  var TOOL = document.getElementById("sensorTool");
  if (!TOOL) return;
  var START = document.getElementById("sensorStart");
  var STOP = document.getElementById("sensorStop");
  var STATUS = document.getElementById("sensorStatus");
  var TILT = document.getElementById("tiltOut");
  var TILT_NOTE = document.getElementById("tiltNote");
  var HEADING = document.getElementById("headingOut");
  var HEADING_NOTE = document.getElementById("headingNote");
  var DOT = document.getElementById("levelDot");
  var AX = document.getElementById("accX"), AY = document.getElementById("accY"), AZ = document.getElementById("accZ");
  var GYRO = document.getElementById("gyroMag");
  var BARX = document.getElementById("accBarX"), BARY = document.getElementById("accBarY");

  var started = false, gotMotion = false, gotOrient = false;
  var watchdog = 0, absOrient = false;

  function setStatus(text) { if (STATUS) STATUS.textContent = text; }
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function cardinal(deg) {
    var dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(deg / 45) % 8];
  }
  function onOrient(e) {
    gotOrient = true;
    var beta = typeof e.beta === "number" ? e.beta : 0;
    var gamma = typeof e.gamma === "number" ? e.gamma : 0;
    if (TILT) TILT.textContent = Math.round(gamma) + "° / " + Math.round(beta) + "°";
    if (TILT_NOTE) TILT_NOTE.textContent = "Roll (left–right) / Pitch (front–back). Flat on a table ≈ 0° / 0°.";
    if (DOT) {
      var x = clamp(gamma / 45, -1, 1) * 50;
      var y = clamp(beta / 45, -1, 1) * 50;
      DOT.style.left = (50 + x * 0.72).toFixed(1) + "%";
      DOT.style.top = (50 + y * 0.72).toFixed(1) + "%";
      DOT.classList.add("is-on");
    }
    var heading = null, relative = true;
    if (typeof e.webkitCompassHeading === "number" && !isNaN(e.webkitCompassHeading)) {
      heading = e.webkitCompassHeading; relative = false;
    } else if (typeof e.alpha === "number" && !isNaN(e.alpha)) {
      heading = (360 - e.alpha) % 360;
      relative = !(e.absolute || absOrient);
    }
    if (heading !== null && HEADING) {
      HEADING.textContent = Math.round(heading) + "°";
      if (HEADING_NOTE) HEADING_NOTE.textContent = (relative ? "Relative heading (no magnetometer reference) — " : "Magnetic heading — ") + cardinal(heading);
    }
  }
  function onMotion(e) {
    gotMotion = true;
    var a = e.accelerationIncludingGravity || e.acceleration;
    if (a) {
      var ax = typeof a.x === "number" ? a.x : 0, ay = typeof a.y === "number" ? a.y : 0, az = typeof a.z === "number" ? a.z : 0;
      if (AX) AX.textContent = ax.toFixed(1) + " m/s²";
      if (AY) AY.textContent = ay.toFixed(1) + " m/s²";
      if (AZ) AZ.textContent = az.toFixed(1) + " m/s²";
      if (BARX) { BARX.style.width = clamp(Math.abs(ax) / 20 * 100, 0, 100).toFixed(0) + "%"; }
      if (BARY) { BARY.style.width = clamp(Math.abs(ay) / 20 * 100, 0, 100).toFixed(0) + "%"; }
    }
    var r = e.rotationRate;
    if (r && GYRO) {
      var rx = typeof r.alpha === "number" ? r.alpha : 0, ry = typeof r.beta === "number" ? r.beta : 0, rz = typeof r.gamma === "number" ? r.gamma : 0;
      var mag = Math.sqrt(rx * rx + ry * ry + rz * rz);
      GYRO.textContent = Math.round(mag) + " °/s";
    }
    if (!gotOrient && STATUS && started) {
      setStatus("Motion data is arriving. Tilt and rotate the phone to see the level and rotation readouts change.");
    }
  }
  function detach() {
    window.removeEventListener("devicemotion", onMotion);
    window.removeEventListener("deviceorientation", onOrient);
    window.removeEventListener("deviceorientationabsolute", onOrient);
    clearTimeout(watchdog);
  }
  function stop(message) {
    started = false;
    detach();
    if (STOP) STOP.disabled = true;
    if (START) { START.disabled = false; START.textContent = "▶ Enable sensors"; }
    TOOL.setAttribute("data-state", "idle");
    if (message && STATUS) setStatus(message);
  }
  async function start() {
    if (started) return;
    if (typeof window.DeviceOrientationEvent === "undefined" && typeof window.DeviceMotionEvent === "undefined") {
      setStatus("This browser does not expose motion sensors, so the accelerometer, gyroscope and compass cannot be tested here. Open the page on a phone or tablet.");
      return;
    }
    if (START) { START.disabled = true; START.textContent = "Enabling…"; }
    try {
      var DO = window.DeviceOrientationEvent, DM = window.DeviceMotionEvent;
      if (DO && typeof DO.requestPermission === "function") {
        var res = await DO.requestPermission();
        if (res !== "granted") { stop("Motion permission was denied. On iPhone/iPad, allow Motion & Orientation Access in Settings → Safari (or tap Enable sensors again and choose Allow)."); return; }
      }
      if (DM && typeof DM.requestPermission === "function") {
        try { var r2 = await DM.requestPermission(); if (r2 !== "granted") { stop("Motion permission was denied. Allow Motion & Orientation Access for Safari in settings and try again."); return; } } catch (e) {}
      }
    } catch (e) {
      stop("Motion permission request failed. On iPhone/iPad the page must be opened in Safari over HTTPS and the button tapped directly.");
      return;
    }
    gotMotion = false; gotOrient = false;
    absOrient = false;
    started = true;
    if (STOP) STOP.disabled = false;
    if (START) { START.disabled = false; START.textContent = "↻ Restart sensors"; }
    TOOL.setAttribute("data-state", "live");
    setStatus("Listening for motion data… tilt, rotate or lay the phone flat.");
    window.addEventListener("devicemotion", onMotion);
    if ("ondeviceorientationabsolute" in window) {
      window.addEventListener("deviceorientationabsolute", onOrient);
      absOrient = true;
    }
    window.addEventListener("deviceorientation", onOrient);
    clearTimeout(watchdog);
    watchdog = setTimeout(function () {
      if (!started) return;
      if (!gotMotion && !gotOrient) {
        setStatus("No motion data received. Most desktop computers and many tablets have no accelerometer, gyroscope or compass — open this page on a phone to test sensors. If you are on a phone, check that Motion & Orientation Access is enabled for your browser.");
        TOOL.setAttribute("data-state", "unsupported");
      } else {
        setStatus("Sensors active — " + (gotMotion ? "accelerometer ✓" : "accelerometer —") + " · " + (gotOrient ? "orientation/compass ✓" : "orientation —") + ". Move the phone to see values update live.");
      }
    }, 1600);
  }

  if (START) START.addEventListener("click", start);
  if (STOP) STOP.addEventListener("click", function () { stop("Stopped. Tap Enable sensors to start again."); });
  window.addEventListener("pagehide", function () { if (started) stop(""); });
  if (TOOL.getAttribute("data-state") === "idle") {
    var has = typeof window.DeviceOrientationEvent !== "undefined" || typeof window.DeviceMotionEvent !== "undefined";
    setStatus(has ? "Tap Enable sensors, then tilt and rotate your phone. On iPhone or iPad, allow motion access when prompted. Desktop computers usually have no motion sensors." : "This browser does not expose motion sensors. Open this page on a phone or tablet to test the accelerometer, gyroscope and compass.");
  }
})();
