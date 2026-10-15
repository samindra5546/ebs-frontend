// --- third-party packages ---
import React from 'react';
import { Spinner } from 'react-bootstrap';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';

// --- other modules ---
import CommonModal from '@accounting/components/common/CommonModal';
import CommonTable from '@accounting/components/common/CommonTable';
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

const toNumber = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const money = (value) => amountFormatter(toNumber(value));

const hasValue = (value) => value === 0 || Boolean(value);

const PropRow = ({ label, value }) => (
  <div className="row py-2 border-bottom align-items-center mx-0">
    <div className="col-5 ps-0 text-muted">{label}</div>
    <div className="col-7 pe-0 fw-semibold text-break">
      {hasValue(value) ? value : '-'}
    </div>
  </div>
);

const unitHeadings = [
  { label: 'Asset ID', key: 'unitCode', render: (value) => value || '-' },
  {
    label: 'Installation',
    key: 'installationCost',
    className: 'text-end',
    render: (value) => money(value)
  },
  {
    label: 'Carrying',
    key: 'carryingCost',
    className: 'text-end',
    render: (value) => money(value)
  },
  {
    label: 'Other',
    key: 'otherCost',
    className: 'text-end',
    render: (value) => money(value)
  },
  {
    label: 'Total',
    key: 'totalCost',
    className: 'text-end',
    render: (value) => <span className="fw-semibold">{money(value)}</span>
  },
  { label: 'Location', key: 'location', render: (value) => value || '-' },
  {
    label: 'Remarks',
    key: 'remarks',
    render: (value) => (
      <div style={{ whiteSpace: 'normal', minWidth: '10rem' }}>
        {value?.trim() || '-'}
      </div>
    )
  }
];

const OtherCostEntryModal = ({ entryId, onClose }) => {
  const { data, isLoading } = useGET(
    `${API.ASSET_OTHER_COST_GET}/${entryId}`,
    null,
    Boolean(entryId)
  );
  const entry = data?.data ?? {};
  const units = entry?.units ?? [];

  const renderBody = () => {
    if (isLoading) {
      return (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" />
        </div>
      );
    }

    return (
      <>
        <div
          className="rounded border p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ background: 'var(--table-row-muted-bg)' }}>
          <div>
            <h5 className="mb-0">{entry?.assetName || '-'}</h5>
            <small className="text-muted">
              {[entry?.assetCode, entry?.assetGroupName]
                .filter(Boolean)
                .join(' · ') || '-'}
            </small>
          </div>
          <div className="text-end">
            <div className="text-muted small">Total Cost</div>
            <div className="fw-bold fs-4">{money(entry?.totalCost)}</div>
          </div>
        </div>

        <div className="row mb-3">
          <div className="col-lg-6">
            <PropRow
              label="Transaction Date"
              value={formatDate(entry?.transDate)}
            />
            <PropRow
              label="Voucher No"
              value={entry?.voucherDocumentNumber || entry?.transactionMasterNo}
            />
            <PropRow label="Remarks" value={entry?.remarks} />
            <PropRow
              label="Created By"
              value={[entry?.createdByName, formatDate(entry?.createdDate)]
                .filter(Boolean)
                .join(' · ')}
            />
          </div>
          <div className="col-lg-6">
            <PropRow
              label={`Installation (${money(entry?.totalInstallationCost)})`}
              value={entry?.installationGlNameAndCode}
            />
            <PropRow
              label={`Carrying (${money(entry?.totalCarryingCost)})`}
              value={entry?.carryingGlNameAndCode}
            />
            <PropRow
              label={`Other (${money(entry?.totalOtherCost)})`}
              value={entry?.otherCostGlNameAndCode}
            />
          </div>
        </div>

        <h5 className="mb-3">Units ({units.length})</h5>
        <CommonTable
          headings={unitHeadings}
          data={units}
          isLoading={false}
          page={1}
          size={units.length || 1}
          disablePagination
        />
      </>
    );
  };

  return (
    <CommonModal
      show={Boolean(entryId)}
      onClose={onClose}
      size="xl"
      showCloseButton
      closeOnEscape
      title="Additional Cost Entry">
      {renderBody()}
    </CommonModal>
  );
};

export default OtherCostEntryModal;
