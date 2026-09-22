// --- third-party packages ---
import React from 'react';
import { BsFiletypePdf, BsPrinter } from 'react-icons/bs';
import { MdOutlineInfo } from 'react-icons/md';
import { Button } from 'react-bootstrap';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTooltip from '@accounting/components/common/CommonTooltip';
import InvoiceCommonDetails from '@accounting/components/invoice/InvoiceCommonDetails';
import amountFormatter from '@accounting/utils/other-text';
import transactionPDFMaker from '@accounting/components/pdf/transactionPDFMaker';

// --- local ---
import {
  buildVoucherPeriodLabel,
  mapVoucherInfo,
  mapVoucherLines,
  mapVoucherPdfInfo,
  mapVoucherPdfRows,
  sumVoucherTotalDebit
} from './DepreciationScheduler.config';

const PDF_FILE_NAME = 'Depreciation Voucher';

const VoucherMetaItem = ({ label, value }) => (
  <div className="me-4">
    <div className="text-muted small">{label}</div>
    <strong>{value || '—'}</strong>
  </div>
);

const DepreciationVoucherBlock = ({
  voucher,
  index,
  total,
  currencyCode,
  userName,
  disabled
}) => {
  const context = { currencyCode, userName };

  const { printPDFprint, printPDF, docDef } = transactionPDFMaker({
    voucherDetails: mapVoucherPdfRows(voucher),
    voucherInfo: mapVoucherPdfInfo(voucher, context)
  });

  return (
    <div className="border rounded p-3 mb-3">
      <div
        className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3 p-2 rounded"
        style={{ background: 'var(--table-row-muted-bg)' }}>
        <div className="d-flex flex-wrap align-items-start">
          <VoucherMetaItem label="Voucher" value={`${index + 1} of ${total}`} />
          <VoucherMetaItem label="Asset Group" value={voucher?.assetGroupName} />
          <VoucherMetaItem
            label="Period"
            value={buildVoucherPeriodLabel(voucher)}
          />
          <VoucherMetaItem
            label="Fiscal Year"
            value={voucher?.fiscalYearName}
          />
          <VoucherMetaItem
            label="Units Included"
            value={voucher?.unitsIncluded}
          />
          {voucher?.skippedUnits?.length > 0 && (
            <VoucherMetaItem
              label="Units Skipped"
              value={voucher.skippedUnits.length}
            />
          )}
        </div>

        <div className="d-flex gap-2">
          <CommonTooltip text={'Print'}>
            <button
              type="button"
              onClick={() => printPDFprint(docDef)}
              className={`btn btn-success shadow sharp`}
              disabled={disabled}>
              <BsPrinter className="fs-3" />
            </button>
          </CommonTooltip>

          <CommonTooltip text={'PDF'}>
            <button
              type="button"
              onClick={() => printPDF(docDef, PDF_FILE_NAME)}
              className={`btn btn-success shadow sharp`}
              disabled={disabled}>
              <BsFiletypePdf className="fs-3" />
            </button>
          </CommonTooltip>
        </div>
      </div>

      <InvoiceCommonDetails
        isReport
        genParticularValue={voucher?.narration}
        voucherInfo={mapVoucherInfo(voucher, context)}
        cModuleWiseTransactionDetails={mapVoucherLines(voucher)}
      />
    </div>
  );
};

const DepreciationVoucherPreviewModal = ({
  show,
  onClose,
  vouchers = [],
  currencyCode = '',
  userName = '',
  onConfirm,
  inProgress,
  canSubmit = true
}) => {
  const hasVouchers = vouchers?.length > 0;
  const grandTotal = sumVoucherTotalDebit(vouchers);

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      title={
        hasVouchers
          ? `Depreciation Voucher Preview (${vouchers.length})`
          : 'Depreciation Voucher Preview'
      }
      showCloseButton>
      {hasVouchers ? (
        vouchers.map((voucher, index) => (
          <DepreciationVoucherBlock
            key={`${voucher?.assetGroupId}-${voucher?.documentDate}-${index}`}
            voucher={voucher}
            index={index}
            total={vouchers.length}
            currencyCode={currencyCode}
            userName={userName}
            disabled={inProgress}
          />
        ))
      ) : (
        <div className="text-center py-5">
          <MdOutlineInfo
            size="3.5rem"
            className="mb-3"
            style={{ color: 'var(--secondary)' }}
          />
          <h4 className="fw-bold fs-28 mb-2">No Voucher Generated</h4>
          <p className="text-muted fs-22 mb-0">
            No depreciation voucher was generated for the selected asset
            group(s).
          </p>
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
            ? `${vouchers.length} voucher${vouchers.length > 1 ? 's' : ''} · Grand Total ${amountFormatter(grandTotal)}${currencyCode ? ` ${currencyCode}` : ''}`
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
              {inProgress ? 'Submitting...' : 'Submit'}
            </Button>
          )}
        </div>
      </div>
    </CommonModal>
  );
};

export default DepreciationVoucherPreviewModal;
