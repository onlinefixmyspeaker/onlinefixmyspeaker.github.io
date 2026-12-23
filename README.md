# Online Fix My Speaker

**Live site (after GitHub Pages is enabled): https://onlinefixmyspeaker.github.io/**

![Online Fix My Speaker](og/fix-my-speaker.png)

A free, independent, ad-free speaker first-aid tool and guide library: guided water-eject, dust, deep-clean and call-speaker sound cycles, a built-in speaker test, and honest limits. Sound is synthesized locally in your browser with the Web Audio API — no app, no signup, no microphone access, no audio uploads, no ads. We use Google Analytics 4 (G-4DH3CKL335) to count visits. The pages also carry the Google Search Console verification meta tag.

**Interface:** light editorial utility design — warm paper background, self-hosted **Instrument Serif** headlines + **Instrument Sans** UI, flat borders, one blue accent, no gradients/glass/blur. Every tool page opens with the **tool centered first**, followed below by the **H1, subtitle and trust/data pills**, then the guide content. Shared design language across all 18 pages: sticky desktop TOC / collapsed mobile TOC, responsive down to 320px.

## What is on the site (18 pages)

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
- **Offline PWA:** installable web app manifest + service worker precaching all pages and assets; the full tool works offline after the first visit
- Both / Left / Right speaker targeting via explicit **ChannelMerger hard L/R channel routing** (Left sends only the left channel, Right only the right channel), volume slider with conservative ceiling, pause/resume/stop, progress ring, audio-side scheduled stop. The UI notes that phones/OS which mix stereo to mono may still play both physical speakers — no browser tool can override that hardware mixing.
- Result panel with Test left / Test right / Test both and a suggested next mode
- Speaker test page and inline test section: 1 kHz → 500 Hz → 300 Hz tones per side + system voice test
- Explicit error messages if Web Audio cannot start; settings (side, volume, vibration) stored only in localStorage
- No microphone access, no MP3 downloads; the only third-party requests are the Google Analytics 4 tag (G-4DH3CKL335) on every page including 404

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
404.html
assets/styles.css          Shared light editorial utility theme
assets/fonts/instrument-sans-var.woff2     Self-hosted Instrument Sans variable (no external requests)
assets/fonts/instrument-serif-regular.woff2  Self-hosted Instrument Serif
assets/fonts/instrument-serif-italic.woff2   Self-hosted Instrument Serif italic
assets/tool.js             Cleaning tool + inline test logic (Web Audio API)
assets/test-only.js        Speaker-test-only page logic
assets/ui.js               Opens TOC on desktop / keeps it collapsed on mobile
assets/img/favicon.svg     Favicon
assets/img/logo-512.png    Organization logo for schema
og/fix-my-speaker.png      1200×630 social image
robots.txt  sitemap.xml  llms.txt  .nojekyll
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
- [ ] Enable Pages and submit `https://onlinefixmyspeaker.github.io/sitemap.xml` in Search Console (URL-prefix property).

## Privacy & safety

- No ads, no microphone access, no audio uploads, no account. Google Analytics 4 (G-4DH3CKL335) loads on every page and sets Google’s `_ga` cookies — see the Privacy Policy for details and opt-out links.
- Educational first-aid guidance only; not a repair service. Sound cycles may help with light fresh water or loose dust at a speaker grille and cannot repair hardware, corrosion or liquid deep inside a device. Follow manufacturer guidance for your exact model (sources are linked in the guides).

## Licence

MIT for the source code (see `LICENSE`); written guides, copy and original visuals remain © 2026 Online Fix My Speaker contributors, all rights reserved. Not affiliated with Apple, Samsung, Google or any phone manufacturer.
