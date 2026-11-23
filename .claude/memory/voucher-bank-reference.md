# Voucher Bank Reference - single + batch (rebuilt 2026-11-23)

Replaces the 2026-11-19 single-voucher design (Copy Ref button + bank
reference modal, commits `791ba4db8`, `c6faf4803`, `d0b352654`). Those were
DELETED, not commented out - user decision: "take it from the last commit if
ever needed".

## Why
Bank reconciliation matches a statement line on the row `reference`. The
reference typed on the bank row must also sit on the voucher's other rows.

## Rules (user decisions, 2026-11-23)
1. **Every bank account needs a reference.** A row whose ACCOUNT is a Bank
   recon GL (recon type 3) cannot be submitted with an empty Reference. It is a
   yup rule, shown under that row's Reference field.
2. **Exactly one bank account in a voucher -> its reference is copied on
   submit** into every other row whose Reference is EMPTY. A row that already
   has text, of any type, is never overwritten. The copy is silent, with no
   dialog.
3. **Two or more bank accounts -> nothing is copied**, even when they are the
   same bank account on two rows (a split payment). Each keeps its own
   reference.
4. **No two bank rows in a voucher may share a reference** - different bank
   accounts, or the same bank account split over two rows ("split payment
   will have split reference, otherwise there is no purpose"). Compared
   trimmed and CASE-SENSITIVE: "CHQ-1" and "chq-1" are different, "CHQ-1" and
   "CHQ-1 " are the same. A non-bank row may share a bank row's reference
   (that is what the copy does). Error on each duplicated row's Reference:
   "Also used on row 3 - each bank row needs its own reference".
   - The original requirement said "the same reference cannot be used for
     different banks"; the user widened it to ANY two bank rows (2026-11-23),
     so the rule does not need to know which bank a row is (the Sub Ledger bank
     account was agreed as "the bank" before that).
   - The requirement's "if only one reference is entered, apply it to all
     ledgers" was confirmed WRONG as written: only the one bank ledger's
     reference is copied; a voucher without a bank ledger copies nothing.
5. **Edit mode follows the same rules** (single voucher; batch is create-only).
6. **Batch: a row may not hold two bank accounts.** A batch row has a Dr
   account and a Cr (offset) account but ONE Reference, sent on both legs
   (`mapTransactionsForApi`). Both slots bank -> error on the row's Reference:
   "Both accounts can't be bank accounts - use separate rows". Only possible
   on row 1 while it is the only row (later rows are Dr-or-Cr). The user asked
   for this to be TOLD, not resolved under the hood by looking at which side has
   an amount. One bank side + one non-bank side is fine: the single Reference
   already goes on both legs, it just has to be filled.
7. **The user is told before submitting** by one line under the row table
   (`BankReferenceNote`, `data-testid="bank-reference-note"`), e.g. "On
   submit, the bank reference of row 2 ("CHQ-77") will be copied to rows 1 and
   4, whose Reference fields are empty." With several bank accounts it says the
   reference is not copied. Nothing renders when no row would be filled.

**Bank account** = the row's account is a Bank recon GL. A plain GL row with a
bank picked in Sub Ledger (`reconGlFor = 3` without `isReconGL`/`reconGlId`) is
NOT one - it is an ordinary copy target. The user's vouchers use that shape.

## Files
| File | Role |
|---|---|
| `GLmodule/Helpers365/bankReference.js` | every rule, pure. Was `Journals/logic/bankReference.js` |
| `GLmodule/Helpers365/BankReferenceNote.jsx` | the note; watches its own rows (`useWatch`) so only it re-renders |
| `Helpers365/SingleVoucherValidation.js` / `multiVoucherValidation.js` | `.test(bankReferenceTest(counter))` on the row object, `.test(uniqueBankReferenceTest(counter))` on the row array |
| `GLmodule/Helpers365/useBankReferenceSync.js` | keeps the duplicate error current on BOTH rows; called from `BankReferenceNote` |
| `Journals/hooks/useVoucherSubmit.js` | `withBankReferenceCopy` inside `submitHandler` |
| `MultiVoucher365.jsx` | `vouchersToSend`, after the "submit all entries?" confirm |
| `Journals/components/EntryTable/EntryTable.jsx` / `Voucher365.jsx` | render the note under the table |
| `Journals/hooks/useVoucherAccounts.js` / `Voucher365.jsx` | `revalidateShownAccountErrors` |

The two forms store "bank account" differently, so each passes a counter:
`countSingleBankLedgers` (`isReconGL`/`reconGlId` + `reconGlFor`, falling back
to the saved party for template rows) and `countBatchBankLedgers`
(`reconGLType` + `offset_reconGLType`, both slots counted whatever the
amounts). Everything else (plan, apply, the yup test, the note) is shared.

## How it fits together
- **Validation** (`bankReferenceTest`) raises on `<row>.reference`, so typing a
  reference clears it natively. Both Reference inputs now pass `nestedData` -
  without it `CustomFieldLayout` does a flat `errors[name]` lookup and the
  message never shows.
- **The rule depends on the ACCOUNT**, which the account handlers write with
  bare `setValue`. Each handler ends with `revalidateShownAccountErrors`, which
  re-triggers `scbId` and `reference` ONLY when that field already shows an
  error (clear-only, same reasoning as [[autocomplete-programmatic-replay]]).
  Batch's `formIndex` ends in `offset_` on the Cr side; the reference path
  strips it. Batch's amount cells also list `reference` in `deps`: typing an
  amount clears the other side's account (`clearSideFields`).
- **Duplicates** (`uniqueBankReferenceTest`) are a test on the ROW ARRAY that
  returns one `ValidationError` per duplicated row, each pathed to
  `<rows>[i].reference` - never to the array node, which would wipe every row
  error beneath it ([[voucher-validation-error-paths]]). The error sits on two
  rows, but RHF only re-validates the field the user changed, so
  `useBankReferenceSync` (inside `BankReferenceNote`, which already watches the
  rows) re-triggers the other rows when the "which rows are bank + their
  references" signature changes. Gated: signature changed, after the first
  submit, and only rows that are duplicated now or already show a reference
  error - so it never raises "required" on a new bank row before the user
  reaches its Reference. `trigger` is passed to the note for this.
- **The copy runs LAST** (user rule): single voucher after validation AND after
  the "proceed without attachment" confirm, so cancelling that confirm leaves
  the form untouched; batch after "Do you really want to submit all entries?".
  The payload is built from the copied rows, and the copied values are written
  into the form with `setValue`, so the screen shows what was sent.
  `copyBankReferenceForSubmit` returns the SAME array when nothing changes.
- The payload shape is unchanged - `reference` was already a row key.

## Verified (2026-11-23)
eslint (0 errors; the 9 warnings are pre-existing unused vars), esbuild
bundle of `JVentry.jsx` + `MultiVoucher365.jsx`, and 27 node checks against
the REAL single and batch schemas through `yupResolver`: rule plans (one bank,
two banks, same bank twice, all filled, whitespace, template row, Sub Ledger
bank not a bank row), apply/no-mutation, form writes, batch both-bank and
one-side-bank, error paths `transactionDetailsGlobals.0.reference` and
`moduleWiseTransactions.0.moduleWiseTransactionDetails.0.reference`, a valid
voucher passing with its reference kept. The note's text was rendered with
`react-dom/server` for each case.
Duplicate rule (same day): 20 more node checks (split payment, case, trim,
non-bank row sharing a ref, 3-way, batch Dr-vs-Cr rows, both real schemas,
coexisting with a Sub Ledger error), plus a real React + react-hook-form run
in jsdom (jsdom installed in the scratchpad only) typing into the inputs:
duplicate hidden before submit, shown on both rows at submit, cleared from
BOTH when either row changes, re-shown, cash row ignored, no early
"required" on a new bank row - 11/11. With the sync hook switched off, the
two "other row clears" checks fail, so the hook is load-bearing.
**Not run:** a real browser, `npm run e2e`.
