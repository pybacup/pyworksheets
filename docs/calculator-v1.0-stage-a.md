# PY Calculator v1.0 Stage A — critical mathematical corrections

Date: 11 December 2026. Branch: `codex/calculator-v1.0`.
Baseline and unchanged production checkpoint: `a96cc9f0aafebb63008c3e3e7fc9c7568581614f`.

**Review only:** [Stage A staging calculator](https://calculator-v1-0-stage-a.pymaths-staging.pages.dev/calculator.html) · [immutable preview](https://2121cc92.pymaths-staging.pages.dev/calculator.html).

This stage changes only the mathematical engine and adds regression tests. The approved casing, CSS, notation renderer, menus, key positions and calculator HTML are unchanged. Accordingly the on-screen version label still says **v0.9.3**; the URLs above identify this unreleased v1.0 Stage A build. No classroom functions, typography changes or other audit recommendations were implemented. Nothing has been committed or pushed.

## Causes and corrections

### C01 — inverse cosine near ±1

The previous rational-to-number conversion separately truncated numerator and denominator to decimal prefixes, divided them in floating point and rescaled. Even the representable decimal `0.9999999999999999` could become 1. Moreover, converting an even closer exact rational to a binary64 value necessarily loses its difference from 1. Calling native acos on that rounded value returned zero.

The conversion now rounds the **complete rational** to binary64 using integer division and nearest/ties-to-even rounding, including subnormal and overflow boundaries. It does not convert enormous numerator and denominator separately to Infinity or truncate their leading digits.

Inverse cosine uses the stable half-angle formula:

`acos(x) = 2 atan2(√(1−x), √(1+x))`.

The complements are formed in the existing exact engine **before** numerical conversion. Inverse sine uses `atan2(x, √(1−x)√(1+x))`, avoiding endpoint cancellation. Domain comparisons still happen before numerical evaluation. Exact recognised inputs retain their existing rational/surd/π answers; unrecognised inputs remain marked approximate. Negative inputs and DEG/RAD/GRA use the same algorithms with appropriate output units.

### C02 — undefined tangent after approximate intermediates

Originally `0 × e` produced an approximate zero. Adding that to 90 made an approximate angle, bypassing exact-angle recognition. The fallback evaluated native tan using a rounded π/2, whose small nonzero binary residual cosine yielded a large finite answer instead of an error.

The correction has several parts:

* Multiplication by a **provable exact zero** returns exact zero, even with a finite approximate factor. This is an algebraic identity, not rounding or special-angle snapping. An approximate zero by itself remains approximate. Invalid arguments such as `0 ln(-1)` and zero denominators still error before multiplication.
* For approximate DEG/GRA inputs, reduction operates on the actual stored binary64 number as a rational. Represented quarter-turn poles are rejected explicitly with **no epsilon/tolerance band**. Adjacent representable angles remain finite.
* Radian and nonrational-angle evaluation subtracts a quadrant using the existing certified π bounds **before** rounding the residual. Trig functions are evaluated on that small residual and mapped back to the quadrant. This also prevents sign/magnitude errors for precise decimal radians just above or below π/2.
* Exact rational and exact π-based periodic/special-angle paths remain intact. A finite decimal radian literal, or a plain approximation numerically equal to JavaScript's `Math.PI/2`, is not certified as exact π/2 and is not snapped to a pole.

### Preserving inverse information through intermediate values

A finite double cannot retain every tiny departure of an inverse result from 90°/π/2. The engine therefore keeps bounded, verified provenance for numerical inverse-trig results: function, input and angle unit. Direct same-mode forward compositions use mathematical identities, e.g. `cos(asin(x)) = √(1−x)√(1+x)`, instead of taking cos of an already rounded angle. This fixes composed values and prevents a valid large `tan(asin(x))` being mistaken for an asymptote.

Provenance survives the existing Ans, variable, history and Table-context serialisation routes. Restore recalculates and validates it; it does not trust a saved claim. A mismatched saved numerical result does not acquire provenance, invalid proof types are rejected, and nesting is bounded. A plain approximate argument stays approximate through identities: recognised closeness to an exact value is never used as proof. Same-mode identities may recover exact values **only when justified by the original supported exact argument**.

## Before and after

Numerical rows below show the ten-significant-digit display; approximate results retain the LCD's `≈` marker.

| Expression | Mode | v0.9.3 baseline | Stage A |
|---|---|---|---|
| acos(0.9999999999999999) | DEG | 0 | 8.102846845 × 10⁻⁷ |
| acos(0.99999999999999999999) | RAD | 0 | 1.414213562 × 10⁻¹⁰ |
| tan(90 + 0e) | DEG | 1.633123935 × 10¹⁶ | Math ERROR |
| tan(100 + 0e) | GRA | 1.633123935 × 10¹⁶ | Math ERROR |
| tan(π/2 + 0e) | RAD | 1.633123935 × 10¹⁶ | Math ERROR |
| tan(1.5707963267948966) | RAD | 1.633123935 × 10¹⁶ | 5.199850619 × 10¹⁶ |
| tan(1.5707963267948967) | RAD | +1.374823386 × 10¹⁵ | −1.238103707 × 10¹⁶ |
| cos(asin(1−10⁻⁴⁰)) | DEG | 6.123233996 × 10⁻¹⁷ | 1.414213562 × 10⁻²⁰ |
| tan(asin(1−10⁻⁴⁰)) | DEG | 1.633123935 × 10¹⁶ | 7.071067812 × 10¹⁹ |

The independent 85-digit inverse-cosine reference for the first row is `8.1028468454139546935… × 10⁻⁷` degrees. Independent Decimal cotangent expansion around π/2 gives `5.1998506188720270660… × 10¹⁶` and `−1.2381037067143532207… × 10¹⁶` for the two decimal-radian rows, confirming their opposite signs.

Near-pole offsets of ±10⁻¹², ±10⁻³⁰ and ±10⁻¹⁰⁰ were tested in all three angle modes: every supported nonzero offset stays finite, with positive tangent below and negative tangent above the relevant pole. Exact and approximate inverse arguments outside [-1,1] are rejected. Nearby valid values are not promoted to exact special angles.

## Tests and verification

* **196 calculator mathematical/state tests pass:** the existing 181 plus 15 new boundary test groups. New coverage includes 300 rational-conversion checks, binary ties/subnormals/overflow, both inverse endpoints, all units, exact/approximate domain checks, exact-zero identities, poles and representable neighbours, decimal radian residuals, irrational unit conversion, inverse compositions, Ans/variables/reload, forged provenance and Table isolation.
* **204/204 independent numerical comparisons pass**, using the unchanged 85-digit Decimal/Fraction references from the audit. Baseline replay reproduces 202/204; only the two originally failing acos comparisons change from failure to pass. No remaining discrepancy appears in this reference set. Historical audit evidence is retained separately from Stage A results.
* Five local browser suites pass: new Stage A keypad/touch checks, existing memory/history, Table, single-variable statistics and paired statistics/regression. Existing scientific, statistics and Table mathematical tests are included in the 196-test run.
* The deployed **staging** boundary suite passes **27 cases** across laptop, iPad and mobile: all angle modes, real keypad input, proper error display, approximation status, Ans/variable persistence across reload and fixed LCD/keypad geometry. No browser exceptions or write requests were observed.
* **66 staging public asset hashes match** the tested bundle. All **66 production public assets remain byte-identical** to v0.9.3; the production deployment remains `12483c08-a051-4d23-948f-b017ad2b9a7e`. Only `calculator-values.js`, `calculator-trig.js` and `calculator-math.js` differ in public content, plus the established staging-only robots/header directives.
* PY Exams, Worksheets, Games, question index, PDF manifest, delivery Worker and all 3,116 questions/9,348 references are unchanged. No PDFs were uploaded or modified. Production checkpoint/main, GitHub Pages, DNS and R2 storage remain untouched.

The packaging guard detected Windows checkout newline-only differences in six untouched files. Their previously verified production bytes were reused **in the generated bundle only**, after proving newline-normalised equality. No source or approved design was changed to satisfy the guard.

Evidence: [`tmp/py-calculator/v1.0-stage-a/`](../tmp/py-calculator/v1.0-stage-a/), including `independent-before.json`, `independent-after.json`, `unit.log`, browser logs/reports, screenshots and `hosting-after.json`. Regression files: `tests/calculator-boundaries.test.cjs` and `tests/calculator-boundaries.browser.cjs`.

## Remaining mathematical limits

* This remains the existing bounded exact engine plus binary64 approximations, not arbitrary-precision transcendental arithmetic or a complete CAS. Exact rational/π residuals are preserved much closer to a pole than a double-sized offset added through untracked approximate arithmetic.
* Information already lost **before** a trig function cannot be reconstructed from a plain approximate number. For example, a sub-ulp approximate increment added to a large angle can round away; only the represented value then remains. Plain numeric radian approximations are not certificates of exact multiples of π. No broad epsilon snapping is introduced.
* Inverse provenance supports validated, same-angle-mode forward compositions. Arbitrary arithmetic transformations may discard that identity provenance; it is not a general symbolic simplifier. Changing units intentionally interprets the stored numerical angle in the newly selected unit instead of applying a former-unit identity.
* Existing input/bit/term limits remain. Extremely tiny nonzero numerical results can still produce Range ERROR when binary64 or certified-bound limits are exceeded; unsupported huge atan inputs and large generic numerical angles retain explicit range checks.
* Touch-enabled Chrome emulation passed; physical iPad Safari and assistive-technology certification were not performed in Stage A. Appearance and typography findings from the audit are deliberately deferred.

No production release, commit or push has been performed. Review Stage A before authorising any further implementation or publication.
