# PY Calculator v0.6 — trigonometry and angle modes

Branch `codex/calculator-v0.6`, based on production checkpoint
`ac59c77f28d51e11ae0028abef514e4e15a0643e`. Approved for production release after successful staging review.

## Input and settings

The existing sin/cos/tan keys now work. SHIFT selects inverse sine/cosine/tangent,
displayed as sin⁻¹/cos⁻¹/tan⁻¹. Keyboard I/C/T enter sin/cos/tan; S followed by one
of those shortcuts selects its inverse. All previous shortcuts are retained.

Functions are structured nodes with an editable argument, automatic opening and
closing brackets, and an empty placeholder. Right leaves a completed argument;
Left re-enters it. The closing-parenthesis key closes an ordinary open bracket
first, then a containing function. It can exit nested fraction/root fields while
preserving their complete contents. Editing a closing point directly in a function
argument moves following content outside that function, without deleting it.
Empty or invalid arguments still produce Syntax ERROR.

Use the ordinary power key after the function to square its result, e.g.
`(sin(30))²`. This is distinct from SHIFT sin (the inverse function). Functions
work with nested functions, fractions, powers, roots, Ans and implicit products.

TOOLS now includes **Degrees (DEG, default), Radians (RAD), Gradians (GRA)**.
The LCD identifies the current angle mode alongside the existing display mode.
Angle and NORM/FIX/SCI preferences persist locally. Old v0.5 display preferences
migrate with DEG selected. Reset restores DEG and NORM 2 without clearing Ans.

Changing angle mode applies to the next EXE calculation. It does not convert or
reinterpret the existing stored answer. FORMAT and display rounding remain
independent of internal precision. Cancel/Escape discards unaccepted settings.

## Exact trigonometry

`calculator-trig.js` is separate from the rational/surd/π value engine and display
formatter. The evaluator passes one selected angle mode through every nested
function in an expression.

Forward exact recognition covers **every multiple of 15°**, in every quadrant,
including negative angles and full turns. Degree/gradian inputs must reduce to
exact rational values. Radian inputs must reduce to an exact rational multiple of
π (or exact zero). The corresponding GRA spacing is 50/3 gradians.

The exact sine table for 0° through 90° contains:

| Angle | Sine |
| --- | --- |
| 0° | 0 |
| 15° | (√6−√2)/4 |
| 30° | 1/2 |
| 45° | √2/2 |
| 60° | √3/2 |
| 75° | (√6+√2)/4 |
| 90° | 1 |

Cosine uses the complementary angle; tangent divides exact sine by exact cosine
using the existing surd/rationalisation engine. Periodic reduction is performed
using BigInt rational remainders before floating-point conversion, including huge
exact DEG/GRA turns and rational multiples of π in RAD.

Inverse functions recognise exact inputs from that same table through algebraic
equality, never a floating-point tolerance. Results use the correct principal range:

| Function | DEG | RAD | GRA |
| --- | --- | --- | --- |
| asin | [−90,90] | [−π/2,π/2] | [−100,100] |
| acos | [0,180] | [0,π] | [0,200] |
| atan | (−90,90) | (−π/2,π/2) | (−100,100) |

Recognised RAD inverse answers retain exact π expressions; GRA answers retain
exact rationals. All supported exact values survive Ans, subsequent calculations
and FORMAT conversion.

## Approximation and error limits

- Other angles and unrecognised inverse values use marked **≈** double-precision
  answers, even where another exact algebraic form might theoretically exist.
  The engine is not a general symbolic trigonometric simplifier.
- Approximate inputs are never promoted to exact values. An exact decimal merely
  close to a standard angle also stays approximate. Approximate numerical results
  can display a rounded special-looking value while retaining the ≈ marker.
- Exact tangent poles produce Math ERROR. Approximate radian values close to π/2
  are not snapped onto a pole; they remain numerical approximations.
- Inverse sine/cosine domain checks compare exact inputs before double conversion,
  including values infinitesimally outside [−1,1]. No epsilon clamping is used.
- Rational DEG/GRA inputs near a tangent pole use exact quadrant/residual reduction
  to avoid converting a very small distance from the pole into an exact pole.
- Where exact periodic reduction is unavailable, direct numerical arguments with
  magnitude above 10¹² in the selected unit produce Range ERROR. Unsupported
  numerical inputs/results must fit finite double precision. Detected underflow,
  unresolved exact interval comparisons, and finite atan inputs that saturate onto
  an excluded principal-range endpoint also produce Range ERROR.
- The inherited bounds remain: 512 expression nodes, 12 levels, 4,096-bit rational
  components, bounded surd and π representations. No logarithms or hyperbolic
  functions are enabled.

## Verification

103 unit tests include all 83 previous mathematical tests plus the requested trig
examples, quadrants, periodicity, modes, exact inverses, strict domain checks,
near-pole reductions, nested input, identities, errors and exact Ans. Generated
comparisons cover all special angles across multiple turns in all three units.

Eight browser suites cover legacy functionality, fraction editing, scientific
operations, implicit multiplication, ten responsive layouts, ten LCD scenarios,
v0.5 standard-form/constants/display settings, and new trig interactions at five
touch-enabled sizes. Automated touch tests use browser emulation; physical iPad
review remains useful before approval. Staging artifacts are under
`tmp/py-calculator/v0.6/`.

## Casio references

- [Trig keys, inverse keys and natural argument input](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/advanced_calculations/hyperbolic_trigonometric.html)
- [DEG/RAD/GRA and display settings](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/calculator_apps_and_menus/using_the_settings_menu.html)
- [Function, power, unary-sign and implicit-multiplication priorities](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/technical_information/calculation_priority_sequence.html)
