# PY Calculator v0.8 — variables, memory and history

Branch `codex/calculator-v0.8`, based on production checkpoint
`498f895c9636658478d47d1cb4849db0a8d5a4b4`. Approved for production on
11 December 2026, including viewport-aware fitting. Release tag: `pycalculator-v0.8.0`.

## Release verification and rollback

Final mathematical/state regression: 133 tests passed. The approved staging
viewport, LCD and memory/history browser checks passed; these focused checks are
also used for live verification. No other website sections or examination records
are changed. The production bundle preserves the previous index and PDF allowlist.

Rollback: retain production deployment `959acd9d-5cf1-4891-8fa3-4e4da93d9189`
(Calculator v0.7 / Exams v1.2), commit
`498f895c9636658478d47d1cb4849db0a8d5a4b4`, and its release tags. Restore that
existing Pages deployment if necessary; no DNS, GitHub Pages or R2 changes are
needed. Main remains separate from the Cloudflare production checkpoint branch.

## Variables

The existing VARIABLE key opens a compact menu inside the fixed LCD. Scroll the
nine-variable grid if necessary, select a name, then choose **Insert**, **Store Ans**
or **Clear**. The selected value is shown in the menu header. Unassigned/cleared
variables evaluate to exact zero. Store Ans is disabled until an answer exists.
SHIFT VARIABLE opens a one-tap store chooser.

| Calculator shortcut | Inserts |
| --- | --- |
| SHIFT 4 / 5 / 6 | A / B / C |
| SHIFT 1 / 2 / 3 | D / E / F |
| SHIFT 0 / decimal point / ×10ˣ | x / y / z |

Keyboard V opens the menu; a variable letter selects its actions. Arrows, Enter,
Space, Tab and Escape work inside the menu, as do the physical navigation keys.
Press VARIABLE again or Escape to close the menu.
Existing keyboard shortcuts remain: C still enters cos, E enters e, F enters a
fraction, X enters standard form. Use the menu or S then the numbered shortcut to
insert conflicting variable names. S then V opens the store chooser.

Variable references are structured atomic nodes, not substituted display strings.
They work with fractions, powers, roots, logarithms, trig and implicit products.
Stored values retain rational/surd/π representations and approximation status.
The value codecs are explicit and bounded; no executable expression deserialisation
or numerical-to-exact guessing is used.

## Calculation history

The last 30 successful calculations retain their original structured documents,
answers, original Ans context and angle mode. Errors do not create history entries.
Up browses older calculations at the main expression level; Down browses forward
and returns to an unfinished draft. H n/total identifies a recalled calculation.

Inside fraction/power/root/function/log fields, arrows continue to edit those
fields. An unfinished expression next to a structured node retains its existing
vertical field-entry navigation. History never takes over an active child field.
At the newest boundary Down leaves a completed answer intact.

Recalled expressions can be edited and recalculated. Recall restores the original
angle and Ans context, while variable names use their **current stored values** on
EXE. Their original result remains available when browsing history. A recalculation
adds a new record rather than altering the original. Clearing the history list
does not alter the original Ans context of an expression already recalled.

## Local persistence and reset

`pyCalculator.state.v1` stores variables, history, Ans and settings only in the
current browser/origin. Existing v0.7 display preferences migrate when no v0.8 state
exists. Fresh page loads start with a clear input while retaining Ans and history.
Press Up to retrieve the last calculation. Unfinished input is not saved on reload.

TOOLS → Memory & history provides Clear all variables, Clear history and a
two-step complete reset for variables, history, Ans and settings. The reset only
touches calculator state/preferences; it does not clear unrelated website storage.

Unknown schema versions, malformed entries and over-limit values are safely ignored.
Valid entries can survive alongside an invalid variable/history entry. If browser
storage is blocked or full, calculations and memory continue for the current session
and TOOLS reports that local saving is unavailable. No memory/history is transmitted
to a server. Staging and production have separate browser storage.

## Limits and precision

- History is limited to 30 entries; older persisted entries may be trimmed to fit
  the one-million-character JSON storage budget. Browser quotas may be lower.
- The inherited expression limits remain 512 nodes / 12 levels. Stored integer
  components and radical identities are bounded to 4,096 bits; term/power limits
  retain the existing exact engine's caps. Unsupported saved values are rejected,
  rather than silently converted to inexact values.
- Finite approximate values round-trip without changing their stored double.
  Certified logarithm/exponential provenance is retained only when recomputation
  reproduces that exact double. Otherwise the unchanged numerical approximation
  is retained without the optional proof; no approximate value becomes exact merely
  due to numerical proximity.
- Complex/long values may be clipped in the compact menu preview. Insert the
  variable and press EXE for the full normal mathematical display.

## Verification

133 mathematical/state regression tests cover all previous maths, exact-value
codecs, all nine variables, symbolic provenance, structured expression copies,
history bounds, original Ans/angle contexts and malformed data. Browser checks
cover the LCD menu, touch/keyboard access, persistence, reset, blocked storage,
history editing/draft recovery, field-navigation conflicts and responsive geometry.
The approved casing, all 44 key positions and fixed LCD are preserved.

No statistics, tables or equation-solving functionality is introduced. PY Exams
v1.2, Worksheets, Games, main, GitHub Pages, DNS and R2 storage remain unchanged.

## Viewport-aware fitting refinement

The calculator now uses a proportional frame. Its approved maximum layouts remain
420px wide on desktop, 440px on tablet-width layouts, and up to 390px on phones.
The whole device scales uniformly; individual keys, fonts, spacing, LCD and vector
radicals are not independently squeezed. Height-dependent layout switches have been
replaced by stable width profiles to avoid jumps while resizing a laptop window.

The available height is measured from the actual browser content viewport, minus
its rendered navigation header, footer and top/bottom margins. Browser toolbars and
the Windows taskbar are already outside that content viewport and are not subtracted
a second time. Resize/font/header changes trigger an animation-frame fit. The frame
reserves the scaled layout size to prevent transformed overflow and first-paint jumps.

Phones (up to 700 CSS pixels wide) retain their normal button sizes and scroll
vertically when needed. They still fit horizontally. Desktop/laptop layouts fit the
entire casing without vertical scrolling. The LCD's geometry and cursor calculations,
plus memory-menu scrolling, use unscaled logical coordinates so mathematical notation
and editing continue to work after scaling.

Focused tests cover 1366×768, 1920×1080 and 1280×720 displays both as direct viewports
and with a conservative 96px browser-toolbar + 48px taskbar allowance (624, 936 and
576px of content height). iPad portrait/landscape and three phone sizes are included.
The tests check uniform scaling, circular keys, no overflow/clipping, preserved state
on resize, radical assembly, exact Ans, cursor-following and memory interactions.
The prior full mathematical results are reused: no maths engine or storage changes
were made for this layout refinement.
