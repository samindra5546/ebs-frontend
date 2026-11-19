// --- third-party packages ---
import { useState } from 'react';
import { Button, Table } from 'react-bootstrap';

// --- @accounting module ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import {
  BANK_REFERENCE_MODE,
  cleanReference,
  isSelectionNeeded,
  resolveTargetReferences
} from '../logic/bankReference';

const toInitialReferences = (bankRows) =>
  bankRows.reduce((acc, bankRow) => {
    acc[bankRow.index] = bankRow.reference;
    return acc;
  }, {});

export default function BankReferenceModal({
  mode,
  bankRows = [],
  targetRows = [],
  initialSelectedIndex = null,
  onApply,
  onClose
}) {
  const [references, setReferences] = useState(() =>
    toInitialReferences(bankRows)
  );
  const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex);

  const isSubmitMode = mode === BANK_REFERENCE_MODE.SUBMIT;
  const needsSelection = isSelectionNeeded({ mode, bankRows, targetRows });
  const sourceIndex = needsSelection ? selectedIndex : null;

  const isReferenceMissing = (index) => {
    if (cleanReference(references[index])) return false;
    return isSubmitMode || index === sourceIndex;
  };
  const isEveryRequiredReferenceFilled = !bankRows.some((bankRow) =>
    isReferenceMissing(bankRow.index)
  );
  const isSelectionReady = !needsSelection || sourceIndex != null;
  const canApply = isEveryRequiredReferenceFilled && isSelectionReady;

  const replacedRowNumbers = resolveTargetReferences({
    mode,
    bankRows,
    targetRows,
    references,
    selectedIndex: sourceIndex
  })
    .filter((change) => change.replaces)
    .map((change) => change.index + 1);

  const handleApply = () => {
    if (!canApply) return;
    onApply({ references, selectedIndex: sourceIndex });
  };

  const handleReferenceKeyDown = (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    handleApply();
  };

  return (
    <CommonModal
      show
      onClose={onClose}
      showCloseButton
      closeOnEscape
      title="Bank Reference"
      size="lg"
      testId="bank-reference-modal">
      <p className="mb-2">
        {isSubmitMode
          ? 'Every bank account needs a reference before the voucher is submitted.'
          : 'The selected bank reference is copied to all non-bank rows.'}
        {isSubmitMode &&
          needsSelection &&
          ' Select the one to copy to the non-bank rows that carry no bank reference.'}
      </p>

      <Table responsive bordered className="mb-2 align-middle">
        <thead className="thead-primary">
          <tr>
            <th className="text-center">Copy</th>
            <th className="text-center">Row</th>
            <th>Bank Account</th>
            <th>Sub Ledger</th>
            <th>Reference</th>
          </tr>
        </thead>
        <tbody>
          {bankRows.map((bankRow) => {
            const isEmpty = isReferenceMissing(bankRow.index);

            return (
              <tr
                key={bankRow.index}
                data-testid="bank-reference-option"
                data-row-index={bankRow.index}>
                <td className="text-center">
                  <input
                    type="radio"
                    className="form-check-input"
                    name="bank-reference-source"
                    aria-label={`Copy the reference of row ${bankRow.index + 1}`}
                    data-testid="bank-reference-select"
                    disabled={!needsSelection}
                    checked={selectedIndex === bankRow.index}
                    onChange={() => setSelectedIndex(bankRow.index)}
                  />
                </td>
                <td className="text-center">{bankRow.index + 1}</td>
                <td>
                  {bankRow.accName}
                  {bankRow.accountNo ? ` (${bankRow.accountNo})` : ''}
                </td>
                <td>{bankRow.partyName || '-'}</td>
                <td>
                  <input
                    type="text"
                    className="form-control"
                    aria-invalid={isEmpty}
                    placeholder="Reference"
                    aria-label={`Reference of row ${bankRow.index + 1}`}
                    data-testid="bank-reference-input"
                    value={references[bankRow.index] ?? ''}
                    onChange={(event) =>
                      setReferences((prev) => ({
                        ...prev,
                        [bankRow.index]: event.target.value
                      }))
                    }
                    onKeyDown={handleReferenceKeyDown}
                  />
                  {isEmpty && (
                    <div className="text-danger">Reference is required</div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </Table>

      {!isSelectionReady && (
        <div className="text-danger mb-2">
          Select which bank reference to copy.
        </div>
      )}

      {replacedRowNumbers.length > 0 && (
        <div
          className="text-warning mb-2"
          data-testid="bank-reference-replace-warning">
          {`Row ${replacedRowNumbers.join(', ')} already ${
            replacedRowNumbers.length > 1 ? 'have' : 'has'
          } a different reference. It will be replaced.`}
        </div>
      )}

      <div className="d-flex justify-content-end gap-2">
        <Button
          type="button"
          variant="danger"
          data-testid="bank-reference-cancel"
          onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="button"
          variant="success"
          data-testid="bank-reference-apply"
          disabled={!canApply}
          onClick={handleApply}>
          {isSubmitMode ? 'Apply and submit' : 'Apply'}
        </Button>
      </div>
    </CommonModal>
  );
}
