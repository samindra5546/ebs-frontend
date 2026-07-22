import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const productCategoryManagementAddSchema = yup
  .object({
    categoryName: yup.string().trim().required('Category Name is required'),
    // Optional — a root-level category has no parent.
    parentCategoryId: yup.string().nullable(),
    costingMethod: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Costing Method is required')
      .required('Costing Method is required'),
    inventoryValuationMethod: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Inventory Valuation Method is required')
      .required('Inventory Valuation Method is required'),
    incomeAccountId: yup.string().required('Income Account is required'),
    expenseAccountId: yup.string().required('Expense Account is required'),
    stockAccountId: yup.string().required('Stock Account is required'),
    stockVariationAccountId: yup
      .string()
      .required('Stock Variation Account is required')
  })
  .required();

export default productCategoryManagementAddSchema;
