import * as yup from 'yup';
import { isVariableFieldActive } from './depreciationMethodVariableFields';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

// Shared shape for the method-formula-driven variable fields (usefulLife,
// depreciationRate, ...) — required only when the selected method's formula
// (tracked via the hidden `methodFormula` field) actually uses that field's
// token. See depreciationMethodVariableFields.js.
const variableFieldSchema = (fieldName, label, refine = (schema) => schema) =>
  yup
    .number()
    .transform(emptyToUndefined)
    .when('methodFormula', {
      is: (formula) => isVariableFieldActive(fieldName, formula),
      then: (schema) =>
        refine(
          schema
            .typeError(`${label} must be a number`)
            .required(`${label} is required`)
            .moreThan(0, `${label} must be greater than 0`)
        ),
      otherwise: (schema) => schema.notRequired().nullable()
    });

const depreciationRuleManagementAddSchema = yup
  .object({
    ruleName: yup.string().trim().required('Rule Name is required'),
    assetGroupId: yup.string().required('Asset Group is required'),
    financialYearId: yup.string().required('Financial Year is required'),
    postingType: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Posting Type is required')
      .required('Posting Type is required'),
    depreciationMethodId: yup
      .string()
      .required('Depreciation Method is required'),
    // Not user-facing — set alongside depreciationMethodId whenever the
    // method dropdown changes, purely so the .when() checks above have the
    // selected method's formula text to test against.
    methodFormula: yup.string().nullable(),
    usefulLife: variableFieldSchema('usefulLife', 'Useful Life'),
    depreciationRate: variableFieldSchema(
      'depreciationRate',
      'Depreciation Rate',
      (schema) => schema.max(100, 'Depreciation Rate cannot exceed 100%')
    ),
    residualValue: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Residual Value must be a number')
      .required('Residual Value is required')
      .min(0, 'Residual Value cannot be negative')
  })
  .required();

export default depreciationRuleManagementAddSchema;
