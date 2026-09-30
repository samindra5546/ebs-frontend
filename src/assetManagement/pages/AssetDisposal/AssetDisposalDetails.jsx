// --- third-party packages ---
import React from 'react';
import { Spinner } from 'react-bootstrap';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCalendar3,
  BsCashStack,
  BsFileEarmarkText,
  BsGraphDownArrow,
  BsGraphUpArrow,
  BsLayers
} from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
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
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { getEnumName, nameWithCode } from './AssetDisposal.config';
import useDisposalEnumOptions from './useDisposalEnumOptions';

const GAIN_TONE = { rgb: '31, 157, 99', text: '#1f9d63' };
const LOSS_TONE = { rgb: '224, 69, 82', text: '#e04552' };
const NEUTRAL_TONE = { rgb: '130, 134, 144', text: '#828690' };

const toAmount = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

const gainLossMeta = (amount) => {
  if (amount > 0) return { tone: GAIN_TONE, label: 'Gain' };
  if (amount < 0) return { tone: LOSS_TONE, label: 'Loss' };
  return { tone: NEUTRAL_TONE, label: 'Gain / Loss' };
};

const hasValue = (value) => value === 0 || Boolean(value);

const Pill = ({ tone, children }) => (
  <span
    className="d-inline-flex align-items-center gap-1 rounded-pill fw-semibold text-nowrap"
    style={{
      padding: '0.2rem 0.7rem',
      fontSize: '0.8rem',
      color: tone.text,
      backgroundColor: `rgba(${tone.rgb}, 0.12)`,
      border: `1px solid rgba(${tone.rgb}, 0.35)`
    }}>
    {children}
  </span>
);

const HeaderMeta = ({ icon, label, value }) => (
  <div className="d-flex align-items-center gap-2">
    <span className="text-muted">{icon}</span>
    <div>
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{hasValue(value) ? value : '-'}</div>
    </div>
  </div>
);

const SummaryTile = ({ icon, label, value, tone }) => (
  <div className="col-xl col-md-4 col-sm-6 mb-3">
    <div className="border rounded p-3 h-100 d-flex align-items-center gap-3">
      <span
        className="d-inline-flex align-items-center justify-content-center rounded flex-shrink-0"
        style={{
          width: '2.75rem',
          height: '2.75rem',
          color: tone ? tone.text : 'var(--on-primary)',
          background: tone ? `rgba(${tone.rgb}, 0.12)` : 'var(--primary)'
        }}>
        {icon}
      </span>
      <div style={{ minWidth: 0 }}>
        <div className="text-muted small">{label}</div>
        <div
          className="fw-bold fs-4 text-break"
          style={tone ? { color: tone.text } : undefined}>
          {value}
        </div>
      </div>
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

const InfoCard = ({ title, children }) => (
  <div className="border rounded p-3 h-100">
    <h5 className="mb-3">{title}</h5>
    {children}
  </div>
);

const unitHeadings = [
  { label: 'Unit Code', key: 'unitCode' },
  { label: 'Asset Code', key: 'assetCode' },
  {
    label: 'Total Cost',
    key: 'totalCost',
    className: 'text-end',
    render: (value) => amountFormatter(toAmount(value))
  },
  {
    label: 'Accumulated Depreciation',
    key: 'accumulatedDepreciation',
    className: 'text-end',
    render: (value) => amountFormatter(toAmount(value))
  },
  {
    label: 'Written Down Value',
    key: 'writtenDownValue',
    className: 'text-end',
    render: (value) => amountFormatter(toAmount(value))
  }
];

const AssetDisposalDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetDisposal;

  const methodOptions = useDisposalEnumOptions(
    API.ASSET_DISPOSAL_METHOD_DROPDOWN,
    hasViewPermission
  );
  const paymentTypeOptions = useDisposalEnumOptions(
    API.ASSET_SALE_PAYMENT_TYPE_DROPDOWN,
    hasViewPermission
  );

  const { data, isLoading } = useGET(
    `${API.ASSET_DISPOSAL_GET}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = data?.data ?? rowInfo;
  const units = info?.units ?? [];

  const methodName =
    info?.disposalMethodName ||
    getEnumName(methodOptions, info?.disposalMethod);
  const paymentTypeName =
    info?.paymentTypeName || getEnumName(paymentTypeOptions, info?.paymentType);
  const isSale = Boolean(paymentTypeName) || toAmount(info?.saleValue) > 0;

  const gainLoss = toAmount(info?.gainLossAmount);
  const { tone: gainLossTone, label: gainLossLabel } = gainLossMeta(gainLoss);

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No disposal selected. Go back to the list and choose one.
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
              <BsBoxSeam size={22} />
            </span>
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <h4 className="mb-0">{info?.disposalCode || '-'}</h4>
                {methodName && <Pill tone={NEUTRAL_TONE}>{methodName}</Pill>}
              </div>
              <div className="text-muted">
                {nameWithCode(info?.assetName, info?.assetRegistrationCode)}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4">
            <HeaderMeta
              icon={<BsCalendar3 />}
              label="Disposal Date"
              value={dateFormatter(info?.disposalDate)}
            />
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
            label="Units Disposed"
            value={info?.numberOfUnits ?? units.length}
          />
          <SummaryTile
            icon={<BsCashStack size={20} />}
            label="Total Cost"
            value={amountFormatter(toAmount(info?.totalCost))}
          />
          <SummaryTile
            icon={<BsGraphDownArrow size={20} />}
            label="Accumulated Depreciation"
            value={amountFormatter(
              toAmount(info?.totalAccumulatedDepreciation)
            )}
          />
          <SummaryTile
            icon={<BsBoxSeam size={20} />}
            label="Written Down Value"
            value={amountFormatter(toAmount(info?.totalWrittenDownValue))}
          />
          <SummaryTile
            icon={
              gainLoss < 0 ? (
                <BsGraphDownArrow size={20} />
              ) : (
                <BsGraphUpArrow size={20} />
              )
            }
            label={gainLossLabel}
            value={amountFormatter(Math.abs(gainLoss))}
            tone={gainLossTone}
          />
        </div>

        <div className="row">
          <div className="col-lg-6 mb-3">
            <InfoCard title="Asset">
              <PropRow label="Asset Name" value={info?.assetName} />
              <PropRow
                label="Registration Code"
                value={info?.assetRegistrationCode}
              />
              <PropRow label="Asset Group" value={info?.assetGroupName} />
              <PropRow
                label="Number of Units"
                value={info?.numberOfUnits ?? units.length}
              />
            </InfoCard>
          </div>

          <div className="col-lg-6 mb-3">
            <InfoCard title="Disposal">
              <PropRow label="Disposal Method" value={methodName} />
              {isSale && (
                <>
                  <PropRow label="Payment Type" value={paymentTypeName} />
                  <PropRow
                    label="Sale / Recovery Value"
                    value={amountFormatter(toAmount(info?.saleValue))}
                  />
                  <PropRow
                    label="Customer"
                    value={nameWithCode(info?.customerName, info?.customerCode)}
                  />
                </>
              )}
              <PropRow label="Disposal Reason" value={info?.disposalReason} />
              <PropRow
                label="Created Date"
                value={formatDateWithTime12H(info?.createdDate)}
              />
            </InfoCard>
          </div>
        </div>

        <div className="border rounded p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Disposed Units</h5>
            <span className="text-muted small">
              {`${units.length} unit${units.length === 1 ? '' : 's'}`}
            </span>
          </div>
          <CommonTable
            headings={unitHeadings}
            data={{ data: units }}
            isLoading={false}
            page={1}
            size={units.length || 1}
            disablePagination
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
      />

      <div className="row">
        <div className="col-lg-12">
          <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
              <h4 className="card-title">Asset Disposal Details</h4>
              <button
                type="button"
                className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2"
                onClick={() => navigate(-1)}>
                <BsArrowLeft size={18} /> Back to List
              </button>
            </div>

            <div className="card-body">{renderBody()}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default AssetDisposalDetails;
