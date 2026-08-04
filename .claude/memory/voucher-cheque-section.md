# Cheque Section — accordion + all-or-nothing validation (2026-08-02)

Replaces the "Include Cheque Information" checkbox in **both** single voucher
(`Journals/index.jsx`) and batch voucher (`Helpers365/VoucherAccordionItem.jsx`).
Supersedes the cheque parts of [[batch-voucher-drcr-redesign]].

## Files
- `src/accounting/components/GLmodule/Journals/components/BankChequeSection.jsx` — the accordion (shared by single + batch)
- `src/accounting/components/GLmodule/Helpers365/chequeAllOrNone.js` — **new**, the yup test
- `src/accounting/components/GLmodule/Journals/config/voucherSections.js` — `buildChequeFields`, `CHEQUE_FIELD_NAMES`, `hasChequeData`
- `Helpers365/SingleVoucherValidation.js` / `Helpers365/multiVoucherValidation.js` — chain the test
- `Journals/hooks/useVoucherSubmit.js` (single) / `MultiVoucher365.jsx` (batch) — payload gate

## What went away
- The checkbox, its yellow highlight box, the discard confirmation, and the
  bulk include/exclude behaviour.
- `includeChequeInfo` (batch RHF field) and `checkDetailsForm` (single). **Neither
  was ever a payload key** — both submit builders are explicit whitelists — so
  nothing wire-level was lost. Per user instruction the dead bits were
  **commented, not deleted**: the `checkDetailsForm` hydration in
  `Journals/index.jsx`, and `CONFIRM_MESSAGES.discardChequeInfo` in
  `validationMessages.js`.

## The accordion
`react-bootstrap` `<Accordion>`, **closed by default** (`useState(false)`) — an
explicit product decision, commented at the `useState` so nobody "fixes" it.

**Collapsed = out of the tab order, for free.** Bootstrap's
`.collapse:not(.show) { display: none }` (confirmed present in the compiled
bundle) removes the fields from layout, so native Tab skips them and
`focusUtils.getTabbables` agrees via `offsetParent === null`. Verified with a
real Tab walk: `previous field → accordion header → next field`.

**Auto-expands on a validation error**, since the fields are otherwise invisible
and submit just looks like it did nothing. Computed inside the component from
`section.fields` + `errors`, so both consumers get it with no prop threading.
Only ever opens; never re-collapses.

## `nestedData` is REQUIRED on the fields or errors never render
`CustomFieldLayout` resolves the message two ways: without `nestedData` it does
`errors?.[name]`, a **flat key read**. Batch's names are paths
(`moduleWiseTransactions.0.bankId`), so that lookup always missed and no message
appeared even though yup was failing. `nestedData` switches it to
`lodash get(errors, name)`, correct for single voucher's flat names too — so it's
passed unconditionally. `hasFieldError` uses the same `lodash/get` so the
auto-expand and the message display can't diverge.

Side effect: the `nestedData` branch guards on `Object.keys(errors).length > 0`,
not per-field, so an empty `<Form.Text>` renders under every cheque field
whenever the form has any error. Pre-existing behaviour shared with all other
batch fields.

## All-or-nothing rule (`chequeAllOrNone.js`)
Not every bank voucher has a cheque, so "required whenever bank path" was wrong
and "never required" was worse. The **data** is the signal:

```
no cheque field filled  -> section optional, nothing required, bankCheque omitted
any cheque field filled -> ALL cheque fields required
```

**One list, `CHEQUE_FIELD_NAMES`, is both the trigger and the required set** —
and it is the same list the payload gate uses, so validation and submission
can't disagree about whether a voucher has cheque info.

`passDate`/`expireDate` are **included**. They were briefly excluded, during the
window when `initialConfiguration.js` pre-seeded them to today — counting an
auto-filled date would have made every bank voucher look like it had cheque data
and the section permanently mandatory. The user reverted that prefill as
confusing ([[voucher-date-defaults]]), so the dates start empty again, a picked
date is a genuine signal of intent, and including them stops a lone cheque date
being silently dropped from the payload. **If anyone re-seeds those dates, this
list has to be split back into trigger vs required or the section becomes
permanently mandatory.**

**Why an object-level test, not per-field `.when()`:** each field's requirement
depends on its five siblings, and mutual `.when()` references make yup throw a
cyclic-dependency error. An object test sees the whole bag; returning an
aggregate `ValidationError` raises one correctly-pathed error per missing field,
so each still prints under its own input.

Verified against the real batch schema (yup 1.7.1): bank + nothing entered →
no errors; bank + **only a passDate picked** → the other 7 each on its own path;
bank + only `chequeNo` → likewise; bank + all → valid; `expireDate` cleared →
just `expireDate`; non-bank with stale data → none. Error paths come out flat for single and
`moduleWiseTransactions[0].bankId` for batch, because `this.path` differs.

## Payload gate uses the SAME helper
Both builders call `hasChequeData(...)` so validation and submission can't
disagree. Previously a bank voucher with an untouched section would have shipped
a `bankCheque` object full of nulls; now it's omitted entirely, same as a
non-bank voucher. `bankCheque` is still never sent as `null`.
- single: `const hasCheque = isBankPath && hasChequeData(bankInfo)` → gates both
  the `bankCheque` build and the `{ bankCheque, ...rest }` strip.
- batch: `includesChequeInfo = voucherCategoryCode === 'Bank' && hasChequeData(item)`.

## Consequence worth remembering
The accordion is presentation only. A user can fill the cheque section, collapse
it, and submit — the data still goes. There is no longer any way to enter cheque
data and deliberately *not* send it, short of clearing the fields.
