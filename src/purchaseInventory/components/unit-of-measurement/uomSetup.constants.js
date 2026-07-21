export const FIELD_COL = 'col-12 col-sm-6';

export const EMPTY_VALUES = {
  name: '',
  code: '',
  description: ''
};

export const UOM_LIST_HEADINGS = [
  { label: 'Code', key: 'code' },
  { label: 'Name', key: 'name' },
  { label: 'Description', key: 'description' }
];

export const UOM_SEARCH_FIELDS = [
  {
    label: 'Search',
    name: 'Search',
    type: 'text',
    placeholder: 'Search by code or name'
  }
];

export const getUomInfoFields = () => [
  {
    label: 'Name',
    name: 'name',
    type: 'text',
    placeholder: 'Enter Name',
    required: true
  },
  {
    label: 'Code',
    name: 'code',
    type: 'text',
    placeholder: 'Enter Code',
    required: true
  }
];
