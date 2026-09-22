// --- third-party packages ---
import React from 'react';
import { Button } from 'react-bootstrap';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import InvoiceCommonDetails from '@accounting/components/invoice/InvoiceCommonDetails';

// --- local ---
import {
  buildVoucherPeriodLabel,
  mapVoucherInfo,
  mapVoucherLines
} from './DepreciationScheduler.config';

const VoucherMetaItem = ({ label, value }) => (
  <div className="me-4">
    <div className="text-muted small">{label}</div>
    <strong>{value || '—'}</strong>
  </div>
);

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
          <div
            key={`${voucher?.assetGroupId}-${voucher?.documentDate}-${index}`}
            className="border rounded p-3 mb-3">
            <div className="d-flex flex-wrap align-items-start mb-3">
              <VoucherMetaItem
                label="Voucher"
                value={`${index + 1} of ${vouchers.length}`}
              />
              <VoucherMetaItem
                label="Asset Group"
                value={voucher?.assetGroupName}
              />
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

            <InvoiceCommonDetails
              isReport
              genParticularValue={voucher?.narration}
              voucherInfo={mapVoucherInfo(voucher, { currencyCode, userName })}
              cModuleWiseTransactionDetails={mapVoucherLines(voucher)}
            />
          </div>
        ))
      ) : (
        <div className="text-center text-muted py-5">
          No depreciation voucher was generated for the selected asset group(s).
        </div>
      )}

      <div className="d-flex justify-content-center gap-3 mb-3">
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
    </CommonModal>
  );
};

export default DepreciationVoucherPreviewModal;
