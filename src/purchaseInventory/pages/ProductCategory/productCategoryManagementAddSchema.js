import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

// A GL account is required only when creating a PARENT category, i.e. when no
// Parent Category is selected. A child inherits all four accounts from its
// parent and the backend resolves them, so requiring them would block a
// perfectly valid child - the fields are disabled and cleared in that case
// (see getProductCategoryInfoFields / ProductCategoryFormModal).
//
// A sibling `.when()` is safe here: parentCategoryId does not reference these
// fields back, so there is no cyclic dependency for yup to reject.
const requiredForParentOnly = (label) =>
  yup
    .string()
    .nullable()
    .when('parentCategoryId', {
      is: (parentCategoryId) => !parentCategoryId,
      then: (schema) => schema.required(`${label} is required`),
      otherwise: (schema) => schema.notRequired().nullable()
    });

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
    incomeAccountId: requiredForParentOnly('Income Account'),
    expenseAccountId: requiredForParentOnly('Expense Account'),
    stockAccountId: requiredForParentOnly('Stock Account'),
    stockVariationAccountId: requiredForParentOnly('Stock Variation Account')
  })
  .required();

export default productCategoryManagementAddSchema;
