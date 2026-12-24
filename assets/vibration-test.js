/* Online Fix My Speaker — Vibration Test (Vibration API, Android phones only). */
(function () {
  "use strict";

  var TOOL = document.getElementById("vibeTool");
  if (!TOOL) return;
  var STATUS = document.getElementById("vibeStatus");
  var LAST = document.getElementById("vibeLast");
  var NOTE = document.getElementById("vibeNote");
  var STOP = document.getElementById("vibeStop");
  var ERR = document.getElementById("vibeError");
  var BTNS = Array.prototype.slice.call(TOOL.querySelectorAll("[data-vibe-pattern]"));

  var UA = navigator.userAgent || "";
  var IS_IOS = /iPhone|iPad|iPod/i.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var IS_MOBILE = /Android|Mobile|Tablet/i.test(UA) || !!(navigator.userAgentData && navigator.userAgentData.mobile);
  var SUPPORTED = typeof navigator.vibrate === "function" && IS_MOBILE && !IS_IOS;

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }

  if (!SUPPORTED) {
    BTNS.forEach(function (b) { b.disabled = true; });
    if (STOP) STOP.disabled = true;
    TOOL.setAttribute("data-state", "unsupported");
    if (STATUS) {
      STATUS.textContent = IS_IOS
        ? "Vibration is not available on iPhone or iPad. Safari does not expose the Vibration API to websites — the motor itself may still work for calls and alarms."
        : "Vibration is not available on this device. Web vibration needs an Android phone with Chrome or Firefox; computers and iPhones have no vibration motor that a website can use.";
    }
    if (NOTE) {
      NOTE.textContent = IS_IOS
        ? "This is a browser limit, not a fault in your phone. Try the Speaker Test or Mic Test to check other hardware."
        : "Open this page in Chrome on an Android phone to run the vibration test. On a computer, the patterns cannot fire.";
    }
    if (LAST) LAST.textContent = "Unavailable here";
    return;
  }

  TOOL.setAttribute("data-state", "ready");
  if (STATUS) STATUS.textContent = "Vibration is supported on this device — tap a pattern below to feel it.";
  if (NOTE) NOTE.textContent = "If nothing buzzes: check Android Settings → Sound & vibration → Vibration intensity, turn off Battery Saver, and make sure haptics are not disabled in silent or Do Not Disturb mode.";
  if (STOP) STOP.disabled = true;

  function describe(pattern) {
    return pattern.map(function (n) { return n + " ms"; }).join(pattern.length > 3 ? " · " : " / ");
  }

  BTNS.forEach(function (btn) {
    btn.addEventListener("click", function () {
      setError("");
      var raw = btn.getAttribute("data-vibe-pattern") || "100";
      var label = btn.getAttribute("data-vibe-label") || "Pattern";
      var pat = raw.split(",").map(function (n) { return Math.max(0, parseInt(n, 10) || 0); });
      var ok = false;
      try { ok = navigator.vibrate(pat); } catch (e) { ok = false; }
      if (ok === false) {
        setError("The browser refused to vibrate. It may need a direct tap (you just tapped), Battery Saver may be blocking it, or vibration may be turned off for this browser in system settings.");
        if (STATUS) STATUS.textContent = "Vibration request was refused.";
        if (LAST) LAST.textContent = label + " — refused";
        return;
      }
      if (LAST) LAST.textContent = label + " — " + describe(pat);
      if (STATUS) STATUS.textContent = "Sent: " + label + " (" + describe(pat) + "). Hold the phone in your hand to feel it.";
      if (STOP) STOP.disabled = false;
    });
  });

  if (STOP) STOP.addEventListener("click", function () {
    try { navigator.vibrate(0); } catch (e) {}
    if (STATUS) STATUS.textContent = "Stopped. Tap any pattern to vibrate again.";
    if (LAST) LAST.textContent = "Stopped";
    STOP.disabled = true;
  });
})();
