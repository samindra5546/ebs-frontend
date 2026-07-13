import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const depreciationRuleManagementAddSchema = yup
  .object({
    ruleName: yup.string().trim().required('Rule Name is required'),
    assetGroupId: yup.string().required('Asset Group is required'),
    fiscalYearId: yup.string().required('Fiscal Year is required'),
    postingType: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Posting Type is required')
      .required('Posting Type is required'),
    depreciationMethodId: yup
      .string()
      .required('Depreciation Method is required'),
    usefulLife: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Useful Life must be a number')
      .required('Useful Life is required')
      .moreThan(0, 'Useful Life must be greater than 0'),
    residualValue: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Residual Value must be a number')
      .required('Residual Value is required')
      .min(0, 'Residual Value cannot be negative')
  })
  .required();

export default depreciationRuleManagementAddSchema;

