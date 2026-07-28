import { withoutEmptyValues } from '@accounting/utils/commonFunc';
import { booleanOptions } from '@accounting/utils/constants';

/** Blank form state — also the shape submitted to the Add endpoint. */
export const employeeInitialValues = {
  employeeCode: '',
  employeeName: '',
  designation: '',
  department: '',
  mobileNumber: '',
  emailAddress: '',
  address: '',
  nid: '',
  joiningDate: null,
  status: true,
  reconGlIds: []
};

/**
 * The Recon GL map comes back under a different key depending on which endpoint
 * served it (list row vs. Get-by-id), so read whichever one is present instead
 * of hard-coding a single guess.
 */
const readReconGlMaps = (employee = {}) =>
  employee?.employeeMaps ??
  employee?.employeeReconGlMaps ??
  employee?.reconGls ??
  [];

/** Recon GL map records -> react-multi-select `{ label, value }` options. */
export const mapReconGlsToOptions = (employee = {}) =>
  readReconGlMaps(employee).map((item) => ({
    label: item?.reconGlName ?? item?.name ?? '',
    value: item?.reconGlId ?? item?.id
  }));

/** Recon GL map records -> rows for the read-only details table. */
export const mapReconGlsToRows = (employee = {}) =>
  readReconGlMaps(employee).map((item) => ({
    no: item?.reconGlNo ?? item?.code ?? '',
    name: item?.reconGlName ?? item?.name ?? ''
  }));

/** API record -> RHF values. */
export const toEmployeeFormValues = (employee = {}) => ({
  employeeCode: employee?.employeeCode ?? '',
  employeeName: employee?.employeeName ?? '',
  designation: employee?.designation ?? '',
  department: employee?.department ?? '',
  mobileNumber: employee?.mobileNumber ?? '',
  emailAddress: employee?.emailAddress ?? '',
  address: employee?.address ?? '',
  nid: employee?.nid ?? '',
  joiningDate: employee?.joiningDate ?? null,
  status: !!employee?.status,
  reconGlIds: mapReconGlsToOptions(employee)
});

export const toEmployeePayload = (data = {}) =>
  withoutEmptyValues({
    employeeCode: data?.employeeCode?.trim(),
    employeeName: data?.employeeName?.trim(),
    designation: data?.designation?.trim(),
    department: data?.department?.trim(),
    mobileNumber: data?.mobileNumber?.trim(),
    emailAddress: data?.emailAddress?.trim(),
    address: data?.address?.trim(),
    nid: data?.nid?.trim(),
    joiningDate: data?.joiningDate,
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
const FULL = 'col-12';


export const buildEmployeeFormSections = ({ reconGlOptions = [] }) => [
  {
    id: 1,
    title: 'Employee Information',
    fields: [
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
        col: THIRD
      },
      {
        label: 'NID',
        name: 'nid',
        type: 'text',
        placeholder: 'Enter NID',
        required: true,
        col: THIRD
      },
      {
        label: 'Designation',
        name: 'designation',
        type: 'text',
        placeholder: 'Enter Designation',
        col: THIRD
      },
      {
        label: 'Department',
        name: 'department',
        type: 'text',
        placeholder: 'Enter Department',
        col: THIRD
      },
      {
        label: 'Joining Date',
        name: 'joiningDate',
        type: 'date',
        placeholder: 'Select Joining Date',
        col: THIRD
      }
    ]
  },
  {
    id: 2,
    title: 'Contact Information',
    fields: [
      {
        label: 'Mobile Number',
        name: 'mobileNumber',
        type: 'text',
        placeholder: 'Enter Mobile Number',
        isPhone: true,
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
  },
  {
    id: 3,
    title: 'Recon GL Map',
    fields: [
      {
        label: 'Recon GL',
        name: 'reconGlIds',
        type: 'searchableMultiselectDropdown',
        options: reconGlOptions,
        col: 'col-12 col-lg-8'
      },
      {
        label: 'Status',
        name: 'status',
        type: 'status',
        col: 'col-12 col-lg-4'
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

/** Filter panel fields — names match the GetAll query parameters. */
export const buildEmployeeSearchFields = () => [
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
    name: 'Department',
    type: 'text',
    placeholder: 'Enter Department'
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
