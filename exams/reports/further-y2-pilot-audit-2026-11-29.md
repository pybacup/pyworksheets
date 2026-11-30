# OCR MEI A-Level Further Maths Year 2 Core Pure: pilot audit

Date: 29 November 2026. Local review only: no commit or push.

## Resource inventory

The supplied A Level Further Core Pure.zip contains 21 PDFs: seven question papers, seven official Printed Answer Booklets and seven official mark schemes. All covers identify Y420/01. The question-paper and booklet dates match within each sitting; mark-scheme year/series labels match the official sitting conventions.

| Series/year | Actual examination date | QP pages | Booklet pages | Mark-scheme pages | Source set |
| --- | --- | ---: | ---: | ---: | --- |
| June 2019 | 2019-06-03 | 8 | 24 | 21 | Complete trio |
| November 2020 | 2020-10-05 | 8 | 24 | 21 | Complete trio |
| Autumn 2021 | 2021-10-04 | 8 | 28 | 25 | Complete trio |
| June 2022 | 2022-05-25 | 8 | 24 | 22 | Complete trio |
| June 2023 | 2023-05-25 | 8 | 24 | 31 | Complete trio |
| June 2024 | 2024-05-22 | 8 | 24 | 39 | Complete trio |
| June 2025 | 2025-05-22 | 12 | 24 | 40 | Complete trio |

- ZIP CRC errors: 0. Duplicate member names: 0. Duplicate PDF content hashes: 0. Missing expected question-paper/booklet/mark-scheme files for supplied sittings: 0.
- The original ZIP remains in the root unchanged. Its SHA-256 is 99f080fe2883f71ec39db971443f7b77859ee7695b20508cec4d54d8b40269f6.
- Only the three 2025 sources were extracted into the public source tree. The six 2019-2024 sets were inventoried by their covers, hashes and page counts in memory; they were not imported, split, classified or processed into questions.
- The 2020 and 2021 covers have October examination dates; their mark schemes call the series November 2020 and Autumn 2021 respectively. These are naming conventions, not mismatches.
- No 2018 or 2026 Y420 sources were supplied. This report does not infer external availability for any additional sitting.
- The usual OCR Formulae Booklet is referenced on the cover but is not part of this archive. No separate question-specific reading insert is supplied or required by this pilot; all diagrams and question-specific shared information are within the questions themselves.

## Complete pilot result

- June 2025 Y420/01 Core Pure, actual examination date 22 May 2025.
- 17 complete questions, numbered 1-17, totalling 144 raw marks: Section A 33; Section B 111. The OCR specification also quotes scaled marks; these were not substituted for the question-paper raw marks.
- 51 individual PDFs: 17 compact, 17 official working-space and 17 official answers.
- 17 index records added under A-Level Further Maths / Year 2 / Pure. The existing OCR board label and Core Pure paper identity are retained.
- Local index total: 2,906. All original 2,889 records retain their exact parsed-JSON SHA-256 baseline b85729fc48f02a78bc0f6986707a2532c4f48d1e46ec2a472b1c92d3c87b3699.
- No original question PDFs, working-space PDFs, answers, classifications, marks, source labels or UI/filter code were changed.

## Proposed classifications

[Full classification table and review choices](further-y2-pilot-classifications-2026-11-29.md)

Ten primary topics are represented: Complex Numbers; Vectors; Series; Matrices; Roots of Polynomials; Polar Coordinates; Calculus; Proof by Induction; Differential Equations; Hyperbolic Functions. Common Y410/Y420 skills reuse existing names. Secondary subtopics and cross-topic entries are included only for genuinely assessed skills, not optional solution methods alone.

## Extraction and provenance

The three complete originals are stored under exams/source/a-level-further-maths/year-2/pure/, with answer-booklets/ and mark-schemes/ subfolders. Names use ocr-y420-01-2025-june with answer-booklet and ms suffixes.

Individual compact files use exams/questions/a-level-further-maths/year-2/pure/<topic-slug>/ocr-y420-01-2025-june-q<number>.pdf. Working variants are beneath each topic folder's working-space/. Answers use the same identity and topic beneath exams/answers/a-level-further-maths/year-2/pure/.

Every record has separate sourceFile/sourcePages, answerBookletFile/answerBookletPages and answerSourceFile/answerSourcePages. Pages are one-based physical PDF pages. Question-paper provenance never includes booklet-only page numbers. The manifest records every crop rectangle, source hash and generated PDF hash.

Full manifest: tools/exams/further-y2-june-2025-y420-01-plan.json. Inventory: exams/reports/further-y2-resource-inventory-2026-11-29.json.

| Q | Marks | Question paper | Official booklet | Official mark scheme |
| ---: | ---: | --- | --- | --- |
| 1 | 4 | 2 | 2 | 11 |
| 2 | 4 | 2 | 2 | 12 |
| 3 | 5 | 2 | 3 | 13 |
| 4 | 7 | 2 | 4 | 14 |
| 5 | 4 | 2 | 5 | 15 |
| 6 | 9 | 3 | 6 | 16 |
| 7 | 8 | 4 | 7 | 17 |
| 8 | 7 | 4 | 8, 9 | 18, 19 |
| 9 | 10 | 5 | 10 | 20, 21, 22 |
| 10 | 4 | 5 | 11 | 23 |
| 11 | 14 | 6 | 12, 13 | 24, 25, 26 |
| 12 | 8 | 6 | 14 | 27, 28 |
| 13 | 11 | 6 | 15 | 29, 30 |
| 14 | 10 | 7 | 16, 17 | 31, 32 |
| 15 | 9 | 7 | 18 | 33 |
| 16 | 12 | 8 | 19, 20 | 34, 35, 36, 37 |
| 17 | 18 | 9 | 21, 22 | 38, 39 |

## Boundary and shared-information checks

- All question introductions and subparts remain together. Q9 retains the complete pentagon/Argand diagram and its shared w definition; Q11 retains the three-dimensional line definitions; Q17 retains the complete tree-modelling scenario, both models and all initial conditions.
- Q6 retains the original polar-curve figure and all parts, without inheriting the next page's Section B heading.
- Q13's opening dy/dx fraction extends above the question-number baseline. The crop was explicitly moved into the preceding whitespace; Q12 does not inherit any of that fraction.
- Every official answer-table page from physical PDF pages 11-39 is retained. Headerless continuations remain attached to their question, notably Q9 page 22, Q11 page 26, Q13 page 30 and Q16 pages 35/37.
- Q14 keeps booklet pages 16-17, including the continued (b) area. Q17 keeps both booklet pages 21-22. Shared source booklet page 2 is split on its actual response-box boundary, retaining complete space for Q1 and Q2.
- Compact versions remove booklet answer space and unnecessary page furniture. Original-working variants retain the designated official response areas, lines, boxes and continuations, with the full question wording included.
- Original vector text/diagrams are embedded proportionally. No answers, wording or mathematics were retyped or AI-generated. Official alternatives and examiner guidance are retained.
- The existing compact A4 exporter and source headings are unchanged. Multiple short questions share pages when they fit; working-space pages retain their full response areas.

## Validation and preservation

- Question numbering, marks and source identities checked against the supplied pilot: 17 questions / 144 marks; no missing or duplicate IDs, files or unresolved source matches.
- 1,362 question-content words, 40 booklet part labels and 5,443 mark-scheme words checked for complete bounding-box ownership in the reviewed crops. No clipped or unassigned text/labels remained.
- All 51 PDFs are readable, have the planned page counts/dimensions, match their recorded SHA-256 hashes and have valid source page ranges.
- Existing 9,007 PDF files are byte-for-byte unchanged: 2,974,462,323 bytes; sorted path/content aggregate SHA-256 609b2e2197c8d146680a670882d1227647ec6dfca6d74272515a29622b751705.
- All 2,889 existing question records and 8,667 existing variant references are unchanged. The 17 pilot questions add 51 variant references; total 8,718. There are 9,061 stored referenced exam PDFs including the three new full sources.
- 53 focused JavaScript regressions passed, with a focused six-test pilot follow-up after finalising Q16 secondary labels.
- Focused Python pilot word/label/marks/source/PDF checks passed. No whole-repository render audit or old-bank source extraction was run.
- Three Chrome suites passed: the new Y420 pilot, existing A-Level component filters and existing Further Year 1 support. The new suite checks 10 topic filters, 17-question Select All union, 51 local HTTP PDF responses, all four export combinations, default-OFF options and desktop/iPad/mobile touch layouts.
- All 17 individual compact questions were rendered and visually checked. All compact and answer sample pages plus representative working-space/continuation pages were visually reviewed.
- Both documented earlier OCR source discrepancies remain preserved in their original PDFs/reports.

## Coverage/integrity integration

The existing provenance validator now includes the Y420 pilot manifest; original mappings are unchanged. The coverage register marks only June 2025 Y420 as imported. Counts are now 139 imported, 21 confirmed missing, 30 cancelled and 27 unverified sittings. The other six Y420 sittings remain unimported pending review.

Historical preservation tests were scoped to their original records so that the new pilot does not invalidate their original hashes. New tests separately require the complete original 2,889-record baseline and all pilot provenance.

## Three sample worksheets

Selection: Q1, Q6, Q9, Q14, Q16 and Q17, in that order: six questions / 63 marks.

- output/pdf/further-y2-pilot/PY-Maths-Further-Year-2-Pilot-Compact.pdf: 4 A4 portrait pages.
- output/pdf/further-y2-pilot/PY-Maths-Further-Year-2-Pilot-Working-Space.pdf: 14 A4 portrait pages retaining the original response space.
- output/pdf/further-y2-pilot/PY-Maths-Further-Year-2-Pilot-Answers.pdf: 6 A4 portrait pages of official OCR extracts in matching order.

All sample pages are 595.28 x 841.89 points. Source headings use actual OCR / Y420/01 / June 2025 / question / marks metadata.

## Review state

Awaiting pilot review. No remaining paper processed; no commit, push or ZIP removal. Proposed primary-label choices for Q8, Q14, Q15 and Q16 are explained in the classification report for teacher review. No source identity/marks matching problem remains.

Developer tools: plan-further-y2-pilot.py, generate-further-y2-pilot.cjs, verify-further-y2-pilot.py and create-further-y2-pilot-samples.cjs. The planner can re-inspect the three stored pilot sources if its temporary geometry cache is absent. No tool processes another examination year.
