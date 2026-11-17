// --- @accounting module ---
import {
  allowOnlyIntegerNumber,
  withoutEmptyValues
} from '@accounting/utils/commonFunc';
import { booleanOptions } from '@accounting/utils/constants';
import formatDate from '@accounting/utils/formatDate';

export const NID_MAX_LENGTH = 20;
export const NID_MIN_LENGTH = 10;
export const MOBILE_MAX_LENGTH = 15;

const parseDateOnly = (value) => {
  if (!value) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return new Date(value);

  const [, year, month, day] = match;
  return new Date(Number(year), Number(month) - 1, Number(day));
};

/** Blank form state — also the shape submitted to the Add endpoint. */
export const employeeInitialValues = {
  groupId: '',
  employeeCode: '',
  employeeName: '',
  designation: '',
  // department: '', // free text - replaced by the departmentId dropdown
  departmentId: '',
  userId: '',
  mobileNumber: '',
  emailAddress: '',
  address: '',
  nid: '',
  joiningDate: null,
  status: true,
  reconGlIds: []
};

const readReconGlMaps = (employee = {}) =>
  employee?.employeeMaps ??
  employee?.employeeReconGlMaps ??
  employee?.reconGls ??
  [];

export const mapReconGlsToOptions = (employee = {}) =>
  readReconGlMaps(employee).map((item) => ({
    label: item?.reconGlName ?? item?.name ?? '',
    value: item?.reconGlId ?? item?.id
  }));

export const mapReconGlsToRows = (employee = {}) =>
  readReconGlMaps(employee).map((item) => ({
    no: item?.reconGlNo ?? item?.code ?? '',
    name: item?.reconGlName ?? item?.name ?? ''
  }));

/** API record -> RHF values. */
export const toEmployeeFormValues = (employee = {}) => ({
  groupId: employee?.groupId?.toString() ?? '',
  employeeCode: employee?.employeeCode ?? '',
  employeeName: employee?.employeeName ?? '',
  designation: employee?.designation ?? '',
  // department: employee?.department ?? '',
  departmentId: employee?.departmentId ?? '',
  userId: employee?.userId ?? '',
  mobileNumber: employee?.mobileNumber ?? '',
  emailAddress: employee?.emailAddress ?? '',
  address: employee?.address ?? '',
  nid: employee?.nid ?? '',
  joiningDate: parseDateOnly(employee?.joiningDate),
  status: !!employee?.status,
  reconGlIds: mapReconGlsToOptions(employee)
});

export const toEmployeePayload = (data = {}) =>
  withoutEmptyValues({
    groupId: data?.groupId || null,
    employeeCode: data?.employeeCode?.trim(),
    employeeName: data?.employeeName?.trim(),
    designation: data?.designation?.trim(),
    // department: data?.department?.trim(),
    departmentId: data?.departmentId || null,
    userId: data?.userId || null,
    mobileNumber: data?.mobileNumber?.trim(),
    emailAddress: data?.emailAddress?.trim(),
    address: data?.address?.trim(),
    nid: data?.nid?.trim(),
    joiningDate: formatDate(data?.joiningDate),
    status: Boolean(data?.status),
    reconGlIds: (data?.reconGlIds ?? []).map((item) => item?.value)
  });

export const buildEmployeeColumns = ({ page, size }) => [
  {
    header: 'SL',
    accessorKey: 'sl',
    size: 50,
    cell: ({ row }) => row.index + 1 + size * (page - 1),
    enableSorting: false,
    enableGlobalFilter: false,
    enableColumnFilter: false
  },
  { header: 'Group', accessorKey: 'groupName', filterFn: 'customFilter' },
  {
    header: 'Group Code',
    accessorKey: 'groupCode',
    filterFn: 'customFilter'
  },
  {
    header: 'Employee Code',
    accessorKey: 'employeeCode',
    filterFn: 'customFilter'
  },
  {
    header: 'Employee Name',
    accessorKey: 'employeeName',
    filterFn: 'customFilter'
  },
  {
    header: 'Designation',
    accessorKey: 'designation',
    filterFn: 'customFilter'
  },
  {
    header: 'Department',
    accessorKey: 'department',
    filterFn: 'customFilter'
  },
  {
    header: 'Mobile',
    accessorKey: 'mobileNumber',
    filterFn: 'customFilter'
  },
  {
    header: 'Status',
    accessorKey: 'status',
    cell: ({ getValue }) => (getValue() ? '🟢 Active' : '🔴 Inactive'),
    meta: {
      align: 'center',
      filterType: 'select',
      filterOptions: [
        { value: '', label: '-- Select --' },
        { value: true, label: 'Active' },
        { value: false, label: 'Inactive' }
      ]
    },
    filterFn: 'selectorFilter',
    enableGlobalFilter: false
  }
];

const THIRD = 'col-12 col-sm-6 col-lg-4';

export const buildEmployeeFormSections = ({
  reconGlOptions = [],
  groupOptions = [],
  departmentOptions = [],
  userOptions = [],
  onUserChange,
  isUserSelected = false,
  onCreateGroup,
  onCreateAndEditGroup
}) => [
  {
    id: 1,
    name: 'employeeInfo',
    title: 'Employee Information',
    fields: [
      {
        label: 'Group',
        name: 'groupId',
        type: 'creatableSearchableDropdown',
        placeholder: 'Select or create a Group',
        options: groupOptions,
        onCreateOption: onCreateGroup,
        onCreateAndEdit: onCreateAndEditGroup,
        required: true,
        col: THIRD
      },
      {
        label: 'Employee Code',
        name: 'employeeCode',
        type: 'text',
        placeholder: 'Enter Employee Code',
        required: true,
        col: THIRD
      },
      {
        label: 'Employee Name',
        name: 'employeeName',
        type: 'text',
        placeholder: 'Enter Employee Name',
        required: true,
        disabled: isUserSelected,
        col: THIRD
      },
      {
        label: 'NID',
        name: 'nid',
        type: 'text',
        placeholder: 'Enter NID',
        required: true,
        onKeyPress: allowOnlyIntegerNumber,
        maxLength: NID_MAX_LENGTH,
        col: THIRD
      },
      {
        label: 'Designation',
        name: 'designation',
        type: 'text',
        placeholder: 'Enter Designation',
        col: THIRD
      },
      // {
      //   label: 'Department',
      //   name: 'department',
      //   type: 'text',
      //   placeholder: 'Enter Department',
      //   col: THIRD
      // },
      {
        label: 'Department',
        name: 'departmentId',
        type: 'searchableDropdown',
        placeholder: 'Select Department',
        options: departmentOptions,
        isClearable: true,
        col: THIRD
      },
      {
        label: 'User',
        name: 'userId',
        type: 'searchableDropdown',
        placeholder: 'Select User',
        options: userOptions,
        isClearable: true,
        optionMaxWidth: '100%',
        onChangeHandler: onUserChange,
        col: THIRD
      },
      {
        label: 'Joining Date',
        name: 'joiningDate',
        type: 'datePicker',
        max: new Date(),
        col: THIRD
      },
      {
        label: 'Status',
        name: 'status',
        type: 'status',
        col: THIRD
      },
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGlOptions,
        col: 'col-12'
      }
    ]
  },
  {
    id: 2,
    name: 'contactInfo',
    title: 'Contact Information',
    fields: [
      {
        label: 'Mobile Number',
        name: 'mobileNumber',
        type: 'text',
        placeholder: 'Enter Mobile Number',
        onKeyPress: allowOnlyIntegerNumber,
        maxLength: MOBILE_MAX_LENGTH,
        col: THIRD
      },
      {
        label: 'E-mail',
        name: 'emailAddress',
        type: 'text',
        placeholder: 'Enter E-mail',
        col: THIRD
      },
      {
        label: 'Address',
        name: 'address',
        type: 'textarea',
        placeholder: 'Enter Address',
        rows: 2,
        col: THIRD
      }
    ]
  }
];

/** Label -> record key pairs rendered by the read-only details modal. */
export const EMPLOYEE_DETAIL_ROWS = [
  { label: 'Employee Code', key: 'employeeCode' },
  { label: 'Employee Name', key: 'employeeName' },
  { label: 'NID', key: 'nid' },
  { label: 'Designation', key: 'designation' },
  { label: 'Department', key: 'department' },
  { label: 'Joining Date', key: 'joiningDate', isDate: true },
  { label: 'Status', key: 'status', isStatus: true },
  { label: 'Mobile Number', key: 'mobileNumber' },
  { label: 'E-mail', key: 'emailAddress' },
  { label: 'Address', key: 'address' }
];

/**
 * Filter panel name (= GetAll query parameter) -> EmployeeFilterDto key. The
 * export endpoint takes the same filter as a JSON body, camelCase, and its DTO
 * rejects unknown keys - so only these are sent.
 */
const EXPORT_FILTER_KEYS = {
  EmployeeCode: 'employeeCode',
  EmployeeName: 'employeeName',
  Designation: 'designation',
  DepartmentId: 'departmentId',
  EmailAddress: 'emailAddress',
  MobileNumber: 'mobileNumber',
  NID: 'nid',
  Status: 'status',
  GroupId: 'groupId'
};

/**
 * Body for Employee/GetEmployeeExportExcel: the filter panel's current values
 * plus the page the list is showing, so the download matches the table.
 * pageNumber/pageSize are required by the DTO.
 */
export const toEmployeeExportFilter = (
  searchValues = {},
  { pageNumber, pageSize } = {}
) => ({
  pageNumber,
  pageSize,
  ...Object.fromEntries(
    Object.entries(EXPORT_FILTER_KEYS).map(([filterName, dtoKey]) => [
      dtoKey,
      searchValues?.[filterName]
    ])
  )
});

/**
 * Filter panel fields — names match the GetAll query parameters.
 * `groupOptions`: Employee partner groups as `{ id, name }` (the filter's
 * searchable dropdown reads those two keys), same list Supplier / Customer
 * filter on.
 */
export const buildEmployeeSearchFields = ({
  groupOptions = [],
  departmentOptions = []
} = {}) => [
  {
    label: 'Group',
    name: 'GroupId',
    type: 'searchableDropdown',
    isSearchable: true,
    placeholder: 'Select Group',
    options: groupOptions
  },
  {
    label: 'Employee Code',
    name: 'EmployeeCode',
    type: 'text',
    placeholder: 'Enter Employee Code'
  },
  {
    label: 'Employee Name',
    name: 'EmployeeName',
    type: 'text',
    placeholder: 'Enter Employee Name'
  },
  {
    label: 'Designation',
    name: 'Designation',
    type: 'text',
    placeholder: 'Enter Designation'
  },
  {
    label: 'Department',
    name: 'DepartmentId',
    type: 'searchableDropdown',
    isSearchable: true,
    placeholder: 'Select Department',
    options: departmentOptions
  },
  {
    label: 'Email Address',
    name: 'EmailAddress',
    type: 'text',
    placeholder: 'Enter Email'
  },
  {
    label: 'Mobile Number',
    name: 'MobileNumber',
    type: 'text',
    placeholder: 'Enter Mobile Number'
  },
  {
    label: 'NID',
    name: 'NID',
    type: 'text',
    placeholder: 'Enter NID'
  },
  {
    label: 'Status',
    name: 'Status',
    type: 'status',
    options: booleanOptions(true),
    placeholder: 'Select Status'
  }
];
