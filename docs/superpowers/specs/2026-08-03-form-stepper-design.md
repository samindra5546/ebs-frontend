# Reusable Form Stepper — Design

**Date:** 2026-08-03
**Status:** Approved, ready for implementation plan
**First consumer:** `src/accounting/pages/accountPayable/Supplier.jsx`
**Intended consumers:** Supplier, Customer, Employee — any long modal form already
built from a `sections[]` array of field descriptors.

## Problem

The Add/Update Supplier modal renders all five of its sections at once inside one
`xl` modal. The result is a tall, dense form where a user can reach the Submit
button without having filled the mandatory fields near the top, and only finds
out at submit time.

The ask: turn it into a four-step wizard where each step must validate before the
user can advance, with Submit appearing only on the final step — and factor the
wizard mechanics into a component the Customer and Employee forms can reuse.

## Non-goals

- The stepper does **not** render form fields. It has no knowledge of
  `CommonInputFields`, field descriptors, or any API.
- No change to `SupplierValidationSchema`.
- No change to the submit payload or the add/update mutations.
- No new npm dependency. `rsuite`'s `<Steps>` was considered and rejected: it
  themes off its own `--rs-*` variables and would need an override stylesheet to
  match this app's `--primary` / `data-theme-version` system, which is more work
  than writing the header directly.

## Architecture

### Component

`src/common/components/FormStepper/FormStepper.jsx`
`src/common/components/FormStepper/FormStepper.module.css`

Presentational. It does not create a `useForm`. The parent keeps full ownership
of the form, its resolver, its `watch()`/`setValue()` call sites, and its submit
handler.

This split is the whole reason the component is reusable. Supplier's field grid
carries per-type prop spreading (the autocomplete GL-search `<Button>`, dropdown
`getSelectedValue`, phone `onKeyPress`) and `groupId`-conditional visibility.
A stepper that auto-rendered fields would need an escape hatch for every one of
those, and would still not fit a form whose fields look nothing like Supplier's.
Rendering is therefore delegated wholesale via `renderStep`.

### Props

| Prop | Type | Purpose |
|---|---|---|
| `steps` | `Array<{ id, title, fieldNames: string[] }>` | Ordered, already filtered to visible steps |
| `renderStep` | `(step, index) => ReactNode` | Parent renders the active step's field grid |
| `trigger` | RHF `trigger` | Per-step validation |
| `onSubmit` | `(e) => void` | Wired to the `<form onSubmit>`; parent passes `handleSubmit(onSubmit)` |
| `onClear` | `() => void` | Parent's existing reset handler |
| `clearDisabled` | `boolean` | |
| `submitDisabled` | `boolean` | |
| `submitLabel` | `string` | `'Submit'` / `'Update'` |
| `ref` | imperative handle | Exposes `goToStep(index)` — see Cross-field errors |

`FormStepper` owns exactly two pieces of state: `activeStep` and
`maxVisitedStep`.

### Ownership boundary

```
Supplier.jsx                          FormStepper
------------                          -----------
useForm + yupResolver                 activeStep
watch() / setValue()                  maxVisitedStep
visibleFieldsOf() filtering           header rendering
steps[] construction                  footer buttons
renderStep() field grid               Next -> trigger() gate
onSubmit + mutations                  Back / header-click navigation
```

## Step definition

Four steps. Recon GL Map is folded into Supplier Information.

| # | Step | Fields |
|---|---|---|
| 1 | Supplier Information | `groupId`, `name`, `chequeName`, `designation`, `department`, `supplierCode`, `status`, `isReverseEntry`, `reconGlIds` |
| 2 | Tax Payment Information | `tinNumber`, `withHoldingTaxType`, `paymentTerms`, `withHoldingTaxCode`, `binNumber`, `currencyInformationId` |
| 3 | Bank Information | `bankId`, `branchId`, `bankAccountId`, `routingNumber`, `bankAccountName` |
| 4 | Contact Information | `mobileNumber`, `contactPerson`, `emailAddress`, `address` |

Required fields by yup today: `groupId`, `name`, `supplierCode` — all in step 1.
`emailAddress`, `mobileNumber`, `address` carry format/length rules only. So in
practice step 1 is the gating step and steps 2–4 pass unless a format rule is
violated. This is correct and intended; the gate is generic, not tuned to the
current schema.

### Changes to the existing `sections` array in Supplier.jsx

The array is currently mis-ordered relative to its own `id` values —
`contactInfo` is `id: 3` but renders last, and `taxPaymentInfo` is `id: 5`.

1. Delete the `glInfo` section object (`id: 2`, `'Recon GL Map'`).
2. Move its `reconGlIds` field descriptor, unchanged, to the end of
   `supplierInfo.fields`.
3. Renumber `id` to 1–4 and reorder the array so index order matches:
   supplierInfo, taxPaymentInfo, bankInfo, contactInfo.

The commented-out `accountNo` / `accName` field stubs inside `glInfo` are dead
and go away with it.

## Validation gating

`Next` awaits `trigger(step.fieldNames)`. False → the step does not advance;
RHF's per-field messages render in place through `CommonInputFields`. No new
error UI, no toast, no summary banner.

`fieldNames` must be derived from the step's **visible** fields, not its declared
fields. Supplier hides `department` / `designation` depending on `groupId` via
the existing `visibleFieldsOf()`; validating a hidden required
field would deadlock the wizard with an error the user cannot see or fix. The
parent runs `visibleFieldsOf()` and passes the filtered result — `FormStepper`
does no filtering of its own.

A step whose visible field list is empty is omitted from `steps[]` by the parent,
so the displayed numbering stays contiguous. `FormStepper` derives "last step"
from `steps.length - 1`, never from a hardcoded 4.

## Navigation rules

- **Next** — validates the current step, then `activeStep + 1`. Also advances
  `maxVisitedStep`.
- **Back** — always allowed, no validation. Hidden on step 1.
- **Header circle** — clickable only where `index <= maxVisitedStep`. Sets
  `activeStep` directly with no validation, because backwards movement can never
  introduce an invalid state. Forward clicks are inert (`pointer-events: none`),
  not merely ignored in JS, so the cursor communicates it.

Edit mode gets no special treatment: updating an existing supplier starts at step
1 and gates forward exactly like creation.

## Header

Custom flex row. Circles joined by a connector line.

```
 (✓)———————(2)———————(3)———————(4)
Supplier    Tax      Bank    Contact
 done     current   locked   locked
```

| State | Circle | Label |
|---|---|---|
| done | fill `var(--primary)`, check icon in `var(--on-primary)` | normal weight, clickable |
| current | fill `var(--primary)`, number in `var(--on-primary)` | `font-weight: 600` |
| locked | transparent, `1px solid var(--sidebar-popup-border)` | `var(--table-body-text)` muted, `pointer-events: none` |

Theme variables only. No hardcoded `#fff` next to `background: var(--primary)` —
`--on-primary` exists precisely for this and auto-derives contrast if the brand
colour changes (CLAUDE.md, "Key CSS Variables").

Below `576px` the connector and per-step labels collapse to a single line:
`Step 2 of 4 — Tax Payment Information`.

Circles are `<button type="button">`. A bare `type` attribute is required —
inside a `<form>`, a button with no `type` defaults to `submit` and every header
click would submit the form.

## Footer

Clear is always present on the left. Back/Next are contextual on the right.

```
step 1:  [Clear]            [Next >]
step 2:  [Clear]   [< Back]  [Next >]
step 3:  [Clear]   [< Back]  [Next >]
step 4:  [Clear]   [< Back]  [Submit]
```

Only the final step's button is `type="submit"`. Back and Next are
`type="button"`, for the same reason as the header circles.

`Clear` resets the whole form via the parent's existing `resetFormHandler` and
returns the stepper to step 1 with `maxVisitedStep` reset to 0.

## Cross-field errors raised at submit time

`onSubmit` contains a manual check outside yup:

```js
if (data?.bankId && !data?.bankAccountId) {
  notifyError('Bank Account Information is required');
  return;
}
```

That condition belongs to step 3, but fires while the user is looking at step 4.
`FormStepper` therefore exposes `goToStep(index)` through
`useImperativeHandle`, so the parent can pair the toast with a jump back to the
offending step. Supplier's check becomes:

```js
if (data?.bankId && !data?.bankAccountId) {
  notifyError('Bank Account Information is required');
  stepperRef.current?.goToStep(2); // Bank Information
  return;
}
```

Any future consumer with a submit-time cross-field rule has the same affordance.

## Testing

No test runner is configured in this project (`package.json` has no test script
and no testing dependency), so verification is manual against the running app:

1. Open Add Supplier → only step 1 renders; header shows 4 circles, 2–4 locked.
2. Click Next with Group / Name / Supplier Code empty → stays on step 1, three
   inline errors appear.
3. Fill them → Next advances; circle 1 turns to a check and becomes clickable.
4. Enter a malformed e-mail on step 4 → Submit blocked by the resolver, inline
   error shown.
5. Choose Group = Employee (`groupId` 3) → Department/Designation appear on step
   1; choose another group → they disappear. Next gates only on visible fields
   in both cases.
6. Pick a Bank on step 3, leave Account empty, reach step 4, Submit → toast fires
   **and** the wizard jumps back to step 3.
7. Clear from step 3 → form empties, wizard returns to step 1, circles 2–4 lock
   again.
8. Update an existing supplier → all values hydrate across the four steps.
9. Dark mode → header circles and labels legible in both themes.
10. Narrow the viewport below 576px → header collapses to the single-line form.

## Risks

- **Modal height jump.** Steps have unequal field counts, so the `xl` modal will
  resize between steps. Accepted; a `min-height` on the step body can be added
  later if it reads as jarring.
- **`isDirty`-gated buttons.** Clear and Submit are currently disabled until
  `isDirty`. That behaviour carries over unchanged, which means Clear is disabled
  on a freshly opened form — pre-existing, not introduced here.
- **Dead `agencyCode` branch.** `visibleFieldsOf()` filters on an `agencyCode`
  field name that no section declares. The branch is inert. Left as-is; removing
  it is unrelated cleanup.
