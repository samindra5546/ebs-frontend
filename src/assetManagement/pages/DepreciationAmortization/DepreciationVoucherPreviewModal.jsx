import React from 'react';
import { Button } from 'react-bootstrap';
import CommonModal from '../../../accounting/components/common/CommonModal';
import InvoiceCommonDetails from '../../../accounting/components/invoice/InvoiceCommonDetails';

const DepreciationVoucherPreviewModal = ({
  show,
  onClose,
  rows,
  voucherInfo,
  narration,
  onConfirm,
  inProgress,
  canSubmit = true
}) => (
  <CommonModal
    show={show}
    onClose={onClose}
    size="xl"
    title="Depreciation Voucher Preview"
    showCloseButton>
    <InvoiceCommonDetails
      isReport
      genParticularValue={narration}
      voucherInfo={voucherInfo}
      cModuleWiseTransactionDetails={rows}
    />

    <div className="d-flex justify-content-center gap-3 mb-3">
      <Button
        type="button"
        variant="danger"
        onClick={onClose}
        disabled={inProgress}>
        Cancel
      </Button>
      {canSubmit && (
        <Button
          type="button"
          variant="success"
          onClick={onConfirm}
          disabled={inProgress}>
          Submit
        </Button>
      )}
    </div>
  </CommonModal>
);

export default DepreciationVoucherPreviewModal;
