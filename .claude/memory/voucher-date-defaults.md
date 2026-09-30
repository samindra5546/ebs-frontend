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
`AccDatePickerController.jsx` used to hardcode
`placeholder={formatDateWithMonth(new Date())}` on every `datePicker` field, so
every empty date field advertised today regardless of its value.

> **FIXED 2026-09-30:** the placeholder is now a format hint, `DD MMM YYYY`
> (`DD MMM YYYY - HH:MM AM` for date-time), chosen over removing or dimming
> it (user decision). One change in `AccDatePickerController` covers all 12
> consuming files. A date that should start at today still needs a real
> default value, as below — the placeholder no longer implies one. Users were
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

## Non-working-today gap — FIXED 2026-08-20 (was "accepted", now closed)
Voucher Date is the only one of these with constraints — `min`/`max` from the
financial period plus disabled weekends/holidays when
`weekendTransAllowed`/`holidayTransAllowed` are false (`fnMinValueDate` /
`fnMaxValueDate` + `AccDatePickerController`'s `shouldDisableDate`). `max` is
capped at today and `min` is at most today, so the period range is fine — but
**if today was a disallowed weekend or holiday it was still pre-selected even
though the picker forbids picking it**. Originally flagged 2026-08-02 and left
alone deliberately; the user asked for a real fix 2026-08-20.

### The fix
`VoucherCommonFunction.js` gained two exports, both fed from ONE derivation of
the picker's own arguments so the seed can never disagree with what the calendar
greys out:
- `fnVoucherDateConstraints(yearInfo.data)` → `{ min, max, weekEnds, holidays }`
  — the exact four props the date field is given.
- `fnIsVoucherDateAllowed(date, yearInfo.data)` → would the picker accept it?

`handleDateDisable` in `AccDatePickerController.jsx` was made an **export** for
this (it was module-private). Deliberate: reimplementing the predicate would
have been a second copy free to drift — the calendar and the seed must answer
the same question. **Don't inline a private copy of this rule anywhere.**

### Disallowed today is CLEARED, never substituted — explicit user decision
A first pass also shipped `fnNearestAllowedVoucherDate`, which scanned backwards
for the latest selectable day and seeded that. It worked (verified across
weekend/holiday/backdating combinations), but the user **rejected it 2026-08-20**
on business grounds: silently posting-dating a voucher to some earlier day is a
decision the *user* must make, not the system. It was removed, not commented out,
so nobody reaches for it — the whole rule is now one question with no search.

So: today allowed → keep it; today not allowed → `setValue(name, null)`. The
empty field keeps the row table blurred and lets required-validation ask for a
date. **Don't "improve" this back into an auto-pick.**

Both effects only ever clear a value the picker *rejects*, so a user's own pick
is never discarded — a picked date is valid by construction. The `if (!current)`
guard before the check also stops the effect re-firing on the null it just set.

### Applied in both forms, guarded differently
- **Batch** — `VoucherAccordionItem.jsx`, effect on `[yearInfo, transDateName]`,
  per voucher (so an appended voucher is corrected too). No edit guard needed:
  batch is create-only.
- **Single** — `VoucherHeaderForm.jsx`, same effect, **skipped when
  `isEditMode`** (new prop, `hasInvoiceId` from `Journals/index.jsx`). A saved
  voucher's date must survive as recorded even if the calendar rules changed
  after it was posted.

### The date is ALSO a yup rule now — `voucherDateAllowed.js` (2026-08-20)
Added after discovering the calendar is not actually a guard: the voucher date
field is rendered with **`canEdit` (keyboard entry)**, and rsuite does **not**
filter typed input — `handleInputChange` gates only the *calendar-select* path
behind `isErrorValue` and then calls `updateValue(event, value, false)`
unconditionally, which fires `onChange` whenever the value differs
(`rsuite/cjs/DatePicker/DatePicker.js`). So a **typed** weekend/holiday date
landed in form state with nothing on the frontend catching it — in CREATE mode
too, not just edit. Only the backend saw it.

`voucherDateAllowed(schema)` is a chainable yup test wrapping `transDate` in
**both** `SingleVoucherValidation.js` and `multiVoucherValidation.js`. It reuses
`fnIsVoucherDateAllowed`, so calendar, seeding and validation are all one rule.

**The period rules reach yup as RHF form CONTEXT, and that detail is load-bearing:**
- `useForm({ context: { financialPeriod: yearInfo?.data } })` — **not**
  `yupResolver(schema, { context })`. @hookform/resolvers does
  `Object.assign({abortEarly:false}, options, { context: <RHF context> })`, so a
  resolver-level context is **overwritten**, and it warns about it in dev.
- RHF re-runs `control._options = props` on **every render**, so the context is
  refreshed when the period query resolves instead of being frozen at mount.
- The test **fails OPEN when context is absent** (query still in flight) —
  otherwise a legal date would be blocked during the initial load.
- Batch reads `API.FinancialDateTransaction` in `MultiVoucher365.jsx` (same
  React Query key as each accordion item's own call → one request), because the
  resolver lives at that level. Single voucher threads `financialPeriod` into
  `useJournalForm`.
- Errors surface through `AccDatePickerController`'s own Controller
  `fieldState`, so no `nestedData` wiring is needed for the message to appear;
  batch paths come out as `moduleWiseTransactions[1].transDate`, landing on the
  right voucher.

Verified against yup 1.7.1: working day passes; typed Saturday / holiday /
before-period-start all blocked with "Transactions are not allowed on this
date"; an empty date reports only "required" (no double error); absent context
passes; `weekendTransAllowed` re-permits Saturday.

### Edit mode: the rule only ever reaches UNPOSTED vouchers — by routing
Chosen by the user 2026-08-20 over grandfathering untouched historical dates:
one rule everywhere, no dirty-tracking.

**A posted voucher never reaches this validation at all**, and that is
structural, not a special case. `InvoiceList.jsx`'s `editHandler` forks on the
tab: `key === unPostedTab` → `navigate('<id>')` → `JVentry` → `Journals` (the
full form, where `singleVoucherValidation` lives); anything else →
`setPostedEditModal(true)` → `ViewPostedUnPostedInvoiceDetails`, a
narration-only modal with **no yup resolver at all** and no `transDate` field,
submitting to `API.UpdatePostedTransaction`. So cold ledger data can't be
blocked by a stale-date rule.

Which means the surviving consequence applies only to an **unposted** voucher
whose date has gone stale — where the user may edit everything anyway, so "fix
the date" is actionable. (An earlier note in this file warned that a *posted*
voucher couldn't be saved without moving its date. That was **wrong** — no such
path exists.)

This superseded an earlier "leave it" position (which relied on rsuite's own
`aria-invalid` + `rs-custom-date-picker-error` class — dead in practice, since
rsuite's CSS targets `.rs-picker-error` and `src/` has no rule for the custom
prefix, so nothing was visible). No CSS was added; the yup message replaced the
need for it.

### Deep-linking a posted voucher into the full editor — blocked (2026-08-20)
The routing above is the *only* thing that kept posted vouchers out of the full
editor: neither `JVentry.jsx` nor `Journals/index.jsx` checked posting state, so
typing `/voucher-list/<posted-id>` loaded ledger-committed data into a fully
editable form. The backend refuses the update, but the user only found out on
submit — and amounts were editable meanwhile.

`Helpers365/postedVoucherGuard.js` now provides:
- `isPostedVoucher(voucher)` — true if **any** of `postingStatus === true`,
  `postingStatus === 'true'`, truthy `postedDate`, truthy `postingBy`.
  Three markers on purpose: this is a security gate, and one key is one point of
  failure. The `'true'` string check matters because this by-id endpoint has
  form: `rateType` comes back as `"1"` (see `useJournalForm.js`) — and note
  `Boolean('false')` is `true`, so a plain truthy check would be actively wrong.
- `postedVoucherBlockedAlert()` — Swal with `allowOutsideClick: false`,
  `allowEscapeKey: false`, no cancel/close button, one action ("Back to Voucher
  List"). The **backdrop stays visible**: the user asked for a "backdrop false"
  i.e. non-dismissible dialog, and SweetAlert's `backdrop: false` would instead
  remove the overlay and make the page behind look interactive.

`JVentry.jsx` reads it off `invoiceEditData?.data` (**not** `initialData`, which
is one render behind), fires the alert once behind a `useRef` latch, and — the
important part — **does not mount `<Journals>` at all** when posted, so no form
holding ledger values ever exists. Verified across 11 payload shapes including a
missing `postingStatus` key, `'false'` as a string, and the still-loading `{}`.

### Two things that mislead when reading this code
- **`weekends`/`holidays` are comma-separated CONCRETE DATES, not day names.**
  `handleDateDisable`'s `dayNameToIndex` map and its day-name branch are dead
  (commented out) — don't read that map and conclude weekends arrive as
  `'Fri,Sat'`.
- **With `backdateTransAllowed: false`, `min` AND `max` are both today**
  (`fnMinValueDate` returns `new Date()`, `fnMaxValueDate` returns
  `min(activeYearToDate, today)`). So on a non-working today the calendar offers
  *nothing* — the cleared field is the honest representation of that, and the
  user has to take it up with whoever owns the period settings.
- `batchDate` (`MultiVoucher365.jsx`) is deliberately untouched: it is
  `disabled: true` with no weekEnds/holidays/min/max, i.e. a stamp, not a
  constrained field.

## Knock-on
Each voucher's `GetConversionRate` fetch is conditioned on `!!transDate`, so it
now fires on mount rather than after the user picks a date. Same call as before,
just earlier. Also, the blur gate that hides the row table + cheque section
(`!!transDate && !!voucherCategoryId`) is now half-satisfied on load — it lifts
as soon as Voucher Type is picked.
