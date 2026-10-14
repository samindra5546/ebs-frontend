# Cheque Printing (`/cheque-printing`) - built 2026-10-13

Prints the cheque's variable text (date, payee, amount, amount in words,
"A/c Payee") straight onto a pre-printed bank leaf. Nothing else is printed:
the leaf already carries every label and line.

## Files - `src/accounting/pages/chequeManagement/ChequePrinting/`
| File | Role |
|---|---|
| `index.jsx` | page: details form (RHF + yup), layout state, save/discard/reset/import/export, print |
| `chequeTemplate.js` | **the template shape** (= future DB row), defaults, `ELEMENT_PROPERTIES`, `normalizeTemplate`, text builders |
| `chequeTemplateStore.js` | INTERIM localStorage persistence - the one seam to swap for an API |
| `ChequeDesigner.jsx` | rulers + grid + reference scan + draggable fields |
| `ChequePropertiesPanel.jsx` | numeric/text/toggle editors, generated from `ELEMENT_PROPERTIES` |
| `ChequeFieldContent.jsx` | renders ONE field; shared by designer and print sheet |
| `ChequePrintSheet.jsx` | what reaches the printer (+ `showGuides` alignment test), `buildChequePageStyle` |
| `@accounting/utils/printNode.js` | `printNode` - dependency-free iframe print. Moved out of this folder 2026-10-14 (was `printSheet.js`) when asset barcode labels started using it too |
| `chequeForm.js` | schema, defaults, amount sanitiser |

Route constant `CHEQUE_PRINTING` (`pathName.js`), breadcrumb
`chequeManagement.CHEQUE_PRINTING`. **Needs a backend menu entry with
`frontendRoute: 'cheque-printing'`** or the route gate shows Unauthorized.

## Units are physical, and that is the whole design
Every length is **mm from the leaf's top-left corner**, every font size **pt**.
The designer converts to px (`MM_TO_PX * zoom`); the print sheet writes the same
numbers out as `mm`/`pt`. Both render through `ChequeFieldContent` with a
`len()`/`fontLen()` adapter, so screen and paper cannot disagree. Don't add a
px value anywhere in the template.

## `ELEMENT_PROPERTIES` drives both the panel AND the clamping
Adding an editable property = one entry there; `normalizeTemplate` then
sanitises it (fallback to default, clamp to min/max, x/y clamped to the leaf)
and the panel renders an input for it. Every load, import and edit goes through
`normalizeTemplate`, so a template saved before a property existed still loads.
It also builds keys in a fixed order, which is what makes the
`JSON.stringify(template) !== JSON.stringify(saved)` dirty check valid.

## Printing: no react-to-print (it cannot work under React 19)
The repo is on **React 19.2.7**. `react-to-print` 2.x resolves its target with
`ReactDOM.findDOMNode`, which React 19 removed - it throws
`findDOMNode is not a function` before printing anything (its own
`peerDependencies` stop at React 18). It was **removed from package.json and
both lockfiles on 2026-10-13**, together with its only callers - the admin
panel's B2C Tour / Visa history folders, which nothing routed to (user
confirmed unused). Don't re-add it; v3 would be the React 19 line if a library
is ever wanted. `printNode` instead copies the node's
`outerHTML` into an off-screen `srcdoc` iframe with only the `@page` style.
**No app CSS reaches the print frame, so print markup must be inline-styled** -
a class name in `ChequeFieldContent`/`ChequePrintSheet` silently does nothing on
paper.

`@page { size: <paper>; margin: 0 }`; the sheet is 0.5 mm shorter than the page
so rounding can never spill onto a blank second page. Verified: 1 page,
190.2 x 88.9 mm MediaBox for what was then a 190 mm default leaf.

## Interim decisions (made 2026-10-13, revisit with the DB work)
- **Layout persists in localStorage** (`usb.chequePrinting.template`), per
  browser. Export/Import JSON moves it between machines and is the exact shape
  to store. Explicit Save, not autosave: "configure until satisfied, then keep".
- Prints use the CURRENT layout, saved or not ("configurable on the go").
- Default template is generic (user edit, 2026-10-13): id `default-standard`,
  name "Bank - standard leaf", leaf 190.5 x 89 mm (exactly 7.5" x 3.5").
  Positions were estimated from a photo of a DBBL leaf - **not calibrated
  against a real printer**.
- Viewing aids (zoom, grid, snap, reference scan) are never saved; the scan is an
  object URL in memory only.
- **Snap** = the step that a dragged position rounds to (0.5 / 1 mm), and the
  arrow-key step. Off = free drag, arrow keys move 0.1 mm. It is unrelated to
  the 5 mm grid, which is visual only.
- Amount in words = the voucher converter verbatim (`convertAmountToWords` +
  `resolveCurrencyCode()`). **"Taka" stays - settled by the user 2026-10-13:**
  the unit word comes from the currency configuration (the branch's currency,
  via `numberToWordsBD.js`), same as on vouchers. Their sample printout without
  "Taka" is not the target; do not strip it.

## Verified (2026-10-13)
Real app on :3000, backend fully mocked via `page.route`, fake token: fill ->
grouped amount + words, drag (+20 mm snapped), arrow/Shift nudges, clear-and-type
a number field, Save -> reload restores, empty-form validation, both prints
captured (stubbed `print()`), PDF page size/count, dark mode, 390 px (no page
x-scroll). Logic: 23 assertions over normalise/clamp/texts/sanitiser/schema.
**Not verified:** a physical printer, Windows Chrome's print dialog with a
custom paper size (drivers that lack it may fall back to A4 - the A4 paper
option + offsets covers that), real Arial metrics (sandbox has only DejaVu).
