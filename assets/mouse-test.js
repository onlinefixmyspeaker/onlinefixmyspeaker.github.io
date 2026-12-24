/* Online Fix My Speaker — Mouse Test (buttons, scroll, movement, double-click gap). */
(function () {
  "use strict";

  var TOOL = document.getElementById("mouseTool");
  if (!TOOL) return;
  var PAD = document.getElementById("mousePad");
  var DOT = document.getElementById("mouseDot");
  var HINT = document.getElementById("mouseHint");
  var NOTE = document.getElementById("mNote");
  var RESET = document.getElementById("mReset");
  var OUT = {
    left: document.getElementById("mLeft"), right: document.getElementById("mRight"), middle: document.getElementById("mMiddle"),
    back: document.getElementById("mBack"), fwd: document.getElementById("mFwd"), scroll: document.getElementById("mScroll"),
    pos: document.getElementById("mPos"), dist: document.getElementById("mDist"), gap: document.getElementById("mGap"), dbl: document.getElementById("mDouble")
  };
  var NAMES = { 0: "Left", 1: "Middle", 2: "Right", 3: "Back (side)", 4: "Forward (side)" };
  var counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, scroll: 0 };
  var lastPos = null, dist = 0, lastLeft = 0;
  var flashTimers = {};

  function flash(key) {
    var el = TOOL.querySelector('.mouse-btn[data-mouse-btn="' + key + '"]');
    if (!el) return;
    el.classList.add("is-hit");
    clearTimeout(flashTimers[key]);
    flashTimers[key] = setTimeout(function () { el.classList.remove("is-hit"); }, 200);
  }
  function paintCounts() {
    if (OUT.left) OUT.left.textContent = String(counts[0]);
    if (OUT.middle) OUT.middle.textContent = String(counts[1]);
    if (OUT.right) OUT.right.textContent = String(counts[2]);
    if (OUT.back) OUT.back.textContent = String(counts[3]);
    if (OUT.fwd) OUT.fwd.textContent = String(counts[4]);
    if (OUT.scroll) OUT.scroll.textContent = String(counts.scroll);
  }
  function setNote(text) { if (NOTE) NOTE.textContent = text; }

  if (PAD) {
    PAD.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    PAD.addEventListener("auxclick", function (e) {
      if (e.button === 1) e.preventDefault();
    });
    PAD.addEventListener("mousedown", function (e) {
      if (e.button !== 0 && e.button !== 1 && e.button !== 2 && e.button !== 3 && e.button !== 4) return;
      e.preventDefault();
      var b = e.button;
      counts[b] += 1;
      paintCounts();
      flash(String(b));
      setNote("Detected: " + NAMES[b] + " click" + (NAMES[b] === "Middle" ? " (wheel button)" : "") + ".");
      if (b === 0) {
        var now = performance.now();
        if (lastLeft) {
          var gap = Math.round(now - lastLeft);
          if (OUT.gap) OUT.gap.textContent = gap + " ms";
          if (OUT.dbl) OUT.dbl.textContent = gap <= 85 ? "Double-click (" + gap + " ms)" : (gap < 500 ? "Two clicks (" + gap + " ms)" : "Single click");
        } else {
          if (OUT.gap) OUT.gap.textContent = "—";
          if (OUT.dbl) OUT.dbl.textContent = "First click";
        }
        lastLeft = now;
      }
    });
    PAD.addEventListener("mousemove", function (e) {
      var r = PAD.getBoundingClientRect();
      var x = Math.round(e.clientX - r.left), y = Math.round(e.clientY - r.top);
      if (OUT.pos) OUT.pos.textContent = x + ", " + y + " px";
      if (DOT) {
        DOT.style.left = x + "px";
        DOT.style.top = y + "px";
        DOT.classList.add("is-on");
      }
      if (lastPos) {
        var dx = x - lastPos.x, dy = y - lastPos.y;
        dist += Math.sqrt(dx * dx + dy * dy);
        if (OUT.dist) OUT.dist.textContent = Math.round(dist) + " px";
      }
      lastPos = { x: x, y: y };
    });
    PAD.addEventListener("mouseleave", function () {
      lastPos = null;
      if (DOT) DOT.classList.remove("is-on");
    });
    PAD.addEventListener("wheel", function (e) {
      e.preventDefault();
      counts.scroll += 1;
      paintCounts();
      flash("scroll");
      setNote("Wheel: scroll " + (e.deltaY < 0 ? "up" : e.deltaY > 0 ? "down" : "sideways") + " detected (" + counts.scroll + " total).");
    }, { passive: false });
  }

  if (RESET) RESET.addEventListener("click", function () {
    counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0, scroll: 0 };
    dist = 0;
    lastPos = null;
    lastLeft = 0;
    paintCounts();
    if (OUT.pos) OUT.pos.textContent = "—";
    if (OUT.dist) OUT.dist.textContent = "0 px";
    if (OUT.gap) OUT.gap.textContent = "—";
    if (OUT.dbl) OUT.dbl.textContent = "—";
    if (DOT) DOT.classList.remove("is-on");
    setNote("Counters cleared. Click, scroll or move inside the pad to test again.");
  });

  paintCounts();
})();
