# PY Calculator v1.0.0

Official stable release. The calculator displays **v1.0** at [pymaths.co.uk/calculator.html](https://pymaths.co.uk/calculator.html).

PY Calculator brings natural mathematical input, scientific calculation, statistics and function tables to the PY Maths website. It retains the approved charcoal portrait casing, 44 circular physical-style keys, fixed pale LCD and PY branding. It runs in the browser without pupil accounts or external mathematical frameworks.

## Development from v0.1 to v1.0

| Release | Main additions |
| --- | --- |
| v0.1 | Website integration; arithmetic, BIDMAS, brackets, negatives, decimals, fractions, Ans, deletion/clearing and keyboard/touch input. |
| v0.2 | Approved portrait handheld design with genuinely circular raised keys, separate secondary legends and responsive proportions. |
| v0.3 | Structured natural fraction editor, visible placeholders/cursor, nested fractions, four-way navigation, exact simplification and FORMAT conversion. Fixed LCD with one-line numerical answers, ten-significant-figure rounding and cursor-following overflow. |
| v0.4 | Squares/cubes/general and fractional powers, roots, reciprocals, supported exact surd arithmetic/rationalisation and implicit multiplication. |
| v0.5 | Natural standard form, exact supported π expressions, e, NORM 1/2, FIX and SCI settings. Display rounding remains independent of Ans precision. |
| v0.6 | Trigonometry/inverse trigonometry; DEG/RAD/GRA; supported exact special angles and principal inverse results. |
| v0.7 | Common/natural/arbitrary-base logarithms, exponentials, certified identities and continuous scalable SVG radicals. |
| v0.8 | Variables A–F/x/y/z, exact memory, editable history, safe local persistence and viewport-aware scaling. |
| v0.9.1 | Single-variable statistics, frequencies, thirteen statistical results and documented quartiles. |
| v0.9.2 | Separate paired dataset, weighted two-variable summaries, correlation, linear regression and predictions. |
| v0.9.3 | One/two-function Tables using the shared structured editor, exact ranges, per-cell errors, editable x values and corrected function-editor baselines. |
| v1.0 Stages A–E | Critical trigonometric boundary corrections; shared mathematical typography; Classroom/full-screen support; invalid-keyboard-input protection/help; additional scientific functions; LCD-local CATALOG/FORMAT; complete 44-key audit and independent three-engine release-candidate audit. |

## Supported calculation functions

- Exact rational arithmetic, fractions, brackets, signs, powers, negative/fractional exponents, square/cube/nth roots, reciprocals, supported exact surds and simple rationalisation.
- Exact supported π expressions with rational/surd coefficients, cancellation and integer powers; numerical e with certified logarithmic/exponential identities where supported.
- Standard form; common, natural and arbitrary-base logarithms; powers of ten and e.
- sin, cos, tan and inverses in degrees, radians or gradians. Recognised exact standard angles include supported 15°/75° results and quadrant equivalents.
- Hyperbolic and inverse hyperbolic functions, with real-domain validation and explicit approximations where results are not certified exact.
- Exact bounded factorials, permutations, combinations, GCD/LCM, absolute value, truncation, floor, remainder/modulo and verified prime factorisation.
- Percentages, recurring-decimal input and exact fraction conversion, UK first/last recurring-dot notation, random samples and inclusive random integers.

CATALOG organises functions into Probability & counting, Numeric calculations, Trigonometry, Hyperbolics, Fractions, Recurring decimals, Number theory, Powers & roots, Logarithms & exponentials, Constants & memory, Statistics and Function Table. Categories/actions adapt to the active mode. There are 44 mathematical insertion routes; all 44 physical keys have working actions.

## Calculator modes and memory

**Calculate:** structured natural input with editable numerators, denominators, powers, roots and logarithm fields; mouse/touch and keyboard navigation; exact Ans and nine variables; up to thirty completed calculations in editable history.

**Statistics:** single-variable results include n, mean, Σx, Σx², population/sample variance and standard deviation, minimum, quartiles, median and maximum. Paired statistics add x/y summaries, Σxy, Sxx/Syy/Sxy, fitted y=a+bx, intercept, gradient, Pearson r, R² and estimates. Frequencies are processed with weighted algorithms, without expanding large counts. The two datasets are stored independently.

**Table:** f(x) and optional g(x), using the same engine and natural editor; stored constants, independent x, exact fractional steps, at most 100 rows, individual x edits and per-cell undefined results. Evaluation does not overwrite global Ans, variables, history or statistical data.

Variables, exact Ans, completed history, settings, statistics datasets and function definitions/ranges persist locally when browser storage is available. No stored values/history are transmitted to a server. Storage is specific to the browser, device and website origin. Existing v0.9.3 data uses the same storage keys/schema; the upgrade does not reset it.

## Display and usability

FORMAT offers mathematically applicable exact, decimal, mixed/improper fraction, recurring decimal, scientific, engineering and prime-factor views. Formatting never replaces the underlying value or alters variables/history. Temporary formats affect the current answer view; subsequent calculations use saved NORM/FIX/SCI settings. Engineering exponents shift by three in Calculate.

The fixed LCD uses shared mathematical baselines, genuine superscripts/subscripts and continuous radical strokes. Long expressions follow the cursor; numerical answers are single-line and fitted. Automatic viewport scaling remains the default. Saved Classroom view and browser-supported full screen support teaching displays. Keyboard help documents shortcuts, mode differences and menu navigation. Unsupported expression characters produce feedback rather than silently changing a calculation.

## Mathematical conventions

- Powers precede unary minus: −3²=−9; (−3)²=9. Implicit multiplication has priority over explicit multiplication/division: 6÷2(1+2)=1.
- Percent is division by 100: 200+10%=200.1; a ten-percent increase is 200(1+10%)=220. `%` is not modulo.
- Int truncates towards zero; Floor rounds towards −∞. Rem=a−b·trunc(a/b); Mod=a−b·floor(a/b). Their signs differ for negative operands.
- GCD/LCM are non-negative; GCD(0,0)=0 and LCM(a,0)=0. Factorial is for non-negative integers; nPr/nCr require 0≤r≤n.
- Quartiles are medians of the two halves, excluding the middle observation for odd n; singleton quartiles equal the observation. Sample statistics require at least two observations.
- Regression predicts using the fitted y-on-x line. Estimating x by inversion is not an independent x-on-y regression. Constant-variable and undefined cases are explicitly reported.
- Exact/approximate values remain distinguished. Approximate values are not snapped to exact special angles or rational answers merely because they are close. Display rounding never reduces stored calculation precision.

Stage A corrects inverse cosine near ±1 and undefined tangent paths involving approximate intermediates. Valid near-boundary inputs remain valid, and finite near-asymptote values are distinguished from certified poles. Stages B–E preserve these corrections.

## Verification

The approved Stage E audit passed 217 calculator tests; 293 new independent Decimal/Fraction references in Chromium, Firefox and WebKit; all 204 earlier high-precision references; 226 Stage C references and thirty independent factorisations; 1,305 exact weighted-statistics comparisons plus 225 derived SD/correlation comparisons. Suite counts overlap and are not a count of unique mathematical techniques.

Interface evidence covers all 44 keys/routes, SHIFT/menu navigation, exact-value persistence, repeated conversions, statistics/regression/Table interactions, malformed state, five viewport profiles, Classroom/full screen and 200 rapid synthetic calculations per engine. The final release checks reuse this evidence where the implementation is unchanged and add upgrade compatibility, version/build and live asset-integrity checks. See the final release verification record for the actual publication results.

Test engines: installed Chrome/Chromium 158.0.8127.108, Playwright Firefox 153.0 and Playwright WebKit 26.5 on Windows. **Physical iPad, physical Safari and screen-reader verification remain outstanding.** WebKit/touch emulation is not physical-device certification. Static contrast checks are not formal WCAG certification.

## Documented limits

- 512 expression nodes, twelve structured levels and 4,096-bit exact rationals; bounded surd/π representations. General symbolic algebra is not implemented. Unsupported exact representations use marked numerical approximations; unrepresentable numerical results give Range ERROR.
- Factorial ≤500; n≤1,000,000 and ≤1,000 product steps for counting. Factorisation |n|≤10¹² with a bounded search; difficult valid inputs can be unavailable rather than returned partially.
- Recurring input: 120 total digits / sixty recurring digits. Output uses bounded 120-digit inspection / sixty-digit period and 120 whole digits. Unsupported conversions are omitted. Mixed fractions are an output view.
- Random samples are on a finite 53-bit cryptographic grid in [0,1); inclusive integer bounds are within ±10¹². Rounded display can show 1 for a stored sample below 1.
- Statistics allow 160 rows and frequencies ≤10⁹. Data/range/prediction fields accept signed decimal/simple-fraction literals, not general expressions. Individual Table row overrides are session-only.
- Statistics/Table result formatting is temporary to that rendered view; engineering exponent shifting is Calculate-specific and bounded to three steps in either direction.
- Incomplete Calculate input is not a saved workbook. Local storage can be denied/cleared; reset labels retain their explicit scope, with separate dataset clearing.
- Automatic fitting can make small legends less readable on short screens. Physical touch/readability and assistive-technology checks remain recommended.
- No DMS/coordinate conversion, nonlinear regression, direct statistical-result insertion/storage, sorting, shared f/g calls from Calculate, equation solving, distributions or graph plotting. This is not a claim of complete Casio feature parity.

## Deployment and preservation

Main and the existing GitHub Pages rollback deployment remain separate and unchanged. Earlier calculator releases/tags and Cloudflare rollback deployments are retained. PY Exams v1.2, Worksheets and Games, all 3,116 examination questions, 9,348 individual PDF references and private R2 storage are preserved. No PWA/mobile-app development is included.

Detailed evidence and inventory: [Stage E audit](calculator-v1.0-stage-e.md), [44-key mapping](calculator-v1.0-stage-d-keypad.md), and [release verification](calculator-v1.0-release-verification.md).
