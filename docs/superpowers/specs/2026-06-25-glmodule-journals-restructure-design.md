# GL Module Restructure — Journals (Single Voucher Entry) Design

**Date:** 2026-06-25
**Author:** Samindra (with Claude)
**Status:** Approved design → ready for implementation plan
**Scope of this spec:** `Journals` (single voucher entry) only. This is the template; the other GL pages are restructured one-by-one in later cycles using the pattern proven here.

---
const DEFAULT_VALUES: {
 name: string;
 code: string;
 logo: null;
 favicon: null;
 address: string;
 district: string;
 division: string;
 country: string;
 taxId: string;
 vatRegistrationNo: string;
 phone: string;
 mobile: string;
 email: string;
 website: string;
 isMultiCurrency: boolean;
 isMultiBranch: boolean;
 baseCurrencyCode: string;
 reportingCurrencies: never[];
}
## 1. Goal

Restructure the single-voucher entry page so the flow and coding pattern are obvious to any developer. Today it is one ~2802-line file (`src/accounting/components/GLmodule/Journals.jsx`) mixing data fetching, form state, derived calculations, the payload transform, and a monolithic render.

**This is a structure-only refactor. Behavior must be identical.** Same API calls, same request payloads, same validation outcomes. No feature changes.

### Decisions (locked)
| Decision | Choice |
|---|---|
| Refactor depth | Structure only, behavior identical |
| Language | Stay JavaScript (no TypeScript) |
| Safety net | Payload-parity manual verification |
| First scope | Journals (single voucher entry) only |
| Row granularity | Single `EntryRow` component (cells stay coupled) |
| Validation messages | Keep wording identical now; centralize strings into one map marked `TODO(validation-messages)` for a future correction pass |

### Non-goals
- No TypeScript migration.
- No change to the batch entry (`MultiVoucher365`, `Voucher365`) or to shared `Helpers365/` logic beyond imports.
- No change to validation **wording/behavior** now (only relocation of message strings into one place).
- No new dependencies, no test-runner setup (parity is verified manually this cycle).

---

## 2. Reference

The accounting business rules this code must preserve are documented in
`src/accounting/components/GLmodule/GLMODULE-BUSINESS-LOGIC.md` (master) and
`Documents/Accounting Stuff/VOUCHER-ENTRY-LOGIC.md` (batch deep-dive).

The invariants that the refactor must not break (full list in the master doc §0, §7):
1. `Dr = Cr` enforced at every layer (live UI, Yup, sign-sum, amount-in-words gate).
2. Debit = positive, Credit = negative in the payload; balanced voucher sums to 0.
3. Recon XOR COA — never both on one emitted line.
4. Currency rates reset on date change; preserved in edit mode when date unchanged; `isRateModified` audit flag on manual edit.
5. Child dimensions clear when parent changes; load scoped to parent id.
6. Attachments uploaded **after** the voucher POST (need the document number).
7. Date+type gate on the table and the COA fetch.
8. Posted vouchers stay read-only.

---

## 3. Target Structure

```
components/GLmodule/Journals/
├── index.jsx                  # thin orchestrator (~150 lines): wires hooks → layout. No business logic.
├── components/
│   ├── VoucherHeaderForm.jsx      # date, voucher type, gen particular, reference, requisition, payment mode
│   ├── CurrencyRateSection.jsx    # rate type, USD→target, USD→BDT, derived target→BDT, fallback/audit icon
│   ├── EntryTable/
│   │   ├── EntryTable.jsx         # Dr/Cr table shell + add-row control
│   │   ├── EntryRow.jsx           # one row: account no/name, S/C/B, dr/cr, other-info overlay, remarks, ex-tax, delete
│   │   └── EntryTotals.jsx        # totals + remaining row + amount-in-words
│   ├── BankChequeSection.jsx      # cheque fields (bank path only)
│   ├── TemplateControls.jsx       # load/save/update template + name modal
│   └── AttachmentsSection.jsx     # attachment picker + requisition attachment preview
├── hooks/
│   ├── useJournalForm.js          # useForm config + create/edit default-value hydration + useFieldArray
│   ├── useVoucherAccounts.js      # GL list fetch (date+type), allGlFiltered, account-select handler
│   ├── useCurrencyRates.js        # GetConversionRate fetch + handleCurrencyCategory + resetCurrencyFields + initialRatesRef
│   ├── useReconDropdown.js        # S/C/B dropdown fetch (reqUrl) + per-row scbDropdown cache + fetchAccountDetails
│   ├── useDimensionsField.js      # wraps useCompanyDimensions/useDimensionOptions + handleDimensionChange + clearDimensionChildren
│   ├── useVoucherTemplates.js     # template dropdown + fetchTemplateData + save/update template mutations
│   ├── useVoucherSubmit.js        # checkAccountNames + submitJournal orchestration + create/update mutations + attachment upload + reset
│   └── useVoucherTotals.js        # totalAmounts / remainingAmounts / amountInWords (pure-derived)
├── logic/
│   ├── prepareData.js             # UI rows → signed API payload (the ⭐ transform), pure
│   ├── checkCrDrAmount.js         # sign convention (pure)
│   └── validationMessages.js      # centralized message strings (TODO(validation-messages)) — wording unchanged for now
└── Journals.module.css            # moved from components/GLmodule/Journals.module.css
```

**Shared, untouched (stays in `Helpers365/`, imported by both single + batch):**
`initialConfiguration.js` (`initialValues`, `journalDetailSingleRow`, `buildMetaData`, `reverseMetaData`), `SingleVoucherValidation.js`, `OverlayInput.jsx`, `VoucherCommonFunction.js`.

`SingleVoucherValidation.js` **stays in `Helpers365/`** and is updated only to import its message strings from `Journals/logic/validationMessages.js` — same strings, no behavior change. The schema itself does not move (avoids churn and keeps it beside the other validation files).

---

## 4. Responsibility Map (current → target)

| Current code (in the 2802-line file) | Moves to |
|---|---|
| `useForm`, default/edit values block, `useFieldArray` | `hooks/useJournalForm.js` |
| `GetGlForVoucherEntry` fetch, `allGlFiltered`, account-select handler | `hooks/useVoucherAccounts.js` |
| `GetConversionRate`, `handleCurrencyCategory`, `resetCurrencyFields`, `initialRatesRef`, rate watches | `hooks/useCurrencyRates.js` |
| `reqUrl`/`scbDropdownRaw`, `fetchAccountDetails`, per-row `scbDropdown` caching | `hooks/useReconDropdown.js` |
| `useCompanyDimensions`/`useDimensionOptions` wiring, `handleDimensionChange`, `clearDimensionChildren` | `hooks/useDimensionsField.js` |
| template dropdown, `fetchTemplateData`, `handleTemplateChange`, save/update template | `hooks/useVoucherTemplates.js` |
| `checkAccountNames`, `submitJournal`, create/update mutations, attachment upload, `resetForm` | `hooks/useVoucherSubmit.js` |
| `totalAmounts`, `remainingAmounts`, `amountInWords` | `hooks/useVoucherTotals.js` |
| `prepareData` | `logic/prepareData.js` |
| `checkCrDrAmount` | `logic/checkCrDrAmount.js` |
| Header JSX (date/type/particular/ref/requisition) | `components/VoucherHeaderForm.jsx` |
| Rate-info JSX | `components/CurrencyRateSection.jsx` |
| Dr/Cr table JSX | `components/EntryTable/*` |
| Cheque JSX | `components/BankChequeSection.jsx` |
| Template buttons + modal JSX | `components/TemplateControls.jsx` |
| Attachment + requisition-preview JSX | `components/AttachmentsSection.jsx` |
| Remaining composition / layout | `index.jsx` |

---

## 5. Interface Conventions

- Sub-components are **presentational**: they receive react-hook-form `control`, `watch`/`useWatch` values, and handler callbacks as props. They do not fetch data or own business state.
- Hooks return a small, named API (`{ ...values, ...handlers }`). Each hook owns exactly one slice of state/effects.
- `logic/*` functions are **pure** (no React, no side effects) so payload parity is verifiable in isolation.
- Field-name conventions are unchanged (`transactionDetailsGlobals.${i}.…`, `dimension_${id}` / `_name`, `offset_` not used in single entry).

---

## 6. Verification (payload-parity gate)

This is the pass/fail criterion for every extraction step.

1. **Before any change:** capture the exact outgoing request payloads (and key UI states) for these flows on the current code:
   - Create JV (plain COA rows, balanced).
   - Create with a recon row (supplier / customer / bank).
   - Create with dimensions set (parent + child).
   - Create with tax-exclude (`isIgnore`) rows.
   - Bank-cheque voucher path.
   - Edit an existing voucher and save.
   - Load a template; save a new template; update a template.
   - Attachment upload (create and edit).
2. Save captures (network payloads) as the baseline.
3. **After each extraction step:** repeat the relevant flow, diff the new payload against baseline. Must be identical.
4. Also confirm the three balance layers still block an unbalanced voucher, and amount-in-words still only renders when balanced.

No behavior may change. If a diff appears, the step is wrong — fix before continuing.

---

## 7. Execution Order (incremental, each step verifiable)

The refactor lands in small steps so the app keeps working throughout:

1. Create the `Journals/` folder; move `Journals.jsx` → `Journals/index.jsx` and `Journals.module.css`; update `JVentry.jsx` import. **Verify app still runs + payload parity.**
2. Extract `logic/` pure functions (`checkCrDrAmount`, `prepareData`, `validationMessages`). Verify.
3. Extract `useVoucherTotals` (pure-derived). Verify.
4. Extract data/state hooks one at a time, in dependency order: `useJournalForm` → `useVoucherAccounts` → `useCurrencyRates` → `useReconDropdown` → `useDimensionsField` → `useVoucherTemplates` → `useVoucherSubmit`. Verify after each.
5. Extract presentational components one at a time. Verify after each.
6. Final pass: `index.jsx` is pure composition; full parity sweep across all flows in §6.

Each step is a separate, reviewable commit.

---

## 8. Future Work (out of scope, noted)

- **Validation messages:** correct the wording/UX of validation messages. The restructure centralizes the strings into `logic/validationMessages.js` (marked `TODO(validation-messages)`) so this becomes a single-file edit later.
- Replicate this structure to the remaining GL pages (`MultiVoucher365`/`Voucher365`, `Voucher365List`, `BatchWiseTransactionDetails`, config pages) in their own cycles.
- Optional unit tests around `logic/` once a test runner exists.

---

## 9. Success Criteria

- `Journals/index.jsx` is readable top-to-bottom as composition (~150 lines, no business logic inline).
- Each hook/component/logic unit has one clear purpose and can be understood without reading the others.
- All flows in §6 produce byte-identical payloads to the pre-refactor baseline.
- All eight invariants in §2 still hold.
- No new dependencies; pure JS; matches existing repo conventions.
