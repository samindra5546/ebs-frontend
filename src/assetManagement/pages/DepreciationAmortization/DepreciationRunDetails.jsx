// --- third-party packages ---
import React from 'react';
import { Spinner } from 'react-bootstrap';
import {
  BsCalendar3,
  BsCashStack,
  BsFileEarmarkText,
  BsGraphDownArrow,
  BsLayers,
  BsPercent
} from 'react-icons/bs';
import { useLocation } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { nameWithCode } from '@assetManagement/Utils/assetCommon';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import CommonTable from '@accounting/components/common/CommonTable';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';

const hasValue = (value) => value === 0 || Boolean(value);

// Depreciation per unit can be a fraction of a cent (0.00548), so amounts keep
// up to 5 decimals here instead of the usual 2 (which would show 0.01).
const formatAmount = (value) => {
  if (value === '' || value === null || value === undefined) return '-';
  const amount = Number(value);
  return Number.isNaN(amount)
    ? '-'
    : amount.toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 5
      });
};

const formatRate = (value) =>
  hasValue(value) && !Number.isNaN(Number(value))
    ? `${Number(value).toFixed(2)}%`
    : '-';

const HeaderMeta = ({ icon, label, value }) => (
  <div className="d-flex align-items-center gap-2">
    <span className="text-muted">{icon}</span>
    <div>
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{hasValue(value) ? value : '-'}</div>
    </div>
  </div>
);

const PropRow = ({ label, value }) => (
  <div className="row py-2 border-bottom align-items-center mx-0">
    <div className="col-5 ps-0 text-muted">{label}</div>
    <div className="col-7 pe-0 fw-semibold text-break">
      {hasValue(value) ? value : '-'}
    </div>
  </div>
);

const SummaryTile = ({ icon, label, value }) => (
  <div className="col-xl col-md-4 col-sm-6 mb-3">
    <div className="border rounded p-3 h-100 d-flex align-items-center gap-3">
      <span
        className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
        style={{
          width: '2.75rem',
          height: '2.75rem',
          color: 'var(--on-primary)',
          background: 'var(--primary)'
        }}>
        {icon}
      </span>
      <div style={{ minWidth: 0 }}>
        <div className="text-muted small">{label}</div>
        <div className="fw-bold fs-4 text-break">{value}</div>
      </div>
    </div>
  </div>
);

const InfoCard = ({ title, children }) => (
  <div className="border rounded p-3 h-100">
    <h5 className="mb-3">{title}</h5>
    {children}
  </div>
);

const amountHeading = (label, key) => ({
  label,
  key,
  className: 'text-end',
  render: (value) => formatAmount(value)
});

const UNIT_HEADINGS = [
  { label: 'Unit Code', key: 'unitCode', render: (value) => value || '-' },
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, line) => nameWithCode(value, line?.assetCode) || '-'
  },
  amountHeading('Opening Acc. Depreciation', 'openingAccumulatedDepreciation'),
  amountHeading('Opening Book Value', 'openingBookValue'),
  amountHeading('Depreciation Base', 'depreciationBase'),
  {
    label: 'Depreciation',
    key: 'depreciationAmount',
    className: 'text-end',
    render: (value) => (
      <span className="fw-semibold" style={{ color: '#e04552' }}>
        {formatAmount(value)}
      </span>
    )
  },
  amountHeading('Closing Acc. Depreciation', 'closingAccumulatedDepreciation'),
  amountHeading('Closing Book Value', 'closingBookValue')
];

const DepreciationRunDetails = () => {
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } =
    BREADCRUMB_TEXT.depreciationAmortization;

  const { data, isLoading } = useGET(
    `${API.DEPRECIATION_SCHEDULER_GET_BY_ID}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = data?.data ?? rowInfo;
  const lines = info?.lines ?? [];

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No depreciation run selected. Go back to the list and choose one.
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="d-flex justify-content-center py-5">
          <Spinner animation="border" />
        </div>
      );
    }

    const period = `${dateFormatter(info?.periodStart)} - ${dateFormatter(info?.periodEnd)}`;

    return (
      <>
        <div
          className="rounded border p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
          style={{ background: 'var(--table-row-muted-bg)' }}>
          <div className="d-flex align-items-center gap-3">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
              style={{
                width: '3rem',
                height: '3rem',
                background: 'var(--primary)',
                color: 'var(--on-primary)'
              }}>
              <BsGraphDownArrow size={22} />
            </span>
            <div>
              <h4 className="mb-0">
                {nameWithCode(info?.assetGroupName, info?.assetGroupCode) ||
                  '-'}
              </h4>
              <div className="text-muted">{info?.periodLabel || '-'}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4">
            <HeaderMeta icon={<BsCalendar3 />} label="Period" value={period} />
            <HeaderMeta
              icon={<BsFileEarmarkText />}
              label="Voucher No"
              value={info?.voucherDocumentNumber}
            />
          </div>
        </div>

        <div className="row">
          <SummaryTile
            icon={<BsLayers size={20} />}
            label="Assets Processed"
            value={info?.assetsProcessed ?? lines.length}
          />
          <SummaryTile
            icon={<BsPercent size={20} />}
            label="Depreciation Rate"
            value={formatRate(info?.depreciationRate)}
          />
          <SummaryTile
            icon={<BsCashStack size={20} />}
            label="Total Depreciation"
            value={formatAmount(info?.totalDepreciation)}
          />
        </div>

        <div className="row">
          <div className="col-lg-6 mb-3">
            <InfoCard title="Asset Group & Period">
              <PropRow label="Asset Group" value={info?.assetGroupName} />
              <PropRow label="Asset Group Code" value={info?.assetGroupCode} />
              <PropRow label="Period" value={info?.periodLabel} />
              <PropRow
                label="Period Start"
                value={dateFormatter(info?.periodStart)}
              />
              <PropRow
                label="Period End"
                value={dateFormatter(info?.periodEnd)}
              />
              <PropRow label="Financial Year" value={info?.financialYearName} />
            </InfoCard>
          </div>

          <div className="col-lg-6 mb-3">
            <InfoCard title="Depreciation Run">
              <PropRow label="Voucher No" value={info?.voucherDocumentNumber} />
              <PropRow
                label="Run Date/Time"
                value={formatDateWithTime12H(info?.runStartedAt)}
              />
              <PropRow
                label="Depreciation Rate"
                value={formatRate(info?.depreciationRate)}
              />
              <PropRow label="Assets Processed" value={info?.assetsProcessed} />
              <PropRow
                label="Depreciation Expense GL"
                value={nameWithCode(
                  info?.depreciationExpenseAccName,
                  info?.depreciationExpenseAccNo
                )}
              />
              <PropRow
                label="Accumulated Depreciation GL"
                value={nameWithCode(
                  info?.accumulatedDepreciationAccName,
                  info?.accumulatedDepreciationAccNo
                )}
              />
            </InfoCard>
          </div>
        </div>

        <div className="border rounded p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Depreciated Units</h5>
            <span className="text-muted small">
              {`${lines.length} unit${lines.length === 1 ? '' : 's'}`}
            </span>
          </div>
          <CommonTable
            headings={UNIT_HEADINGS}
            data={{ data: lines }}
            isLoading={false}
            page={0}
            size={0}
          />
        </div>
      </>
    );
  };

  return (
    <>
      <AccPageTitle
        motherMenu={MOTHER_MENU}
        activeMenu={ACTIVE_MENU}
        subMenus={[VIEW]}
        isBack
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header">
              <h4 className="card-title">Depreciation Run Details</h4>
            </div>

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default DepreciationRunDetails;
