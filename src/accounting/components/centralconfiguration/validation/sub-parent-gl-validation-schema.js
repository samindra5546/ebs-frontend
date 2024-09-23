import * as yup from 'yup';
const SubParentGlValidationSchema = yup
  .object({
    actualAccountNo: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(12, 'Maximum 12 digits allowed')
      .min(9, 'Minimum 9 digits required'),
    accNo: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(6, 'Enter maximum 6 numbers')
      .min(3, 'Enter minimum 3 numbers'),
    accName: yup.string().trim().required('Subsidiary Ledger is required'),
    branchConsolidation: yup.string().trim().required('GL type is required'),
    // cfsparentId: yup
    //   .number()
    //   .transform((value) => (isNaN(value) ? undefined : value))
    //   .required('Cash flow caption is required'),
    accStatus: yup.boolean(),
    accParent: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(5, 'Enter exact 5 numbers')
      .min(5, 'Enter exact 5 numbers'),
    accParentId: yup.number(),
    accTypeId: yup
      .number()
      .transform((value) => (isNaN(value) ? undefined : value)),
    accCurrCode: yup.string()
    // accountCategoryId: yup
    //   .number()
    //   .transform((value) => (isNaN(value) ? undefined : value))
  })
  .required();

export default SubParentGlValidationSchema;

export const SubParentGlValidationSchemaForUpdate = yup
  .object({
    accStatus: yup.boolean(),
    accParent: yup.string().required('Parent GL code is required'),
    accParentId: yup.string(),
    // cfsparentId: yup.string().required('Cash Flow Caption is required'),
    accName: yup.string().trim().required('Subsidiary Ledger is required')
  })
  .required();

