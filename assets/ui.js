/* Progressive enhancement: table of contents, header dropdowns, mobile menu and offline service worker. */
(function () {
  "use strict";

  var desktop = window.matchMedia && window.matchMedia("(min-width: 1001px)").matches;
  var boxes = document.querySelectorAll("details.toc-box");
  for (var i = 0; i < boxes.length; i++) boxes[i].open = !!desktop;

  /* Header: keep one dropdown open at a time, close on outside click or Escape. */
  var dropdowns = Array.prototype.slice.call(document.querySelectorAll("details.nav-dd"));
  var mobileMenu = document.querySelector("details.mobile-menu");

  function closeAll(except) {
    dropdowns.forEach(function (d) { if (d !== except && d.open) d.open = false; });
    if (mobileMenu && mobileMenu !== except && mobileMenu.open) mobileMenu.open = false;
  }

  dropdowns.forEach(function (d) {
    d.addEventListener("toggle", function () { if (d.open) closeAll(d); });
  });
  if (mobileMenu) {
    mobileMenu.addEventListener("toggle", function () { if (mobileMenu.open) closeAll(mobileMenu); });
  }

  document.addEventListener("click", function (e) {
    var t = e.target;
    dropdowns.forEach(function (d) {
      if (d.open && !d.contains(t)) d.open = false;
    });
    if (mobileMenu && mobileMenu.open && !mobileMenu.contains(t)) mobileMenu.open = false;
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" || e.key === "Esc") {
      var open = dropdowns.filter(function (d) { return d.open; });
      if (mobileMenu && mobileMenu.open) { mobileMenu.open = false; var s = mobileMenu.querySelector("summary"); if (s) s.focus(); }
      if (open.length) {
        var first = open[0];
        first.open = false;
        var sum = first.querySelector("summary");
        if (sum) sum.focus();
      }
    }
  });

  /* Close the mobile menu when a navigation link inside it is followed. */
  if (mobileMenu) {
    mobileMenu.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest("a") : null;
      if (a) mobileMenu.open = false;
    });
  }

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      try { navigator.serviceWorker.register("/sw.js").catch(function () {}); } catch (e) {}
    });
  }
})();
