// --- third-party packages ---
import { useState } from 'react';

// --- local ---
import {
  BANK_REFERENCE_MODE,
  cleanReference,
  hasNonBankRows,
  isBankReconRow,
  needsBankReferenceChoice,
  toBankReferenceRows
} from '../logic/bankReference';

const ROWS_NAME = 'transactionDetailsGlobals';

export default function useBankReference({
  getValues,
  setValue,
  savedRows = null
}) {
  const [bankReferenceDialog, setBankReferenceDialog] = useState(null);

  const openDialog = (mode, rows, selectedIndex) => {
    const bankRows = toBankReferenceRows(rows);
    setBankReferenceDialog({
      mode,
      bankRows,
      hasOtherRows: hasNonBankRows(rows),
      selectedIndex:
        selectedIndex ?? (bankRows.length === 1 ? bankRows[0].index : null)
    });
  };

  const openCopyReference = (index) => {
    const rows = getValues(ROWS_NAME) ?? [];
    if (!isBankReconRow(rows[index])) return;
    openDialog(BANK_REFERENCE_MODE.COPY, rows, index);
  };

  const requestBankReference = (rows) => {
    if (!needsBankReferenceChoice(rows, savedRows)) return false;
    openDialog(BANK_REFERENCE_MODE.SUBMIT, rows, null);
    return true;
  };

  const closeBankReference = () => setBankReferenceDialog(null);

  const applyBankReference = ({ references, selectedIndex }) => {
    const mode = bankReferenceDialog?.mode;
    const rows = getValues(ROWS_NAME) ?? [];
    const selectedReference = cleanReference(references?.[selectedIndex]);

    rows.forEach((row, index) => {
      const isBankRow = isBankReconRow(row);
      if (!isBankRow && selectedIndex == null) return;

      const nextReference = isBankRow
        ? cleanReference(references?.[index])
        : selectedReference;
      if (cleanReference(row?.reference) === nextReference) return;

      setValue(`${ROWS_NAME}.${index}.reference`, nextReference, {
        shouldDirty: true
      });
    });

    setBankReferenceDialog(null);
    return mode;
  };

  return {
    bankReferenceDialog,
    openCopyReference,
    requestBankReference,
    applyBankReference,
    closeBankReference
  };
}
