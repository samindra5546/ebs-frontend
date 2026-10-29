# Bank Reconciliation — resolution mapping per tab

How each tab of a bank reconciliation run lets a user resolve its lines: which
lines can be acted on, which button they get, which endpoint it calls and what
the request carries. Also records the screen design decisions for the upload
form and the run summary ([Screen design decisions](#screen-design-decisions)).
Current as of 2026-10-10.

The tabs appear on **Bank Run Details** (`/bank-run-history/:id/details`) and
under the run result on **Bank Reconciliation** (`/bank-reconciliation`).

## Run approval workflow (2026-10-15)

What each run status allows (user, 2026-10-15). Every button is also usable
only on the run's own flag; `Utils/bankReconLines.js` has `RUN_STATUS`,
`isRunDraft` and `runLockedNote`.

| Status                        | Buttons (where)                                                   | Endpoint (`POST BankReconciliationRun/…`) | Flag                                   |
| ----------------------------- | ----------------------------------------------------------------- | ----------------------------------------- | -------------------------------------- |
| 1 Draft (preparer)            | Submit for Approval (Summary tab) · Re-Run, Cancel Run (run card) | `Submit` · `Start` · `Cancel`             | `canSubmit` · `canRerun` · `canCancel` |
| 2 Pending Approval (approver) | Approve, Send Back (Summary tab)                                  | `Approve` · `SendBack`                    | `canApprove` · `canSendBack`           |
| 3 Completed                   | none — approval is final: no reopening, no cancelling             | —                                         | —                                      |

- **Line actions are open only in Draft.** In Pending Approval and Completed
  every line action (Rectify, Choose GL, Accept Group, Create Voucher(s),
  Possible Match, Mark Awaiting, Mark as Carried Item) is hidden — the backend
  answers 409 — and no modal can open. A grey badge beside "Reconciliation
  Lines" says why ("Pending approval - lines cannot be changed" /
  "Completed - approved and final"), and the Summary's yellow bars show the
  same text instead of "Next:".
- **Submit / Approve / Send Back** all send `{ runId, reason? }`
  (`RunWorkflowRequestDto`, reason optional, max 1000) from a small modal
  (`ReasonActionModal`): Submit and Approve take an **optional** note; **Send
  Back requires a reason** on screen, so the preparer is told what to fix (the
  DTO itself makes it optional). An empty note is left out. On success the
  whole run is refreshed, so the status, the flags and every line action
  follow.
- **Run History:** Delete (= Cancel) is disabled on a run that is not a draft,
  as well as on one the backend will not cancel; the help block says so.
- **Approve / Send Back also need Approve Recon (7300)** on the menu
  (`AccountingComponentCode.ApproveReconciliation`, 2026-10-15) — a role
  without it sees "Submitted for approval …" but no buttons.
- **All five run buttons show in every status** (user, 2026-10-15) — Re-Run
  and Cancel Run on the run card; Submit for Approval, Send Back and Approve
  in the Summary footer — so the user can see what the workflow offers.
  - One that cannot be used now is **faded but still clickable**
    (`components/RunActionButton.jsx`). It is `aria-disabled`, not `disabled`:
    a disabled button takes no clicks and drops out of the Tab order.
  - Its click opens "_X_ is not available" (`runActionUnavailableAlert`):
    why, then **What you can do**. Examples: Re-Run on a pending run says to
    ask the approver to send it back; Cancel Run on a run with posted
    vouchers shows the backend's `cancelBlockedReason`.
  - The reasons all come from `Utils/runActions.js` (`rerunAvailability`,
    `cancelAvailability`, `submitAvailability`, `approveAvailability`,
    `sendBackAvailability`), so the card and the footer cannot word the same
    action differently. Status first, then the run's flags; the backend's
    `blockedReason` / `cancelBlockedReason` is used as the reason when it
    gives one.
  - **A missing permission still HIDES the button** (Re-Run / Cancel Run
    without 7100, Approve / Send Back without 7300): the user cannot fix a
    permission, so there is nothing to explain — the app's usual rule.
  - Line actions (Rectify, Possible Match, …) are unchanged: still hidden
    outside Draft, with the lock badge.
  - Run History's Delete is unchanged: still disabled, with its help block.
- **Icons:** Re-Run `MdReplay`, Cancel Run `MdCancel`, Submit for Approval
  `MdSend`, Send Back `MdUndo`, Approve `MdVerified`.
- **Status bar** on the run card (`components/RunStatusBar.jsx`, 2026-10-15):
  every `RunStatuses` member as a chevron step, in value order. Replaces the
  status badge (kept only until the enum arrives).
  - Each status has its own colour and icon (`RUN_STATUS_TONE` in
    `Utils/runStatusTone.js`, keyed on the enum CODE; moved out of
    RunStatusBar 2026-10-29): Draft info `MdEditNote`, Pending Approval warning
    `MdHourglassTop`, Completed success `MdTaskAlt`, Rejected danger
    `MdBlock`, Reopened secondary `MdLockOpen`. The icon is what tells them
    apart without colour.
  - **Current** step: solid in its own colour. Info / success / danger /
    secondary are darkened to 60% under black with white text (all ≥ 4.5:1;
    the raw info is about 2:1); warning stays amber with dark text.
  - **Done** steps (earlier on the approval path): a light tint of their own
    colour with a tick. **Later** steps: muted, their icon in their own
    colour.
- **Run History Status column** (`components/RunStatusPill.jsx`,
  2026-10-29, user: "for easy visibility in the table ... color coded"): each
  run's status as a pill, filled like the status bar's current step - same
  colour, same icon. The colour is picked from the enum's `code` (the list
  reads it off `BankReconciliationEnum/RunStatuses`, keyed by `value`); an
  unknown status gets a neutral grey pill with no icon. Search and the column
  filter still match the status name.
- **Run History Difference column** (2026-10-29, user): coloured by sign -
  positive green, negative red, both semibold; zero stays plain. The colours
  are success / danger mixed 65% toward `--table-body-text`, which darkens them
  on the white row and lightens them on the dark one (measured 5.2 / 6.0:1
  light, 7.3 / 6.3:1 dark; the raw theme colours are under 3:1 on white).
- Reject / Reopen are gone from Swagger; Send Back is new.
- **Renamed run fields** (backend, 2026-10-15): `blockedReason` →
  `submitBlockedReason`, `rejectionReason` → `sendBackReason`,
  `submitWarning` → `balanceWarning`. The screens read them through
  `submitBlockedReasonOf` / `sendBackReasonOf` (`Utils/bankReconLines.js`),
  which fall back to the old names until every environment's backend has the
  rename. The card's red "Rejected:" alert became "Sent back by the approver" (styled as below). `balanceWarning` (like `submitWarning` before it) is not
  shown anywhere.
- **Run notices are neutral panels** (user, 2026-10-25 - the client does
  not want the yellow-on-yellow Bootstrap alert): white `--card-bg` panels
  with the text in `--text-main`, a thin coloured left edge and an icon in
  that colour (`RunNotice` in BankRunSummaryCard).
  - "Not ready to submit for approval" (`submitBlockedReason`) is a
    **warning**, not just information: amber edge + warning triangle. The
    amber is `--warning` at 65% under black - raw `#FFC107` is ~1.6:1 on
    white; darkened it is ~3.8:1 on white and ~3.9:1 on the dark card.
  - "Sent back by the approver" (`sendBackReason`): red edge + undo icon.
  - The Activity Log button is `outline-primary` like the card's other header
    buttons - `outline-secondary` drew black text in dark mode.
- **Re-Run's loader hung forever** (fixed 2026-10-15): Re-Run moves to the new
  run's page from its success handler, the page shows a spinner while that run
  loads, and the Re-Run button - which owns the "Running Bank Reconciliation"
  dialog - unmounted before the request's loading flag turned off. The shared
  `useLoadingSwal` (`src/accounting/utils`) now closes its dialog on unmount,
  but only while the dialog on screen is still its own (matched by title).

## Ground rules (all tabs)

- **Tabs** come from `GET BankReconciliationEnum/Buckets`. Each tab's lines come
  from `GET BankReconciliationRun/Lines?runId=&bucket=`. Reconciliation Summary
  is the one tab added by the frontend.
- **Every resolve call** is `POST api/BankReconciliationResolution/<Action>` with
  a JSON body. Each DTO rejects unknown keys (`additionalProperties: false`), so
  the frontend sends exactly the declared keys. `reason` / `remark` are capped at
  1000 characters. An optional remark left empty is **left out**, not sent as
  `""`.
- **Only unresolved lines** (`isResolved: false`) get an action, and only
  while the run is a **Draft** (see Run approval workflow).
- **Permission** (menu component codes, 2026-10-11):

  | Menu                             | Action                                | Code                                |
  | -------------------------------- | ------------------------------------- | ----------------------------------- |
  | Bank Reconciliation              | open the page                         | **Add 0002** (was View; 2026-10-12) |
  | Bank Reconciliation              | upload a statement                    | Add 0002                            |
  | Bank Reconciliation              | **Run Reconciliation**                | **Run Recon 7100** (was Add)        |
  | Bank Reconciliation, Run History | **Cancel Run** (2026-10-12)           | **Run Recon 7100**                  |
  | Run History                      | **Delete** a run (2026-10-12)         | **Run Recon 7100**                  |
  | Bank Reconciliation, Run History | **Re-Run** a draft run (2026-10-14)   | **Run Recon 7100**                  |
  | Bank Reconciliation, Run History | **Approve / Send Back** (2026-10-15)  | **Approve Recon 7300**              |
  | Bank Reconciliation, Run History | every resolve action on a run's lines | **Resolve 7200** (was Update)       |
  | Bank Uploaded Statements         | open / download a statement           | View 0001 / Download 0005           |
  | Bank Uploaded Statements         | **Delete** a statement (2026-10-12)   | Delete 0004                         |
  | Bank Uploaded Statements         | **Run Reconciliation** from View      | **Run Recon 7100**                  |
  | Bank Reconciliation Settings     | open and read                         | View 0001 (was Update)              |
  | Bank Reconciliation Settings     | save                                  | Update 0003                         |

  `AccountingComponentCode.RunReconciliation` / `ResolveReconciliation` in
  `src/constants/PermissionComponentCode.js`. A menu with no codes assigned
  yet allows everything (the app-wide transition fallback); once it has codes,
  a role without 7100 / 7200 loses Run / Resolve.

- **After any answer to a resolve — success or refusal —** everything about
  the run is refetched at once: the lines of **every tab opened so far** (not
  only the one on screen), the tab counts, the run record (`canSubmit`,
  `blockedReason`) and the account's carried items. A refusal refreshes too,
  because "That line has already been resolved." (400) means the screen was
  stale. While the Mismatched tab reloads its rows, their buttons are
  disabled, so a row that is already resolved cannot be clicked
  (2026-10-10).
- **A refusal is shown inside the modal**, not as a pop-up over it, so the form
  stays in front of the user.

## How lines get into each bucket

The matcher's rule, shown as a "How lines get here" note under the tab strip
on each bucket tab (user, 2026-10-14; `components/BucketRuleNote.jsx`). Green
chips are conditions that agree or exist, red ones are conditions that differ
or are missing. Carried Items and Reconciliation Summary are not buckets and
have no note.

| Bucket               | Rule                                                                         | Meaning                                                      |
| -------------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Match                | Reference same + Amount same + Direction same                                | All three agree                                              |
| Mismatched           | Reference same + (Amount differs OR Direction differs)                       | The reference was found, but the rest did not line up        |
| Findings - Bank Side | Bank line exists + Reference not in the GL                                   | The bank shows it; our books do not                          |
| Findings - GL Side   | GL entry exists + Reference not on the bank statement + Entry date in period | Our books show it; the bank has not yet                      |
| Awaiting GL Entry    | No matching rule                                                             | A person moves a line here from Bank Side with Mark Awaiting |

## At a glance

| Tab (bucket `code`)                        | Lines that can be resolved                                                              | Actions                                                                             | Endpoints                                             |
| ------------------------------------------ | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Match (`Match`)                            | none                                                                                    | —                                                                                   | —                                                     |
| Mismatched (`Mismatched`)                  | unresolved, with a mapped mismatch reason (and a rectified line still owed its voucher) | Choose GL · Rectify → Create Voucher · Accept Group · Create Voucher → Accept Group | ChooseGlEntry · Rectify · AcceptGroup · CreateVoucher |
| Findings - Bank Side (`BankSideFinding`)   | unresolved                                                                              | Create Voucher(s) (row / ticked) · Mark Awaiting (row / ticked)                     | CreateVouchers · MarkAwaiting · MarkAwaitingBulk      |
| Findings - GL Side (`GlSideFinding`)       | unresolved                                                                              | Mark as Carried Item (row / ticked) — restored 2026-10-12                           | MarkOpenItem · MarkOpenItemBulk                       |
| Awaiting GL Entry (`Awaiting`)             | none                                                                                    | —                                                                                   | —                                                     |
| Carried Items (hardcoded, not a bucket)    | none — read-only list of the account's carried items                                    | —                                                                                   | `CarriedItems` (GET)                                  |
| Open Items (bucket 6)                      | tab commented out 2026-10-10                                                            | —                                                                                   | —                                                     |
| Reconciliation Summary (frontend-only tab) | —                                                                                       | Submit for Approval (Draft) · Approve, Send Back (Pending Approval)                 | Submit · Approve · SendBack                           |

## Match

Read-only. Shown as paired Bank | GL rows (bank on the left since 2026-10-14), with the status "Matched" or the
action already recorded on the line.

## Mismatched

Shown as paired Bank | GL rows with an **Action** column. The button depends on
the line's mismatch reason (`GET BankReconciliationEnum/MismatchReasons`,
matched on `code`):

| Mismatch reason (`code`)                                       | When                | Button                            | Endpoint(s)                     |
| -------------------------------------------------------------- | ------------------- | --------------------------------- | ------------------------------- |
| More than one candidate (`AmbiguousCandidates`)                | always              | Choose GL                         | ChooseGlEntry                   |
| Amount differs (`AmountDiffers`)                               | always              | Rectify, then Create Voucher      | Rectify, then CreateVoucher     |
| Direction differs (`DirectionDiffers`)                         | always              | Rectify, then Create Voucher      | Rectify, then CreateVoucher     |
| Several on both sides (`ManyOnBothSides`)                      | group totals agree  | Accept Group                      | AcceptGroup                     |
| Several on both sides (`ManyOnBothSides`)                      | group totals differ | Create Voucher, then Accept Group | CreateVoucher, then AcceptGroup |
| Several bank lines, one GL entry (`ManyBankLinesOneGlEntry`)   | group totals agree  | Accept Group                      | AcceptGroup                     |
| Several bank lines, one GL entry (`ManyBankLinesOneGlEntry`)   | group totals differ | Create Voucher, then Accept Group | CreateVoucher, then AcceptGroup |
| One bank line, several GL entries (`OneBankLineManyGlEntries`) | group totals agree  | Accept Group                      | AcceptGroup                     |
| One bank line, several GL entries (`OneBankLineManyGlEntries`) | group totals differ | Create Voucher, then Accept Group | CreateVoucher, then AcceptGroup |
| any other reason                                               | —                   | no button                         | —                               |

**"Group totals differ"** compares `groupBankTotal` with `groupGlTotal` as
absolute values, to the poisha. When the backend sends no group totals, it
compares the line's `amount` with the sum of its `glLines[].drCrAmount`.

### Request bodies and field rules

| Action                          | Endpoint        | Body                                                                       | Rules                                                                                                                                                                                                                                                                                                                  |
| ------------------------------- | --------------- | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Choose GL                       | `ChooseGlEntry` | `{ runLineId, runLineGlId, reverseOthers, reason, remark }`                | The user picks one of the line's `glLines`. **Reverse the other entries?** is Yes/No with **no default** — reversing is a ledger change, so it is always stated. `reason` is the line's `mismatchDescription`, shown read-only. `remark` required.                                                                     |
| Rectify (step 1)                | `Rectify`       | `{ runLineId, reason }`                                                    | `reason` required.                                                                                                                                                                                                                                                                                                     |
| Create Voucher (Rectify step 2) | `CreateVoucher` | `{ runLineId, chartOfAccountId, subGlId?, differenceOnly: true, remark? }` | Same rules as the gap voucher below: account required, `subGlId` for a recon GL, `remark` optional. Rectify has already reversed the wrong GL entry, so with `differenceOnly: true` the voucher posts the line's **full** bank amount.                                                                                 |
| Accept Group                    | `AcceptGroup`   | `{ runLineId, remark }`                                                    | `remark` required.                                                                                                                                                                                                                                                                                                     |
| Create Voucher (step 1)         | `CreateVoucher` | `{ runLineId, chartOfAccountId, subGlId?, differenceOnly: true, remark? }` | `chartOfAccountId` required, picked from the settlement accounts (see [Shared lookups](#shared-lookups)). `subGlId` required when that account is a recon GL (see [Sub Ledger](#sub-ledger)). `remark` optional. `differenceOnly` is **always `true`**: the voucher covers only this line's gap, never the whole line. |
| Accept Group (step 2)           | `AcceptGroup`   | `{ runLineId, remark }`                                                    | `remark` required.                                                                                                                                                                                                                                                                                                     |

### Rectify is two user steps

Changed 2026-10-10 (user): Amount differs and Direction differs are now
**Rectify, then Create Voucher** (it was Rectify alone).

1. **Rectify** sends `{ runLineId, reason }`. On success the modal **stays
   open** on step 2, and the run is refetched.
2. **Create Voucher** posts the voucher for the line's full amount against the
   account (and Sub Ledger) the user picks. It is the user's own click; they
   may also close and come back later. If it fails, the button becomes
   **Retry Create Voucher**, which resends only CreateVoucher. Rectify is
   never sent twice.
3. On success the modal closes and the success dialog shows the voucher
   number to copy (see [Voucher numbers](#voucher-numbers)).

- **Rectify reverses the wrong GL entry, so the voucher is the line's FULL
  bank amount**, not the gap. Seen on dev 2026-10-10: row 37 (bank
  170,000.00, GL 165,000.00) was rectified — "The wrong GL entry
  2401-09-26-JE-100 (165,000.00) was reversed by 2522-09-26-JE-100. Post a
  voucher for 170,000.00 to finish this line." — and its voucher
  2523-09-26-JE-100 posted 170,000.00. With nothing left on the GL side,
  `differenceOnly: true` already means the full amount, so the request is
  unchanged; the modal states the full amount (e.g. "the line's full amount
  (1,70,000.00)"). The same applies to Direction differs.
- **After Rectify the line stays in Mismatched** (bucket 2) with
  `resolvedAction: 4` (Rectified) and `isResolved: false` (user's rule,
  2026-10-10). So, read off the line and surviving a page refresh:

  | Line                                      | Button                                         |
  | ----------------------------------------- | ---------------------------------------------- |
  | no recorded action, reason 1 or 2         | **Rectify**                                    |
  | `resolvedAction` 4 and `isResolved` false | **Create Voucher** (Rectify no longer offered) |

  The second is **waiting for step 2**: its row is red, its status reads
  **Voucher pending**, and the button opens straight on step 2.

### Create Voucher is two user steps

1. **Create Voucher** posts the gap voucher. On success the modal **stays open**
   on step 2, and the run is refetched (a voucher now exists, whatever the user
   does next).
2. **Accept Group** is the user's own click, never sent automatically. If it
   fails, the button becomes **Retry Accept Group**, which resends only
   AcceptGroup. Step 1 is never sent twice.

- **The voucher number** (`createdVoucherNo` in CreateVoucher's answer) is
  shown in the step 2 box with a copy button. When Accept Group succeeds, the
  success dialog shows it again with a copy button (see
  [Voucher numbers](#voucher-numbers)). A line reopened on step 2 shows the
  number from its own `createdVoucherNo`.

- **Order:** the voucher always comes first. Accept Group before the gap is
  posted is refused by the backend ("…Post a voucher for the difference
  first, then accept the group.").
- A group (or line) with a `createdVoucherId` that still maps to Create
  Voucher is **waiting for step 2**: red, status **Accept Group pending**,
  button **Accept Group**, and reopening it goes straight to step 2.
- The gap shown and posted is the **group's** gap, once — see
  [Grouped rows](#grouped-rows-reasons-4-5-6). (Until 2026-10-10 the backend
  said each bank line posted its own share, so no figure was shown for a
  group of several lines; that is superseded.)

### Grouped rows (reasons 4, 5, 6)

Built 2026-10-10 on the backend's plan. Lines of one group share a
**`groupKey`** (null on every other line) and carry `groupLineIds`,
`groupLineCount`, `groupBankTotal`, `groupGlCount`, `groupGlTotal` — the same
on every member. The API sends a group's lines next to each other; the
frontend does not re-sort, and never groups by `normalizedReference` (the same
reference turns up in other buckets).

- **One box per group:** a header with the reference, "Bank: N lines · total",
  "GL: M entries · total", "GL is X short of / over the bank" (or "Totals
  agree"), one status and **one button**; then the member lines with **no**
  status or button of their own. The header's status pill and button sit in
  the **Status** and **Action** columns, lined up with the single lines'
  (2026-10-14; they used to follow the totals text). `glLines` arrive on the first member only, so
  only that row shows GL entries.
- **The button** (backend's rule; totals compared numerically — they are
  strings):

  | Group                             | Button                            |
  | --------------------------------- | --------------------------------- |
  | `groupBankTotal` = `groupGlTotal` | Accept Group                      |
  | a member has `createdVoucherId`   | Accept Group (red, "pending")     |
  | otherwise                         | Create Voucher, then Accept Group |

- **One request resolves the whole group.** It names the first member
  (`runLineId`); Accept Group moves every member to Match (`resolvedAction`
  18). The Create Voucher modal lists every bank line of the group and says
  "A voucher for the 1.00 gap only … not the 10.00 bank total. It covers all 3
  bank lines of the group." — `differenceOnly: true`.
- **Page split:** Mismatched loads **100 lines a page** (every line tab does
  since 2026-10-25). If fewer members are
  on screen than `groupLineIds` names (another page, or a search that matches
  only some), the header says so ("1 more line is on another page - show more
  lines per page…" / "…does not match the search - clear it…") and its button
  is disabled.

### Voucher number on Mismatched lines

A line that has a voucher (`createdVoucherNo` — from Create Voucher → Accept
Group, or from Rectify → Create Voucher) shows **"Voucher No: … [copy]"** at
the start of its "↳" explanation line (2026-10-10). That line spans the whole
table, while the row's own columns have no room for a 17-character number.

## Findings - Bank Side

Statement lines with no GL entry.

**Columns** (user, 2026-10-25): SL, Row, Date, Reference, Debit, Credit,
Direction, Description, Voucher No., Possible Matches, plus the checkbox and
the action buttons. They are listed in `COLUMN_ORDER_BY_BUCKET`
(`BankRunBucketTabs.jsx`). The others are commented out there, not deleted:
Normalized Reference, Cheque No., Amount, Resolved, Resolved Action, Resolved
At and Remark.
Their definitions stay, because Awaiting GL Entry still shows its full set.

Each unresolved line gets a checkbox and two row buttons. **No Rectify here** — Rectify → Create Voucher is the Mismatched
tab's only (user, 2026-10-10; a bank-side Rectify built the same day was
reverted).

| Action                 | Where                                    | Endpoint           | Body                                                           |
| ---------------------- | ---------------------------------------- | ------------------ | -------------------------------------------------------------- |
| Create Voucher         | row button                               | `CreateVouchers`   | `{ runLineIds: [id], chartOfAccountId, subGlId?, remark? }`    |
| Create Vouchers        | tick lines, then **Create Vouchers (N)** | `CreateVouchers`   | `{ runLineIds: [id, …], chartOfAccountId, subGlId?, remark? }` |
| Mark Awaiting GL Entry | row button                               | `MarkAwaiting`     | `{ runLineId, remark? }`                                       |
| Mark Awaiting (bulk)   | tick lines, then **Mark Awaiting (N)**   | `MarkAwaitingBulk` | `{ runLineIds: [id, …], remark? }`                             |

- **Create Voucher(s):** `chartOfAccountId` required, from the settlement
  accounts; `subGlId` required when that account is a recon GL (see
  [Sub Ledger](#sub-ledger)). `remark` optional. The voucher is for the line's
  **full** bank amount: there is no GL entry to subtract, so no
  `differenceOnly`.
- **Voucher No. column** (2026-10-10): the line's `createdVoucherNo`, with a
  copy button. Bank-side tab only — no other table tab posts vouchers. It is
  searchable from the table's search box. Since 2026-10-25 it sits between
  Description and Possible Matches (it followed Resolved Action before).
- **Mark Awaiting:** no account. `remark` optional. Seen on a real line: it
  moves to **Awaiting GL Entry**, `isResolved: true`, `resolvedAction: 6`
  ("Marked awaiting GL entry"), and gets a `carriedItemId`, so it is carried
  forward.
- **Mark Awaiting (bulk)** (2026-10-12): the yellow button left of Create
  Vouchers, enabled once lines are ticked. It always uses `MarkAwaitingBulk`,
  even for one line, and sends every ticked line.
  - Swagger: `ResolveLinesRequestDto`, `runLineIds` at least 1, `remark`
    optional (max 1000), no other keys.
  - The modal lists the lines with their totals, like Create Vouchers. On
    success every ticked line leaves the selection and the run refreshes.
  - **Its answer has not been seen.** A refusal shows `message` and
    `data.failures`. If `data` is a per-line list like CreateVouchers'
    (`[{ runLineId, message }]`), each reason is added as "Row N: …".
  - A retry re-sends every line in the modal, including any that a partial
    answer already marked. That posts nothing twice: the backend refuses
    those as already resolved.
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

A success (2026-10-10) carries the same entries with `created: true` and the
new voucher's number:

```json
{
  "runLineId": "170271b2-…",
  "rowOrder": 2,
  "amount": "63000.00000",
  "reference": "CT-FT-100013008314-1233305341001",
  "created": true,
  "createdVoucherId": "8e85a006-…",
  "createdVoucherNo": "2446-09-26-JE-100",
  "message": "Voucher #2 - Successfully added"
}
```

- Entries are matched to lines on **`runLineId` only**. On the refusal above
  `rowOrder` and `amount` came back as 0, so the screen keeps showing its own
  figures.
- The frontend reads this array from a **400 or a 200**. Each line shows
  **Voucher created** with its voucher number and a copy button (green), or
  its own reason (red).
- Lines just created are reported straight away: the run is refetched and they
  leave the selection.
- A retry sends **only the lines without a voucher**, because resending a
  created line could post a second voucher. The button reads **Retry N
  remaining** and Cancel becomes **Close**.
- The modal closes once every line has its voucher, and the success dialog
  lists **every** voucher number it created, including those from an earlier,
  partly refused attempt (see [Voucher numbers](#voucher-numbers)).
- A refusal without per-line entries shows the plain message.

### Possible Matches count opens the voucher entry (both findings tabs)

User, 2026-10-28: on Findings - Bank Side and Findings - GL Side, the
**Possible Matches** count is a button when it is above 0
(`data-testid="bank-possible-match-count"`). It opens **Possible Match**
(`components/BankPossibleMatchModal.jsx`).

- **Its purpose** (user): show the person reconciling the actual voucher entry
  in Accounting. For information only; matching stays on the row's Possible
  Match action.
- **No request:** read from the line's own `possibleMatchDetail`:
  `{ reason, voucherNo, voucherDate, voucherAmount, legCount, legs: [{ runLineId,
amount, accountCode, particular, bankDate, bankDescription }] }`.
  `particular` is the leg's own description, the voucher row's
  **Particular** (e.g. "Office rent Sharif plaza( 3rd Floor)"), and is
  labelled so. It was headed "Account Name" until 2026-10-29 (user).
- **The window:** Reason, Voucher No. (with copy), Voucher Date, Voucher
  Amount and Legs. Then the legs: Account No., Particular, the statement
  line each pairs with (Bank Date, Bank Description), Amount, and a Total, as
  Voucher Details has one.
  - `voucherSplit` reads "Voucher split", with a note. Any other reason is
    shown by splitting its camelCase.
  - A leg whose `runLineId` is this line is tinted and badged "This line".
  - "Showing N of the voucher's M legs" when `legs` is shorter than
    `legCount`.
  - A count with no `possibleMatchDetail` opens a short note instead.
- **The matching modal's left column** (`BankManualMatchModal`,
  `data-testid="bank-match-breakdown"`) shows a "Voucher entry" block under
  the line's summary, only when the line has a `possibleMatchDetail`.
  - It is trimmed to what that modal does not already show (user, same day):
    one row per leg with **account no., particular and amount**.
  - Dropped as repeated: the per-leg statement line and date (the Suggested
    list on the right), the total (the GL entry amount and the GL total), and
    the explanatory sentence.
  - GL-side line: no voucher header, because the GL entry box above is that
    voucher's bank leg. The box plus these rows make up the whole voucher.
  - Bank-side line: the voucher is shown nowhere else, so its header (number
    with copy, date, amount) stays, with the "This line" mark and the
    "N of M legs" note.
- **Backend ask:** on a bank-side line, `legs` came back with that line's own
  leg only (1 of 3 on the sample). To show the whole voucher entry there too,
  every leg of the voucher is needed.
- One component draws both: `components/PossibleMatchBreakdown.jsx`
  (`variant="table"` / `"compact"`).
- **Also in the matching modal** (user, same day):
  - The **Picked (N)** list under the totals is commented out, with the
    `picked` array and the `MdClose` import. The ticked rows on the right and
    the totals already show what is picked, and the Match button still counts
    it ("Match (3)").
  - The **GL entry box's voucher no. has a copy button**
    (`LineSummary … copyVoucherNo`), so it can be looked up in Accounting.
    It is only on the box the modal is about, not inside the tickable rows on
    the right, where a button would sit inside the clickable row.
- **`CreatedVoucherNo`'s copy button is now a plain button** with the shared
  `IconButton.module.css` class, not `btn btn-link`. The app forces `.btn` to
  2.5rem, which made it 33px tall and stretched every line it sat in, the
  Match / Mismatched "↳" rows included. It now measures 12px; the icon and the
  "Copied" toast are unchanged.
- **Phone width of the matching modal, fixed at the same time:**
  `.modal-widest` was `calc(100vw - 15rem)`, i.e. about 195px on a 390px
  screen. Below 42.5rem it is now `calc(100% - 1rem)`, like every other dialog
  (`_odoo-modal.scss`).

### Possible Match with the other side (both findings tabs)

Built 2026-10-12; three tabs and carried items 2026-10-14.
`components/BankManualMatchModal.jsx`.

- **Possible Matches column** (both findings tabs): how many lines the backend
  suggests for the row (`possibleMatchLineIds.length`), a green pill when
  there are some, a muted 0 otherwise. Hidden on every other tab.
- **The button:** green, first in the Action column of **every open line** on
  both findings tabs: **Possible Match with GL Entry** (bank side) /
  **Possible Match with Bank Line** (GL side). Resolve 7200. Since 2026-10-14
  it no longer needs suggestions — the modal can pick from the other two tabs.
- **The modal is as wide as the window, but a dialog** (2026-10-15 —
  fullscreen did not look right): `size="xl"` plus `modal-widest`, the window
  less a 1rem margin each side. The line, the totals and the list of picks sit
  in a narrow left column; three tabs on the right:

  | Tab                         | What it lists                                                                   | Request                                                                                                 |
  | --------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
  | Suggested                   | the line's `possibleMatchLineIds`                                               | `POST BankReconciliationRun/LinesByIds { runId, ids }`                                                  |
  | All Findings - (other side) | every **open** line of the other findings bucket of this run                    | `GET Lines?runId&bucket=<other>&isResolved=false`, with `search`, paged                                 |
  | Carried Items               | **GL-side** items carried from **earlier** runs of the bank account, still open | `GET CarriedItems?bankAccountId&side=<GL>&excludeRunId=<this run>&isClosed=false`, with `search`, paged |
  - The GL side's `side` value is read from `CarriedItemSides` (the member
    whose code or name starts with "GL"), not hardcoded. If none reads as GL
    the tab lists every side and says so.
  - Tab 3 lists **GL-side** items from both directions (user's choice,
    2026-10-14) — the pieces the request can carry; a bank-side carried item
    cannot be matched, since the request needs a bank line of this run.
  - The tab opens on Suggested when there are suggestions, else on All
    Findings.
  - **Suggested** starts with a "How suggestions are picked" note, in the same
    chip style as the bucket tabs: **Amount same + Direction same** (user,
    2026-10-15) — "Lines on the other side with the same amount, moving the
    same way. Their references did not match, so check the date and
    description before matching." (`SUGGESTION_RULE` / `RuleNote` in
    `components/BucketRuleNote.jsx`.)

- **Picks** survive switching tabs and pages, and are listed under the totals
  ("Picked (n)") with a remove button. Suggested and All Findings share ONE
  set of picks, so a line picked in one shows as picked in the other.
  - **Bank side:** tick-boxes — several GL lines across both tabs, plus
    several carried items.
  - **GL side:** ONE bank line (radio), because `MatchFindings` takes a single
    `bankRunLineId` (confirmed by the user 2026-10-15: keep it single); picking
    another replaces it, in both tabs. Carried items stay tick-boxes.
- **Totals:** one bank amount against the GL total, and the **Difference**.
  **Match is enabled only when they are equal** (to the poisha). **Remark is
  required** — by the DTO too.
- **Request:** `POST BankReconciliationResolution/MatchFindings` with
  `{ bankRunLineId, glRunLineIds?, carriedItemIds?, remark }` (Swagger:
  `MatchFindingsRequestDto`, `bankRunLineId` and `remark` required, the two
  lists optional and only sent when used, no other keys). It always pairs
  **one bank line of this run** with GL pieces:

  | Opened from          | `bankRunLineId`                                  | `glRunLineIds`              | `carriedItemIds`      |
  | -------------------- | ------------------------------------------------ | --------------------------- | --------------------- |
  | Findings - Bank Side | the line itself                                  | GL lines ticked in tabs 1–2 | items ticked in tab 3 |
  | Findings - GL Side   | the bank line picked in tab 1 or 2 (radio — one) | `[the line itself]`         | items ticked in tab 3 |

  The answer is not documented; it is read like the other resolves
  (`message`, refusals in `data.failures`). A refusal is shown inside the
  modal; any answer refreshes the run.

- **Shared modal changes:** `CommonModal` takes an optional
  `dialogClassName` (lands on `.modal-dialog`, where Bootstrap's width lives;
  no other caller changes). `_odoo-modal.scss` gained `.modal-dialog.modal-xl.modal-widest`
  (`max-width: calc(100vw - 2rem)`), and its 650px `modal-md` cap now skips
  `.modal-fullscreen` (found while this modal was briefly fullscreen).

## Findings - GL Side

GL entries the bank statement has not shown yet.

**Columns** (user, 2026-10-25): SL, Date, Reference, Debit, Credit, Direction,
Voucher No. (2026-10-29), Particular (was GL Entries), Possible Matches, plus
the checkbox and the action buttons. Amount, Resolved, Resolved Action, Resolved At and Remark are
commented out of `COLUMN_ORDER_BY_BUCKET`.

- **Debit / Credit come from the GL entries.** A GL-side line's bank
  debit/credit are always empty. They are `glDebitAmount` / `glCreditAmount`,
  totalled from `glLines[].drCrAmount`: positive is a debit, negative a credit,
  the same reading as the paired tables' GL Dr / GL Cr.
- So a −5,000.00 GL entry shows under **Credit**, while Direction (the bank's
  side of it) reads Withdrawal. This was checked against real data: direction
  2 is a bank deposit (GL debit) and 1 a withdrawal (GL credit).
- **Particular shows the voucher narration** (`glLines[].genParticular`), one
  line per distinct narration (legs of one voucher share it), with the leg's
  account name (`accountParticular`) on hover — as the paired tables show it.
  It was headed "GL Entries" and showed "voucher no. · date · amount" until
  2026-10-29 (user), which restated Reference, Date and Debit / Credit beside
  it. The column's search text is the narration too, so search matches what is
  on screen.
- **Voucher No.** sits beside it (user, 2026-10-29): `glLines[].transNo`, each
  number once, with the same copy button as a created voucher's number, so it
  can be copied from the table. Searchable by the number.

> **Mark as Open Item restored 2026-10-12 (user)**, with a bulk version. It
> was commented out on 2026-10-10 as deprecated, which left the tab
> read-only. A user without Resolve (7200) still sees the tab read-only, with
> the short hint "GL entries the bank statement has not shown yet."
>
> **Worded "Carried Item" since 2026-10-15 (user)**: the buttons, the modal,
> its messages and the tab hint say **Mark as Carried Item(s)**, since the
> line lands on the Carried Items tab. The endpoints are unchanged
> (`MarkOpenItem` / `MarkOpenItemBulk`), and so are the test IDs
> (`bank-finding-mark-open-item`, `bank-finding-mark-open-item-bulk`). The
> Summary tab's label for a carried line moved too ("Carried Item",
> "Carried Items (no balance change)").

Each unresolved line gets a checkbox and one row button:

| Action                | Where                                          | Endpoint           | Body                               |
| --------------------- | ---------------------------------------------- | ------------------ | ---------------------------------- |
| Mark as Carried Item  | row button                                     | `MarkOpenItem`     | `{ runLineId, remark? }`           |
| Mark as Carried Items | tick lines, then **Mark as Carried Items (N)** | `MarkOpenItemBulk` | `{ runLineIds: [id, …], remark? }` |

- **When to use it:** the user expects the entry on **next month's statement**,
  so it waits rather than being corrected now (user, 2026-10-10).
- `remark` is optional and left out when empty. There is no account to pick.
- The modal shows the GL entry: voucher no., date, amount, narration and
  reference. A GL-side line has no statement row, and its `rowOrder` (101 on a
  100-line statement) is a position after the statement, so no row number is
  shown.
- After success the run is refetched. The line was to move to an **Open
  Items** tab; that tab is still commented out (see [Open Items](#open-items)).
  Where a marked line goes now has not been seen live.
- **Bulk** (2026-10-12): the bar above the table, same as the bank side's.
  It always uses `MarkOpenItemBulk`, even for one line, and sends every
  ticked line. The modal lists the GL entries with their totals per direction
  (a GL entry has no statement Debit/Credit). Its answer has not been seen. A
  refusal shows `message` / `data.failures`, plus any per-line reasons as
  "<voucher no.>: …" if `data` is a per-line list.
- The selection bar is shared with the bank side: it takes the tab's hint and
  a list of buttons.

**Watch out:** a GL-side line already carries a `carriedItemId` **before** it is
marked. The backend creates the carried item (side "GL side - waiting for the
bank", type Outstanding / Deposit in Transit) when it classifies the line, and
that is what `outstandingTotal` / `depositInTransitTotal` count. So
`carriedItemId` does **not** mean "marked as open item".

## Awaiting GL Entry

Read-only.

**Columns** (user, 2026-10-25): SL, Row, Date, Description, Reference, Debit,
Credit, Direction, **Open Item** and **Awaiting At**, plus the log button.

- Open Item is the Resolved column (`isResolved`, Yes / No), renamed on this
  tab only.
- Awaiting At is Resolved At (`resolvedDate`), the time the line was marked
  Awaiting GL Entry, also renamed on this tab only.
- Commented out of `COLUMN_ORDER_BY_BUCKET`: Normalized Reference, Cheque No.,
  Amount, Match Origin, Mismatch Reason, GL Entries, Resolved Action and
  Remark.

## Open Items

> **Commented out 2026-10-10 (user):** "remove the Open Items tab and its
> related logics, no need for that for the time being" — the backend is not
> sending any bucket with value 6. Every piece is commented out in place with
> that date: `OPEN_ITEMS_BUCKET` and `BUCKET_CODE.OPEN_ITEMS` in
> `Utils/bankReconLines.js`, and the stand-in tab, its count query, columns,
> hint and "could not be loaded" note in `components/BankRunBucketTabs.jsx`.
> Uncomment them together to bring it back. The GL Side tab's **Mark as Open
> Item** stays. What follows is how the tab worked while it was on screen.

**Bucket 6** (agreed with the backend 2026-10-10). A GL-side line marked with
`MarkOpenItem` moves here to wait for next month's statement. Read-only: no
actions. It shows the resolved action ("Marked as an open item"), when it was
marked, and the remark. Lines come from `Lines?runId=&bucket=6`.

**Not live yet.** The Buckets enum still stops at 5, and `Lines?bucket=6`
answers **400** ("The value '6' is invalid."). The frontend copes like this:

- **The tab is added by the frontend until the enum lists bucket 6.** It comes
  after Awaiting GL Entry, in enum order. Once the enum carries value 6, the
  enum's own entry is used instead, so there is never a duplicate.
- **Bucket 6 is recognised by its value**, unlike every other bucket (matched
  on `code`), because its code has not been given. The frontend calls it
  `OpenItems`; switch to the backend's code once known.
- **While the request fails**, the tab shows "Open Items could not be loaded -
  the server may not provide this tab yet." instead of an empty table that
  would read as "no open items". Bucket-6 requests don't retry, so a visit
  costs two quick 400s and no error pop-up.
- **The badge** comes from a one-row count request (`pageSize=1`, read
  `totalRecords`): the run record has no open-items count yet. No badge while
  that request fails.
- **The Reconciliation Summary total** sums the run record's counts for the
  buckets the enum lists, plus bucket 6's count once the enum lists it. A
  bucket the enum does not have can hold no lines, so the total stays exact in
  both states.

## Carried Items

A hardcoded tab after Awaiting GL Entry, before Reconciliation Summary (user,
2026-10-12). `components/BankCarriedItems.jsx`.

- **What it lists:** `GET BankReconciliationRun/CarriedItems?bankAccountId=<run's
account>&excludeRunId=<run id>` — the items carried between periods for the
  **bank account**. That covers bank-side lines marked Awaiting GL Entry,
  GL-side lines marked as open items, and GL entries the statement has not
  shown yet (created when a run classifies them).
  - **`excludeRunId`** (user, 2026-10-26) leaves out the items this run created.
    Those lines are already on its own bucket tabs, so the tab shows what was
    carried **in** from earlier periods. The "(this run)" label in Origin
    Period can no longer appear; that column is commented out anyway.
  - The Reconciliation Summary's own carried-items lookup does **not** send
    `excludeRunId`: it names this run's lines by their carried item, so it
    needs exactly the items this run created.
- **One request for the badge and the list** (2026-10-26). The tab's badge
  and the list's first page are the same URL, built by `carriedItemsTabUrl`
  in `Utils/bankReconLines.js`. React Query therefore fetches it once: landing
  on the run and opening the tab is a single request.
  - Before, the badge made its own one-row `isClosed=false` request, and
    opening the tab refetched it next to the list's request: two calls on
    every visit. That refetch on opening the tab is commented out in
    `BankRunBucketTabs.jsx`.
- **Kept current:** `CARRIED_ITEMS_QUERY_OPTIONS` has a 30-second
  `staleTime`, so opening the tab refetches only if the data is older than
  that. It was `refetchOnMount: 'always'`, i.e. every visit; commented out in
  `BankCarriedItems.jsx`.
  - A resolve still refreshes it at once: `useRefreshRun` invalidates any
    query whose URL carries the run id or the account's `bankAccountId`.
  - Measured: one request on landing, none on opening the tab at once, one
    refetch on reopening it 30 s later.
- **Badge:** how many rows the tab lists, i.e. all items, open and closed,
  excluding this run's (`totalRecords` of the shared request), like every other
  tab's badge. Until 2026-10-26 it counted **open** items only. It is not part
  of the Reconciliation Summary total.
- **Filter:** Open (default) · Closed · All → `isClosed=false` / `true` / none.
  **The toggle is commented out 2026-10-25 (user)**, with the description line
  above the table and the Age legend. The tab now always shows **All** items,
  open and closed (`DEFAULT_STATUS`, no `isClosed` on the request); it was Open
  before. The tab's **badge still counts open items only**, so it can be
  smaller than the list. `STATUS_FILTERS` and the `status` state stay, so
  restoring the toggle (and `setStatus`, the `react-bootstrap` import and
  `AgeLegend`) is a matter of uncommenting.
- **Columns:** Reference, Side, Type (`CarriedItemSides` / `CarriedItemTypes`
  enums), Amount, Direction, **Age (Days)**, Marked On, Origin Period, Status,
  Remark. Cheque No., Cheque Expiry (with "(expired)") and Closed On are in
  the table settings, hidden by default.
- **Age colours** (`ageInDays`, the key users watch):

  | Days    | Colour                     |
  | ------- | -------------------------- |
  | under 5 | plain grey                 |
  | 5 – 14  | yellow                     |
  | 15 – 24 | red (dark text — contrast) |
  | 25+     | dark red (white text)      |

  A legend sat above the table until 2026-10-25 (commented out, see Filter);
  the age pills keep their colours. A closed item's age is shown plain, since
  it no longer waits.

## Reconciliation Summary

Every line of the run (`BankReconciliationRun/Lines` with no `bucket`), as
statement vs resolution:

- **Yellow — "To Check":** an unresolved line in Mismatched or Findings - Bank
  Side. Since 2026-10-14 the bar says **what to check**, from the line's own
  data (no extra request):
  - the **reason** chip — the mismatch reason's name, or "No GL entry";
  - **Next:** the step to take and the tab it is on — the same button label
    the tab shows (`RESOLUTION_LABEL` in `Utils/bankReconLines.js`, chosen by
    `resolutionFor` / `pendingStepFor`), e.g. "Create Voucher (step 2 of 2)"
    after a Rectify, "Possible Match (2)" or "Create Voucher or Mark Awaiting"
    on the bank side;
  - **GL:** the GL entries the line was compared with — voucher no., date,
    amount and Dr/Cr — struck through with "reversed by …" when reversed;
  - the **gap** — bank vs GL (a reversed entry no longer counts), or the
    group's bank and GL totals; for Direction differs, which side the GL entry
    should be on; the number of possible matches; and **how long it has been
    open** (`ageInDays`).
- **Green — everything else:** matched lines, carried lines (shown with their
  carried-item type, e.g. Outstanding / Deposit in Transit), and resolved lines
  (shown with the recorded action).
- **Reference to copy** (2026-10-15, user): each line's card shows
  **Ref.** (the statement's `bankReference`) with a copy button, so the user
  can copy it and search with it on the other tabs. A GL-only line shows
  **GL Ref.** (its GL entry's `referenceCode`) instead. Nothing is shown when
  the line has none.
- **Page size 10** by default (2026-10-15), so the workflow buttons under the
  list stay within easy reach.
- **Under the list — the run's workflow** (`components/BankRunWorkflowActions.jsx`):
  - Send Back and Approve are **always shown** (with 7300 only); the ones the
    status or flags do not allow are faded and explain themselves on click
    (2026-10-15).
  - **Submit for Approval shows on a Draft only, and only with Run Recon
    (7100)** (user, 2026-10-29), the preparer's code that Re-Run also checks.
    It was always shown and faded; on a submitted or approved run that read as
    a next step. Without 7100 it is hidden, as Send Back / Approve are without
    7300, so an approver who sends a run back does not find Submit on the
    draft. A role with both codes still sees both. As with every code, a menu
    with no component codes yet allows everything. The run card's **"Not ready to submit for approval"** notice is
    draft-only too, for the same reason: on a submitted run it read "A
    reconciliation in PendingApproval cannot be submitted."
  - **After Submit, Send Back or Approve succeeds**, the user is taken to
    Previous Bank Runs (`/bank-run-history`, `replace`), as Cancel Run already
    does (user, 2026-10-29). The run's cached queries are refreshed first, and
    the list refetches on arrival, so it shows the new status. Staying on the
    run invited a second, wrong action: an approver who had just sent a run
    back saw Submit for Approval on it.
  - **Draft:** Submit for Approval, usable on `canSubmit`; beside it the
    backend's `blockedReason`, else how many lines are still open. The yellow
    rule and `canSubmit` can disagree: `canSubmit` may block only on
    unresolved mismatches, not on open bank-side findings.
  - **The "still open" count** is two one-row requests
    (`Lines?runId&bucket=<Mismatched | Bank Side>&isResolved=false&pageSize=1`),
    summed. Since 2026-10-26 they are sent only when the count can show: on
    a draft that is either submittable or blocked **without** a
    `submitBlockedReason`.
    - A draft blocked with the backend's reason (now the usual case) and any
      submitted or approved run make **one** Summary request, the list.
      Before, all three requests went out on every visit.
    - None of the three ever repeated on re-render: each URL is one cached
      query, refreshed only by a resolve.
  - **Pending Approval:** "Submitted for approval on …", Send Back
    (`canSendBack`) and Approve (`canApprove`).
  - **Completed:** "Approved on … - this reconciliation is final."; every
    button faded.
  - **No "by …"** (user, 2026-10-29): `submittedBy` / `reviewedBy` arrive as
    user ids (e.g. `3fa85f64-…`), not names, so the "by" part is commented out
    wherever it appeared. That covers this note, the faded buttons' "why"
    dialogs (`Utils/runActions.js`) and Run Details' Submitted / Reviewed on
    the run card; each now shows the date only. Restore them once the backend
    sends a name.

## Activity log (2026-10-15)

`GET BankReconciliationRun/{runId}/Logs` is the run's log, and adding
`?runLineId={lineId}` gives one line's log (user, 2026-10-15). Both are
read-only, so they are offered in **every run status** and have no
permission code of their own: the page's own permission covers the read
(View 0001 on Run History, Add 0002 on Bank Reconciliation).

- **Run log:** an **Activity Log** button on the run card, before Re-Run /
  Cancel Run (`BankRunLogButton`, `variant="button"`).
- **Line log:** a history icon on every line, in every tab that shows run
  lines:
  - the findings and Awaiting tables: a row action (`bank-line-log`,
    DataTable test ID `datatable-action-bank-line-log`);
  - Match / Mismatched: a new last **Log** column, one icon per line,
    group members included. The group header leaves the Log cell empty.
  - the Summary list: an icon on each line's card.
  - **Not on Carried Items:** those rows are carried items, not this run's
    lines, so there is no `runLineId` to ask for.
- **The modal** (`BankRunLogModal`) shows entries newest first, each as what /
  when / who / message, with any other field beneath. It refetches on every
  open (`cacheTime: 0`), since every resolve adds entries.
- **Response** (both calls, user's sample 2026-10-15): `data` is a list of
  `{ id, bankReconciliationRunId, bankReconciliationRunLineId, action,
actorUserId, actorRole, occurredAt, detail }`.
  - `action` is a `BankReconciliationEnum/Actions` value, named from that
    lookup: 4 Rectified, 11 Run started, 12 Submitted for approval, and so on.
  - `detail` is the backend's own sentence; `occurredAt` has microseconds.
  - In the run's log, an entry with `bankReconciliationRunLineId` gets a
    **Line** badge; a run-level one (Run started, Submitted) doesn't.
  - **Who:** only `actorRole` is shown (null in the sample). The entry carries
    `actorUserId`, a GUID, but **no actor name** — ask the backend for one.
- **Not a `.btn`:** the line icon is a plain `<button>` with its own CSS
  module. A global `.btn { height: 2.5rem !important }` made a bare `.btn`
  icon 30px tall.

## Shared lookups

| Lookup              | Request                                                                                                     | Used for                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Settlement accounts | `GET BankReconciliationLookup/SettlementAccounts?bankAccountId=<run.bankAccountId>`                         | The **GL Account** dropdown in Create Voucher and Create Vouchers. `bankAccountId` is required (400 without it). Rows `{ chartOfAccountId, accountNo, accName, isReconGL, reconGLFor }`, shown as "accName (accountNo)". The run's own bank GL is not in the list (288 accounts on dev, 47 of them recon GLs, 2026-10-10). Fetched once, the first time a voucher modal opens. |
| Sub ledgers         | accounting service: supplier / customer / bank account / employee / feeder dropdown for the picked recon GL | The **Sub Ledger** dropdown, see [Sub Ledger](#sub-ledger).                                                                                                                                                                                                                                                                                                                    |
| Enums               | `GET BankReconciliationEnum/{Buckets, MismatchReasons, Directions, MatchOrigins, Actions}`                  | Tab names, the Mismatched button mapping, and readable labels. Always matched on `code`, never on the int.                                                                                                                                                                                                                                                                     |

### Sub Ledger

Added 2026-10-10 (user: "as we have already done in the voucher entry"). Both
CreateVoucher and CreateVouchers take `subGlId` (nullable, Swagger).

- **When it shows:** only when the picked GL Account has `isReconGL: true` and
  its `reconGLFor` has a party list. It is then **required**. A non-recon
  account shows no Sub Ledger and sends no `subGlId`.
- **Where the list comes from:** the same map voucher entry uses
  (`RECON_DROPDOWN_URL` in
  `accounting/components/GLmodule/Helpers365/reconDropdownUrl.js`), keyed by
  `reconGLFor`, with the account's `chartOfAccountId` as `reconGlId`:

  | `reconGLFor` | Party        | Request (accounting service)                                             |
  | ------------ | ------------ | ------------------------------------------------------------------------ |
  | 1            | Supplier     | `Supplier/GetDropdownForSupplier?reconGlId=&hasReconGL=true&active=true` |
  | 2            | Customer     | `Customer/DropdownForCustomers?reconGlId=&hasReconGL=true&active=true`   |
  | 3            | Bank account | `BankAccount/DropdownForBankAccount?reconGlId=`                          |
  | 6            | Employee     | `Employee/DropdownForEmployee?reconGlId=&hasReconGL=true&active=true`    |
  | 7            | Feeder       | `Feeder/Dropdown?reconGlId=&hasReconGL=true&active=true`                 |

  Rows are `{ id, name, code }`, shown as "name (code)"; `id` is sent as
  `subGlId`. Checked on dev for every recon GL of a run's bank account: each
  answers from the bank reconciliation pages.

- **Changing the GL Account clears the Sub Ledger** (it belonged to the old
  account's list) and its error.
- **Nothing mapped:** some recon GLs answer 204 or an empty list. The field is
  then read-only, with "No customer is mapped to this account. Pick a different
  account, or ask an administrator to map one." under it — inline, not voucher
  entry's pop-up, since a pop-up over the modal fights it for focus. A failed
  list shows a **Retry** link.

## Voucher numbers

Added 2026-10-10 (user: show the voucher number and let the user copy it, as
single voucher and batch voucher already do).

- **Success dialog:** once every voucher is in, the modal closes and a success
  dialog opens. Its title is the backend's message. It lists each voucher as
  "Voucher No: 2445-09-26-JE-100" with the same copy icon as the voucher
  screens, plus a line saying which bank line it is for (row, reference,
  amount). With several vouchers, **Copy all** copies them one per line. A copy
  shows the usual "Copied" toast. Long lists scroll inside the dialog.
- **Inside the modals:** a created line in Create Vouchers shows its number
  and copy button while the refused lines wait for a retry; Create Voucher's
  step 2 box shows the gap voucher's number.
- If an answer carries no voucher numbers, the old success toast is shown
  instead.
- Every number and reference is set as plain text, never markup.

## Screen design decisions

Made 2026-10-10. Everything hidden here is **commented out, not deleted**, each
with a dated note at the spot, so it can be brought back by uncommenting.

### Upload form (`/bank-reconciliation`)

- **The selected account's GL** (user, 2026-10-25): a read-only **GL
  Account** box beside Bank Account shows `chartOfAccountNo · chartOfAccountName`
  from the `BankAccounts` row already loaded - no extra request, nothing added
  to the upload. It reads "Shown once a bank account is selected" until one is
  picked (so nothing moves), and "No GL account is linked to this bank
  account." for an account without one.
- **Layout:** the left block is a 2 x 2 grid - Bank Account | GL Account, then
  From Date | To Date - with Upload Statement beside it (md+) or under it.
  Phone and md (where the block is half the card) stack Bank Account and GL
  Account; the dates always stay side by side. The GL box is field-shaped
  (same label, 33px) so it lines up with the selector.
- The "From Date must not be after To Date" message sits directly under the two
  dates.
- Clear and Upload stay at the bottom right.

### Upload summary card

- **Amounts only** (user): Rows Read and Rows Skipped were commented out on
  2026-10-15 (they confused users), Lines Imported and Lines With Reference on
  2026-10-25. The card shows **Statement Opening Balance**, **Statement
  Closing Balance** (renamed 2026-10-25 from Opening / Closing Balance - they
  are the statement's own), Total Debit and Total Credit. Same card on Bank
  Reconciliation and Bank Statement Details; the Uploaded list's own Rows
  Skipped column is unchanged.
- **"Upload another" is commented out.** The form's **Clear** is now the only
  button that discards an upload and its run.
- **A new successful upload clears the previous run itself.** Without this, the
  old run's result stayed on screen and Run Reconciliation stayed hidden for
  the new statement, because the page still thought it had run. "Upload
  another" used to take care of that.
- The card still receives `onDismiss`; it is unused while the button is
  commented out (one lint warning), kept so the button can be restored as-is.
- **The "Reference: <upload id>" line is commented out** (by the user,
  2026-10-10): users have no need to see it. The id is still used by the
  card's buttons (Run Reconciliation, View Imported Lines). Applies on Bank
  Statement Details too, which uses the same card.

### Uploaded Bank Statement List (`/bank-uploaded`)

- **Bank GL column** (user, 2026-10-25), after Bank Name: `bankGlName
(glCode)` from `BankStatementUpload/GetAll`, the app's usual "Name (Code)"
  GL label. A derived row field (`bankGlLabel`), so the search box and the
  column filter match what is shown; empty when the row has neither.
- **Delete** (2026-10-12) is the red row action after View and Download.
  - It opens **Delete Bank Statement**, which shows the file, bank, period and
    upload time, and asks for a **Reason (required)**.
  - It sends `POST BankStatementUpload/Cancel` with exactly
    `{ bankStatementUploadId, reason }`. Swagger: both required, reason
    1–1000 characters, no other keys. The backend calls it Cancel; it
    deletes the upload.
  - The reason is trimmed, and a blank one is refused before any request.
  - A refusal is shown inside the modal.
  - On success the list reloads. If the deleted row was the last one on a
    later page, the list goes back one page instead (not while a filter is
    on, since the request is then pinned to page 1).
  - **Disabled while a run uses the statement.** Each row says whether it can
    go: `canCancel` (false) and `cancelBlockedReason`, e.g. "A
    reconciliation was run on this statement (21 Sep 2026 to 21 Sep 2026,
    Draft). Cancel that first." Either one disables Delete (user,
    2026-10-12). Such rows also carry the run's `runId` and
    `isReconciled: true`. `runId` alone does not disable it; the backend's
    two fields decide.
  - A disabled button cannot show a tooltip, so the reason is explained in
    two other places (2026-10-12):
    - **On the list:** an information block above the table, shown only while
      a row on the page is blocked and only to users who can delete. It says
      a reconciled statement cannot be deleted while its run exists: open it
      (View), choose Open Reconciliation Run and cancel the run, then delete
      the statement. A run that has posted vouchers cannot be cancelled, so
      that case goes to an administrator. **Commented out 2026-10-25
      (user)**, along with the list's `noteStyle` import. The list no longer
      explains a greyed-out Delete; the View page below still does.
    - **On the statement's View page:** the row's own `cancelBlockedReason`
      (see Bank Statement Details).
  - Permission: Delete 0004 on the Bank Uploaded Statements menu.
- Same modal as Cancel Run (`components/ReasonActionModal.jsx`).

### Previous Bank Runs (`/bank-run-history`)

- **GL Account No. column** (2026-10-28, user): shows the run's `glCode` (e.g.
  `11102001`), no longer `chartOfAccountNo` (e.g. `100111020000011`). The old
  accessor is commented out beside it. The run record also carries
  `bankGlName`, which is not shown.
- The run card's **Run Details** shows `glCode` as its GL Account No. too
  (same day), in `BankRunSummaryCard.jsx`.
- **Delete** (2026-10-12) is the red row action after View. It is the run
  card's **Cancel Run** under another name (user): the same
  `POST BankReconciliationRun/Cancel` with exactly `{ runId, reason }`.
  - It opens **Delete Reconciliation Run**, which shows the account, period,
    status, line counts and creation time, and asks for a **Reason
    (required)**.
  - **Disabled when the row says it cannot be cancelled**: `canCancel` false
    or a `cancelBlockedReason`. Example: "This reconciliation created 93
    vouchers (…). Cancelling would leave them in Accounting with nothing
    pointing at them. Re-run the period instead."
  - A refusal is shown inside the modal. On success the list reloads, or goes
    back a page if the last row of a later page was deleted.
  - Permission: Run Recon 7100, the same as Cancel Run.
  - **Why it is greyed out** (2026-10-12): an information block above the
    table, shown only while a run on the page is blocked and only to users
    who can delete. It says a run cannot be deleted once resolving its lines
    has posted vouchers in Accounting. To reconcile the period again, run it
    again from Bank Reconciliation; if the run itself has to go, contact an
    administrator.
- **One rule for both lists:** `isCancelBlocked()` in `Utils/cancelBlocked.js`
  answers "blocked?" for upload rows and run rows alike.

### Bank Statement Details (`/bank-uploaded/:id/details`)

- **The header is the same Upload Summary card** as on Bank Reconciliation
  (user, 2026-10-10: "ultimately it is the same thing with a different UI").
  The old key/value header is commented out in `BankStatementDetails.jsx`.
- **"View Imported Lines" is hidden there**, since that page is the imported
  lines.
- **The statement's run** (2026-10-12, user). Opened from the list, the page
  gets the row's `runId`, `canCancel` and `cancelBlockedReason`:
  - **No run yet** → **Run Reconciliation**, with the same confirm, loader
    and refusal dialog as Bank Reconciliation (`hooks/use-start-bank-run.hook.js`).
    It sends `BankReconciliationRun/Start` with exactly `{ bankAccountId,
bankStatementUploadId, periodFrom, periodTo }` (the statement's own
    dates, `yyyy-MM-dd`). On success it opens the new run's Bank Run Details
    page. Permission: Run Recon 7100 **on the Bank Uploaded Statements
    menu**. Without it, a note says no run exists yet and that the
    permission is needed (2026-10-12: the button simply missing on UAT read as
    "this page cannot run").
  - **A run** → **Open Reconciliation Run**, to
    `/bank-run-history/<runId>/details`, where the run can be resolved or
    cancelled.
  - **Delete blocked** → a note with the backend's reason and what to do: cancel
    the run first, or contact an administrator when the run has posted
    vouchers.
  - **No bank account on the upload** (`bankAccountId` is the empty Guid, seen
    on an SCB upload) → no Run button; a note says to delete the statement and
    upload it again from Bank Reconciliation. Start needs the account.
  - Opened from Bank Reconciliation's card there are no run actions: that
    state is the upload result, which has no `runId`, and that page runs the
    statement itself. Opened from a pasted link there is no header at all.
- **Opened from Bank Run Details** ("View Statement Lines", 2026-10-12): the
  run passes the part of the header it knows — account, bank code, period,
  opening/closing balance and its own id. The page then looks up the full row:
  `BankStatementUpload/GetAll?bankAccountId=<run's account>&pageSize=100`,
  matched on the upload id, because `GetAll` has no id filter and there is no
  `Get/{id}`. The card waits for that, then shows the full row, or the run's
  part (two balance tiles and Open Reconciliation Run) if the row is not among
  the account's 100 newest uploads. **Backend ask:** an id filter on `GetAll`,
  or a `Get/{id}`, would make this one exact request.
- **The card shows the figures it is given:**
  - opened from Bank Reconciliation's card, it gets the upload result: all
    four amounts;
  - opened from the upload history list, it gets that list's row, which
    carries only the two statement balances. Total Debit and Total Credit are
    not in `BankStatementUpload/GetAll`, so those tiles are not shown.
- **What a history row adds** (bank name, upload time, remarks when present)
  is one small line under the tiles.
- **The account label** travels with the page from Bank Reconciliation; from
  the history list it is looked up by `bankAccountId` in the same bank account
  list the upload form uses, with the bank code as a fallback.
- Opened from a pasted link (no row passed), the card is left out, as before.

### Run result on Bank Reconciliation

- **"Open Run Details" is commented out** (by the user, 2026-10-10). It opened
  `/bank-run-history/<runId>/details`, which shows what the same page already
  shows under the run result, so it confused users.

### Run summary card (`BankRunSummaryCard`)

Used by Bank Run Details and by the run result on Bank Reconciliation.

- **Re-Run** (2026-10-14) sits after the screen's own header buttons, before
  Cancel Run. Usable on a Draft whose **`canRerun`** is not false; shown in
  every status since 2026-10-15, faded with a "why" dialog otherwise (see
  [Run approval workflow](#run-approval-workflow-2026-10-15)).
  - It is the same call as Run Reconciliation (user: "the re-run endpoint is
    same as run"): `POST BankReconciliationRun/Start` with the run's own
    `bankAccountId`, `bankStatementUploadId`, `periodFrom` and `periodTo`.
  - It asks first ("Re-run bank reconciliation? … The new run replaces this
    draft."), shows the loader, and shows the backend's reasons on a refusal
    — `hooks/use-start-bank-run.hook.js` with the Re-Run question.
  - Start replaces the account's earlier draft runs, so the answer is a new
    run. **Bank Run Details** moves to the new run's page, replacing the old
    one in the browser history; **Bank Reconciliation** shows the new run in
    place of the old. If the same run id comes back, the page refreshes the
    run instead.
  - **What it is for** (user, 2026-10-14): after creating vouchers and
    resolving lines, re-run to check that every line now matches and the
    difference is 0. So it is **not** blocked by vouchers already posted,
    unlike Cancel Run / Delete. More rules may come later.
  - Unavailable (faded, explained) when the record lacks the account or the
    statement, which Start needs. Hidden only without Run Recon 7100.
- **Cancel Run** (2026-10-12) sits after the screen's own header buttons.
  - It asks for a **Reason (required)**, then sends
    `POST BankReconciliationRun/Cancel` with exactly `{ runId, reason }`.
    Swagger: both required, reason 1–1000 characters, no other keys. The
    reason is trimmed, and a blank one is refused before any request.
  - **Usable on a Draft only** (2026-10-15 — Pending Approval and Completed
    cannot be cancelled), and not on a draft the run record says cannot be
    cancelled (`canCancel` false / `cancelBlockedReason`, the Run History
    Delete rule). Since 2026-10-15 it is shown in every status: outside those
    cases it is faded, and its click explains why and what to do
    (`cancelAvailability`). The record rule takes effect only if
    `BankReconciliationRun/{runId}` returns those keys the way `GetAll` rows
    do; without them the backend's refusal shows in the modal.
  - The modal's buttons are **Keep Run** and **Cancel Run**.
  - Permission: Run Recon 7100, the same code as starting a run.
  - After a successful cancel:
    - **Bank Reconciliation** clears the run result, so Run Reconciliation is
      offered again for the statement.
    - **Bank Run Details** goes back to Run History, replacing the details
      page in the browser history.

- **Run ID is not shown.** The id is still used to load the run.
- **The six count tiles are commented out:** Matched, Mismatched, Bank-Side
  Findings, GL-Side Findings, Awaiting and Unresolved. The per-bucket counts are
  already on the line tabs.
- **The unresolved count moved beside "Reconciliation Lines"**, above the tabs:
  - red **N unresolved** while lines are open, green **All resolved** at zero;
  - hidden if the run record carries no count;
  - it updates with the run after every resolve.
- **The Bank Statement and General Ledger cards are commented out.** Only the
  two closing balances remain, side by side with the Difference (2026-10-25 -
  as full-width rows each label sat at one edge and its amount at the other):

  ```
  Statement Closing Balance   GL Closing Balance   Difference
  1,434,110.73                3,900,424.78         100,000.00
  ```

  Label above value, Difference larger and green / red by `isBalanced`; on a
  phone the two balances pair up and the Difference goes under them.

  **The two balances shown do not subtract to the Difference.** The Difference
  is the backend's figure after the adjustments that are no longer shown
  (deposits in transit, outstanding payments, deposits and withdrawals not yet
  in GL). Its "Adjusted Bank Balance - Adjusted GL Balance" subtitle is
  commented out (user, 2026-10-25); the columns no longer draw a subtraction
  rule, so the layout does not suggest one either.

- **Run Details, closed by default** (user, 2026-10-25): Bank Code, Bank / GL
  Account No., Statement Opening Balance, GL Lookup Window and Months,
  Created / Submitted / Reviewed - and any `extraFacts` the screen passes -
  sit behind a "Run Details" header under the balances
  (`data-testid="bank-run-details"`, toggle `bank-run-details-toggle`).
  **Not react-bootstrap's Accordion:** the template's accordion SCSS gave the
  header its own border and radius, inset 1px inside the panel, so its
  corners never lined up. It is a plain button (`BankRunSummaryCard.module.css`,
  with a keyboard focus ring) plus `Collapse`.
- **One panel style** (`PANEL_STYLE`, `rounded`): the notice, the balances
  and Run Details share the same edges, 7.5px corners, 1px `--border-color`
  border and `--text-main` text. The balance labels and values are bold like
  Difference (2026-10-25).

### Line tables on the run (`BankRunBucketTabs`)

User, 2026-10-25:

- **100 lines a page** on every line tab: Match, Mismatched, both Findings
  tabs, Awaiting GL Entry and Carried Items. The page-size choices are
  **10 / 20 / 50 / 100 / 200 / 300 / 500** on all of them, from one list
  (`LINES_PAGE_SIZE` / `LINES_PAGE_SIZES` in `Utils/bankReconLines.js`). The
  DataTable tabs pass it through DataTable's new `pageSizeOptions` prop. Every
  other DataTable keeps its old 10 … 2000 list. BankLinesPager uses the same
  list, so Possible Match's two tables and the Reconciliation Summary offer it
  too. The Summary still starts at 10.
- **The page-size picker opens on the current size only.** It used to also
  highlight "10".
  - Cause: react-select finds the selected option BY REFERENCE, and it was
    given a look-alike `{ value, label }` instead of the option object itself.
  - Fixed the same way in BankLinesPager and in DataTable's own picker, so
    every DataTable in the app gets the fix.
- **Sticky header, scrolling inside the table.**
  - Match and Mismatched scroll inside a box
    (`data-testid="bank-paired-lines-scroll"`). The header stays pinned while
    the rows scroll.
  - **The box fits the window.** It was first a fixed 600px, the same as
    DataTable's default. Its height now comes from
    `hooks/use-viewport-fit-height.hook.js`: once the page is scrolled to the
    table, the table and the pager under it exactly fill the window below the
    app header, with a 16px gap at each end.
  - The header height is read from `.content-body`'s top padding, so it is
    right under both the Odoo navbar and the classic header. The height is
    recomputed when the window or the pager changes size, and never drops
    below 320px.
  - Measured 754px in a 906px-tall window, against 600 before. It was 1048px
    in a 1200px-tall window.
  - The box shrinks to fit a short page.
  - Changing page, page size or search scrolls the box back to the top.
  - The DataTable tabs already had a sticky header (`isHeaderSticky`).
  - **They fit the window too** (user, same day): Findings - Bank Side,
    Findings - GL Side, Awaiting GL Entry and Carried Items pass the same hook's
    height as DataTable's `maxHeight`, instead of its 600px default.
  - The hook returns `[height, belowRef]`, where `belowRef` is a callback ref.
    DataTable's pager only mounts once there are records, and a callback ref
    still measures it when it arrives.
  - DataTable gained an optional `paginationRef` prop for this; no other page
    passes it. Measured in a 906px window: every tab's table starts 16px below
    the header and its pager ends 16px above the bottom edge.
- **No heading above the paired tables** (user, same day). The "Match" /
  "Mismatched" title and its "Statement lines matched to a GL entry · N lines"
  subtitle were removed. They repeated the tab label, its count badge and the
  pager's "Showing x - y of z". The table now starts with its search box.
- **"Bank Side" / "GL Side" over the paired tables.** A first header row spans
  the six bank columns and the seven GL columns. SL, Status, Action and Log
  span both header rows.
- **The header lines are box-shadows, not borders.** The table collapses its
  borders, and Chrome paints collapsed borders on the table, not the cell.
  So once the header stuck, its border lines stayed behind as gaps that the
  scrolled rows showed through.
  - The header cells now have `border: 0` and draw their lines as inset
    shadows, which move with the cell.
  - The bank | GL divider is drawn as 1px inside each of the two header cells
    that meet there, to line up with the rows' 2px border. An outer shadow is
    painted over by the cell to its left.
  - The header colour is mixed with `--card-bg` instead of transparent, so
    rows do not show through it.
- **Header lines** (user, 2026-10-25):
  - Every heading has a thin line on its right, separating it from the next
    column. The last column, Log, has none: its right edge is the table's
    border.
  - A 2px line runs under the whole header, separating it from the rows. The
    same line underlines "Bank Side" / "GL Side".
  - Both are mixed from `--text-main`, so they show in both themes. A
    `--secondary` mix all but disappeared on the dark card.
  - Contrast against the header colour:

    | Line                | Light  | Dark   |
    | ------------------- | ------ | ------ |
    | Separator (28% mix) | 1.47:1 | 1.87:1 |
    | Bottom (40% mix)    | 1.96:1 | 2.6:1  |

## Open with the backend

1. **What `chartOfAccountId` means** in CreateVoucher / CreateVouchers. The
   frontend sends the settlement account the user picks. The read-only "run's
   own bank GL" version was tried and dropped: the backend refuses it with "A
   transaction cannot be settled against the bank account itself". Being
   re-confirmed.
2. ~~**Submit for Approval:** endpoint not live yet.~~ — live 2026-10-15
   with Approve and Send Back (see Run approval workflow).
3. **Open Items bucket 6:** parked — the tab is commented out (2026-10-10).
   If it comes back, the frontend needs the enum entry (its `code`),
   `Lines?bucket=6` accepting the value, and ideally an open-items count on the
   run record. See [Open Items](#open-items).
4. **Upload history rows lack four figures:** `BankStatementUpload/GetAll`
   has no `totalRowsRead`, `linesWithReference`, `totalDebit`,
   `totalCredit` (nor the account number), so Bank Statement Details shows
   four tiles when opened from the history list. Adding them to `GetAll` (or a
   `Get/{id}`) would give the full card.
5. **`Remark` / `Reset`:** not wired anywhere yet, both
   `{ runLineId, remark? }`.
6. **The singular CreateVoucher's answers** have not been seen. A refusal is
   read like the other refusals (`message` plus `data.failures`); on success
   `data` is assumed to be that line's entry (with `createdVoucherNo`), and a
   one-entry array is read the same way.
7. **`canSubmit` vs the yellow rows**, see Reconciliation Summary.
8. **Rectify → Create Voucher (2026-10-10)** — both answered:
   - ~~What the voucher posts~~ — Rectify reverses the wrong GL entry, so the
     voucher is the line's full bank amount (row 37 → 2523-09-26-JE-100 for
     170,000.00). Direction differs is assumed to work the same way, but has
     not been seen live yet.
   - ~~What Rectify does to the line~~ — it stays in its bucket with
     `resolvedAction` 4 and `isResolved` false (user).

9. **Cancel Run (2026-10-12)** — two things Swagger does not say:
   - Which statuses can be cancelled. The button shows on every status
     except Completed; anything else the backend refuses is shown in the
     modal.
   - What the run becomes. RunStatuses has no Cancelled member (1–5). If the
     run is deleted, the screens already handle it: Run Details goes back to
     the list. If a Cancelled status is added, the card already hides the
     button for code `Cancelled`.
10. **Delete statement / run (2026-10-12)** — answered: both `GetAll`
    lists carry `canCancel` / `cancelBlockedReason`, and Delete is disabled
    on those rows. A refusal on any other row is shown in the modal. Still
    open: does `BankReconciliationRun/{runId}` carry the same two fields? The
    run card uses them if it does.
11. **Possible Match (2026-10-12/13)** — both endpoints shipped
    (`LinesByIds`, `MatchFindings`). Still to confirm: whether the picked
    lines must add up exactly (the frontend requires it), and both answers'
    shapes (`LinesByIds` read as an array of `Lines` rows; `MatchFindings`
    as `message` + `data.failures`).

## Code map

All under `src/reconciliation/`:

| File                                                 | Role                                                                                                                                                |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Utils/bankReconLines.js`                            | `BUCKET_CODE`, `MISMATCH_REASON_CODE`, `RESOLUTION`, `resolutionFor()`, `groupTotalsDiffer()`, `FINDING_ACTION` (`OPEN_ITEMS_BUCKET` commented out) |
| `components/BankRunBucketTabs.jsx`                   | The tabs (Open Items stand-in commented out). Bank-side selection, row buttons and the findings modal are wired here                                |
| `components/BankRunPairedLines.jsx`                  | Match / Mismatched paired tables, the Action column, Accept Group pending                                                                           |
| `components/BucketRuleNote.jsx`                      | The \"How lines get here\" rule note per bucket tab (`BUCKET_RULES`, keyed by bucket code)                                                          |
| `components/BankResolveLineModal.jsx`                | Mismatched modal: Choose GL, Rectify's and Create Voucher's two steps each, Accept Group                                                            |
| `components/BankFindingResolveModal.jsx`             | Findings modal: Create Voucher(s), Mark Awaiting (one / bulk), Mark as Carried Item (one / bulk), per-line results                                  |
| `components/BankFindingSelection.jsx`                | Checkbox column, select-all, the selection bar (hint + bulk buttons, shared by both findings tabs)                                                  |
| `components/BankReconSummaryList.jsx`                | Reconciliation Summary tab (page size 10)                                                                                                           |
| `components/BankRunWorkflowActions.jsx`              | Submit / Approve / Send Back by status and flags, under the Summary                                                                                 |
| `components/RunActionButton.jsx`                     | A run button that is always shown: faded + `aria-disabled` when unavailable, its click opening the "why" dialog                                     |
| `Utils/runActions.js`                                | Whether each run action is available now, and if not why + what to do (`rerunAvailability`, `cancelAvailability`, `submitAvailability`, …)          |
| `components/BankRunLogModal.jsx`                     | Run / line activity log (`BankReconciliationRun/{runId}/Logs[?runLineId=]`), newest first                                                           |
| `components/BankRunLogButton.jsx`                    | "Activity Log" button (run card) or history icon (a line's row), owning the log modal                                                               |
| `Utils/runLogs.js`                                   | Reads a Logs response (action named from the Actions enum, newest first); `lineLogSubtitle()` for the modal                                         |
| `components/CopyValue.jsx`                           | "Ref. ABC-123 [copy]" - the Summary card's reference; a plain button (`IconButton.module.css`)                                                      |
| `components/RunStatusBar.jsx`                        | The run's status as chevron steps, each status with its own colour and icon                                                                         |
| `components/RunStatusPill.jsx`                       | A run's status as a solid pill in its own colour and icon (Run History's Status column)                                                             |
| `Utils/runStatusTone.js`                             | Each run status's colour and icon by enum code (`RUN_STATUS_TONE`), shared by the status bar and the pill                                           |
| `components/BankManualMatchModal.jsx`                | Possible Match: suggested lines via `LinesByIds`, exact-total rule, required remark, `MatchFindings` (one bank line + GL lines)                     |
| `hooks/use-run-lines-by-ids.hook.js`                 | `POST BankReconciliationRun/LinesByIds { runId, ids }` as a query                                                                                   |
| `components/BankCarriedItems.jsx`                    | Carried Items tab: the account's carried items, Open/Closed/All, age colour bands, refetch on every visit                                           |
| `components/SettlementAccountField.jsx`              | The GL Account dropdown (`hooks/use-settlement-accounts.hook.js`) and, for a recon GL, Sub Ledger (`hooks/use-sub-ledger-options.hook.js`)          |
| `Utils/resolveForm.js`                               | Shared modal rules: `SETTLEMENT_ACCOUNT_SCHEMA` / `_DEFAULTS`, `settlementAccountPayload()` (sends `subGlId` only when needed), remark limits       |
| `components/CreatedVoucherNo.jsx`                    | "Voucher No: … [copy]" inside the modals                                                                                                            |
| `Utils/alerts.js`                                    | `createdVouchersAlert()`: the success dialog with each voucher number to copy; `runActionUnavailableAlert()`: why a run action is not available     |
| `components/BankRunSummaryCard.jsx`                  | Run summary card: header, closing balances + Difference (side cards, count tiles and Run ID commented out); Cancel Run when given `onCancelled`     |
| `components/BankRunCancelButton.jsx`                 | Cancel Run button (`BankReconciliationRun/Cancel`), gated on Run Recon 7100                                                                         |
| `components/ReasonActionModal.jsx`                   | The reason-required modal behind Cancel Run and Delete statement: posts `buildPayload(reason)`, refusal inline                                      |
| `pages/BankUploaded/BankUploaded.jsx`                | Uploaded Bank Statement List: View, Download, Delete (`BankStatementUpload/Cancel`)                                                                 |
| `pages/BankRunHistory/BankRunHistory.jsx`            | Previous Bank Runs: View, Delete (`BankReconciliationRun/Cancel`)                                                                                   |
| `Utils/cancelBlocked.js`                             | `isCancelBlocked()`: `canCancel` false or a `cancelBlockedReason` → Delete disabled (Cancel Run: faded + explained); `noteStyle()` for the notes    |
| `hooks/use-start-bank-run.hook.js`                   | Run Reconciliation from Bank Statement Details: confirm, `BankReconciliationRun/Start`, loader, refusal dialog, then `onStarted(runId)`             |
| `pages/BankReconciliation/BankReconciliation.jsx`    | Upload form layout; a new upload clears the previous run; "Open Run Details" commented out                                                          |
| `pages/BankReconciliation/BankUploadSummaryCard.jsx` | Upload summary card ("Upload another" commented out); also the header of Bank Statement Details (`showViewLines`, `facts`)                          |
| `pages/BankUploaded/BankStatementDetails.jsx`        | Bank Statement Details: the upload summary card + imported lines (old key/value header commented out)                                               |
| `hooks/use-refresh-run.hook.js`                      | Refetch the run after any answer: every opened tab (`refetchType: all`, never-fetched placeholder keys skipped) + carried items                     |
| `api/endPoint.js`                                    | Every endpoint above, with its body documented beside it                                                                                            |
