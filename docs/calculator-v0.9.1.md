# PY Calculator v0.9.1 — single-variable statistics

Development branch: `codex/calculator-v0.9.1`, from verified production commit
`2e2c194e25bd3b6b29c23761e0fc2a054a1bfadb`. The complete staging implementation
was approved for production release as `pycalculator-v0.9.1`.

## Release and rollback

Release checks retain the approved quartile convention, all 13 results, frequency
tables, persistence, Calculate functionality and viewport-aware design. Final
verification uses the 147 mathematical/state regressions, focused live statistics
and viewport browser checks, and production asset hashes. The release notes record
the final deployment commit and results.

Retain Calculator v0.8, tag `pycalculator-v0.8.0`, commit
`2e2c194e25bd3b6b29c23761e0fc2a054a1bfadb`, and Cloudflare deployment
`0369b3e2-3be3-4f5b-abc7-92dd6c9dc910` as the immediate rollback checkpoint.
Restoring that deployment requires no DNS or R2 changes. Previous releases and
deployments remain intact. Main and GitHub Pages remain separate from the
Cloudflare production checkpoint. No v0.9.2 functionality is included.

## Using the LCD

Press HOME, then choose Calculate or Statistics with touch, arrows and EXE/Enter.
The application registry can accept future modes without changing the keypad.
Calculate retains its structured expression, answer, variables and history when
switching modes. Reload retains the existing v0.8 behaviour: Ans/history/variables
are saved, but an unfinished Calculate draft is not restored.

Statistics opens a single-variable data table. Tap a cell to edit it. The physical
number keys, minus sign, decimal point, fraction/divide key, DEL and AC edit the
selected cell. Keyboard input supports signed integers/decimals and simple
fractions (for example `-2.5`, `1/3`, `-1.5/0.5`). General mathematical expressions,
variables and statistical expressions are not evaluated in data cells.

Enter/EXE and Up/Down move along a column; a new row is appended when moving beyond
the last row. Left/Right edit within the cell or cross to the adjacent column at
the boundary. Tab cycles the LCD controls. **Edit** exposes Insert Row, Delete Row,
Frequency and Clear. Insert places a blank row above the selected row. Clear
requires a second confirmation and affects statistics only. Shift+Delete removes
the selected row when using the physical keyboard. The edit tools overlay the
table temporarily, leaving more LCD space for rows when closed.

Each row starts with frequency 1. When Frequency is off, each nonblank x counts
once. Turning Frequency back on restores the saved weights; unlike the Casio
device's destructive frequency-setting change, this app deliberately preserves
the user's data. Zero frequency omits an otherwise valid data value. Negative,
fractional, non-finite or excessively large frequencies are rejected.

**Results** opens all 13 requested summaries. Scroll by touch, arrows, Page Up/Down
or Home/End. Return with **← Data**, Escape or EXE/Enter. Statistical results are
read-only and do not overwrite Calculate's Ans, memory or history.

## Mathematics and conventions

The layout and notation follow the [Casio fx-83GT CW+ / fx-85GT CW+ Statistics
guide](https://support.casio.com/global/en/calc/manual/fx-83GTCW%2B_85GTCW%2B_en/using_calculator_apps/statistical_calculations.html).
The sample variance uses denominator n−1; population variance uses n. With one
observation the population variance/SD are zero, and sample variance/SD explicitly
display **Undefined (n < 2)**. An empty/effectively zero-weight dataset gives a
validation message rather than invented results. Invalid cells are highlighted.

Quartiles use the median-of-halves convention (Casio's standard integer-frequency
convention): sort in ascending order, compute the overall median, and take the
medians of the lower and upper halves. Exclude the single middle observation when
n is odd. For n=1 set Q₁=Med=Q₃=x. For an even-sized half, average its two centre
values. This is not interpolated percentile or inclusive-median calculation.
Casio documents this standard rule in its [quartile calculation
reference](https://www.casio.com/content/dam/casio/global/support/manuals/calculators/pdf/004-en/f/fx-CG50AU_Soft_v360_EN.pdf#page=216).

All accepted data are parsed into exact rationals. Sums, squares, weighted mean
and centred second moments use bounded BigInt rational arithmetic, avoiding
catastrophic cancellation in variance. Standard deviations use the existing root
engine (exact surds where supported; otherwise a marked numerical approximation).
Ranks use cumulative integer weights; no expanded observation array is created.
Results are independent of input order, display rounding and whether the rows are
sorted in the editor. Weighted results agree with explicit repetition of each x.

## Storage and limits

Statistics use a separate, versioned local key `pyCalculator.statistics.v1`.
Rows, frequency visibility and even incomplete edits are saved as bounded strings
on each change. Invalid/outdated/oversized stored documents are discarded safely.
Results always revalidate restored inputs. Blocked/full storage leaves the data
usable for the current session and reports that local saving is unavailable.
There are no network requests containing data. Browser/device/origin isolation
means staging data do not migrate to production.

Limits: 160 rows in either column configuration; 60 digits per numerator or
denominator decimal component; 128 characters per cell; integer frequencies
0–1,000,000,000 per row (up to 160 billion observations without expansion).
The existing exact engine's bounded arithmetic limits still apply to very complex
fraction combinations. A mathematical-limit error leaves the table intact.
Long cell values can be edited horizontally; long result values scroll within
their value area. Keyboard/touch browser emulation supplements physical iPad review.
Two-variable statistics, regression, function tables, and copying statistical
results into Calculate are outside this version.

## Preservation and verification

The fixed LCD, all 44 physical key positions, casing, circular keys and proportional
viewport fitting remain unchanged. HOME is the only newly activated physical key
(41 active, 3 reserved). Data/results scrolling stays within the LCD; phones may
still scroll the overall calculator as in v0.8.

All 147 mathematical/state tests passed, including 14 statistics tests. Four local
browser suites passed: statistics, general functionality, memory/history and
viewport fitting. The deployed statistics suite passed at six laptop, iPad and
mobile sizes; all 62 public staging file hashes matched the build. The existing
v0.8 tag was verified at the base commit and its corresponding GitHub Release was
published without changing the tag or the production deployment.

Focused tests include independent manually checked datasets, 300 independently
expanded weighted references, odd/even quartiles, negative values, fractions,
zero weights, huge weights, a 10³⁰ offset with small variance, invalid cells,
corrupt/blocked storage, mode switching, physical keys, keyboard editing and
touch navigation. Existing mathematical/state regressions and the necessary
memory, responsive and general functionality suites are reused/run as appropriate.
No exam data, PDF files/references, classifications, other website sections,
production infrastructure, main, GitHub Pages, DNS or R2 storage are changed.
