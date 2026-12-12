# PY Calculator v1.1 Stage B — app branding and installation review

This records the initial Stage B snapshot. The subsequent [FORMAT cycling update](calculator-v1.1-format-cycling.md) documents the current preview, controller/help changes, latest asset fingerprint and focused verification.

12 December 2026. Review deployment only. Branch: `codex/calculator-v1.1`; base remains `8272b52e47c5bdee00e6af6e63d52338cb05aa26`. The screen still displays **v1.0**. No commit, push or production publication was performed.

- [Stage B staging](https://calculator-v1-1-stage-b.pymaths-staging.pages.dev/calculator.html)
- [Immutable review deployment](https://304debcb.pymaths-staging.pages.dev/calculator.html)
- Local screenshot gallery: `tmp/py-calculator/v1.1-stage-b/review.html`.
- [Verified offline asset inventory](calculator-v1.1-stage-b-assets.json)

## Delivered

An editable SVG app icon follows the PY Maths teal/gold palette and the calculator's charcoal body, pale LCD and raised circular keys. The manifest names the application **PY Calculator**, with a charcoal theme and pale green launch background. Opaque PNGs are provided at 192/512 pixels for standard icons, 192/512 for maskable icons, and 152/167/180 for Apple touch icons. The maskable artwork is inset inside the central safe circle; its background fills the canvas. `tools/calculator-pwa/icons.cjs` reproduces the raster sizes from `assets/calculator-app-icon.svg` using the existing development browser, without a runtime image dependency.

The footer has a compact **Install App** control. It opens instructions without an unsolicited prompt. If the browser supplies `beforeinstallprompt`, a second explicit user action opens the browser's real installation prompt. Dismissal does not trigger another prompt. `appinstalled` hides the control for that session; standalone launches hide it too. The instructions cover Safari on iPhone/iPad, Android Chrome and Windows Chrome/Edge, with browser-tab use as a fallback. A browser that never provides an install event still has the manual instructions.

**Ready offline** appears only after Stage A's worker reports that its complete, hash-verified release is available. Installation eligibility or acceptance is not treated as offline readiness. An incomplete download is identified separately, with a **Retry offline download** action. Recovery re-registers if the browser discarded the failed initial registration; it does not clear saved data or unregister an active worker.

Standalone display-mode detection and the Safari `navigator.standalone` signal hide the normal website navigation and home link, reclaiming space for the unchanged calculator. Safe-area padding, `viewport-fit=cover`, orientation/resize handling, Classroom view and full-screen controls remain supported. All 44 keys retain their positions and circular shapes. The same HTML, maths modules and saved-data codecs power browser and installed views.

## Updates and data preservation

An **Update available** notice appears when a complete replacement worker is waiting. It tells the user to finish work, close every calculator tab/app window, then reopen. No automatic reload, `skipWaiting`, `clients.claim`, active expression replacement or local-storage clearing was added. Reloading one window while another remains open is deliberately insufficient to force activation. Variables, Ans, calculation history, settings, statistics/regression datasets and function definitions retain their existing storage formats.

Stage A's SHA-256/length verification, atomic cache completion, failed-download cleanup, fail-closed recovery, own-prefix-only cache cleanup and strict request allowlist remain in place. Worker scope remains **`/calculator`**, because Cloudflare redirects `/calculator.html` to `/calculator`. Navigation interception still accepts only those two exact aliases; the scope prefix is not permission to cache other site content.

## Final asset verification

| Item | Result |
| --- | --- |
| Offline runtime assets | 34 |
| Verified offline payload | 781,672 bytes, approximately 763.4 KiB |
| Completion marker | 78 bytes, separate from payload |
| Offline release fingerprint | `f8c344991556e164f744838b9cf1071521fcbe6ac2544d89fed955a0ddeb4998` |
| Staging bundle | 86 files, 8,323,468 bytes; no examination PDFs |
| Public staging asset hashes | 83 / 83 matched the final build |
| Existing production public assets | 70 / 70 unchanged |
| Production deployment | Still `73089cc4-8084-4737-b2b9-c010dfe8ce9a` |
| Calculator engine, state codecs and original casing CSS | Unchanged |
| Main / production checkpoint | Unchanged |

The question index and PDF manifest hashes, 3,116 questions, 9,348 individual PDF references, 9,755 R2 objects and existing PDF-delivery worker are unchanged. No R2 content, bindings, DNS records, GitHub Pages settings or hosting plans were changed.

## Tests and evidence

| Check | Result and scope |
| --- | --- |
| Focused Node integrity tests | 7 passed: manifest/icon dimensions, strict asset inventory, deterministic builds, interrupted/mismatched installs, cache isolation, eviction recovery and existing R2 recovery paths |
| Chrome 158.0.8127.108 app browser suite | Passed |
| Edge 159.0.4402.55 app browser suite | Passed |
| Firefox 153.0 app browser suite | Passed |
| WebKit 26.5 app browser suite | Passed |
| Standalone layouts | 24 checks across the four browser runs: 1920×968, 1366×624, 820×1180, 1180×820, 390×744 and 844×390; no horizontal overflow, all 44 keys circular, desktop/tablet fit checks passed |
| Installation UI | Manual instructions, simulated prompt dismissal and installed-event handling, installed-event hiding, keyboard isolation, dialog scrolling/focus restoration and return focus passed |
| Update notice | Appears for a waiting verified worker; an active expression and stored data remain unchanged while the user continues calculating |
| Actual Stage A → Stage B upgrade | Verified complete-release activation after window closure; display settings, session/variables/Ans/history, function tables and both statistical datasets retained byte-for-byte |
| Retry test | A deliberately failed first cache install is identified; explicit retry reaches verified readiness without losing an active `6×7` expression, which still evaluates to 42 |
| Full calculator-only PWA regression in Chrome | Offline reload, exact arithmetic, variables/history, single-variable statistics, regression, function tables, reconnect, failed/mismatched/interrupted downloads, waiting activation, data preservation, unrelated-cache preservation and eviction/repair passed |
| Real final staging | Hash-verified readiness in Chromium, Firefox and WebKit; Chrome also passed offline reload, memory/Table/reconnect and other-site isolation |
| Chrome persistent test profile | No manifest errors or installability errors; no OS app installed |
| Mathematical evidence | Existing Stage A/v1.0 mathematical evidence reused; engine bytes unchanged, no unnecessary full mathematical rerun |

Browser screenshots and JSON results are under `tmp/py-calculator/v1.1-stage-b/`. The durable focused tests are `tests/calculator-app.browser.cjs`, `tests/calculator-app-retry.browser.cjs` and `tests/calculator-pwa.test.cjs`; Stage A's full offline browser regression remains available. The fake install events test our event handling, not a browser/OS installation dialog.

Real staging cache-readiness timings are spot observations, not performance benchmarks. See `tmp/py-calculator/v1.1-stage-b/staging-pwa.json` for measured final-run values.

## Issues found and corrected

1. WebKit touch-style clicks did not reliably focus the button before opening instructions. Dialog dismissal now explicitly returns focus to the invoking install/update control.
2. Initially focusing the last dialog button scrolled a long instruction panel past its heading. The heading now receives initial accessible focus and the panel starts at the top.
3. After a failed first installation, Chrome can discard the inactive registration. Retrying only `registration.update()` was insufficient. Retry now registers again when no active/installing worker remains, without removing an existing working release.

## Remaining limitations / physical checks

- **No physical iPhone, iPad or Android testing and no OS-level installation were performed.** WebKit is a browser engine test, not physical Safari. Touch and standalone signals were emulated; safe-area values, OS icons, launch screens, keyboard overlays and rotation should be checked on the actual devices.
- Windows Chrome and Edge were exercised headlessly; real Windows installation/uninstallation and OS shortcuts remain a manual check.
- Browser and installed-app storage can be separate, particularly on Apple devices. The app instructs users to open the installed version online, verify their data and wait for Ready offline. Automatic cross-container transfer is not claimed.
- Browsers may withhold installation eligibility, lack `beforeinstallprompt`, or clear best-effort storage. A successful installation does not guarantee permanent offline retention. Interrupted first downloads cannot provide offline operation until retry succeeds.
- An update intentionally waits for all calculator windows to close. Finish an unsaved expression before closing; no new active-expression persistence was introduced.
- Full-screen support varies, particularly on Apple devices; Classroom view remains available. Existing phone behaviour permits vertical scrolling to retain usable keys rather than shrinking them excessively.
- Physical screen-reader verification remains outstanding. Native dialogs, labelled controls, live status and focus restoration were tested programmatically.
- Installed applications on the staging origin are separate from future production installations. Stage B is not a production PWA rollout.

## Installation references

Instructions follow [Apple's Safari web-app guidance](https://support.apple.com/guide/iphone/iphea86e5236/ios). Native prompt handling follows [MDN's beforeinstallprompt documentation](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event), which identifies limited browser support. The existing [Stage A review](calculator-v1.1-stage-a.md) documents worker scope, lifecycle and storage limitations in detail.

## Review steps

1. Open the Stage B URL and wait for **Ready offline**.
2. Open **Install App**; use the native option if offered, or the relevant manual instructions.
3. Launch from the installed icon online once; confirm the website navigation is hidden, the calculator is usable and Ready offline is displayed.
4. Check saved data in the app, then disconnect and reload. Try Calculate, Statistics and Table.
5. Reconnect normally. If an update is offered, continue calculating, then finish work and close all calculator windows before reopening.

No production approval or final v1.1 release is implied by this staging review.
