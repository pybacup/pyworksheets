# AS Further Maths Numerical Methods - completed import audit

Review snapshot: 2 December 2026. The complete import, hierarchy and all nine
classification decisions were subsequently approved for publication. The ZIP
was removed after all 25 source entries were verified against the preserved
originals and recorded hashes. Results below retain the original pre-publication
audit snapshot; publication verification is recorded separately.

## Totals

Companion JSON contains all individual source paths, page arrays, hashes and complete classification records: `exams/reports/further-y1-nm-bank-audit-2026-12-02.json`. Crop manifest: `tools/exams/further-y1-nm-bank-plan.json`.

60 Y414 questions across 8 papers (480 marks). 51 added after the approved 9-question pilot; 60 relative to committed main. 180 individual PDF variants. Overall bank: 3065 questions / 153 imported papers / 9195 individual variants / 9581 distinct referenced PDFs.

## Paper totals

| Year | Series | Questions | Marks |
| --- | --- | ---: | ---: |
| 2018 | June | 7 | 60 |
| 2019 | June | 8 | 60 |
| 2020 | November | 7 | 60 |
| 2021 | Autumn | 7 | 60 |
| 2022 | June | 7 | 60 |
| 2023 | June | 8 | 60 |
| 2024 | June | 7 | 60 |
| 2025 | June | 9 | 60 |

## Main topic counts

Filter counts overlap because individual questions can assess multiple skills; they are deduplicated in results.

| Main topic | Primary | Topic-filter count |
| --- | ---: | ---: |
| Use of technology | 2 | 22 |
| Errors and accuracy | 10 | 50 |
| Solution of equations | 17 | 17 |
| Numerical differentiation | 9 | 12 |
| Numerical integration | 11 | 11 |
| Interpolation | 11 | 11 |

## Subtopic counts

44 distinct tags used. Cobweb diagrams remains a valid unused hierarchy entry; no question was tagged without assessed evidence. Primary + secondary = deduplicated subtopic filter count.

| Subtopic | Primary | Secondary | Filter |
| --- | ---: | ---: | ---: |
| Absolute cell references | 0 | 2 | 2 |
| Absolute error | 1 | 2 | 3 |
| Average rounding error | 1 | 1 | 2 |
| Bisection method | 2 | 0 | 2 |
| Bounds | 4 | 2 | 6 |
| Central difference differentiation | 4 | 4 | 8 |
| Chopping | 0 | 5 | 5 |
| Cobweb diagrams | 0 | 0 | 0 |
| Convergence | 0 | 15 | 15 |
| Difference tables | 1 | 4 | 5 |
| Differentiation | 0 | 3 | 3 |
| Divergence | 0 | 6 | 6 |
| Domains of functions | 0 | 2 | 2 |
| Error accumulation | 0 | 2 | 2 |
| Error propagation | 1 | 12 | 13 |
| Extrapolation to the limit | 4 | 6 | 10 |
| False position method | 3 | 1 | 4 |
| Fixed-point iteration | 6 | 1 | 7 |
| Forward difference differentiation | 3 | 4 | 7 |
| Justifying accuracy | 0 | 35 | 35 |
| Lagrange interpolation | 7 | 0 | 7 |
| Limits | 0 | 1 | 1 |
| Linear approximation | 0 | 6 | 6 |
| Loss of significance | 0 | 2 | 2 |
| Method comparison | 0 | 7 | 7 |
| Midpoint rule | 1 | 5 | 6 |
| Model limitations | 0 | 9 | 9 |
| Newton's forward difference interpolation | 3 | 3 | 6 |
| Newton-Raphson method | 3 | 3 | 6 |
| Numerical stability | 0 | 7 | 7 |
| Order of convergence | 0 | 10 | 10 |
| Order of numerical methods | 0 | 8 | 8 |
| Overflow | 0 | 2 | 2 |
| Polynomial extrapolation | 0 | 5 | 5 |
| Relative error | 3 | 2 | 5 |
| Relaxation | 1 | 5 | 6 |
| Rounding | 0 | 10 | 10 |
| Secant method | 2 | 0 | 2 |
| Simpson's rule | 8 | 2 | 10 |
| Simultaneous equations | 0 | 1 | 1 |
| Spreadsheet formulae | 0 | 15 | 15 |
| Spreadsheet precision | 2 | 4 | 6 |
| Staircase diagrams | 0 | 2 | 2 |
| Standard form | 0 | 5 | 5 |
| Trapezium rule | 0 | 9 | 9 |

## Reusable Y414 / Y434 hierarchy

Six main topics retained. Shared skills may be used in more than one topic route. Canonical hierarchy: `tools/exams/numerical-methods-taxonomy.json`. Future Y434 entries use the same skills; no Y434 questions have been invented or imported.

- **Use of technology:** Spreadsheet formulae; Absolute cell references; Spreadsheet precision; Overflow.
- **Errors and accuracy:** Absolute error; Relative error; Error propagation; Rounding; Chopping; Bounds; Loss of significance; Justifying accuracy; Extrapolation to the limit; Order of convergence; Order of numerical methods; Error accumulation; Average rounding error; Numerical stability.
- **Solution of equations:** Bisection method; False position method; Secant method; Fixed-point iteration; Newton-Raphson method; Relaxation; Convergence; Divergence; Staircase diagrams; Cobweb diagrams; Domains of functions; Method comparison.
- **Numerical differentiation:** Forward difference differentiation; Central difference differentiation; Linear approximation; Method comparison.
- **Numerical integration:** Midpoint rule; Trapezium rule; Simpson's rule; Method comparison.
- **Interpolation:** Lagrange interpolation; Newton's forward difference interpolation; Difference tables; Polynomial extrapolation; Model limitations; Method comparison.
- **Supporting skills:** Standard form; Differentiation; Simultaneous equations; Limits.

Standardised Convergence of iterations → Convergence; Loss of significant figures → Loss of significance; Fixed point iteration → Fixed-point iteration. New assessed skills: Method comparison, Overflow, Numerical stability, Error accumulation, Average rounding error. Existing Limits and Simultaneous equations wording reused. Distinct algorithms and interpolation/extrapolation methods remain separate.

## Complete individual classification review

One row per question; no optional solution tags. The four approved 2025 primary decisions are retained.

| Sitting | Q | Marks | Primary topic | Primary subtopic | Secondary tags | Review reasoning |
| --- | ---: | ---: | --- | --- | --- | --- |
| June 2018 | 1 | 4 | Errors and accuracy | Bounds | Rounding; Error propagation; Numerical stability | Bound numerator and denominator of a gradient; explain instability from nearly equal abscissae. |
| June 2018 | 2 | 4 | Numerical integration | Simpson's rule | Rounding; Justifying accuracy | Apply Simpson to logarithm values; limited input precision prevents a six-decimal guarantee. |
| June 2018 | 3 | 8 | Numerical differentiation | Extrapolation to the limit | Forward difference differentiation; Absolute cell references; Justifying accuracy; Linear approximation | Identify forward differences, explain fixed column, extrapolate derivative and estimate a nearby function value. |
| June 2018 | 4 | 11 | Solution of equations | Fixed-point iteration | Convergence; Divergence; Relaxation; Justifying accuracy | Derive and use fixed-point iteration; compare local convergence at two roots and apply both signs of relaxation. |
| June 2018 | 5 | 13 | Interpolation | Lagrange interpolation | Newton's forward difference interpolation; Difference tables; Polynomial extrapolation; Model limitations | Construct quadratic and cubic share-price models; test fit, constant third differences and long-run limitations. |
| June 2018 | 6 | 8 | Solution of equations | False position method | Spreadsheet formulae; Order of convergence; Convergence; Justifying accuracy | Explain sign-retaining spreadsheet algorithm, root precision and first-versus-second-order ratio analysis. |
| June 2018 | 7 | 12 | Numerical integration | Simpson's rule | Midpoint rule; Trapezium rule; Spreadsheet formulae; Extrapolation to the limit; Order of numerical methods; Justifying accuracy; Method comparison | Use linked quadrature estimates, explain bias and relative accuracy, extrapolate Simpson estimates. |
| June 2019 | 1 | 8 | Solution of equations | Bisection method | Newton-Raphson method; Absolute error; Spreadsheet formulae; Order of convergence; Convergence | Bisection fails at repeated root; bracket the other root and error; analyse atypical first-order Newton convergence. |
| June 2019 | 2 | 8 | Numerical differentiation | Central difference differentiation | Absolute error; Linear approximation; Justifying accuracy | Calculate function error, infer derivative, compute three central differences and justify precision. |
| June 2019 | 3 | 6 | Errors and accuracy | Average rounding error | Rounding; Chopping; Error accumulation; Model limitations | Compare rounding with chopping interest, estimate expected total saving and assess reliability for larger samples. |
| June 2019 | 4 | 5 | Numerical integration | Simpson's rule | Midpoint rule; Trapezium rule; Limits; Justifying accuracy | Assume limiting endpoint value, complete linked quadrature table and justify integral precision. |
| June 2019 | 5 | 8 | Use of technology | Spreadsheet precision | Loss of significance; Overflow; Standard form; Numerical stability | Distinguish display and stored precision, cancellation and numerical overflow in large-power calculations. |
| June 2019 | 6 | 6 | Solution of equations | Secant method | Spreadsheet formulae; Order of convergence; Convergence; Justifying accuracy | Identify secant algorithm from cells, verify root by sign change and infer order between one and two. |
| June 2019 | 7 | 7 | Interpolation | Newton's forward difference interpolation | Difference tables | Use constant third differences to construct cubic polynomial. |
| June 2019 | 8 | 12 | Numerical integration | Extrapolation to the limit | Trapezium rule; Simpson's rule; Spreadsheet formulae; Justifying accuracy | Extrapolate two quadrature sequences using observed nonstandard ratios rather than assuming textbook orders. |
| November 2020 | 1 | 9 | Numerical differentiation | Central difference differentiation | Forward difference differentiation; Order of numerical methods; Standard form; Justifying accuracy | Compute and illustrate finite differences; interpret quarter-ratio as second-order accuracy. |
| November 2020 | 2 | 8 | Errors and accuracy | Relative error | Rounding; Error propagation | Compare propagated relative errors for exp(x squared) and exp(x) squared; explain dependence on order of operations. |
| November 2020 | 3 | 7 | Interpolation | Lagrange interpolation | Bounds; Rounding; Error propagation | Construct quadratic then bound leading coefficient from rounded ordinates. |
| November 2020 | 4 | 8 | Errors and accuracy | Bounds | Rounding; Chopping; Error accumulation; Average rounding error; Model limitations | Bound totals under rounding and chopping and use expected error to choose a budgeting model. |
| November 2020 | 5 | 11 | Numerical integration | Simpson's rule | Trapezium rule; Spreadsheet formulae; Spreadsheet precision; Justifying accuracy | Translate spreadsheet integral, form Simpson estimates and distinguish stored from displayed input precision. |
| November 2020 | 6 | 11 | Solution of equations | Fixed-point iteration | Staircase diagrams; Convergence; Divergence; Extrapolation to the limit; Justifying accuracy | Derive cube-root iteration, draw staircase, explain unstable middle root and extrapolate convergent iterates. |
| November 2020 | 7 | 6 | Solution of equations | Secant method | Numerical stability; Justifying accuracy | Apply secant, explain sensitivity near small denominator and verify attainable root precision. |
| Autumn 2021 | 1 | 5 | Interpolation | Lagrange interpolation | Newton's forward difference interpolation; Method comparison | Construct quadratic and explain why unequal spacing prevents Newton forward interpolation. |
| Autumn 2021 | 2 | 6 | Errors and accuracy | Bounds | Rounding; Error propagation; Numerical stability | Bound reciprocal divided differences; explain large sensitivity and order-of-operations effect. |
| Autumn 2021 | 3 | 5 | Numerical differentiation | Forward difference differentiation | Central difference differentiation; Order of numerical methods; Method comparison | Compute forward differences, explain unavailable central data and compare method orders. |
| Autumn 2021 | 4 | 13 | Solution of equations | Newton-Raphson method | False position method; Order of convergence; Convergence; Domains of functions; Spreadsheet formulae; Justifying accuracy | Illustrate Newton tangent, verify root, explain invalid logarithm/square root, and execute false-position algorithm. |
| Autumn 2021 | 5 | 10 | Numerical integration | Extrapolation to the limit | Simpson's rule; Midpoint rule; Trapezium rule; Justifying accuracy | Complete related quadrature estimates and differences, then extrapolate integral with justified precision. |
| Autumn 2021 | 6 | 9 | Errors and accuracy | Relative error | Error propagation; Spreadsheet formulae; Absolute cell references; Standard form; Model limitations | Model relative error of powers and roots, test fit, explain fixed reference and limits of linear error model. |
| Autumn 2021 | 7 | 12 | Solution of equations | Fixed-point iteration | Central difference differentiation; Convergence; Order of convergence; Relaxation; Spreadsheet formulae; Justifying accuracy | Estimate derivative to test stability, analyse first-order ratios, then accelerate with relaxation. |
| June 2022 | 1 | 7 | Errors and accuracy | Error propagation | Relative error; Chopping; Bounds; Numerical stability; Simultaneous equations | Find coefficient errors and solution bounds for nearly parallel simultaneous equations. |
| June 2022 | 2 | 6 | Numerical differentiation | Central difference differentiation | Justifying accuracy; Linear approximation; Error propagation | Compute two derivatives, justify precision and estimate nearby function error. |
| June 2022 | 3 | 5 | Numerical integration | Simpson's rule | Trapezium rule; Justifying accuracy | Derive Simpson values from trapezia, justify precision and infer concavity from increasing approximations. |
| June 2022 | 4 | 12 | Solution of equations | False position method | Newton-Raphson method; Spreadsheet formulae; Differentiation; Order of convergence; Convergence; Justifying accuracy | Set up false-position sheet and sign updates, derive Newton iteration and analyse its convergence. |
| June 2022 | 5 | 7 | Solution of equations | Fixed-point iteration | Convergence; Divergence; Relaxation; Overflow; Justifying accuracy | Explain convergence at one root and divergence/overflow at the other; stabilise with relaxation. |
| June 2022 | 6 | 10 | Numerical integration | Midpoint rule | Extrapolation to the limit; Spreadsheet precision; Justifying accuracy | Calculate missing midpoint values and differences, explain stored precision and extrapolate integral. |
| June 2022 | 7 | 13 | Interpolation | Lagrange interpolation | Newton's forward difference interpolation; Method comparison; Polynomial extrapolation; Model limitations | Reject unequal-spacing Newton formula, build quadratic/cubic cooling models and adapt long-term behaviour. |
| June 2023 | 1 | 6 | Errors and accuracy | Absolute error | Chopping; Spreadsheet precision; Error propagation; Standard form | Calculate error in a chopped exponential, distinguish stored/display precision and operation-order effects. |
| June 2023 | 2 | 4 | Interpolation | Lagrange interpolation | None | Construct quadratic interpolant through unequally spaced points. |
| June 2023 | 3 | 5 | Errors and accuracy | Bounds | Rounding; Error propagation; Numerical stability | Bound sums and differences in denominators; explain instability from nearly equal subtraction. |
| June 2023 | 4 | 9 | Solution of equations | Fixed-point iteration | Linear approximation; Error propagation; Convergence; Divergence; Relaxation; Justifying accuracy | Estimate function error, iterate stable root and relax unstable rearrangement for the other root. |
| June 2023 | 5 | 9 | Numerical integration | Simpson's rule | Midpoint rule; Trapezium rule; Order of numerical methods; Extrapolation to the limit; Justifying accuracy | Use quadrature relationships and fourth-order error to extrapolate integral. |
| June 2023 | 6 | 9 | Interpolation | Newton's forward difference interpolation | Difference tables; Polynomial extrapolation; Model limitations | Construct cubic dog-mass model, test later observation and reject impossible long-term predictions. |
| June 2023 | 7 | 9 | Solution of equations | Newton-Raphson method | Differentiation; Spreadsheet formulae; Order of convergence; Convergence; Justifying accuracy | Derive Newton iterates and explain atypical first-order behaviour near repeated root. |
| June 2023 | 8 | 9 | Numerical differentiation | Central difference differentiation | Forward difference differentiation; Method comparison; Order of numerical methods; Extrapolation to the limit; Justifying accuracy | Compare actual derivative methods and their order, then extrapolate central-difference sequence. |
| June 2024 | 1 | 3 | Interpolation | Difference tables | Model limitations | Complete differences and reject cubic model because third differences are not constant. |
| June 2024 | 2 | 5 | Use of technology | Spreadsheet precision | Rounding; Relative error | Explain stored-versus-displayed arithmetic with pi and e and compute relative rounding error. |
| June 2024 | 3 | 8 | Interpolation | Lagrange interpolation | Polynomial extrapolation; Model limitations | Fit fitness-score quadratic, predict availability and explain unrealistic later model values. |
| June 2024 | 4 | 11 | Solution of equations | False position method | Newton-Raphson method; Spreadsheet formulae; Order of convergence; Convergence; Justifying accuracy; Method comparison | Draw false-position chords, translate/update sheet, analyse Newton ratios and compare explicit method advantages. |
| June 2024 | 5 | 10 | Numerical differentiation | Forward difference differentiation | Loss of significance; Numerical stability; Linear approximation; Error propagation; Justifying accuracy | Compute derivative table, explain why extremely small step loses accuracy, estimate nearby function error. |
| June 2024 | 6 | 11 | Solution of equations | Fixed-point iteration | Central difference differentiation; Forward difference differentiation; Method comparison; Order of numerical methods; Convergence; Divergence; Relaxation; Justifying accuracy | Iterate one root, compare finite-difference methods, use derivative test and relax unstable second root. |
| June 2024 | 7 | 12 | Numerical integration | Simpson's rule | Midpoint rule; Trapezium rule; Spreadsheet formulae; Order of convergence; Order of numerical methods; Extrapolation to the limit; Justifying accuracy | Interpret changing quadrature estimates and ratio sequence, identify nonstandard Simpson order and extrapolate. |
| June 2025 | 1 | 5 | Solution of equations | Bisection method | Spreadsheet formulae; Justifying accuracy | Bisection spreadsheet algorithm with precision justification. |
| June 2025 | 2 | 4 | Interpolation | Lagrange interpolation | None | Quadratic Lagrange interpolant through unequal abscissae. |
| June 2025 | 3 | 5 | Errors and accuracy | Relative error | Chopping; Rounding; Error propagation | Chopped/rounded relative errors and error propagation through reordered operations. |
| June 2025 | 4 | 8 | Numerical differentiation | Forward difference differentiation | Spreadsheet precision; Justifying accuracy; Error propagation; Linear approximation | Forward differences, stored spreadsheet precision, nearby-value linear approximation and bias. |
| June 2025 | 5 | 7 | Numerical integration | Simpson's rule | Trapezium rule; Order of numerical methods; Spreadsheet formulae; Justifying accuracy; Standard form | Simpson/trapezium relationship, fourth-order analysis and spreadsheet calculations. |
| June 2025 | 6 | 6 | Solution of equations | Relaxation | Fixed-point iteration; Divergence; Convergence; Staircase diagrams; Domains of functions; Justifying accuracy | Domain failure of original fixed-point iteration; derivative stability test and relaxation. |
| June 2025 | 7 | 10 | Interpolation | Newton's forward difference interpolation | Difference tables; Polynomial extrapolation; Model limitations | Newton forward differences, cubic model, extrapolation and long-term limitations. |
| June 2025 | 8 | 7 | Numerical differentiation | Extrapolation to the limit | Central difference differentiation; Justifying accuracy | Central derivative estimates extrapolated to the limit; justify attainable precision. |
| June 2025 | 9 | 8 | Solution of equations | Newton-Raphson method | Order of convergence; Convergence; Justifying accuracy; Differentiation | Newton iteration, explicit differentiation, nonconstant ratios and order of convergence. |

## Primary-label judgement calls for teacher review

These are complete proposed classifications, not unresolved resource matches. All genuine alternative skills listed below already remain searchable as secondary tags.

| Sitting | Q | Marks | Proposed primary | Alternative | Reason |
| --- | ---: | ---: | --- | --- | --- |
| June 2018 | 4 | 11 | Solution of equations / Fixed-point iteration | Relaxation | Fixed-point iteration remains primary because deriving, interpreting and using the unrelaxed iteration precedes the two explicit relaxed cases; all are tagged. |
| June 2018 | 5 | 13 | Interpolation / Lagrange interpolation | Newton's forward difference interpolation | The question constructs both Lagrange and Newton models; Lagrange is the first primary construction and both individual methods remain searchable. |
| June 2019 | 1 | 8 | Solution of equations / Bisection method | Newton-Raphson method | Bisection and Newton analysis share the marks; retain bisection as the question-opening method and expose Newton/order analysis secondarily. |
| June 2019 | 5 | 8 | Use of technology / Spreadsheet precision | Loss of significance | The wider spreadsheet storage/display/overflow investigation makes Spreadsheet precision primary; cancellation remains an explicit secondary skill. |
| Autumn 2021 | 4 | 13 | Solution of equations / Newton-Raphson method | False position method | Newton tangent, accuracy, convergence and domain analysis precede false-position computation; both methods remain searchable. |
| June 2022 | 4 | 12 | Solution of equations / False position method | Newton-Raphson method | Both root algorithms have substantial assessed work; retain the opening false-position algorithm as primary and explicit Newton/differentiation tags. |
| June 2023 | 4 | 9 | Solution of equations / Fixed-point iteration | Relaxation | Fixed-point iteration ties relaxation on calculation marks, with an additional convergence decision; both and the error estimate are tagged. |
| June 2024 | 2 | 5 | Use of technology / Spreadsheet precision | Relative error | Display-versus-stored precision is the organising spreadsheet issue, alongside explicit rounding/relative-error tasks; use both routes. |
| June 2024 | 6 | 11 | Solution of equations / Fixed-point iteration | Central difference differentiation | Root finding is the overarching aim; finite differences are explicitly used to assess convergence and method accuracy, so remain secondary routes. |

## Official source discrepancies

Only the supplied 2018 correction is applied. All other published source issues remain verbatim; QP marks are retained in the index.

- **2018 Q3 — Official correction applied:** Fig. 3 D6 -1.14279594 is corrected to -0.14279594 in compact and working variants only. Original QP, notice and MS remain unchanged. One operand changed; zero pixels outside D6 changed.
- **2020 Q4 — Published mark-scheme typo preserved:** Part (c) prints expected chopping cost 412 × 0.005; the context uses costs chopped to 3 dp, for which the average additional cost is 412 × 0.0005. No unofficial correction applied.
- **2021 Q5 — Published mark-scheme inconsistency preserved:** Part (a), cell F4 gives 0.1317(47194...) but nearby marking guidance says awrt 0.1375. Both are retained as printed.
- **2022 Q4 — Published mark-scheme inconsistencies preserved:** Part (a) has one B1 but no printed [1] subtotal; part (d) has one B1 but prints [2], whereas the QP awards [1]. These balance in the printed subtotal sum. Part (e) intermediate derivative/denominator prints 26x² instead of 26x; the final iteration and original QP use 26x. Index follows QP: 12 marks.
- **2024 Q6 — Published mark-scheme notation preserved:** Part (d) guidance writes a sign-change check using g at the root endpoints, although g is the positive iteration function; f is the equation residual. No unofficial correction applied.
- **2025 Q4 — Pilot source wording preserved:** Part (e) refers to its own answer where the context concerns the part (d) approximation. Preserved unchanged as approved in the pilot.

## Integrity and provenance

- All 3005 committed records are exactly preserved, including classifications, marks, IDs and file paths. The JavaScript regression verifies all 9376 pre-existing exam PDFs against Git blob hashes.
- All 60 questions have compact, official working-space and official answer variants: 180 unique existing paths; no missing IDs, duplicated identities or unresolved paper/booklet/mark-scheme matches.
- All 25 supplied originals retain their SHA-256 values: 8 QPs, 8 booklets, 8 schemes, 1 correction notice. ZIP retained.
- QP, answer-booklet and mark-scheme references/pages remain separate; global manifest validation checks exact paths and physical source-page ranges.
- Question marks independently match brackets in each question paper; every sitting totals 60. Published MS subtotal inconsistencies are documented above.
- Python checks all new crop glyph boundaries, all response subpart labels, official marks and all planned generated-page counts/hashes.
- 2019 Q7 retains the essential blank difference table from its booklet in compact mode; all working response sections remain complete.
- 2018 Q3 uses the one-operand verified correction in both question variants, with correction notice provenance and an explanatory banner. No original overwritten.
- All 64 new compact pages, 56 final official-answer pages and all 35 mixed sample pages visually reviewed. This is an import-specific review, not a whole-repository source-render audit.
- Existing user interface and other banks unchanged.

## Regression results

- JavaScript: 170/170 passed.
- Browser scripts: 18/18 passed. Y414 covers 141 topic/subtopic combinations, filtered Select All, cross-module selection retention, deduplication, 180 preview paths, default-OFF options, four ordered A4 export combinations and 1440/1024/390 widths.
- Python: 27/27 full regression tests passed (303.679 seconds). The existing pilot-render regression also passed.
- After final visual adjustments: 19/19 focused JavaScript tests, 6/6 focused Python tests and the full-bank browser/filter/four-export check passed again. No mathematical content or classifications changed in these final crop adjustments.

## Mixed samples

Eight questions / 64 marks, spanning every year 2018–2025 and all six primary topics. Same selection/order in all three A4 portrait outputs (595.28 × 841.89 pt). Compact: 8 pages; working space: 23 pages; official answers: 4 pages. The corrected 2018 Q3 is included.

- Compact: output/pdf/further-y1-nm-bank/PY-Maths-Numerical-Methods-Practice-Compact.pdf
- Working-Space: output/pdf/further-y1-nm-bank/PY-Maths-Numerical-Methods-Practice-Working-Space.pdf
- Answers: output/pdf/further-y1-nm-bank/PY-Maths-Numerical-Methods-Practice-Answers.pdf

## Coverage and remaining work

Coverage register: {"imported":153,"cancelled":30,"unverified":27,"missing":7}. Y414 2018–2025 is complete; Y434 remains a future bank. No additional Y414 source set is missing in this supplied period. Full classification decisions above await final review before publication.

Local only; ZIP retained; nothing staged, committed, pushed or deployed.
