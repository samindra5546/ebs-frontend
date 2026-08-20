import * as yup from 'yup';

export const DIMENSION_ITEM_FORM_DEFAULTS = {
  dimensionId: null,
  name: '',
  code: '',
  contactInfo: '',
  address: ''
};

export const dimensionItemValidationSchema = yup
  .object({
    // GUID - keep this a string(), never number(); see api-payload-guards
    dimensionId: yup.string().nullable().required('Dimension is required'),
    name: yup.string().trim().required('Name is required'),
    code: yup.string().trim().required('Code is required'),
    contactInfo: yup.string().nullable(),
    address: yup.string().nullable()
  })
  .required();

// Modal form fields - order: pick the dimension first, then name + code
export const buildDimensionItemFields = ({ dimensionOptions = [] } = {}) => [
  {
    label: 'Dimension',
    name: 'dimensionId',
    type: 'searchableDropdown',
    options: dimensionOptions,
    isRequired: true,
    placeholder: 'Select dimension'
  },
  {
    label: 'Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter name',
    isRequired: true
  },
  {
    label: 'Code',
    name: 'code',
    type: 'text',
    placeholder: 'Enter code',
    isRequired: true
  },
  {
    label: 'Contact Info',
    name: 'contactInfo',
    type: 'text',
    placeholder: 'Enter contact info'
  },
  {
    label: 'Address',
    name: 'address',
    type: 'htmlTextarea',
    placeholder: 'Enter address'
  }
];

// GetAll only returns `dimensionId`, so the readable name is resolved from the
// dropdown list rather than the row itself.
export const buildDimensionItemHeadings = ({ dimensionNameById } = {}) => [
  {
    label: 'Dimension',
    key: 'dimensionId',
    render: (value) => dimensionNameById?.get(value) ?? 'N/A'
  },
  { label: 'Name', key: 'name', render: (value) => value ?? 'N/A' },
  { label: 'Code', key: 'code', render: (value) => value ?? 'N/A' },
  {
    label: 'Contact Info',
    key: 'contactInfo',
    render: (value) => value ?? 'N/A'
  },
  { label: 'Address', key: 'address', render: (value) => value ?? 'N/A' },
  {
    label: 'Status',
    key: 'isActive',
    style: { textAlign: 'center' },
    render: (value) => (value ? '🟢 Active' : '🔴 Inactive')
  }
];

export const buildDimensionItemSearchFields = ({
  dimensionOptions = []
} = {}) => [
  {
    label: 'Dimension',
    name: 'dimensionId',
    isSearchable: true,
    options: dimensionOptions,
    dataLabel: 'name',
    dataValue: 'id'
  },
  { label: 'Name', name: 'name', type: 'text', placeholder: 'Enter name' },
  { label: 'Code', name: 'code', type: 'text', placeholder: 'Enter code' },
  {
    label: 'Contact Info',
    name: 'contactInfo',
    type: 'text',
    placeholder: 'Enter contact info'
  },
  {
    label: 'Address',
    name: 'address',
    type: 'text',
    placeholder: 'Enter address'
  }
];
