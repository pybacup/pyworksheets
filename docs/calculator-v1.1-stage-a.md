# PY Calculator v1.1 Stage A — PWA infrastructure review

Staging only, 12 December 2026. Branch: `codex/calculator-v1.1`, based on verified production commit `8272b52e47c5bdee00e6af6e63d52338cb05aa26`. Screen label remains **v1.0**. No new mathematical functions or casing changes.

- [Staging calculator](https://calculator-v1-1-stage-a.pymaths-staging.pages.dev/calculator.html)
- [Immutable preview](https://cdbb211c.pymaths-staging.pages.dev/calculator.html)
- [Complete asset inventory, sizes and SHA-256 hashes](calculator-v1.1-stage-a-assets.json)
- Local review/gallery: `tmp/py-calculator/v1.1-stage-a/review.html`.

## Architecture and URL scope

The website and installed application use the same `calculator.html`, mathematical modules, state codecs and CSS. The new files add a manifest, registration/status module, generated worker and provisional icon assets. There is no second calculator implementation or copied offline HTML shell.

Cloudflare Pages currently redirects `/calculator.html` to `/calculator` with HTTP 308. The existing public `.html` link is preserved; its redirect and the hosting configuration are not changed. The manifest and service-worker scope use the narrow **`/calculator` URL prefix**, covering both forms. The start URL is `/calculator.html?app=1`, and the stable manifest ID is `/calculator.html`.

Browser scopes are path prefixes, not exact-file regular expressions. Therefore the prefix can also encompass names such as `/calculator-other`. The worker's actual navigation handler accepts **only** `/calculator` and `/calculator.html`; other prefix siblings pass to the network. Worksheet, Games and Exams URLs do not share that prefix and are not controlled.

The worker script is `/calculator-sw.js`. Its response contains `Service-Worker-Allowed: /calculator`, limiting its maximum registration scope; a deliberate `/` registration is rejected in all three test engines. `Cache-Control: no-cache` and `updateViaCache: none` ensure the worker can be checked for updates. No root-wide service worker is registered. These choices follow the [service-worker registration rules](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register) and [manifest prefix-scope rules](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/scope).

## Runtime asset audit and cache size

The offline payload is **27 assets / 265,293 bytes** (about 259 KiB), plus a small completion marker and browser storage metadata. The generated worker is stored separately by the browser's service-worker system. These payload figures are uncompressed resource bytes, not a promise about physical disk usage. During an update, old and new version caches may coexist temporarily, approximately doubling the static payload.

The inventory includes the single calculator document, twenty JavaScript files, two CSS files, the web manifest, the existing favicon and two provisional PNG icons. Fonts are system fonts; mathematical radicals/brackets are rendered using existing inline SVG. There are no external fonts, rendering libraries or external runtime dependencies to download.

The 192/512 PNGs are rasterisations of the existing PY favicon, not a new final icon design. Their dimensions and manifest entries are checked. Final/maskable artwork, the user-facing installation experience and standalone presentation are deferred to Stage B.

No Worksheets/Games/Exams HTML, examination JSON, PDF, R2 response, review file or development dependency enters the offline cache. The shared `landing.css` is included only as a calculator dependency; the worker does not serve it to other applications' clients. Cache Storage contains the 27 allowlisted resources plus one release-completion record. User calculations, variables and statistical values are **not** stored in this asset cache or sent to a server.

## Version coherence and updates

`tools/calculator-pwa/build.cjs` derives required resources from the actual HTML/CSS/manifest in the publishing directory. It rejects external URLs and non-calculator resources. It hashes each final file and incorporates the worker source into a deterministic release identifier. `tools/r2/build-pages.cjs` now generates the worker after copying the static files and adds only the worker/manifest response headers. PDF delivery code and routes are unchanged.

`calculator-sw.js` in the repository is a build template. **Do not publish the raw template directly.** The normal Pages builder replaces its release marker with the complete inventory. An unbuilt worker deliberately refuses installation while the calculator remains an ordinary online page. The staging build also verifies that unchanged production files retain their exact bytes before deriving the final offline hashes.

Installation downloads at most four resources concurrently, with bounded request timeouts. Every response must be successful, non-opaque, non-redirected and match its expected length and SHA-256 hash. The calculator document is fetched from Pages' canonical `/calculator` endpoint and stored under the public document's cache key. The completion marker is written only after all downloads pass. Failed or interrupted installs finish their pending work, remove their partial cache, and do not replace a working old release.

There is no `skipWaiting`, `clients.claim`, forced reload or automatic replacement of a running session. A successful update waits until existing controlled calculator tabs/windows close. Activation revalidates the complete cache and removes only older caches with the dedicated `py-calculator-offline-v1-` prefix. Unrelated caches and all localStorage are left alone. This uses the normal [waiting-worker lifecycle](https://web.dev/articles/service-worker-lifecycle).

Controlled launches use a single pinned cache for both the document and runtime files, online or offline. A cached asset is checked before use; navigation checks the whole release before returning its HTML. A missing/damaged cache is repaired only with bytes matching that same pinned release. If offline or incompatible server files prevent repair, a small safe fallback is shown rather than loading a mixed set of scripts. This does not clear saved calculator data. Pending worker status messages are guarded so an older reply cannot overwrite newer readiness information.

The public developer status is `window.PYCalculatorOffline.status`; `calculatorofflinechange` announces status changes within the page. It reports readiness, release, scope, asset count and bytes. There is no installation prompt or new calculator UI in Stage A.

## Verification results

**224 Node tests pass:** 217 existing calculator tests, five new PWA/inventory/lifecycle tests and two relevant hosting/recovery tests. Existing independent mathematical evidence is reused because calculator engine assets are unchanged.

| Check | Chromium 158 | Firefox 153 | WebKit 26.5 |
| --- | --- | --- | --- |
| Initial online calculator; complete verified cache | Pass | Pass | Pass |
| Offline reload and public `.html` URL alias | Pass | Pass* | Pass* |
| Offline arithmetic, exact fractions, variable recall/history | Pass | Pass* | Pass* |
| Offline weighted statistics, regression and function Tables | Pass | Pass* | Pass* |
| Reconnect and retained calculator data | Pass | Pass | Pass |
| Initial HTTP error, wrong bytes, interrupted download | Pass | Pass | Pass |
| Working old version survives failed update | Pass | Pass | Pass |
| New version waits for old tabs to close; full activation/cleanup | Pass | Pass | Pass |
| Cache eviction fails safely; verified online repair | Pass | Pass | Pass |
| Root scope rejected; other services uncontrolled/uncached | Pass | Pass | Pass |
| Offline laptop, iPad and mobile viewport checks; 44 keys | Pass | Pass | Pass |

\* Chromium uses Playwright's browser offline switch. Firefox's switch produced `NS_ERROR_OFFLINE` here; WebKit's switch produced an internal navigation error. For those engines the fixture server instead cuts all origin network responses, so the app must operate without successful network transport. This is a network-loss test, not an OS airplane-mode claim. The WebKit emulation issue is independently documented in [Playwright issue 42775](https://github.com/microsoft/playwright/issues/42775). Tests do not reclassify the failed emulation runs as passes.

The tests use a real HTTP origin and real service workers/Cache Storage, rather than mocking offline fetches through page routing. The local server reproduces Pages' `.html` redirect and exercises successful/failing synthetic updates. A sentinel unrelated cache survives activation/cleanup. Deliberate question-index/PDF fetches remain network-only and fail when disconnected.

Chrome's separate persistent test profile reports **zero manifest errors and zero installability errors**. An OS app was not installed. The normal incognito test context reports the expected `in-incognito` installation restriction, which is why the separate profile is used.

On the final real Pages preview, all three engines download and verify the same 27-file cache. Chromium additionally passes live offline reload, saved variables, Table generation, reconnect and isolation checks. All **75 staging public asset hashes** match the prepared bundle. All **70 production asset hashes** remain unchanged.

The staging timing sample includes initial full-cache readiness and a warm offline reload. These are single-machine spot timings, not a physical-iPad benchmark; raw measurements are in `tmp/py-calculator/v1.1-stage-a/staging-pwa.json`.

## Browser and device limitations

- Chromium supports the tested manifest/service-worker infrastructure; native installation remains browser/OS-controlled. Stage B will add appropriate guidance and presentation.
- Firefox offline browser functionality is tested independently of its installation UI. Current Firefox for Windows supports web-app windows (Mozilla documents version/installation-channel conditions); it is incorrect to assume all desktop Firefox versions require an extension. See [Mozilla's current Windows web-app guidance](https://support.mozilla.org/en-US/kb/web-apps-firefox-windows). No native Firefox installation was tested.
- WebKit is tested on Windows, not physical Safari or an iPad. Home-screen installation, standalone window behaviour and existing-data sharing between browser and installed contexts still need real-device checks.
- Offline storage is best-effort and can be cleared or evicted. WebKit explicitly documents origin-based eviction and storage pressure in its [storage policy](https://webkit.org/blog/14403/updates-to-storage-policy/). Private/managed browsing can disable service workers/storage. This implementation does not promise permanent offline availability or request persistent-storage permission yet.
- Existing values remain unchanged within their existing browser/origin storage. Whether a particular OS installed-app container shares that storage must be verified physically; this stage does not migrate data between isolated browser containers.

## Risks and Stage B handoff

1. **First successful caching is required.** The first online page can run before its cache finishes. A failed download leaves online operation intact but is not offline-ready. A clear installation/readiness/update/recovery experience belongs in Stage B.
2. **Updates deliberately wait.** Users with several calculator tabs/windows must close all controlled sessions before the new release activates. No data is erased to force an update.
3. **Production rollback must account for an existing worker.** After a future PWA production release, merely restoring pre-PWA static HTML may leave a pinned offline shell in control. Use a verified last-good PWA release, or an explicitly tested calculator-only retirement worker. Do not delete the worker and assume instant removal. No production PWA has been installed by this staging-only change.
4. **Prefix scope is not an exact match.** Future URLs beginning `/calculator` should be reviewed; exact fetch/client guards currently make other prefix siblings network-only.
5. **Storage and physical-device validation remain outstanding.** Browser-engine emulation is not physical iPad/Safari, screen-reader or long-term storage certification. The final icon and standalone navigation/installation polish are not complete in this stage.
6. **Integrity is a deployment-coherence check.** It catches incomplete/mixed cached releases; it is not a defence against an attacker controlling the origin and changing both code and hashes.

## Preservation and implementation files

The v1.0 calculator engines, 44 keys, CSS, SVG mathematics, statistics/regression/Table implementations and state schemas are unchanged. The existing calculator HTML adds only manifest/theme/icon links and the infrastructure script. Existing data keys and values are not cleared or renamed.

Files: `calculator.webmanifest`, `calculator-sw.js`, `assets/calculator-pwa.js`, provisional PNGs, `tools/calculator-pwa/build.cjs`, the small Pages-builder integration and focused tests. No runtime frameworks or packages were added.

Production remains commit `8272b52e47c5bdee00e6af6e63d52338cb05aa26`, deployment `73089cc4-8084-4737-b2b9-c010dfe8ce9a`. PY Exams v1.2, Worksheets, Games, 3,116 examination questions, 9,348 individual PDF references, private R2 storage, main, GitHub Pages, DNS and hosting plans remain unchanged. The work is uncommitted and unpushed on the requested feature branch. No app-store packaging was started.

Evidence is under `tmp/py-calculator/v1.1-stage-a/`: offline inventory/build report; each engine's report/log/screenshots; installability diagnostics; real staging results; production/staging hash checks; and the deployment log. Reproducible tests are `tests/calculator-pwa.test.cjs` and `tests/calculator-pwa.browser.cjs` with its local HTTP helper.

## Audited asset inventory

This snapshot describes the final staging bundle. The generated worker is the authoritative per-build inventory; it also includes its own source in the cache version fingerprint.

| Cached path | Bytes |
| --- | ---: |
| `/assets/calculator-constants.js` | 6161 |
| `/assets/calculator-display.js` | 3291 |
| `/assets/calculator-formats.js` | 2389 |
| `/assets/calculator-functions-ui.js` | 8101 |
| `/assets/calculator-icon-192.png` | 6595 |
| `/assets/calculator-icon-512.png` | 21815 |
| `/assets/calculator-logs.js` | 7845 |
| `/assets/calculator-math.js` | 20422 |
| `/assets/calculator-memory-ui.js` | 5378 |
| `/assets/calculator-modes.js` | 15036 |
| `/assets/calculator-presentation.js` | 7631 |
| `/assets/calculator-pwa.js` | 2731 |
| `/assets/calculator-regression-ui.js` | 7762 |
| `/assets/calculator-regression.js` | 4749 |
| `/assets/calculator-scientific.js` | 7909 |
| `/assets/calculator-state.js` | 4919 |
| `/assets/calculator-statistics.js` | 4776 |
| `/assets/calculator-table-ui.js` | 18325 |
| `/assets/calculator-table.js` | 3765 |
| `/assets/calculator-trig.js` | 7146 |
| `/assets/calculator-values.js` | 7893 |
| `/assets/calculator.css` | 36387 |
| `/assets/calculator.js` | 40455 |
| `/assets/favicon.svg` | 347 |
| `/assets/landing.css` | 7495 |
| `/calculator.html` | 5381 |
| `/calculator.webmanifest` | 589 |

The document is fetched from canonical `/calculator` and cached under `/calculator.html`, with both navigation forms supported. The 9,436-byte generated service worker is stored separately by the browser. A 78-byte completion record is additional to the asset payload.
