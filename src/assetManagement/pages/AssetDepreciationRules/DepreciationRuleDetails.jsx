// --- third-party packages ---
import React, { useMemo } from 'react';
import {
  BsArrowLeft,
  BsCalculator,
  BsCalendar3,
  BsJournalText,
  BsListCheck
} from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { formatAccount, toGlRows } from './depreciationRule.config';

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

const InfoCard = ({ icon, title, children }) => (
  <div className="border rounded p-3 h-100">
    <div className="d-flex align-items-center gap-2 mb-3">
      <span className="text-muted">{icon}</span>
      <h5 className="mb-0">{title}</h5>
    </div>
    {children}
  </div>
);

const DepreciationRuleDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const rowInfo = location.state?.data ?? {};
  const id = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } =
    BREADCRUMB_TEXT.depreciationRuleManagement;

  const { data: ruleRes } = useGET(
    `${API.DEPRECIATION_RULE_GET}/${id}`,
    null,
    Boolean(id) && hasViewPermission
  );
  const info = useMemo(
    () => ({ ...rowInfo, ...(ruleRes?.data ?? {}) }),
    [rowInfo, ruleRes]
  );

  const { data: methodRes } = useGET(
    API.DEPRECIATION_METHOD_DROPDOWN,
    null,
    hasViewPermission
  );

  const { data: assetGroupRes, isLoading: assetGroupLoading } = useGET(
    `${API.ASSET_GROUP_GET}/${info?.assetGroupId}`,
    null,
    Boolean(info?.assetGroupId) && hasViewPermission
  );
  const groupDetail = useMemo(() => assetGroupRes?.data ?? {}, [assetGroupRes]);
  const glRows = useMemo(() => toGlRows(groupDetail), [groupDetail]);

  const formula = useMemo(
    () =>
      (methodRes?.data ?? []).find(
        (item) => String(item?.id) === String(info?.depreciationMethodId)
      )?.formula ?? '',
    [methodRes, info?.depreciationMethodId]
  );

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!id) {
      return (
        <div className="text-center text-muted py-5">
          No depreciation rule selected. Go back to the list and choose one.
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
              <BsListCheck size={22} />
            </span>
            <div>
              <h4 className="mb-0">{info?.ruleName || '-'}</h4>
              <div className="text-muted">{info?.ruleCode || '-'}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4">
            <HeaderMeta
              icon={<BsCalendar3 />}
              label="Financial Year"
              value={info?.financialYearName}
            />
            <HeaderMeta
              icon={<BsCalculator />}
              label="Method"
              value={info?.depreciationMethodName}
            />
          </div>
        </div>

        <div className="row">
          <div className="col-lg-6 mb-3">
            <InfoCard icon={<BsListCheck />} title="Rule Details">
              <PropRow label="Rule ID" value={info?.ruleCode} />
              <PropRow label="Rule Name" value={info?.ruleName} />
              <PropRow
                label="Asset Group"
                value={formatAccount(
                  info?.assetGroupName ?? groupDetail?.assetGroupName,
                  groupDetail?.assetGroupCode
                )}
              />
              <PropRow label="Financial Year" value={info?.financialYearName} />
            </InfoCard>
          </div>

          <div className="col-lg-6 mb-3">
            <InfoCard icon={<BsCalculator />} title="Depreciation Method">
              <PropRow label="Method" value={info?.depreciationMethodName} />
              <PropRow
                label="Depreciation Rate (in %)"
                value={
                  hasValue(info?.depreciationRate)
                    ? amountFormatter(info.depreciationRate)
                    : info?.depreciationRate
                }
              />
              <PropRow label="Calculation Formula" value={formula} />
            </InfoCard>
          </div>
        </div>

        <InfoCard icon={<BsJournalText />} title="Accounting Settings">
          {assetGroupLoading ? (
            <div className="text-muted py-2">Loading GL accounts...</div>
          ) : (
            <div className="row">
              {glRows.map(({ label, value }) => (
                <div className="col-lg-6" key={label}>
                  <PropRow label={label} value={value} />
                </div>
              ))}
            </div>
          )}
        </InfoCard>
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
              <h4 className="card-title">Asset Depreciation Rule Details</h4>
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

export default DepreciationRuleDetails;
