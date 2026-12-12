# Stage D — complete 44-key audit

The six navigation, eighteen scientific and twenty main-keypad positions are unchanged. All 44 controls now have an action. ON returns to Calculate without clearing the expression, Ans, variables or datasets; FUNCTION opens the existing Table editor. There is no simulated hardware power-off.

An em dash in the SHIFT column means no separate secondary legend: the normal action is retained and SHIFT is consumed. Navigation and global menu keys cancel SHIFT. A minus sign is interpreted as unary or binary from its expression position; the (−) legend does not require a second arithmetic operation.

| Position | Key | Calculate normal press | SHIFT press |
| --- | --- | --- | --- |
| N1 | ON ⏻ | Return to Calculate, preserve memory | Same |
| N2 | HOME ⌂ | Calculate / Statistics / Table chooser | Same |
| N3 | ◀ | Cursor left; engineering exponent −3 | — |
| N4 | ▲ | Structured field up; top-level history | — |
| N5 | ▼ | Structured field down; top-level history | — |
| N6 | ▶ | Cursor right; engineering exponent +3 | — |
| S1 | SHIFT ⇧ | Toggle next secondary action | Toggle off |
| S2 | VARIABLE x | Variables: insert, store, clear | Store Ans in selected variable |
| S3 | FUNCTION f(x) | Open Table function editor | Same |
| S4 | CATALOG ▤ | LCD function catalogue | Same |
| S5 | TOOLS ••• | LCD angle/display/memory settings | Same |
| S6 | Fraction □/□ | Numerator and denominator fields | Reciprocal power −1 |
| S7 | √ | Square root | Cube root |
| S8 | xʸ | Editable exponent | Editable nth root |
| S9 | x² | Square | Cube |
| S10 | log | Editable base and argument | 10 to an editable power |
| S11 | ln | Natural logarithm | e to an editable power |
| S12 | π | Exact π constant | e constant |
| S13 | Ans | Previous answer, full stored precision | — |
| S14 | sin | Sine argument | Inverse sine |
| S15 | cos | Cosine argument | Inverse cosine |
| S16 | tan | Tangent argument | Inverse tangent |
| S17 | ( | Opening bracket | — |
| S18 | ) | Close/leave bracket or structured argument | — |
| K1 | 7 | Digit 7 | π |
| K2 | 8 | Digit 8 | e |
| K3 | 9 | Digit 9 | — |
| K4 | DEL | Delete at cursor | — |
| K5 | AC | Clear current expression, preserve memory | — |
| K6 | 4 | Digit 4 | Insert A |
| K7 | 5 | Digit 5 | Insert B |
| K8 | 6 | Digit 6 | Insert C |
| K9 | × | Multiplication | — |
| K10 | ÷ | Division | — |
| K11 | 1 | Digit 1 | Insert D |
| K12 | 2 | Digit 2 | Insert E |
| K13 | 3 | Digit 3 | Insert F |
| K14 | + | Addition / unary plus | — |
| K15 | − | Subtraction / unary negative | Same (−) |
| K16 | 0 | Digit 0 | Insert x |
| K17 | . | Decimal point | Insert y |
| K18 | ×10ˣ | Standard-form coefficient/exponent fields | Insert z |
| K19 | FORMAT | Applicable answer-format chooser | Same |
| K20 | EXE | Evaluate, record history, preserve exact Ans | — |

## Mode-specific actions

| Context | Navigation / EXE | DEL / AC | VARIABLE / scientific keys | FORMAT |
| --- | --- | --- | --- | --- |
| CATALOG / FORMAT | Arrows select and internally scroll; EXE chooses. Left backs out of a category. Keyboard 1–9 selects a listed entry. | DEL goes back one level; AC closes without clearing the expression. Escape goes back. | No expression insertion until an item is chosen. CATALOG/FORMAT reopen the requested root menu. | Opens/reopens answer formats. |
| Settings | Physical Up/Down moves between controls; Left/Right changes a focused select; EXE advances or activates a button. Native keyboard/Tab also work. | Close without applying draft settings. | Scientific input is not sent to the hidden expression. | Leaves settings and opens applicable formats. |
| Variable list | Arrows navigate; EXE chooses a variable/action; keyboard A–F/x/y/z selects directly. | AC closes. DEL/Escape closes. | VARIABLE closes; SHIFT+VARIABLE opens store mode from Calculate. | Closes Variables and opens result formats. |
| HOME | Arrows select Calculate, Statistics or Table; EXE opens it. | No data deletion. Escape returns to Calculate. | Global HOME, ON, FUNCTION, CATALOG and TOOLS remain available. | No format until a result is selected. |
| Statistics data | Arrows/cursor move within cells and between rows; EXE advances. | DEL deletes a character; AC clears the current cell. Row deletion and dataset clearing are explicit Edit actions, with confirmation for clearing. | Accept numbers, negatives, decimals and fractions only. CATALOG offers current data, results, frequency and regression routes, not expression functions that are invalid in data cells. | No formats for an unevaluated data entry. |
| Statistics results | Arrows scroll; click/focus a result to select it. Regression view selector retains summary, regression and estimates. | Existing explicit return-to-data and HOME routes preserve entries. | Context CATALOG offers results/data/frequency; paired mode also exposes regression/estimates. | Format selected statistic; if none selected, first result. Undefined results offer no conversions. |
| Regression estimates | Existing number/fraction input and EXE estimate action. | Existing input editing; datasets retained. | Context CATALOG returns to data/results/regression. | No formatting of an unevaluated estimate field. |
| Table definition | Arrows navigate the structured expression; EXE opens range settings. | DEL edits; AC clears only the current function. | Same mathematical functions as Calculate; VARIABLE inserts read-only constants or independent x. No variable-store route from Table. | No result formats during definition. |
| Table range | Arrows navigate settings; EXE advances/generates. | Edit current range field. | Range accepts numbers/fractions only. CATALOG exposes function/range/run routes. | No result formats. |
| Table results / detail | Arrows select row/column or detail; EXE opens value or x editor. | Existing explicit return controls preserve definitions. | CATALOG can return to either function, range or generation. | Convert selected cell/detail, preserving generated numerical values and global Ans. |

HOME, ON, FUNCTION and TOOLS can safely leave a catalogue/format panel. No hidden calculation is executed by menu navigation. Table's existing keyboard F exact/decimal shortcut is retained for its own view; physical FORMAT now provides the full applicable chooser.

## Function routes and intentional duplication

CATALOG categories: Probability & counting; Numeric calculations; Trigonometry; Hyperbolics; Fractions; Recurring decimals; Number theory; Powers & roots; Logarithms & exponentials; Constants & memory; Statistics; Function Table. Answer formats are added when a result is available.

All Stage C functions are reachable in these categories. Prime factorisation is under Number theory when applicable and under FORMAT. Recurring-result conversion is under Recurring decimals when applicable and under FORMAT. Powers, roots, logs, trig and constants duplicate direct keys intentionally so the catalogue is also a complete discoverable route. π/e have documented direct and SHIFT numeric shortcuts. Data-editing, predictions, display settings, variable clearing and history clearing retain their explicit contextual menu routes.

## Keyboard

Numbers/arithmetic/brackets; Enter or =; Backspace/Delete; arrows; F fraction; ^ power; R square root; I/C/T trig; L/N logarithms; P π; E e; X standard form (independent x in Table); S SHIFT; V Variables; ! factorial; % percentage. F2 CATALOG, F3 FORMAT, F4 HOME, F6 Settings. ? or F1 opens help. Unsupported expression characters still produce Stage B feedback and pause calculation until reviewed.

No visible mathematical label is intentionally inactive. TOOLS is the physical route to display settings; there is no extra SETTINGS key. Full-screen and Classroom remain website utility controls. Browser-reserved shortcuts and physical iPad/Safari behaviour are subject to browser support.
