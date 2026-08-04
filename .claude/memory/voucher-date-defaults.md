# Voucher Date Defaults — pre-selected to today (2026-08-02)

**Voucher Date** now arrives **pre-selected to today** instead of empty. Batch
Date already did.

> **Cheque Pass Date / Cheque Expired Date are NOT pre-filled** — deliberately.
> They were, briefly, on the same day; the user reverted it because a
> pre-filled cheque date reads as a real value the operator has agreed to rather
> than a placeholder, which is misleading on the many bank vouchers that carry
> no cheque at all. They start empty and are part of the all-or-nothing trigger
> set instead — see [[voucher-cheque-section]]. Don't "restore" the symmetry.

## Why they looked pre-filled but weren't
`AccDatePickerController.jsx` hardcodes
`placeholder={formatDateWithMonth(new Date())}` on every `datePicker` field, so
every empty date field advertises today regardless of its value. Users were
opening the picker and clicking the exact date the field appeared to hold
already. Batch Date only differed because it was the one field with a real
default (`batchDate: new Date()`).

## Factories, not constants — `initialConfiguration.js`
```js
export const getToday = () => new Date();
export const buildNewVoucher = () => ({...newVoucher[0], transDate: getToday(), moduleWiseTransactionDetails: [{...singleTransaction}]});
export const buildMultiFormInitialValue = () => ({...multiFormInitialValue, batchDate: getToday(), moduleWiseTransactions: [buildNewVoucher()]});
export const buildInitialValues = () => {...}; // single voucher, layered over `initialValues`
```
A module-level `const today = new Date()` is frozen at **import** time, so a tab
left open across midnight, a `+ Voucher` added hours later, or a Clear would
re-seed the page-load date. Wired into `defaultValues`, `appendVoucher()`, and
both Clear / post-submit `reset()` paths (a bare `reset()` restores the
defaultValues captured at mount — also stale).

`initialValues` / `newVoucher` / `multiFormInitialValue` are kept as the base
shapes (still spread by `useVoucherSubmit.js` and imported by the dead
`Journals.old.jsx`); the builders layer dates on top, so the field shape has one
definition.

## The trap
**Never call `buildInitialValues()` inline in a render path RHF compares.** It
returns a fresh `Date`, so a new object is never deep-equal to the last and
`useForm`'s `values` option would reset the form every render.
`useJournalForm.js` memoizes it once per mount.

(A second trap existed while the cheque dates were seeded: `passDate` and
`expireDate` had to share ONE Date instance, because `Journals/index.jsx`
compares `passDate > expireDate` and two `getToday()` calls milliseconds apart
make that true. Moot now that neither is seeded — but it comes back the moment
anyone seeds both again.)

`resetChequeFromDataInformation` (both forms) resets the cheque dates to `''`,
matching their empty initial state.

## Known, accepted gap
Voucher Date is the only one of these with constraints — `min`/`max` from the
financial period plus disabled weekends/holidays when
`weekendTransAllowed`/`holidayTransAllowed` are false (`fnMinValueDate` /
`fnMaxValueDate` + `AccDatePickerController`'s `shouldDisableDate`). `max` is
capped at today and `min` is at most today, so the period range is fine — but
**if today is a disallowed weekend or holiday it is still pre-selected even
though the picker forbids picking it**. Flagged to the user 2026-08-02; they
chose to leave it and let the backend reject. Don't "fix" it silently.

## Knock-on
Each voucher's `GetConversionRate` fetch is conditioned on `!!transDate`, so it
now fires on mount rather than after the user picks a date. Same call as before,
just earlier. Also, the blur gate that hides the row table + cheque section
(`!!transDate && !!voucherCategoryId`) is now half-satisfied on load — it lifts
as soon as Voucher Type is picked.
