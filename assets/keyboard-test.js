/* Online Fix My Speaker — Keyboard Tester (key highlights, rollover / ghosting measurement). */
(function () {
  "use strict";

  var TOOL = document.getElementById("kbTool");
  if (!TOOL) return;
  var BOARD = document.getElementById("kbBoard");
  var LAST = document.getElementById("kbLast");
  var CODE = document.getElementById("kbCode");
  var LOC = document.getElementById("kbLoc");
  var COUNT = document.getElementById("kbCount");
  var MAX = document.getElementById("kbMax");
  var HELD = document.getElementById("kbHeld");
  var RESET = document.getElementById("kbReset");

  function k(code, label, grow, extra) {
    return { code: code, label: label, grow: grow || 1, extra: extra || "" };
  }
  function chars(prefix, labels, grow) {
    return labels.map(function (l) { return k(prefix + l[0], l[1], (grow && grow[l[0]]) || 1, (grow && grow[l[0] + "_c"]) || ""); });
  }
  var ROWS = [
    [k("Escape", "Esc", 1.35), k("F1", "F1"), k("F2", "F2"), k("F3", "F3"), k("F4", "F4"), k("F5", "F5"), k("F6", "F6"),
     k("F7", "F7"), k("F8", "F8"), k("F9", "F9"), k("F10", "F10"), k("F11", "F11"), k("F12", "F12")],
    [k("Backquote", "`"), k("Digit1", "1"), k("Digit2", "2"), k("Digit3", "3"), k("Digit4", "4"), k("Digit5", "5"), k("Digit6", "6"),
     k("Digit7", "7"), k("Digit8", "8"), k("Digit9", "9"), k("Digit0", "0"), k("Minus", "-"), k("Equal", "="), k("Backspace", "⌫ Backspace", 2)],
    [k("Tab", "Tab", 1.5), k("KeyQ", "Q"), k("KeyW", "W"), k("KeyE", "E"), k("KeyR", "R"), k("KeyT", "T"), k("KeyY", "Y"), k("KeyU", "U"),
     k("KeyI", "I"), k("KeyO", "O"), k("KeyP", "P"), k("BracketLeft", "["), k("BracketRight", "]"), k("Backslash", "\\", 1.5)],
    [k("CapsLock", "Caps Lock", 1.75), k("KeyA", "A"), k("KeyS", "S"), k("KeyD", "D"), k("KeyF", "F"), k("KeyG", "G"), k("KeyH", "H"),
     k("KeyJ", "J"), k("KeyK", "K"), k("KeyL", "L"), k("Semicolon", ";"), k("Quote", "'"), k("Enter", "Enter", 2.25)],
    [k("ShiftLeft", "Shift", 2.25), k("KeyZ", "Z"), k("KeyX", "X"), k("KeyC", "C"), k("KeyV", "V"), k("KeyB", "B"), k("KeyN", "N"),
     k("KeyM", "M"), k("Comma", ","), k("Period", "."), k("Slash", "/"), k("ShiftRight", "Shift", 2.75)],
    [k("ControlLeft", "Ctrl", 1.4), k("MetaLeft", "Win / Cmd", 1.3), k("AltLeft", "Alt", 1.2), k("Space", "Space", 6),
     k("AltRight", "Alt", 1.2), k("MetaRight", "Win / Cmd", 1.3), k("ContextMenu", "Menu", 1.1), k("ControlRight", "Ctrl", 1.4)],
    [k("Insert", "Insert", 1.2), k("Home", "Home", 1.2), k("PageUp", "PgUp", 1.2), k("Delete", "Delete", 1.2), k("End", "End", 1.2),
     k("PageDown", "PgDn", 1.2), k("ArrowLeft", "←", 1.1), k("ArrowUp", "↑", 1.1), k("ArrowDown", "↓", 1.1), k("ArrowRight", "→", 1.1)]
  ];

  var keyEls = {};
  var tested = {}, held = {};
  var maxHeld = 0, testedCount = 0;

  function build() {
    if (!BOARD) return;
    var frag = document.createDocumentFragment();
    ROWS.forEach(function (row, ri) {
      var rowEl = document.createElement("div");
      rowEl.className = "kb-row";
      if (ri === 0) rowEl.classList.add("kb-row-fn");
      row.forEach(function (item) {
        var el = document.createElement("div");
        el.className = "kb-key";
        el.setAttribute("data-code", item.code);
        el.setAttribute("data-label", item.label);
        el.style.flexGrow = String(item.grow);
        el.style.flexBasis = "0";
        el.textContent = item.label;
        rowEl.appendChild(el);
        keyEls[item.code] = el;
      });
      frag.appendChild(rowEl);
    });
    BOARD.appendChild(frag);
  }

  function labelFor(code, fallback) {
    if (keyEls[code]) return keyEls[code].getAttribute("data-label");
    if (/^Key[A-Z]$/.test(code)) return code.slice(3);
    if (/^Digit[0-9]$/.test(code)) return code.slice(5);
    if (/^Numpad/.test(code)) return "Num " + code.replace("Numpad", "");
    return fallback || code;
  }
  function locName(loc) {
    return { 0: "Standard", 1: "Left side", 2: "Right side", 3: "Numpad" }[loc] || "Standard";
  }
  function paintCounts() {
    if (COUNT) COUNT.textContent = String(testedCount);
    if (MAX) MAX.textContent = String(maxHeld);
    if (HELD) HELD.textContent = String(Object.keys(held).length);
  }
  function isFormTarget(t) {
    if (!t || !t.tagName) return false;
    var tag = t.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || t.isContentEditable;
  }

  function onDown(e) {
    if (isFormTarget(e.target)) return;
    var code = e.code || ("Key" + String(e.key || "").toUpperCase());
    var inControl = e.target && e.target.closest && e.target.closest("button, a, summary");
    var combo = e.ctrlKey || e.metaKey || e.altKey;
    if (!combo) {
      if (code === "F11" || code === "F12" || code === "F5") return; /* keep browser fullscreen / reload shortcuts working */
      if (code === "Tab" && !e.shiftKey) { /* allow normal tab navigation */ }
      else if (!inControl) e.preventDefault();
    }
    if (e.repeat) return;
    if (!tested[code]) {
      tested[code] = true;
      testedCount += 1;
      if (keyEls[code]) { keyEls[code].classList.add("is-tested"); }
    }
    held[code] = true;
    if (keyEls[code]) keyEls[code].classList.add("is-down");
    var heldNow = Object.keys(held).length;
    if (heldNow > maxHeld) maxHeld = heldNow;
    if (LAST) LAST.textContent = labelFor(code, e.key || code);
    if (CODE) CODE.textContent = code;
    if (LOC) LOC.textContent = locName(e.location);
    paintCounts();
  }
  function onUp(e) {
    var code = e.code || ("Key" + String(e.key || "").toUpperCase());
    if (held[code]) {
      delete held[code];
      if (keyEls[code]) keyEls[code].classList.remove("is-down");
      paintCounts();
    }
  }
  function releaseAll() {
    Object.keys(held).forEach(function (code) {
      delete held[code];
      if (keyEls[code]) keyEls[code].classList.remove("is-down");
    });
    paintCounts();
  }
  function reset() {
    releaseAll();
    Object.keys(tested).forEach(function (code) {
      if (keyEls[code]) keyEls[code].classList.remove("is-tested");
    });
    tested = {};
    testedCount = 0;
    maxHeld = 0;
    paintCounts();
    if (LAST) LAST.textContent = "—";
    if (CODE) CODE.textContent = "—";
    if (LOC) LOC.textContent = "—";
  }

  build();
  window.addEventListener("keydown", onDown);
  window.addEventListener("keyup", onUp);
  window.addEventListener("blur", releaseAll);
  document.addEventListener("visibilitychange", function () { if (document.hidden) releaseAll(); });
  if (RESET) RESET.addEventListener("click", reset);
  paintCounts();
})();
