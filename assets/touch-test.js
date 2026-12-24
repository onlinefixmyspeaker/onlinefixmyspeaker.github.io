/* Online Fix My Speaker — Touchscreen Test (multi-touch drawing, active pointer count, grid coverage). */
(function () {
  "use strict";

  var TOOL = document.getElementById("touchTool");
  if (!TOOL) return;
  var CANVAS = document.getElementById("touchCanvas");
  var HINT = document.getElementById("touchHint");
  var NOW = document.getElementById("touchNow");
  var MAX = document.getElementById("touchMax");
  var TOTAL = document.getElementById("touchTotal");
  var COVERAGE = document.getElementById("touchCoverage");
  var RESET = document.getElementById("touchReset");
  var NOTE = document.getElementById("touchNote");

  if (!CANVAS || !CANVAS.getContext) return;
  var ctx = CANVAS.getContext("2d");
  var COLS = 10, ROWS = 12, totalCells = COLS * ROWS;
  var COLORS = ["#1f4dff", "#c0392b", "#1c7a4c", "#8a3ffc", "#b26a00", "#0b7285", "#c2255c", "#495057"];
  var active = new Map();
  var visited = new Set();
  var maxActive = 0, totalPoints = 0;
  var cssW = 1, cssH = 1, dpr = 1;

  function setNote(text) { if (NOTE) NOTE.textContent = text; }
  function cellFor(x, y) {
    var c = Math.max(0, Math.min(COLS - 1, Math.floor(x / cssW * COLS)));
    var r = Math.max(0, Math.min(ROWS - 1, Math.floor(y / cssH * ROWS)));
    return r * COLS + c;
  }
  function mark(x, y) {
    visited.add(cellFor(x, y));
  }
  function paintStats() {
    if (NOW) NOW.textContent = String(active.size);
    if (MAX) MAX.textContent = String(maxActive);
    if (TOTAL) TOTAL.textContent = String(totalPoints);
    if (COVERAGE) COVERAGE.textContent = Math.round(visited.size / totalCells * 100) + "%";
  }
  function drawGrid() {
    ctx.save();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.strokeStyle = "#e8e3d9";
    ctx.lineWidth = 1;
    for (var c = 1; c < COLS; c++) {
      var x = Math.round(c * cssW / COLS) + 0.5;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, cssH); ctx.stroke();
    }
    for (var r = 1; r < ROWS; r++) {
      var y = Math.round(r * cssH / ROWS) + 0.5;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cssW, y); ctx.stroke();
    }
    ctx.strokeStyle = "#bdb7a9";
    ctx.strokeRect(0.5, 0.5, cssW - 1, cssH - 1);
    ctx.restore();
  }
  function setup() {
    var rect = CANVAS.getBoundingClientRect();
    cssW = Math.max(1, Math.round(rect.width));
    cssH = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    CANVAS.width = Math.round(cssW * dpr);
    CANVAS.height = Math.round(cssH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    active.clear();
    visited.clear();
    totalPoints = 0;
    maxActive = 0;
    drawGrid();
    paintStats();
    if (HINT) HINT.style.display = "";
  }
  function pos(e) {
    var r = CANVAS.getBoundingClientRect();
    return { x: Math.max(0, Math.min(cssW, e.clientX - r.left)), y: Math.max(0, Math.min(cssH, e.clientY - r.top)) };
  }
  function colorFor(id) {
    var n = Math.abs(Number(id) || 0);
    return COLORS[n % COLORS.length];
  }
  function onDown(e) {
    if (e.button !== undefined && e.pointerType === "mouse" && e.button !== 0) return;
    e.preventDefault();
    if (HINT) HINT.style.display = "none";
    var p = pos(e);
    var id = e.pointerId;
    try { CANVAS.setPointerCapture(id); } catch (err) {}
    active.set(id, { x: p.x, y: p.y });
    if (active.size > maxActive) maxActive = active.size;
    totalPoints += 1;
    mark(p.x, p.y);
    var color = colorFor(id);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 6, 0, Math.PI * 2);
    ctx.fill();
    paintStats();
  }
  function onMove(e) {
    if (!active.has(e.pointerId)) return;
    e.preventDefault();
    var p = pos(e);
    var last = active.get(e.pointerId);
    var color = colorFor(e.pointerId);
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    active.set(e.pointerId, { x: p.x, y: p.y });
    mark(p.x, p.y);
    paintStats();
  }
  function onUp(e) {
    if (!active.has(e.pointerId)) return;
    active.delete(e.pointerId);
    paintStats();
  }

  CANVAS.addEventListener("pointerdown", onDown);
  CANVAS.addEventListener("pointermove", onMove);
  CANVAS.addEventListener("pointerup", onUp);
  CANVAS.addEventListener("pointercancel", onUp);
  CANVAS.addEventListener("lostpointercapture", onUp);
  if (RESET) RESET.addEventListener("click", function () {
    setup();
    setNote("Cleared. Drag slowly across the whole screen — edges and corners included — and watch the active-touch counter respond.");
  });
  var resizeTimer = 0;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { setup(); }, 180);
  });
  window.addEventListener("orientationchange", function () { setTimeout(setup, 320); });
  window.addEventListener("pagehide", function () { active.clear(); });
  setup();
})();
