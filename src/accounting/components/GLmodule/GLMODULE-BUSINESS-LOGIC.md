# GL Module — Business Logic Reference (Master)

> **Module:** GL (General Ledger) · **Scope:** every page under `src/accounting/pages/GLmodule/` and `src/accounting/components/GLmodule/`
>
> **Purpose:** A single source of truth for *why* the GL module works the way it does — the accounting rules it must never break. Read this **before** touching any GL file or starting the planned restructure.
>
> **Companion doc:** `Documents/Accounting Stuff/VOUCHER-ENTRY-LOGIC.md` covers the *batch* (multi-voucher) entry in extra depth. This master doc covers the **whole module** and is the canonical reference; keep both in sync when rules change.

---

## 0. The One Rule That Cannot Break

> ### 🔒 In every voucher, total **Debit must equal** total **Credit** (`Dr = Cr`).

Everything in this module exists to support, enforce, or transform around this rule. If a change lets an unbalanced voucher reach the backend, the change is wrong — no matter how clean it looks.

It is enforced in **independent layers** (defense in depth — do not remove one assuming another covers it):

| Layer | Where | What it does |
|---|---|---|
| Live UI feedback | `Journals/` (`totalAmounts`/remaining row), `MultiVoucher365.jsx` (`useEffect` on transactions) | Shows imbalance live; flags `Voucher # n : DR ≠ CR`; excludes unbalanced vouchers from grand total |
| Form validation | `SingleVoucherValidation.js`, `multiVoucherValidation.js` | Blocks submit unless `totalDr === totalCr` |
| Amount-in-words gate | `Journals/` `amountInWords()` | Words render **only** when balanced — an at-a-glance signal |
| Payload sign convention | `prepareData`/`checkCrDrAmount` (single), `mapTransactionsForApi` (batch) | Debit → `+amount`, Credit → `−amount`; backend sum of a balanced voucher must be exactly `0` |

When tax exclusion is on, a **second** balance must also hold: the `isIgnore` rows must balance among themselves (`exTotalDr === exTotalCr`).

---

## 1. Module Map — Who Owns What

```
src/accounting/pages/GLmodule/
├── JVentry.jsx                      # Route wrapper → renders <Journals> (create + edit by :id)
├── Journals/ (in components)        # SINGLE voucher entry (split into index + components/hooks/logic)
├── Voucher365List.jsx               # BATCH list: filter, bulk post, bulk delete
├── BatchWiseTransactionDetails.jsx  # Drill-down: vouchers inside one batch (post/delete/print)
├── VoucherTypeWiseGLMapping.jsx     # Config: voucher type → GL account(s) (+ role/user scope)
├── LockDate.jsx                     # Config: lock a GL+month (period close) + reopen workflow
└── BranchGLCodeMap.jsx              # Container: two tabs for branch↔GL mapping

src/accounting/components/GLmodule/
├── Journals/index.jsx               # SINGLE voucher entry form (used by JVentry). NOTE: the old
│                                    #   monolithic Journals.jsx is now Journals.old.jsx - dead
│                                    #   reference only; work in Journals/ (see
│                                    #   .claude/memory/journals-split-migration.md)
├── Journals/components/BankChequeSection.jsx  # Cheque accordion, shared with batch (see 3.9)
├── Helpers365/chequeAllOrNone.js    # All-or-nothing cheque yup test, shared by both schemas
├── MultiVoucher365.jsx              # BATCH entry: parent form, add/remove vouchers, submit
├── Voucher365.jsx                   # One voucher's Dr/Cr table (rows, COA, recon, dimensions)
├── Helpers365/
│   ├── VoucherAccordionItem.jsx     # One batch voucher's HEADER (date, type, rates, tax toggle)
│   ├── initialConfiguration.js      # Defaults (getToday/buildNewVoucher/buildInitialValues -
│   │                                #   dates default to today) + mapTransactionsForApi,
│   │                                #   buildDimensionItem (renamed from buildMetaData)
│   ├── multiVoucherValidation.js    # Batch Yup schema (all batch rules)
│   ├── SingleVoucherValidation.js   # Single-voucher Yup schema
│   ├── MultiVoucherAttachment.jsx   # File picker per batch voucher
│   ├── OverlayInput.jsx / OverlayContainer.jsx  # Popup for the many account sub-fields
│   └── VoucherCommonFunction.js     # Date min/max helpers
└── BranchGLMap/
    ├── GLwiseBranchMap.jsx          # Map ONE GL → many branches
    └── BranchWiseGLMap.jsx          # Map ONE branch → many GLs (inverse)

src/accounting/components/DynamicDimensions/   (shared, used by both entry forms)
├── useCompanyDimensions.js          # Fetches company dimensions, builds field shapes (tree order)
└── useDimensionOptions.js           # Loads + caches dropdown options per dimension (cascading)
```

**The module splits into three concerns:**
1. **Entry** — create/edit vouchers (`Journals` single, `MultiVoucher365`+`Voucher365` batch).
2. **Lifecycle** — list, post, delete batches & vouchers (`Voucher365List`, `BatchWiseTransactionDetails`).
3. **Configuration** — mappings & period locks that *govern* entry (`VoucherTypeWiseGLMapping`, `LockDate`, `BranchGLCodeMap` + `BranchGLMap/*`).

---

## 2. Core Accounting Concepts (shared vocabulary)

| Concept | Meaning |
|---|---|
| **Voucher** | One balanced journal entry (a set of Dr/Cr lines). Has a `documentNumber` once created. |
| **Batch** | A group of vouchers created/submitted together. Identified by `batchCode`. |
| **Posting** | Committing a voucher to the ledger. `postingStatus`/`isPosted` flips `false → true`. Posted vouchers are read-only (no edit/delete). |
| **Recon GL** | A chart-of-account line that *represents* a Supplier, Customer, or Bank — requires choosing the specific counterparty. |
| **Dimension** | Company-specific analytical tag on a line (cost center, project, etc.), API-driven, can cascade parent→child. |
| **drCrAmount** | The signed amount sent to the backend: **Debit = positive, Credit = negative**. |
| **Lock date** | A per-GL, per-fiscal-month cutoff that closes a period to new entries. |

---

## 3. Single Voucher Entry — `Journals/` (used by `JVentry.jsx`)

The primary double-entry interface. Creates/edits Journal Vouchers and Supplier/Customer/Bank + bank-payment vouchers.

### 3.1 Create vs Edit
- `JVentry.jsx` reads `:id` from the URL (`useParams`). If present → **edit mode** (`hasInvoiceId`), fetched via `API.GetModuleWiseTransactionById/{id}`.
- Edit mode hydrates the form from `invoiceEditData`: splits signed `drCrAmount` back into `drAmount`/`crAmount`, restores dimensions via `reverseDimensionItem`, reconstructs `accountNo`/`accName` from whichever of COA/customer/supplier/bank/recon fields is set, sets `scbId` from the matching id, and flags `isReconGL`.
- **Rate preservation in edit:** initial rates are cached in `initialRatesRef`; on reset/date-no-change they are restored so an API refetch can't silently overwrite the saved rate.

### 3.2 Gatekeepers
- The transaction table is **blurred/disabled** until **both** `voucherCategoryId` (voucher type) and `transDate` are set.
- The GL (chart-of-accounts) list loads **per date + type**: `API.GetGlForVoucherEntry?transDate=…&voucherTypeId=…` (guarded by `canFetchGL`).
- ⚠️ Do not pre-load accounts or remove the gate — the valid account set genuinely depends on date and type.

### 3.3 Date limits (financial-year aware)
Sourced from `API.FinancialDateTransaction`:
- `min` = financial-year start if backdate allowed, else today.
- `max` = min(financial-year end, today). **No future entries.**
- Weekends/holidays blocked unless `weekendTransAllowed` / `holidayTransAllowed`.

### 3.4 Multi-currency (only when branch currency ≠ BDT)
Computed against **USD as base**.

> ⚠️ **Currently hidden.** Rate Type and the three rate fields are commented out in
> `VoucherAccordionItem.jsx` and `CurrencyRateSection.jsx` is not rendered, with
> `rateType`/`usdToBDTRate`/`usdToTargetRate` hardcoded to `1` in
> `initialConfiguration.js` **and** forced to `1` again in `MultiVoucher365.jsx`'s
> payload, pending backend rate-calculation work. Yup still requires them.
> The planned replacement — per-branch `reportingCurrencies` driving `0..N`
> derived rate fields instead of this fixed BDT/USD trio — is written up in
> `.claude/memory/voucher-reporting-currency-rates.md`. Read it before un-hiding
> this.

| Field | Meaning |
|---|---|
| `usdToTargetRate` | 1 USD = N branch-currency |
| `usdToBDTRate` | 1 USD = N BDT |
| `targetToBdt` | 1 branch-currency = N BDT (**derived**, read-only) |
| `rateType` | IATA or Bank — selects which rate column to read |
| `isRateModified` | `true` if user hand-edited an auto-filled rate (**audit flag**) |

Flow: pick **date** → `API.GetConversionRate?ConversionDate=…&CurrencyId=…` loads rates → pick **Rate Type** → `handleCurrencyCategory` fills from the matching key (`usdToTargetRateBank` vs `…IATA`) → `targetToBdt = usdToBDTRate / usdToTargetRate`.

⚠️ Keep these:
- **Date change resets all rate fields** (`resetCurrencyFields`) — except in edit mode when the date is unchanged.
- When branch currency **is BDT**: BDT and target rate mirror; extra BDT fields hidden.
- Manual edits set `isRateModified = true` → red info icon (audit signal).
- Missing rate ⇒ **fallback rate** from an earlier date with an "Available rate from …" helper (`isFallbackRate`).

### 3.5 Row layout & sign convention
- Each row = **one** Dr OR Cr line (Dr and Cr inputs are mutually exclusive — filling one disables the other).
- `checkCrDrAmount`: `drAmount>0 → +drAmount`; `crAmount>0 → −crAmount`; else `null`.
- Form starts with 2 rows; **delete disabled below 3 rows** (min 2 for double-entry).
- "Remaining" row shows live imbalance; amount-in-words only when balanced.

### 3.6 Recon GL — Supplier / Customer / Bank
`reconGLFor` (1/2/3) decides which dropdown loads and which id fills:
```js
reconGlTypes = { Vendor: 1, Customer: 2, Bank: 3 };
// Vendor → supplierId (API.SUPPLIER_DD), Customer → customerId (API.CUSTOMER_DD),
// Bank → bankAccountId (DropdownForBankAccount)
```
- Selecting a recon account sets `reconGlId`, `isReconGL`, `reconGlFor`, then fetches the S/C/B dropdown (cached per row in `scbDropdown`).
- ⚠️ **Recon XOR COA:** when recon is used, payload carries `reconGlId` + the one matching id and sets `chartofAccountId = null`. **Never send both.**

### 3.7 Dynamic dimensions (cascading)
- Built by `useCompanyDimensions` in tree order; rendered in the per-row "Other Info" overlay as `dimension_{id}` / `dimension_{id}_name`.
- Selecting a parent loads its children's options; changing a parent **clears all descendants** (`clearDimensionChildren`, recursive).
- Serialized to `dimensionItem` via `buildDimensionItem` on save; restored via `reverseDimensionItem` on edit (renamed from `metaData`/`buildMetaData` — backend contract change).

### 3.8 Budget, tax exclusion, totals
- Selecting an account fetches a read-only budget (informational only; not submitted; offset accounts skip it).
- **Tax exclusion** (`isIgnore`) is permission-gated (`TaxPermission`). Every new row and new row attachment starts **excluded** (`isIgnore: true`); the UI labels the box **Include Tax** and shows it inverted (checked ⇔ `isIgnore === false`), so only a user ticking it sends `false`. The voucher-level box is a UI-only shortcut derived from the rows (checked when every row is included), never stored or sent. Excluded rows must balance among themselves.

### 3.9 Bank cheque path *(rewritten 2026-08-02 — see `.claude/memory/voucher-cheque-section.md`)*
- Rendered when the voucher type is bank-payment (`isBankPath`). The old "Include Cheque Information" checkbox is **gone**, along with the `includeChequeInfo` / `checkDetailsForm` flags that used to gate it — the section is a collapsible accordion (`BankChequeSection.jsx`, shared by single and batch), **closed by default**, that auto-expands if any of its fields fails validation.
- Collapsed content is `display: none`, so the fields are out of the tab order entirely, not merely hidden.
- **Validation is all-or-nothing, driven by the data** (`Helpers365/chequeAllOrNone.js`): if none of the eight cheque fields holds a value the section is optional; if any does, all eight become required. An object-level yup test, not per-field `.when()` — mutual sibling references would be a cyclic dependency — raising one correctly-pathed error per missing field.
- Loads bank/branch dropdowns; `passDate > expireDate` auto-corrects `expireDate`.
- `bankCheque.chequeAmount` is always `totalCrAmount`. `bankCheque` is omitted from the payload (never sent as `null`) unless the voucher is a bank path **and** `hasChequeData()` — the same helper the validation uses, so the two can't disagree.
- Cheque Pass/Expired Date start **empty** (unlike Voucher Date, which defaults to today) — a pre-filled cheque date misleads on the many bank vouchers that carry no cheque. See `.claude/memory/voucher-date-defaults.md`.

### 3.10 Templates
- Load saved row configurations per voucher type (`API.DropDownListAccountingTemplate` → `API.GetAccountingTemplateById`); splits `drCrAmount` back to dr/cr, restores dimensions, refetches S/C/B for recon rows.
- Save new (`API.AddAccountingTemplate`) / update existing (`API.UpdateAccountingTemplate`).

### 3.11 Submit flow
1. Validate: all rows have account names; at least one Dr and one Cr > 0; `totalDr===totalCr`; if tax on, `exTotalDr===exTotalCr`.
2. `prepareData` builds the payload (signed amounts, recon-XOR-COA, `metaData`, formatted dates/rates, optional `bankCheque`).
3. POST create `api/Transaction/ModuleWiseTransactionAdd` (or `API.ModuleWiseTransactionUpdate` on edit) → returns `documentNumber`.
4. **Attachments upload after** the voucher POST (they need the `documentNumber`): `API.create_voucher_attachment__url` / `API.update_voucher_attachment__url` (FormData; update also sends deleted ids).
5. Success alert with copyable document number, then reset/navigate.

### 3.12 Validation (`SingleVoucherValidation.js`)
Header required: `usdToBDTRate`>0, `usdToTargetRate`>0, `transDate`, `rateType`, `voucherCategoryId`, `genParticular`. Bank-cheque fields conditionally required when cheque form is on. Per row: account no/name required; `chartofAccountId` required unless type is GL; `scbId` required when `isReconGL`; each row needs Dr **or** Cr.

---

## 4. Batch Voucher Entry — `MultiVoucher365.jsx` + `Voucher365.jsx`

Create **many** vouchers (max **50**) in one batch submission. See the companion doc for full depth; the rules mirror the single-voucher form (gatekeepers, currency, recon, dimensions, tax, sign convention) applied per voucher.

**Batch specifics:**
- Data hierarchy (all `useFieldArray`): `batch → moduleWiseTransactions[] (≤50) → moduleWiseTransactionDetails[]`.
- Header: read-only batch date, reference, disabled grand-total (computed).
- Live balance check flags `Voucher # n : DR ≠ CR`; only balanced vouchers count toward the grand total; the form cannot submit while any voucher is unbalanced.
- `mapTransactionsForApi` turns each UI row into up to **two** signed ledger lines (Debit +, Credit −); `serialNo` is sequential over **emitted lines**, not UI rows.
- Submit: confirm → `API.PostMultipleVouchers` (returns `batchCode` + per-voucher `documentNumber`) → **then** upload attachments matched by frontend-only `voucherId` (= index+1) → show copyable Batch No, reset.

⚠️ Known gap: a voucher with `dr=0 && cr=0` reads as "balanced" and won't block submit — rely on backend/empty-row validation.

---

## 5. Voucher Lifecycle & State Machine

```
CREATE (MultiVoucher365 / Journals)
  └─ voucher created UNPOSTED (postingStatus=false), grouped under a batchCode

BATCH LIST (Voucher365List)              VOUCHER DRILL-DOWN (BatchWiseTransactionDetails)
  unPostedCount > 0  → has draft work      per voucher: View, Print, PDF always
  postedCount  >= total → fully posted     if !postingStatus → Post, Delete available
  Actions: View, Post (single/bulk),       if  postingStatus → read-only
           Delete (single/bulk)

POST  → postingStatus/isPosted = true  → read-only (no edit/delete)
DELETE→ only UNPOSTED, and (batch) only by its creator
```

There is **no separate "approval" state** in this module — **posting is the terminal commit**. (Approve/Reject seen elsewhere in the app is not part of GL voucher posting.)

### 5.1 `Voucher365List.jsx` — batch list
- Lists **batches** with: batch code, total amount, entry user/date, reference, txn count, unposted/posted counts (the counts are clickable → voucher list filtered by `isPosted`).
- Filters: batch code, user (`API.GetDropdownForUsers`), reference, **required** from/to date range (default last week→today; `from ≤ to`).
- Endpoints: `API.GetBatchList`, `API.PostSingleOrMultipleBatch`, `API.DeleteSingleOrMultipleBatches`.
- **Bulk actions** operate on selected batches; a batch checkbox is **disabled when fully posted** (`postedCount >= totalTransaction`). Posting auto-skips already-posted batches.
- **Delete gating:** only the **creator** (`userData.id === createdUserId`) and only when `postedCount === 0`.
- Permissions: `hasViewPermission`, `hasAddPermission`. (Bulk-post/delete & export component codes are scaffolded but commented out.)
- ⚠️ Footer grand-total and bulk-selection both operate on the **current page's** data — cross-page selections aren't aggregated. Filters persist via navigation state (lost on refresh).

### 5.2 `BatchWiseTransactionDetails.jsx` — voucher drill-down
- Batch code from the URL path; loads vouchers via `API.GetTransactionReport?batchCode&branchIds&currencyCode`.
- Per voucher: Print + PDF (client-side, sorted by posting-key type, Dr = `drCrAmount>0`, Cr = `|drCrAmount<0|`); **Post** (`API.PostTransaction`, `{transNo}`) and **Delete** (`API.BulkDelete`, `[id]`) only when `!postingStatus`.
- Always uses the active branch from local storage — no per-batch branch selection.

---

## 6. Configuration Pages (govern how entry behaves)

### 6.1 `VoucherTypeWiseGLMapping.jsx`
- Maps a **voucher type → GL account(s)**, optionally scoped to a **role** and/or **user**. Controls which GLs are available for that voucher type during entry.
- Add uses a **multi-select** GL and expands to one record per GL (`voucherCategoryId, chartofAccountId, roleId, userId`); Update edits a single record and the GL is display-only.
- Endpoints: `GetVoucherTypeWiseGlMap` (list), `…Add`, `…Update`, `…Delete`; dropdowns `DOCUMENT_TYPES_DD`, `GlCode`, `GetDropdownForUsers`, roles.
- Permissions: view/add/update + `AccountingComponentCode.Update`/`.Delete`. Search filters by GL **number**, not id.

### 6.2 `LockDate.jsx` — period close
- Locks a **GL + fiscal month**: blocks voucher entry whose date falls in/after the lock for that GL+period (enforced at API). Status shows Closed/open.
- **Reopen workflow:** the lock date may be changed **directly once** (`changeCount === 0`). After that, changes require an **email request → approval** flow (To/Cc/Reason; approver uses `AccountingComponentCode.EmailApproval`).
- Every change is logged (History). Search requires both Fiscal Year **and** Period; changing fiscal year clears period.
- Endpoints: `GetMonthWiseGLLock`, `AddMonthWiseGLLock`, `UpdateMonthWiseGLLock`, `SendEmail`, `UpdateMailApproved`, `HistoryById`, fiscal-year/period dropdowns.

### 6.3 `BranchGLCodeMap.jsx` + `BranchGLMap/` — branch ↔ GL consolidation
Two tabs presenting the **same** relationship from opposite directions (a consolidate/parent GL ↔ branches):
- **`GLwiseBranchMap.jsx`**: pick a **GL**, assign **many branches**. `GetBranchesForConsolidateAccount?glId=…` → `AddGlCodeMapping`.
- **`BranchWiseGLMap.jsx`**: pick a **branch**, assign **many GLs**. `GetGLListForBranch?branchId=…` → `MultiGLCodeMappingByBranch`. Branch dropdown excludes inactive/consolidate/head-office (prevents circular mapping).
- Both show **mapped** (read-only) vs **unmapped** (selectable) tables; **only unmapped selections are submitted**; refetch updates after save. Backend must keep the two directions consistent.

---

## 7. ⭐ The Payload Transform (most error-prone)

UI shows Dr/Cr per row; the backend wants signed ledger lines.

**Single (`prepareData`/`checkCrDrAmount`):** one row → one line with `drCrAmount` = `+dr` or `−cr`.
**Batch (`mapTransactionsForApi`):** one row → up to two lines (Debit `+`, Credit `−`).

> ### 🔒 Invariants to preserve
> 1. **Debit = positive, Credit = negative.** A balanced voucher's `drCrAmount` sum must be exactly `0`.
> 2. **Recon XOR COA** — never both on one line (`chartofAccountId = null` when `reconGlId` is set, plus exactly one of supplier/customer/bank id).
> 3. A row with neither Dr nor Cr emits **zero** lines.
> 4. `serialNo` is sequential over **emitted** lines (batch), not UI rows.
> 5. Dimensions serialize via `buildDimensionItem` (skip empty + `_name` helpers); offset dimensions use the `offset_` prefix (batch).

---

## 8. Key API Endpoints (by area)

| Area | Endpoints |
|---|---|
| Single entry | `GetGlForVoucherEntry`, `GetConversionRate`, `GetDropdownForRateTypes`, `FinancialDateTransaction`, `DOCUMENT_TYPES_DD`, `ModuleWiseTransactionAdd`/`ModuleWiseTransactionUpdate`, `GetModuleWiseTransactionById`, `SUPPLIER_DD`/`CUSTOMER_DD`/`DROPDOWN_BANK`/`DROPDOWN_BANK_BRANCH`/`DROPDOWN_ACCOUNT`, `REF_DD`, `get_requisition_dropdown__url`, `create_voucher_attachment__url`/`update_voucher_attachment__url`/`GET_ATTACHMENT_BY_ID` |
| Templates | `DropDownListAccountingTemplate`, `GetAccountingTemplateById`, `AddAccountingTemplate`, `UpdateAccountingTemplate` |
| Batch entry | `PostMultipleVouchers`, `uploadMultiVoucherAttachments` |
| Lifecycle | `GetBatchList`, `PostSingleOrMultipleBatch`, `DeleteSingleOrMultipleBatches`, `GetTransactionReport`, `PostTransaction`, `BulkDelete` |
| Config | `GetVoucherTypeWiseGlMap(+Add/Update/Delete)`, `GetMonthWiseGLLock`, `AddMonthWiseGLLock`, `UpdateMonthWiseGLLock`, `SendEmail`, `UpdateMailApproved`, `GetBranchesForConsolidateAccount`, `AddGlCodeMapping`, `GetGLListForBranch`, `MultiGLCodeMappingByBranch` |

---

## 9. Checklist — Before You Change GL Code

- [ ] Does an unbalanced voucher still get blocked at **every** layer (UI, Yup, sign sum)?
- [ ] Debit stays **positive**, Credit **negative** in both `prepareData` and `mapTransactionsForApi`?
- [ ] **Recon XOR COA** still true on every emitted line?
- [ ] Currency rates still **reset on date change** and flag `isRateModified` on manual edits? (and preserved in edit mode when date is unchanged?)
- [ ] Child dimensions still **clear** when their parent changes, and load scoped to the parent id?
- [ ] Attachments still uploaded **after** the voucher/batch POST returns document numbers?
- [ ] `canShow`/blur gate (date + type) on the table and the COA fetch still intact?
- [ ] Re-tested with **both** a BDT branch and a non-BDT branch (rate fields differ)?
- [ ] Posted vouchers/batches stay **read-only** (no edit/delete path opened)?
- [ ] Lock-date "reopen once, then email-approve" rule preserved?

---

*Keep this file updated when business rules change — it is the contract, not an implementation detail. Companion deep-dive: `Documents/Accounting Stuff/VOUCHER-ENTRY-LOGIC.md`.*
