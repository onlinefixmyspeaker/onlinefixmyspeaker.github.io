/* Online Fix My Speaker — standalone speaker test page (Web Audio API, no dependencies). */
(function () {
  "use strict";
  var STATUS = document.getElementById("testStatus");
  var ctxShared = null;
  var active = null;

  function getCtx() {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) {
      if (STATUS) STATUS.textContent = "This browser does not support Web Audio, so the test tone cannot play.";
      return null;
    }
    if (!ctxShared || ctxShared.state === "closed") ctxShared = new Ctor();
    return ctxShared;
  }
  function panFor(side) { return side === "left" ? -1 : side === "right" ? 1 : 0; }

  function stopTone() {
    if (!active) return;
    var old = active; active = null;
    try { old.osc.onended = null; } catch (e) {}
    try { old.osc.stop(); } catch (e) {}
    old.nodes.forEach(function (n) { try { n.disconnect && n.disconnect(); } catch (e) {} });
  }

  function playTone(side) {
    stopTone();
    var ctx = getCtx();
    if (!ctx) return;
    try {
      if (ctx.state === "suspended") ctx.resume();
      var osc = ctx.createOscillator(), gain = ctx.createGain();
      var panner = typeof ctx.createStereoPanner === "function" ? ctx.createStereoPanner() : null;
      osc.type = "sine";
      gain.gain.value = 0.0001;
      var now = ctx.currentTime, end = now + 1.5;
      osc.frequency.setValueAtTime(1000, now);
      osc.frequency.setValueAtTime(500, now + 0.5);
      osc.frequency.setValueAtTime(300, now + 1.0);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.04);
      gain.gain.setValueAtTime(0.16, end - 0.08);
      gain.gain.linearRampToValueAtTime(0.0001, end);
      if (panner) { panner.pan.value = panFor(side); osc.connect(gain); gain.connect(panner); panner.connect(ctx.destination); }
      else { osc.connect(gain); gain.connect(ctx.destination); }
      osc.start(now); osc.stop(end + 0.03);
      var handle = { osc: osc, nodes: [osc, gain, panner].filter(Boolean) };
      active = handle;
      if (STATUS) STATUS.textContent = "Playing test tone: " + side.charAt(0).toUpperCase() + side.slice(1) + ". Listen for a clear, even sound.";
      osc.onended = function () {
        if (active !== handle) return;
        active = null;
        if (STATUS) STATUS.textContent = "Test tone finished. A silent or much quieter side suggests a routing or hardware issue — not dirt alone.";
      };
    } catch (e) {
      if (STATUS) STATUS.textContent = "The test tone could not play in this browser.";
    }
  }

  function playVoice() {
    if (!("speechSynthesis" in window) || typeof SpeechSynthesisUtterance === "undefined") {
      if (STATUS) STATUS.textContent = "Voice test is not supported in this browser. Play a familiar song or voice note instead.";
      return;
    }
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance("This is a voice test. If this sentence sounds clear and full, your speaker is working.");
      u.lang = "en-US"; u.rate = 0.95; u.pitch = 1; u.volume = 1;
      if (STATUS) STATUS.textContent = "Playing voice test… Listen for crisp consonants and no buzz.";
      u.onend = function () { if (STATUS) STATUS.textContent = "Voice test finished. If speech sounded muffled, run a cleaning mode and test again."; };
      u.onerror = function () { if (STATUS) STATUS.textContent = "Voice test was blocked by the browser. Try the tone test instead."; };
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (STATUS) STATUS.textContent = "Voice test could not play. Try the tone test instead.";
    }
  }

  Array.prototype.forEach.call(document.querySelectorAll("[data-test]"), function (b) {
    b.addEventListener("click", function () { playTone(b.getAttribute("data-test")); });
  });
  var voice = document.getElementById("voiceBtn");
  if (voice) voice.addEventListener("click", playVoice);
  window.addEventListener("pagehide", function () { stopTone(); try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} });
})();
