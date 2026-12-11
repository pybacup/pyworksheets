# PY Calculator v0.9.2 — two-variable statistics

Branch `codex/calculator-v0.9.2`, from verified production checkpoint
`195f39b5e08014fc84265bf9fd936ad331417e2c`. The complete staging implementation
is approved for production release as `pycalculator-v0.9.2`.

## Release and rollback

Release verification retains the approved single/paired datasets, quartile
convention, all summaries, correlation, regression and inverse-prediction rules.
Final checks use the 164 mathematical/state regressions, focused live paired and
single-variable browser suites, responsive layouts and public production hashes.
The GitHub Release records the resulting commit, deployment and final results.

Preserve tag `pycalculator-v0.9.1`, commit
`195f39b5e08014fc84265bf9fd936ad331417e2c`, and Cloudflare deployment
`4ecb8a74-ff07-4c51-bf79-aa050d52ab8c` as the immediate rollback checkpoint.
Previous releases, original PDFs and older deployments remain intact. Restoring
the prior Pages deployment requires no DNS or R2 changes. Main and GitHub Pages
remain separate from the Cloudflare production checkpoint. No v0.9.3 work is
included.

## Choosing and editing a dataset

HOME → Statistics now offers **Single-variable** and **Two-variable & linear
regression**. The approved single-variable engine, data key, 13 results and
quartile convention are retained. The two datasets, frequency flags and clear
operations are independent. Switching types does not discard either table.

Paired data use editable x/y columns and an optional integer-frequency column.
The shared Edit controls insert/delete rows, toggle frequencies and confirm
clearing the current table only. Enter/EXE moves down the selected column;
Left/Right edit within a cell, then cross between x, y and Freq at their boundaries.
Up/Down navigate rows, and Tab navigates the LCD controls. Touch/native keyboard
and the physical calculator number, minus, decimal, fraction/division, DEL and AC
keys work in data cells. Cells accept signed numbers and simple fractions.

Completely blank placeholder rows are ignored, but one-sided pairs are rejected
and the missing cell is highlighted. Valid pairs with zero frequency are ignored.
Invalid frequencies are rejected; frequencies off counts every complete pair once
while retaining stored weights for later reuse. Data are saved locally, including
unfinished edits, and validated again before producing results.

## Summary and regression views

Results has a compact selector: **Summary**, **Regression**, **Estimates**. Each
view scrolls inside the fixed LCD. **← Data**, Escape or EXE from a result list
returns to the unchanged table. Changing views does not replace Calculate's Ans,
variables, history or unfinished expression.

Summary contains 29 quantities:

- n; means, sums and sums of squares of x and y; Σxy.
- Population/sample variances and standard deviations of both variables.
- Minimum, lower quartile, median, upper quartile and maximum of both variables.
- Sxx, Syy and Sxy (centred weighted sums).

Regression displays the fitted equation **y = a + bx**, intercept a, gradient b,
Pearson r and R². Exact rational/surd values are retained wherever supported;
unsupported roots use the existing marked numerical approximation. Existing
NORM/FIX/SCI settings control presentation without rounding internal values.
After changing settings, reselect the result view to refresh its presentation.

Estimates accepts a given x for **ŷ = a + bx**, or a given y for
**x = (y − a)/b**. The second operation explicitly inverts the same fitted y-on-x
equation. It is **not** a separately fitted x-on-y regression and must not be
interpreted as one. The warning is displayed in the LCD. EXE/Enter or the on-screen
EXE button evaluates; Up/Down on the physical navigation keys switches prediction
direction. Prediction drafts last for the session, not across reloads. Predictions
outside the observed range may be unreliable.

## Mathematics and edge cases

All data and frequencies are parsed using the established bounded exact rational
arithmetic. Centred moments are computed about an observed origin to avoid
catastrophic cancellation. Marginal statistics reuse the unchanged v0.9.1 engine.
Weights are never expanded into individual observations.

For total weight n, Sxx = Σf(x−x̄)², Syy = Σf(y−ȳ)² and
Sxy = Σf(x−x̄)(y−ȳ). The fit uses b = Sxy/Sxx and a = ȳ−bx̄.
R² = Sxy²/(Sxx·Syy), and r has the sign of Sxy and magnitude √R². Taking the
root of the bounded ratio avoids an unnecessarily huge intermediate numerical
square root. No epsilon-based promotion of near-perfect correlations is used.

Population variance divides by n; sample variance divides by n−1. Marginal
quartiles retain the approved median-of-halves rule: exclude the middle
observation for odd n; for n=1, Q₁=Med=Q₃ equals the only observation. Weighted
quartiles use cumulative ranks without allocating repeated values.

- n=1: marginal population variance/SD are zero; sample variance/SD, regression,
  r and R² are undefined.
- Constant x: summaries remain available, but the y-on-x fit, r and R² are
  undefined. No arbitrary gradient is chosen.
- Constant y with varying x: the horizontal fit has a=constant y and b=0;
  predicted y is valid, but r and R² are undefined and inverse x is not unique.
- Zero covariance with both variables varying: r=R²=b=0, a=ȳ. Inverse x is
  undefined because the gradient is zero.
- No positive-weight complete pairs: validation error, not invented results.

## Storage, bounds and preservation

Single-variable data keep `pyCalculator.statistics.v1` unchanged. Paired data use
the separate versioned key `pyCalculator.pairedStatistics.v1`. Stored strings are
bounded, safely restored and revalidated; invalid/outdated documents reset only
the affected dataset. No data/history are transmitted to a server. Blocked/full
storage keeps the table usable for the current session and reports the limitation.

Both tables allow 160 rows, frequencies 0–1,000,000,000 per row and 128 characters
per cell. The existing 60-digit number/fraction component and exact-arithmetic
limits apply. Extremely complex rational combinations can raise a Range ERROR;
the data are retained. Long values scroll within their cell/result area. Numerical
approximations use JavaScript double precision; display rounding is independent.
Browser storage is specific to the device/browser/origin; staging does not share
data with production.

All 44 physical key positions, circular buttons, casing, fixed LCD proportions
and viewport fitting are preserved. Only the LCD application controls are more
compact at 320px widths to keep a full data row visible. No function tables,
scatter plotting or nonlinear regression are included. No other website section,
exam data/PDFs, main, GitHub Pages, DNS or R2 storage is modified.

## Focused verification

All 164 mathematical/state tests passed, including 17 new paired/regression tests.
Four local browser suites passed: paired statistics, single-variable statistics,
memory/history and viewport fitting. The deployed paired and single-variable
suites passed at seven and six desktop/laptop/iPad/mobile sizes respectively.
All 64 public staging file hashes matched the verified build. Production remains
at the approved v0.9.1 deployment, with its other sections unchanged.

Tests include hand-calculated positive/negative cases, perfect/zero correlation,
constant variables, singleton datasets, rational values, weighted predictions,
billion-sized weights, 10³⁰ offsets with small spreads, near-perfect correlation,
and 250 independent expanded two-pass reference datasets. Browser checks cover
single-variable preservation, paired results and predictions, incomplete pairs,
all column routes, persistence, clearing independence, keyboard/touch interactions,
seven responsive layouts, existing memory/history and viewport fitting. Physical
iPad testing complements touch-enabled browser emulation.
