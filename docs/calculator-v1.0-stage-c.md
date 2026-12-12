# PY Calculator v1.0 — Stage C review

Date: 12 December 2026. Status: implemented for staging review only.

Staging: https://calculator-v1-0-stage-c.pymaths-staging.pages.dev/calculator.html

Immutable preview: https://8c868ab3.pymaths-staging.pages.dev/calculator.html

The screen still displays v0.9.3 as requested. Work remains uncommitted on `codex/calculator-v1.0`. No production publication, Git push, DNS, GitHub Pages, main, or R2 storage changes were made.

## Access and supported functions

The existing CATALOG key now opens a temporary grouped function menu. No physical keys were added or repositioned: 44 positions remain, with 42 enabled controls and two placeholders. Full CATALOG/FORMAT refinement remains Stage D work.

| Group | Functions and behaviour |
| --- | --- |
| Counting and percentages | Factorial, permutations nPr, combinations nCr, postfix percentage. Keyboard `!` and `%` are supported. |
| Number operations | Scalable absolute-value bars, GCD, LCM, integer truncation, floor, remainder and modulo. |
| Recurring decimals | Editable whole, non-recurring and recurring fields; exact fraction conversion; recurring-result view with UK dots over the first and last recurring digits. |
| Result displays | Prime factorisation with multiplication signs and superscripts; engineering notation with exponent shifts in threes; return to the standard exact view. |
| Random | Random number in [0,1); inclusive random integer between two integer bounds. |
| Hyperbolic | sinh, cosh, tanh, inverse sinh, inverse cosh and inverse tanh. These functions are independent of the angle setting. |

Inserted functions use the existing structured editor and can be combined with fractions, powers, roots, logs, trigonometry, variables and implicit multiplication. Table definitions use the same engine. Statistics data-entry rules remain unchanged. Result display operations do not alter Ans or calculation history.

## Exact arithmetic and conventions

- Factorials, permutations, combinations, GCD and LCM use BigInt integer arithmetic. Rational operations and recurring-decimal conversion remain exact.
- `0! = 1`; counting functions require exact non-negative integer arguments with `0 ≤ r ≤ n`. Approximate values are not rounded into admissible integer arguments.
- GCD and LCM are non-negative; signs are ignored. GCD(0,0) = 0 and LCM(a,0) = 0.
- Percent means division by 100, not JavaScript modulo. Thus `200 + 10% = 200.1`; a ten-percent increase is `200 × (1 + 10%) = 220`.
- Truncation is towards zero; floor is towards negative infinity. Rem uses `a − b × trunc(a/b)`; Mod uses `a − b × floor(a/b)`. Consequently Rem(-7,3) = -1, Mod(-7,3) = 2, and Mod(7,-3) = -2. These are explicitly distinct conventions.
- Rem and Mod accept exact rational operands and reject a zero divisor. Absolute values preserve supported exact rational, surd and π values.
- Recurring decimals preserve leading zeroes. For example, 1.2 recurring 34 is 611/495. A one-digit repeat has one dot; a longer repeat has dots at its endpoints. Terminating results have no recurring dots; 0 recurring 9 normalises to 1.
- Factorisation of negative integers includes the negative sign. ±1 have no prime factors; zero cannot be prime-factorised.
- Engineering notation is display-only, initially normalised to an exponent divisible by three. Its numerical display has ten significant figures. Shifts do not reduce the stored value's precision.
- Random samples use browser cryptographic randomness, producing an exact rational on a 53-bit grid in [0,1). Random integers use rejection sampling rather than biased modulo reduction. Re-evaluation generates a fresh sample; storing an answer preserves that sample. Rounded display can show 1 near the upper endpoint even though the stored sample is strictly below 1.
- Hyperbolic exact results are returned only when certified: examples include sinh(0)=0, cosh(0)=1, sinh(ln(2))=3/4, cosh(ln(2))=5/4 and tanh(ln(2))=3/5. Other results are marked approximate. No proximity-based rational snapping is used.

## Safety and limitations

| Operation | Bound or limitation |
| --- | --- |
| Factorial | Maximum 500!; no Gamma extension. |
| nPr/nCr | n ≤ 1,000,000; maximum 1,000 product steps, using nCr symmetry; existing 4,096-bit result limit applies. |
| Prime factorisation | Absolute input ≤ 10^12; bounded 50,000 trial candidates plus deterministic primality checks. If unfinished, an explicit work-limit error is returned, never an unverified partial factorisation. |
| Recurring input | Up to 120 total digits and a 60-digit repeating block. |
| Recurring output | Up to 120 fractional digits inspected, a 60-digit period and a 120-digit whole part. Unsupported longer periods report a limit error without changing Ans. |
| Engineering shifts | Three steps in either direction from the normalised display, each changing the exponent by three. |
| Random integers | Inclusive exact integer bounds within ±10^12; at most 64 rejection attempts. No Math.random fallback. |
| Real hyperbolics | acosh requires x ≥ 1; atanh requires -1 < x < 1. Overflow/underflow are errors. Approximate tanh can round to ±1 without becoming exact. |
| Exact comparisons | Irrational truncation/floor use bounded precision refinement. Approximate inputs operate on their represented binary64 values; already-lost upstream precision cannot be recovered. |
| Structured expressions | Existing 512-node, 12-level depth and 4,096-bit arithmetic safeguards are retained. |

Inverse hyperbolic evaluation uses stable near-boundary formulas. Huge exact rational inputs to asinh/acosh use logarithmic evaluation rather than overflowing an intermediate conversion. General symbolic hyperbolic expressions and complex results are outside this implementation.

All individual loops are bounded. A desktop spot measurement recorded approximately 0.7 ms for 500!, 3.5 ms for 1000 choose 500, 7.2 ms for a difficult factorisation reaching its limit, and 36 ms for a 100-row factorial Table. These are observations on this computer, not physical-iPad performance guarantees.

## Verification

| Check | Result |
| --- | --- |
| Calculator Node regression tests | 208 passed, zero failed. |
| Independent new reference values | 226 comparisons, generated with Python integer arithmetic, Fraction and 85-digit Decimal. |
| Independent prime-factor references | 30 cases passed; additional rejection/limit cases passed. |
| Randomness boundaries | Injected endpoint, rejection and retry-limit vectors passed; real samples satisfy bounds. |
| Stage A numerical references | All 204 independent comparisons still pass. |
| Stage B browser regression | 96 input/answer/f/g alignment cases and seven layout variants passed; Classroom persistence, fullscreen, keyboard feedback and radical/cursor geometry retained. |
| Stage C live staging browser | Four desktop/laptop/iPad/mobile viewport profiles passed: menu/keypad entry, recurring dots and editing, absolute bars, prime/engineering displays, exact reload, hyperbolics, random functions, errors and Table isolation. |
| Statistics regression on staging | Paired summary/regression/predictions, validation, independent datasets and seven layout variants passed. |
| Memory/history regression on staging | Exact storage, reload, history/editing, navigation priority and five layouts passed. |

The browser checks use Chromium with touch-enabled viewport emulation; they do not certify physical iPad/Safari hardware. Existing single-variable statistics, regression, Table, settings and state tests are included in the calculator regression suite.

Exact new results were exercised through Ans, variable storage, serialisation and restore. Unsupported output conversions preserve the previous answer. Invalid argument/domain, overflow, bounded-work and malformed-state tests pass.

Evidence is retained under `tmp/py-calculator/v1.0-stage-c/`: `final-unit.log`, `mathematics-check.json`, `staging-browser.log`, `stage-b-regression.log`, `statistics-browser.log`, `memory-browser.log`, and the staging screenshot folder. The reproducible references and tests are in `tests/calculator-stage-c.test.cjs`, `tests/calculator-stage-c.browser.cjs`, and `tests/fixtures/`.

## Preservation and deployment

The temporary bundle contains 69 public assets, 7,747,395 bytes and no PDFs. The preview retains the existing private bucket binding. All 69 staged asset hashes match the prepared bundle. All 66 production assets were verified unchanged; the production deployment remains `12483c08-a051-4d23-948f-b017ad2b9a7e`.

Worksheets, Exams and Games source assets, the examination index and the public PDF manifest are unchanged. The existing Stage A trigonometric implementation was checked unchanged. Historical releases and Stage A/B preview deployments remain available. No PDF or classification processing was performed.

The staged `_headers` and robots configuration retain the established preview configuration; they are not unrelated website source edits. The only website source changes are calculator implementation files. Stage A/B work and audit evidence remain alongside Stage C on the same feature branch.
