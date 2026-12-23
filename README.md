# Online Fix My Speaker

> Free, browser-based speaker first-aid tool: guided water-eject, dust, deep-clean and call-speaker sound cycles, a built-in speaker test, and honest limits. Sound is synthesized locally in your browser — no app, no signup, no microphone access, no audio uploads.

## Live tool

- Homepage / tool: https://onlinefixmyspeaker.github.io/
- Speaker test: https://onlinefixmyspeaker.github.io/#speaker-test
- FAQ: https://onlinefixmyspeaker.github.io/#faq

## What is on this page

- **Water Eject** — pulsed 165 Hz low tone, 60 seconds, to help move light water droplets at the speaker grille.
- **Dust Clean** — gentle 200–1,200 Hz sweep, 45 seconds, to loosen light dust and lint.
- **Deep Clean** — alternating water-eject pulses and dust sweeps, 90 seconds.
- **Call Speaker** — gentle 300–600 Hz sweep, 45 seconds, for phones whose earpiece is also a stereo speaker.
- Both / Left / Right speaker targeting, volume control, pause/resume/stop, progress ring, result panel and next-step suggestion.
- Built-in test tone (left, both, right) and a system voice test to check clarity after cleaning.
- Explicit error states if Web Audio cannot start; preferences saved locally in the browser.

## What it cannot fix

This is a first-aid step, not a repair service. It cannot repair a blown driver, torn diaphragm or corrosion, dry liquid deep inside the phone, clean a charging port, or fix microphone/Bluetooth/software faults. Salt or chlorinated water needs manufacturer-guided rinsing and often professional service. Do not charge a wet phone.

## Privacy & performance

- Zero third-party requests; no analytics at this stage.
- No microphone access, no uploads, no MP3 downloads.
- Sound is generated locally with the Web Audio API; the page is a single self-contained HTML file.

## Repo layout

```
index.html          Homepage + tool + speaker test + FAQ (self-contained)
404.html            Branded 404 page
robots.txt          Crawl rules + sitemap URL
sitemap.xml         XML sitemap
llms.txt            Plain-language summary for AI search tools
og/fix-my-speaker.png  Social share image (1200×630)
.nojekyll           Tell GitHub Pages to skip Jekyll processing
```

## Local preview

No build step is required:

```bash
python -m http.server 8080
# open http://localhost:8080/
```

## Hosting

GitHub Pages root site: repo must be named `onlinefixmyspeaker.github.io`, Pages source = Deploy from a branch → `main` → `/ (root)`. The live site is separate from this code page: https://onlinefixmyspeaker.github.io/

## Status / before public promotion

This is the first deployable build (homepage + tool). Before a full public launch we still need:

- real author/reviewer identity (name, bio, photo, links) and an About/Methodology page;
- a working contact form (Formspree/Web3Forms) and monitored email;
- Privacy Policy, Terms and Disclaimer pages;
- 9 planned guide/tool pages from the content plan (water eject, dust cleaner, call speaker, iPhone, Android, honest “does it work” study, etc.);
- original device-test data, citations and analytics events.

## Licence

No open-source licence has been added yet; all rights are reserved by default. Recommended: MIT for code and “all rights reserved” for written content and test data.

## Disclaimer

Educational first-aid guidance only; not a repair service. Effectiveness depends on the device and where liquid or dust is located. Always follow your phone manufacturer’s liquid-damage instructions.
