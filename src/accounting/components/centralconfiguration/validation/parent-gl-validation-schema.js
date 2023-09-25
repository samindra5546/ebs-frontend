import * as yup from 'yup'
export const ParentGlValidationSchemaAdd = yup
  .object({
    accountNo: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(4, 'Enter exact 4 numbers')
      .min(4, 'Enter exact 4 numbers'),
    accName: yup.string().trim().required('GL Name is required'),
    accSetupDate: yup.date().required('GL Date is required'),
    accStatus: yup.boolean(),
    accParent: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(5, 'Enter exact 5 numbers')
      .min(5, 'Enter exact 5 numbers'),
    accParentId: yup.string(),
    accTypeId: yup.string(),
    currencyCode: yup.string(),
  })
  .required()

export const ParentGlValidationSchemaEdit = yup
  .object({
    accountNo: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(5, 'Enter exact 4 numbers')
      .min(5, 'Enter exact 4 numbers'),
    accName: yup.string().trim().required('GL Name is required'),
    accSetupDate: yup.date().required('GL Date is required'),
    accStatus: yup.boolean(),
    accParent: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(5, 'Enter exact 5 numbers')
      .min(5, 'Enter exact 5 numbers'),
    accParentId: yup.string(),
    accTypeId: yup.string(),
    currencyCode: yup.string(),
  })
  .required()
