# AS Further Maths Year 1 Core Pure support audit

Date: 27 November 2026. Integrated locally for review; no commit or push.

## Scope and preservation

- Pulled main successfully: fast-forward from 3e02df1 to 936ae26, bringing in the uploaded archive.
- Matched eight existing OCR Y410/01 Core Pure papers, 2018-2025: 72 existing questions, 480 marks.
- Added 72 official-working-space PDFs and 72 official mark-scheme PDFs.
- All 72 existing compact PDFs and eight original question-paper PDFs retain their original hashes.
- Updated exactly 72 records by adding only seven fields: workingQuestionFile, answerFile, sourcePages, answerBookletFile, answerBookletPages, answerSourceFile, answerSourcePages.
- All 2,817 other records are unchanged. All existing IDs, marks, topics, subtopics, classifications, source metadata, dates and record ordering are unchanged.
- No public HTML/CSS/JavaScript changes were needed. The existing exporter already supports these fields.

## Source coverage

| Year | Questions | Marks | Question-paper pages | Booklet pages | Mark-scheme pages |
| --- | ---: | ---: | ---: | ---: | ---: |
| 2018 | 10 | 60 | 4 | 12 | 11 |
| 2019 | 8 | 60 | 4 | 12 | 15 |
| 2020 | 10 | 60 | 4 | 12 | 12 |
| 2021 | 9 | 60 | 4 | 12 | 14 |
| 2022 | 8 | 60 | 4 | 12 | 13 |
| 2023 | 10 | 60 | 4 | 12 | 21 |
| 2024 | 9 | 60 | 4 | 12 | 19 |
| 2025 | 8 | 60 | 4 | 12 | 23 |
Eight official booklets and eight official mark schemes matched. No additional years without question papers were found in the supplied archive.

## Structure

Existing compact PDFs remain under exams/questions/a-level-further-maths/year-1/pure/<existing-topic>/ocr-y410-01-<year>-q<number>.pdf.

Working PDFs use the same identity under that existing topic folder's working-space/ directory. Answers use exams/answers/a-level-further-maths/year-1/pure/<existing-topic>/ with the same filename.

Complete official sources are preserved under exams/source/a-level-further-maths/year-1/pure/answer-booklets/ and mark-schemes/, with the existing ocr-y410-01-<year> identity and answer-booklet / ms suffixes.

The extraction manifest, tools/exams/further-y1-support-plan.json, records every source/output hash, crop rectangle and page count. Page mappings are one-based physical PDF page numbers, not OCR's printed folio numbers.

Working variants contain the unchanged question content plus its official Printed Answer Booklet regions, preserving every designated response area, diagram and continuation. Regions are grouped only when their full original heights fit.

Official answers embed original OCR vector content: methods, accuracy marks, alternatives, diagrams and guidance. No answers were generated or rewritten.

## Boundary and source-label cases reviewed

- 2018 Q7: mark-scheme pages 8-9 retained.
- 2018 Q10: booklet pages 11-12 retained, excluding copyright matter below the final response area.
- 2019 Q3: unnumbered alternative method on mark-scheme page 8 retained with Q3, pages 7-8.
- 2019 Q4: inverse matrix above the question number preserved using its actual table-row boundary.
- 2020 Q7: unnumbered alternative method at the start of mark-scheme page 10 attached to Q7, not Q8. Q9 continuation across pages 10-11 retained.
- Six 2020 shared-page boundaries were placed in text-free gaps: subtotal font boxes extended slightly below the table rules. No mark-allocation text is clipped or leaked into the following answer.
- 2025 Q5: all three official answer pages 16-18 retained, including alternative methods.
- 2025 Q7: booklet pages 8-9 retain Argand axes and continued response space. Blank page 7 excluded.
- Mark schemes call the May examinations June and the October 2020/2021 examinations November/Autumn. These match by Y410 paper, year, question order and content. Existing May/October metadata remains unchanged.
- Repeated subtotals in alternative solutions (2019 Q8, 2022 Q3, 2025 Q5/Q8) are not additional marks. 2019 Q3(b) gives three individual marks without a separate bracketed subtotal. All existing marks match the question papers.
- Empty Qxx appendix templates, general instructions, generic extra-answer pages, blank pages and contact/footer matter are excluded from individual extracts. Full originals are preserved.

## Checks

- 72/72 records have valid compact, official working-space and official answer PDFs: 216/216 unique references.
- Eight papers, consecutive question numbering, 60 marks each.
- Missing files: 0. Duplicate IDs/identities: 0. Duplicate question/output references: 0. Unresolved mappings: 0.
- All source ranges fit their actual PDF page counts. Source and output hashes verified.
- 11,117 answer/guidance words checked against source rectangles: every complete word belongs to exactly one question region. All 149 booklet question/subpart labels map to the correct question.
- Nineteen focused Node tests passed: Further Year 1 support, practice exporter, A-Level component filter and Higher audit regressions.
- Focused Python source/mapping audit passed.
- Real Chrome browser test passed: topic filters, Select All union of 72 questions, deduplication, mouse/touch selection, both checkboxes default OFF, working-space availability, correct ordered compact/working/answer requests, A4 downloads, desktop/iPad/mobile overflow checks, and failed-answer-fetch reporting without incomplete downloads.
- Visually checked the mixed compact and answer booklets, difficult source boundaries, working-space regions and Argand diagram/continuation. Removed source footer white space found in the initial preview and re-rendered/checked the final answer booklet.
- No whole-repository source-render audit or processing of other question banks.

## Mixed review PDFs

Ten questions / 81 marks across all eight years: 2018 Q1/Q10; 2019 Q3; 2020 Q7; 2021 Q6; 2022 Q3; 2023 Q7; 2024 Q9; 2025 Q5/Q7.

Under output/pdf/further-y1-support/:

- PY-Maths-AS-Further-Core-Pure-Compact.pdf: 3 A4 portrait pages, existing compact questions unchanged.
- PY-Maths-AS-Further-Core-Pure-Working-Space.pdf: 24 A4 portrait pages, retaining the full official response space.
- PY-Maths-AS-Further-Core-Pure-Answers.pdf: 5 A4 portrait pages, official extracts in exact selected order.

All outputs use the unchanged exporter, 595.28 x 841.89 point A4 pages and actual source labels.

## Archive cleanup

All 16 archive PDFs were compared byte-for-byte with the preserved complete source PDFs before removing the redundant root ZIP locally. Its deletion remains uncommitted with the integration.

Original archive SHA-256: 6887ea1df4ad7e2cb0db21b787ed867001648e4c882f62d6ad3ce49a92851ef4.

## Complete question mappings

These are physical PDF page numbers. Exact paths and rectangles are in the manifest.

| Year | Q | Marks | Question paper | Printed answer booklet | Mark scheme |
| --- | ---: | ---: | --- | --- | --- |
| 2018 | 1 | 4 | 2 | 2 | 7 |
| 2018 | 2 | 3 | 2 | 3 | 7 |
| 2018 | 3 | 5 | 2 | 3 | 7 |
| 2018 | 4 | 5 | 2 | 4 | 8 |
| 2018 | 5 | 7 | 2 | 5 | 8 |
| 2018 | 6 | 4 | 2 | 6 | 8 |
| 2018 | 7 | 9 | 2 | 6, 7 | 8, 9 |
| 2018 | 8 | 6 | 2 | 8 | 9 |
| 2018 | 9 | 9 | 3 | 9, 10 | 10 |
| 2018 | 10 | 8 | 3 | 11, 12 | 10 |
| 2019 | 1 | 3 | 2 | 2 | 6 |
| 2019 | 2 | 3 | 2 | 2 | 6 |
| 2019 | 3 | 6 | 2 | 3 | 7, 8 |
| 2019 | 4 | 8 | 2 | 4 | 9 |
| 2019 | 5 | 6 | 2 | 5 | 10 |
| 2019 | 6 | 11 | 3 | 6, 7 | 11 |
| 2019 | 7 | 12 | 3 | 8, 9 | 12 |
| 2019 | 8 | 11 | 3 | 10, 11 | 13, 14 |
| 2020 | 1 | 3 | 2 | 2 | 7 |
| 2020 | 2 | 4 | 2 | 2, 3 | 7 |
| 2020 | 3 | 7 | 3 | 3, 4 | 8 |
| 2020 | 4 | 4 | 3 | 4 | 8 |
| 2020 | 5 | 6 | 3 | 5 | 9 |
| 2020 | 6 | 8 | 3 | 6 | 9 |
| 2020 | 7 | 7 | 3 | 7 | 9, 10 |
| 2020 | 8 | 7 | 4 | 8 | 10 |
| 2020 | 9 | 7 | 4 | 9 | 10, 11 |
| 2020 | 10 | 7 | 4 | 10, 11 | 11 |
| 2021 | 1 | 3 | 2 | 2 | 7 |
| 2021 | 2 | 3 | 2 | 2 | 7 |
| 2021 | 3 | 7 | 2 | 3 | 8 |
| 2021 | 4 | 5 | 2 | 4 | 8 |
| 2021 | 5 | 5 | 3 | 5 | 9 |
| 2021 | 6 | 12 | 3 | 6, 7 | 10 |
| 2021 | 7 | 9 | 3 | 8 | 11 |
| 2021 | 8 | 7 | 3 | 9 | 12 |
| 2021 | 9 | 9 | 4 | 10, 11 | 13 |
| 2022 | 1 | 6 | 2 | 2 | 7 |
| 2022 | 2 | 7 | 2 | 3 | 7 |
| 2022 | 3 | 5 | 2 | 4 | 8 |
| 2022 | 4 | 6 | 2 | 5 | 9 |
| 2022 | 5 | 5 | 3 | 6 | 9 |
| 2022 | 6 | 10 | 3 | 6, 7 | 10 |
| 2022 | 7 | 9 | 4 | 8, 9 | 11 |
| 2022 | 8 | 12 | 4 | 10, 11 | 12 |
| 2023 | 1 | 3 | 2 | 2 | 10 |
| 2023 | 2 | 4 | 2 | 3 | 11 |
| 2023 | 3 | 6 | 2 | 4 | 12 |
| 2023 | 4 | 6 | 2 | 5 | 13 |
| 2023 | 5 | 4 | 3 | 6 | 14 |
| 2023 | 6 | 8 | 3 | 7 | 15 |
| 2023 | 7 | 10 | 3 | 8 | 16 |
| 2023 | 8 | 6 | 4 | 9 | 17 |
| 2023 | 9 | 6 | 4 | 10 | 18 |
| 2023 | 10 | 7 | 4 | 11 | 19 |
| 2024 | 1 | 4 | 2 | 2 | 10 |
| 2024 | 2 | 5 | 2 | 3 | 11 |
| 2024 | 3 | 6 | 2 | 4 | 12 |
| 2024 | 4 | 7 | 2 | 5 | 13 |
| 2024 | 5 | 6 | 3 | 6 | 14 |
| 2024 | 6 | 9 | 3 | 6, 7 | 15 |
| 2024 | 7 | 6 | 3 | 8 | 16 |
| 2024 | 8 | 9 | 4 | 9 | 17 |
| 2024 | 9 | 8 | 4 | 10, 11 | 18 |
| 2025 | 1 | 5 | 2 | 2 | 12 |
| 2025 | 2 | 4 | 2 | 2 | 13 |
| 2025 | 3 | 7 | 2 | 3 | 14 |
| 2025 | 4 | 8 | 3 | 4 | 15 |
| 2025 | 5 | 10 | 3 | 5 | 16, 17, 18 |
| 2025 | 6 | 7 | 4 | 6 | 19 |
| 2025 | 7 | 11 | 4 | 8, 9 | 20 |
| 2025 | 8 | 8 | 4 | 10 | 21 |

## Reproduction

The preserved sources, compact PDFs and manifest are sufficient for generate-further-y1-support.cjs, which refuses to overwrite an unaudited or unexpectedly changed file. The planning script is an import-time tool using the original archive and local inspection baseline; it is not required by the public site.

Focused checks: tests/exams-further-y1-support.test.cjs; tests/exams-practice.test.cjs; tests/exams-component-filter.test.cjs; tests/exams-higher-classification-audit.test.cjs; tests/exams-further-y1-support.browser.cjs; tools/exams/verify-further-y1-support.py. Browser tests use a local PLAYWRIGHT_MODULE setting.
