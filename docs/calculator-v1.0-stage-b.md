# PY Calculator v1.0 Stage B — typography, presentation and keyboard usability

12 December 2026. Branch: `codex/calculator-v1.0`, based on production checkpoint `a96cc9f0aafebb63008c3e3e7fc9c7568581614f`.

[Open Stage B staging](https://calculator-v1-0-stage-b.pymaths-staging.pages.dev/calculator.html) · [Immutable preview](https://97458f61.pymaths-staging.pages.dev/calculator.html) · [Screenshot review](../tmp/py-calculator/v1.0-stage-b/review.html).

**The version label remains v0.9.3**, as requested. This is an unreleased Stage B preview. Stage A and all prior production releases remain preserved; nothing has been committed or pushed.

## Mathematical typography

The native-baseline layout previously limited to Table input now serves Calculate input, structured exact answers, Table f/g and result cells, statistical exact values and memory previews. Ordinary numbers, variables, operators and function arguments share the same baseline. Powers reserve ascent without pushing down the base; logarithm subscripts and inverse-function superscripts use consistent positioning. Binary operators have mathematical spacing, with tighter spacing for unary signs.

Fractions align their bars with the surrounding mathematical axis, including asymmetric numerators/denominators and nested powers, roots and logarithms. Zero-size, aria-hidden baseline markers are renderer-only and never enter mathematical documents, histories or stored values. Table no longer owns a separate fraction-alignment algorithm.

The existing **continuous SVG radical stroke is preserved** and remains measured against the complete radicand. Tall function parentheses now use thin, measured SVG curves rather than magnifying a heavy font glyph. Ordinary parentheses retain the mathematical font. Function labels remain upright and variables italic. The same Cambria/Georgia mathematical stack is used consistently across structured views.

Completed Calculate expressions can reduce their input font when a tall expression would otherwise collide with the bottom-right answer. This is bounded at 16 logical CSS pixels; editing restores the normal input size. The LCD, casing and keypad do not resize. Extremely long/tall input still uses internal scrolling and cursor-following; a continuation tooltip is provided. Ordinary examples fit without unnecessary scrolling. Numerical answers retain their existing single-line formatting, precision and font fitting.

## Auto fit, Classroom and full screen

The external calculator footer now provides **View: Auto fit / Classroom**, **Keyboard help** and **Full screen**. No key was added to or moved within the 44-position physical keypad.

* **Auto fit remains the default.** It accounts for the actual header/footer and preserves the existing maximum size and mobile scrolling policy.
* **Classroom** moves a compact utility bar to the top and hides the normal website header on the calculator page only. The calculator scales proportionally up to 2.2× its natural size when space permits. The PY Maths/Calculator branding and portrait casing remain visible. Selecting Auto fit restores normal navigation.
* The preferred view is stored locally under `pyCalculator.presentation.v1`. Invalid/outdated preferences fall back to Auto fit; blocked storage leaves the selection usable for the current session with feedback.
* **Full screen** uses the browser's standard Fullscreen API and has an explicit exit button. It requires a user gesture, is not automatically re-entered after reload, and is separate from the saved view preference. Unsupported browsers retain Classroom view and disable the unavailable fullscreen action. Fullscreen failure produces feedback rather than breaking the calculator.

Measured widths from the deployed preview:

| CSS viewport | Auto fit | Classroom | Behaviour |
|---|---:|---:|---|
| Desktop 1920×936 | 407 px | 434 px | Fits vertically; no horizontal overflow. |
| Laptop 1366×624 | 251 px | 278 px | Whole casing visible. |
| Whiteboard 1920×1080 | 420 px | 506 px | Approximately 20% larger. |
| Whiteboard 3840×2160 | 420 px | 924 px | 2.2× natural width; proportional controls and LCD. |
| iPad portrait 820×1180 | 440 px | 556 px | Fits vertically. |
| iPad landscape 1180×820 | 349 px | 376 px | Fits vertically. |
| Mobile 390×664 | 374 px | 374 px | Comfortable width retained; vertical scrolling allowed. |

These are browser viewport tests, not claims of physical whiteboard or iPad hardware certification. All tested layouts retain circular buttons, the five-column number pad, all 44 positions and the portrait proportions.

## Keyboard safety and help

Existing structured navigation, history, variable and scientific shortcuts remain available. The help dialog documents individual-key mappings, modifier behaviour and context differences: for example X is standard form in Calculate and independent x in Table, while F is fraction input and FORMAT in Table results. It explicitly explains that typing a function name as a word is not a separate expression-parser interface. Open it using the footer button, **?** or **F1**; Escape closes it and restores focus.

Unicode minus, multiplication, division, π and square-root key events are also recognised as shortcuts to existing operations. No new mathematical functions were added.

Unsupported characters such as **%, ! or comma** now produce an accessible warning instead of being silently dropped without explanation. Input is not rewritten or guessed. Calculate/confirm and Table generation remain paused until the user explicitly checks the expression, deletes or clears. The warning provides its own DEL/AC recovery buttons and does not obstruct the desktop keypad. Enter and the Table Run button are guarded as well as physical EXE, including when keyboard focus leaves the LCD. Pasting into the custom expression editor reports that it is unsupported; clipboard contents are not read. Native statistics/range fields retain their existing literal-input validation.

For example, typing `150*20%` cannot silently evaluate the altered `150×20` as 3000. The user must acknowledge that `%` was not entered or edit/clear the expression first. Percentages and factorials themselves remain deferred to a later stage. Warning state is an in-page editing safeguard, not a new persisted mathematical value.

## Verification

* **96 final staging alignment cases pass:** six representative expressions × Calculate input/answer and Table f/g × desktop/laptop/iPad/mobile. Coverage includes powers, surds, nested roots/fractions, functions and a logarithm containing a fraction of roots and powers. Measured ordinary baseline error is zero; maximum measured fraction-axis deviation is approximately 0.016 unscaled CSS px. Cursor alignment and continuous radical paths are also checked.
* **Seven Auto/Classroom layouts pass**, including both whiteboard sizes, iPad orientations and mobile, with saved-preference reload and actual fullscreen entry/exit in Chrome.
* Keyboard-help, unsupported-character feedback, execution blocking/recovery, Table Run/Enter safety and focused Stage A UI checks pass on the final staging build.
* Existing local structured-editor, fixed-LCD and 56-case Table-alignment suites pass. Final staging memory/history and paired-statistics/regression suites also pass, including separate dataset preservation, keyboard/touch navigation and responsive layouts.
* **Stage A's three engine files are byte-identical** to the approved Stage A build. Its 15 targeted boundary groups were rerun and pass. The already completed 204/204 independent comparisons and 196-test mathematical/state results are reused because no mathematical-engine code changed during Stage B.
* All **67 public staging files** match the final bundle; all **66 production files** remain byte-identical to v0.9.3. The private R2 binding, exam index, PDF manifest and Worker are unchanged. The bundle contains no PDFs.
* Production deployment remains `12483c08-a051-4d23-948f-b017ad2b9a7e`. Main and the production checkpoint remain at their original commits. PY Exams, Worksheets, Games, GitHub Pages, DNS and R2 storage are untouched.

Evidence and screenshots are in [`tmp/py-calculator/v1.0-stage-b/`](../tmp/py-calculator/v1.0-stage-b/), including `staging/report.json`, `hosting-after.json`, browser logs and the screenshot gallery. New focused browser coverage is in `tests/calculator-stage-b.browser.cjs`.

## Scope and remaining limitations

No missing classroom functions were implemented. All Stage A numerical/exact-engine limits remain; presentation settings never change calculation precision. Highly nested expressions can still require internal scrolling, especially while editing at normal font size. The fitted Auto view intentionally permits small controls on short screens; Classroom/fullscreen improve readability when more display space is available, rather than changing the physical keypad design.

Fullscreen support depends on browser/embedding policy. Testing used touch-enabled Chrome emulation; physical iPad Safari, actual classroom boards and assistive-technology certification remain manual review items. Preferences and calculator data stay local to each browser/origin; staging does not share production storage. No production publication, commit or push has occurred.
