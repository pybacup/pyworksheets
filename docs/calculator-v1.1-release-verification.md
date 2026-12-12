# PY Calculator v1.1.0 — release verification

Release preparation: 12 December 2026, branch `codex/calculator-v1.1`.
Previous production checkpoint: `8272b52e47c5bdee00e6af6e63d52338cb05aa26`.
Previous production/rollback deployment: `73089cc4-8084-4737-b2b9-c010dfe8ce9a`.

The annotated tag `pycalculator-v1.1.0` identifies the release commit. Final deployment and production verification identifiers are appended to the formal [GitHub Release](https://github.com/pybacup/pyworksheets/releases/tag/pycalculator-v1.1.0) after live checks pass.

## Candidate checks

- Approved Stages A–C and FORMAT cycling are included. Stage D changes only displayed version/application metadata and the corresponding verified worker release metadata; no new functions or layout changes.
- Screen label is v1.1. Application metadata is 1.1.0. Manifest identity, start URL, `/calculator` scope, icons, colours and relative/same-origin asset paths are preserved.
- The verified cache receives a new complete SHA-256 fingerprint. The existing cache protocol/family is retained for safe old-cache cleanup. Offline assets are regenerated from the actual published bytes, after production packaging.
- 231 unit tests pass. Existing mathematical and physical-layout audit evidence is reused. Final same-origin PWA upgrade and offline/recovery regression checks are run against the candidate.
- A disposable persistent browser profile is seeded on production v1.0 before deployment for a real same-origin upgrade, offline operation and saved-data check after publication.
- The index/PDF manifest, all 3,116 questions, 160 papers, 9,348 unique individual PDF references, existing PDF worker and 9,755 R2 objects remain unchanged. No PDFs are included in the website bundle.
- Preflight records protected branch refs, existing tags/releases, prior production assets, private bucket binding and retained deployments. Only the feature branch/tag and, following live verification, production checkpoint may be pushed.

## Publication gates

1. Commit the reviewed runtime, manifest, icons, build tools, focused tests and documentation; push only the feature branch and annotated stable tag, without force.
2. Deploy the verified production bundle to `pymaths-production` using its existing Cloudflare production branch label `main`. This CLI deployment metadata does not move Git's main branch.
3. Verify the canonical deployment commit, success status, private R2 binding and all public asset hashes. Check production-origin saved data, native installation eligibility, verified offline readiness, offline modes, FORMAT and live PDF ranges/isolation.
4. Check production update requests do not reload or alter active work. The full replacement/waiting activation path is verified locally; no synthetic test-only version is published to production.
5. Publish the formal GitHub Release after live checks pass. Fast-forward `codex/cloudflare-production-checkpoint` to the release commit and push normally. Verify refs and a clean working directory.

The retained pre-PWA deployment is preserved as a website rollback. Installed PWA clients need a cache-aware rollback: deploy a coherent newly hashed worker/asset release, not pre-PWA HTML alone. A local approved Stage C PWA rollback bundle is prepared alongside the release for that purpose; it is not deployed unless needed.

Physical device installation/Safari/iPad/Android and screen-reader limitations remain as documented in the Stage C audit and release notes. No main/GitHub Pages/DNS/R2 storage changes are authorised or performed.
