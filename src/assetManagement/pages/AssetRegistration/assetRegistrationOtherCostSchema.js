import * as yup from 'yup';

// totalInstallationCost/totalCarryingCost/totalOtherCost are hidden,
// non-visible form fields (kept in sync via setValue as the per-unit cost
// inputs change) purely so `.when()` can react to them here - the GL field
// is required only once its matching cost total is greater than 0.
const assetRegistrationOtherCostSchema = yup.object({
  installationGlId: yup.string().when('totalInstallationCost', {
    is: (value) => Number(value) > 0,
    then: (schema) => schema.required('GL Name & Code is required'),
    otherwise: (schema) => schema.notRequired()
  }),
  carryingGlId: yup.string().when('totalCarryingCost', {
    is: (value) => Number(value) > 0,
    then: (schema) => schema.required('GL Name & Code is required'),
    otherwise: (schema) => schema.notRequired()
  }),
  otherCostGlId: yup.string().when('totalOtherCost', {
    is: (value) => Number(value) > 0,
    then: (schema) => schema.required('GL Name & Code is required'),
    otherwise: (schema) => schema.notRequired()
  })
});

export default assetRegistrationOtherCostSchema;
