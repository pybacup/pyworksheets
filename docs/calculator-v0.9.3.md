# PY Calculator v0.9.3 — Function Tables

Branch `codex/calculator-v0.9.3`, from verified production checkpoint
`d8ee9950a9a5d5fb9d54097ba60bf130d6c73e0b` (v0.9.2 rollback checkpoint).
The complete implementation and mathematical alignment refinement were approved
for production release as `pycalculator-v0.9.3`.

## Table editor baseline refinement

The f(x)/g(x) prefixes inherit the expression's mathematical font and size; variable
letters are italic and operators/function names remain upright. Table input still
uses Calculate's structured renderer, AST, cursor and evaluator. Scoped Table CSS
uses native inline baselines rather than centring fragments by their heights.
Power/exponent ascent does not lower the base relative to ordinary terms. Fraction
bars are positioned on the surrounding mathematical axis, including asymmetric
and nested fractions. Roots retain the existing measured SVG assembly; root
indices do not shift the radicand baseline. Cursor height/position follows the
active field's font and baseline.

Zero-size, aria-hidden DOM baseline markers support measurements; they are not
part of the mathematical document or stored data. Only Table function input is
affected. Tall input retains internal scrolling/cursor-following, and the LCD,
casing and keypad do not resize.

Focused refinement checks cover all five requested examples in both f/g editors,
plus nested expressions and indexed roots: 56 baseline/font/cursor/fraction-axis
cases across desktop, laptop, iPad and mobile. The 17 Table mathematical tests and
the Table functional/responsive browser suite also pass. Unchanged mathematical
and broader regression results below are reused without rerunning full suites.

## HOME and function entry

HOME now offers Calculate, Statistics and Table. The existing Calculate and both
Statistics modes retain their separate data and behaviour. All 44 physical key
positions, casing, circular buttons, fixed LCD and viewport scaling are preserved.

Table opens f(x). Use the same structured editor, natural rendering, placeholders,
cursor, arrow navigation, fractions, powers, roots, logs, exponentials and trig
keys used by Calculate. There is no separate function-expression parser.
Nested input and pointer cursor positioning use the common renderer/editor.
EXE moves from a function definition to its range; **Run** generates directly.

The **x** shortcut or keyboard x/X inserts the independent variable. In Calculate,
the existing keyboard X shortcut still inserts standard form; in Table, use the
physical ×10ˣ key for standard form. VARIABLE opens a read-only variable menu;
the existing SHIFT variable shortcuts also insert names. Stored x is always
overridden by the current table input. A–F, y, z and Ans are read-only constants;
cleared variables use the existing zero convention. Table cannot store into them.

Use the LCD selector for f(x), g(x), Range and previously generated Results.
Range's **Also use g(x)** enables the second function. Turning it off retains its
definition for later reuse. Empty enabled definitions receive a clear message.

## Exact range conventions and capacity

**Maximum capacity: 100 rows**, for either one or two functions (up to 200 function
cells). Range fields accept signed integers, decimal numbers and simple fractions,
including negative/fractional steps. They use the existing numeric-input validator,
not a new maths parser. Range fields do not accept general expressions or π;
for exact radian multiples, use a function such as sin(πx) and rational x steps.

The step must be nonzero and point from Start towards End. Descending tables are
supported with a negative step. Equal Start/End produces one row with any nonzero
step. The row count is floor((End−Start)/Step)+1. End is included only when the step
reaches it exactly; an unmatched endpoint is not forced into the table.

Every x is calculated independently as Start + i·Step using exact rational
arithmetic. No floating-point repeated addition is used. Excessive row counts are
rejected before allocating/evaluating the table. For example, 0 to 1 with step 0.1
gives exactly 11 rows, and 0 to 1 with step 0.3 ends at exactly 0.9.

## Results, editing and errors

Results show x, f(x) and optional g(x), with internal LCD scrolling. Arrow keys move
between rows/columns; Home/End and Page Up/Down navigate larger tables. Touch a
value or use EXE: x opens an exact-value editor, and f/g opens the full mathematical
value. Full-value views support row/function arrows and FORMAT. Escape/← Table
returns to the table. This helps read long exact values on small screens.

FORMAT toggles table-only exact/decimal presentation. FIX/SCI and angle settings
are respected without rounding stored values. Original exact x values, not their
rounded display strings, are used in the x editor. Numerical scientific notation
uses the same superscript formatting as Calculate.

Editing x recalculates that row only; duplicates and values outside the original
range are permitted. Other rows stay unchanged. Manual row edits remain while
switching unchanged views, but are not saved across reloads. Changing a definition
or range, or pressing Run, rebuilds the original range and discards row overrides.

Each function cell is evaluated independently. Division by zero, an invalid real
log/root, overflow or syntax errors appear in that cell. Other cells/rows continue
to calculate, including the other function in the same row. Errors are not
silently replaced with zero or blank values. Correct the function definition to
resolve Syntax ERROR cells.

## Context, precision and isolation

Generation captures read-only copies of the current memory variables, Ans and
angle mode. Single-row edits reuse that context. Re-entering Table or changing
TOOLS settings refreshes cached function values against the current context while
retaining existing x overrides. Run always starts afresh from the saved range.

Evaluation uses the existing exact rational/surd/π engine and clearly marked
numerical approximations where an exact representation is unsupported. Supported
log/exponential identities and trigonometric standard angles behave exactly as in
Calculate. DEG, RAD and GRA work; display rounding does not reduce internal precision.

Table calculations do not change global Ans, variables, history or Statistics
datasets. Explicit user changes in TOOLS (for example angle/display settings) still
work normally. Switching back to Calculate preserves its current expression and
answer. Its pre-existing reload behaviour is unchanged: unfinished Calculate drafts
are not restored, while Ans/memory/history are retained.

## Persistence and limitations

Definitions, one/two-function choice and range strings are stored in the separate
versioned local key `pyCalculator.table.v1`. Unfinished drafts are safely retained.
Restoration validates structured nodes and sizes without executing text/code.
Invalid, outdated or oversized saved tables reset only Table state. Blocked/full
storage leaves Table usable for the session and reports the limitation. Values
and history are never transmitted to a server.

The existing editor limits apply: 512 nodes, 12 nesting levels per expression,
bounded exact arithmetic, 128-character range fields and 60-digit decimal/fraction
components. Stored Table JSON is bounded to 128 KiB. Browser storage is specific
to the device/browser/origin; staging does not share it with production.

Long input/results scroll inside the LCD; very large exact values can be opened
individually. Touch-enabled browser emulation complements physical iPad testing.
No graph plotting, equation solving or probability distributions are included.
No other website section, exam index/classifications/PDFs, main, GitHub Pages,
DNS or R2 storage is changed. Production publication uses the existing Cloudflare
Pages procedure; earlier releases and the v0.9.2 deployment are retained.

## Focused tests

All 181 mathematical/state tests passed, including 17 new Table tests. Six local
browser suites passed: Table, Calculate structured editing, LCD formatting,
memory/history, single-variable statistics and paired statistics. The final
deployed Table suite passed across seven desktop/laptop/iPad/mobile sizes,
including the storage-failure feedback check. All 66 public staging file hashes
matched the build, and production v0.9.2 remained unchanged.

Mathematical references cover linear/quadratic/cubic functions, simultaneous f/g,
fractional and descending ranges, reciprocal/log domain errors, powers, roots,
exponentials, DEG/RAD/GRA trig, exact fractions/surds, stored constants, Ans and x
shadowing, memory isolation, per-row edits, capacity/performance and safe persistence.
Browser checks cover shared structured editing, navigation, settings refresh,
FORMAT, range validation, row editing, all three modes, reloads, blocked/corrupt
storage and desktop/laptop/iPad/mobile fixed-LCD layouts. Existing Calculate editor,
LCD and both Statistics browser checks verify the shared-code changes.
