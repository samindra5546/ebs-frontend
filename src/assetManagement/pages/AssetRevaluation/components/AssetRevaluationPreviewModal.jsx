// --- third-party packages ---
import React from 'react';
import { Button } from 'react-bootstrap';
import { MdOutlineInfo } from 'react-icons/md';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import { dateFormatter } from '@accounting/utilities/acc_dateFormatter';

// --- local ---
import { nameWithCode } from '../../AssetDisposal/AssetDisposal.config';
import { VoucherBlock } from '../../AssetDisposal/components/AssetDisposalVoucherPreviewModal';
import { formatAmountOrDash, toAmountOrNull } from '../AssetRevaluation.config';
import getRevaluedUnitHeadings from './revaluedUnitHeadings';

const INCREASE_COLOR = '#1f9d63';
const DECREASE_COLOR = '#e04552';

const hasValue = (value) => value === 0 || Boolean(value);

const MetaItem = ({ label, value }) => (
  <div className="me-4">
    <div className="text-muted small">{label}</div>
    <strong>{hasValue(value) ? value : '-'}</strong>
  </div>
);

const SummaryTile = ({ label, value, color }) => (
  <div className="col-xl col-md-4 col-sm-6 mb-3">
    <div className="border rounded p-3 h-100">
      <div className="text-muted small">{label}</div>
      <div className="fw-bold fs-5" style={color ? { color } : undefined}>
        {value}
      </div>
    </div>
  </div>
);

const amountColor = (amount) => {
  if (amount > 0) return INCREASE_COLOR;
  if (amount < 0) return DECREASE_COLOR;
  return undefined;
};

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
  const units = preview?.units ?? [];
  const hasLines = (voucher?.lines?.length ?? 0) > 0;
  const netAmount = toAmountOrNull(preview?.netRevaluationAmount) ?? 0;
  const improvementAmount = toAmountOrNull(preview?.totalImprovementAmount);

  return (
    <CommonModal
      show={show}
      onClose={onClose}
      size="xl"
      title="Revaluation Preview"
      showCloseButton>
      {preview ? (
        <>
          <div
            className="d-flex flex-wrap align-items-start p-2 mb-3 rounded"
            style={{ background: 'var(--table-row-muted-bg)' }}>
            <MetaItem
              label="Asset"
              value={nameWithCode(preview?.assetName, preview?.assetCode)}
            />
            <MetaItem label="Asset Group" value={preview?.assetGroupName} />
            <MetaItem
              label="Revaluation Date"
              value={dateFormatter(preview?.documentDate)}
            />
            <MetaItem label="Voucher Type" value={preview?.voucherTypeLabel} />
            <MetaItem label="Posting Status" value={preview?.postingStatus} />
            {preview?.supplierName && (
              <MetaItem
                label="Supplier"
                value={nameWithCode(
                  preview?.supplierName,
                  preview?.supplierCode
                )}
              />
            )}
          </div>

          <div className="row">
            <SummaryTile
              label="Units Included"
              value={preview?.unitsIncluded ?? units.length}
            />
            <SummaryTile
              label="Total Increase"
              value={formatAmountOrDash(preview?.totalIncreaseAmount)}
              color={INCREASE_COLOR}
            />
            <SummaryTile
              label="Total Decrease"
              value={formatAmountOrDash(preview?.totalDecreaseAmount)}
              color={DECREASE_COLOR}
            />
            {improvementAmount > 0 && (
              <SummaryTile
                label="Total Improvement"
                value={formatAmountOrDash(improvementAmount)}
              />
            )}
            <SummaryTile
              label="Net Revaluation"
              value={formatAmountOrDash(netAmount)}
              color={amountColor(netAmount)}
            />
          </div>

          <div className="border rounded p-3 mb-3">
            <h5 className="mb-3">Revalued Units</h5>
            <CommonTable
              headings={getRevaluedUnitHeadings({ units })}
              data={{ data: units }}
              isLoading={false}
              page={1}
              size={units.length || 1}
              disablePagination
            />
          </div>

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
