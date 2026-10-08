# Bank Reconciliation — resolution mapping per tab

How each tab of a bank reconciliation run lets a user resolve its lines: which
lines can be acted on, which button they get, which endpoint it calls and what
the request carries. Current as of 2026-10-08.

The tabs appear on **Bank Run Details** (`/bank-run-history/:id/details`) and
under the run result on **Bank Reconciliation** (`/bank-reconciliation`).

## Ground rules (all tabs)

- **Tabs** come from `GET BankReconciliationEnum/Buckets`. Each tab's lines come
  from `GET BankReconciliationRun/Lines?runId=&bucket=`. Reconciliation Summary
  is the one tab added by the frontend.
- **Every resolve call** is `POST api/BankReconciliationResolution/<Action>` with
  a JSON body. Each DTO rejects unknown keys (`additionalProperties: false`), so
  the frontend sends exactly the declared keys. `reason` / `remark` are capped at
  1000 characters. An optional remark left empty is **left out**, not sent as
  `""`.
- **Only unresolved lines** (`isResolved: false`) get an action.
- **Permission:** the actions need Update permission on the page's menu.
- **After any successful resolve**, everything about the run is refetched:
  lines in every tab, the tab counts and the run record (`canSubmit`,
  `blockedReason`).
- **A refusal is shown inside the modal**, not as a pop-up over it, so the form
  stays in front of the user.

## At a glance

| Tab (bucket `code`)                        | Lines that can be resolved                | Actions                                                            | Endpoints                                             |
| ------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| Match (`Match`)                            | none                                      | —                                                                  | —                                                     |
| Mismatched (`Mismatched`)                  | unresolved, with a mapped mismatch reason | Choose GL · Rectify · Accept Group · Create Voucher → Accept Group | ChooseGlEntry · Rectify · AcceptGroup · CreateVoucher |
| Findings - Bank Side (`BankSideFinding`)   | unresolved                                | Create Voucher (row) · Create Vouchers (ticked) · Mark Awaiting    | CreateVouchers · MarkAwaiting                         |
| Findings - GL Side (`GlSideFinding`)       | none yet                                  | —                                                                  | —                                                     |
| Awaiting GL Entry (`Awaiting`)             | none                                      | —                                                                  | —                                                     |
| Reconciliation Summary (frontend-only tab) | —                                         | Submit for Approval (placeholder)                                  | none yet                                              |

## Match

Read-only. Shown as paired GL | Bank rows, with the status "Matched" or the
action already recorded on the line.

## Mismatched

Shown as paired GL | Bank rows with an **Action** column. The button depends on
the line's mismatch reason (`GET BankReconciliationEnum/MismatchReasons`,
matched on `code`):

| Mismatch reason (`code`)                                       | When                | Button                            | Endpoint(s)                     |
| -------------------------------------------------------------- | ------------------- | --------------------------------- | ------------------------------- |
| More than one candidate (`AmbiguousCandidates`)                | always              | Choose GL                         | ChooseGlEntry                   |
| Amount differs (`AmountDiffers`)                               | always              | Rectify                           | Rectify                         |
| Direction differs (`DirectionDiffers`)                         | always              | Rectify                           | Rectify                         |
| Several on both sides (`ManyOnBothSides`)                      | always              | Accept Group                      | AcceptGroup                     |
| Several bank lines, one GL entry (`ManyBankLinesOneGlEntry`)   | group totals agree  | Accept Group                      | AcceptGroup                     |
| Several bank lines, one GL entry (`ManyBankLinesOneGlEntry`)   | group totals differ | Create Voucher, then Accept Group | CreateVoucher, then AcceptGroup |
| One bank line, several GL entries (`OneBankLineManyGlEntries`) | group totals agree  | Accept Group                      | AcceptGroup                     |
| One bank line, several GL entries (`OneBankLineManyGlEntries`) | group totals differ | Create Voucher, then Accept Group | CreateVoucher, then AcceptGroup |
| any other reason                                               | —                   | no button                         | —                               |

**"Group totals differ"** compares `groupBankTotal` with `groupGlTotal` as
absolute values, to the poisha. When the backend sends no group totals, it
compares the line's `amount` with the sum of its `glLines[].drCrAmount`.

### Request bodies and field rules

| Action                  | Endpoint        | Body                                                             | Rules                                                                                                                                                                                                                                              |
| ----------------------- | --------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Choose GL               | `ChooseGlEntry` | `{ runLineId, runLineGlId, reverseOthers, reason, remark }`      | The user picks one of the line's `glLines`. **Reverse the other entries?** is Yes/No with **no default** — reversing is a ledger change, so it is always stated. `reason` is the line's `mismatchDescription`, shown read-only. `remark` required. |
| Rectify                 | `Rectify`       | `{ runLineId, reason }`                                          | `reason` required.                                                                                                                                                                                                                                 |
| Accept Group            | `AcceptGroup`   | `{ runLineId, remark }`                                          | `remark` required.                                                                                                                                                                                                                                 |
| Create Voucher (step 1) | `CreateVoucher` | `{ runLineId, chartOfAccountId, differenceOnly: true, remark? }` | `chartOfAccountId` required, picked from the settlement accounts (see [Shared lookups](#shared-lookups)). `remark` optional. `differenceOnly` is **always `true`**: the voucher covers only this line's gap, never the whole line.                 |
| Accept Group (step 2)   | `AcceptGroup`   | `{ runLineId, remark }`                                          | `remark` required.                                                                                                                                                                                                                                 |

### Create Voucher is two user steps

1. **Create Voucher** posts the gap voucher. On success the modal **stays open**
   on step 2, and the run is refetched (a voucher now exists, whatever the user
   does next).
2. **Accept Group** is the user's own click, never sent automatically. If it
   fails, the button becomes **Retry Accept Group**, which resends only
   AcceptGroup. Step 1 is never sent twice.

- The backend stamps `createdVoucherId` on **that line only**. In a "several bank
  lines" group, each line has its own voucher and its own Accept Group.
- A line with a `createdVoucherId` that still maps to Create Voucher is
  **waiting for step 2**. Its row is red, its status reads **Accept Group
  pending**, and its button reads **Accept Group**. Reopening it goes straight
  to step 2.
- The gap amount is shown only when the line is alone in its group
  (`groupLineCount` ≤ 1). With several bank lines the backend works out each
  line's share, which the response does not carry, so the screen shows the
  group totals and says "this line's gap" without a figure.

## Findings - Bank Side

Statement lines with no GL entry. Each unresolved line gets a checkbox and two
row buttons:

| Action                 | Where                                    | Endpoint         | Body                                                 |
| ---------------------- | ---------------------------------------- | ---------------- | ---------------------------------------------------- |
| Create Voucher         | row button                               | `CreateVouchers` | `{ runLineIds: [id], chartOfAccountId, remark? }`    |
| Create Vouchers        | tick lines, then **Create Vouchers (N)** | `CreateVouchers` | `{ runLineIds: [id, …], chartOfAccountId, remark? }` |
| Mark Awaiting GL Entry | row button                               | `MarkAwaiting`   | `{ runLineId, remark? }`                             |

- **Create Voucher(s):** `chartOfAccountId` required, from the settlement
  accounts. `remark` optional. The voucher is for the line's **full** bank
  amount: there is no GL entry to subtract, so no `differenceOnly`.
- **Mark Awaiting:** no account. `remark` optional. Seen on a real line: it
  moves to **Awaiting GL Entry**, `isResolved: true`, `resolvedAction: 6`
  ("Marked awaiting GL entry"), and gets a `carriedItemId`, so it is carried
  forward.
- **Selection:**
  - It survives paging, so lines can be gathered from several pages, and it is
    cleared on a tab switch.
  - The header checkbox selects the open lines **shown on this page**.
  - Resolved lines have no checkbox.

### CreateVouchers answers per line

`data` holds one entry per requested line:

```json
{
  "statusCode": 400,
  "message": "0 of 2 created. The rest are listed with the reason.",
  "data": [
    {
      "runLineId": "3677afe1-…",
      "rowOrder": 0,
      "amount": "0.00000",
      "reference": null,
      "created": false,
      "createdVoucherId": null,
      "message": "A transaction cannot be settled against the bank account itself."
    }
  ]
}
```

- Entries are matched to lines on **`runLineId` only**. `rowOrder` and `amount`
  come back as 0, so the screen keeps showing its own figures.
- The frontend reads this array from a **400 or a 200**. Each line shows
  **Voucher created** (green) or its own reason (red).
- Lines just created are reported straight away: the run is refetched and they
  leave the selection.
- A retry sends **only the lines without a voucher**, because resending a
  created line could post a second voucher. The button reads **Retry N
  remaining** and Cancel becomes **Close**.
- The modal closes once every line has its voucher.
- A refusal without per-line entries shows the plain message.

## Findings - GL Side

No actions yet. The backend has three endpoints that are **not wired
anywhere**, possibly meant for this tab, all `{ runLineId, remark? }`:
`MarkOpenItem`, `Remark` and `Reset`. Which tab gets them, and when, still needs
deciding.

## Awaiting GL Entry

Read-only.

## Reconciliation Summary

Every line of the run (`BankReconciliationRun/Lines` with no `bucket`), as
statement vs resolution:

- **Yellow — "To Check":** an unresolved line in Mismatched or Findings - Bank
  Side.
- **Green — everything else:** matched lines, carried lines (shown with their
  carried-item type, e.g. Outstanding / Deposit in Transit), and resolved lines
  (shown with the recorded action).
- **Submit for Approval:**
  - Enabled only when the run's `canSubmit` is `true`; otherwise the run's
    `blockedReason` is shown.
  - The click handler is **empty**, because the approval endpoint is not live
    yet.
  - The yellow rule and `canSubmit` can disagree: today `canSubmit` blocks only
    on unresolved mismatches, not on open bank-side findings.

## Shared lookups

| Lookup              | Request                                                                                    | Used for                                                                                                                                                                                                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Settlement accounts | `GET BankReconciliationLookup/SettlementAccounts?bankAccountId=<run.bankAccountId>`        | The **GL Account** dropdown in Create Voucher and Create Vouchers. `bankAccountId` is required (400 without it). Rows `{ chartOfAccountId, accountNo, accName }`, shown as "accName (accountNo)". The run's own bank GL is not in the list (228 accounts on dev). Fetched once, the first time a voucher modal opens. |
| Enums               | `GET BankReconciliationEnum/{Buckets, MismatchReasons, Directions, MatchOrigins, Actions}` | Tab names, the Mismatched button mapping, and readable labels. Always matched on `code`, never on the int.                                                                                                                                                                                                            |

## Open with the backend

1. **What `chartOfAccountId` means** in CreateVoucher / CreateVouchers. The
   frontend sends the settlement account the user picks. The read-only "run's
   own bank GL" version was tried and dropped: the backend refuses it with "A
   transaction cannot be settled against the bank account itself". Being
   re-confirmed.
2. **Submit for Approval:** endpoint not live yet.
3. **`MarkOpenItem` / `Remark` / `Reset`:** not wired anywhere yet.
4. **The singular CreateVoucher's refusal shape** has not been seen. It is read
   the same way as the other refusals (`message` plus `data.failures`).
5. **`canSubmit` vs the yellow rows**, see Reconciliation Summary.

## Code map

All under `src/reconciliation/`:

| File                                     | Role                                                                                                            |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `Utils/bankReconLines.js`                | `BUCKET_CODE`, `MISMATCH_REASON_CODE`, `RESOLUTION`, `resolutionFor()`, `groupTotalsDiffer()`, `FINDING_ACTION` |
| `components/BankRunBucketTabs.jsx`       | The tabs. Bank-side selection, row buttons and the findings modal are wired here                                |
| `components/BankRunPairedLines.jsx`      | Match / Mismatched paired tables, the Action column, Accept Group pending                                       |
| `components/BankResolveLineModal.jsx`    | Mismatched modal: Choose GL, Rectify, Accept Group, Create Voucher's two steps                                  |
| `components/BankFindingResolveModal.jsx` | Bank-side modal: Create Voucher(s), Mark Awaiting, per-line results                                             |
| `components/BankFindingSelection.jsx`    | Checkbox column, select-all, the "Create Vouchers (N)" bar                                                      |
| `components/BankReconSummaryList.jsx`    | Reconciliation Summary tab and Submit for Approval                                                              |
| `components/SettlementAccountField.jsx`  | The GL Account dropdown (`hooks/use-settlement-accounts.hook.js`)                                               |
| `hooks/use-refresh-run.hook.js`          | Refetch-the-run after any resolve                                                                               |
| `api/endPoint.js`                        | Every endpoint above, with its body documented beside it                                                        |
