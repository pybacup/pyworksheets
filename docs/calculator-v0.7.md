# PY Calculator v0.7 — logarithms, exponentials and radical rendering

Development branch `codex/calculator-v0.7`, based on the approved v0.6
Cloudflare production checkpoint `8ce390fa1052a08dd37426a8a2ccad5927426e6a`.
Approved for production release after successful staging review.

## Rendering refinement

Input expressions and exact answers share the same radical assembly. A single
continuous SVG path draws the initial hook, rising stroke and complete horizontal
bar. There is no separate CSS border or overlapping cap at the join.

The path is measured in local CSS pixels after LCD answer font fitting. Its stroke
width follows the surrounding mathematical font, while its height and horizontal
bar follow the complete radicand. The lower hook retains its proportions when a
fraction, power or nested root makes the radicand taller. Modest internal padding
keeps content clear of the bar without adding a gap at the radical join.

Cube roots and general nth roots use the same assembly, with editable root indices.
The SVG is decorative, hidden from assistive technology and ignores pointer events;
the existing structured mathematical fields and cursor interactions remain intact.
It is lightweight local SVG, with no external font, typesetting library or service.

The earlier radical refinement is retained. The existing rational/surd/π, trigonometry
and display-format modules are unchanged. Logarithms and exponentials plug into a
separate value layer and the common structured editor. Key positions, LCD and casing
dimensions are preserved; the existing log and ln keys are now active.

## Review and verification

The radical browser suite captures input and answer notation at desktop, iPad
portrait, iPad landscape, mobile and small-mobile sizes for:

- √8, 2√2 and 3√15.
- A square root containing the stacked fraction 2/3.
- Nested roots and a root containing a powered fraction.
- Cube roots and editable general nth roots.

It checks continuous single-path construction, stroke weight, full radicand
coverage, bar clearance, responsive measurements, fixed hardware dimensions,
tap/cursor editing and FORMAT conversion. Screenshots and test reports are stored
locally under `tmp/py-calculator/v0.7/` for staging review. Touch checks use browser
emulation; physical iPad review remains useful before approving a release.

## Logarithmic and exponential input

- **log** inserts log₁₀ with an editable subscript base and an argument placeholder.
  It initially focuses the argument. Up moves to the base, Down returns to the
  argument, and Left/Right traverse both fields. Replace the prefilled 10 for another
  base. Closing parenthesis exits the complete log argument, including fractions.
- **ln** inserts a natural-log argument with automatic brackets.
- **SHIFT log** inserts 10 with an editable superscript; **SHIFT ln** inserts e
  with an editable superscript. These use the existing structured power editor.
- Keyboard L selects log, N selects ln; S followed by L/N selects their SHIFT
  function. Existing E still inputs e, X still inputs standard form.
- Logarithms follow function-with-brackets priority, with postfix powers, unary
  signs and implicit products retaining the established Casio priorities.

## Exactness, precision and limits

A gcd-free integer basis proves multiplicative dependence of positive rational
bases and arguments. It does not guess rational results using floating-point
proximity or bounded prime-factor lists. Positive simple surds can also be tested
by squaring into the rational field. Thus log₄(8), log₉(27), log₀.₅(8), and
log₂(√8) retain exact rational results. Exact equality and arguments of 1 are also
recognised after validating the domain.

Numerically displayed e, ln and exp values can carry private, bounded symbolic
provenance in a WeakMap. This certifies ln(e²), e^(ln(7)), 10^log(7), matched
arbitrary-base inverse powers, rational scaling of logarithms and selected products
or quotients of e powers. It survives Ans and display formatting. It does not
attach exactness to a typed numerical approximation of e or a nearby special
value. e remains displayed numerically with ≈, preserving its previous presentation;
e/e now simplifies to exact 1 through its certified provenance.

Unresolved logarithms/exponentials display marked ≈ double-precision results.
There is no general symbolic logarithm algebra or computer algebra system:
identities that combine unrelated logarithmic sums may remain approximate.
Provenance depth is capped at 12; the rational-dependence algorithm has an 8,192-step
cap. Exceeding a recognition cap drops the proof and uses a marked numerical result
where representable. The inherited exact-value and expression-size limits remain.

Base ≤ 0, base 1, and arguments ≤ 0 give Math ERROR. Numerical overflow, detected
underflow or a nonzero near-one logarithm too small to represent gives Range ERROR.
Large exact rational arguments can be logged without first converting them to an
overflowing double. Powers of ten retain bounded exact rational results. Display
settings never change stored values or symbolic provenance. No hyperbolic functions
have been introduced.

## Verification and Casio references

The focused log suite covers the requested examples, generated rational power
relations, exact surds, numerical references, near-one values, domain/range errors,
Ans, settings, nesting, input limits and cursor editing. Necessary calculator
regression and touch-enabled responsive suites are reused rather than running
unrelated site or PDF-processing tests.

- [Casio function analysis: common, arbitrary-base and natural logs](https://support.casio.com/global/en/calc/manual/fx-83GTCW_85GTCW_en/advanced_calculations/function_analysis.html)
- [Casio calculation priorities](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/technical_information/calculation_priority_sequence.html)
