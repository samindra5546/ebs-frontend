import * as yup from 'yup';

/**
 * Validation rules for the Employee master form.
 *
 * Only `employeeCode`, `employeeName` and `nid` are mandatory per the API
 * contract; every other field is optional but still length/format checked so a
 * bad value never reaches the backend.
 */
const employeeValidationSchema = yup
  .object({
    employeeCode: yup
      .string()
      .trim()
      .max(50, 'Maximum 50 characters allowed')
      .required('Employee Code is mandatory'),

    employeeName: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('Employee Name is mandatory'),

    nid: yup
      .string()
      .trim()
      .matches(/^\d+$/, {
        message: 'NID must contain digits only',
        excludeEmptyString: true
      })
      .min(10, 'NID must be at least 10 digits')
      .max(17, 'Maximum 17 digits allowed')
      .required('NID is mandatory'),

    designation: yup.string().trim().max(100, 'Maximum 100 characters allowed'),

    department: yup.string().trim().max(100, 'Maximum 100 characters allowed'),

    mobileNumber: yup
      .string()
      .trim()
      .matches(/^(?:\+880|880|0)(13|14|15|16|17|18|19)\d{8}$/, {
        message: 'Invalid phone number format',
        excludeEmptyString: true
      }),

    emailAddress: yup
      .string()
      .trim()
      .nullable()
      .transform((value) => value || null)
      .email('Invalid email format')
      .max(100, 'Maximum 100 characters allowed'),

    address: yup.string().trim().max(500, 'Maximum 500 characters allowed'),

    joiningDate: yup
      .string()
      .nullable()
      .transform((value) => value || null)
      .test(
        'not-in-future',
        'Joining Date cannot be a future date',
        (value) => !value || new Date(value) <= new Date()
      ),

    status: yup.boolean(),

    reconGlIds: yup.array().of(
      yup.object().shape({
        label: yup.string(),
        value: yup.string()
      })
    )
  })
  .required();

export default employeeValidationSchema;
