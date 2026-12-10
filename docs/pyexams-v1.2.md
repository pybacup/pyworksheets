# PY Exams v1.2 — simplified filters

Branch `codex/pyexams-v1.2`, based on Cloudflare checkpoint
`a8f57a8eeb9a973318a2bd70ea46fe4e46b38fc8`. Approved for production release after successful staging review.

## Filtering hierarchy

| Bank | Visible course controls | Topic controls |
| --- | --- | --- |
| GCSE Higher / Foundation | Qualification, Tier, Exam year, Paper, Series | Existing six topic groups and searchable subtopics |
| A-Level Maths Year 1 / Year 2 | Qualification, Year (Both years by default), Component, Exam year | Skill-level Topics directly, without a redundant Pure/Statistics/Mechanics parent picker |
| Further Maths Pure Year 1 / Year 2 | Qualification, Year, Component, Exam year | Existing mathematical topic groups and subtopics |
| Further Maths Numerical Methods Year 1 / Year 2 | Qualification, Year, Component, Exam year | Existing six numerical topic groups and subtopics |

The displayed A-Level Maths component **Pure** retains the internal value `Core`.
No stored OCR component titles or classifications have been renamed.
Single-board selectors are hidden; multi-board scopes will still display them.
Minimum/maximum marks are in a compact advanced section. Its summary shows an
active range even while collapsed, so the restriction is never silent.

Hidden redundant parent filters are cleared and ignored. Course changes clear
inapplicable tier/year, GCSE paper/series, board, topic/subtopic and marks state.
Reset clears all detail filters, including parent topics. Basket selections remain
independent of filters. Search, multi-selection, Select All and Clear All remain.

## Both years

| Qualification | Displayed component | Questions | Available marks |
| --- | --- | ---: | ---: |
| A-Level Maths | Pure (`Core`) | 373 | 2,086 |
| A-Level Maths | Statistics | 106 | 695 |
| A-Level Maths | Mechanics | 81 | 539 |
| A-Level Further Maths | Pure | 188 | 1,488 |
| A-Level Further Maths | Numerical Methods | 111 | 900 |

Both years is a filter sentinel, not a value written into any question record.
Results are the disjoint union of the two year groups, filtered once, so secondary
routes and Select All cannot duplicate questions. Exam year remains independent.
Source headings in exported questions and answers now include each A-Level
question's actual Year 1/Year 2 metadata; paper codes, sitting, question and marks
continue to come from the individual record.

## Preservation and focused checks

- All 3,116 records and 9,348 unique individual PDF references remain unchanged
  and present. Approved index SHA-256:
  `bf6b26af39ddc211208c791b582d5be6806dcbd0fdfc22d0e9f7389fe518ac6c`.
- No question classifications, identifiers, marks, sources, PDF files or calculator
  code have changed. The staging calculator files match production byte-for-byte.
- Selection algorithms are unchanged: Manual, Random replace/add, exact target
  marks, regeneration, best-effort topic-group balancing, ordering and basket
  deduplication retain their existing behavior.
- 51 focused existing JavaScript regressions and seven new filter/integrity tests
  passed. Three browser suites cover all eight banks, both-year counts and marks,
  secondary routes, stale state, basket preservation, invalid generator inputs,
  closest-total confirmation, ordering, performance, keyboard/touch and responsive
  screenshots.
- Real dialog downloads cover all four PDF combinations. Compact, working-space
  and official-answer samples cover every bank, including a required reading
  insert. Thirty distinct sample PDFs were generated; 38 PDF validation checks
  confirm A4 dimensions, correct source headings and selected-question order.

Review screenshots and PDF samples are under `tmp/pyexams-v1.2/`. The temporary
staging project uses the established PDF delivery binding; tests only read existing
PDFs. Main, GitHub
Pages, production hosting, DNS and R2 storage are unchanged.
