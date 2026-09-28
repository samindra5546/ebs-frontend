// --- other modules ---
import formatDate from '@accounting/utils/formatDate';

export const ALLOCATION_STATUS = {
  ALLOCATED: 1,
  RETURNED: 2,
  CANCELLED: 3
};

const STATUS_TONE = {
  [ALLOCATION_STATUS.ALLOCATED]: { rgb: '31, 157, 99', text: '#1f9d63' },
  [ALLOCATION_STATUS.RETURNED]: { rgb: '47, 125, 225', text: '#2f7de1' },
  [ALLOCATION_STATUS.CANCELLED]: { rgb: '224, 69, 82', text: '#e04552' }
};

const DEFAULT_TONE = { rgb: '130, 134, 144', text: '#828690' };

export const nameWithCode = (name, code) =>
  name && code ? `${name} (${code})` : name || code || '';

const STATUS_BY_NAME = {
  allocated: ALLOCATION_STATUS.ALLOCATED,
  returned: ALLOCATION_STATUS.RETURNED,
  cancelled: ALLOCATION_STATUS.CANCELLED,
  canceled: ALLOCATION_STATUS.CANCELLED
};

const normalizeName = (name) => String(name ?? '').trim().toLowerCase();

export const resolveStatusValue = (statusOptions = [], value, name) => {
  if (value !== null && value !== undefined && value !== '') {
    const numeric = Number(value);
    if (!Number.isNaN(numeric)) return numeric;
  }
  const lookupName = normalizeName(name || value);
  if (!lookupName) return null;
  const option = statusOptions.find(
    (item) => normalizeName(item?.name) === lookupName
  );
  return option ? Number(option.value) : (STATUS_BY_NAME[lookupName] ?? null);
};

export const getStatusName = (statusOptions = [], value) =>
  statusOptions.find((option) => String(option?.value) === String(value))
    ?.name ?? '';

export const renderStatusBadge = (statusOptions, value, fallbackName) => {
  const statusValue = resolveStatusValue(statusOptions, value, fallbackName);
  const label =
    fallbackName ||
    getStatusName(statusOptions, statusValue) ||
    (typeof value === 'string' ? value : '') ||
    '-';
  const tone = STATUS_TONE[statusValue] ?? DEFAULT_TONE;
  return (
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
      {label}
    </span>
  );
};

export const getHeadings = (statusOptions = []) => [
  {
    label: 'Employee',
    key: 'employeeName',
    render: (value, item) => nameWithCode(value, item?.employeeCode)
  },
  {
    label: 'Asset',
    key: 'assetName',
    render: (value, item) => nameWithCode(value, item?.registeredAssetCode)
  },
  { label: 'Location', key: 'location' },
  {
    label: 'Allocation Start',
    key: 'assetAllocationStart',
    className: 'text-center',
    render: (value) => formatDate(value)
  },
  {
    label: 'Allocation End',
    key: 'assetAllocationEnd',
    className: 'text-center',
    render: (value) => formatDate(value) || '-'
  },
  {
    label: 'Status',
    key: 'status',
    className: 'text-center',
    render: (value, item) =>
      renderStatusBadge(
        statusOptions,
        value ?? item?.statusId,
        item?.statusName
      )
  }
];

export const getSearchFields = (statusOptions = []) => [
  {
    label: 'Employee Name',
    name: 'EmployeeName',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Asset Name',
    name: 'AssetName',
    type: 'text',
    placeholder: 'Search'
  },
  {
    label: 'Location',
    name: 'Location',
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
  }
];
