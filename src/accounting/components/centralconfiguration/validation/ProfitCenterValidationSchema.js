import * as yup from 'yup';

const ProfitCenterValidationSchema = yup
  .object({
    code: yup
      .string()
      .trim()
      .max(20, 'Code cannot be more than 20 characters')
      .matches(
        /^[A-Za-z0-9-]*$/,
        'Code can only contain letters, numbers, and hyphens (-)'
      )
      .nullable(),

    name: yup
      .string()
      .trim()
      .required('Profit Center Name is required')
      .max(100, 'Name cannot be more than 100 characters'),

    email: yup
      .string()
      .trim()
      .nullable()
      .max(500, 'Email cannot be more than 500 characters')
      .email('Please enter a valid email address'),


    status: yup.boolean()
  })
  .required();

export default ProfitCenterValidationSchema;