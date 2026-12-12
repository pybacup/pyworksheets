# PY Calculator v1.1 Stage C — final PWA audit

12 December 2026. Branch `codex/calculator-v1.1`, based on production checkpoint `8272b52e47c5bdee00e6af6e63d52338cb05aa26`. Screen label remains **v1.0**. No commit, push, production publication or infrastructure change.

- [Stage C review website](https://calculator-v1-1-stage-c.pymaths-staging.pages.dev/calculator.html)
- [Immutable review deployment](https://9d2f4b06.pymaths-staging.pages.dev/calculator.html)
- [Verified runtime asset inventory](calculator-v1.1-stage-c-assets.json)
- Local compatibility/screenshot review: `tmp/py-calculator/v1.1-stage-c/review.html`.

## Recommendation

**Technically ready for final release review and release preparation.** No blocking application defect was found in the automated audit. Stage C deploys exactly the approved Stage B runtime, including direct FORMAT cycling and SHIFT + FORMAT menu access; no new feature or runtime fix was required.

This is not a claim of complete physical-device certification. Before declaring the installation experience fully verified across devices, perform real iPhone/iPad Safari and Android Chrome installation, airplane-mode relaunch and rotation checks. Windows OS installation/uninstallation also remains a manual check. Production publication still requires the user's approval.

## Frozen release identity

| Item | Result |
| --- | --- |
| Runtime compared with approved Stage B | All 86 deployment files byte-identical |
| Offline release fingerprint | `d98d4114a99855fab489815fc455286ee3c87d6654f35a1d3acd02d8cdd7bba8` |
| Offline cache payload | 34 assets, 785,463 bytes, plus 78-byte completion marker |
| Website bundle | 8,327,259 bytes; no examination PDFs |
| Service-worker scope | `/calculator` |
| Navigation interception | Only exact `/calculator` and `/calculator.html`, including launch queries |
| Public staging asset hashes | 83 / 83 matched the build |
| Existing production public asset hashes | 70 / 70 unchanged |
| Production deployment | Still `73089cc4-8084-4737-b2b9-c010dfe8ce9a` |
| Git HEAD / production checkpoint | Remain `8272b52e47c5bdee00e6af6e63d52338cb05aa26` |
| Main | Remains `aa6cf4fd6b693877ae0b8179fbc03d6606eb9653` |

The deployment uploaded **zero new static files**, reusing the approved content hashes. The temporary Stage C hostname has a separate browser origin and storage from Stage B and production; values do not transfer between those origins automatically.

## Compatibility matrix

| Environment | Installation evidence | Offline/persistence evidence | Standalone/layout evidence | Outstanding |
| --- | --- | --- | --- | --- |
| Windows Chrome 158.0.8127.108 | Real staging manifest and native installability checks passed in a normal persistent profile; genuine `beforeinstallprompt` observed and Install on this device control visible | Cold launches after browser-process restarts, reloads, offline writes, reconnect and all modes passed; actual HTTPS preview also passed offline | Actual headless browser, emulated touch/standalone signals; approved desktop/laptop/tablet/mobile layouts reused | OS install/uninstall, launcher shortcuts and real touch hardware not exercised |
| Windows Edge 159.0.4402.55 | Same real native eligibility/event/control checks passed in a normal persistent profile | Persistent-profile cold offline launches, saved data, all modes and reconnect passed | Actual headless Edge; Stage B standalone/layout checks reused | OS install/uninstall and launcher verification not performed |
| Firefox 153.0 test build on Windows | Browser pin/install UI not exercised; no claim that Firefox universally lacks web apps | Persistent-profile cold offline launches, saved offline writes, all modes and reconnect passed | Browser engine with emulated touch/standalone; Stage B layout checks reused | Native Windows pinning/window presentation and Android Firefox not verified |
| WebKit 26.5 Windows test port | Not physical Safari or Apple installation | Persistent-profile cold offline launches, saved data, all modes and reconnect passed with short Windows profile paths; real HTTPS cache readiness passed | WebKit rendering and emulated touch/standalone/layout checks | Physical iOS/iPadOS/macOS Safari, actual home-screen container and safe areas remain unverified |
| Android Chrome | Genuine Android install UI not tested | Chromium tests provide engine-level evidence, not Android OS certification | Mobile touch/viewport emulation | Physical install, launcher icon, airplane-mode cold launch, rotation and Android keyboard checks |
| iPhone/iPad Safari | Manual Safari Add to Home Screen instructions present and tested as app UI; no OS installation performed | WebKit evidence is not physical installed-app persistence verification | iPhone/iPad portrait/landscape viewport and standalone emulation | Physical install, Open as Web App, safe areas, home indicator, orientation, keyboard and storage-container checks |
| Private/incognito contexts | Chrome's native installability reports `in-incognito`, as expected | Session operation works in automated temporary contexts; retention after closing private browsing is not promised | Browser-tab fallback | Offline/data persistence depends on browser privacy/storage policy |

Chrome and Edge expose newer installation APIs as well as the existing event in these test versions. The approved event-based path remains functional; no new installation API was added during this functionality freeze. [MDN documents the event's limited browser support](https://developer.mozilla.org/en-US/docs/Web/API/Window/beforeinstallprompt_event). [Mozilla documents native Windows web apps](https://support.mozilla.org/en-US/kb/web-apps-firefox-windows); that OS integration was not exercised here. Safari instructions remain the approved [Apple Add to Home Screen procedure](https://support.apple.com/guide/iphone/iphea86e5236/ios).

## New Stage C checks

### Cold offline launches and saved data

The new persistent-profile suite closed the browser process after a successful verified installation, blocked the test origin, then launched a new browser process using the same profile. It also closed and relaunched again after writing data while offline.

Passed in **Chrome, Edge, Firefox and WebKit**:

- Launch via `/calculator.html?app=1` and `/calculator`, offline reload and reconnect.
- Calculate, normal FORMAT/F3 cycling and full SHIFT + FORMAT access.
- Single-variable statistics with frequencies, paired statistics/regression and function tables.
- All 44 keys present and website navigation hidden under the emulated standalone signal.
- Existing session/variables/Ans/history, display settings, statistics datasets and table definitions preserved byte-for-byte before intentional edits.
- Offline updates to stored calculator values survived a subsequent browser-process restart.

Chrome/Edge used browser offline emulation plus disconnected origin transport. Firefox/WebKit used refused origin connections because the existing Playwright offline-switch behaviour is unsuitable for their service-worker navigation tests. This is simulated network loss, not a physical device radio test.

### Multiple windows and updates

The new multi-window suite passed:

1. An incomplete/mismatched replacement failed without changing the active release or an unfinished expression.
2. A complete replacement waited while two calculator windows remained open.
3. Closing the first window did not activate it. Reloading the second retained the old verified release.
4. Corrupting the active cache while the server held newer bytes produced the safe unavailable page rather than mixed assets. Saved data and the complete waiting replacement remained intact.
5. Closing the final old calculator window allowed the new release to activate. All five representative saved-data stores were retained, and an unrelated cache was preserved.
6. The updated release worked offline, including FORMAT cycling and its SHIFT menu.

No automatic reload, `skipWaiting`, `clients.claim`, forced update, data reset or new storage schema was introduced.

### Storage failures, corruption and fallback

**Eight PWA integrity tests passed**, including three new test groups:

- Simulated quota/write failure and completion-marker failure cannot leave a partial installable release.
- Non-calculator page clients and similarly prefixed URLs cannot use calculator cached assets. Exams/PDF paths are never intercepted.
- Corrupted cached bytes and corrupted completion markers fail closed offline, then repair only from verified matching originals online.

The existing interruption, hash mismatch, version determinism, foreign-cache preservation and eviction recovery tests remain passing. These storage-failure cases use fault injection; the device disk was not filled deliberately.

A new unsupported-browser fallback check removed the service-worker API in a disposable browser context. Calculate, FORMAT, the full menu and manual installation instructions remained usable online; the page showed **Online only**, never a false Ready offline indication.

## Real Stage C deployment and other-service isolation

The actual HTTPS preview reached verified offline readiness in Chromium, Firefox and WebKit, with the expected 34 assets and exact frozen fingerprint. Chrome also performed an offline standalone reload, direct cycling, SHIFT menu selection and reconnect on the actual preview.

From a calculator-controlled page, four real examination resources were requested with `Range: bytes=0-1023`:

| Resource | Result |
| --- | --- |
| Compact question | HTTP 206; SHA-256 of returned 1,024-byte range matched the same local range |
| Original working-space question | HTTP 206; ranged bytes matched |
| Official answer | HTTP 206; ranged bytes matched |
| Original question paper | HTTP 206; ranged bytes matched |

All returned PDF content types and correct Content-Range headers. The calculator cache retained only its 34 assets and completion marker, with no `/exams/` entries. PDF fetching failed when the browser was deliberately offline, confirming it had not acquired an examination PDF cache.

Worksheets, Games, Exams and the homepage opened without a calculator service-worker controller. A root-scope registration attempt was rejected by the existing scope restriction. Unit tests separately checked subresource requests from non-calculator and misleadingly prefixed clients.

The public index remains **3,116 questions, 160 papers and 9,348 unique individual PDF references**. Index and PDF-manifest hashes are unchanged; no examination files, classifications, marks, IDs, sources or references changed. No full PDF re-verification or unrelated worksheet/game/exam test suite was repeated: their published bytes and delivery code are unchanged. The real range checks exercise the existing private R2 binding without changing storage.

## Existing evidence deliberately reused

- Stage B's 48 focused format/state/display/PWA tests and its current FORMAT cycling browser tests.
- Installation prompt lifecycle/dismissal, manual instructions, installed-event hiding and dialog accessibility/focus checks.
- Stage B's 24 standalone layout checks across Chrome, Edge, Firefox and WebKit: desktop, laptop, iPad portrait/landscape and mobile portrait/landscape.
- Catalogue access, all applicable menu conversions, statistics/regression/Table context, responsive touch checks and Classroom view.
- Initial interrupted/mismatched downloads and explicit retry recovery, including preservation of an unfinished calculation.

The app runtime is byte-identical to approved Stage B. Repeating thousands of mathematical comparisons or every existing layout screenshot would add no new runtime coverage. This stage added targeted lifecycle, persistent-browser and isolation checks instead.

## Findings and changes

**No confirmed calculator runtime defect or new functionality change.** Stage C adds audit documentation and focused tests only.

Two harness issues were corrected:

- Windows WebKit failed both application and minimal Cache API writes with a long persistent-profile path (`TypeError: Failed writing data to the file system`). A short disposable profile made the minimal control and full cold-start suite pass. The test now uses a short path; no app/storage workaround was deployed.
- A regression assertion expected decimal-first cycling while deliberately preserving a FIX setting. The test now resets its display preference explicitly before checking the default cycle; the underlying preserved setting was correct.

Incognito installability rejection was recorded separately from normal-profile native installation eligibility. It is a browser restriction, not an app defect.

## Known limitations and production considerations

- Actual OS installation/uninstallation, physical Android/iPhone/iPad operation and physical Safari remain outstanding. WebKit engine testing must not be described as device certification.
- Browser and installed-app storage may be separate, particularly on Apple devices. Open the installed application online once, check its saved values and wait for Ready offline before disconnecting. Cross-container or cross-origin data transfer is not provided.
- Offline storage is best effort. Browser eviction, cleared site data or an incomplete first download can prevent offline launches. The app reports readiness accurately but cannot guarantee permanent retention.
- Updates intentionally wait until every calculator window closes. Finish an unsaved expression first; no additional draft persistence or multi-tab data-merge system was introduced. Existing simultaneous edits to the same local store remain subject to browser storage semantics.
- The service worker does not make the other PY Maths services available offline. Examination PDFs and question banks are deliberately excluded.
- Physical safe areas, software keyboards, OS icon masks, screen readers and launch-screen presentation still need real-device checks. Full-screen availability varies; Classroom view remains supported.
- Future production rollback must be PWA-aware: deploy a coherent newly hashed release containing the last-good calculator assets. Restoring pre-PWA HTML alone does not immediately remove an already installed service worker/cache.
- Stage C is a separate staging origin. Installation here is a review installation, not the future production app. No production deployment, DNS, GitHub Pages, R2 binding/storage, plan, release tag or main-branch change occurred.

## Audit artifacts and reproducibility

Durable tests:

- `tests/calculator-pwa-cold.browser.cjs`
- `tests/calculator-pwa-multiwindow.browser.cjs`
- `tests/calculator-pwa-fallback.browser.cjs`
- Extended `tests/calculator-pwa.test.cjs`

Ignored local evidence: `tmp/py-calculator/v1.1-stage-c/`, including `freeze.json`, per-browser cold-start reports, multi-window report, native installability results, staged PDF range/hash checks, hosting before/after verification and screenshots. The WebKit diagnostic worker existed only in a disposable local fixture and was never published.

Final disposition: **ready for final user review; physical installation checks remain explicitly unverified, and production release is not authorised by this audit.**
