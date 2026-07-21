// Depreciation-method variable fields, driven by the `formula` string the
// backend already returns per method (DepreciationMethod/
// DepreciationMethodDropdown), rather than hardcoded per-method IDs/names.
// A brand new method automatically gets the right field(s) rendered/required
// as long as its formula reuses one of the tokens below (e.g. "WDV * Rate *
// (UseOfDays / 365)" activates the Rate entry, "(Cost - ResidualValue) /
// UsefulLife" activates the UsefulLife entry). A genuinely new variable
// (not just a new method reusing an existing one) needs one new entry here
// plus a matching yup field in depreciationRuleManagementAddSchema.js.
export const DEPRECIATION_METHOD_VARIABLE_FIELDS = [
  {
    token: 'UsefulLife',
    name: 'usefulLife',
    label: 'Useful Life',
    placeholder: 'Enter Useful Life'
  },
  {
    token: 'Rate',
    name: 'depreciationRate',
    label: 'Depreciation Rate (in %)',
    placeholder: 'Enter Depreciation Rate (in %)'
  }
];

// Word-boundary match so a future token sharing a substring (e.g. an
// "AccumRate" token added later) can't falsely activate this one.
export const isVariableFieldActive = (fieldName, formula = '') => {
  const field = DEPRECIATION_METHOD_VARIABLE_FIELDS.find(
    (f) => f.name === fieldName
  );
  if (!field || !formula) return false;
  return new RegExp(`\\b${field.token}\\b`, 'i').test(formula);
};

export const getActiveVariableFields = (formula = '') =>
  DEPRECIATION_METHOD_VARIABLE_FIELDS.filter((field) =>
    isVariableFieldActive(field.name, formula)
  );
