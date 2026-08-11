import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

// usefulLife / depreciationRate / residualValue are intentionally NOT here.
// The form captures only which depreciation method applies, so those three are
// neither entered nor submitted - leaving their rules in place (residualValue
// was `.required()`) would have blocked every submit with an error the user had
// no field to satisfy.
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
    // Not user-facing - set alongside depreciationMethodId whenever the method
    // dropdown changes, so the chosen formula travels with the form. Display
    // only now that no field is conditional on it.
    methodFormula: yup.string().nullable()
  })
  .required();

export default depreciationRuleManagementAddSchema;
