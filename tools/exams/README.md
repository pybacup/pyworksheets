# GCSE original-working-space variants

The public exporter defaults to the existing compact `questionFile`. Its optional
`Include original exam working space` checkbox selects `workingQuestionFile`.
All 997 GCSE Higher questions have separate working variants; no compact PDF is
overwritten. A-Level and Further Maths retain their current files. The dialog
explains this for mixed selections and disables the option when none is available.

## Regeneration (local development only)

From the repository root:

```sh
node tools/exams/generate-working-questions.cjs
python tools/exams/optimise-working-questions.py
```

Generation uses the existing vendored pdf-lib. The optional lossless optimiser
requires `pypdf` and `pypdfium2` locally; the website gains no Python dependency.
The optimiser accepts a smaller file only after all of its pages render identically
at 72 dpi. It removes unused resources/deduplicates objects and compresses raw
streams without rasterising text or diagrams.

`gcse-working-space-plan.json` contains the original question boundaries from the
approved GCSE extraction: 997 questions, 1,046 source-page crops, and SHA-256 hashes
of all 45 original source PDFs. The pilot's original, pre-compaction boundaries are
included. Coordinates are MediaBox points measured from the top; page numbers
are one-based. A changed source hash causes generation to stop for boundary review.
Shared source pages have separate question regions. All continuation regions stay
in source order. Each region is embedded as one continuous vector crop, retaining
blank space, dotted lines, answer boxes, diagrams, required grids and marks.

The only added index field is `workingQuestionFile`. Generation validates every
question ID and existing `sourcePages` before publishing those references. Future
imports need reviewed boundary entries before regenerating this complete bank.

## Export behaviour and checks

- The checkbox starts unchecked whenever the dialog opens.
- Compact mode uses exactly the existing A4 layout algorithm and compact files.
- Working mode uses the same proportional A4 placement and source labels, with
  no compaction or answer-line removal. Continuations retain separate pages.
- A missing GCSE working variant or failed fetch reports an error and retains
  the basket; it does not silently switch that question to compact mode.
- Other courses keep their existing PDFs in mixed selections, as disclosed in
  the dialog. No A-Level/Further Maths data or PDFs were modified.
- Both modes retain A4 portrait dimensions of 595.28 by 841.89 points.

Tests: `node --test tests/*.test.cjs`, plus
`node tests/exams-working-space.browser.cjs` with `PLAYWRIGHT_MODULE` set to the
installed Playwright package. Existing browser suites also remain applicable.
Set `WORKING_EXPORT_DIR` to save sample booklets and dialog screenshots.

The real-data acceptance sample covers June 2024 P1 Q10 (short algebra), June
2017 P1 Q21 (written proof), June 2024 P1 Q11 (grid), June 2024 P1 Q3 (two-page
question), November 2018 P2 Q13 and November 2022 P3 Q26. It produces four compact
A4 pages or six A4 pages with original working space. The compact sample was
pixel-identical at 72 dpi to the exporter before this feature. The individual
variant tests validate all 997 PDFs and all 1,046 continuation/source regions.


## Official GCSE Higher answer extracts

`gcse-answer-plan.json` is the reviewed extraction plan for all 997 questions.
It records source hashes, question identities, crop regions and answer hashes.
The 23 approved June 2024 P1 pilot extracts are preserved by the full generator.

To reproduce the remaining extracts from the stored official mark schemes:

```sh
node tools/exams/generate-gcse-answers.cjs
```

The generator validates source identities/hashes and adds only `answerFile` to
the question index. It normalizes rotated source pages before vector cropping.
Do not rerun the planning/trim scripts on the audited plan without reviewing
new boundaries; those scripts use inspection caches from the import workflow.

Verification and mixed review sample:

```sh
node --test tests/*.test.cjs
node tests/exams-answers.browser.cjs
python tools/exams/verify-gcse-answer-rendering.py --report /path/to/rendering-audit.json
node tools/exams/create-answers-review-sample.cjs /path/to/output/pdf
```

The browser suite requires `PLAYWRIGHT_MODULE` to point to an installed
Playwright package. PDF rendering verification requires pypdfium2, Pillow
and NumPy. See `exams/gcse-answers-processing-report.md` for coverage,
manual mark-allocation reviews and the final validation results.


## Foundation June 2024 P1 pilot

`foundation-june-2024-p1-plan.json` contains the reviewed compact bands, original
working-space regions, official answer-table crops and hashes for 28 questions
worth 80 marks. It uses the same public data model and exporter as Higher.

Run `node tools/exams/generate-foundation-pilot.cjs` to reproduce its 84 PDFs
from the two stored source files. Existing records are preserved; conflicting
pilot records cause an error. The generator does not process any other paper
or read/delete either ZIP. The pilot-specific planning script is only for
reviewing boundary changes; it should not be treated as an automatic full-bank
classifier or extraction tool.

Run `node tools/exams/create-foundation-pilot-samples.cjs /path/to/output/pdf`
for the five-question, 19-mark review set in compact, working-space and answer
modes. See `exams/gcse-foundation-pilot-report.md` for the classification table
and tests. `tests/test_foundation_pilot.py` independently reconciles source
marks and compares all 147 rendered regions with the originals.

## Complete Foundation bank

`foundation-bank-plan.json` is the reviewed plan for the other 44 papers:
1,232 questions, giving 1,260 Foundation questions including the pilot. It
records all compact bands, original working-space regions, official answer
regions, source hashes, final output hashes and classification evidence.
Required measuring lines, construction space, drawing grids and continuation
subparts are explicitly preserved in the reviewed bands.

`node tools/exams/generate-foundation-bank.cjs` reproduces missing outputs
from stored sources and merges only absent records. Existing records must
match exactly. Existing output files must match their recorded hashes; the
generator stops on unexplained differences. It never overwrites the pilot,
Higher files or non-GCSE records and does not delete either import ZIP.

The planning script uses the import inspection cache. Do not rerun it over
the final audited plan without separately reviewing the proposed changes.
The checked-in plan is sufficient for generation without that cache.

`optimise-foundation-bank.py --report PATH` prunes redundant PDF resources
only in these new files. It accepts smaller files only when every page's
72 dpi render is identical, then updates the plan's output hashes.

Verification and review tools:

```sh
node --test tests/*.test.cjs
python -m unittest discover -s tests -p 'test_*.py'
node tests/exams-foundation-pilot.browser.cjs
node tests/exams-foundation-bank.browser.cjs
python tools/exams/verify-foundation-rendering.py --report /path/to/audit.json
python tools/exams/report-foundation-classification.py
node tools/exams/create-foundation-review-sample.cjs /path/to/output/pdf
```

The full-bank browser test exercises all three papers and both series,
ordered mixed-year exports in both question modes, official answers and an
85-question filtered export. The two Foundation Python suites independently
reconcile all 45 question-paper totals and protect the required thin lines.
See `exams/gcse-foundation-processing-report.md` and
`exams/gcse-foundation-classification-report.md` for the final review.

## OCR MEI Year 1 (2018–2025)

`alevel-y1-bank-plan.json` records original source hashes, crop coordinates,
metadata and output hashes for the 15 papers following the approved pilot.
`alevel-y1-classifications.json` records primary and secondary skills.
`inspect-alevel-y1-boundaries.py` and `plan-alevel-y1-bank.py` consume a
pdfplumber geometry cache (sources.json and inspection/*.json); reviewed
booklet-only figure coordinates are explicit in the planner. The generator
embeds original PDF regions and refuses to overwrite unaudited files. It
does not merge the public index or publish anything.

Focused verification (no whole-repository render audit):

```sh
node --test tests/exams-alevel-y1-bank.test.cjs tests/exams-alevel-y1-pilot.test.cjs
python -m unittest discover -s tests -p 'test_alevel_y1*.py'
node tests/exams-alevel-y1-bank.browser.cjs
node tests/exams-alevel-y1-pilot.browser.cjs
node tools/exams/create-alevel-y1-review-sample.cjs /path/to/output/pdf
```

Chrome browser checks require Playwright (or PLAYWRIGHT_MODULE pointing to
the installed module). See `alevel-y1-processing-report.md` for counts,
preservation checks and the official mark-scheme subtotal inconsistency.

## Provenance and coverage checks

Run `node tools/exams/check-provenance.cjs` before publishing an approved import.
This read-only check reconciles every index record with its existing extraction
manifest, verifies official source hashes, checks source page bounds against the
actual PDFs, detects duplicate/missing references, and verifies the coverage register.
It does not generate PDFs or change public filters.

`sourceFile` / `sourcePages` refer only to the question paper. Booklet-only figures
retain their own `answerBookletFile` / `answerBookletPages`. Official mark-scheme
origins use `answerSourceFile` / `answerSourcePages`; all page numbers are one-based
physical PDF pages, not printed folios. GCSE working space is already in its question
paper, so GCSE does not need a separate Printed Answer Booklet reference.

`apply-provenance.cjs` is the idempotent metadata-only migration for the approved
28 November 2026 changes. It never regenerates PDFs. `provenance.cjs` contains the
shared integrity rules and adapters for the existing Higher, Foundation pilot/bulk,
A-Level and Further Maths manifest formats.

`exams/data/coverage-register.json` is the machine-readable coverage snapshot;
`exams/coverage-register.md` is its human-readable summary. Refresh both with
`node tools/exams/coverage.cjs` after an approved import. Imported, confirmed missing,
cancelled and unverified sittings are distinct. Availability is an explicit dated
policy/evidence snapshot, not inferred automatically from the current calendar year.
Neither coverage file is loaded by the public question filters.

Focused regression: `node --test tests/exams-provenance.test.cjs`.

Full metadata-change regression selection (47 tests):

```sh
node --test tests/exams.test.cjs tests/exams-classification.test.cjs tests/exams-foundation-classification-audit.test.cjs tests/exams-higher-classification-audit.test.cjs tests/exams-component-filter.test.cjs tests/exams-coordinate-geometry.test.cjs tests/exams-year1-secondary-tags.test.cjs tests/exams-practice.test.cjs tests/exams-paper.test.cjs tests/exams-further-y1-support.test.cjs tests/exams-provenance.test.cjs
node tests/exams-component-filter.browser.cjs
node tests/exams-further-y1-support.browser.cjs
```

The browser commands use the existing local Playwright installation via
`PLAYWRIGHT_MODULE`. These checks do not regenerate any stored PDF.

## Further Maths Year 2 Y420 approved pilot snapshot (June 2025)

`further-y2-june-2025-y420-01-plan.json` contains the reviewed source identities,
separate question/booklet/mark-scheme page mappings, crop rectangles, proposed
classifications and hashes for 17 questions / 144 marks. Only the three 2025
source PDFs are extracted. The supplied archive is retained for the later review;
no 2019-2024 question is processed by these tools.

Pilot tools, run separately when needed:

```sh
python tools/exams/plan-further-y2-pilot.py
node tools/exams/generate-further-y2-pilot.cjs
python tools/exams/verify-further-y2-pilot.py
node tools/exams/create-further-y2-pilot-samples.cjs
node --test tests/exams-further-y2-pilot.test.cjs
node tests/exams-further-y2-pilot.browser.cjs
```

The planner uses pdfplumber and the supplied ZIP, re-reading only the stored pilot
sources if its temporary geometry cache is absent. Verification uses pypdfium2
and pdfplumber and never generates PDFs. Browser checks use `PLAYWRIGHT_MODULE`.
All original 2,889 records and their 9,007 existing exam PDFs remain unchanged;
the new manifest is registered with the shared provenance validator. The existing
coverage register initially identified only the 2025 Y420 sitting as imported;
the approved bulk stage below now supersedes that coverage snapshot.

See `exams/reports/further-y2-pilot-audit-2026-11-29.md` and the accompanying
classification/resource reports before any bulk processing or publication.

## Further Maths Year 2 Y420 complete supplied bank (2019-2025)

The six remaining sittings add 99 questions to the unchanged 17-question pilot:
116 questions / 1,008 raw marks, with compact, official response-booklet and
official mark-scheme variants for every question. All 2,889 earlier records and
9,007 original PDFs remain unchanged. The archive is retained pending final review.

`further-y2-bank-plan.json` stores separate source identities, hashes and physical
page/crop mappings. `further-y2-classifications.py` contains individual reviewed
classifications rather than keyword rules. Required booklet-only grids are
explicit compact regions. Adjacent official answer rows sometimes overlap
vertically in different columns; `pieces` preserves each table column in its
original x/y position, without clipping denominators or taking another answer.
The 2024 Q7/Q10 appendix exemplars have explicit question ownership.

```sh
python tools/exams/inspect-further-y2-bank.py
python tools/exams/plan-further-y2-bank.py
node tools/exams/generate-further-y2-bank.cjs
python tools/exams/verify-further-y2-bank.py
python tools/exams/check-further-y2-mark-subtotals.py
node tools/exams/create-further-y2-bank-samples.cjs
node --test tests/exams-further-y2-bank.test.cjs
node tests/exams-further-y2-bank.browser.cjs
node tools/exams/check-provenance.cjs
```

Inspection caches only source geometry under tmp/pdfs/further-y2-bank and can
read the stored originals when the archive is absent. The generator only writes
the six new sittings' variants and appends/reconciles their records, checking
the immutable earlier-bank baseline and unchanged pilot. It does not publish.

See `exams/reports/further-y2-processing-audit-2026-11-29.md`, its JSON summary,
the full classification/page-mapping review and test-results JSON. Mixed samples
are under output/pdf/further-y2-bank. No public UI/assets were changed.

## Further Pure classification standardisation (Year 1 and Year 2)

The approved import manifests above are historical extraction snapshots. Their
classification wording is superseded by `further-pure-taxonomy-review.json`,
which records exact before/after classifications and preservation fingerprints.
`normalise-further-pure-taxonomy.cjs` contains the reviewed canonical skill
mapping and individual-question exceptions. Only the public index's Further
Pure classification fields change; PDFs, source metadata, marks and IDs do not.

Do not rerun a PDF generator or source planner to edit taxonomy. Historical
regression assertions explicitly apply this reviewed migration to the old
classification snapshots and still compare every other metadata field exactly.
The dedicated taxonomy tests protect the full original index, the 2,817
unaffected records and every allowed final classification.

```sh
node --test tests/exams-further-pure-taxonomy.test.cjs
node tests/exams-further-y1-support.browser.cjs
node tests/exams-further-y2-bank.browser.cjs
node tools/exams/report-further-pure-taxonomy.cjs
```

The report generator reads completed regression logs under
`tmp/further-pure-taxonomy/` and writes documentation only. The complete old-label
mapping, question-specific decisions, before/after counts for every label and
exact record changes are in
`exams/reports/further-pure-taxonomy-2026-11-29.md` and its JSON companion.

## Further Maths Year 1 Numerical Methods — Y414 bank

The approved pilot is preserved in `further-y1-nm-june-2025-plan.json`.
`further-y1-nm-bank-plan.json` adds the other seven papers: 51 questions,
420 marks. Combined: 60 questions, 480 marks, 180 individual PDF variants.
`numerical-methods-taxonomy.json` defines the shared six-topic Y414/Y434
hierarchy. Y434 resources are not imported by this workflow.

The final, individually reviewed classification rows, primary-label judgement
calls, published source discrepancies, counts and regression results are in
`exams/reports/further-y1-nm-bank-audit-2026-12-02.md` and its JSON companion.

```sh
python tools/exams/audit-further-y1-numerical-methods.py --all-geometry
python tools/exams/plan-further-y1-nm-bank.py
python tools/exams/prepare-further-y1-nm-correction.py
node tools/exams/generate-further-y1-nm-bank.cjs
node tools/exams/coverage.cjs
node tools/exams/create-further-y1-nm-bank-samples.cjs
node --test tests/*.test.cjs
python -B -m unittest discover -s tests -p 'test_*.py'
node tests/exams-further-y1-nm-pilot.browser.cjs
```

The existing browser-test filename now exercises the full 60-question bank.
Run the other `tests/*.browser.cjs` scripts for the complete browser regression.
Final mixed-year review PDFs are in `output/pdf/further-y1-nm-bank/`.
All practice/answer booklets are A4 portrait; individual source-region assets
retain their natural proportions for the existing exporter.

The bulk generator validates the committed 3005-record baseline, source hashes
and corrected-copy hash before merging. It preserves existing matching variants
and all approved pilot PDFs. Never run extraction generators while integrity
tests are running: tests must read a stable manifest and generated-file snapshot.
The complete import and all nine classification decisions were approved on
2 December 2026. The temporary ZIP was removed only after every one of its
25 source entries matched the preserved original and recorded SHA-256 hash.
No commit/push/deployment is performed by the extraction commands.

Regression tests rebuild missing ignored geometry caches from the preserved
originals with `python tools/exams/cache_further_y1_nm_sources.py`; the ZIP is
not required. Historical preservation checks use the immutable pre-import
commit `fc186d7b5850ff5d13b6fb167ffb7e3a75598098`, so committing the import
does not change the preservation baseline.

### Historical pilot workflow

`further-y1-nm-june-2025-plan.json` holds nine individually reviewed questions
(60 marks), 27 crop variants and separate question/booklet/mark-scheme provenance.
The archive audit preserves all 25 supplied originals (eight source trios plus
the official 2018 correction). Only 2025 is indexed. The 2018 Q3 preview is an
explicit unindexed exception; no other complete paper is split or classified.

```sh
python tools/exams/audit-further-y1-numerical-methods.py
python tools/exams/plan-further-y1-nm-pilot.py
python tools/exams/prepare-further-y1-nm-correction.py
node tools/exams/generate-further-y1-nm-pilot.cjs
node tools/exams/create-further-y1-nm-samples.cjs
node tools/exams/coverage.cjs
node --test tests/*.test.cjs
python -B -m unittest discover -s tests -p test_further_y1_nm_pilot.py
node tests/exams-further-y1-nm-pilot.browser.cjs
node tools/exams/report-further-y1-nm-pilot.cjs
```

The official correction replaces exactly one numeric text operand in a temporary
2018 PDF copy, preserving its original minus glyph, font, position and every
other source pixel. Both preview variants use that copy. Original source files
are never altered. Correction-file identity, notice page, old/new value and
operation are recorded separately in the preview manifest and verification JSON.

The report generator reads completed logs under `tmp/pdfs/further-y1-nm/`.
Browser tests use `PLAYWRIGHT_MODULE`. Review worksheets are under
`output/pdf/further-y1-nm-pilot/`; every final booklet page is A4 portrait.
The full audit/classification report is
`exams/reports/further-y1-nm-pilot-audit-2026-12-02.md`.
These historical pilot commands are superseded by the bank workflow above.
The pilot generator deliberately refuses a bulk-populated index rather than
removing later records. The original archive has now been verified and removed.

## Further Maths Year 2 Numerical Methods — Y434 pilot

Only June 2025 is indexed: eight questions, 60 marks and 24 variants. The
shared `numerical-methods-taxonomy.json` and all Year 1 classifications remain
unchanged. The other six source trios are preserved, not split or classified.
The initial ZIP has one duplicate 2021 question paper in place of a mark scheme;
the separately supplied `2021 NM AL MS.pdf` completes the seven source trios.
Both original root uploads are retained pending approval.

The initial archive inventory is dated 2026-12-02. The completed source inventory,
pilot audit/classification review and sample verification are dated 2026-12-03
under `exams/reports/`. The pilot manifest records separate question-paper,
answer-booklet and mark-scheme pages and hashes. Official Q1(b)/Q5(c) scheme
inconsistencies are documented and preserved, without unofficial corrections.

```sh
python tools/exams/audit-further-y2-numerical-methods.py
python tools/exams/add-further-y2-nm-supplement.py
python tools/exams/plan-further-y2-nm-pilot.py
node tools/exams/generate-further-y2-nm-pilot.cjs
node tools/exams/coverage.cjs
node tools/exams/create-further-y2-nm-samples.cjs
```

These are explicit reproduction commands, not required steps when resuming review.
Do not repeat completed extraction merely to rebuild a report. Read-only review:

```sh
python -B tests/test_further_y2_nm_pilot.py
node --test tests/exams-further-y2-nm-pilot.test.cjs
node tests/exams-further-y2-nm-pilot.browser.cjs
python tools/exams/verify-further-y2-nm-samples.py
node tools/exams/report-further-y2-nm-pilot.cjs
```

Browser tests use `PLAYWRIGHT_MODULE`. The ignored cache can be rebuilt from
verified originals using `cache_further_y2_nm_sources.py`, without regenerating
PDFs. The three complete A4 review booklets are under
`output/pdf/further-y2-nm-pilot/`. No command commits, pushes, deploys, removes
an upload or processes another complete paper.

### Complete Y434 bank (supersedes the pilot-only workflow)

The six-paper manifest `further-y2-nm-bank-plan.json` adds 43 questions to the
unchanged eight-question pilot: 51 questions / 420 marks / 153 variants across
2019-2025. All seven official source trios are preserved. The shared taxonomy
adds only the genuinely assessed supporting skill Sigma notation (2019 Q1);
all 60 Year 1 Numerical Methods records and classifications are unchanged.

The complete individually reviewed classifications, nine new primary-label
choices, topic/subtopic counts, source discrepancies and regression evidence are
in `exams/reports/further-y2-nm-bank-audit-2026-12-03.md` and its JSON companion.
Five required separate-booklet graphs/tables are included in compact variants.
The original ZIP and supplemental 2021 mark scheme are retained for approval.

Explicit reproduction from verified originals:

```sh
python tools/exams/cache_further_y2_nm_sources.py --years 2019 2020 2021 2022 2023 2024
python tools/exams/plan-further-y2-nm-bank.py
node tools/exams/generate-further-y2-nm-bank.cjs
node tools/exams/coverage.cjs
node tools/exams/create-further-y2-nm-bank-samples.cjs
```

The generator checks baseline metadata, every original source hash and every
approved pilot hash, and skips already-matching variants. Never generate PDFs
while tests are reading them. The pilot generator intentionally refuses a
bulk-populated index rather than deleting later questions.

Read-only verification (no need to repeat completed extraction):

```sh
node --test tests/*.test.cjs
python -B -m unittest discover -s tests -p 'test_further_*.py'
node tests/exams-further-y2-nm-pilot.browser.cjs
python tools/exams/verify-further-y2-nm-bank.py
node tools/exams/report-further-y2-nm-bank.cjs
```

The historical browser-test filename now exercises the whole Y434 bank:
six topic routes, 129 populated secondary/topic combinations, Select All and
selection deduplication, 153 previews and all four ordered A4 export modes.
The mixed-year review set is under `output/pdf/further-y2-nm-bank/`.
Final publication remains a separate user-approved step.

### Approved Y434 publication

The complete bank, all nine new and five pilot primary-label choices, and Sigma
notation were approved on 3 December 2026. Both temporary root uploads were
verified against every permanent source copy and then removed as authorised.
All 21 unique originals remain under `exams/source/`; the duplicate 2021 question
paper is not a second indexed paper. See the publication-preflight receipt in
`exams/reports/`. Regression tests require the permanent originals and verify
their hashes; they do not require the redundant ZIP or supplemental root copy.

`report-py-exams-bank-coverage.cjs` records all eight banks and distinguishes
confirmed missing, cancelled and unverified sittings. The real publication
verifier (`tests/exams-publication.live.cjs`) checks 3,116 records, 160 papers,
9,348 PDF URLs, exact original/variant bytes for both Numerical Methods years,
all six Y434 topic routes and all 42 populated tags, basket deduplication and
four export modes across all eight banks. `tests/exams-publication-pdfs.py`
checks the downloaded PDFs for A4, source-heading order, the official 2021 Y434
answers and the unchanged official 2018 Y414 correction. These checks do not
write to the deployed site.
