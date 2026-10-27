// --- @assetManagement module ---
import StatusPill from '@assetManagement/components/StatusPill';
import {
  NEUTRAL_TONE,
  TONE,
  enumNameIncludes,
  getEnumName,
  hasValue,
  nameWithCode,
  normalizeText,
  parseDateOnly,
  sumAmounts,
  toAmount,
  toIsoOrNull,
  toNumberOrNull,
  toneByName
} from '@assetManagement/Utils/assetCommon';

// --- other modules ---
import formatDate from '@accounting/utils/formatDate';
import amountFormatter from '@accounting/utils/other-text';

// --- local ---
import {
  normalizePreviewVouchers,
  toUnitOptions
} from '../AssetDisposal/AssetDisposal.config';

// Keys for useMaintenanceEnumOptions; only the first two have an endpoint.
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

export {
  NEUTRAL_TONE,
  StatusPill,
  getEnumName,
  nameWithCode,
  parseDateOnly,
  toAmount,
  toIsoOrNull
};

const WORK_ORDER_TONE = {
  [WORK_ORDER_STATUS.IN_PROGRESS]: TONE.INFO,
  [WORK_ORDER_STATUS.COMPLETED]: TONE.SUCCESS,
  [WORK_ORDER_STATUS.CLOSED]: TONE.NEUTRAL
};

const STATUS_TONE = {
  [MAINTENANCE_STATUS.ALLOCATED]: TONE.SUCCESS,
  [MAINTENANCE_STATUS.RETURNED]: TONE.INFO,
  [MAINTENANCE_STATUS.CANCELLED]: TONE.DANGER
};

export const workOrderTone = (value) =>
  WORK_ORDER_TONE[Number(value)] ?? NEUTRAL_TONE;

export const statusTone = (value) => STATUS_TONE[Number(value)] ?? NEUTRAL_TONE;

export const workOrderToneByName = (name) => toneByName(name);

export const assetRegistrationCodeOf = (item) =>
  item?.assetRegistrationCode ?? item?.assetCode ?? '';

export const isCompletedWorkOrder = (options = [], value) =>
  enumNameIncludes(options, value, 'complet');

export const MAINTENANCE_LIST_PATH = '/asset-maintenance';

// A completed or cancelled work order is closed for editing.
export const isWorkOrderEditable = (options = [], item = {}) => {
  if (typeof item?.isEditable === 'boolean') return item.isEditable;
  const name =
    item?.workOrderStatusName || getEnumName(options, item?.workOrderStatus);
  const normalized = normalizeText(name);
  return !normalized.includes('complet') && !normalized.includes('cancel');
};

const unitsOf = (item) => (Array.isArray(item?.units) ? item.units : []);

// GetAll's per-record total, or the units' totals when only those are sent.
export const recordTotalCost = (item) => {
  if (hasValue(item?.totalMaintenanceCost)) {
    return toAmount(item.totalMaintenanceCost);
  }
  return unitsOf(item).reduce(
    (sum, unit) => sum + toAmount(unit?.totalMaintenanceCost),
    0
  );
};

const unitCountOf = (item) => {
  if (hasValue(item?.unitCount)) return item.unitCount;
  if (hasValue(item?.totalUnits)) return item.totalUnits;
  const units = unitsOf(item);
  return units.length || '';
};

export const getHeadings = ({
  maintenanceTypeOptions = [],
  workOrderStatusOptions = []
}) => [
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, item) =>
      nameWithCode(value, assetRegistrationCodeOf(item)) || '-'
  },
  {
    label: 'Units',
    key: 'unitCount',
    className: 'text-center',
    render: (_value, item) => unitCountOf(item) || '-'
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
  {
    label: 'Supplier',
    key: 'supplierName',
    render: (value, item) => nameWithCode(value, item?.supplierCode) || '-'
  },
  {
    label: 'Technician',
    key: 'technicianName',
    render: (value) => value || '-'
  },
  {
    label: 'Total Cost',
    key: 'totalMaintenanceCost',
    className: 'text-end',
    render: (_value, item) => amountFormatter(recordTotalCost(item))
  },
  {
    label: 'Work Order Status',
    key: 'workOrderStatus',
    className: 'text-center',
    render: (value, item) => {
      const name =
        item?.workOrderStatusName || getEnumName(workOrderStatusOptions, value);
      return <StatusPill tone={workOrderToneByName(name)}>{name}</StatusPill>;
    }
  },
  {
    label: 'Voucher No',
    key: 'voucherDocumentNumber',
    render: (value) => value || '-'
  }
];

// Names match the AssetMaintenance/GetAll query params in swagger.
export const getSearchFields = ({
  maintenanceTypeOptions = [],
  workOrderStatusOptions = []
}) => [
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Work order, asset or technician'
  },
  {
    label: 'Maintenance Type',
    name: 'MaintenanceType',
    type: 'dropdown',
    options: maintenanceTypeOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'All Types'
  },
  {
    label: 'Work Order Status',
    name: 'WorkOrderStatus',
    type: 'dropdown',
    options: workOrderStatusOptions,
    dataLabel: 'name',
    dataValue: 'value',
    placeholder: 'All Statuses'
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

export const sumMaintenanceCost = (actualCost, sparePartsCost) =>
  sumAmounts(actualCost, sparePartsCost);

// Create only carries an estimate; once updating, the total is actual + spare.
export const lineTotal = (row, isUpdate) =>
  isUpdate
    ? sumMaintenanceCost(row?.actualCost, row?.sparePartsCost)
    : (toNumberOrNull(row?.estimatedCost) ?? 0);

// Saved amounts arrive as "1000.00000"; the inputs hold plain strings.
const savedAmount = (value) => (hasValue(value) ? String(toAmount(value)) : '');

const warrantyOf = (item) =>
  Boolean(item?.isWarranty ?? item?.isInWarranty ?? item?.isWarrenty);

export const toMaintenanceUnitOptions = (items = []) =>
  toUnitOptions(items).map((option, index) => ({
    ...option,
    allocatedTo:
      items?.[index]?.employeeName ?? items?.[index]?.allocatedTo ?? '',
    employeeCode: items?.[index]?.employeeCode ?? '',
    isWarranty: warrantyOf(items?.[index])
  }));

export const buildUnitLine = (option) => ({
  id: '',
  assetRegistrationDetailId: option?.value,
  unitCode: option?.unitCode || option?.label || '',
  serialOrModelNo: option?.serialOrModelNo ?? '',
  assetName: option?.assetName ?? '',
  location: option?.location ?? '',
  allocatedTo: option?.allocatedTo ?? '',
  employeeCode: option?.employeeCode ?? '',
  isWarranty: Boolean(option?.isWarranty),
  estimatedCost: '',
  actualCost: '',
  sparePartsCost: ''
});

const fromSavedUnit = (unit = {}) => ({
  id: unit?.id ?? '',
  assetRegistrationDetailId: unit?.assetRegistrationDetailId ?? '',
  unitCode: unit?.unitCode ?? unit?.assetCode ?? '',
  serialOrModelNo: unit?.serialOrModelNo ?? '',
  assetName: unit?.assetName ?? '',
  location: unit?.location ?? unit?.assetLocation ?? '',
  allocatedTo: unit?.employeeName ?? unit?.allocatedTo ?? '',
  employeeCode: unit?.employeeCode ?? '',
  isWarranty: warrantyOf(unit),
  estimatedCost: savedAmount(unit?.estimatedCost),
  actualCost: savedAmount(unit?.actualCost),
  sparePartsCost: savedAmount(unit?.sparePartsCost)
});

export const buildDefaultValues = () => ({
  assetGroupId: '',
  assetRegistrationId: '',
  units: [],
  maintenanceType: '',
  workOrderStatus: '',
  issueReported: '',
  maintenanceReason: '',
  downTime: '',
  scheduledDate: '',
  maintenanceDate: new Date(),
  completionDate: '',
  nextScheduleDate: '',
  supplierId: '',
  technicianName: '',
  requestedBy: '',
  approvedBy: ''
});

export const buildEditValues = (info = {}) => ({
  ...buildDefaultValues(),
  assetGroupId: info?.assetGroupId ?? '',
  assetRegistrationId: info?.assetRegistrationId ?? info?.assetID ?? '',
  units: unitsOf(info).map(fromSavedUnit),
  maintenanceType: info?.maintenanceType ?? '',
  workOrderStatus: info?.workOrderStatus ?? '',
  issueReported: info?.issueReported ?? '',
  maintenanceReason: info?.maintenanceReason ?? '',
  downTime: info?.downTime ?? '',
  scheduledDate: parseDateOnly(info?.scheduledDate),
  maintenanceDate: parseDateOnly(info?.maintenanceDate),
  completionDate: parseDateOnly(info?.completionDate),
  nextScheduleDate: parseDateOnly(info?.nextScheduleDate),
  supplierId: info?.supplierId ?? '',
  technicianName: info?.technicianName ?? '',
  requestedBy: info?.requestedBy ?? '',
  approvedBy: info?.approvedBy ?? ''
});

const buildHeaderPayload = (data) => ({
  maintenanceType: toNumberOrNull(data.maintenanceType),
  workOrderStatus: toNumberOrNull(data.workOrderStatus),
  issueReported: data.issueReported?.trim(),
  maintenanceReason: data.maintenanceReason?.trim(),
  downTime: data.downTime?.trim() || null,
  scheduledDate: toIsoOrNull(data.scheduledDate),
  maintenanceDate: toIsoOrNull(data.maintenanceDate),
  nextScheduleDate: toIsoOrNull(data.nextScheduleDate),
  supplierId: data.supplierId,
  technicianName: data.technicianName?.trim() || null,
  requestedBy: data.requestedBy,
  approvedBy: data.approvedBy || null
});

// AssetMaintenanceAddDto: estimate only, per unit.
export const buildAddPayload = (data) => ({
  ...buildHeaderPayload(data),
  assetRegistrationId: data.assetRegistrationId,
  units: (data.units ?? []).map((unit) => ({
    assetRegistrationDetailId: unit.assetRegistrationDetailId,
    estimatedCost: toNumberOrNull(unit.estimatedCost) ?? 0
  }))
});

// AssetMaintenanceUpdateDto: units are the saved lines, keyed by their own id.
export const buildUpdatePayload = (data, id, isCompleted = false) => ({
  ...buildHeaderPayload(data),
  id,
  completionDate: toIsoOrNull(data.completionDate),
  units: (data.units ?? []).map((unit) => {
    const line = {
      id: unit.id,
      estimatedCost: toNumberOrNull(unit.estimatedCost) ?? 0
    };
    if (!isCompleted) return line;
    const actualCost = toNumberOrNull(unit.actualCost) ?? 0;
    const sparePartsCost = toNumberOrNull(unit.sparePartsCost) ?? 0;
    return {
      ...line,
      actualCost,
      sparePartsCost,
      totalMaintenanceCost: sumMaintenanceCost(actualCost, sparePartsCost)
    };
  })
});

// The voucher header may come nested under moduleWiseTransactionMaster; lift
// it up so the shared disposal preview mappers find transDate, genParticular
// and voucherCategoryName where they expect them.
export const normalizeMaintenanceVoucher = (data) =>
  data
    ? normalizePreviewVouchers({
        ...(data?.moduleWiseTransactionMaster ?? {}),
        ...data
      })
    : [];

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
