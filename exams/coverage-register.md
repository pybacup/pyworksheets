# PY Exams coverage register

Reviewed: 2026-11-29. This is a documented snapshot; no automatic external-resource discovery is implied.

Current PY Exams banks plus configured Further Maths Pure and Numerical Methods modules; not a catalogue of every examination board or optional module.

[Machine-readable register: every sitting and its evidence](data/coverage-register.json)

| Qualification / board / tier or year / paper | Imported | Missing | Cancelled | Unverified |
| --- | ---: | ---: | ---: | ---: |
| A-Level Further Maths / OCR / Year 1 / Y410/01 | 8 | 0 | 2 | 1 |
| A-Level Further Maths / OCR / Year 1 / Y414/01 | 0 | 8 | 2 | 1 |
| A-Level Further Maths / OCR / Year 2 / Y420/01 | 7 | 0 | 2 | 1 |
| A-Level Further Maths / OCR / Year 2 / Y434/01 | 0 | 7 | 2 | 1 |
| A-Level Maths / OCR MEI / Year 1 / H630/01 | 8 | 0 | 2 | 1 |
| A-Level Maths / OCR MEI / Year 1 / H630/02 | 8 | 0 | 2 | 1 |
| A-Level Maths / OCR MEI / Year 2 / H640/01 | 8 | 0 | 2 | 1 |
| A-Level Maths / OCR MEI / Year 2 / H640/02 | 8 | 0 | 2 | 1 |
| A-Level Maths / OCR MEI / Year 2 / H640/03 | 8 | 0 | 2 | 1 |
| GCSE Maths / Pearson Edexcel / Foundation / 1MA1/1F | 15 | 0 | 2 | 3 |
| GCSE Maths / Pearson Edexcel / Foundation / 1MA1/2F | 15 | 0 | 2 | 3 |
| GCSE Maths / Pearson Edexcel / Foundation / 1MA1/3F | 15 | 0 | 2 | 3 |
| GCSE Maths / Pearson Edexcel / Higher / 1MA1/1H | 15 | 0 | 2 | 3 |
| GCSE Maths / Pearson Edexcel / Higher / 1MA1/2H | 15 | 0 | 2 | 3 |
| GCSE Maths / Pearson Edexcel / Higher / 1MA1/3H | 15 | 0 | 2 | 3 |

## Status definitions

- **imported**: Sitting is represented by indexed questions and stored source files.
- **missing**: Confirmed official resources are listed but not imported locally.
- **cancelled**: The scheduled summer examination sitting was cancelled; no import is expected.
- **unverified**: No local import; external source availability/release/access has not been established.

Summer means May/June; autumn means October/November. Existing index labels and public filters are unchanged.

## Evidence and interpretation

- [OCR official Further Maths resources](https://www.ocr.org.uk/qualifications/as-and-a-level/further-mathematics-b-mei-h635-h645-from-2017/assessment/): unimported Further Maths sittings have confirmed listed resources.
- [Ofqual cancellation record](https://www.gov.uk/government/statistics/entries-and-late-entries-for-gcse-as-and-a-level-2020-to-2021-academic-year/background-information-for-entries-and-late-entries-for-gcse-as-and-a-level-2020-to-2021-academic-year): summer 2020/2021 examinations were cancelled.
- November 2025 GCSE and all listed 2026 sittings are unverified, not confirmed available imports.
- GCSE working space is part of the original question paper, so no separate answer booklet is expected.
- Other boards and unconfigured optional modules are outside this register.

## Maintenance

Run `node tools/exams/coverage.cjs` after an approved import to refresh these files. Run `node tools/exams/check-provenance.cjs` to check the index, extraction provenance and coverage together. Change availability policy only after reviewing official evidence; the tool does not infer public availability from the current date.
