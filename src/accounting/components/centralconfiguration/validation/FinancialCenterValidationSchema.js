import * as yup from 'yup';

const FinancialCenterValidationSchema = yup
  .object({
    financialCenterCode: yup
      .string()
      .trim()
      .required('Financial Center Code is required')
      .max(20, 'Code cannot be more than 20 characters')
      .matches(/^[A-Za-z0-9-]*$/, 'Code can only contain letters, numbers, and hyphens (-)'),

    financialCenterName: yup
      .string()
      .trim()
      .required('Financial Center Name is required')
      .max(100, 'Name cannot be more than 100 characters'),

    description: yup
      .string()
      .trim()
      .nullable()
      .max(500, 'Description cannot be more than 500 characters'),

    isActive: yup.boolean()
  })
  .required();

export default FinancialCenterValidationSchema;