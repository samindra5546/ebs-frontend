// --- third-party packages ---
import * as yup from 'yup';

const depreciationRuleManagementAddSchema = yup
  .object({
    ruleName: yup
      .string()
      .trim()
      .required('Rule Name is required')
      .max(200, 'Rule Name must be at most 200 characters'),
    assetGroupId: yup.string().nullable().required('Asset Group is required'),
    financialYearId: yup
      .string()
      .nullable()
      .required('Financial Year is required'),
    depreciationMethodId: yup
      .string()
      .nullable()
      .required('Depreciation Method is required'),
    methodFormula: yup.string().nullable(),
    depreciationRate: yup
      .number()
      .typeError('Depreciation Rate is required')
      .required('Depreciation Rate is required')
  })
  .required();

export default depreciationRuleManagementAddSchema;
