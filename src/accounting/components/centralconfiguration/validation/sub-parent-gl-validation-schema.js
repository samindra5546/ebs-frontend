import * as yup from 'yup';
const SubParentGlValidationSchema = yup
  .object({
    actualAccountNo: yup
      .string()
      .required('Actual GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed'),
    // .max(12, 'Maximum 12 digits allowed')
    // .min(8, 'Minimum 8 digits required'),
    accNo: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(6, 'Enter maximum 6 numbers')
      .min(3, 'Enter minimum 3 numbers'),
    accName: yup.string().trim().required('General Ledger is required'),
    branchConsolidation: yup
      .string()
      .trim()
      .required('This field is mandatory'),
    // cfsparentId: yup
    //   .number()
    //   .transform((value) => (isNaN(value) ? undefined : value))
    //   .required('Cash flow caption is required'),
    accStatus: yup.boolean().required('This field is mandatory'),
    accParent: yup
      .string()
      .required('Parent GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(5, 'Enter exact 5 numbers')
      .min(5, 'Enter exact 5 numbers'),
    // accParentId: yup.number(),
    allowManualTransaction: yup.boolean().required('This field is mandatory'),
    allowAutoTransaction: yup.boolean().required('This field is mandatory'),
    isReconGL: yup.boolean().required('This field is mandatory'),
    reconGLFor: yup
      .string()
      .trim()
      .test('is-reconGL-required', 'This field is mandatory', function (value) {
        // Access the full form values using `this.parent`
        const isReconGL = this.parent.isReconGL;
        // If isReconGL is true, reconGLFor is required
        if (isReconGL) {
          return !!value; // Ensure reconGLFor is not empty
        }
        return true; // If isReconGL is false, reconGLFor is not required
      }),
    // yup
    //   .string()
    //   .trim()
    //   .when('isReconGL', {
    //     is: true, // If isReconGL is true
    //     then: yup.string().required('This field is mandatory'), // reconGLFor is required
    //     otherwise: yup.string().nullable() // reconGLFor is not required
    //   }),
    // yup.string().trim().required('This field is mandatory'),
    accTypeId: yup.string().trim().required('This field is mandatory'),
    // yup
    //   .number()
    //   .transform((value) => (isNaN(value) ? undefined : value)),
    accCurrCode: yup.string().trim().required('Currency is required'),
    statementType: yup
      .number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Statement type is required')
    // accountCategoryId: yup
    //   .number()
    //   .transform((value) => (isNaN(value) ? undefined : value))
  })
  .required();

export default SubParentGlValidationSchema;

export const SubParentGlValidationSchemaForUpdate = yup
  .object({
    accName: yup.string().trim().required('General Ledger is required'),
    accTypeId: yup.string().trim().required('This field is mandatory'),
    accountNo: yup.string().trim().required('This field is mandatory'),
    accCurrCode: yup.string().trim().required('Currency is required'),
    allowManualTransaction: yup.boolean().required('This field is mandatory'),
    allowAutoTransaction: yup.boolean().required('This field is mandatory'),
    isReconGL: yup.boolean().required('This field is mandatory'),
    reconGLFor: yup
      .string()
      .trim()
      .test('is-reconGL-required', 'This field is mandatory', function (value) {
        // Access the full form values using `this.parent`
        const isReconGL = this.parent.isReconGL;
        // If isReconGL is true, reconGLFor is required
        if (isReconGL) {
          return !!value; // Ensure reconGLFor is not empty
        }
        return true; // If isReconGL is false, reconGLFor is not required
      }),
    accStatus: yup.boolean().required('This field is mandatory'),
    statementType: yup
      .number()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Statement type is required')
  })

  .required();

