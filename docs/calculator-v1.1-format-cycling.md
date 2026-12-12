# PY Calculator v1.1 — direct FORMAT cycling

12 December 2026. Stage B usability update on `codex/calculator-v1.1`. Screen version remains **v1.0**. No production publication, commit or push.

- [Updated Stage B preview](https://calculator-v1-1-stage-b.pymaths-staging.pages.dev/calculator.html)
- [Immutable deployment](https://4aa11abd.pymaths-staging.pages.dev/calculator.html)
- [Verified offline asset inventory](calculator-v1.1-format-assets.json)
- Screenshots: `tmp/py-calculator/v1.1-stage-b/format-mixed-chromium.png` and `format-menu-chromium.png`, with equivalent Firefox/WebKit images.

## Controls

| Action | Behaviour |
| --- | --- |
| FORMAT / keyboard F3 | Immediately show the next distinct applicable answer representation |
| SHIFT, then FORMAT | Open the complete existing FORMAT menu |
| Keyboard Shift+F3, or S then F3 in Calculate | Open the full FORMAT menu |
| F in Table results/detail | Cycle the selected value through the same implementation |
| Menu arrows, number shortcuts, EXE, DEL/back | Unchanged |

The key has a **Menu** secondary legend and an accessible label describing both actions. Keyboard help explains the shortcuts and selected-value behaviour.

The priority is standard exact form, decimal, mixed fraction, recurring decimal, scientific, engineering and prime factorisation. Improper fraction remains in the full menu; cycling omits it when identical to standard exact form. Only mathematically applicable formats are considered. Other identical renderings are skipped, including integer exact/decimal views, unchanged factorisation of a prime, and matching scientific/engineering representations.

The cycle starts from the currently displayed answer and returns to that original representation, including original FIX/SCI rounding or shifted engineering exponent. New calculations and display-setting changes reset it. Manual format choices start a fresh cycle. Statistics and Table operate on the selected result/cell; Table no longer uses a separate two-format toggle.

For default `7/3`, the cycle is exact fraction → decimal → mixed fraction → recurring decimal → scientific → original fraction. Identical engineering and improper-fraction views are skipped. For `360`, decimal is skipped while scientific, engineering and prime factorisation are distinct.

## Precision and PWA preservation

The formats module supplies ordered candidates. The controller compares rendered signatures that distinguish fractions, powers, radicals and recurring dots rather than comparing rounded values. Actual painted output is also checked for duplicates caused by LCD fitting or notation fallback. The original view is retained separately.

Formatting never converts displayed text back into a mathematical value. Ans, exactness, approximation flags, variables, history and display preferences retain their existing values and codecs. Temporary formats behave as the full menu previously did; saved NORM/FIX/SCI settings remain unchanged and apply to subsequent calculations. Mathematical evaluation modules and codecs were not changed.

Stage A/B atomic verified caches, scope/allowlists, download recovery, installation UI, standalone presentation and safe updates remain intact. Existing staging users may see **Update available**: finish work, close every staging calculator tab/app window, then reopen. No forced activation or cache-clearing shortcut was added.

## Verification

- **48 focused Node tests passed:** cycle ordering/deduplication, applicability, exact/approximate state, existing format routes, session codecs, display settings and PWA safeguards.
- **Focused browser suite passed in Chrome 158, Firefox 153 and WebKit 26.5:** touch/mouse/F3, SHIFT menu/Shift+F3, positive/negative fractions, integers, surds, π, approximations, reset, FIX/SCI restoration, precise Ans/variables, statistics/Table and offline operation. Firefox/WebKit offline checks block origin transport using the established Stage A harness convention.
- **Existing catalogue/FORMAT browser regression passed:** all existing catalogue routes, repeated conversions, exact state, statistics/regression/Table, keyboard navigation, four touch layouts and Classroom. Menu tests now use SHIFT + FORMAT when they require the chooser.
- **Actual staging passed in Chromium, Firefox and WebKit:** cycle and keyboard menu, saved-state preservation and emulated standalone view. Chrome also checked offline reload and cycling on the real preview.
- All **83 public staging hashes** match the final build. All **70 production public assets** and deployment `73089cc4-8084-4737-b2b9-c010dfe8ce9a` remain unchanged.
- Main, the production checkpoint, question banks, PDFs, R2, DNS and other website sections are unchanged.

Final offline fingerprint: `d98d4114a99855fab489815fc455286ee3c87d6654f35a1d3acd02d8cdd7bba8`; **34 assets, 785,463 bytes**, plus the completion marker. Website bundle: **8,327,259 bytes**, no examination PDFs.

These are automated browser-engine/touch/standalone tests, not physical iPad/Safari or OS-installation verification. Existing recurring-decimal, factorisation and exact-engine limits remain unchanged. No new mathematical functions were introduced.

Evidence: `tmp/py-calculator/v1.1-stage-b/format-*` and `format-menu-regression/`. Durable tests: `tests/calculator-format-cycle.test.cjs` and `tests/calculator-format-cycle.browser.cjs`.
