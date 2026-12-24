/* Online Fix My Speaker — offline service worker.
   Pages: network-first so updates show immediately, cached copy as offline fallback.
   Static assets: cache-first (versioned cache name changes on every build). */
const VERSION = "c8ee7a757d";
const CACHE = "ofms-" + VERSION;
const CORE = [
  "/",
  "/water-eject-sound/",
  "/speaker-dust-cleaner/",
  "/deep-clean/",
  "/call-speaker-cleaner/",
  "/speaker-test/",
  "/tools/",
  "/mic-test/",
  "/tone-generator/",
  "/vibration-test/",
  "/screen-resolution-checker/",
  "/dead-pixel-test/",
  "/keyboard-tester/",
  "/mouse-test/",
  "/webcam-test/",
  "/bass-test/",
  "/stereo-test/",
  "/headphone-test/",
  "/decibel-meter/",
  "/hearing-test/",
  "/touchscreen-test/",
  "/gamepad-test/",
  "/mouse-dpi-calculator/",
  "/mouse-polling-rate-test/",
  "/speaker-sweep-test/",
  "/refresh-rate-test/",
  "/monitor-color-test/",
  "/backlight-bleed-test/",
  "/ppi-calculator/",
  "/aspect-ratio-calculator/",
  "/white-noise-generator/",
  "/voice-recorder/",
  "/cps-test/",
  "/spacebar-counter/",
  "/sensor-test/",
  "/what-is-my-browser/",
  "/before-a-call/",
  "/phone-audio-check/",
  "/pc-audio-check/",
  "/new-monitor-check/",
  "/how-to-enable-microphone-permission/",
  "/mic-sounds-muffled-or-quiet/",
  "/test-mic-before-online-class/",
  "/how-to-check-monitor-before-buying/",
  "/keyboard-not-typing/",
  "/mouse-double-clicking-fix/",
  "/webcam-black-screen-fix/",
  "/touchscreen-not-responding/",
  "/bluetooth-speaker-muffled/",
  "/laptop-speaker-muffled-windows/",
  "/headphones-one-side-not-working/",
  "/speaker-rattling-frequency/",
  "/fix-my-speaker-iphone/",
  "/fix-my-speaker-android/",
  "/does-fix-my-speaker-work/",
  "/how-to-get-water-out-of-phone-speaker/",
  "/speaker-muffled-after-water/",
  "/guides/",
  "/about/",
  "/methodology/",
  "/contact/",
  "/privacy/",
  "/terms/",
  "/disclaimer/",
  "/404.html",
  "/manifest.webmanifest",
  "/assets/styles.css",
  "/assets/tool.js",
  "/assets/test-only.js",
  "/assets/ui.js",
  "/assets/consent.js",
  "/assets/mic-test.js",
  "/assets/tone-generator.js",
  "/assets/vibration-test.js",
  "/assets/screen-info.js",
  "/assets/pixel-test.js",
  "/assets/keyboard-test.js",
  "/assets/mouse-test.js",
  "/assets/webcam-test.js",
  "/assets/bass-test.js",
  "/assets/stereo-test.js",
  "/assets/headphone-test.js",
  "/assets/decibel-meter.js",
  "/assets/hearing-test.js",
  "/assets/touch-test.js",
  "/assets/gamepad-test.js",
  "/assets/edpi-calc.js",
  "/assets/polling-test.js",
  "/assets/sweep-test.js",
  "/assets/refresh-test.js",
  "/assets/monitor-color.js",
  "/assets/backlight-test.js",
  "/assets/ppi-calc.js",
  "/assets/aspect-calc.js",
  "/assets/noise-generator.js",
  "/assets/voice-recorder.js",
  "/assets/cps-test.js",
  "/assets/spacebar-counter.js",
  "/assets/sensor-test.js",
  "/assets/browser-info.js",
  "/assets/img/favicon.svg",
  "/assets/img/icon-192.png",
  "/assets/img/icon-512.png",
  "/assets/fonts/instrument-sans-var.woff2",
  "/assets/fonts/instrument-serif-regular.woff2",
  "/assets/fonts/instrument-serif-italic.woff2"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await Promise.allSettled(CORE.map((url) => cache.add(new Request(url, { cache: "reload" }))));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys.filter((k) => k.startsWith("ofms-") && k !== CACHE).map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) cache.put(req, fresh.clone());
        return fresh;
      } catch (err) {
        return (
          (await cache.match(req, { ignoreSearch: true })) ||
          (await cache.match(url.pathname.endsWith("/") ? url.pathname : url.pathname + "/")) ||
          (await cache.match("/")) ||
          Response.error()
        );
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const fresh = await fetch(req);
      if (fresh && fresh.ok && (url.pathname.startsWith("/assets/") || url.pathname === "/manifest.webmanifest")) {
        cache.put(req, fresh.clone());
      }
      return fresh;
    } catch (err) {
      return Response.error();
    }
  })());
});
