// --- third-party packages ---
import React, { useMemo } from 'react';
import {
  BsArrowLeft,
  BsBoxSeam,
  BsCalendar3,
  BsCashStack,
  BsClockHistory,
  BsFileEarmarkText,
  BsTools
} from 'react-icons/bs';
import { useLocation, useNavigate } from 'react-router-dom';

// --- @assetManagement module ---
import { API } from '@assetManagement/api/endPoint';
import useGET from '@assetManagement/hooks/use-get.hook';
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
  MAINTENANCE_DROPDOWN_TYPE,
  NEUTRAL_TONE,
  StatusPill,
  assetRegistrationCodeOf,
  getEnumName,
  nameWithCode,
  recordTotalCost,
  sumMaintenanceCost,
  toAmount,
  toEmployeeOptions,
  workOrderToneByName
} from './AssetMaintenance.config';
import useMaintenanceEnumOptions from './useMaintenanceEnumOptions';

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

const unitTotal = (unit) =>
  hasValue(unit?.totalMaintenanceCost)
    ? toAmount(unit.totalMaintenanceCost)
    : sumMaintenanceCost(unit?.actualCost, unit?.sparePartsCost);

const UnitsTable = ({ units = [], fallbackAssetName }) => {
  const totals = units.reduce(
    (sum, unit) => ({
      estimated: sum.estimated + toAmount(unit?.estimatedCost),
      actual: sum.actual + toAmount(unit?.actualCost),
      spare: sum.spare + toAmount(unit?.sparePartsCost),
      total: sum.total + unitTotal(unit)
    }),
    { estimated: 0, actual: 0, spare: 0, total: 0 }
  );

  return (
    <div className="table-responsive">
      <table
        className="table table-bordered align-middle mb-0"
        style={{ minWidth: '70rem' }}>
        <thead className="thead-primary">
          <tr>
            <th>Asset Code / Serial</th>
            <th>Asset Name</th>
            <th>Location</th>
            <th>Allocated To</th>
            <th className="text-center">Warranty</th>
            <th className="text-end">Estimated Cost</th>
            <th className="text-end">Actual Cost</th>
            <th className="text-end">Spare Parts Cost</th>
            <th className="text-end">Total</th>
          </tr>
        </thead>
        <tbody>
          {units.length === 0 ? (
            <tr>
              <td colSpan={9} className="text-center text-muted py-3">
                No assets on this work order
              </td>
            </tr>
          ) : (
            units.map((unit, index) => (
              <tr key={unit?.id ?? index}>
                <td>
                  <span className="fw-semibold">{unit?.unitCode || '-'}</span>
                  {unit?.serialOrModelNo && (
                    <span className="text-muted ms-1">
                      ({unit.serialOrModelNo})
                    </span>
                  )}
                </td>
                <td>{unit?.assetName || fallbackAssetName || '-'}</td>
                <td>{unit?.location || '-'}</td>
                <td>
                  {unit?.employeeName ? (
                    <>
                      <div>{unit.employeeName}</div>
                      {unit?.employeeCode && (
                        <small className="text-muted">
                          {unit.employeeCode}
                        </small>
                      )}
                    </>
                  ) : (
                    <span className="text-muted">Not allocated</span>
                  )}
                </td>
                <td className="text-center">
                  {unit?.isInWarranty ? (
                    <span className="badge badge-success">Yes</span>
                  ) : (
                    <span className="badge badge-secondary">No</span>
                  )}
                </td>
                <td className="text-end text-nowrap">
                  {costOrDash(unit?.estimatedCost) || '-'}
                </td>
                <td className="text-end text-nowrap">
                  {costOrDash(unit?.actualCost) || '-'}
                </td>
                <td className="text-end text-nowrap">
                  {costOrDash(unit?.sparePartsCost) || '-'}
                </td>
                <td className="text-end fw-semibold text-nowrap">
                  {amountFormatter(unitTotal(unit))}
                </td>
              </tr>
            ))
          )}
        </tbody>
        {units.length > 0 && (
          <tfoot>
            <tr
              className="fw-semibold"
              style={{ background: 'var(--table-row-muted-bg)' }}>
              <td colSpan={5}>Total</td>
              <td className="text-end text-nowrap">
                {amountFormatter(totals.estimated)}
              </td>
              <td className="text-end text-nowrap">
                {amountFormatter(totals.actual)}
              </td>
              <td className="text-end text-nowrap">
                {amountFormatter(totals.spare)}
              </td>
              <td className="text-end text-nowrap">
                {amountFormatter(totals.total)}
              </td>
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  );
};

const AssetMaintenanceDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const rowInfo = location.state?.data ?? {};
  const maintenanceId = rowInfo?.id;

  const { hasViewPermission } = useAccessPermission();
  const canLoad = hasViewPermission && Boolean(maintenanceId);

  const { MOTHER_MENU, ACTIVE_MENU, VIEW } = BREADCRUMB_TEXT.assetMaintenance;

  const { data: savedRes, isLoading } = useGET(
    `${API.ASSET_MAINTENANCE_GET}/${maintenanceId}`,
    null,
    canLoad
  );
  const info = useMemo(
    () => ({ ...rowInfo, ...(savedRes?.data ?? {}) }),
    [rowInfo, savedRes]
  );
  const units = Array.isArray(info?.units) ? info.units : [];

  const maintenanceTypeOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.MAINTENANCE_TYPE,
    canLoad
  );
  const workOrderStatusOptions = useMaintenanceEnumOptions(
    MAINTENANCE_DROPDOWN_TYPE.WORK_ORDER_STATUS,
    canLoad
  );
  const maintenanceTypeName =
    info?.maintenanceTypeName ||
    getEnumName(maintenanceTypeOptions, info?.maintenanceType);
  const workOrderStatusName =
    info?.workOrderStatusName ||
    getEnumName(workOrderStatusOptions, info?.workOrderStatus);

  const needsEmployeeLookup =
    (info?.requestedBy && !info?.requestedByName) ||
    (info?.approvedBy && !info?.approvedByName);
  const { data: employeeRes } = useAccountingGET(
    ACCOUNTING_API.EMPLOYEE_DD,
    null,
    canLoad && Boolean(needsEmployeeLookup)
  );
  const employeeOptions = useMemo(
    () => toEmployeeOptions(employeeRes?.data),
    [employeeRes]
  );
  const employeeName = (name, id) =>
    name ||
    (id
      ? employeeOptions.find(
          (employee) => String(employee?.employeeId) === String(id)
        )?.displayLabel
      : '');

  const totalEstimated = hasValue(info?.totalEstimatedCost)
    ? toAmount(info.totalEstimatedCost)
    : units.reduce((sum, unit) => sum + toAmount(unit?.estimatedCost), 0);

  const renderBody = () => {
    if (!hasViewPermission) return <UnauthorizedError />;
    if (!maintenanceId) {
      return (
        <div className="text-center text-muted py-5">
          No maintenance record selected. Go back to the list and choose one.
        </div>
      );
    }
    if (isLoading) {
      return (
        <div className="text-center text-muted py-5">
          Loading maintenance details...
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
                  {nameWithCode(
                    info?.assetName,
                    assetRegistrationCodeOf(info)
                  ) || '-'}
                </h4>
                {maintenanceTypeName && (
                  <StatusPill tone={NEUTRAL_TONE}>
                    {maintenanceTypeName}
                  </StatusPill>
                )}
                {workOrderStatusName && (
                  <StatusPill tone={workOrderToneByName(workOrderStatusName)}>
                    {workOrderStatusName}
                  </StatusPill>
                )}
              </div>
              <div className="text-muted">{info?.assetGroupName || '-'}</div>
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
            icon={<BsBoxSeam size={20} />}
            label="Assets"
            value={info?.numberOfUnits ?? units.length}
          />
          <SummaryTile
            icon={<BsCashStack size={20} />}
            label="Estimated Cost"
            value={amountFormatter(totalEstimated)}
          />
          <SummaryTile
            icon={<BsCashStack size={20} />}
            label="Total Maintenance Cost"
            value={amountFormatter(recordTotalCost(info))}
          />
          <SummaryTile
            icon={<BsClockHistory size={20} />}
            label="Down Time"
            value={info?.downTime}
          />
          <SummaryTile
            icon={<BsCalendar3 size={20} />}
            label="Next Schedule"
            value={dateFormatter(info?.nextScheduleDate)}
          />
        </div>

        <div className="mb-3">
          <h5 className="mb-2">Assets Under Maintenance</h5>
          <UnitsTable units={units} fallbackAssetName={info?.assetName} />
        </div>

        <div className="row">
          <div className="col-lg-4 mb-3">
            <InfoCard title="Work Order">
              <PropRow label="Maintenance Type" value={maintenanceTypeName} />
              <PropRow label="Work Order Status" value={workOrderStatusName} />
              <PropRow label="Issue Reported" value={info?.issueReported} />
              <PropRow
                label="Maintenance Reason"
                value={info?.maintenanceReason}
              />
            </InfoCard>
          </div>

          <div className="col-lg-4 mb-3">
            <InfoCard title="Schedule">
              <PropRow
                label="Scheduled Date"
                value={dateFormatter(info?.scheduledDate)}
              />
              <PropRow
                label="Maintenance Date"
                value={dateFormatter(info?.maintenanceDate)}
              />
              <PropRow
                label="Completion Date"
                value={dateFormatter(info?.completionDate)}
              />
              <PropRow
                label="Next Schedule Date"
                value={dateFormatter(info?.nextScheduleDate)}
              />
              <PropRow label="Down Time" value={info?.downTime} />
            </InfoCard>
          </div>

          <div className="col-lg-4 mb-3">
            <InfoCard title="Service & Approval">
              <PropRow
                label="Supplier"
                value={nameWithCode(info?.supplierName, info?.supplierCode)}
              />
              <PropRow label="Technician" value={info?.technicianName} />
              <PropRow
                label="Requested By"
                value={employeeName(info?.requestedByName, info?.requestedBy)}
              />
              <PropRow
                label="Approved By"
                value={employeeName(info?.approvedByName, info?.approvedBy)}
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
