# PY Exams provenance and coverage improvements

Review date: 28 November 2026. Applied locally against commit `817d0c3`.
Nothing committed or pushed.

## Exact metadata changes

| Change | Question records |
| --- | ---: |
| Add `answerSourceFile` and `answerSourcePages` from existing GCSE manifests | 2,257 |
| Correct Year 1 A-Level question-only `sourcePages` | 8 |
| Total changed records | 2,265 |
| Records unchanged in every field | 624 |
| Total questions retained | 2,889 |

The GCSE additions cover all 997 Higher and 1,260 Foundation questions. They
use the existing Higher answer manifest, Foundation bulk manifest and Foundation
June 2024 P1 pilot manifest. Page numbers are one-based physical PDF pages.
The different Foundation pilot/bulk coordinate conventions were explicitly handled:
the pilot answer segments use `page`, whereas the bulk segments use `sourcePage`.
No question IDs, marks, classifications, original source file paths, question PDFs,
working PDFs, answer PDFs, question order or public filters were changed.

## Eight source-page corrections

| Question | Previous `sourcePages` | Correct question-paper pages |
| --- | --- | --- |
| June 2018 H630/01 Q11 | 5, 12 | 5 |
| June 2018 H630/02 Q2 | 2, 3 | 3 |
| June 2019 H630/01 Q6 | 1, 4, 5 | 1, 4 |
| November 2020 H630/01 Q5 | 4, 5 | 4 |
| Autumn 2021 H630/01 Q9 | 5, 10 | 5 |
| June 2023 H630/01 Q11 | 1, 7, 12 | 1, 7 |
| June 2023 H630/02 Q12 | 9, 10 | 9 |
| June 2025 H630/02 Q6 | 4, 8 | 8 |

All existing `answerBookletFile` and `answerBookletPages` fields are unchanged.
The corresponding eight record snapshots in `alevel-y1-bank-plan.json` were corrected;
crop rectangles, source associations and PDF hashes were not changed.
The original Year 1 planning code now derives `sourcePages` only from regions whose
source is `question`, preventing booklet-only figures from reintroducing the issue.

## Integrity safeguards

- `tools/exams/provenance.cjs` reconciles every question against reviewed extraction
  manifests, including exact official-answer source files and page arrays.
- It checks unique IDs/question identities/variant paths, required fields, safe and
  existing files, sorted unique positive page arrays, and actual source page bounds.
- Manifest matching also rejects a plausible but incorrect in-range page or a mark
  scheme belonging to another paper, not just out-of-range references.
- `tools/exams/check-provenance.cjs` is the read-only release command. It validates
  official source hashes, actual PDF page counts and the coverage register together.
- `tools/exams/apply-provenance.cjs` is the idempotent metadata-only migration. A
  second run reported zero further changes. It never generates a PDF.
- Historical classification/preservation guards now account for these approved
  provenance fields; their original protected snapshots are retained by projection.
  New exact provenance and protected-record checks cover the added/corrected fields.
- No public HTML, CSS, JavaScript or filter behaviour was changed.

## Coverage register

`exams/data/coverage-register.json` lists every sitting individually, with evidence,
availability status and imported question/PDF counts. `exams/coverage-register.md`
summarises it by qualification, board, year/tier and paper.

| Status | Sittings | Interpretation |
| --- | ---: | --- |
| Imported | 138 | Existing papers represented in the question index |
| Missing | 22 | Official Further Maths resources listed but not imported |
| Cancelled | 30 | Summer 2020/2021 slots across the 15 scoped paper families |
| Unverified | 27 | External release/access not established |
| Total register entries | 217 | Mutually exclusive sitting identities |

Confirmed missing coverage comprises Y414/01 for 2018-2025 and Y420/01/Y434/01
for 2019-2025. Their 2020/2021 autumn sittings are distinct from the cancelled
summer sittings. Evidence links point to OCR's official assessment catalogue.

Unverified entries comprise six November 2025 GCSE sittings, fifteen summer 2026
paper families and six November 2026 GCSE sittings. They are not presented as
confirmed publicly available resources. Other boards and unconfigured optional
modules are outside this explicit register scope.

The register preserves the index's original series labels while using summer/autumn
session identities to reconcile May/June and October/November naming. Existing UI
filters do not load the register. Future approved imports replace missing/unverified
statuses when the register is refreshed; cancelled/imported conflicts are rejected.

## Preservation verification

- Questions: **2,889**, unchanged; no duplicate IDs or question identities.
- Existing compact/working/answer references: **8,667 / 8,667**, unchanged and unique.
- All stored/indexed PDF files after linking the 90 GCSE source schemes:
  **9,007 / 9,007** present.
- Actual question/booklet/mark-scheme source documents checked for page bounds: **324**.
- Missing files, invalid page mappings and conflicting provenance: **0**.
- Before/after snapshot of every stored PDF: **9,007 files / 2,974,462,323 bytes**,
  with identical SHA-256 aggregate over sorted paths and file content hashes:
  `609b2e2197c8d146680a670882d1227647ec6dfca6d74272515a29622b751705`.
- Index comparison with HEAD confirmed only 2,257 additions of each answer-source
  field and eight `sourcePages` replacements. No other question fields changed.
- Both documented OCR discrepancies are preserved: June 2024 H630/02 Q9(b)'s
  printed mark-scheme subtotal and June 2019 H640/01 Q12's original wording/diagram
  inconsistency. Original PDFs and the existing explanatory reports are unchanged.

## Regression results

- **47 tests passed** across provenance/coverage, core index validation, GCSE paper
  filters, Higher/Foundation classification audits, Year 1 approved secondary tags,
  Coordinate geometry, A-Level component filters, practice exporter and Further
  Year 1 support.
- A focused coverage follow-up also passed after adding future-import supersession
  checks. Mutation checks reject missing/duplicated/wrong-source/wrong-page metadata
  and stale coverage status.
- **Two Chrome browser suites passed**: A-Level component/year/filter/Select All
  checks and Further Year 1 topic/selection/compact/working/official-answer exports,
  default-OFF controls, responsive layouts and missing-answer fetch handling.
- No existing PDF regeneration, new source extraction or source-render audit.

The complete focused command is documented in `tools/exams/README.md`; the main
new regression is `node --test tests/exams-provenance.test.cjs`.
