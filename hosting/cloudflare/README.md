# PY Maths: Pages + private R2 staging preparation

**Temporary staging only. Staging deployment and a Workers comparison are authorised;
production domain cutover, a paid plan and pushing these changes are not.**

The dedicated optimisation report is `optimisation-report.html` (with JSON evidence
alongside it). The recommended staging branch is `r2-staging`; the independent
batch experiment is on `perf-lab`. Both use the existing private bucket read-only.
The original bundle can be restored using `optimisation-checkpoint.json` and
`node tools/r2/verify-staging-checkpoint.cjs`. Keep the ignored local checkpoint:
Cloudflare may eventually expire the original remote preview deployment.

The shipping client uses four bounded concurrent fetches with ordered PDF
assembly and ordinary browser HTTP caching. The batch and additional buffer-cache
prototypes are not enabled in the recommended bundle. HTTP/2 is not forced.
No PDF, classification or index data has been changed for these optimisations.

## Production migration candidate

The final runbook is `production/migration-plan.html`; machine-readable checks are
in `production/migration-readiness.json`. The production configuration and bundle
are prepared locally only. Creating its Pages project, attaching custom domains,
changing DNS, enabling the example CI workflow, publishing the release and pushing
to main remain approval-gated. The existing staging project remains available.

The local checkpoint tag is `pymaths-cloudflare-v1.0.0-rc.1`. Existing PY Exams
release tags are independent and unchanged. Dependencies are locked in
`package-lock.json`; Node 24.22.3 was tested. Future additive question-bank releases
can supply a new versioned manifest with `build-pages.cjs --manifest`; the original
verified migration manifest is retained rather than overwritten.
The index/manifest have explicit LF checkout attributes, and PDFs are binary, so
Windows Git newline conversion cannot silently invalidate their recorded hashes.

The `github-actions-cloudflare.yml.example` file is inactive documentation, not an
enabled workflow. The recommended initial cutover uses a verified Direct Upload.
No GitHub Pages settings or its existing `CNAME` file are changed by this candidate.

The completed S3 migration is recorded in `tools/r2/migration-complete.json`.
Its evidence is the user's successful upload and independent verification logs:
9,755 objects / 3,289,545,141 bytes, covering 3,116 questions and all 9,348 variants.
The original repository PDFs, index, release tags and GitHub Pages are preserved.

## Architecture and publication

- Static frontend: the eight existing public root pages (including Calculator),
  game pages, shared assets/licences, the unchanged question index, and the
  existing `fell-results` application frontend/data.
- Only `/exams/questions/*`, `/exams/answers/*`, `/exams/source/*` invoke the Pages
  advanced-mode Worker via `_routes.json`. Static assets and index requests do
  not invoke Functions, preserving free static-request delivery.
- `EXAM_PDFS` is a **private R2 binding** to `pymaths-pdfs`. The Worker uses the
  binding API, not S3 credentials, public bucket URLs or external redirects.
- The Worker contains only the verified PDF key/size/SHA allowlist derived from
  the migration manifest. Unlisted keys return 404 without an R2 read. Only GET
  and HEAD are allowed; there are no mutation/listing APIs.
- Browser export code, classifications, selection algorithms and PDF references
  remain byte-for-byte unchanged. The three PDF prefixes resolve on the same
  origin as `pyexams.html`, preserving its existing strict loader safeguards.
- `build-pages.cjs` creates only an ignored `tmp/cloudflare-pages/site` bundle.
  It never moves/removes PDFs. It refuses source-directory output and unexpected
  files left in a prior bundle rather than deleting or publishing them.
- No PDFs, development/admin tools, tests, extraction plans, reports, samples,
  root CNAME, Jekyll configuration, account credentials or import archives are
  copied. Runtime allowlist data is embedded in `_worker.js`, not exposed as an
  extra static manifest endpoint. Third-party licence notices are retained.
- Staging adds `robots.txt` and noindex headers only in the generated bundle;
  source website files are unchanged. Review these before any future production
  build. No custom domain is declared in the staging configuration.

The first prepared bundle is approximately **7.55 MB / 55 files / zero PDFs**,
including the 1.52 MB Worker allowlist. Always use the latest build report for
the precise figure. This is not a PDF compression/re-extraction operation.

## PDF delivery and cache policy

- Complete R2 bodies are streamed; the Worker does not buffer full PDFs or run
  pdf-lib. All worksheet construction remains in the pupil's browser.
- Strong ETags use the manifest SHA-256. R2 size and available SHA metadata must
  agree with the manifest. Migration readback establishes body integrity;
  staging previews/exports independently compare actual downloaded bytes.
- Complete 200 responses are cached for 24 hours at the serving Cloudflare data
  centre. Cache keys include hostname, file SHA and namespace. Queries cannot
  select arbitrary R2 objects or alter the approved object key.
- Browser cache duration is one hour. `immutable` is intentionally not used on
  these unversioned public paths. Approved future PDF changes require a new
  verified manifest/build; changing SHA changes the internal edge cache key.
  Browser freshness/purging needs separate consideration if a public path is
  ever overwritten. The current source objects are retained unchanged.
- Warm GET/HEAD requests use cache without any R2 call. ETag conditional 304/412
  responses can be answered from the verified manifest without an R2 call.
- Range/suffix/open-ended byte requests, If-Range and conditional dates are
  supported. Partial responses are never stored as incomplete cache entries.
  A cold range fills the cache with a complete object and streams only the
  requested bytes to the browser. This trades an entire origin read for later
  preview hits; the largest current required object is only 4.12 MB. Revisit
  the strategy if future source PDFs become substantially larger.
- `?download=1` adds an attachment filename; the default is inline preview.
  That per-request header cannot poison cached previews.
- Missing objects, invalid paths, metadata mismatches and storage failures are
  not cached as PDFs. Missing bindings fail closed, never fall back to GitHub.
- `X-PY-PDF-Cache` and `Server-Timing` expose non-secret diagnostic timings.
  Cache API contents are local to each data centre, not a global warmed cache.
  Cache hits still invoke the PDF Function and count as Workers requests.

The source R2 bucket remains private. The intended site serves approved public
exam resources through this narrow read-only binding; this is not pupil login
or per-user document access control.

## Local build and test commands

Node 22+ is required. From the repository root:

```powershell
node .\tools\r2\build-pages.cjs
node --test tests/cloudflare-pages.test.cjs
npm --prefix .\hosting\cloudflare install
$env:MINIFLARE_MODULE = (Resolve-Path .\hosting\cloudflare\node_modules\miniflare).Path
node .\tests\cloudflare-runtime.cjs
```

`cloudflare-runtime.cjs` uses actual workerd with a **temporary local R2 bucket**.
It seeds representative local variants and the largest source PDF, never the real
R2 account, and checks 30 concurrent warm range previews. The
compatibility date is explicitly pinned to the tested 2026-07-30 runtime.

Browser checks need Playwright and installed Chrome. In the Codex environment,
set `PLAYWRIGHT_MODULE` to the bundled Playwright package path. In another local
environment, install Playwright outside the repository and set that variable to
its package directory. Then run:

```powershell
node .\tests\cloudflare-integration.browser.cjs
node .\tools\r2\benchmark-local.cjs
```

The integration harness uses a local Node server/file-backed R2 double and
bounded memory cache. It tests all 32 export combinations across eight banks,
the existing release UI, all selected PDF source requests, calculator viewports,
Games and real Google Sheets loading. This is functional evidence, **not real
Cloudflare network latency or billing evidence**.

PDFium verification of its downloaded files:

```powershell
python -B tests/exams-generator-pdfs.py tmp/cloudflare-pages/integration
```

## Reproducible benchmark matrix

```powershell
node .\tools\r2\benchmark-pages.cjs --base https://pymaths.co.uk/ --label github-pages --repeats 3 --users 1,5,15,30
```

This is a bounded **read-only** baseline. It may download about 2 GB. Do not run
baseline and staging trials simultaneously or alongside heavy processing.
Results go only to ignored `tmp/cloudflare-pages/benchmarks/`.

After staging approval/deployment, repeat on the actual preview URL:

```powershell
node .\tools\r2\benchmark-pages.cjs --base https://<preview>.pymaths-staging.pages.dev/ --label cloudflare-staging --repeats 3 --users 1,5,15,30
node .\tools\r2\compare-benchmarks.cjs tmp/cloudflare-pages/benchmarks/github-pages.json tmp/cloudflare-pages/benchmarks/cloudflare-staging.json tmp/cloudflare-pages/benchmarks/comparison.json
```

The runner records:
- 24 compact/working/answer previews spanning all eight banks, full body SHA
  checks, TTFB, complete-transfer time, sizes and observed cache headers.
- Deterministic exact GCSE Higher 20/50/80/100/200-mark selections, all four PDF option
  combinations, three repeats, cold/warm network phases, A4 validation and
  separate network/total browser generation timing. No algorithms are changed.
- Logical 1/5/15/30-user preview workloads and three simultaneous 80-mark paper
  builds. One machine cannot establish physical iPad classroom performance;
  CPU contention and its shared network are explicit measurement limitations.
- Browser cache is disabled for generation trials so edge-cache effects are
  visible. Staging-only `py_bench` namespaces allow fresh edge partitions, while
  warm requests reuse the same keys. This feature is gated to staging and
  `.pages.dev`/localhost, and ignored on `pymaths.co.uk`.
- GitHub's CDN cannot be purged by this tool. Its "cold" phase means a unique
  query/fresh client request, **not proven cold origin/CDN**; X-Cache/Age are
  recorded. Do not call a Cloudflare warm measurement valid unless HIT is
  observed. Small-sample p95 values are exploratory, not an SLA.

The comparator refuses local-simulation data or different fixtures/manifests.
Investigate >20% **and** >1 second median generation regressions, all errors,
preview latency outliers, absent cache HITs and concurrency failures. Compare
each mode and target, not only a blended overall average. Real UK/iPad and school
Wi-Fi checks remain part of staging acceptance.

## Staging deployment plan — approval required first

Do not run these remote steps until the local report is approved.

1. Use a separate ordinary terminal with Cloudflare Wrangler login. The expired
   or temporary S3 migration token is not needed by the PDF Worker and must not
   be copied into Wrangler vars or website files. Store no Cloudflare secrets in
   this repository. Wrangler authentication lives outside the checkout.
2. Check whether `pymaths-staging` is available and create a **new staging-only
   Direct Upload Pages project**. If the name already belongs to something else,
   choose a new name and update only the local staging config. Do not modify an
   existing production project. No GitHub connection/disconnection is required.
3. New-project command, once approved:
   `npx --prefix hosting/cloudflare wrangler --cwd hosting/cloudflare pages project create pymaths-staging --production-branch staging-main`
4. Upload the generated bundle using the explicit staging config and preview
   branch (configuration supplies the private `EXAM_PDFS` binding):
   `npx --prefix hosting/cloudflare wrangler --cwd hosting/cloudflare pages deploy --project-name pymaths-staging --branch r2-staging`
   Pages does not support `--config` with a custom path. Running with the explicit
   `--cwd` above lets it discover `hosting/cloudflare/wrangler.jsonc`; its output
   directory is resolved relative to that configuration file.
5. Record the actual generated `pages.dev` URL and verify binding, complete PDF
   hashes, previews, source links, reading inserts/correction and all exports.
   Run the benchmark matrix/comparator and inspect Cloudflare usage/CPU metrics.
6. Report and resolve regressions before requesting any domain cutover. Do not
   add `pymaths.co.uk` to this project, change DNS/nameservers, remove CNAME from
   GitHub, disconnect GitHub Pages, commit or push as part of staging preparation.

CLI deployment can require account Pages/Workers permissions for the new project
and binding; do not broaden the old S3 token. A binding does not enable bucket
public access. There are no R2 object writes in the delivery Worker.

## Usage and cost model

Checked against provider documentation on 7 December 2026; USD before tax:
- Standard R2 storage: 3.290 GB is within the shared 10 GB-month free allowance,
  if available. Above allowance: $0.015/GB-month; reads beyond 10 million/month:
  $0.36/million. Egress is free. Delivery does not write R2 objects.
- Workers/Pages Functions Free: 100,000 requests/day shared across the account,
  10 ms CPU/request. Every PDF cache HIT still counts as a Function request.
  Static pages/assets/index do not, because routes invoke only PDF prefixes.
- Workers Paid starts at $5/month with included 10 million requests and 30 million
  CPU-ms/month; excess requests $0.30/million and CPU $0.02/million ms. These
  allowances and R2 allowances are shared with other account workloads.
- One uncached PDF GET normally costs one R2 Class B read; a cache HIT costs zero
  R2 reads. Cold concurrent requests can duplicate reads before cache fill, so
  cost estimates must include a cold-burst upper bound rather than assume global
  cache coalescing. Reading-insert and original-source requests also count.
- For a selection of Q questions with answers, a normal export requests 2Q PDFs
  plus each required insert once. Without answers it requests Q plus inserts.
  The compact/working choice changes bytes, not the number of objects requested.
- Conservative example: 1,000 pupils × 5 worksheets/month × 40 PDF requests is
  200,000 Function requests/month and at most 200,000 origin reads if all miss.
  This fits R2's free read allowance, but Free's **daily** Function limit still
  matters if activity is concentrated. A $5/month plan offers predictable headroom
  within its included usage; paid CPU/R2 excess costs depend on actual metrics.

No paid plan, billing setting or production domain/deployment has been changed. Staging
measurements, account-wide usage and CPU limits must be checked before a final
production budget is promised. Increasing Worker timeout does not address the
old GitHub Pages published-site storage limit.

References:
- https://developers.cloudflare.com/pages/functions/advanced-mode/
- https://developers.cloudflare.com/pages/functions/wrangler-configuration/
- https://developers.cloudflare.com/pages/functions/routing/
- https://developers.cloudflare.com/workers/runtime-apis/cache/
- https://developers.cloudflare.com/r2/pricing/
- https://developers.cloudflare.com/pages/functions/pricing/
- https://developers.cloudflare.com/workers/platform/pricing/
