import * as yup from 'yup';
const categoryManagementAddSchema = yup
  .object({
    categoryName: yup.string().trim().required('Category name is required'),
    accParent: yup
      .string()
      .required('GL code is required')
      .matches(/^[0-9]*$/, 'only number allowed')
      .max(5, 'Enter exact 5 numbers')
      .min(5, 'Enter exact 5 numbers'),
    categoryDescription: yup
      .string()
      .trim()
      .required('Category Description is required')
  })
  .required();

export default categoryManagementAddSchema;

