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

const VoucherBlock = ({
  voucher,
  index,
  total,
  context,
  disabled,
  pdfFileName
}) => {
  const voucherInfo = mapVoucherInfo(voucher, context);
  const narration = voucherNarration(voucher);

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails: mapVoucherPdfRows(voucher),
    voucherInfo: { ...voucherInfo, genParticular: narration }
  });

  return (
    <div className="border rounded p-3 mb-3">
      <div
        className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3 p-2 rounded"
        style={{ background: 'var(--table-row-muted-bg)' }}>
        <div>
          <div className="text-muted small">Voucher</div>
          <strong>{`${index + 1} of ${total}`}</strong>
        </div>

        <div className="d-flex gap-2">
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
  vouchers = [],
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
  const hasVouchers = vouchers.length > 0;
  const grandTotal = vouchers.reduce(
    (sum, voucher) => sum + (Number(voucher?.totalDebit) || 0),
    0
  );
  const context = { currencyCode, userName };

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      title={hasVouchers ? `${title} (${vouchers.length})` : title}
      showCloseButton>
      {hasVouchers ? (
        vouchers.map((voucher, index) => (
          <VoucherBlock
            key={voucher?.voucherNo ?? index}
            voucher={voucher}
            index={index}
            total={vouchers.length}
            context={context}
            disabled={inProgress}
            pdfFileName={pdfFileName}
          />
        ))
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
          {hasVouchers
            ? `${vouchers.length} voucher${vouchers.length > 1 ? 's' : ''} · Total ${amountFormatter(grandTotal)}${currencyCode ? ` ${currencyCode}` : ''}`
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
          {canSubmit && hasVouchers && (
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
