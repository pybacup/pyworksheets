# PY Calculator v1.0 — Stage D review

12 December 2026. Staging only; screen version remains **v0.9.3**.

- [Interactive Stage D preview](https://calculator-v1-0-stage-d.pymaths-staging.pages.dev/calculator.html)
- [Immutable deployment](https://2010669d.pymaths-staging.pages.dev/calculator.html)
- [Full 44-key mapping and mode-specific behaviour](calculator-v1.0-stage-d-keypad.md)
- Local screenshot gallery: `tmp/py-calculator/v1.0-stage-d/review.html`

## CATALOG

The temporary external scientific-function dialog has been replaced by an LCD-local two-level catalogue. The casing, LCD dimensions and 44 key positions remain unchanged. The catalogue is internally scrollable, with an anchored heading/back control and navigation/status line. Touch, mouse, arrow keys, EXE/Enter, Tab, 1–9 shortcuts, Home/End and Page Up/Down are supported. DEL/Escape returns one level; AC closes without clearing the expression. Physical keypad navigation retains its selection even when focus moves onto a physical key.

The twelve base categories are:

1. Probability & counting — factorial, permutations, combinations, random number and random integer.
2. Numeric calculations — percent, absolute value, truncation, floor, remainder and modulo.
3. Trigonometry — direct and inverse sine, cosine and tangent.
4. Hyperbolics — direct and inverse sinh, cosh and tanh.
5. Fractions — structured fraction and reciprocal.
6. Recurring decimals — editable recurring literal; applicable recurring-result conversion.
7. Number theory — GCD, LCM; applicable prime factorisation.
8. Powers & roots — square, cube, general power, square/cube/nth root and standard form.
9. Logarithms & exponentials — editable-base log, natural log, powers of ten and e.
10. Constants & memory — π, e, Ans, variables and storing an answer.
11. Statistics — single/paired mode launchers, or current data/results/frequency and paired regression/estimates actions.
12. Function Table — f, g, range/second-function settings and generation.

Answer formats are also exposed when a result is available. There are 44 mathematical insertion routes before contextual tools. Every Stage C function and the existing powers, roots, logarithms, trig, constants and memory insertions have a documented route.

Calculate and Table definitions expose mathematical insertion functions. Statistics data cells and Table range inputs retain their existing number/fraction validation and do not offer irrelevant expression insertions. Table uses independent x and read-only stored constants; no variable-store action is offered there. Opening g(x) explicitly enables the existing second-function option and saves it locally.

## FORMAT

FORMAT now opens a result-dependent LCD chooser rather than immediately toggling the display. The underlying value is never replaced with its formatted text.

| View | Availability and convention |
| --- | --- |
| Standard exact form | Exact values only: integer, simplified rational, supported surd or π expression. Explicit exact integer view can display all stored digits. |
| Decimal | Numerical approximation; NORM 2 thresholds and up to ten significant figures. Very large/small numbers still use scientific notation to remain readable. Approximate values retain ≈. |
| Mixed fraction | Non-integer exact rationals with magnitude greater than one. A leading minus applies to the whole mixed number; the proper fractional part is positive. This is a display assembly, not a new editable input node. |
| Improper fraction | Exact non-integer rationals with magnitude greater than one; numerator and denominator remain reduced. Proper fractions use Standard exact form. |
| Recurring decimal | Exact rational results with a genuinely recurring expansion that fits the existing bounded conversion. Terminating decimals and unsupported long periods are omitted. UK first/last recurring dots are retained. |
| Scientific notation | A normalised power-of-ten numerical view. Uses the saved SCI significant-figure count when SCI is selected, otherwise ten significant figures. |
| Engineering notation | Ten significant figures; exponent divisible by three. In Calculate, Left/Right shifts by three within the existing bounded range; EXE leaves the engineering view without recording another calculation. |
| Prime factorisation | Exact integers of magnitude at least two, within the Stage C factorisation size/work limits. Uses proper superscripts and multiplication signs. 0, ±1, fractions and irrational/approximate results do not offer it. |

Temporary FORMAT selections do not change saved NORM/FIX/SCI settings, Ans, variables or history. They apply to the current displayed answer; the next EXE applies the saved display setting again. Applying display settings also ends a temporary view. FORMAT can be repeated in any order without recalculation or precision loss.

In Statistics results, click or Tab to a result row and use FORMAT; without a selected row, the first result is used. Undefined results offer no conversions. In Table results/detail, FORMAT converts the selected cell's view without changing the generated values or global memory. Redrawing a result view restores its normal rendering. Table's existing keyboard F whole-view exact/decimal shortcut is retained. Engineering exponent shifting is Calculate-specific; Statistics/Table preserve their existing row navigation.

## Keypad and menu consistency

All 44 keys now have an action. The formerly disabled ON and FUNCTION keys now provide safe routes to Calculate and the existing Table editor, respectively. ON does not clear memory and is not a simulated hardware power-off. No new mathematical functions or physical buttons were added in Stage D.

The full audit maps every key, secondary legend and mode-specific behaviour in the linked keypad document. Deliberate duplicate routes (for example π and SHIFT+7) are retained for discovery and keyboard access. Unlabelled SHIFT presses retain their normal action; global navigation keys cancel SHIFT.

TOOLS/display settings now sits inside the fixed LCD, using the same LCD palette and scrollable controls. Variables, HOME and Statistics/Table retain their LCD-local views. Keyboard help remains an external accessible utility dialog so its complete reference is readable; it is not a calculator function panel. Classroom, full screen, automatic viewport scaling and unsupported-input feedback are preserved.

Keyboard help includes F2 CATALOG, F3 FORMAT, F4 HOME and F6 settings, alongside the existing expression shortcuts. No hidden calculation is performed by catalogue selection, backing out, or closing a format menu.

## Verification

The focused calculator Node suite passes **212 tests**, including the Stage A boundary corrections, Stage C independent references and four new Stage D test groups. New tests verify applicability, signed mixed-number construction, repeated formatting/serialisation invariance and complete scientific catalogue routes.

Browser evidence is saved under `tmp/py-calculator/v1.0-stage-d/`:

| Suite | Coverage |
| --- | --- |
| `browser.log` and `staging-browser.log` | Stage D passed locally and on the deployed preview: all 44 insertion routes; applicable/repeated conversions; exact Ans/variables/history; Settings interaction; Statistics, regression and Table context; physical/keyboard/touch selection; four desktop/laptop/iPad/mobile profiles; Classroom; fixed LCD bounds; v0.9.3; zero page errors. |
| `scientific-browser.log` | Stage C scientific/menu regression passed through the new catalogue: counting, percentages, absolute bars, recurring editing/dots, exact reload, factorisation, engineering shifts, hyperbolics, random values, limits, Table isolation and four layouts. |
| `typography.log` | Stage B suite passed: 96 input/answer/f/g alignment cases, continuous radicals, cursor geometry, seven Auto/Classroom layouts, persistence, full screen, keyboard feedback and Stage A UI boundary cases. |
| `memory.log` | Variables, exact persistence, history recall/editing, field-navigation priority, clear/reset, corrupt storage and five responsive profiles passed. |
| `table.log` | Existing Table suite passed: structured functions, exact and error cells, two functions, stored constants and Ans isolation, ranges, x edits, angle/display settings, navigation, persistence, both Statistics modes and seven layouts. |
| `regression.log` | Existing paired-statistics suite passed: summaries, regression and predictions, frequency weighting, incomplete-pair validation, independent datasets, persistence, keyboard/touch controls, undefined cases and seven layouts. |
| `functional.log` | All 44 active physical keys, arithmetic/BIDMAS/fractions/Ans/errors, touch/keyboard, seven responsive profiles, homepage/navigation, Worksheets Google Sheets fixture behaviour and Games filters passed. |

Historical browser tests were updated to choose explicit FORMAT entries through a shared test helper; their numerical expectations are retained. The Stage C test was adapted to the permanent catalogue and now checks that invalid prime factorisation is unavailable rather than offered and rejected afterwards. Browser emulation is Chromium with touch enabled, not physical iPad/Safari certification.

## Preservation and staging integrity

The Stage D bundle contains **70 public assets, 7,762,235 bytes and no PDFs**. All 70 deployed public hashes match the prepared bundle. All 66 production public asset hashes remain unchanged. Production is still deployment `12483c08-a051-4d23-948f-b017ad2b9a7e`.

The values, trig, scientific, structured mathematics, Statistics, regression, Table and state engines have identical hashes to the approved Stage C bundle. No mathematical/classification/source processing was repeated. The question index and public PDF manifest retain their prior hashes, covering 3,116 questions and 9,348 individual PDF references. R2 contents were not modified.

The existing branch remains `codex/calculator-v1.0`, based at `a96cc9f0aafebb63008c3e3e7fc9c7568581614f`. Stage A/B/C work and audit evidence are preserved. No commit, push, production publication, main change, GitHub Pages change or DNS change was made. The private staging bucket binding is unchanged. Earlier staging previews and stable releases remain available.

## Remaining limits

- Stage C arithmetic/exactness and bounded computation limits are unchanged; FORMAT does not manufacture exact values from approximations.
- Longer recurring periods and unfinished factorisations are omitted from applicable formats; no partial or misleading output is shown.
- Mixed fractions are a result view; existing structured fraction input remains the input route.
- Formatting a Statistics/Table cell is temporary to that rendered view. It is not a new saved per-cell display preference.
- Small LCD menus intentionally scroll internally; rows do not enlarge the LCD or casing. Classroom view is available for presentation readability.
- Browser-reserved keys/full-screen availability and physical iPad/Safari interaction remain browser-dependent.
