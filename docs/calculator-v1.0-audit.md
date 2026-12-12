# PY Calculator v1.0 comprehensive audit

Investigation date: **11 December 2026**. Baseline: **`a96cc9f0aafebb63008c3e3e7fc9c7568581614f`**, Calculator v0.9.3, Cloudflare production checkpoint. This is an audit of the existing implementation, not a v1.0 implementation or release.

## Executive assessment

The structured editor, exact rational/surd/π engine, memory, both statistics modes and function tables form a substantial working foundation. **Do not describe the current version as fully equivalent to an fx-83GT CW/fx-85GT CW, or release v1.0 before addressing the two confirmed mathematical defects below.**

* **C01:** inverse cosine can turn a small, nonzero answer into zero when its rational argument is close to 1.
* **C02:** tangent can return a large finite answer at a mathematically undefined angle if an approximate intermediate takes it through the numerical path.
* **H01:** the classroom function catalogue is missing; this includes the specifically requested audit targets, all of which are genuinely supported by the reference models.
* **H02:** unsupported mathematical keyboard characters can disappear silently and change the calculation.
* **H03:** Calculate and other shared-renderer views have not received the Table-only baseline correction.
* **H04:** viewport fitting achieves visibility by making some controls and LCD text small, particularly on short laptops and iPad landscape.

There are **2 Critical, 4 High, 8 Medium, 3 Low and 4 Future-development findings**. Feature-table omissions are grouped into findings rather than counted as separate defects. No defects were found in the independent weighted statistics comparisons. This is sampled evidence and source inspection, not a proof over every possible expression or device.

## Scope, preservation and evidence

The initial tree was clean and HEAD matched the requested checkpoint. All calculator HTML, CSS and JavaScript modules were inspected, including values/constants/logarithms/trigonometry/display, the structured evaluator/editor, state codecs, memory UI, mode registry, statistics/regression and Table UI/model. No calculator source, existing tests, question-bank files or deployment configuration was edited. No commit, push, tag, deployment, DNS, GitHub Pages or R2 operation was performed.

Only this report, its HTML review and ignored local audit evidence were created. PY Exams, Worksheets and Games remain untouched. The production version remains v0.9.3.

Evidence is under [`tmp/py-calculator/v1.0-audit/`](../tmp/py-calculator/v1.0-audit/):

| Evidence | What it establishes |
|---|---|
| `references.py`, `references.json`, `independent-results.json` | 204 new independent numerical references; 202 comparisons pass and two fail, both C01. Python standard-library Decimal at 85 digits, Fraction, independently written sine/near-one inverse-cosine series and hand-derived algebra; no calculator evaluator used to construct expectations. Relative tolerance 5×10⁻¹², absolute floor 10⁻⁷⁵. |
| `stat-references.py`, `stat-results.json` | 45 independently expanded weighted paired datasets; **1,305 exact rational comparisons, zero mismatches**. Independent Fraction sums, centred moments, marginal order statistics, coefficients and R². Additional singleton/constant/billion-frequency/10³⁰-offset cases. |
| `probes.json`, `extras.json` | Domain/range probes, actual UI confirmation of C01/C02, rounding carries, memory-codec preservation, table workload timing and effective hit-target measurements. |
| `browser.json`, PNGs | Local isolated touch-enabled Chrome; seven settled layouts; all 44 positions; Calculate notation measurements; unsupported `%` behaviour; reset scope and keyboard focus observations. No browser console exceptions. |

Existing **181 passing mathematical/state tests**, six local browser suites, the final v0.9.3 live Table suite at seven layouts and **56 live f/g alignment cases** were reviewed and reused. They were not expensively rerun. New audit probes are separate from that regression suite and deliberately record defects; the two failing reference cases are not a claim that the pre-existing suite failed.

No physical Casio, physical iPad, Safari/Firefox, assistive-technology session or formal WCAG certification was available in this audit. Touch emulation and DOM measurements do not establish those results. Existing v0.9.3 live hash verification records 66 matching public files and unchanged Exams/Worksheets/Games; this audit did not repeat a website-wide live or PDF audit.

## Reference scope and official sources

The comparison uses Casio's **joint original fx-83GT CW / fx-85GT CW English manual**, indexed as SA2212-A. It does **not** assume the feature set of an fx-991CW, the older GT X, or newer CW+ / second-edition calculators. Both named reference models share the mathematical features discussed here; power-source differences are outside a browser calculator's scope. “Supported by Casio” below means documented in this manual, not inferred from another model.

* [Manual contents and model identity](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/).
* [Priority rules](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/technical_information/calculation_priority_sequence.html), [implicit multiplication/input rules](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/inputting_expressions_and_values/basic_input_rules.html).
* [Powers, roots and exact radical limits](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/basic_calculations/powers_power_roots_and_reciprocals.html), [logarithms](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/advanced_calculations/function_analysis.html).
* [Probability commands](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/advanced_calculations/probability.html), [numeric commands](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/advanced_calculations/numeric_calculations.html).
* [FORMAT options](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/changing_calculation_result_format/using_the_format_menu.html), [recurring decimals](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/changing_calculation_result_format/recurring_decimal_conversion.html), [prime factorisation](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/changing_calculation_result_format/prime_factorization.html), [engineering notation](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/changing_calculation_result_format/engineering_notation.html), [DMS](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/changing_calculation_result_format/sexagesimal_conversion.html).
* [Angle/coordinate commands](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/advanced_calculations/angle_unit.html), [trigonometry and hyperbolic functions](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/advanced_calculations/hyperbolic_trigonometric.html).
* [Statistics](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/using_calculator_apps/statistical_calculations.html), [Tables](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/using_calculator_apps/creating_a_number_table.html), [shared function definitions](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/registering_and_using_defining_equations/registering_and_using_defining_equations.html).
* [Settings](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/calculator_apps_and_menus/using_the_settings_menu.html), [memory](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/basic_calculations/using_memory_functions.html), [history](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/basic_calculations/calculation_history.html), [numeric limits](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/technical_information/calculation_ranges.html).

## Complete feature comparison

**Full** means the stated PY feature is implemented and has source/test evidence within its documented bounds; it does not assert bit-for-bit Casio compatibility. **Partial** means a subset, a material behavioural difference or a confirmed defect. **Missing** means no supported user route/AST operation, even if a private arithmetic helper exists. **Extra** denotes a PY extension. Routes refer to PY, except where labelled Casio.

### Calculate and number formats

| Feature | Both reference models | PY status | Current access and difference |
|---|---|---|---|
| Four arithmetic operations, brackets, unary minus | Yes | Full | Keypad/keyboard; exact rational arithmetic. |
| Priority and implicit multiplication | Yes | Full for audited cases | Juxtaposition has higher priority than explicit ×/÷; `6÷2(1+2)=1`, as the manual specifies. PY does not insert Casio's clarifying parentheses. |
| Editable stacked fractions, nested expressions | Yes | Full with limits | Fraction key/F; structured cursor navigation. 512 nodes/12 levels. |
| Fraction simplification and improper fractional results | Yes | Full | Automatic reduced rational result; FORMAT gives decimal. |
| Mixed fraction entry/result conversion | Yes | Missing | No mixed-number node, entry command, setting or FORMAT choice. |
| Squares, general powers, reciprocal | Yes | Full with limits | x², xʸ, SHIFT fraction for reciprocal; location differs from Casio. |
| Cubes/cube roots | Via general operations | Full | PY adds dedicated SHIFT shortcuts. Do not assume the same physical SHIFT legend on Casio. |
| Square and nth roots | Yes | Full with limits | √ and SHIFT power for editable index; exact square surds/perfect rational roots supported. |
| Negative and fractional exponents | Yes | Full within supported representation | Negative bases with even-denominator exponents rejected in real mode. |
| Exact radical arithmetic/rationalisation | Limited √ output on Casio | Partial/expanded | PY handles many multiquadratic combinations beyond Casio's small display envelope; not a general algebra system. |
| π, e | Yes | Full with qualifications | π, SHIFT π; e also keyboard E. π Laurent combinations exact within bounds; e carries numerical value plus bounded identity provenance. |
| ×10 to an integer power | Yes | Full | ×10ˣ or keyboard X in Calculate; structured coefficient/exponent. |
| General logarithms, log base 10, ln | Yes | Full with limits | LOG has editable base initially 10; LN direct. Rational-log proofs and selected exp/log identities; not arbitrary symbolic simplification. |
| Powers of 10 and e | Yes through available power/exp operations | Full | SHIFT LOG / SHIFT LN in PY. |
| sin/cos/tan and inverses | Yes | **Partial: C01/C02** | Direct and SHIFT; exact 15° grid where representable, otherwise marked approximate. |
| DEG/RAD/GRA global modes | Yes | Full | TOOLS; indicator; exact special angles in all modes. |
| Per-value angle-unit suffixes/conversion | Yes | Missing | No °/r/g suffix commands; changing mode is not conversion of an existing stored value. |
| Hyperbolic/inverse hyperbolic functions | Yes, catalogue | Missing | Future scope recommendation, not falsely attributed only to higher Casio models. |
| Absolute value | Yes, numeric catalogue | Missing | No Abs node or command; `sqrt(x²)` is not an implemented Abs function. |
| Percentage postfix | Yes, probability catalogue | Missing | Manual arithmetic `/100` works; `%` keyboard currently ignored (H02). |
| Factorial | Yes, probability catalogue | Missing | No user factorial operation. Casio documents integer input 0–69; a PY limit should be chosen and documented. |
| Permutations/combinations | Yes, probability catalogue | Missing | No nPr/nCr operator or menu. |
| Random decimal/random integer | Yes, probability catalogue | Missing | No calculator random-number command; randomness in unrelated games is irrelevant. |
| GCD/LCM | Yes, numeric catalogue | Missing | Internal gcd only simplifies rationals; it is not a calculator feature. |
| Round-off function changing the value | Yes, Rnd | Missing | FIX/SCI only change display; there is no explicit Rnd operation. |
| Recurring decimal input/output | Yes | Missing | Rational `1/3` is exact, but no repetend input or recurring-dot display/conversion. |
| Prime factorisation of results | Yes, bounded FORMAT option | Missing | Internal primality/square-part helpers do not provide result factorisation. Casio also has factoring limits; it is not unrestricted. |
| Engineering exponent/mantissa shifting | Yes, FORMAT | Missing | SCI normalises by powers of 10, not exponents divisible by three. |
| DMS input, arithmetic and output | Yes | Missing | No sexagesimal data type or FORMAT conversion. |
| Rectangular ↔ polar | Yes | Missing | No Pol/Rec command or corresponding x/y side effects. |
| NORM 1/NORM 2 | Yes | Full | TOOLS; default NORM 2; checked threshold/carry implementation. |
| FIX 0–9 / SCI 1–10 | Yes | Full | TOOLS; rounding does not change stored values. |
| Natural vs linear input/output settings | Yes | Partial | PY always natural input; FORMAT toggles exact/decimal and FIX/SCI prefer decimal. No LineI modes. |
| FORMAT menu | Yes, context-dependent choices | Partial | PY is an exact/decimal toggle, not the reference menu. |
| Decimal comma/digit grouping options | Yes | Missing | PY uses a decimal point and no selectable digit separators. |
| Function catalogue | Yes | Missing | Physical CATALOG is disabled. |

### Memory, modes and applications

| Feature | Both reference models | PY status | Current access and difference |
|---|---|---|---|
| Ans and chained operations | Yes | Full with bounded precision | Ans key; post-result operators insert Ans. Exact values persist. |
| Nine variables A–F, x, y, z | Yes | Full store/recall/clear | VARIABLE or SHIFT shortcuts; selected answer can be stored. |
| Edit a variable's value directly inside its menu | Yes | Partial | PY must Calculate then Store Ans; menu has insert/store/clear, not a value editor. |
| Up/Down history and editing | Yes | Full, differing retention | PY keeps up to 30 structured calculations locally, including across reloads. History/cursor interaction is contextual. |
| Undo, overwrite mode, expression start/end jumps | Documented editor facilities | Partial | DEL/backspace only; no undo/overwrite command, no Calculate Home/End mapping. |
| Calculate/Statistics/Table HOME modes | Yes | Full for implemented subsets | Mode registry has three entries and can be extended. |
| Ratio app | Yes | Missing | Ratio arithmetic possible manually; no dedicated ratio screen. |
| Math Box probability/number-line/circle activities | Yes | Missing | Separate educational scope. |
| Single-variable data, frequency, 13 summaries | Yes for core summaries | Full PY feature | Edit/results in Statistics; exact weighted moments and rank quartiles; no frequency expansion. |
| Paired data and marginal summaries | Yes | Full PY feature | Separate dataset; PY also gives paired marginal quartiles. |
| Linear y-on-x fit, r, predictions | Yes | Full | Regression/estimate screens; inverse prediction inverts that fit, not a separate x-on-y regression. |
| R² and Sxx/Syy/Sxy displayed | Computable from statistics | Full PY extension | Explicit results, without requiring a claim of identical Casio menu presentation. |
| Other six Casio regression types | Yes | Missing | Quadratic, logarithmic, two exponential forms, power and inverse regression not implemented. |
| Statistical value insertion into general calculations | Yes | Missing | Results are displayed but are not engine variable tokens or menu-to-expression insertions. |
| Sorting datasets | Yes | Missing | Statistics Edit lacks sort commands; quantile computation sorts an internal copy only. |
| Store a statistics/table cell to a variable | Yes | Missing | PY VARIABLE is read-only insertion in Table; statistics input/result screens do not store their cell values. |
| Statistics row capacity | 160/80/53 according to columns | Different/expanded | PY allows 160 rows for every column configuration; integer weights 0–10⁹ each. |
| Data retention on switching type/frequency | Casio clears specified data | Different, deliberately safer | PY preserves separate datasets and hidden frequencies. |
| f(x)/g(x) shared definitions and composition | Yes | Partial | Definitions live in Table only; FUNCTION key disabled, no f(3) or g(f(x)) calls in Calculate. |
| One/two-function table and individual x editing | Yes | Full PY subset | HOME→Table, select f/g/range/results, Run; rows independently handle errors. |
| Table capacity and independent variable | 45 single/30 dual; x memory changes | Different, deliberate | PY 100 rows in either mode; global x, Ans, variables and history remain unchanged. |
| g-only table; insert/delete/append rows | Yes | Partial | PY requires f; optional g; individual x edit but no row insertion/deletion/step append. |
| Table range expression entry | Calculator value entry | Partial | PY accepts signed numeric/simple fractional literals, not expressions or π in range fields. Definitions support π. |
| Reset and local persistence | Reference reset categories | Partial/different | PY's confirmed reset is variables/history/Ans/settings; independent statistics/Table data remain. Browser-origin storage, not device flash. |
| QR/Get Started/contrast/auto-power/battery | Hardware/manual features | Not an equivalence target | No QR service, power-off or contrast menu; ON key inactive; browser handles page lifecycle. |
| Numerical integration/differentiation, general equation solving, matrices, distributions, complex arithmetic | **Not documented as apps/functions in these reference manuals** | Outside comparison scope | Do not add these to a supposed missing-CW checklist. Future PY extensions would need separate approval. |

### Menu-only PY functions

Angle unit and NORM/FIX/SCI configuration, per-variable clear, all-variable clear, history clear and reset are available through menus rather than dedicated mathematical keys. Statistical summaries, regression, predictions, frequency controls, row insertion/removal and dataset clear require Statistics screens. Table g/range/results/x-edit are LCD controls. None of the missing catalogue functions is secretly available through a PY menu. Conversely, the displayed FUNCTION and CATALOG keycaps do not imply their associated reference features work.

## Audit of all 44 physical positions

Positions below follow DOM/physical group order: six navigation, eighteen scientific, then twenty numerical keys. This is PY's approved custom layout, **not** an assertion that all legends occupy the same positions on the Casio. All 44 are rendered circular; **41 enabled, 3 disabled**.

“Normal” under SHIFT means no separate secondary function: for mathematical keys the one-shot SHIFT falls back to normal. HOME/TOOLS are intercepted earlier; navigation remains navigation. A modifier or menu key is not itself a mathematical operation.

| # | Key | Normal behaviour | SHIFT behaviour / audit note |
|---|---|---|---|
| 1 | ON | Disabled placeholder | No power/off function. |
| 2 | HOME | Three-mode menu | Same HOME, clears pending SHIFT. |
| 3 | ◀ | Cursor/menu left | Normal navigation. |
| 4 | ▲ | Field up/history/menu | Normal navigation; context-sensitive. |
| 5 | ▼ | Field down/history/menu | Normal navigation; context-sensitive. |
| 6 | ▶ | Cursor/menu right | Normal navigation. |
| 7 | SHIFT | Toggle one-shot modifier | Press again cancels. |
| 8 | VARIABLE | Variable menu | Store-answer menu; Table inserts constants only. |
| 9 | f(x) FUNCTION | Disabled placeholder | No shared function menu. |
| 10 | CATALOG | Disabled placeholder | No catalogue. |
| 11 | TOOLS | Display/settings dialog | Same settings; clears modifier. |
| 12 | Fraction | Structured fraction | Reciprocal; different shortcut location from reference. |
| 13 | √ | Square root | Cube root. |
| 14 | xʸ | General power | General nth root. |
| 15 | x² | Square | Cube. |
| 16 | log | Editable-base logarithm | 10 to a power. |
| 17 | ln | Natural logarithm | e to a power. |
| 18 | π | π constant | e constant. |
| 19 | Ans | Current/contextual Ans | Normal. |
| 20 | sin | Sine | Inverse sine. |
| 21 | cos | Cosine | Inverse cosine; C01. |
| 22 | tan | Tangent | Inverse tangent; C02 concerns normal tan. |
| 23 | ( | Open bracket | Normal; no additional command. |
| 24 | ) | Close bracket/structured field | Normal; no comma command. |
| 25 | 7 | Digit | π. |
| 26 | 8 | Digit | e. |
| 27 | 9 | Digit | Normal; no random function. |
| 28 | DEL | Backspace at cursor | Normal; no undo or insert/overwrite setting. |
| 29 | AC | Clear current Calculate input/output | Normal; keeps Ans/variables. In data modes scope differs; M03. |
| 30 | 4 | Digit | Variable A. |
| 31 | 5 | Digit | Variable B. |
| 32 | 6 | Digit | Variable C. |
| 33 | × | Multiply | Normal. |
| 34 | ÷ | Divide | Normal. |
| 35 | 1 | Digit | Variable D. |
| 36 | 2 | Digit | Variable E. |
| 37 | 3 | Digit | Variable F. |
| 38 | + | Add | Normal. |
| 39 | − | Subtract or prefix minus | Same minus token; no separate unary-minus command despite legend. |
| 40 | 0 | Digit | Variable x. |
| 41 | . | Decimal point | Variable y; no recurring-decimal entry. |
| 42 | ×10ˣ | Standard form | Variable z. |
| 43 | FORMAT | Exact/decimal toggle when a result exists | Normal; no full FORMAT menu. |
| 44 | EXE | Evaluate/confirm/context action | Normal; no alternative approximate-evaluation command. |

**Keyboard audit:** digits, decimal, arithmetic, brackets, Enter/=, Backspace/Delete, Escape and arrows are mapped. F=fraction, X=standard form in Calculate, R=root, ^=power, S=SHIFT, P=π, E=e, I=sine, C=cosine, T=tangent, L=log, N=ln, V=variables. Table deliberately changes X to independent x; use its physical ×10ˣ key for standard form. Variables can be selected by name inside VARIABLE, but typing arbitrary A–F into Calculate is not general variable input (C is cosine and F is fraction). These are shortcuts, not a typed function-language parser: typing the word `sin` is not supported. Table results use F for FORMAT, another context difference. Native input boxes in statistics/ranges accept literal number/fraction text. Escape backs out of mode screens; in Calculate it clears. Physical arrow keys preserve structured-field navigation; top-level up/down may enter history. Browser Ctrl/Cmd shortcuts are not captured.

## Mathematical accuracy results

### Confirmed Critical findings

#### C01 — loss of inverse-trig input information near endpoints

**Evidence:** `calculator-values.js:number()` takes leading decimal chunks and combines them using binary floating point. `calculator-trig.js:inverse()` then passes that rounded number to native Math functions. A valid exact rational close to 1 becomes 1 before inverse cosine is evaluated. This is not just final ten-digit display rounding.

**Reproduce:** Calculate, DEG, SHIFT COS; enter `0.9999999999999999`, exit the argument and EXE. Actual **`≈ 0`**. Independent 85-digit reference: **`8.1028468454139546935… × 10⁻⁷` degrees**; ten-significant-digit output should be approximately **`8.102846845 × 10⁻⁷`**. With `0.99999999999999999999`, expected **`8.102846845 × 10⁻⁹`** degrees, also reported as zero. The RAD case fails too. `acos(-0.9999999999999999)` becomes 180; `cos(asin(0.9999999999999999))` gives about 6.12×10⁻¹⁷ instead of approximately 1.414213562×10⁻⁸.

**Expected:** preserve the small rational distance from ±1 during computation and return an appropriately marked nonzero approximation; never promote a nearby input to an endpoint.

**Recommendation:** repair rational-to-numerical conversion and use stable endpoint-aware inverse-trig evaluation (for example half-angle formulations using the exact rational complement), with sufficient working precision. Apply to both signs, all angle modes and composed functions. Add independent endpoint/cancellation references, not epsilon-based snapping.

![Actual inverse-cosine result](../tmp/py-calculator/v1.0-audit/acos-zero.png)

#### C02 — undefined tangent bypass through approximate intermediates

**Reproduce:** DEG, enter **`tan(90 + 0e)`** (0 multiplied implicitly by Euler's e). Actual **`≈ 1.633123935 × 10¹⁶`**. `tan(270+0e)` similarly returns a finite number; RAD `tan(π/2+0e)` does too. Exact `tan(90)` correctly produces Math ERROR.

**Evidence/cause:** approximate-zero multiplication is not canonical exact zero; the sum becomes an approximate 90. The exact-angle recogniser is bypassed and the fallback calls native `Math.tan`. The finite residual cosine from binary π yields a huge answer, not a domain error. Confirmed through the local UI and evaluator.

**Expected:** these expressions have the same undefined mathematical value as tan(90). Keep valid values extremely near a pole distinct from the pole.

**Recommendation:** preserve provable zero/angle information where safe and apply explicit domain checks to the approximate path under a documented numeric-angle policy. Do not use a broad tolerance that labels legitimate near-pole values undefined. Include DEG/GRA/RAD and stored-Ans/variable routes.

![Actual undefined tangent result](../tmp/py-calculator/v1.0-audit/undefined-tangent.png)

### What the independent checks support

| Area | Representative results/evidence | Assessment |
|---|---|---|
| Precedence | `-3²=-9`, `(-3)²=9`, `2^-3=1/8`, `2^3^2=512` for the text evaluator; juxtaposition before explicit division | Correct audited values. Flat-parser chained power is right-associative; structured exponent placement determines actual keypad grouping. |
| Implicit multiplication | `(2+3)(4+5)=45`, `(2+3)4=20`, `2(3²)=18`, `(√2+6)(3−√8)=14−9√2`, conjugate product 1 | Correct, including preserved exact surds. |
| Rational arithmetic | 120 newly generated fractional arithmetic references; decimal cancellation `0.1+0.2−0.3=0` | Exact reduced values, no mismatches. |
| Roots/powers | √(25/36)=5/6; √50+√18=8√2; √6√10=2√15; reciprocal radical rationalisation; 27^(2/3)=9; odd roots of negative bases | Correct sampled results. Unsupported exact forms remain approximations rather than a full symbolic CAS. |
| π | π/π=1, √(π²)=π, polynomial combinations | Supported exact forms retained; finite Laurent/surd representation only. |
| Trig | Independently evaluated negative/multiple-turn/quadrant angles, 15°/75°, identities, exact RAD π/3 and inverse -1/2 | Ordinary cases pass. C01/C02 block an unrestricted accuracy claim. |
| Logs/exponentials | log₄8=3/2, log₉27=3/2, log₀.₅8=-3, ln(e²)=2, e^ln7=7, ordinary logs and near-one ln | Correct sampled values; identity proofs bounded and not inferred merely from proximity to integers. |
| Domain errors | 0^0, 0^-1, 1/0, √(-1), invalid log base/argument, inverse input >1 | Proper errors in exact paths. C02 is a domain-check hole. |
| Rounding | 9999999999.6→1×10¹⁰; SCI4 999.95→1.000×10³; FIX2 -1.005→-1.01 | Carries/sign/ties verified; formatting does not mutate values. |
| Extreme values | Exact 10^±1000 represented; ln(10^±1000) evaluated; e^±1000 Range ERROR | Deliberate mixed exact/numeric limits, not Casio's uniform range. Some tiny trig inputs reject rather than silently become zero. |
| Memory | 1/3, √2, π/3 preserve identical encoded exact values through store/serialise/restore | No loss due to display format. Ans/history codecs preserve supported values and bounded exp/log provenance. |

Casio documents 23 internal digits and an approximately 10⁻⁹⁹…10¹⁰⁰ numerical envelope. PY uses reduced BigInts up to 4096 bits, at most 16 surd terms, at most 16 π terms and π powers bounded by ±16, with native double approximations for unsupported exact/transcendental cases. Those are materially different guarantees. Displaying ten digits does not make the numerical engine a 23-digit implementation. Some operations reject at explicit limits, so the exact engine does not promise arbitrary precision or unlimited algebra.

## High-priority findings

### H01 — missing catalogue and classroom operations

**Reproduce/evidence:** CATALOG and FUNCTION are disabled; the accepted AST/function names have no factorial, combinatoric, percentage, Abs, random, GCD/LCM or recurring-number operation. FORMAT has only a toggle. See the feature and 44-position tables.

**Expected:** for a classroom v1.0, provide a coherent searchable/touch catalogue rather than changing the established key grid. Casio's official probability, numeric and result-format sections confirm these are reference-model functions.

**Recommendation:** first add exact integer factorial/nPr/nCr/GCD/LCM, real Abs and a defined postfix percent operation; then mixed numbers, recurring decimals, prime-factor format, engineering and DMS. Add bounded random commands with clearly specified endpoints/distribution. These are proposed priorities, not approved implementation. Give each command real AST semantics, domain/size checks, navigation, help and independent reference tests; do not implement via string substitution. Separate advanced future scope below.

### H02 — unsupported mathematical keyboard input silently changes the question

**Reproduce:** AC, physically type `150*20%`, then Enter. Expression is **`150×20`**, answer **3000**; `%` disappears. A user expecting percent intended 30. Other unmapped mathematical characters such as `!` have no command/error path. The engine parser rejects unsupported syntax, but the keyboard handler prevents the parser ever seeing those characters.

**Expected:** supported commands work; unsupported mathematical input produces an explicit notice rather than silently deleting the meaning.

**Recommendation:** add a discoverable keyboard help map and an accessible unsupported-input indication for mathematical characters. Preserve standard browser shortcuts and avoid interpreting arbitrary prose as function input. Once percentages/factorials exist, give them explicit keyboard mappings. Consider a documented paste/import path separately; none currently exists.

### H03 — baseline consistency remains incomplete outside Table

**Reproduce:** in Calculate use VARIABLE x, square, +, x. The base x in x² is approximately **5.16 unscaled CSS px lower** than the adjacent + and x. √2+x² also has disparate baselines. Screenshots and `browser.json` record this. The Table f/g correction remains correct according to the approved 56-case suite.

**Cause:** global `.math-sequence` uses centre-aligned inline flex, `.math-base` adds top padding. The v0.9.3 native-baseline/fraction-axis correction is scoped to `.table-expression`. Calculate input, exact-result rendering, memory and Table result cells continue using the shared global styles; not every one of those views was independently measured here.

**Expected/recommendation:** promote a tested common mathematical-layout primitive, preserving the approved Table result and fixed LCD. Check powers, subscript logs, roots with fractions/indices, cursor in every field and exact results across all hosts. Do not blindly apply the Table selector override globally without regression checks.

![Calculate baseline mismatch](../tmp/py-calculator/v1.0-audit/calculate-power.png)
![Root and power alignment](../tmp/py-calculator/v1.0-audit/calculate-root-power.png)

### H04 — small effective controls after viewport scaling

**Evidence:** settled measurements include pseudo-element hit-area expansion. Minimum effective keypad width is about **27.0 px** at 1366×624, **24.5 px** at 1280×576, **35.6 px** at iPad landscape 1180×820; it is **44 px** at iPad portrait and tested mobile widths. Scientific/navigation visible circles are smaller still. These are not blanket WCAG-failure claims; target spacing and alternatives matter. The previous layout tests scale their 44px expectation by the device scale, so they do not enforce an absolute 44 CSS-pixel minimum.

**Expected:** retain the approved physical appearance while providing comfortable touch and readable interactive LCD controls. Automatic fitting must not hide the usability trade-off.

**Recommendation:** offer an accessible larger/scrolling mode or minimum usable scale preference, particularly for touch landscape and short screens. Test absolute post-transform hit regions and LCD control text, not just circular geometry. Preserve compact fitted mode for mouse/keyboard use. Do not redesign the approved casing without separate approval.

## Medium findings

| ID | Evidence / reproduction | Expected behaviour | Recommended solution |
|---|---|---|---|
| M01 — discoverability of shortcuts and state | X is standard form in Calculate but independent x in Table; F is fraction in an editor and FORMAT in Table results; variable letters overlap function shortcuts. Existing footer is brief and hidden on mobile. | Context-appropriate help and clear modifier/mode feedback. | Small help panel listing actual bindings; preserve useful existing mappings, explain exceptions and shortcuts for e/π/variables. |
| M02 — incomplete FUNCTION workflow | FUNCTION key is disabled although Table f/g editors work; f(3), g(f(x)) cannot be evaluated in Calculate. | Either a working shared function menu or clearly explained limited scope. | Reuse structured definitions in a bounded function-call architecture with circular-definition detection. Decide whether this is v1.0 scope. |
| M03 — AC/DEL/back differ by mode without sufficient explanation | Calculate AC clears expression; statistics AC clears active cell, DEL backspaces; Table result AC and DEL do nothing. Escape returns/back, whereas there is no dedicated physical back key. Table rows cannot be deleted. | Consistent documented context actions, with confirmation for destructive dataset clears. | Add contextual hints, explicit back/action affordances and table row operations if approved. Avoid making AC erase entire persisted datasets unexpectedly. |
| M04 — reset scope is narrower than a full reset | Two-confirmation reset clears variables/history/Ans/settings but local `statistics`, paired-statistics and Table keys remain. Confirmed for populated single statistics and Table. Its existing label names the narrower scope, so this is not data-loss misconduct. | Users can distinguish memory reset, current dataset clear and complete calculator-data reset. | Separate clearly named reset categories and confirm each; provide a genuine all-data reset if approved. Preserve safe defaults and no server storage. |
| M05 — keyboard/assistive-technology review incomplete | Tab is cycled inside mode-panel controls even though HOME/TOOLS are outside; Escape is an exit. Exact fractions/radicals are spans/SVG with group labels, not semantic MathML; actual screen-reader reading order was not tested. | Reachable mode/physical controls and unambiguous accessible maths. | Test NVDA/VoiceOver and native keyboard navigation; expose a reliable spoken expression/result label or MathML alternative; review focus loops. Not claimed to be an inescapable trap. |
| M06 — Table/Statistics numeric fields accept a narrower language | Table Start/End/Step, prediction inputs and data cells accept signed numbers/simple fractions only. π/6, expressions or scientific `1e3` text are rejected there although definitions/Calculate support broader maths. | Clear input rules and, if useful, an evaluated-value entry route. | Label literal-only inputs now; consider shared structured value entry later. Preserve validation and the independent-x/memory isolation design. |
| M07 — exact/numerical limits and implied grouping need help | Casio clarifies `6÷2(1+2)` with added grouping; PY evaluates correctly but leaves ambiguous-looking text. Exact/numeric range boundaries differ by operation; “exact mathematics” footer can imply more than is supported. | No surprise about precedence, approximations or engine limits. | Explain juxtaposition priority and exact/approx status; add input-size/range help and error context without claiming Casio-identical internal precision. |
| M08 — result reuse and statistics tools gaps | Statistical values cannot be inserted/stored directly; sort absent; Table stores no result to a variable. PY variable menu cannot directly edit a value. | Routine follow-on calculations should need fewer manual copies. | Add selected-value insert/store actions and optional sorting using existing value codecs; distinguish raw data, summaries and fitted predictions. Never overwrite memory merely by opening a mode. |

## Low findings

| ID | Evidence / expected behaviour | Recommendation |
|---|---|---|
| L01 — disabled-key explanation | ON/FUNCTION/CATALOG have a hover title, but disabled controls offer little touch explanation. | Add nonintrusive accessible “not available” help; do not make fake functioning buttons. |
| L02 — long output discoverability | Hidden scrollbars and internal scrolling preserve fixed LCD. Long exact results can extend beyond it; Table has a full-value view. Calculate has no reference-style overflow arrows or explicit result-scroll keyboard mode. | Add subtle overflow indicators and documented navigation, retain hidden scrollbars and one-line numerical results. |
| L03 — small secondary labels / typesetting consistency | Laptop scaling makes SHIFT legends very small; Statistics symbols use system fonts while exact values use the mathematical renderer. Input root SVG strokes join in inspected examples; fonts/axes are not uniform across all modes. | Check system-font fallback, mathematical symbol appearance and hint readability together with H03/H04. Prefer shared typography tokens and screenshot comparisons. |

## Future-development findings outside the recommended core v1.0 scope

* **F01:** additional documented Casio regression families and hyperbolic/coordinate commands. They are real reference features, but substantial additions compared with reliability work; implement only if explicitly included in the agreed v1.0 scope.
* **F02:** Ratio and Math Box activities. They are reference apps; duplicating dice/coin/number-line/circle teaching tools is a product decision, not a prerequisite to make existing calculations reliable.
* **F03:** graph plotting, general equation solving, distributions, matrices, calculus and complex numbers. These are possible PY extensions, not claimed omissions from these specific CW manuals.
* **F04:** a general arbitrary-precision/symbolic algebra engine or complete hardware emulation, plus optional data import/export. Keep bounded offline data and performance guarantees; do not promise a full CAS as part of ordinary v1.0 polish.

## Statistics and Table review in detail

**Statistics:** both models use exact rational centred moments rather than subtracting large rounded sums. Frequencies are cumulative ranks/weights, never expanded by the production code. The audit's independent expansion was deliberately small and external to the implementation. 45 paired datasets produced 1,305 matching summaries/coefficient values. This includes negative numbers, fractional values and repeated weights. Explicit edge probes correctly handle n=1, constant x, constant y and a 2-billion-observation frequency table around x=10³⁰ with variance 1. The latter completed in approximately 1–2 ms on this host; this is not an iPad benchmark.

Population variance divides by n, sample by n−1; sample quantities are undefined at n<2. Pearson r uses the sign of Sxy and √R²; constant marginals have undefined r/R². For constant y and nonconstant x, y-on-x has zero gradient and a valid intercept but inverse prediction is undefined. Prediction x is obtained by inverting y=a+bx, correctly distinguished from fitting x on y. Existing regression references include perfect/nonperfect/zero correlations and independent weighted samples; no reason was found to alter the approved conventions.

**Quartiles:** retain the documented PY median-of-halves rule: exclude the middle observation for odd n; average middle pairs in each half; use the only value for Q1/median/Q3 at n=1. Weighted data use observation ranks. This is a convention, not a universal percentile definition. The earlier PY documentation's explicit quartile reference is to a Casio CG50 manual, not this CW manual. The inspected CW web guide identifies Q1/Q3 but does not textually establish every small-n rule. Therefore **exact CW matching for all small sample sizes remains unverified**, not a demonstrated mismatch; verify on the target hardware or a CW-specific worked example before advertising identical quartiles. No classification/convention change is proposed without approval.

**Validation/persistence:** missing paired coordinates and invalid frequencies are rejected; fully empty placeholders are ignored; weights zero are ignored after valid cell parsing. All-zero effective weights produce an error. Frequency-off treats populated rows once but retains hidden stored frequencies. Each dataset is bounded to 160 rows with up to 10⁹ observations per row; n remains safely within JS integer count range. Inputs are decimal/simple-fraction literals, not arbitrary expressions. Separate storage and mode isolation are intentionally retained.

**Tables:** the existing structured engine handles f/g, exact fractions/surds/constants/trig/logs. Range x values are computed exactly as start+i×step; end appears only when reached. Zero/wrong-direction steps and >100 rows are rejected. Negative and fractional ranges work. Per-row x changes recalculate that row; one invalid function value does not invalidate the rest. Definitions/ranges persist, individual x overrides do not. Context is cloned; Table x shadows stored x without mutation. Values refresh under the existing angle/settings/context rules. A fresh 100-row/200-cell algebra/trig/reciprocal workload took about **18 ms** for model generation on this host, with its one expected domain-error cell. DOM rendering, low-end devices and pathological maximum-size expressions are not covered by that timing. No expensive performance sweep was repeated.

## Rendering, responsive and reliability findings

### Measured layout

Sizes are **CSS browser viewport sizes**, not total monitor resolution. Desktop/laptop heights reserve typical toolbar/taskbar space; individual browser chrome varies.

| Layout | Viewport | Scale | Casing bottom / viewport height | Minimum effective keypad target | Result |
|---|---|---|---|---|---|
| Desktop | 1920×936 | 0.986 | 890 / 936 | Approximately 43 px | Fits; no horizontal overflow. |
| Laptop | 1366×624 | 0.614 | 578 / 624 | 27.0 px | Fits, controls/text small. |
| Short laptop | 1280×576 | 0.557 | 530 / 576 | 24.5 px | Fits, greater usability trade-off. |
| iPad portrait | 820×1180 | 1 | 1038 / 1180 | 44 px | Fits. |
| iPad landscape | 1180×820 | 0.809 | 774 / 820 | 35.6 px | Fits, touch targets reduced. |
| Mobile | 390×664 | 1 | 808 / 664 | 44 px | Deliberate vertical page scrolling; no horizontal overflow. |
| Small mobile | 320×568 | 1 | 680 / 568 | 44 px | Same scrolling policy; no horizontal overflow. |

All inspected layouts retain 44 circular key positions, the portrait proportions and fixed LCD; none has horizontal page overflow. A resize-only probe initially measured before layout settled; it was discarded and repeated after animation frames plus a 500ms settling interval. The corrected results show scaling **does respond to resizing**. No persistent resize failure is reported.

### Mathematical display

* **Table input:** reuse the approved 56-case two-editor evidence for labels, ordinary terms, superscripts, active-field cursor, fraction axes and nested/indexed roots; no new Table baseline defect found.
* **Calculate:** screenshots and measurements confirm H03. Native mathematical fonts are present, but centre-aligned components do not have a common baseline. The radical stroke assembly itself joins in the inspected examples; the surrounding root/power alignment needs improvement.
* **Statistics:** results use a scrollable fixed panel; variance/SD, sum and quartile labels are readable at normal scale. At laptop scale only a small portion is visible; scroll functionality works, but small text and tiny note lines are a usability issue rather than missing results. No scientific result was observed to overwrite the casing dimensions.
* **Exact results/memory/Table cells:** share the non-Table-input renderer. Fraction/root notation exists, but a full baseline/cursor audit for every host is still required under H03. Do not infer correctness merely because f/g input was fixed.
* **Long expressions/results:** existing cursor-follow/hidden-scrollbar and numerical-fit suites passed. Fixed LCD and answer bottom/right positioning were preserved. FORMAT does not change internal values. Large exact expressions still require internal scrolling; overflow indicators would improve discoverability.

### Reliability and accessibility

Source validation bounds documents, nested structures, history, stored data and numeric text. JSON restoration does not execute code; unsupported saved structures are discarded/recovered. Rational, surd and π storage roundtrips were independently rechecked and preserve exact encodings. Storage failures fall back to session-only data with status feedback; the unchanged approved browser suites cover blocked/corrupt storage. Nothing sends variables, calculation history or data tables to a server. This is not an independent penetration test.

Native buttons, labels, visible focus styles and reduced-motion cursor handling exist. Mode panels and memory menus implement keyboard focus loops; Escape offers exits. Settings are a modal dialog. Numerical/fraction/standard-form semantics for screen readers and touch target comfort need the focused accessibility work described above. Physical iPad Safari, software-keyboard viewport changes, browser zoom/text enlargement and VoiceOver/NVDA remain specific validation gaps. No claim of complete accessibility compliance is made.

## Recommended v1.0 implementation plan — for approval

| Priority / phase | Proposed work | Acceptance evidence before proceeding |
|---|---|---|
| 1 — correctness blockers | C01 stable inverse-trig conversion/endpoint algorithms; C02 tangent poles/zero provenance; protect supported near-boundary values. | Independent high-precision references across DEG/RAD/GRA, signs, Ans, variables, Table and composed functions; exact status remains honest. |
| 2 — shared rendering and usability | H03 shared baseline architecture; H04 accessible scale option/minimum targets; H02 explicit unsupported keyboard handling. | All existing 44 positions/design preserved, cross-host maths screenshots, responsive resize/zoom/touch checks, keyboard paths. |
| 3 — core catalogue | Touch/keyboard-accessible CATALOG with factorial, nPr/nCr, Abs, %, GCD/LCM; bounded random integer/decimal if approved. | Structured AST and precise priority/domain rules, independent integer/rational references, no silent rounding/overflow, menu search/navigation tests. |
| 4 — number presentation | Mixed fractions, recurring decimals, prime factorisation, engineering and DMS; optional explicit Rnd. | Reversible exact-value conversion where meaningful, correct carry/signs/domain limits; display-only changes never alter Ans except explicit Rnd. |
| 5 — workflow completion | Decide shared FUNCTION menu, value reuse, dataset sort/table row edits, reset categories and clearer help/overflow cues. | No dataset/memory loss, no circular function recursion, persistence migration and mode-isolation tests. |
| 6 — release assurance | Verify target CW quartiles; physical iPad Safari and assistive-technology review; bounded worst-case responsiveness; document deliberate differences. | Focused regression plus representative full release suite, stable rollback, staging screenshots and user approval before production. |

Do not combine a new mathematical engine, every missing Casio app and a visual redesign into a single v1.0 change. Preserve the current exact-value codecs and structured document model, extend them with explicitly supported nodes, and agree the catalogue/format scope before implementation. Address the two incorrect-result cases first. No fixes or new features have been implemented by this audit.
