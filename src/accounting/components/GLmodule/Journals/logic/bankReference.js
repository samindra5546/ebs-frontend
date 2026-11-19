// --- @accounting module ---
import { reconGlTypes } from '@accounting/utils/constants';

export const BANK_REFERENCE_MODE = { COPY: 'copy', SUBMIT: 'submit' };

export const cleanReference = (value) => String(value ?? '').trim();

export const isBankReconRow = (row) =>
  (!!row?.isReconGL || !!row?.reconGlId) &&
  Number(row?.reconGlFor) === reconGlTypes.Bank;

const partyNameOf = (row) =>
  (row?.scbDropdown ?? []).find(
    (option) => String(option?.id) === String(row?.scbId)
  )?.name ?? '';

export const toBankReferenceRows = (rows = []) =>
  (rows ?? [])
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => isBankReconRow(row))
    .map(({ row, index }) => ({
      index,
      accountNo: row?.accountNo ?? '',
      accName: row?.accName ?? '',
      partyName: partyNameOf(row),
      reference: cleanReference(row?.reference)
    }));

export const hasNonBankRows = (rows = []) =>
  (rows ?? []).some((row) => !isBankReconRow(row));

const isCopiedToOtherRows = (rows, bankRows) => {
  const otherReferences = rows
    .filter((row) => !isBankReconRow(row))
    .map((row) => cleanReference(row?.reference));
  if (otherReferences.length === 0) return true;

  return bankRows.some((bankRow) =>
    otherReferences.every((reference) => reference === bankRow.reference)
  );
};

const isBankReferenceChanged = (rows, savedRows) => {
  const savedReferenceById = new Map(
    (savedRows ?? []).map((saved) => [
      String(saved?.id),
      cleanReference(saved?.reference)
    ])
  );

  return rows.filter(isBankReconRow).some((row) => {
    const key = String(row?.id);
    if (!savedReferenceById.has(key)) return true;
    return savedReferenceById.get(key) !== cleanReference(row?.reference);
  });
};

export const needsBankReferenceChoice = (rows = [], savedRows = null) => {
  const list = rows ?? [];
  const bankRows = toBankReferenceRows(list);
  if (bankRows.length === 0) return false;
  if (bankRows.some((bankRow) => !bankRow.reference)) return true;
  if (isCopiedToOtherRows(list, bankRows)) return false;
  if (!savedRows) return true;
  return isBankReferenceChanged(list, savedRows);
};
