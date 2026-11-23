// --- third-party packages ---
import * as yup from 'yup';

// --- @accounting module ---
import { reconGlTypes } from '@accounting/utils/constants';

// --- local ---
import { getReconPartyFromRow } from './reconDropdownUrl';

/**
 * Bank reference rules - shared by single voucher and batch voucher.
 *
 * Bank reconciliation matches a statement line on the row `reference`, so
 * (user rules, 2026-11-23):
 *   1. every bank ledger needs a reference - a validation error under that
 *      row's Reference field (`bankReferenceTest`, in both schemas);
 *   2. a voucher with exactly ONE bank ledger copies its reference, on submit,
 *      into every other row whose Reference is EMPTY. A row that already has
 *      text - of any type - is never overwritten;
 *   3. two or more bank ledgers copy nothing, even when they are the same bank
 *      account twice; each keeps its own reference.
 *   4. no two bank rows in a voucher may share a reference - different bank
 *      accounts or the same one split over two rows alike
 *      (`uniqueBankReferenceTest`). Compared trimmed and case-sensitive:
 *      "CHQ-1" and "chq-1" are different references.
 *
 * The copy is silent (no dialog); `BankReferenceNote` tells the user about it
 * under the row table before they submit.
 *
 * The two forms record "this account is a bank account" in different fields,
 * so each passes its own counter: `countSingleBankLedgers` /
 * `countBatchBankLedgers`.
 */

// "row 2" / "rows 1 and 3" / "rows 1, 3 and 4" (1-based, as on screen).
export const describeRows = (indexes) => {
  const numbers = indexes.map((index) => index + 1);
  if (numbers.length === 1) return `row ${numbers[0]}`;
  const last = numbers[numbers.length - 1];
  return `rows ${numbers.slice(0, -1).join(', ')} and ${last}`;
};

// Kept short - they render inside the narrow Reference cell.
export const BANK_REFERENCE_MESSAGES = {
  required: 'Bank reference is required',
  // Batch only: a row has one Reference field for its Dr and Cr accounts.
  oneBankPerRow: "Both accounts can't be bank accounts - use separate rows",
  duplicate: (otherIndexes) =>
    `Also used on ${describeRows(otherIndexes)} - each bank row needs its own reference`
};

// Also the comparison key for rule 4: trimmed, case kept.
export const cleanReference = (value) => String(value ?? '').trim();

const isBankType = (value) => Number(value) === reconGlTypes.Bank;

const reconTypeOf = (row) => {
  const ownType = Number(row?.reconGlFor);
  if (ownType) return ownType;
  if (!row?.reconGlId) return 0;
  return Number(getReconPartyFromRow(row)?.reconGlFor) || 0;
};

/**
 * Single voucher row: its ACCOUNT is a Bank recon GL. `reconGlFor` is set when
 * the account is picked; a template row may lack it, so it falls back to the
 * saved party while the row still has a `reconGlId`. A plain GL row with a
 * bank picked in Sub Ledger is NOT a bank row.
 */
export const isSingleBankRow = (row) =>
  (!!row?.isReconGL || !!row?.reconGlId) &&
  isBankType(reconTypeOf(row));

export const countSingleBankLedgers = (row) => (isSingleBankRow(row) ? 1 : 0);

/**
 * Batch row: two account slots (Dr side and offset/Cr side) that share ONE
 * Reference. Both slots are counted whatever their amounts, so a row with two
 * bank accounts is reported to the user (`oneBankPerRow`) rather than
 * resolved silently.
 */
export const countBatchBankLedgers = (row) =>
  (isBankType(row?.reconGLType) ? 1 : 0) +
  (isBankType(row?.offset_reconGLType) ? 1 : 0);

/**
 * yup row test, reported on the row's own `reference` path so typing a
 * reference clears it natively. Use with `.test(bankReferenceTest(counter))`.
 * Must stay a `function` - `this` is yup's test context.
 */
export const bankReferenceTest = (countBankLedgers) => ({
  name: 'bank-reference',
  test(row) {
    const bankLedgers = countBankLedgers(row);
    const path = `${this.path}.reference`;
    if (bankLedgers > 1)
      return this.createError({
        path,
        message: BANK_REFERENCE_MESSAGES.oneBankPerRow
      });
    if (bankLedgers === 1 && !cleanReference(row?.reference))
      return this.createError({
        path,
        message: BANK_REFERENCE_MESSAGES.required
      });
    return true;
  }
});

/**
 * Bank rows whose (trimmed) reference another bank row of the same voucher
 * also has: Map<rowIndex, otherRowIndexes>. Empty references are left to the
 * `required` rule. A batch row holding two bank accounts is still one row with
 * one Reference, so it counts once.
 */
export const findDuplicateBankReferences = (rows, countBankLedgers) => {
  const rowsByReference = new Map();
  (rows ?? []).forEach((row, index) => {
    if (!countBankLedgers(row)) return;
    const reference = cleanReference(row?.reference);
    if (!reference) return;
    rowsByReference.set(reference, [
      ...(rowsByReference.get(reference) ?? []),
      index
    ]);
  });

  const duplicates = new Map();
  rowsByReference.forEach((indexes) => {
    if (indexes.length < 2) return;
    indexes.forEach((index) =>
      duplicates.set(
        index,
        indexes.filter((other) => other !== index)
      )
    );
  });
  return duplicates;
};

/**
 * yup test for the ROW ARRAY: one error on every duplicated row's own
 * `reference` path - not on the array node, which would wipe every row error
 * beneath it (see VOUCHER_RULE_ERROR_KEY). Use with
 * `.test(uniqueBankReferenceTest(counter))`. Must stay a `function`.
 *
 * Because the error is on another row too, editing one reference cannot clear
 * the other by itself; `useBankReferenceSync` re-checks them.
 */
export const uniqueBankReferenceTest = (countBankLedgers) => ({
  name: 'unique-bank-reference',
  test(rows) {
    const duplicates = findDuplicateBankReferences(rows, countBankLedgers);
    if (!duplicates.size) return true;
    return new yup.ValidationError(
      [...duplicates].map(([index, otherIndexes]) =>
        this.createError({
          path: `${this.path}[${index}].reference`,
          message: BANK_REFERENCE_MESSAGES.duplicate(otherIndexes)
        })
      )
    );
  }
});

/**
 * What submit will do with the references of one voucher's rows.
 *
 * null - nothing to say: no bank ledger, or no other row has an empty
 *        Reference.
 * { canCopy: true, sourceIndex, reference, emptyRowIndexes } - one bank ledger;
 *        its reference goes into `emptyRowIndexes`. `reference` can still be
 *        '' before submit (validation then stops the submit).
 * { canCopy: false, bankRowIndexes, emptyRowIndexes } - more than one bank
 *        ledger, so nothing is copied.
 */
export const planBankReferenceCopy = (rows, countBankLedgers) => {
  const list = rows ?? [];
  const bankRowIndexes = [];
  let bankLedgerCount = 0;

  list.forEach((row, index) => {
    const count = countBankLedgers(row);
    if (count > 0) bankRowIndexes.push(index);
    bankLedgerCount += count;
  });
  if (!bankLedgerCount) return null;

  const emptyRowIndexes = list
    .map((row, index) => ({ row, index }))
    .filter(
      ({ row, index }) =>
        !bankRowIndexes.includes(index) && !cleanReference(row?.reference)
    )
    .map(({ index }) => index);
  if (!emptyRowIndexes.length) return null;

  if (bankLedgerCount > 1)
    return { canCopy: false, bankRowIndexes, emptyRowIndexes };

  const [sourceIndex] = bankRowIndexes;
  return {
    canCopy: true,
    sourceIndex,
    reference: cleanReference(list[sourceIndex]?.reference),
    emptyRowIndexes
  };
};

/** The rows with the plan's copy applied; `rows` itself is left untouched. */
export const applyBankReferenceCopy = (rows, plan) => {
  if (!plan?.canCopy || !plan.reference) return rows;
  const targets = new Set(plan.emptyRowIndexes);
  return (rows ?? []).map((row, index) =>
    targets.has(index) ? { ...row, reference: plan.reference } : row
  );
};

/**
 * Plan + apply in one step for a submit handler. Also writes each copied value
 * into the form through `writeReference(index, reference)`, so the screen
 * shows what was sent.
 */
export const copyBankReferenceForSubmit = (
  rows,
  countBankLedgers,
  writeReference
) => {
  const plan = planBankReferenceCopy(rows, countBankLedgers);
  const copied = applyBankReferenceCopy(rows, plan);
  if (copied !== rows)
    plan.emptyRowIndexes.forEach((index) =>
      writeReference(index, plan.reference)
    );
  return copied;
};
