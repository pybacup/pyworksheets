# PY Calculator v0.4

Development branch: `codex/calculator-v0.4`, based on production commit
`5c9ec98f32f3343123d86c815ef30b07ca72c783`. Stable release: `pycalculator-v0.4.0`. Production: https://pymaths.co.uk/calculator.html.

## Controls

| Key | Main function | SHIFT function |
| --- | --- | --- |
| Fraction | Editable fraction | Reciprocal |
| √ | Square root | Cube root |
| xʸ | Editable power | Editable nth root |
| x² | Square | Cube |

SHIFT is a one-shot toggle, indicated on the LCD and key. Secondary labels remain
above the keycaps. Keyboard: F fraction, ^ power, R square root, S SHIFT, arrows
to navigate, Enter calculate, Esc clear. Adjacent brackets, roots, fractions, powers and Ans support implicit multiplication. Input stays as entered; omitted × signs are not inserted.

Powers capture the preceding number, bracketed expression, Ans or structured atom.
An unbracketed minus remains outside: −3² = −9; (−3)² = 9. A power key at the start
creates both base and exponent placeholders. General roots initially select the
index; Down enters the radicand. Up/Down switch paired fields; Left/Right traverse
the fields and surrounding expression. Tap text to position the cursor. DEL removes
the atom/character immediately left of the cursor, or moves through a field boundary.

## Mathematics and exactness

`calculator-values.js` owns numeric values and arithmetic; `calculator-math.js`
owns structured expressions, parsing, precedence and cursor editing;
`calculator.js` owns DOM rendering, input and fixed LCD viewports.

Exact values are reduced BigInt rationals or finite sums of rational coefficients
times square roots of distinct square-free positive integers. Operations combine
like terms, simplify products and rationalise supported denominators using
conjugates. Exact rational nth roots and rational powers are retained when possible.
Non-perfect cube/nth roots, roots of non-rational surd expressions, irrational
exponents and operations exceeding the bounded surd representation use an explicit
`≈` numerical result. Approximate values stay approximate through Ans, even when
their displayed digits happen to resemble a rational value. Complex numbers are
not supported. No trigonometric or logarithmic functions are enabled.

FORMAT toggles exact output and a decimal approximation. Exact values are never
replaced by the displayed approximation. Decimals have at most ten significant
figures; exact surd formatting uses rational lower/upper bounds to verify rounding
and avoid cancellation errors. Numerical fallback uses JavaScript double precision,
independently of display rounding. Invalid real operations/zero denominators produce
Math ERROR; incomplete fields produce Syntax ERROR; resource bounds, numerical
overflow or detected underflow produce Range ERROR.

## Deliberate bounds

- 512 expression nodes and 12 structural nesting levels.
- 4,096 bits per reduced rational numerator/denominator.
- At most 16 exact radical terms, with at most eight conjugation stages.
- Exact square-factor extraction uses bounded trial division (through 50,000),
  perfect-square detection and deterministic primality testing below 2⁶⁴. If a
  remainder cannot be verified, the result becomes approximate, never an
  unverified "simplified" exact surd.
- Root indices are non-zero integers of magnitude at most 10,000. Rational powers
  with larger reduced denominator can use numerical fallback. Large integer
  powers are bounded before allocating excessive intermediate values.
- Surd bounds refine through 384 decimal places; unresolved cancellation reports a
  range error. Very long exact answers may need horizontal panning or FORMAT.

The fixed case, LCD and circular keypad are preserved. Long input follows the
cursor inside hidden-scrollbar LCD viewports. Very short landscape screens retain
page scrolling rather than shrinking the controls. Touch tests use browser
emulation; physical school-iPad review is still useful before production approval.

## Review checks

62 unit tests cover legacy arithmetic, the requested examples, precedence,
fractional exponents, rationalisation, nested structures, exact Ans, cancellation,
errors, generated identities and cursor fuzzing. Browser suites cover functionality,
ten responsive layouts, legacy fraction editing, ten LCD scenarios and scientific
interactions at five touch-enabled sizes. Staging evidence and screenshots are
generated under `tmp/py-calculator/v0.4/`; deployment hash checks ensure other site
assets, the exam index/manifest and production v0.3 remain unchanged.

## Implicit multiplication correction

Adjacent factors form an implicit product, after powers and unary signs and before
explicit × or ÷, matching the Casio fx-85GT CW+ priority sequence. For example,
`6÷2(1+2) = 1`, while `6÷2×(1+2) = 9`. Stacked fractions remain complete
structured operands; `(1/2)` beside `3` is `3/2`. Adjacent numeric digits still
form one number, not separate factors. Evaluation does not mutate the editor
document, add visible multiplication signs or replace exact surds with decimals.
Text serialization groups entire fractions so implicit adjacency cannot change
which factors belong to a denominator.

Official reference: https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/technical_information/calculation_priority_sequence.html

The regression suite includes all eight requested examples, exact FORMAT/Ans
checks, structured fraction/power/root boundaries and 300 generated bracket
products. A sixth browser suite covers omitted products on five touch-enabled
desktop/iPad/mobile viewports.
