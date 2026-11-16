import * as yup from 'yup';
import {
  MOBILE_MAX_LENGTH,
  NID_MAX_LENGTH,
  NID_MIN_LENGTH
} from './employeeConfig';

const employeeValidationSchema = yup
  .object({
    groupId: yup.string().trim().required('Group is mandatory'),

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

    // Digits-only is enforced at the input (onKeyPress), so no format regex
    nid: yup
      .string()
      .trim()
      .max(NID_MAX_LENGTH, `Maximum ${NID_MAX_LENGTH} digits allowed`)
      .min(NID_MIN_LENGTH, `Minimum ${NID_MIN_LENGTH} digits required`)
      .required('NID is mandatory'),

    designation: yup.string().trim().max(100, 'Maximum 100 characters allowed'),

    // department: yup.string().trim().max(100, 'Maximum 100 characters allowed'),
    departmentId: yup.string().nullable(),
    userId: yup.string().nullable(),

    mobileNumber: yup
      .string()
      .trim()
      .max(
        MOBILE_MAX_LENGTH,
        `Maximum ${MOBILE_MAX_LENGTH} characters allowed`
      ),

    emailAddress: yup
      .string()
      .trim()
      .nullable()
      .transform((value) => value || null)
      .email('Invalid email format')
      .max(100, 'Maximum 100 characters allowed'),

    address: yup.string().trim().max(500, 'Maximum 500 characters allowed'),

    joiningDate: yup
      .mixed()
      .nullable()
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
