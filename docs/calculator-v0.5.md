# PY Calculator v0.5

Branch `codex/calculator-v0.5`, based on production checkpoint
`211dd846cfd5e97dd713b6d182113773039ef423`. Stable release: `pycalculator-v0.5.0`. Production: https://pymaths.co.uk/calculator.html.

## Controls and standard form

- ×10ˣ inserts a structured standard-form value, with an editable superscript
  exponent. It captures the preceding operand as the coefficient; with no operand,
  the coefficient is 1. Up/Down switch coefficient and exponent; Left/Right traverse
  the fields. Exponents must evaluate to exact integers.
- The direct π key and SHIFT 7 enter π. SHIFT 8 or SHIFT π enters e.
- The existing ••• / TOOLS key opens Display settings.
- Keyboard: X standard form, P π, E e. Existing F fraction, ^ power, R root,
  S SHIFT, arrow navigation, Enter and Esc are retained.

The standard-form key uses Casio CW+ **Sci Notat** grouping: `100÷2×10²`, entered
using ×10ˣ, is `100÷(2×10²) = 1/2`. An explicit × followed by an ordinary power of
10 remains an ordinary multiplication: `100÷2×(10²) = 5000`. Standard form is an
atom within fractions, powers, roots, brackets and implicit products. The coefficient
need not already be normalised when entered; numerical scientific answers are.

## Display settings

The dialog supports native labels, focus trapping, Escape/Cancel, return of focus
to TOOLS, and 44px controls. Settings persist locally when browser storage is
available; malformed stored settings fall back to defaults. Reset changes only
display settings, preserving the expression and exact Ans.

| Mode | Numerical display |
| --- | --- |
| NORM 1 | Up to 10 significant figures; scientific below 10⁻² or at/above 10¹⁰ |
| NORM 2 (default) | Up to 10 significant figures; scientific below 10⁻⁹ or at/above 10¹⁰ |
| FIX 0–9 | Specified decimal places, with trailing zeros |
| SCI 1–10 | Specified significant figures, with trailing zeros and superscript exponent |

Rounding is half away from zero. A mantissa rounding to 10 increments the exponent
and is normalised again. Negative rounded zero is displayed without a minus.
NORM threshold decisions account for rounding carries. FIX uses scientific output
with 10 significant figures for magnitudes at/above 10¹⁰ (including a rounding carry
to that boundary). If a numerical answer cannot fit even after modest font reduction,
the LCD can use scientific notation without changing internal values.

FIX/SCI select numerical output by default. FORMAT can still recover the supported
exact answer. NORM preserves the established exact-answer behaviour; applying a
setting previews the current answer numerically. The LCD mode indicator records
the selected mode. All display functions are pure and never round the stored value.

## Exact constants and mathematical limits

`calculator-constants.js` extends the existing rational/surd arithmetic with bounded
Laurent polynomials in π, using exact rational/surd coefficients. This supports
rational coefficients, integer π powers, like-term collection, multiplication,
monomial division, and polynomial long division when the remainder is exactly zero.
For example, `π/π = 1`, `(π²−1)/(π−1) = π+1`, and `π√2/√8 = π/2`.

An unsupported denominator such as `1/(π+1)` becomes an explicitly marked **≈**
approximation. This is not a general symbolic algebra system. Non-integral powers
or roots of π expressions are exact only when the supported monomial/root rules
resolve them; otherwise they become approximations. e is explicitly approximate,
using JavaScript's double-precision Math.E; it has no symbolic cancellation engine.
Approximate values remain approximate through Ans and subsequent arithmetic.

Exact π formatting uses rational intervals calculated from Machin's identity and
alternating arctangent series, bounding the remainder and integer truncation errors.
The symbol π remains exact in calculations; the interval is used only for numerical
display/conversion. No trigonometric or logarithmic functions are exposed.

Additional bounds: 16 π terms, π powers −16 through +16, and the inherited 16-term
surd coefficient field, 4,096-bit rational components, 512 expression nodes and
12 nesting levels. Crossing symbolic representation bounds uses a marked numerical
approximation where possible; numerical overflow, detected underflow and unresolved
interval cancellation produce Range ERROR. Existing real-domain/zero-division
Math ERROR and incomplete-input Syntax ERROR behaviour is preserved. Large exact
standard-form rationals may exceed a physical Casio's numerical range; the inherited
BigInt limits apply rather than silently converting to Infinity.

`calculator-display.js` is separate from calculation/evaluation and supplies NORM,
FIX and SCI formatting. `calculator-math.js` owns structural fields and evaluation;
`calculator.js` owns rendering, keyboard/touch events and the settings dialog.

## Verification

83 unit tests, including all 62 previous maths tests, exact constants, standard-form
precedence/embedding, interval rounding, extremes, overflow, display modes and
500 generated standard-form identities. Seven browser suites cover existing
functionality, fraction editing, scientific operations, implicit multiplication,
ten responsive layouts, ten LCD scenarios and new v0.5 interactions at five
touch-enabled sizes. Physical school-iPad review remains useful: tests use browser
emulation. Staging screenshots/reports are under `tmp/py-calculator/v0.5/`.

## Casio references

- [Display settings, thresholds and default](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/calculator_apps_and_menus/using_the_settings_menu.html)
- [Calculation priority and Sci Notat grouping](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/technical_information/calculation_priority_sequence.html)
