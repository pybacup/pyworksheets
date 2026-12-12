# PY Calculator v1.0 — Stage E release-candidate audit

**12 December 2026 · Staging review only · Screen label v0.9.3**

- [Stage E calculator](https://calculator-v1-0-stage-e.pymaths-staging.pages.dev/calculator.html)
- [Immutable candidate](https://2d487a75.pymaths-staging.pages.dev/calculator.html)
- [Complete 44-key and mode-specific mapping](calculator-v1.0-stage-d-keypad.md)
- Screenshot/HTML review: `tmp/py-calculator/v1.0-stage-e/review.html`.

## Recommendation

**Ready for Stage F release preparation within the agreed PY Calculator v1.0 scope, subject to approval of this candidate.** No unresolved Critical or High mathematical/functional defect was found in the audited cases. This is sampled testing plus source review, not a mathematical proof for every expression or a claim of complete Casio feature equivalence.

Stage E introduces no mathematical functionality and no redesign. Two small confirmed interface issues were corrected and retested in Chromium, Firefox and WebKit. Mathematical engines, classifications and other website sections remain unchanged. No commit, push or production deployment has been performed.

Physical iPad/Safari and assistive-technology testing remain unverified. These must not be inferred from the browser-engine results below. The approved automatic fit can make small legends difficult to read on short screens; Classroom/full screen and the keyboard/help/catalogue routes remain available.

## Complete supported-function inventory

| Area | Supported functions / conventions | Access |
| --- | --- | --- |
| Arithmetic | +, −, ×, ÷, unary signs, brackets, Ans, operator precedence and implicit multiplication. Juxtaposition has priority over explicit multiplication/division: 6÷2(1+2)=1. Powers bind before unary minus: −3²=−9; (−3)²=9. | Keypad/keyboard; structured editor |
| Fractions | Editable stacked and nested fractions; arithmetic within either field; simplification; negative and improper fractions. | Fraction key/F; CATALOG Fractions |
| Powers | Square, cube, general, negative and fractional powers; reciprocals. | Keys/SHIFT; CATALOG Powers & roots / Fractions |
| Roots | Square/cube/nth roots; editable index/radicand; odd real roots of negative numbers. | Keys/SHIFT; CATALOG Powers & roots |
| Exact surds | Supported square-root simplification; sums, differences, products and quotients; simple-denominator rationalisation. Unsupported representations become explicitly approximate. | Shared engine and natural renderer |
| Constants | Exact π polynomial expressions with rational/surd coefficients, cancellation and supported integer powers; numerical e with certified exponential provenance. | π, SHIFT, P/E; CATALOG Constants & memory |
| Standard form | Structured coefficient ×10 to an editable integer power; positive/negative exponents. | ×10ˣ / X; CATALOG Powers & roots |
| Trigonometry | sin/cos/tan and their inverses; DEG (default), RAD and GRA; exact recognised standard angles including supported 15°/75° values and quadrant equivalents. Principal inverse ranges; domain/pole errors. | Trig keys/SHIFT; CATALOG Trigonometry; TOOLS angle unit |
| Logarithms | Common, natural and arbitrary valid base; editable base and argument; mathematically certified rational logarithms and selected exponential/log identities. | log/ln and SHIFT; CATALOG Logarithms & exponentials |
| Exponentials | e to a power; powers of ten; recognised identities retained through codecs where supported. | SHIFT log/ln; CATALOG Logarithms & exponentials |
| Hyperbolics | sinh, cosh, tanh, asinh, acosh, atanh; real domains, stable boundary formulas, certified exact cases; independent of angle unit. | CATALOG Hyperbolics |
| Counting | Factorial, nPr and nCr using bounded exact integers. | ! keyboard; CATALOG Probability & counting |
| Percentage | Postfix divide by 100. 200+10%=200.1, while 200(1+10%)=220. | % keyboard; CATALOG Numeric calculations |
| Absolute/integer operations | Scalable absolute bars, truncation towards zero, floor towards −∞. | CATALOG Numeric calculations |
| Remainder/modulo | Exact rational inputs; Rem=a−b trunc(a/b), Mod=a−b floor(a/b). Rem follows dividend sign; Mod follows divisor sign. % is not modulo. | CATALOG Numeric calculations |
| Number theory | GCD/LCM of exact integers, non-negative result; bounded verified prime factorisation. GCD(0,0)=0; LCM(a,0)=0. | CATALOG Number theory; FORMAT factorisation |
| Recurring decimals | Editable whole/non-repeating/repeating fields; exact rational conversion; conventional UK first/last recurring dots; bounded recurring output. | CATALOG Recurring decimals; FORMAT |
| Random | Cryptographic 53-bit rational sample in [0,1); inclusive bounded random integer using rejection sampling, not biased modulo. | CATALOG Probability & counting |
| Answer formats | Applicable exact, decimal, mixed fraction, improper fraction, recurring, scientific, engineering and prime-factor views. Repeated conversions preserve the original value. | FORMAT; selected CATALOG routes |
| Engineering | Exponent divisible by three; Calculate Left/Right shifts by three within bounded range. EXE leaves the engineering view without adding a calculation. | FORMAT; navigation keys |
| Display/angle settings | NORM 1/2, FIX 0–9 decimal places, SCI 1–10 significant figures, reset; DEG/RAD/GRA. Display rounding does not reduce calculation precision. | TOOLS (settings); saved locally |
| Variables | A–F, x, y, z; insert, store current answer, clear individually/all; exact/provenance codecs. | VARIABLE, SHIFT store and variable shortcuts |
| History | Up to 30 completed structured calculations; recall/edit/recalculate, draft return during navigation, clear history. | Top-level Up/Down; TOOLS memory/history |
| Single-variable statistics | n, mean, Σx, Σx², population/sample variance and SD, minimum/Q1/median/Q3/maximum: all 13 results. | HOME / CATALOG Statistics |
| Frequencies | Optional non-negative integer frequencies, default one, weighted algorithms without observation expansion; zero weights ignored. | Statistics Edit / contextual CATALOG |
| Quartiles | Median of lower/upper halves, excluding the middle item for odd n; singleton quartiles equal its value. | Statistics results |
| Paired statistics | 29 summary rows including marginal moments/order statistics, Σxy and Sxx/Syy/Sxy; separate saved dataset. | Statistics two-variable mode |
| Regression | Least-squares y=a+bx, intercept/gradient, Pearson r, R²; estimated y; inversion of that same fitted equation for x. Undefined/constant/insufficient cases are explicit. | Paired results / contextual CATALOG |
| Function Table | f(x), optional g(x), shared structured engine, independent x, other variables as constants; exact fractional range steps; cell-local errors; x-row edits; saved definitions/settings. Evaluation does not replace global Ans/history/variables. | HOME Table / FUNCTION / CATALOG Function Table |
| Editing | Visible cursor/placeholders, left/right/up/down within all structures, deletion at cursor, touch placement, field exit; natural fraction/power/root/log rendering. | Navigation, DEL, close bracket, touch |
| Modes and menus | Calculate, Statistics, Table; context-sensitive LCD CATALOG/FORMAT; internal scrolling, mouse/touch/keyboard selection and back navigation. All 44 physical controls have actions. | HOME, ON, FUNCTION, CATALOG, FORMAT, TOOLS |
| Presentation | Fixed LCD, circular buttons, automatic viewport fit, optional saved Classroom view, full screen where supported, shortcut help, unsupported-character feedback. | Footer utilities / keyboard help |
| Local state | Variables, exact Ans, history, settings, independent statistics datasets and Table definitions/ranges; defensive bounded restore, local-only storage. | Automatic; explicit clear/reset actions |

The linked keypad document maps every normal and SHIFT action. Unlabelled SHIFT presses retain their normal action. FUNCTION remains a route to Table definitions, not a new facility for f(3) or g(f(x)) inside Calculate. Keyboard E is Euler's constant; use X/×10ˣ for standard form. Data/range/prediction fields accept numeric literals/simple fractions, not the full expression language.

## Independent mathematical accuracy report

### Methods

The new generator `tests/fixtures/generate-stage-e-references.py` imports no calculator code. It uses Python Fraction/integer arithmetic, 100-digit Decimal, independently written trigonometric series, analytic identities and Python's inverse-trig library for moderate inputs. Special zero identities are represented analytically rather than accepting residual series round-off as a nonzero oracle. Exact integer/rational comparisons use cross-multiplied BigInts, including values beyond binary64 range.

Non-exact comparisons generally use relative tolerance 5×10⁻¹² and an absolute floor 10⁻³⁰⁰ for the new references. This is an audit acceptance threshold, not a guarantee of 12 correct decimal digits for every possible ill-conditioned input. Exact/approximate status is asserted separately where the reference establishes it.

| Evidence | Result |
| --- | --- |
| Stage E independent references | **293/293 pass**, including arithmetic/priority, nested fractions/powers/surds/π cancellation, all three angle units, inverse functions, hyperbolics near domains, logs, counting, remainder/modulo and recurring decimals. Also pass inside Chromium, Firefox and WebKit: 879 browser-reference executions. |
| Earlier 85-digit Decimal/Fraction references | **204/204 pass** on the current engine, including both original critical inverse/trig failures. |
| Stage C independent references | **226/226 pass** through the calculator regression suite, plus 30 independently trial-factored integer cases and deterministic RNG rejection/boundary vectors. |
| Independently expanded weighted datasets | **45 datasets; 1,305/1,305 exact rational comparisons pass** for marginal moments/order statistics and fitted coefficients/R². |
| Derived SD/correlation checks | **225/225 pass** against square roots/signs derived from those independent rational references. |
| Focused complete calculator Node suite | **217/217 tests pass**, zero failures, including five new Stage E groups. |

These suite counts overlap in mathematical subject matter and are not a claim of that many unique mathematical techniques.

### Boundary and combined-function findings

- Undefined 0⁰, division by zero, negative even roots, invalid log bases/non-positive arguments, inverse-trig arguments outside [−1,1], exact tangent poles and invalid inverse-hyperbolic domains are rejected.
- Exact inputs close to inverse-trig boundaries remain valid; finite near-pole tangents are not snapped to undefined poles. Approximate values are not turned into exact special angles merely through proximity.
- Integer counting, recurring conversion, rational arithmetic and supported exact surd/π expressions retain exact values. Unsupported symbolic representations remain marked approximate; for example a general nested root can be approximate even when an algebraic simplification exists outside the supported representation.
- Tiny hyperbolic arguments and acosh/atanh boundary complements were independently checked. cosh of a tiny nonzero argument can numerically round to 1 but remains approximate.
- Existing rounding-carry, FIX/SCI/NORM, enormous/tiny exact rational display, overflow/underflow, negative powers and implicit multiplication regression cases pass. Display formats never replace the stored value with rounded text.
- Nested exact and approximate results retain their value and provenance through all applicable FORMAT operations, Ans, variables, history, serialisation/reload and all display-setting families. Preserved log/inverse-trig provenance still gives certified follow-on identities where supported.
- An independent ten-row fractional polynomial/reciprocal Table matches rational reference arithmetic exactly, including the undefined reciprocal cell. Table errors are local and global memory remains isolated.
- Weighted algorithms retain variance/covariance for large offsets and tiny spreads, without subtractive floating-point cancellation or frequency expansion. Existing billion-frequency and singleton/constant edge cases pass.

No new incorrect mathematical answer was confirmed in Stage E. The mathematical-engine asset hashes are unchanged from approved Stages C/D.

## Browser compatibility and interface report

| Browser engine on this Windows computer | New audit | Full CATALOG/FORMAT suite | Five viewport profiles | Full-screen check |
| --- | --- | --- | --- | --- |
| Chromium / installed Chrome 158.0.8127.108 | Pass | Prior Stage D plus final Stage E deployment pass | Pass | Entered/exited |
| Playwright Firefox 153.0 | Pass | Pass | Pass | Entered/exited |
| Playwright WebKit 26.5 | Pass | Pass | Pass | Entered/exited |

Profiles: desktop 1920×936, laptop 1366×624, iPad portrait 820×1180, iPad landscape 1180×820 and mobile 390×664, at standard CSS zoom. Touch-enabled emulation is used. **WebKit on Windows is not a physical Safari or iPad verification.** Browser version numbers describe the installed test engines, not a claim about every released browser version.

The richer catalogue suite covers all 44 mathematical insertion routes, applicable and repeated conversions, menu mouse/touch/arrow/EXE/back navigation, numeric shortcuts, saved precision, memory/history, contextual Statistics/regression/Table actions and Classroom. The final deployed candidate is rechecked end-to-end in Chromium; the two actual source fixes are rechecked on staging in all three engines. Matching deployment hashes establish that the reused engine evidence applies to the candidate.

Additional RC checks cover long input with cursor-following overflow, a 100-digit exact result, hidden LCD scrollbars, fraction/root notation, token baseline probes, fixed casing/LCD geometry, 44 circular keys, no horizontal page overflow, menu/settings containment, unsupported keyboard-input recovery, keyboard help and malformed persisted state. No page errors or non-GET/HEAD requests were observed in these audit sessions.

The Stage B 96-case shared-renderer alignment, seven Auto/Classroom profiles, fullscreen and keyboard-feedback suite passed against Stage D and is reused: Stage E changes no CSS or mathematical rendering. Stage D's existing memory/history, Table, single/paired-statistics and cross-site regression results are also retained, with exact engine hashes verified unchanged.

### Accessibility/readability

Source-colour contrast spot checks give approximately 10.29:1 for LCD text, 10.39:1 for menu text, 9.10:1 for numerical key labels, 5.51:1 for secondary legends against the light casing stop, and 5.34:1 for navigation labels. These are static sRGB pair calculations, not pixel-by-pixel gradient/opacity or formal WCAG certification. Visible focus styles, keyboard routes, menu expanded-state relationships and back/escape paths were inspected.

Automatic fit preserves the whole calculator on short desktop/laptop windows but necessarily reduces displayed label and touch-target sizes. Small secondary legends remain a usability limitation of the approved design. Physical-device readability, VoiceOver/NVDA reading order and semantic interpretation of span/SVG mathematics have not been certified.

## Reliability and performance

Each browser completed **200 rapid synthetic calculations** in eight batches of 25, with completed history capped at 30 and correct final answers. Malformed persisted state for Calculate, both Statistics datasets, Table and presentation settings is safely discarded; invalid calculations leave valid saved variables/history unchanged. Existing expression-depth/node, integer-bit, dataset, range, iteration and factorisation work limits remain enforced.

| Engine | Median synchronous 25-calculation batch | p95 / worst |
| --- | --- | --- |
| Chromium | 9.75 ms | 16.2 ms |
| Firefox | 12 ms | 20 ms |
| WebKit | 21.5 ms | 44 ms |

These are local spot measurements of synchronous event/evaluation work, with animation frames allowed between batches; they exclude complete paint latency and are not production or physical-iPad performance promises. No freeze was observed. Chromium's garbage-collected heap increased from 2,495,916 to 2,673,792 bytes (about 174 KiB) over this exercise. That small sample does not establish an hours-long leak-free soak result. Equivalent reliable heap measurements were unavailable through the Firefox/WebKit API used here.

Fifteen-run local Node samples additionally completed: 500! median 0.20 ms / worst 1.71 ms; nCr(1000,500) 0.69/1.12 ms; bounded difficult factorisation 1.01/4.87 ms; nested composition 0.27/2.20 ms; 160 pairs each weighted by one billion 27.33/40.53 ms; 100-row two-function Table 4.21/7.56 ms. The frequency workload never expands to 160 billion observations. These are observed timings, not enforced device-independent deadlines.

## Prioritised defects and dispositions

| ID / priority | Evidence and reproduction | Expected / resolution | Status |
| --- | --- | --- | --- |
| E01 — Low interface consistency | Calculate 12345 → FORMAT Engineering → FUNCTION → ON. Stage D returned the numerical view to 12345 and removed ENG, whereas HOME preserved it. | Both navigation routes should retain the current Calculate view. Removed FUNCTION's format reset; ENG and exponent shifting now survive FUNCTION/ON and HOME/ON. Ans/history remain unchanged. | Fixed; local and staging three-engine regression. |
| E02 — Low accessibility relationship | CATALOG/FORMAT triggers had expanded-state updates but no `aria-controls` / popup relationship to their shared LCD panel. | Added controls target, dialog popup type and initial collapsed state. No visual/layout change. | Fixed; three-engine open/close assertions. |
| E03 — Test-harness issue, not calculator defect | Early WebKit checks stalled while returning native `document.fonts.ready`/FontFaceSet to Playwright. A direct HTTPS rendering probe worked. | Wait for font readiness and return a boolean rather than a native font object. | Corrected harness; complete WebKit suites subsequently pass. |
| V01 — Medium verification gap | No physical tablet or assistive-technology session was available. Mathematical spans/SVG are not a full MathML accessibility implementation. | Recommended human iPad/Safari and screen-reader pass before any device/accessibility certification. | Open verification limitation, not a confirmed incorrect answer. |
| V02 — Low/Medium approved-design limitation | Short-window automatic scaling makes small legends less readable. | Retain requested fit/casing; use Classroom/full screen where useful; assess on classroom hardware. No redesign in Stage E. | Documented. |

No unresolved Critical/High finding was discovered within this release's implemented scope. Earlier C01/C02 mathematical defects are covered by passing Stage A and new audit checks. No optional new functions were introduced to close parity gaps.

## Known mathematical and product limitations

- Exact rationals are limited to 4,096 bits; expressions to 512 nodes/12 structured levels. Supported surd and π term/power bounds apply. General algebraic simplification is not a computer algebra system.
- Most unsupported transcendental/algebraic results use marked binary64 approximations. Conditioning and input approximation can limit meaningful accuracy; FORMAT cannot restore information already lost. Extreme unrepresentable numerical results raise Range ERROR.
- Factorial ≤500; counting n≤1,000,000 and ≤1,000 product steps; prime factorisation |n|≤10¹² and bounded work. A valid but difficult factorisation can be unavailable rather than returned partially.
- Recurring input: 120 total digits/60 recurring. Output: bounded 120-digit inspection/60-digit period and 120 whole digits. Unsupported periods are omitted from FORMAT. Mixed fractions are a result view; input uses existing fractions.
- Engineering shifting is Calculate-specific and limited to three ±3 steps from normalisation. Temporary formats do not alter saved display settings; the next calculation applies NORM/FIX/SCI again. Statistics/Table formatting is temporary to the rendered result view.
- Random values use a finite 53-bit grid, not continuous real randomness. Inclusive random integer bounds are limited to ±10¹². Rounding can display a random sample as 1 although the stored fraction is below 1.
- Statistics accept at most 160 rows and frequencies ≤10⁹; numeric cells use signed decimal/simple-fraction literals with existing digit limits. Quartiles use the documented median-of-halves convention. Sample statistics require n≥2; constant-variable regression/correlation cases are explicit. Inverted fitted y-on-x regression is not an independent x-on-y fit.
- Function Tables have at most 100 rows. Range and prediction inputs are literals/simple fractions; mathematical expressions belong in the function definitions. The x range is exact; each cell can independently be undefined.
- Local storage is browser/device-specific and can be denied/cleared. Calculate's incomplete input draft is not a saved workbook; completed history and exact stored values are preserved. Reset labels retain their explicit memory/history/settings scope; datasets have separate clearing controls.
- Functions outside the agreed implementation remain absent: DMS/sexagesimal entry and conversion, polar/rectangular coordinate conversion, per-value angle overrides, nonlinear regression, statistical-result insertion/storage into Calculate, data sorting, shared f/g calls from Calculate, equation solving, probability distributions and graph plotting. These are not silently advertised as supported and were not added during this audit.

## Preservation and release state

Only **two public assets differ from Stage D**: `assets/calculator.js` (E01) and `assets/calculator-functions-ui.js` (E02). All mathematical, Statistics/regression, Table and state engines are byte-identical to the approved Stage C/D bundle. Audit tests/reference fixtures/documentation were added or updated separately.

The Stage E bundle has 70 public assets, 7,762,463 bytes and no examination PDFs. All 70 staged hashes match the prepared bundle. All 66 production public hashes are unchanged; production remains deployment `12483c08-a051-4d23-948f-b017ad2b9a7e`. The existing private bucket binding is unchanged; no R2 content was written.

The index and manifest retain their approved hashes and 3,116-question / 9,348 individual-PDF-reference structure. Worksheets, Games, Exams, DNS, GitHub Pages, main and the production checkpoint are unchanged. Previous previews and releases are preserved. Work remains uncommitted on `codex/calculator-v1.0`; the screen version is v0.9.3 until Stage F.

Evidence: `tmp/py-calculator/v1.0-stage-e/` contains `unit.log`, `independent-results.json`, `performance.json`, `contrast.json`, each engine's `report.json`, Firefox/WebKit full interface reports, before/fixed mode evidence, final staging reports, `candidate-delta.json`, `integrity.json`, deployment log and `hosting-after.json`. Reproducible new references and tests are in `tests/calculator-stage-e*.cjs` and `tests/fixtures/generate-stage-e-references.py` / `calculator-stage-e-references.json`.
