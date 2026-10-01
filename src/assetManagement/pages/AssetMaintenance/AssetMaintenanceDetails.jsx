// --- third-party packages ---
import React, { useMemo } from 'react';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCalendar3,
  BsCashStack,
  BsClockHistory,
  BsFileEarmarkText,
  BsShieldCheck,
  BsTools
} from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { BREADCRUMB_TEXT } from '@assetManagement/Utils/breadcrumbText';

// --- other modules ---
import UnauthorizedError from '@/common/pages/Error/UnauthorizedError';
import { API as ACCOUNTING_API } from '@accounting/api/endpoints';
import AccPageTitle from '@accounting/components/common/AccPageTitle';
import useAccountingGET from '@accounting/hooks/use-get.hook';
import useAccessPermission from '@accounting/hooks/useAccessPermission';
import {
  dateFormatter,
  formatDateWithTime12H
} from '@accounting/utilities/acc_dateFormatter';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  NEUTRAL_TONE,
  StatusPill,
  nameWithCode,
  statusTone,
  toAmount,
  toEmployeeOptions,
  toSupplierOptions,
  workOrderTone
} from './AssetMaintenance.config';

const hasValue = (value) => value === 0 || Boolean(value);

// Records created before these costs existed carry no value for them — show
// "-" rather than a misleading 0.00.
const costOrDash = (value) =>
  value === null || value === undefined || value === ''
    ? ''
    : amountFormatter(toAmount(value));

const HeaderMeta = ({ icon, label, value }) => (
  <div className="d-flex align-items-center gap-2">
    <span className="text-muted">{icon}</span>
    <div>
      <div className="text-muted small">{label}</div>
      <div className="fw-semibold">{hasValue(value) ? value : '-'}</div>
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
        <div className="fw-bold fs-4 text-break">
          {hasValue(value) ? value : '-'}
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

const AssetMaintenanceDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // GetAll returns the same record as Get/{id}, so the list row is the source.
  const info = location.state?.data ?? {};

  const { hasViewPermission } = useAccessPermission();

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetMaintenance;

  // The record only carries ids for the vendor and the two employees; these
  // are the same cached dropdowns the form uses, only for resolving names.
  const { data: supplierRes } = useAccountingGET(
    ACCOUNTING_API.SUPPLIER_DD,
    null,
    hasViewPermission && Boolean(info?.id)
  );
  const { data: employeeRes } = useAccountingGET(
    ACCOUNTING_API.EMPLOYEE_DD,
    null,
    hasViewPermission && Boolean(info?.id)
  );

  const vendorName = useMemo(
    () =>
      toSupplierOptions(supplierRes?.data).find(
        (supplier) => String(supplier?.id) === String(info?.serviceVendor)
      )?.displayLabel,
    [supplierRes, info?.serviceVendor]
  );

  const employeeOptions = useMemo(
    () => toEmployeeOptions(employeeRes?.data),
    [employeeRes]
  );
  const employeeName = (id) =>
    id
      ? employeeOptions.find(
          (employee) => String(employee?.employeeId) === String(id)
        )?.displayLabel
      : '';

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!info?.id) {
      return (
        <div className="text-center text-muted py-5">
          No maintenance record selected. Go back to the list and choose one.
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
              <BsTools size={22} />
            </span>
            <div>
              <div className="d-flex flex-wrap align-items-center gap-2">
                <h4 className="mb-0">
                  {nameWithCode(info?.assetName, info?.assetCode) || '-'}
                </h4>
                {info?.maintenanceTypeName && (
                  <StatusPill tone={NEUTRAL_TONE}>
                    {info.maintenanceTypeName}
                  </StatusPill>
                )}
                <StatusPill tone={workOrderTone(info?.workOrderStatus)}>
                  {info?.workOrderStatusName}
                </StatusPill>
              </div>
              <div className="text-muted">{info?.assetLocation || '-'}</div>
            </div>
          </div>

          <div className="d-flex flex-wrap gap-4">
            <HeaderMeta
              icon={<BsCalendar3 />}
              label="Maintenance Date"
              value={dateFormatter(info?.maintenanceDate)}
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
            icon={<BsCashStack size={20} />}
            label="Total Maintenance Cost"
            value={amountFormatter(toAmount(info?.totalMaintenanceCost))}
          />
          <SummaryTile
            icon={<BsClockHistory size={20} />}
            label="Down Time"
            value={info?.downTime}
          />
          <SummaryTile
            icon={<BsShieldCheck size={20} />}
            label="Warranty"
            value={info?.warrantyStatusName}
          />
          <SummaryTile
            icon={<BsCalendar3 size={20} />}
            label="Next Schedule"
            value={dateFormatter(info?.nextScheduleDate)}
          />
        </div>

        <div className="row">
          <div className="col-lg-6 mb-3">
            <InfoCard title="Asset">
              <PropRow label="Asset Name" value={info?.assetName} />
              <PropRow label="Asset Code" value={info?.assetCode} />
              <PropRow label="Location" value={info?.assetLocation} />
              <PropRow
                label="Allocated To"
                value={
                  info?.assetAllocationID
                    ? nameWithCode(info?.employeeName, info?.employeeCode)
                    : 'Unallocated'
                }
              />
              <PropRow
                label="Status"
                value={
                  <StatusPill tone={statusTone(info?.status)}>
                    {info?.statusName}
                  </StatusPill>
                }
              />
            </InfoCard>
          </div>

          <div className="col-lg-6 mb-3">
            <InfoCard title="Maintenance">
              <PropRow
                label="Maintenance Type"
                value={info?.maintenanceTypeName}
              />
              <PropRow
                label="Work Order Status"
                value={info?.workOrderStatusName}
              />
              <PropRow label="Service Vendor" value={vendorName} />
              <PropRow label="Technician" value={info?.technicianName} />
              <PropRow label="Issue Reported" value={info?.issueReported} />
              <PropRow
                label="Maintenance Reason"
                value={info?.maintenanceReason}
              />
            </InfoCard>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-6 mb-3">
            <InfoCard title="Schedule & Cost">
              <PropRow
                label="Scheduled Date"
                value={dateFormatter(info?.scheduledDate)}
              />
              <PropRow
                label="Maintenance Date"
                value={dateFormatter(info?.maintenanceDate)}
              />
              <PropRow
                label="Next Schedule Date"
                value={dateFormatter(info?.nextScheduleDate)}
              />
              <PropRow
                label="Estimated Cost"
                value={costOrDash(info?.estimatedCost)}
              />
              <PropRow
                label="Actual Cost"
                value={costOrDash(info?.actualCost)}
              />
              <PropRow
                label="Spare Parts Cost"
                value={costOrDash(info?.sparePartsCost)}
              />
            </InfoCard>
          </div>

          <div className="col-lg-6 mb-3">
            <InfoCard title="Approval & Audit">
              <PropRow
                label="Requested By"
                value={employeeName(info?.requestedBy)}
              />
              <PropRow
                label="Approved By"
                value={employeeName(info?.approvedBy)}
              />
              <PropRow label="Voucher No" value={info?.voucherDocumentNumber} />
              <PropRow
                label="Created Date"
                value={formatDateWithTime12H(info?.createdDate)}
              />
              <PropRow
                label="Modified Date"
                value={formatDateWithTime12H(info?.modifiedDate)}
              />
            </InfoCard>
          </div>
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
              <h4 className="card-title">Asset Maintenance Details</h4>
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

export default AssetMaintenanceDetails;
