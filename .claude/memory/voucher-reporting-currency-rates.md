# Voucher Currency Rates — dynamic reporting-currency model (BUILT 2026-08-13)

Supersedes the "planned, not built" version of this file. The rate block is
live again in **both** forms, driven entirely by company setup. Read with
[[batch-voucher-drcr-redesign]] and [[voucher-keyboard-navigation]].

## Files
| File | Role |
|---|---|
| `Helpers365/rateInformation.js` | pure helpers + `buildRatePayload` (shared by both submit builders) |
| `Helpers365/useVoucherRateFields.js` | **new** — the React side, shared by both forms |
| `Helpers365/ratesValidation.js` | **new** — `ratesSchema()`, the dynamic yup rule |
| `Helpers365/VoucherAccordionItem.jsx` | batch: renders the fields inline |
| `Journals/components/CurrencyRateSection.jsx` | single: same three pieces, own component |
| `MultiVoucher365.jsx` / `Journals/hooks/useVoucherSubmit.js` | payload |
| `Helpers365/initialConfiguration.js` | `rateType: DEFAULT_RATE_TYPE_ID`, `rates: {}` |

`Journals/hooks/useCurrencyRates.js` was **deleted** — `useVoucherRateFields`
replaces it for both forms. `voucherSections.js` no longer builds a
`currencyRateSection`; that param block was removed from `buildVoucherSections`.

## Company setup is the source of truth

```jsonc
{
  "isMultiCurrency": true,                   // does this company TRANSACT in >1 currency?
  "hasIATARate": true,                       // NEW — is Rate Type a real choice?
  "baseCurrencyId": "fd0a5062-…", "baseCurrencyCode": "BDT",
  "reportingCurrencies": [
    { "id": "fd0a5062-…", "code": "BDT",
      "initialBankRate": "0.00000",          // NEW — was a single `initialRate`
      "initialIATARate": "0.00000" }
  ]
}
```

**`initialRate` → `initialBankRate`/`initialIATARate` was a live regression**,
not just a doc drift: `rateInformation.js` still read `currency.initialRate`, so
`exchangeRateInfo` was shipping `rate: 0` for every currency on both submit
paths. Fixed, with the pre-split `initialRate` kept as a fallback (same as
`create-or-update-company.component.jsx` does).

## The rules

0. **`isMultiCurrency: false` hides the entire rate block** — no Rate Type, no
   inputs — but the rates are still resolved and still submitted. Such a branch
   does not transact in other currencies, it only *reports* in them, so there is
   nothing for the operator to decide. The hook returns an empty
   `rateCurrencies` (a module-level `NO_RATE_FIELDS` constant, not a fresh `[]`,
   which would re-fire every effect that depends on it), so neither entry form
   needs its own check.
   - **Unresolvable rates are then OMITTED from `rates`, not written as `''`.**
     With the inputs on screen, `''` is right — the input stays controlled and
     validation flags it. Hidden, a required-error on a field nobody can see
     deadlocks submission with no way out — the same trap the old TEMP
     hardcoded-`1`s existed to dodge. Omitted keys just fall through to
     `buildRatePayload`'s own fallback chain.
1. **Rate Type** renders only when `hasIATARate` **and** `isMultiCurrency`. Otherwise company setup mirrors
   the IATA column onto the Bank one, so there is nothing to choose and the hook
   pins the voucher to Bank.
2. **One rate input per reporting currency except USD.** Every rate in this
   system is quoted *per US dollar* — company setup stores them that way and
   `GetConversionRate` answers that way — so USD's own row is the fixed identity
   `1 USD = 1 USD` and never gets a field (`isBaseConversionCurrency`).
3. **The branch's own currency is in that list and is EDITABLE**, exactly like
   the rest — it is quoted per dollar too. A branch currency that is *not* in the
   reporting list is appended, since its rate is still needed for
   `usdToBranchCurrencyRate`. **That append is `withBranchCurrency`, and it is
   shared with the payload list** (2026-09-21) — before that only the INPUT list
   appended it, so such a currency got a field on screen but no
   `exchangeRateInfo` entry and reached the backend as `usdToBranchCurrencyRate`
   alone. The rate is deliberately repeated in both keys now.
   - Two earlier drafts got this wrong and are worth not re-deriving: excluding
     by `baseCurrencyId` (it is the *branch*, not the company base), and
     rendering the branch rate as a **disabled** reference field (corrected by
     the user 2026-08-13 — it is a real, editable rate).
4. **Rate Type is never empty** — `isClearable={false}` in both forms, Bank by
   default. Bank or IATA, never neither.
5. Values are raw **USD-based**, straight from `GetConversionRate`'s
   `usdToTargetRateBank` / `usdToTargetRateIATA`. No branch-relative derivation —
   the old `targetToBdt` field is gone.

`BRANCH_RATE_KEY`, the module constant pinned to Bank, is gone; the column is
now `rateColumnFor(rateTypeCode)`.

## Field naming: ONE `rates` object, not flat `rate_<guid>` siblings

```js
rates: { '<currencyId>': '166.00000', … }   // RATES_FIELD in rateInformation.js
rateFieldName(currencyId, namePrefix)       // 'rates.<guid>' / 'moduleWiseTransactions.0.rates.<guid>'
```
The currency set changes at runtime (different branch, company setup edited). A
nested object is replaced wholesale by one `setValue`, dropping keys that no
longer apply; flat siblings would linger in form state and be picked up by both
validation and the payload builder as phantom currencies. GUIDs carry no `.` or
`[`, so they are safe lodash/RHF path segments.

**`nestedData` is required on every rate field** — without it `CustomFieldLayout`
does a flat `errors?.[name]` lookup and a dotted path never matches. Same trap as
the cheque fields ([[voucher-cheque-section]]).

## `ratesSchema()` — and the yup trap that made empty rates pass

`yup.lazy((value) => yup.object(shapeFromKeys(value)))`. Dynamic keys can't be
declared statically, and the keys present in `rates` are exactly the currencies
the form rendered.

**The field is `yup.mixed()` with one hand-rolled test, deliberately — NOT
`number().transform('' → undefined).required()`.** yup's object cast **omits any
key whose own cast returns `undefined`**, and the lazy re-resolves its shape from
the *cast* value — so a `number()` field that transforms `''` away deletes its own
key before the shape is rebuilt, and an empty rate validates as if the currency
were never there. Caught only by running it: standalone `ratesSchema().validate()`
reported the error correctly, and the identical value nested one level inside
`yup.object({ rates })` returned VALID. **If this ever gets "cleaned up" back to
`yup.number()`, empty rates stop being caught.**

Verified against yup 1.7.1: empty → "Rate is required"; `0` → "must be greater
than 0"; `abc` → "must be a number"; `{}` → valid (no reporting currencies);
batch paths come out as `moduleWiseTransactions[1].rates.<guid>`.

Replaced the old static `usdToTargetRate`/`usdToBDTRate` rules in **both**
`SingleVoucherValidation.js` and `multiVoucherValidation.js`.

## Payload

`buildRatePayload` is the single entry point for both builders and returns
**two** keys:
```js
{
  usdToBranchCurrencyRate,   // the branch's own rate
  exchangeRateInfo           // [{ currencyId, code, rate }] — EVERY reporting currency, branch ALWAYS included
                             //   (appended via withBranchCurrency when the branch
                             //   currency is not itself a reporting currency), so
                             //   the branch rate is repeated in both keys
}
```
`rateType` is now the real selected id (was hardcoded `1`); `isRateModified` is
real.

**`usdToTargetRate` / `usdToBDTRate` are OBSOLETE** (user instruction,
2026-08-13) — no longer sent by either path. Redundant now: the branch's rate is
`usdToBranchCurrencyRate` and every currency is in `exchangeRateInfo`.
**Commented, not deleted**, in three places, all in `rateInformation.js`: the
`buildLegacyRates` helper itself and the `...buildLegacyRates(...)` spread in
*each* of buildRatePayload's two return branches (create and saved/edit).
Uncommenting all three restores them for single voucher (create AND edit) and
batch at once, since both builders spread the same result — there is nothing to
change at the call sites, which only carry a pointer comment.

Resolution order per currency: **the form's own value** → the live conversion row
→ the company seed → 0. Preferring the form value means the payload can never
disagree with what was on screen.

**Edit mode keeps the same guarantee** (`buildSavedExchangeRateInfo`, 2026-09-21):
a voucher saved before the branch currency was carried in `exchangeRateInfo` has
no entry for it, because the master keeps that rate under
`usdToBranchCurrencyRate` and not inside `currencyRates`. One is appended from
**that saved rate**, never re-resolved from today's rows — re-saving an old
voucher must not re-book it. The branch currency is also in the code→id map now,
so a saved row for a currency outside the reporting list recovers a real
`currencyId` instead of `null`.

`usdToBranchCurrencyRate` follows the same chain and then falls back to **the
branch's own entry in the `exchangeRateInfo` just built** — taken from there
rather than re-resolved, so the two can't disagree. They did before: on a date
with no conversion rows at all, `exchangeRateInfo` fell back to the company seed
while `usdToBranchCurrencyRate` came back `null` and the legacy pair collapsed
to 1.

`MultiVoucher365.jsx`'s batch-level `GetConversionRate` (keyed on `batchDate`) is
now **fallback only** — each voucher's real rates come from its own `rates`
object, auto-filled off its own `transDate`.

## Rate type is stored as an ID only

Both the entry form and the submit builder have to translate it back through
`GetDropdownForRateTypes`, via `resolveRateTypeCode(options, id)` (matches on the
option NAME containing "iata", not on the id — ids are backend data).
`MultiVoucher365.jsx` fetches that list too; same React Query key as the
per-voucher hook, so it is one request regardless of voucher count.

### `rateType` arrives as a STRING on edit — coerced in three places
The master returns `"rateType": "1"`. Left alone that caused two problems, one
visible and one silent:
- **payload**: shipped as a string where the API wants a number;
- **silent reset**: `option.id === rateType` is `1 === '1'` → false → the hook
  reads it as "not a valid selection" and pins the voucher back to **Bank**, so
  reopening a saved IATA voucher quietly downgraded it.

Fixed at each boundary with `toPositiveIntOrNull` (`utils/other-text.js`, and it
was already imported-but-unused in both submit files):
`useJournalForm.js` on hydration, `useVoucherSubmit.js` and `MultiVoucher365.jsx`
on submit. Plus `isSameRateTypeId` (`String(a) === String(b)`) as a backstop in
`resolveRateTypeCode` and the hook's own validity check, so a stray string can
never cause a silent reset again.

Note `toPositiveIntOrNull` maps `0`/`''`/`'abc'`/`'1.5'` → `null`, which is the
wanted behaviour: there is no rate-type id `0`.

## Hook behaviour worth knowing

- **Auto-fill** runs on rate-type change, date change, and when rates load. Held
  back while `isRateModified` (a hand edit) — but a **third trigger, "is `rates`
  currently empty", overrides that**: RHF's `values` option re-runs a full reset
  whenever the edit payload changes, which silently drops everything `setValue`
  wrote. Without the empty check the rate fields come back blank after a reset
  and never refill.
- **Edit mode** seeds from `rateInformation.currencyRates` (which carries
  `{ code, rate }` and **no currencyId** — ids are recovered from the reporting
  list by code). Saved rates win **only while the voucher still carries the date
  it was booked on**; move the date and the live rates take over.
  `useVoucherSubmit.js`'s `initialRatesRef` restore is gone — `reset()` plus the
  hook's own re-seed covers it.
- Changing Rate Type clears `isRateModified` (every value came from the source
  again, so leaving it set would mis-report them as hand-edited).

## Tab order

Better than the old fixed block, not worse: USD never renders a field, and Rate
Type only appears when `hasIATARate`. A company whose reporting list is USD-only
renders no rate inputs at all. `focusUtils` needed no
change — it queries live DOM every call and hardcodes no field count. The one
thing that must stay deliberate is **render order**, since tab order is DOM
order: the currency list is used in the order company setup returned it.

The separate "extra Tab before Cheque Information" issue is the Particular
resize handle, unrelated — see [[voucher-keyboard-navigation]]; still unfixed.

## Not done / open
- A JSX comment (`{/* */}`) is **not valid in attribute position** — it fails
  the esbuild transform, not eslint, so it only surfaces at build time. Use `//`
  inside the attribute list instead (as the `isClearable` note does).
- `GLMODULE-BUSINESS-LOGIC.md` still documents the old three-field
  USD→target/USD→BDT/target→BDT model and the TEMP hardcoded `1`s (lines ~98,
  116, 126-132, 185). Stale.
- Batch voucher remains **create-only**, so `buildRatePayload`'s saved/edit
  branch only ever fires for single voucher.
- `initialConfiguration.js`'s `mapTransactionsForApi` and the row-level payload
  are untouched by any of this — rates are voucher-level only.
