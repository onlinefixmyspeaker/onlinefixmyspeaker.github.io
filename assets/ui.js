/* Small progressive enhancement: open the table of contents on desktop, keep it collapsed on mobile. */
(function () {
  "use strict";
  var desktop = window.matchMedia && window.matchMedia("(min-width: 1001px)").matches;
  var boxes = document.querySelectorAll("details.toc-box");
  for (var i = 0; i < boxes.length; i++) boxes[i].open = !!desktop;
})();
