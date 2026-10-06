// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import { normalizePreviewVouchers } from '../AssetDisposal/AssetDisposal.config';

// `Type` query param of AssetMaintenance/Dropdown — mandatory on the backend.
export const MAINTENANCE_DROPDOWN_TYPE = {
  MAINTENANCE_TYPE: 1,
  WORK_ORDER_STATUS: 2,
  WARRANTY_STATUS: 3,
  STATUS: 4
};

export const WORK_ORDER_STATUS = {
  IN_PROGRESS: 1,
  COMPLETED: 2,
  CLOSED: 3
};

export const MAINTENANCE_STATUS = {
  ALLOCATED: 1,
  RETURNED: 2,
  CANCELLED: 3
};

const WORK_ORDER_TONE = {
  [WORK_ORDER_STATUS.IN_PROGRESS]: { rgb: '47, 125, 225', text: '#2f7de1' },
  [WORK_ORDER_STATUS.COMPLETED]: { rgb: '31, 157, 99', text: '#1f9d63' },
  [WORK_ORDER_STATUS.CLOSED]: { rgb: '130, 134, 144', text: '#828690' }
};

const STATUS_TONE = {
  [MAINTENANCE_STATUS.ALLOCATED]: { rgb: '31, 157, 99', text: '#1f9d63' },
  [MAINTENANCE_STATUS.RETURNED]: { rgb: '47, 125, 225', text: '#2f7de1' },
  [MAINTENANCE_STATUS.CANCELLED]: { rgb: '224, 69, 82', text: '#e04552' }
};

export const NEUTRAL_TONE = { rgb: '130, 134, 144', text: '#828690' };

export const workOrderTone = (value) =>
  WORK_ORDER_TONE[Number(value)] ?? NEUTRAL_TONE;

export const statusTone = (value) => STATUS_TONE[Number(value)] ?? NEUTRAL_TONE;

export const nameWithCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

export const getEnumName = (options = [], value) =>
  options.find((option) => String(option?.value) === String(value))?.name ?? '';

export const toAmount = (value) => {
  const num = Number(value);
  return Number.isNaN(num) ? 0 : num;
};

export const StatusPill = ({ tone, children }) => (
  <span
    className="d-inline-flex align-items-center gap-1 rounded-pill fw-semibold text-nowrap"
    style={{
      padding: '0.2rem 0.65rem',
      fontSize: '0.75rem',
      lineHeight: 1.4,
      color: tone.text,
      backgroundColor: `rgba(${tone.rgb}, 0.12)`,
      border: `1px solid rgba(${tone.rgb}, 0.35)`
    }}>
    <span
      className="rounded-circle"
      style={{
        width: '0.45rem',
        height: '0.45rem',
        flexShrink: 0,
        backgroundColor: tone.text
      }}
    />
    {children || '-'}
  </span>
);

export const getHeadings = ({
  maintenanceTypeOptions = [],
  workOrderStatusOptions = [],
  warrantyStatusOptions = [],
  statusOptions = []
}) => [
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, item) => nameWithCode(value, item?.assetCode)
  },
  { label: 'Location', key: 'assetLocation' },
  {
    // The allocated employee, carried on the GetAll row; unallocated assets
    // have none.
    label: 'Employee',
    key: 'employeeName',
    render: (value, item) => nameWithCode(value, item?.employeeCode) || '-'
  },
  {
    label: 'Maintenance Type',
    key: 'maintenanceType',
    render: (value, item) =>
      item?.maintenanceTypeName ||
      getEnumName(maintenanceTypeOptions, value) ||
      '-'
  },
  {
    label: 'Maintenance Date',
    key: 'maintenanceDate',
    className: 'text-center',
    render: (value) => formatDate(value) || '-'
  },
  {
    label: 'Next Schedule',
    key: 'nextScheduleDate',
    className: 'text-center',
    render: (value) => formatDate(value) || '-'
  },
  { label: 'Technician', key: 'technicianName' },
  {
    label: 'Total Cost',
    key: 'totalMaintenanceCost',
    className: 'text-end',
    render: (value) => amountFormatter(toAmount(value))
  },
  {
    label: 'Warranty',
    key: 'warrantyStatus',
    render: (value, item) =>
      item?.warrantyStatusName ||
      getEnumName(warrantyStatusOptions, value) ||
      '-'
  },
  {
    label: 'Work Order',
    key: 'workOrderStatus',
    className: 'text-center',
    render: (value, item) => (
      <StatusPill tone={workOrderTone(value)}>
        {item?.workOrderStatusName ||
          getEnumName(workOrderStatusOptions, value)}
      </StatusPill>
    )
  },
  {
    label: 'Status',
    key: 'status',
    className: 'text-center',
    render: (value, item) => (
      <StatusPill tone={statusTone(value)}>
        {item?.statusName || getEnumName(statusOptions, value)}
      </StatusPill>
    )
  },
  { label: 'Voucher No', key: 'voucherDocumentNumber' }
];

// Names match the AssetMaintenance/GetAll query params in swagger.
export const getSearchFields = (statusOptions = []) => [
  {
    label: 'Asset Name',
    name: 'AssetName',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Status',
    name: 'Status',
    type: 'dropdown',
    options: statusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'Select Status'
  },
  {
    label: 'Maintenance Date From',
    name: 'MaintenanceDateFrom',
    type: 'datePicker'
  },
  {
    label: 'Maintenance Date To',
    name: 'MaintenanceDateTo',
    type: 'datePicker'
  }
];

export const toIsoOrNull = (value) => {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}T00:00:00.000Z`;
};

// Backend dates come back without a zone ("2026-09-28T08:58:55.297"); read the
// calendar day only so the picker never shifts it across midnight.
export const parseDateOnly = (value) => {
  if (!value) return '';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return '';
  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
};

const toNumberOrNull = (value) => {
  if (value === '' || value === null || value === undefined) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

// Non-nullable Guid on the backend: an explicit null fails deserialization,
// so an unpicked optional one is left out of the payload instead.
const optionalGuid = (key, value) => (value ? { [key]: value } : {});

// actualCost + sparePartsCost IS the total; rounded to the 2 decimals the
// amount inputs allow so 0.1 + 0.2 never ships as 0.30000000000000004.
export const sumMaintenanceCost = (actualCost, sparePartsCost) =>
  Math.round(
    ((toNumberOrNull(actualCost) ?? 0) +
      (toNumberOrNull(sparePartsCost) ?? 0)) *
      100
  ) / 100;

// Set only at creation — AssetMaintenanceUpdateDto has none of these, so they
// are read-only on update and must not be sent to /Update.
export const COST_FIELDS = [
  'estimatedCost',
  'actualCost',
  'sparePartsCost',
  'totalMaintenanceCost'
];

export const toUpdatePayload = (payload) =>
  Object.fromEntries(
    Object.entries(payload ?? {}).filter(([key]) => !COST_FIELDS.includes(key))
  );

export const buildMaintenancePayload = (data) => ({
  assetID: data.assetID,
  assetRegistrationDetailId: data.assetRegistrationDetailId || null,
  assetLocation: data.assetLocation?.trim() || null,
  // Nullable: an unallocated asset goes to maintenance with no allocation.
  assetAllocationID: data.assetAllocationID || null,
  maintenanceType: toNumberOrNull(data.maintenanceType),
  issueReported: data.issueReported?.trim(),
  workOrderStatus: toNumberOrNull(data.workOrderStatus),
  scheduledDate: toIsoOrNull(data.scheduledDate),
  maintenanceDate: toIsoOrNull(data.maintenanceDate),
  maintenanceReason: data.maintenanceReason?.trim(),
  downTime: data.downTime?.trim(),
  serviceVendor: data.serviceVendor,
  technicianName: data.technicianName?.trim(),
  estimatedCost: toNumberOrNull(data.estimatedCost) ?? 0,
  actualCost: toNumberOrNull(data.actualCost) ?? 0,
  sparePartsCost: toNumberOrNull(data.sparePartsCost) ?? 0,
  totalMaintenanceCost: toNumberOrNull(data.totalMaintenanceCost) ?? 0,
  warrantyStatus: toNumberOrNull(data.warrantyStatus),
  nextScheduleDate: toIsoOrNull(data.nextScheduleDate),
  requestedBy: data.requestedBy,
  ...optionalGuid('approvedBy', data.approvedBy),
  status: toNumberOrNull(data.status)
});

// PrepareTransaction nests the voucher header under moduleWiseTransactionMaster;
// lift it up so the shared disposal preview mappers find transDate,
// genParticular and voucherCategoryName where they expect them.
export const normalizeMaintenanceVoucher = (data) =>
  data
    ? normalizePreviewVouchers({
        ...(data?.moduleWiseTransactionMaster ?? {}),
        ...data
      })
    : [];

// AssetInfo/GetByAssetGroup nests each asset's allocations, keyed
// `allocationId`. That id is what the maintenance record stores and sends as
// `assetAllocationID` (AssetMaintenanceAdd/UpdateDto). Entries without one are
// dropped — they cannot be sent.
export const toAllocationOptions = (items = []) =>
  (items ?? [])
    .filter((allocation) => allocation?.allocationId)
    .map((allocation) => {
      const employee = nameWithCode(
        allocation?.employeeName,
        allocation?.employeeCode
      );
      return {
        ...allocation,
        displayLabel:
          [employee, allocation?.location].filter(Boolean).join(' · ') ||
          allocation.allocationId
      };
    });

export const toSupplierOptions = (items = []) =>
  (items ?? []).map((item) => ({
    ...item,
    displayLabel: nameWithCode(item?.name, item?.code)
  }));

export const toEmployeeOptions = (items = []) =>
  (items ?? []).map((employee) => {
    const employeeId = employee?.employeeId ?? employee?.id ?? '';
    const employeeName = employee?.employeeName ?? employee?.name ?? '';
    const employeeCode = employee?.employeeCode ?? employee?.code ?? '';
    return {
      ...employee,
      employeeId,
      employeeName,
      employeeCode,
      displayLabel: nameWithCode(employeeName, employeeCode)
    };
  });
