# Voucher Currency Rates — planned reporting-currency model (not yet built)

Design the user described 2026-08-02 for when the TEMP-hidden rate fields are
re-enabled. **Nothing here is implemented** — the rate block is still commented
out in `VoucherAccordionItem.jsx` (batch) and `CurrencyRateSection.jsx` is not
rendered by `Journals/index.jsx` (single), with `rateType`/`usdToBDTRate`/
`usdToTargetRate` hardcoded to `1` in `initialConfiguration.js` and forced to `1`
again in `MultiVoucher365.jsx`'s payload. Recorded so the design isn't
re-derived. Read with [[batch-voucher-drcr-redesign]] and
[[voucher-keyboard-navigation]].

## Source of truth: the company/branch block

Company info provider → branches. Each branch carries:

```jsonc
{
  "id": "987178d4-…", "name": "Cartup", "code": "MCL001",
  "isMultiCurrency": true, "isMultiBranch": true,
  "baseCurrencyId": "471cf48c-c449-442e-9bc6-ca1ae8b60844",
  "baseCurrencyCode": "USD",
  "reportingCurrencies": [
    { "id": "d271965d-…", "code": "BDT", "initialRate": "122.64" },
    { "id": "f74e743f-…", "code": "INR", "initialRate": "0.87" }
  ]
}
```

## The rule

Render one rate field per reporting currency **whose code/id differs from the
branch's base currency**. A reporting currency equal to the base currency
renders nothing (base→base has no rate). So the field count is `0..N`, derived
per active branch — not a fixed set.

`initialRate` seeds the field, i.e. rate inputs are **auto-filled on arrival**;
editing one is the exception, not the norm.

## Failsafes

`reportingCurrencies` may be `null`, `[]`, or `{}` — practically it always has at
least one entry, but all three must be survivable. `{}` is the dangerous one:
`.map`/`.filter` throw on a plain object. Normalise once at the edge:
```js
const list = Array.isArray(branch?.reportingCurrencies) ? branch.reportingCurrencies : [];
```

Exclude the base currency by **`id` vs `baseCurrencyId`** (GUIDs), not by code —
codes vary in case and aren't guaranteed unique. See [[api-payload-guards]] on
the int→GUID migration: never use numeric comparisons on these.

## Why this HELPS the tab-order problem

The current commented block always renders 3 rate fields and leans on `disabled`
+ a hardcoded `isActiveBranchCurrencyBDT` to keep them out of the way. Under the
derived model:

- **A branch with no non-base reporting currency renders no rate inputs at all**
  → zero tab stops, no `disabled` gymnastics. Not-rendered beats disabled.
- `tabIndex={-1}` on the auto-filled rate inputs (the recommended fix for the
  "extra Tab" complaint) is a **per-field prop applied inside the `.map()`** —
  completely independent of how many currencies a branch has.
- **`focusUtils` needs no change.** `getTabbables` queries live DOM on every
  call and `focusNextAfter` uses `indexOf` on that fresh list — nothing anywhere
  hardcodes a field count or position, so a variable number of rate inputs is
  already handled.

**The one thing that must be deliberate: render order.** Tab order is DOM order,
so the derived list needs a stable ordering (preserve the API array order, or
sort by code) — otherwise the tab path reshuffles between refetches and feels
random to a keyboard user.

## What this breaks / needs, beyond tab order

- **Field names become dynamic.** Today they're fixed keys (`rateType`,
  `usdToTargetRate`, `usdToBDTRate`, `targetToBdt`). With `0..N` currencies they
  have to be per-currency, e.g. `rate_<currencyId>`. This codebase already has
  exactly this pattern for `dimension_<guid>` — mirror it, including a
  build/reverse pair like `buildDimensionItem`/`reverseDimensionItem`
  ([[dynamic-dimensions-cross-report]]).
- **Yup can't declare dynamic keys statically.** Same situation as the cheque
  all-or-nothing rule — use `yup.lazy()` or an object-level test that raises one
  correctly-pathed error per missing rate (see `chequeAllOrNone.js` for the
  multi-error pattern that works in yup 1.x).
- **`isActiveBranchCurrencyBDT` disappears.** The commented block hardcodes BDT
  in labels (`1 USD = BDT`) and in two render conditions; under this model
  labels become `1 {baseCurrencyCode} = {reportingCode}` and the conditions are
  just "is this reporting currency the base one".
- **The active branch doesn't carry this data yet.** `getActiveBranch()`
  (localStorage, `src/utilities/localStorage.js`) exposes `currencyCode` /
  `currencyId` / `branchId`; `baseCurrencyId` / `baseCurrencyCode` /
  `reportingCurrencies` currently only exist on the company-setup side
  (`components/centralconfiguration/company-setup/`). The provider has to expose
  them before any of the above can be derived.
- Apply in **both** places — `VoucherAccordionItem.jsx` (batch) and
  `CurrencyRateSection.jsx` / `VoucherHeaderForm.jsx` (single) hold independent
  copies of these fields.
