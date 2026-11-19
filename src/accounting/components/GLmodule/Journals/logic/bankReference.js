// --- @accounting module ---
import { getReconPartyFromRow } from '@accounting/components/GLmodule/Helpers365/reconDropdownUrl';
import { reconGlTypes } from '@accounting/utils/constants';

export const BANK_REFERENCE_MODE = { COPY: 'copy', SUBMIT: 'submit' };

export const cleanReference = (value) => String(value ?? '').trim();

const reconTypeOf = (row) => {
  const ownType = Number(row?.reconGlFor);
  if (ownType) return ownType;
  if (!row?.reconGlId) return 0;
  return Number(getReconPartyFromRow(row)?.reconGlFor) || 0;
};

export const isBankReconRow = (row) =>
  (!!row?.isReconGL || !!row?.reconGlId) &&
  reconTypeOf(row) === reconGlTypes.Bank;

const partyNameOf = (row) =>
  (row?.scbDropdown ?? []).find(
    (option) => String(option?.id) === String(row?.scbId)
  )?.name ??
  getReconPartyFromRow(row)?.name ??
  '';

const withIndex = (rows) => (rows ?? []).map((row, index) => ({ row, index }));

export const toBankReferenceRows = (rows = []) =>
  withIndex(rows)
    .filter(({ row }) => isBankReconRow(row))
    .map(({ row, index }) => ({
      index,
      accountNo: row?.accountNo ?? '',
      accName: row?.accName ?? '',
      partyName: partyNameOf(row),
      reference: cleanReference(row?.reference)
    }));

export const toCopyTargetRows = (rows = []) =>
  withIndex(rows)
    .filter(({ row }) => !isBankReconRow(row))
    .map(({ row, index }) => ({
      index,
      reference: cleanReference(row?.reference)
    }));

export const isSelectionNeeded = ({ targetRows }) =>
  targetRows.some((targetRow) => !targetRow.reference);

export const resolveTargetReferences = ({
  targetRows,
  references,
  selectedIndex
}) => {
  const selectedReference =
    selectedIndex == null ? '' : cleanReference(references?.[selectedIndex]);
  if (!selectedReference) return [];

  return targetRows
    .filter((targetRow) => !targetRow.reference)
    .map((targetRow) => ({
      index: targetRow.index,
      reference: selectedReference
    }));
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

  if (!isSelectionNeeded({ targetRows: toCopyTargetRows(list) })) return false;
  if (!savedRows) return true;
  return isBankReferenceChanged(list, savedRows);
};
