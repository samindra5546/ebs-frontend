import * as yup from 'yup';
const subCategoryManagementAddSchema = yup
  .object({
    categoryId: yup.string().trim().required('Category select is required'),
    subCategoryName: yup
      .string()
      .trim()
      .required('Sub Category Name is required'),
    subsidiaryGl: yup
      .string()
      .trim()
      .required('Subsidiary Gl select is required'),
    subCategoryDescription: yup
      .string()
      .trim()
      .required('Sub Category Description is required')
  })
  .required();

export default subCategoryManagementAddSchema;

