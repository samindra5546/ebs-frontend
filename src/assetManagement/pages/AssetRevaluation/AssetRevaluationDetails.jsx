// --- third-party packages ---
import React from 'react';
import { Spinner } from 'react-bootstrap';
import {
  BsArrowLeft,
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

// --- local ---
import { nameWithCode } from '../AssetDisposal/AssetDisposal.config';
import { formatAmountOrDash, toAmountOrNull } from './AssetRevaluation.config';
import getRevaluedUnitHeadings from './components/revaluedUnitHeadings';
import useRevaluationEnumOptions from './useRevaluationEnumOptions';

const hasValue = (value) => value === 0 || Boolean(value);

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

const INCREASE_TONE = { rgb: '31, 157, 99', text: '#1f9d63' };
const DECREASE_TONE = { rgb: '224, 69, 82', text: '#e04552' };

const amountTone = (amount) => {
  if (amount > 0) return INCREASE_TONE;
  if (amount < 0) return DECREASE_TONE;
  return null;
};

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

const InfoCard = ({ title, children }) => (
  <div className="border rounded p-3 h-100">
    <h5 className="mb-3">{title}</h5>
    {children}
  </div>
);

const AssetRevaluationDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetRevaluation;

  const typeOptions = useRevaluationEnumOptions(
    API.ASSET_REVALUATION_TYPE_DROPDOWN,
    hasViewPermission
  );
  const basisOptions = useRevaluationEnumOptions(
    API.ASSET_VALUATION_BASIS_DROPDOWN,
    hasViewPermission
  );

  const { data, isLoading } = useGET(
    `${API.ASSET_REVALUATION_GET}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = data?.data ?? rowInfo;
  const units = info?.units ?? [];
  const netAmount = toAmountOrNull(info?.netRevaluationAmount) ?? 0;

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No revaluation selected. Go back to the list and choose one.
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
              <BsGraphUpArrow size={22} />
            </span>
            <div>
              <h4 className="mb-0">{info?.assetName || '-'}</h4>
              <div className="text-muted">
                {[info?.assetRegistrationCode, info?.assetGroupName]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4">
            <HeaderMeta
              icon={<BsCalendar3 />}
              label="Revaluation Date"
              value={dateFormatter(info?.revaluationDate)}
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
            label="Units Revalued"
            value={info?.numberOfUnits ?? units.length}
          />
          <SummaryTile
            icon={<BsGraphUpArrow size={20} />}
            label="Total Increase"
            value={formatAmountOrDash(info?.totalIncreaseAmount)}
            tone={INCREASE_TONE}
          />
          <SummaryTile
            icon={<BsGraphDownArrow size={20} />}
            label="Total Decrease"
            value={formatAmountOrDash(info?.totalDecreaseAmount)}
            tone={DECREASE_TONE}
          />
          <SummaryTile
            icon={<BsCashStack size={20} />}
            label="Net Revaluation"
            value={formatAmountOrDash(netAmount)}
            tone={amountTone(netAmount)}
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
            <InfoCard title="Revaluation">
              <PropRow label="Voucher No" value={info?.voucherDocumentNumber} />
              <PropRow
                label="Supplier"
                value={nameWithCode(info?.supplierName, info?.supplierCode)}
              />
              <PropRow label="Revalued By" value={info?.revaluedByName} />
              <PropRow
                label="Revaluation Reason"
                value={info?.revaluationReason}
              />
              <PropRow
                label="Created Date"
                value={formatDateWithTime12H(info?.createdDate)}
              />
            </InfoCard>
          </div>
        </div>

        <div className="border rounded p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="mb-0">Revalued Units</h5>
            <span className="text-muted small">
              {`${units.length} unit${units.length === 1 ? '' : 's'}`}
            </span>
          </div>
          <CommonTable
            headings={getRevaluedUnitHeadings({
              units,
              typeOptions,
              basisOptions
            })}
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
              <h4 className="card-title">Asset Revaluation Details</h4>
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

export default AssetRevaluationDetails;
