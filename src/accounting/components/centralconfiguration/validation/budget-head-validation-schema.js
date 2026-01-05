import * as yup from 'yup';

const BudgetHeadValidationSchema = yup
  .object({
    code: yup
      .string()
      .trim()
      .required('Code is required')
      .max(50, 'Code cannot be more than 50 characters'),

    headName: yup
      .string()
      .trim()
      .required('Head Name is required')
      .max(200, 'Head Name cannot be more than 200 characters'),

    category: yup
      .number()
      .typeError('Category is required')
      .required('Category is required'),

    remarks: yup
      .string()
      .trim()
      .nullable()
      .max(500, 'Remarks cannot be more than 500 characters'),

    status: yup.boolean().required()
  })
  .required();

export default BudgetHeadValidationSchema;
