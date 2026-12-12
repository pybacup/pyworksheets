# PY Calculator v1.0.0 — release verification

Release preparation: 12 December 2026. Feature branch: `codex/calculator-v1.0`.
Baseline/rollback commit: `a96cc9f0aafebb63008c3e3e7fc9c7568581614f` (v0.9.3).
Rollback Pages deployment: `12483c08-a051-4d23-948f-b017ad2b9a7e`.

The release commit is the target of the annotated tag `pycalculator-v1.0.0`.
Final publication commit/deployment identifiers and live verification results are
recorded in the [formal GitHub release](https://github.com/pybacup/pyworksheets/releases/tag/pycalculator-v1.0.0).
This document captures the verified release candidate and publication gates,
rather than embedding a self-referencing commit hash.

## Final candidate checks

- Stage A–E implementation is included. The runtime differs from approved Stage E
  only in `calculator.html`: four occurrences of v0.9.3 become v1.0 (description,
  site version, accessible calculator label and casing label).
- All 217 calculator mathematical/state/regression tests pass. Existing independent
  audit evidence is reused: 293 new Stage E references in three engines, 204 earlier
  high-precision references, 226 Stage C references, 30 independent factorisations,
  1,305 exact weighted-statistics comparisons and 225 derived SD/correlation checks.
- Final local integration passes all 44 physical actions, arithmetic, keyboard/touch,
  responsive layouts, navigation/homepage, Worksheets fixture behaviour and Games
  filters. CATALOG/FORMAT/Classroom and mode behaviour retain Stage D/E coverage.
- Same-origin v0.9.3 → v1.0 upgrade passes in Chrome/Chromium, Firefox and WebKit.
  Actual v0.9.3 codecs generate nine stored variables (rational, surd, π and
  approximate/provenance values), five history entries, Ans, display/angle settings,
  independent weighted Statistics datasets and two Table definitions/range settings.
  Reloading the v1.0 page preserves their encoded values and stored data. Follow-on
  exact arithmetic and access to both datasets and Table remain functional.
- Storage keys and schemas are unchanged. No migration/reset of pupil data is run.
  The portable upgrade test serves v0.9.3 from its original Git commit, then upgrades
  the same test origin; it does not modify users' real browser data.
- Production bundle is the approved code plus version metadata, without experimental
  batching. PDF worker, exam-index and manifest hashes match the previous production
  release; 3,116 questions, 9,348 individual references and 9,755 R2 objects remain
  represented. The bundle contains no PDFs.
- Read-only preflight verifies all 66 prior production public assets, the existing
  private bucket binding, rollback deployment and protected branch targets. Previous
  Git tags, GitHub releases and production deployment IDs are recorded before release.

## Required publication gates

1. Commit the approved implementation, tests, fixtures and documentation. Push only
   the feature branch and annotated stable tag; never force-push.
2. Publish the verified production bundle through the existing `pymaths-production`
   Pages project/configuration. Its Cloudflare production-branch label is `main`;
   this is deployment metadata and does not move or push Git's main branch.
3. Verify the canonical deployment's exact release commit, successful status and
   private R2 binding. Match all 70 public production asset hashes against the bundle.
4. Run live catalogue/format/mode/responsive checks and live memory smoke checks.
   Confirm v1.0 is displayed and other website assets remain unchanged.
5. Verify all prior recorded deployment IDs, tags and releases are retained. Publish
   the formal GitHub Release with final verification identifiers/results.
6. Fast-forward `codex/cloudflare-production-checkpoint` to the verified release;
   push normally and check local/remote refs. Confirm main unchanged and tree clean.

The formal release is published only after those live checks pass. If a critical
production check fails, publication stops and the existing rollback deployment
remains available through the established Cloudflare rollback procedure.

## Preserved boundaries and limitations

PY Exams v1.2, Worksheets and Games sources/data remain unchanged. Main, GitHub
Pages, DNS and R2 storage are not modified. Historical releases and deployments are
retained. No PWA/mobile-app development or new mathematical function is included.

Physical iPad, physical Safari and screen-reader verification remain outstanding.
Windows WebKit and touch emulation are not physical-device certification. Exact
engine/computational limits, mathematical conventions and local-storage caveats
are detailed in the [release notes](pycalculator-v1.0.0-release-notes.md) and
[Stage E audit](calculator-v1.0-stage-e.md).
