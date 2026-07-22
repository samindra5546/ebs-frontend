import * as yup from 'yup';

const uomManagementAddSchema = yup
  .object({
    name: yup.string().trim().required('Name is required'),
    code: yup
      .string()
      .trim()
      .max(6, 'Code cannot exceed 6 characters')
      .required('Code is required'),
    description: yup.string().nullable()
  })
  .required();

export default uomManagementAddSchema;
