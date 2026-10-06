// --- third-party packages ---
import React from 'react';
import { Button } from 'react-bootstrap';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { MdOutlineInfo } from 'react-icons/md';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import InvoiceCommonDetails from '@accounting/components/invoice/InvoiceCommonDetails';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  mapVoucherInfo,
  mapVoucherLines,
  mapVoucherPdfRows,
  voucherNarration
} from '../AssetDisposal.config';

// Disposal and maintenance each generate exactly one voucher, so this
// renders one voucher — no "1 of 1" position and no voucher count.
export const VoucherBlock = ({ voucher, context, disabled, pdfFileName }) => {
  const voucherInfo = mapVoucherInfo(voucher, context);
  const narration = voucherNarration(voucher);

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails: mapVoucherPdfRows(voucher),
    voucherInfo: { ...voucherInfo, genParticular: narration }
  });

  return (
    <div className="border rounded p-3 mb-3">
      <div
        className="d-flex justify-content-end gap-2 mb-3 p-2 rounded"
        style={{ background: 'var(--table-row-muted-bg)' }}>
        <CommonTooltip text={'Print'}>
          <button
            type="button"
            onClick={() => printPDFprint(docDef)}
            className="btn btn-success shadow sharp"
            disabled={disabled}>
            <BsPrinter className="fs-3" />
          </button>
        </CommonTooltip>
        <CommonTooltip text={'PDF'}>
          <button
            type="button"
            onClick={() => printPDF(docDef, pdfFileName)}
            className="btn btn-success shadow sharp"
            disabled={disabled}>
            <BsFiletypePdf className="fs-3" />
          </button>
        </CommonTooltip>
      </div>

      <InvoiceCommonDetails
        isReport
        genParticularValue={narration}
        voucherInfo={voucherInfo}
        cModuleWiseTransactionDetails={mapVoucherLines(voucher)}
      />
    </div>
  );
};

const AssetDisposalVoucherPreviewModal = ({
  show,
  onClose,
  voucher = null,
  currencyCode = '',
  userName = '',
  onConfirm,
  inProgress,
  canSubmit = true,
  title = 'Disposal Voucher Preview',
  pdfFileName = 'Asset Disposal Voucher',
  emptyMessage = 'No disposal voucher was generated for the selected asset.',
  confirmLabel = 'Submit'
}) => {
  const hasVoucher = Boolean(voucher);
  const context = { currencyCode, userName };

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      title={title}
      showCloseButton>
      {hasVoucher ? (
        <VoucherBlock
          voucher={voucher}
          context={context}
          disabled={inProgress}
          pdfFileName={pdfFileName}
        />
      ) : (
        <div className="text-center py-5">
          <MdOutlineInfo
            size="3.5rem"
            className="mb-3"
            style={{ color: 'var(--secondary)' }}
          />
          <h4 className="fw-bold mb-2">No Voucher Generated</h4>
          <p className="text-muted mb-0">{emptyMessage}</p>
        </div>
      )}

      <div
        className="d-flex flex-wrap justify-content-between align-items-center gap-3 py-3 border-top"
        style={{
          position: 'sticky',
          bottom: 0,
          background: 'var(--card-bg)'
        }}>
        <div className="text-muted small">
          {hasVoucher
            ? `Total ${amountFormatter(Number(voucher?.totalDebit) || 0)}${currencyCode ? ` ${currencyCode}` : ''}`
            : ''}
        </div>

        <div className="d-flex gap-3 ms-auto">
          <Button
            type="button"
            variant="danger"
            onClick={onClose}
            disabled={inProgress}>
            Cancel
          </Button>
          {canSubmit && hasVoucher && (
            <Button
              type="button"
              variant="success"
              onClick={onConfirm}
              disabled={inProgress}>
              {inProgress ? 'Submitting...' : confirmLabel}
            </Button>
          )}
        </div>
      </div>
    </CommonModal>
  );
};

export default AssetDisposalVoucherPreviewModal;
