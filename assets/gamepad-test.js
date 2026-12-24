/* Online Fix My Speaker — Gamepad / Controller Tester (Gamepad API: buttons, sticks, triggers, drift and rumble). */
(function () {
  "use strict";

  var TOOL = document.getElementById("gpTool");
  if (!TOOL) return;
  var STATUS = document.getElementById("gpStatus");
  var NAME = document.getElementById("gpName");
  var MAP = document.getElementById("gpMap");
  var PRESSED = document.getElementById("gpPressed");
  var VIBE = document.getElementById("gpVibe");
  var BUTTONS = document.getElementById("gpButtons");
  var AXES = document.getElementById("gpAxes");
  var RUMBLE = document.getElementById("gpRumble");
  var NOTE = document.getElementById("gpNote");
  var ERR = document.getElementById("gpError");

  var current = null, builtKey = "", lastPad = null, timer = 0;
  var btnEls = [], axisDots = [], axisVals = [];

  function setError(msg) {
    if (!ERR) return;
    ERR.textContent = msg || "";
    ERR.classList.toggle("is-on", !!msg);
  }
  function setStatus(text) { if (STATUS) STATUS.textContent = text; }
  function build(pad) {
    var nb = pad.buttons ? pad.buttons.length : 0;
    var na = pad.axes ? pad.axes.length : 0;
    var key = nb + ":" + na;
    if (key === builtKey) return;
    builtKey = key;
    btnEls = []; axisDots = []; axisVals = [];
    if (BUTTONS) {
      BUTTONS.innerHTML = "";
      for (var i = 0; i < nb; i++) {
        var b = document.createElement("div");
        b.className = "gp-btn";
        b.setAttribute("data-gp-btn", String(i));
        var t = document.createElement("b");
        t.textContent = "B" + i;
        var s = document.createElement("small");
        s.textContent = "0.00";
        b.appendChild(t);
        b.appendChild(s);
        BUTTONS.appendChild(b);
        btnEls.push({ el: b, small: s });
      }
    }
    if (AXES) {
      AXES.innerHTML = "";
      for (var a = 0; a < na; a++) {
        var row = document.createElement("div");
        row.className = "gp-axis";
        var label = document.createElement("span");
        label.textContent = "Axis " + a;
        var track = document.createElement("div");
        track.className = "gp-axis-track";
        var dot = document.createElement("i");
        dot.className = "gp-axis-dot";
        dot.style.left = "50%";
        track.appendChild(dot);
        var val = document.createElement("b");
        val.textContent = "0.00";
        row.appendChild(label);
        row.appendChild(track);
        row.appendChild(val);
        AXES.appendChild(row);
        axisDots.push(dot);
        axisVals.push(val);
      }
    }
  }
  function resetUI() {
    lastPad = null;
    builtKey = "";
    btnEls = []; axisDots = []; axisVals = [];
    if (BUTTONS) BUTTONS.innerHTML = "";
    if (AXES) AXES.innerHTML = "";
    if (NAME) NAME.textContent = "None detected";
    if (MAP) MAP.textContent = "—";
    if (PRESSED) PRESSED.textContent = "0";
    if (VIBE) VIBE.textContent = "—";
    if (RUMBLE) RUMBLE.disabled = true;
    TOOL.setAttribute("data-state", "idle");
  }
  function tick() {
    var pads = [];
    try { pads = navigator.getGamepads ? navigator.getGamepads() : []; } catch (e) { pads = []; }
    var pad = null;
    if (pads) {
      for (var i = 0; i < pads.length; i++) { if (pads[i]) { pad = pads[i]; break; } }
    }
    if (!pad) {
      if (current) {
        resetUI();
        current = null;
        setStatus("Controller disconnected. Reconnect it by USB or Bluetooth and press any button.");
        setError("");
      }
      return;
    }
    var fresh = current !== pad;
    current = pad;
    lastPad = pad;
    build(pad);
    if (fresh) {
      TOOL.setAttribute("data-state", "live");
      setError("");
      setStatus("Controller detected — press buttons, roll the sticks and pull the triggers to see every input live.");
    }
    if (NAME) NAME.textContent = pad.id || "Gamepad";
    if (MAP) MAP.textContent = pad.mapping ? "Standard" : "Non-standard";
    var pressed = 0;
    for (var b = 0; b < btnEls.length; b++) {
      var btn = pad.buttons && pad.buttons[b];
      var isDown = !!(btn && (btn.pressed || btn.value > 0.5));
      var v = btn ? (typeof btn.value === "number" ? btn.value : (btn.pressed ? 1 : 0)) : 0;
      if (btn && btn.pressed) pressed += 1;
      var ref = btnEls[b];
      ref.el.classList.toggle("is-down", isDown);
      var txt = v.toFixed(2);
      if (ref.small.textContent !== txt) ref.small.textContent = txt;
    }
    if (PRESSED) PRESSED.textContent = String(pressed);
    for (var a = 0; a < axisDots.length; a++) {
      var av = pad.axes && typeof pad.axes[a] === "number" ? Math.max(-1, Math.min(1, pad.axes[a])) : 0;
      axisDots[a].style.left = ((av + 1) / 2 * 100).toFixed(1) + "%";
      var at = (Math.abs(av) < 0.005 ? 0 : av).toFixed(2);
      if (axisVals[a].textContent !== at) axisVals[a].textContent = at;
    }
    var act = pad.vibrationActuator;
    var canRumble = !!(act && typeof act.playEffect === "function");
    if (VIBE) VIBE.textContent = canRumble ? "Supported" : "Not available";
    if (RUMBLE) RUMBLE.disabled = !canRumble;
  }
  function onConnect() {
    setError("");
    setStatus("Controller connected — reading inputs…");
    tick();
  }
  function onDisconnect() {
    current = null;
    resetUI();
    setStatus("Controller disconnected. Reconnect it and press any button.");
  }

  if (!navigator.getGamepads) {
    setStatus("This browser does not expose the Gamepad API, so a controller cannot be tested here. Try Chrome, Edge or Firefox on a computer.");
    if (NOTE) NOTE.textContent = "Gamepad testing works on desktop and Android browsers that support the Gamepad API.";
  } else {
    window.addEventListener("gamepadconnected", onConnect);
    window.addEventListener("gamepaddisconnected", onDisconnect);
    timer = setInterval(tick, 40);
    tick();
  }
  if (RUMBLE) RUMBLE.addEventListener("click", function () {
    if (!lastPad || !lastPad.vibrationActuator || typeof lastPad.vibrationActuator.playEffect !== "function") {
      setError("This controller or browser does not expose a rumble actuator.");
      return;
    }
    setError("");
    try {
      var p = lastPad.vibrationActuator.playEffect("dual-rumble", { startDelay: 0, duration: 400, weakMagnitude: 0.5, strongMagnitude: 0.8 });
      if (p && p.then) {
        p.then(function () { setStatus("Rumble sent (400 ms). If you felt nothing, the controller or browser may not support haptics."); }, function () { setError("The browser refused the rumble request."); });
      } else {
        setStatus("Rumble sent (400 ms). If you felt nothing, the controller or browser may not support haptics.");
      }
    } catch (e) {
      setError("The rumble request failed in this browser.");
    }
  });
  window.addEventListener("pagehide", function () { clearInterval(timer); });
})();
