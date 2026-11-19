// --- third-party packages ---
import { useState } from 'react';

// --- local ---
import {
  BANK_REFERENCE_MODE,
  cleanReference,
  isBankReconRow,
  needsBankReferenceChoice,
  resolveTargetReferences,
  toBankReferenceRows,
  toCopyTargetRows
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
      targetRows: toCopyTargetRows(rows),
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
    if (!bankReferenceDialog) return null;
    const { mode, bankRows, targetRows } = bankReferenceDialog;

    const bankChanges = bankRows
      .map((bankRow) => ({
        index: bankRow.index,
        reference: cleanReference(references?.[bankRow.index])
      }))
      .filter(
        (change, position) => change.reference !== bankRows[position].reference
      );

    const targetChanges = resolveTargetReferences({
      mode,
      bankRows,
      targetRows,
      references,
      selectedIndex
    });

    [...bankChanges, ...targetChanges].forEach((change) => {
      setValue(`${ROWS_NAME}.${change.index}.reference`, change.reference, {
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
