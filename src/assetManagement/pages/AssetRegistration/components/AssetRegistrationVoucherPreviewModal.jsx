import React from 'react';
import { Button } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import CommonModal from '../../../../accounting/components/common/CommonModal';
import CommonTooltip from '../../../../accounting/components/common/CommonTooltip';
import InvoiceCommonDetails from '../../../../accounting/components/invoice/InvoiceCommonDetails';

const AssetRegistrationVoucherPreviewModal = ({
  show,
  onClose,
  rows,
  voucherInfo,
  narration,
  onExport,
  onConfirm,
  inProgress
}) => (
  <CommonModal
    show={show}
    onClose={onClose}
    size="xl"
    title="Voucher Preview"
    showCloseButton>
    <div className="d-flex justify-content-end mb-3 gap-3">
      <CommonTooltip text={'Print'}>
        <button
          type="button"
          onClick={() => onExport(true)}
          className={`btn btn-success shadow sharp`}
          disabled={inProgress}>
          <BsPrinter className="fs-3" />
        </button>
      </CommonTooltip>

      <CommonTooltip text={'PDF'}>
        <button
          type="button"
          onClick={() => onExport(false)}
          className={`btn btn-success shadow sharp`}
          disabled={inProgress}>
          <BsFiletypePdf className="fs-3" />
        </button>
      </CommonTooltip>
    </div>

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
      <Button
        type="button"
        variant="success"
        onClick={onConfirm}
        disabled={inProgress}>
        Submit
      </Button>
    </div>
  </CommonModal>
);

export default AssetRegistrationVoucherPreviewModal;
