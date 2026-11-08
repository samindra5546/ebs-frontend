# Requisition View from Single Voucher (2026-11-04, `351f4d408`)

An eye button beside single voucher's **Requisition** field opens the picked
requisition's View screen in a modal, where it can also be printed / saved
as PDF.

## Files
| File | Role |
|---|---|
| `GLmodule/Journals/components/RequisitionViewAction.jsx` | the button (`data-testid="field-requisitionId-view"`) + modal; disabled until a requisition is picked |
| `@requisition/components/requisition-view/RequisitionViewModal.jsx` | `CommonModal` around `RequisitionView`, lazy-loaded |
| `GLmodule/Journals/hooks/useRequisitionLink.js` | now also returns `selectedRequisitionId` |
| `GLmodule/Journals/components/VoucherHeaderForm.jsx` | new `fieldActions` prop |

## How it is wired
- **`fieldActions={{ [fieldName]: node }}`** on `VoucherHeaderForm` renders a
  node beside that field's control (`.header-field-with-action`, aligned to the
  control's bottom edge). It is generic; any header field can take one.
- The Requisition field stores the requisition CODE. `useRequisitionLink`
  resolves the GUID (`selectedRequisitionId`, null until picked or when the code
  is not in the approved list) and that GUID is what the modal loads.
- **Permission:** `useAccessPermission(RequisitionComponentCode.ViewRequisition)`
  (`'1200'`), checked against the SINGLE VOUCHER menu's own codes. The
  single-voucher menu needs code 1200 assigned in the backend, or the button
  does not render. Allow-by-default while that menu has no codes at all (see
  [[permission-fallback-exceptions]]).
- `RequisitionView` gained an `onClose` prop: when set, its card header shows a
  close X (`addbtn` + `handleClose` on `CommonCardHeader`).
- The modal content is its own component so `useRequisitionRecord` only fires
  once opened (react-bootstrap does not mount a hidden modal's children), and
  `RequisitionView` is `lazy()` because it carries pdfmake + its font table.
- The button is a plain `<button>`, not `.btn` (see the `.btn` forced
  height/line-height note in the auto-memory); 33px = the shell's field height.
- The Requisition dropdown got `optionMaxWidth: '100%'` ("CODE (name)" labels
  were truncated at the 200px default).
