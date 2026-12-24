# Online Fix My Speaker

**Live site (after GitHub Pages is enabled): https://onlinefixmyspeaker.github.io/**

![Online Fix My Speaker](og/fix-my-speaker.png)

A free, independent speaker first-aid tool and device-check suite: guided water-eject, dust, deep-clean and call-speaker sound cycles, a built-in speaker test, plus 29 browser tools covering audio, display, input/gaming, sensors, browser info and webcam — with honest limits, 4 situation checklists (before a call, phone audio, PC audio, new monitor) and 12 troubleshooting guides. Audio and video are processed locally in your browser (Web Audio API + MediaDevices) — no app, no signup, no uploads. The speaker tools never touch your microphone; the optional Mic Test, Decibel Meter, Voice Recorder and Webcam Test ask permission only when you start them. Google Analytics 4 (G-4DH3CKL335) loads **only after you press “Accept analytics”** in the cookie notice; you can change your choice any time with **Cookie settings** in the footer. No ads currently run — future third-party advertising will be disclosed in the Privacy Policy and cookie notice before it launches. Pages carry the Google Search Console verification meta tag and an IndexNow key file (`7c4e9a2b6d8f1c3e5a7b9d2f4c6e8a1b.txt`) for Bing/Yandex/Seznam/Naver/Yep automatic URL submission.

**Interface:** light editorial utility design — warm paper background, self-hosted **Instrument Serif** headlines + **Instrument Sans** UI, flat borders, one blue accent, no gradients/glass/blur. Every tool page opens with the **tool centered first**, followed below by the **H1, subtitle and trust/data pills**, then the guide content. Shared design language across all 64 pages: sticky desktop TOC / collapsed mobile TOC, responsive down to 320px.

**Navigation:** two grouped header dropdowns — **Speaker Fix** (cleaning tool, water eject, dust, deep clean, call speaker, speaker test, iPhone, Android) and **Device Tests** (mega-panel: Audio & mic, Display & camera, Input & system + “Browse all 29 device tools”), then Guides, About and the ink **Open cleaning tool →** CTA. Mobile menu uses grouped 2-column link grids. The footer is a rounded ink card with brand/mission/trust chips, a blue CTA, five balanced link columns (6 links each: Speaker fix, Audio tests, Device tests, Fix by device, Project) and a slim legal bar. The home page body shows three tool-card rows covering all 29 device tools (rows: wave 1, wave 2, wave 3+4) and a four-card quick-checklists strip (row 1: Mic, Tone, Vibration, Screen Resolution, Dead Pixel, Keyboard, Mouse, Webcam + All tools; row 2: Bass, Stereo, Headphone, Decibel, Hearing, Touchscreen, Gamepad, Mouse DPI & eDPI, Polling Rate; row 3: Speaker Sweep, Refresh Rate, Monitor Color, Backlight Bleed, PPI Calculator, Aspect Ratio Calculator, White Noise, Voice Recorder, CPS Test, Spacebar Counter, Phone Sensor Test, What Is My Browser) + a compact **Quick checklists** strip for Before a Call, Phone Audio Check, PC Audio Check and New Monitor Check.

## What is on the site (64 pages)

**Tool pages (tool embedded and preset to the right mode)**
- `/` — Homepage + four-mode speaker cleaning tool + speaker test + FAQ
- `/water-eject-sound/` — 165 Hz pulsed water-eject guide, safety steps and limits
- `/speaker-dust-cleaner/` — 200–1,200 Hz sweep, dry-brush technique, dust vs water vs damage
- `/deep-clean/` — 90-second alternating cycle and when not to use it
- `/call-speaker-cleaner/` — quiet calls, receiver checks, stereo earpiece test
- `/speaker-test/` — Left/Both/Right test tones + system voice test (standalone diagnostic page)
- `/fix-my-speaker-iphone/` — Silent mode, Bluetooth/AirPlay, water, dust, Shortcut comparison, service red flags
- `/fix-my-speaker-android/` — Chrome steps, media/call volume, stereo tests, Samsung/Realme/Pixel notes
- `/how-to-get-water-out-of-phone-speaker/` — safe sequence, myths to avoid, charging-port boundary
- `/speaker-muffled-after-water/` — six ordered checks and repair red flags

**Device check tools (standalone consoles)**
- `/tools/` — hub linking every speaker, mic, display, keyboard, mouse and camera check
- `/mic-test/` — live input level (dBFS), peak hold, waveform, left/right channel readings, 5-second record & playback; audio stays in the tab
- `/tone-generator/` — 20 Hz–20,000 Hz oscillator (sine, square, triangle, sawtooth), exact Hz input, logarithmic slider, presets
- `/vibration-test/` — six Vibration API patterns; works on Android Chrome/Firefox, honestly disabled on iPhone and computers
- `/screen-resolution-checker/` — screen resolution, physical pixels, viewport, window, DPR, aspect ratio, colour depth, orientation, touch points, refresh-rate estimate, copy button
- `/dead-pixel-test/` — fullscreen white/black/RGB/gray test with click/arrow/scroll navigation and a 20-second stuck-pixel fixer in the preview
- `/keyboard-tester/` — 84-key on-screen map, tested/hold highlighting, rollover (max simultaneous keys) and ghosting checks
- `/mouse-test/` — left/right/middle/side button counters, scroll events, distance moved, double-click gap timing
- `/webcam-test/` — local camera preview, resolution & frame-rate readout, camera switcher, snapshot download
- `/bass-test/` — 20–200 Hz bass tone, nine presets (25–165 Hz), automatic 8-second 20 → 200 Hz sweep
- `/stereo-test/` — hard left/right, both (centre) and out-of-phase channel tests with 440 Hz / 1 kHz / 165 Hz tones
- `/headphone-test/` — left ear, right ear, centre, automatic 4-second left → right pan sweep and 40 Hz bass
- `/decibel-meter/` — uncalibrated sound-level estimate (dBFS + adjustable offset), peak, average, minimum; mic audio never recorded
- `/hearing-test/` — guided 1, 8, 10, 12, 14, 16, 18, 20 kHz self-check with heard/not-heard answers; not a medical test
- `/touchscreen-test/` — multi-touch drawing canvas, active/max touch counters, grid coverage map for dead zones and ghost touch
- `/gamepad-test/` — Gamepad API buttons, sticks/triggers, drift readout, mapping and 400 ms rumble test
- `/mouse-dpi-calculator/` — eDPI and cm/360° for Valorant, CS2, Overwatch 2 and Apex Legends
- `/mouse-polling-rate-test/` — 2.5-second raw pointer event polling-rate estimate (125–8000 Hz snapping)
- `/speaker-sweep-test/` — logarithmic 20 Hz → 20 kHz sweep (full, bass-to-mid, treble, sub-bass; 10–60 s) with live frequency and progress bar
- `/refresh-rate-test/` — 1.5 s rAF refresh-rate estimate with median frame interval, common-rate snapping and three-track moving-block motion test
- `/monitor-color-test/` — 8 fullscreen patterns (gray ramp/steps, RGB bars, single-channel ramps, shadow/highlight clipping) with fullscreen + Esc
- `/backlight-bleed-test/` — fullscreen black, dark gray, mid gray and white screens for bleed, IPS glow and clouding checks
- `/ppi-calculator/` — PPI, dot pitch, megapixels, aspect ratio and sharpness verdict with monitor presets
- `/aspect-ratio-calculator/` — simplified ratio, decimal, orientation and matching standard-size chips
- `/white-noise-generator/` — live white/pink/brown noise with volume slider and 5–60 minute sleep timer
- `/voice-recorder/` — local MediaRecorder voice recorder with timer, mic level, pause/resume, playback, download and delete (WebM/Ogg/M4A)
- `/cps-test/` — clicks-per-second test for 1/5/10/30 s with live count, rating, local best score
- `/spacebar-counter/` — SPACEBAR or touch pad press counter for 10/30/60 s with live CPS and local best
- `/sensor-test/` — phone accelerometer X/Y/Z, gyroscope rotation rate, tilt level bubble, roll/pitch and compass heading (DeviceOrientation/DeviceMotion; iOS permission supported; honest no-sensor message)
- `/what-is-my-browser/` — browser & version, rendering engine, OS, device type, screen, viewport, DPR, language, time zone, CPU threads, memory, touch points, cookies, DNT, colour scheme and user agent — local, copy-ready

**Situation checklists (high-intent landing pages)**
- `/before-a-call/` — 2-minute speaker, mic and webcam check before Zoom, Meet, Teams or a call
- `/phone-audio-check/` — phone speaker, mic and vibration tests with a symptom → fix table
- `/pc-audio-check/` — PC stereo, bass, headphones and mic checks + Windows/macOS settings
- `/new-monitor-check/` — 5 ordered tests for a new monitor before the return window closes

**Troubleshooting guides (12)**
- `/how-to-enable-microphone-permission/` — Chrome/Edge/Firefox/Safari/Android/iPhone + OS privacy
- `/mic-sounds-muffled-or-quiet/` — dBFS diagnosis, causes table, Windows/macOS/Android/iPhone fixes
- `/test-mic-before-online-class/` — 60-second pre-class routine + Zoom/Meet/Teams settings
- `/how-to-check-monitor-before-buying/` — PPI, panel types, refresh rate, ports, arrival test plan
- `/keyboard-not-typing/` — tester, connection table, accessibility filters, layout, cleaning, drivers
- `/mouse-double-clicking-fix/` — click-gap bounce test, settings, cleaning, replace
- `/webcam-black-screen-fix/` — shutter, busy camera, permissions, meeting apps, drivers
- `/touchscreen-not-responding/` — dead zone / ghost touch test, protector, charger, software
- `/bluetooth-speaker-muffled/` — dual volume, A2DP vs HFP call mode, water/dust, isolation
- `/laptop-speaker-muffled-windows/` — output, mixer, enhancements/spatial, audio service, drivers, dust
- `/headphones-one-side-not-working/` — mono/balance, plug/jack lint, cable, earbud mesh, pairing
- `/speaker-rattling-frequency/` — sweep to exact tone, isolate case/desk/driver, safe limits

**Guides & trust**
- `/guides/` — hub for every guide
- `/does-fix-my-speaker-work/` — honest evidence review (what is supported, what is not, how to judge one cycle)
- `/about/` — independence, principles, funding, who runs it
- `/methodology/` — frequencies, evidence rules, safety, corrections policy
- `/contact/` — support via public GitHub Issues (no fake form)
- `/privacy/`, `/terms/`, `/disclaimer/` — plain-language policies
- `404.html` — branded not-found page

## Tool features

- **Water Eject** — pulsed 165 Hz low tone, 60 seconds
- **Dust Clean** — gentle 200–1,200 Hz sweep, 45 seconds
- **Deep Clean** — alternating water/dust cycle, 90 seconds
- **Call Speaker** — gentle 300–600 Hz sweep, 45 seconds
- **Vibration assist** on supported Android devices (Vibration API): toggle chip, repeating pulse patterns per mode, stops on pause/stop; honest “not supported” state on iPhone/Safari
- **Fuller, louder output:** harmonic periodic wave + soft-clip WaveShaper limiter, 80% default tool volume, max 1.0, boosted test tones (offline Water Eject RMS 0.052 → 0.448; peak 0.106 → 0.759)
- **Download 30s WAV:** on-device render of the current mode and speaker side (44.1 kHz, 16-bit stereo, same harmonics/limiter) for offline playback — no upload
- **Offline PWA:** installable web app manifest + service worker precaching all 64 pages and assets (105 cache entries); the full site works offline after the first visit
- **29 device-check tools** under `/tools/`: Mic Test, Tone Generator, Vibration Test, Screen Resolution Checker, Dead Pixel Test, Keyboard Tester, Mouse Test, Webcam Test, Bass Test, Stereo Test, Headphone Test, Decibel Meter, Hearing Test, Touchscreen Test, Gamepad Tester, Mouse DPI & eDPI Calculator, Mouse Polling Rate Test, Speaker Sweep Test, Refresh Rate Test, Monitor Color Test, Backlight Bleed Test, PPI Calculator, Aspect Ratio Calculator, White Noise Generator, Online Voice Recorder, CPS Test, Spacebar Counter, Phone Sensor Test and What Is My Browser — each with its own article, FAQ, JSON-LD (SoftwareApplication + FAQPage + HowTo), related cards and mobile layout; plus 4 situation checklists with FAQ + HowTo schema
- Both / Left / Right speaker targeting via explicit **ChannelMerger hard L/R channel routing** (Left sends only the left channel, Right only the right channel), volume slider with conservative ceiling, pause/resume/stop, progress ring, audio-side scheduled stop. The UI notes that phones/OS which mix stereo to mono may still play both physical speakers — no browser tool can override that hardware mixing.
- Result panel with Test left / Test right / Test both and a suggested next mode
- Speaker test page and inline test section: 1 kHz → 500 Hz → 300 Hz tones per side + system voice test
- Explicit error messages if Web Audio cannot start; settings (side, volume, vibration) stored only in localStorage
- Speaker/display/input tools never request microphone or camera access; the Mic Test, Decibel Meter, Voice Recorder and Webcam Test ask permission only when started and process locally. No uploads, no MP3 downloads. No ads currently run; future ad partners will be disclosed in the Privacy Policy and cookie notice before launch. The only third-party requests today are consent-gated Google Analytics 4 (only after “Accept analytics”); declining loads no analytics at all
- Cookie consent banner (`assets/consent.js`) + footer **Cookie settings** button; consent choice stored in `localStorage` (`ofms-consent`); IndexNow key file + `.github/workflows/indexnow.yml` auto-submit on push

## Repo layout

```
index.html                 Homepage + tool + test + FAQ
water-eject-sound/         Tool + guide pages (one folder per URL with index.html)
speaker-dust-cleaner/
deep-clean/
call-speaker-cleaner/
speaker-test/
fix-my-speaker-iphone/
fix-my-speaker-android/
how-to-get-water-out-of-phone-speaker/
speaker-muffled-after-water/
does-fix-my-speaker-work/
guides/  about/  methodology/  contact/  privacy/  terms/  disclaimer/
tools/  mic-test/  tone-generator/  vibration-test/  screen-resolution-checker/
dead-pixel-test/  keyboard-tester/  mouse-test/  webcam-test/
bass-test/  stereo-test/  headphone-test/  decibel-meter/  hearing-test/
touchscreen-test/  gamepad-test/  mouse-dpi-calculator/  mouse-polling-rate-test/
speaker-sweep-test/  refresh-rate-test/  monitor-color-test/  backlight-bleed-test/
ppi-calculator/  aspect-ratio-calculator/  white-noise-generator/  voice-recorder/
cps-test/  spacebar-counter/  sensor-test/  what-is-my-browser/
before-a-call/  phone-audio-check/  pc-audio-check/  new-monitor-check/
how-to-enable-microphone-permission/  mic-sounds-muffled-or-quiet/  test-mic-before-online-class/
how-to-check-monitor-before-buying/  keyboard-not-typing/  mouse-double-clicking-fix/
webcam-black-screen-fix/  touchscreen-not-responding/  bluetooth-speaker-muffled/
laptop-speaker-muffled-windows/  headphones-one-side-not-working/  speaker-rattling-frequency/
404.html
assets/styles.css          Shared light editorial utility theme
assets/fonts/instrument-sans-var.woff2     Self-hosted Instrument Sans variable (no external requests)
assets/fonts/instrument-serif-regular.woff2  Self-hosted Instrument Serif
assets/fonts/instrument-serif-italic.woff2   Self-hosted Instrument Serif italic
assets/tool.js             Cleaning tool + inline test logic (Web Audio API)
assets/test-only.js        Speaker-test-only page logic
assets/mic-test.js         Mic test: level meter, waveform, channels, MediaRecorder playback
assets/tone-generator.js   Tone generator: Web Audio oscillator + gain envelope
assets/vibration-test.js   Vibration API test patterns + support detection
assets/screen-info.js      Screen resolution / display info + refresh-rate estimate
assets/pixel-test.js       Dead pixel fullscreen overlay + stuck-pixel fixer
assets/keyboard-test.js    Keyboard map, tested keys, rollover tracking
assets/mouse-test.js       Mouse button / scroll / movement / double-click test
assets/webcam-test.js      Webcam preview, device switch, snapshot
assets/bass-test.js        Bass tone, presets and automatic 20 → 200 Hz sweep
assets/stereo-test.js      Hard L/R channel routing, centre and out-of-phase tests
assets/headphone-test.js   Left/right ear, centre, equal-power pan sweep and 40 Hz bass
assets/decibel-meter.js    Mic dBFS meter with offset, peak/average/minimum
assets/hearing-test.js     Guided 1–20 kHz tone self-check
assets/touch-test.js       Multi-touch canvas, counters and grid coverage
assets/gamepad-test.js     Gamepad API polling, drift readout and rumble
assets/edpi-calc.js        eDPI and cm/360° calculator
assets/polling-test.js     Raw pointer event polling-rate estimate
assets/sweep-test.js       Logarithmic frequency sweep with live readout and progress
assets/refresh-test.js     rAF refresh-rate measurement + moving-block motion test
assets/monitor-color.js    Fullscreen colour/banding test patterns
assets/backlight-test.js   Fullscreen black/white uniformity screens
assets/ppi-calc.js         PPI, dot pitch and megapixel calculator
assets/aspect-calc.js      Aspect ratio and matching-size calculator
assets/noise-generator.js  White/pink/brown noise generator with sleep timer
assets/voice-recorder.js   MediaRecorder voice recorder with pause, playback and download
assets/cps-test.js         Clicks-per-second test with local best score
assets/spacebar-counter.js Spacebar/touch press counter with local best score
assets/sensor-test.js      Phone accelerometer/gyroscope/tilt/compass test
assets/browser-info.js     Browser/OS/device info detection + copy summary
assets/consent.js          Cookie consent banner; loads Google Analytics 4 only after “Accept analytics”; clears _ga cookies on decline
assets/ui.js               Opens TOC on desktop / keeps it collapsed on mobile; header dropdowns; registers service worker
7c4e9a2b6d8f1c3e5a7b9d2f4c6e8a1b.txt  IndexNow key file (Bing/Yandex/Seznam/Naver/Yep)
.github/workflows/indexnow.yml        Auto-submits all sitemap URLs to IndexNow after each push to main
assets/img/favicon.svg     Favicon
assets/img/logo-512.png    Organization logo for schema
og/fix-my-speaker.png      1200×630 social image
robots.txt  sitemap.xml  sitemap_index.xml  llms.txt  .nojekyll
.github/ISSUE_TEMPLATE/    Bug report, content correction, feature/question templates
LICENSE                    MIT (code only; written content all rights reserved)
```

No build step is required to host the repo. The HTML is generated from `site-src/` in the parent workspace (outside this repo) for maintainability; edit the generated files directly if you prefer.

## Local preview

```bash
python -m http.server 8766
# open http://localhost:8766/
```

Use the local server, not `file://`, because pages reference root-relative `/assets/` paths.

## Hosting

Repo must be named `onlinefixmyspeaker.github.io` under the `onlinefixmyspeaker` account/org. Repo → **Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save**. Live site: https://onlinefixmyspeaker.github.io/

## Before public launch

- [ ] Enable **Issues** in repo Settings so Contact page links and issue templates work.
- [ ] Test the tool on a real iPhone (Safari) and Android phone (Chrome) over mobile data.
- [ ] Review all pages once; confirm you are happy with the “By Online Fix My Speaker” editorial attribution (no fake person or credentials were invented).
- [ ] Optional: add a real named author/reviewer with genuine background later.
- [ ] Submit `https://onlinefixmyspeaker.github.io/sitemap_index.xml` (or `sitemap.xml`) in Search Console (URL-prefix property) and request indexing for the home page.

## Privacy & safety

- No microphone access without permission, no audio uploads, no account. No ads currently run; if third-party ads are added later (e.g. AdSense, Adsterra, Media.net), the Privacy Policy and cookie notice will name the partners and choices before launch. Google Analytics 4 (G-4DH3CKL335) loads only after “Accept analytics” and then sets Google’s `_ga` cookies — withdraw any time via Cookie settings in the footer.
- Educational first-aid guidance only; not a repair service. Sound cycles may help with light fresh water or loose dust at a speaker grille and cannot repair hardware, corrosion or liquid deep inside a device. Follow manufacturer guidance for your exact model (sources are linked in the guides).

## Licence

MIT for the source code (see `LICENSE`); written guides, copy and original visuals remain © 2026 Online Fix My Speaker contributors, all rights reserved. Not affiliated with Apple, Samsung, Google or any phone manufacturer.
