// --- third-party packages ---
import { useState } from 'react';
import { Button, Table } from 'react-bootstrap';

// --- @accounting module ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import { BANK_REFERENCE_MODE, cleanReference } from '../logic/bankReference';

const toInitialReferences = (bankRows) =>
  bankRows.reduce((acc, bankRow) => {
    acc[bankRow.index] = bankRow.reference;
    return acc;
  }, {});

export default function BankReferenceModal({
  mode,
  bankRows = [],
  hasOtherRows = false,
  initialSelectedIndex = null,
  onApply,
  onClose
}) {
  const [references, setReferences] = useState(() =>
    toInitialReferences(bankRows)
  );
  const [selectedIndex, setSelectedIndex] = useState(initialSelectedIndex);

  const isSubmitMode = mode === BANK_REFERENCE_MODE.SUBMIT;
  const isEveryReferenceFilled = bankRows.every(
    (bankRow) => !!cleanReference(references[bankRow.index])
  );
  const isSelectionReady = !hasOtherRows || selectedIndex != null;
  const canApply = isEveryReferenceFilled && isSelectionReady;

  const handleApply = () => {
    if (!canApply) return;
    onApply({
      references,
      selectedIndex: hasOtherRows ? selectedIndex : null
    });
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
        {hasOtherRows
          ? 'Every bank account needs a reference. Select the one to copy to all non-bank rows.'
          : 'Every bank account needs a reference.'}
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
            const isEmpty = !cleanReference(references[bankRow.index]);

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
                    disabled={!hasOtherRows}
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
                    className={`form-control ${isEmpty ? 'is-invalid' : ''}`}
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

      {isEveryReferenceFilled && !isSelectionReady && (
        <div className="text-danger mb-2">
          Select which bank reference to copy.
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
