/* Small progressive enhancement: open the table of contents on desktop, keep it collapsed on mobile; register the offline service worker. */
(function () {
  "use strict";
  var desktop = window.matchMedia && window.matchMedia("(min-width: 1001px)").matches;
  var boxes = document.querySelectorAll("details.toc-box");
  for (var i = 0; i < boxes.length; i++) boxes[i].open = !!desktop;

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      try { navigator.serviceWorker.register("/sw.js").catch(function () {}); } catch (e) {}
    });
  }
})();
