# PY Calculator v1.1.0 — Installable Offline Calculator

PY Calculator can now be installed as a standalone web application and used offline after its files have downloaded and passed verification. The production calculator displays **v1.1** at [pymaths.co.uk/calculator.html](https://pymaths.co.uk/calculator.html).

## Included

- One shared calculator codebase for the normal website and installed application.
- Dedicated PY Calculator branding, standard/maskable icons and Apple touch icons.
- Compact optional installation controls, native browser prompts where available and manual Safari/Android/Windows instructions.
- Standalone navigation removal, mobile safe-area styling, responsive auto-fit, Classroom view and full-screen support where available.
- Verified offline Calculate, single-variable Statistics, two-variable Statistics/regression and Function Tables.
- All existing scientific mathematics, exact-value handling, variables, Ans, history, settings and independently stored datasets.
- Direct **FORMAT / F3** cycling through distinct applicable answer formats. **SHIFT + FORMAT / Shift+F3** opens the complete chooser. Exact, decimal, mixed and recurring forms are prioritised; unavailable/identical views are skipped. Formatting never reduces internal precision or changes NORM/FIX/SCI preferences.
- Clear offline readiness, incomplete-download retry and nonintrusive update notification. Updates wait for all calculator windows to close rather than interrupting a calculation.

## Cache, identity and data conventions

Application identity `/calculator.html`, start URL `/calculator.html?app=1` and scope `/calculator` are stable. The scope includes Cloudflare's canonical `/calculator` alias, but request interception accepts only the exact calculator aliases and verified runtime assets. No Worksheets, Games, Exams, examination PDFs or question-bank caching was introduced.

Each offline release is identified by its complete asset/worker SHA-256 fingerprint. All assets are length/hash verified before activation; incomplete and mismatched releases are rejected. The cache-family `v1` identifies the existing cache protocol, not the displayed app version, and is retained for safe cleanup of older calculator caches. Manifest `version: 1.1.0` is application metadata; it is not a new installation identity or the browser's update mechanism.

Existing same-origin saved variables, exact Ans, history, display/angle settings, statistics/regression data and table definitions retain their existing storage keys and codecs. Nothing is sent to a server. Storage in a different browser, origin or installed-app container may be separate.

## Installation

1. Open [PY Calculator](https://pymaths.co.uk/calculator.html) online.
2. Choose **Install App** and use the native installation option if offered.
3. iPhone/iPad: open in Safari, choose Share → Add to Home Screen, enable Open as Web App if shown, then Add.
4. Android Chrome: use Install App or the browser menu → Install app / Add to Home screen.
5. Windows Chrome/Edge: use Install App or the address-bar/browser-menu installation option.
6. Open the installed app online once, check saved data and wait for **Ready offline** before disconnecting.

Installation availability and verified offline readiness are separate. If an update is offered, finish work, close every calculator tab/app window and reopen. Do not clear site data to apply an update.

## Verification and limitations

The final unit suite passes 231 tests. Stages A–C cover Chrome, Edge, Firefox and the Windows WebKit test port, persistent-profile offline browser restarts, every calculator mode, saved-data preservation, multiple-window updates, corrupt/interrupted downloads, recovery, service isolation, touch/keyboard controls and responsive layouts. Production-origin results and the deployment/commit identifiers are appended to the formal GitHub release after successful live verification.

Physical iPhone/iPad Safari and Android installation, OS launch/uninstall behaviour, physical safe areas/software keyboards and screen-reader verification remain outstanding. Headless browser, viewport, touch and standalone emulation are not physical-device certification. Browser storage can be evicted or cleared; private browsing may prevent installation or persistent storage. Existing mathematical, computational, recurring-decimal and factorisation limits remain unchanged.

No new mathematical functions are included. PY Exams v1.2, Worksheets, Games, original PDFs, main, GitHub Pages, DNS and R2 storage are preserved. Previous tags/releases and Cloudflare rollback deployments remain available.
