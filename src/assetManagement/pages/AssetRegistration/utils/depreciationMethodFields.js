const METHOD_FIELD_NAMES = {
  slm: ['usefulLife', 'salvageValue'],
  wdv: ['usefulLife', 'depreciationRate', 'salvageValue']
};

export const ALL_METHOD_FIELD_NAMES = [
  'usefulLife',
  'depreciationRate',
  'salvageValue'
];

export const getMethodFieldNames = (code) => {
  const key = String(code ?? '')
    .trim()
    .toLowerCase();
  if (!key) return [];
  return METHOD_FIELD_NAMES[key] ?? ALL_METHOD_FIELD_NAMES;
};

const FIELD_DEFINITIONS = {
  usefulLife: {
    label: 'Useful Life',
    name: 'usefulLife',
    type: 'number',
    placeholder: 'Enter Useful Life',
    required: true
  },
  depreciationRate: {
    label: 'Depreciation Rate (in %)',
    name: 'depreciationRate',
    readOnly: true
  },
  salvageValue: {
    label: 'Salvage Value / Per Asset',
    name: 'salvageValue',
    type: 'number',
    placeholder: 'Enter Salvage Value / Per Asset',
    required: true
  }
};

export const EDITABLE_METHOD_FIELD_NAMES = ALL_METHOD_FIELD_NAMES.filter(
  (name) => !FIELD_DEFINITIONS[name].readOnly
);

export const buildDepreciationMethodFields = (code) =>
  getMethodFieldNames(code).map((name) => FIELD_DEFINITIONS[name]);
