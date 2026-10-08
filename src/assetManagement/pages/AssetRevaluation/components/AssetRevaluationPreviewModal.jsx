// --- third-party packages ---
import React from 'react';
import { Button } from 'react-bootstrap';
import { MdOutlineInfo } from 'react-icons/md';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';

// --- local ---
import { VoucherBlock } from '../../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import { toAmountOrNull } from '../AssetRevaluation.config';

const AssetRevaluationPreviewModal = ({
  show,
  onClose,
  preview = null,
  voucher = null,
  currencyCode = '',
  userName = '',
  onConfirm,
  inProgress,
  canSubmit = true
}) => {
  const hasLines = (voucher?.lines?.length ?? 0) > 0;
  const netAmount = toAmountOrNull(preview?.netRevaluationAmount) ?? 0;

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      title="Revaluation Preview"
      showCloseButton>
      {preview ? (
        <>
          {hasLines ? (
            <VoucherBlock
              voucher={voucher}
              context={{ currencyCode, userName }}
              disabled={inProgress}
              pdfFileName="Asset Revaluation Voucher"
            />
          ) : (
            <div
              className="d-flex align-items-start gap-2 rounded border p-3 mb-3"
              style={{ background: 'var(--table-row-muted-bg)' }}>
              <MdOutlineInfo
                size="1.5rem"
                className="flex-shrink-0"
                style={{ color: 'var(--secondary)' }}
              />
              <span>
                No journal lines were generated for this revaluation
                {netAmount === 0 ? ' (net revaluation amount is 0)' : ''}.
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-5">
          <MdOutlineInfo
            size="3.5rem"
            className="mb-3"
            style={{ color: 'var(--secondary)' }}
          />
          <h4 className="fw-bold mb-2">No Preview Available</h4>
          <p className="text-muted mb-0">
            The revaluation preview could not be generated.
          </p>
        </div>
      )}

      <div
        className="d-flex flex-wrap justify-content-end align-items-center gap-3 py-3 border-top"
        style={{
          position: 'sticky',
          bottom: 0,
          background: 'var(--card-bg)'
        }}>
        <Button
          type="button"
          variant="danger"
          onClick={onClose}
          disabled={inProgress}>
          Cancel
        </Button>
        {canSubmit && preview && (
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

export default AssetRevaluationPreviewModal;
