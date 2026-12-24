/* Online Fix My Speaker — Mouse DPI & eDPI Calculator (eDPI and 360° turn distance per game yaw). */
(function () {
  "use strict";

  var TOOL = document.getElementById("edpiTool");
  if (!TOOL) return;
  var DPI = document.getElementById("edpiDpi");
  var SENS = document.getElementById("edpiSens");
  var GAME = document.getElementById("edpiGame");
  var OUT = document.getElementById("edpiOut");
  var CM = document.getElementById("edpiCm");
  var IN = document.getElementById("edpiIn");
  var RESET = document.getElementById("edpiReset");

  /* yaw = degrees of camera rotation per mouse count, as commonly documented for each game. */
  var GAMES = {
    valorant: { name: "Valorant", yaw: 0.07 },
    cs2: { name: "CS2 / CS:GO", yaw: 0.022 },
    overwatch: { name: "Overwatch 2", yaw: 0.0066 },
    apex: { name: "Apex Legends", yaw: 0.022 }
  };

  function num(el, fallback) {
    var v = el ? Number(el.value) : NaN;
    return isFinite(v) && v > 0 ? v : fallback;
  }
  function fmtEdpi(v) {
    if (!isFinite(v) || v <= 0) return "—";
    return Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1);
  }
  function calc() {
    var dpi = num(DPI, 0), sens = num(SENS, 0);
    var g = GAMES[(GAME && GAME.value) || "valorant"] || GAMES.valorant;
    var edpi = dpi * sens;
    if (OUT) OUT.textContent = edpi > 0 ? fmtEdpi(edpi) : "—";
    if (edpi > 0) {
      var cm360 = (360 * 2.54) / (dpi * sens * g.yaw);
      var in360 = cm360 / 2.54;
      if (CM) CM.textContent = cm360.toFixed(1) + " cm";
      if (IN) IN.textContent = in360.toFixed(1) + " in · " + g.name + " yaw " + g.yaw + "°/count";
    } else {
      if (CM) CM.textContent = "— cm";
      if (IN) IN.textContent = "Enter a DPI and sensitivity above 0";
    }
  }
  if (DPI) DPI.addEventListener("input", calc);
  if (SENS) SENS.addEventListener("input", calc);
  if (GAME) GAME.addEventListener("change", calc);
  if (RESET) RESET.addEventListener("click", function () {
    if (DPI) DPI.value = "800";
    if (SENS) SENS.value = "0.35";
    if (GAME) GAME.value = "valorant";
    calc();
  });
  calc();
})();
