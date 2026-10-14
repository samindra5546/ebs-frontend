# Asset Barcode Labels (asset-registration/details) - built 2026-10-14

"Print Barcodes" button in the **Units** card of the asset registration details
page opens a modal: a searchable unit table (checkbox | Asset ID | barcode |
Serial / Model No | Location | per-row print), a live label preview, label
size / paper / "show on label" options, and "Print selected (n)".

## Files - `src/assetManagement/pages/AssetRegistration/`
| File | Role |
|---|---|
| `components/AssetBarcodeModal.jsx` | the modal; body is its own component so state resets each open |
| `components/BarcodeLabel.jsx` | `BarcodeGraphic` (bars), `BarcodeLabel` (one label), default `BarcodeLabelSheet` (print source) |
| `utils/barcodeLabel.js` | sizes, content options, `computeLabelLayout`, `buildLabelData`, `buildLabelPageStyle`, localStorage settings |
| `@assetManagement/components/SectionCard.jsx` | gained an optional `actions` header slot for the button |

## What the barcode holds
**CODE128 of the unit's `unitCode`** (the "Asset ID", e.g. `AST-001-0001`).
No backend involvement - there is no barcode endpoint (checked swagger
2026-10-14). A unit with no code, or a non-ASCII one, renders a reason instead
of bars and cannot be selected or printed.

Serial on the label = the unit's `serialOrModelNo`, **falling back to the
asset-level one** (usually the model for a batch of identical units).

## Design points
- Same physical-units approach as cheque printing: mm / pt everywhere, preview
  and print render the SAME `BarcodeLabel`, all styles inline (the print frame
  gets no app CSS). Prints through the shared `@accounting/utils/printNode`
  (moved there from the cheque folder for this).
- **The print sheet is mounted only for a print**: `flushSync(setPrintJob)` ->
  `printNode(ref)` -> `setPrintJob(null)`. flushSync matters: react-barcode
  draws in `componentDidMount` (layout phase) and `BarcodeGraphic` stretches it
  in `useLayoutEffect`, both done before `printNode` copies `outerHTML`.
- **Bars are stretched, not letterboxed**: JsBarcode emits px + a viewBox;
  `BarcodeGraphic` sets `preserveAspectRatio="none"` + 100% size so the bars
  fill the label width in mm. Uniform x-scale keeps the bar ratios a scanner
  reads.
- Barcode height = label height minus padding minus the enabled text lines;
  floored at `MIN_BARCODE_HEIGHT_MM` (6), with an on-screen warning when the
  chosen lines don't fit (text then clips at the bottom).
- Paper: `roll` = `@page` the label size, one label per page, each page 0.5 mm
  short so rounding never spills a blank page; `a4` = grid with dashed cut
  outlines.
- Label size / paper / content choices persist per browser
  (`usb.assetBarcode.labelSettings`), normalised on load.
- react-barcode 1.6.1 was already a dependency (peer React 16-19), unused until
  now. `jsbarcode` is only transitive - don't import it directly without adding
  it to package.json AND both lockfiles (Docker uses `--frozen-lockfile`).

## Verified (2026-10-14)
Real app on :3000, backend mocked: list -> Details -> modal; search,
select-all on filtered rows + indeterminate, preview follows row, serial
fallback, cramped warning, per-row / selected / A4 prints (PDF page counts and
sizes), settings remembered, dark mode, 390 px. **Every size x {default, all
lines} printed label decoded back to the right Asset ID** with @zxing/library
at ~203 dpi (a blank image decodes to nothing). `npm run build` green.
**Not verified:** a physical label printer / real scanner.

## Also on the allocation page (2026-10-14)
`AssetAllocationCreateOrModify.jsx`: "Print Barcode" in the selected-asset
box (enabled once a unit is picked) opens the same modal with ONE unit, which
switches it to a compact layout (no table, `lg`, "Print label") - any
one-unit asset on the details page gets that layout too. Built from data the
page already loads, no extra request:
- unit row from `EffectiveAssetUnitDropdown` (`unitCode`, `assetName`,
  `serialOrModelNo`, `location`); group from the group / registration options;
- on update, while the saved unit is still selected, `unitCode` from
  `AssetAllocationEmployee/Get` (backend added it 2026-10-14);
- the label's Location is the allocation form's Location (where the asset is
  going), falling back to the unit's stored location;
- no acquisition date on this page - that line prints "-" if switched on.

Update now pre-fills Asset Type -> Group -> Registration from `assetType`,
`assetGroupId`, `assetRegistrationId` on the Get response (**assumed names -
backend agreed to add them; until then the cascade stays blank as before** and
the barcode still works from `unitCode`). Payload proven unchanged: the submit
builder whitelists keys and none of the three are in it.

"Effective" in `EffectiveAssetUnitDropdown` does NOT drop allocated units -
the user's sample showed the saved, allocated unit in its own list. Whether it
drops disposed units is unconfirmed; such a unit would show blank in update.

## Open
- The list page (`AssetRegistration.jsx`) still has its commented-out Barcode
  row action with an empty `handleShowBarcode`. The modal needs `asset` +
  `units`, which the list row lacks - wiring it there means fetching
  `AssetRegistration/Get/{id}` first.
