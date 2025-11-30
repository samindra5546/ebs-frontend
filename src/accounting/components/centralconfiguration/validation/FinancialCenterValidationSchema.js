import * as yup from 'yup';

const FinancialCenterValidationSchema = yup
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
        .required('Financial Center Name is required')
        .max(100, 'Name cannot be more than 100 characters'),

      status: yup.boolean()
    })
  .required();

export default FinancialCenterValidationSchema;