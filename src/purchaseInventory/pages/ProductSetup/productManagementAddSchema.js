import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const optionalNumber = () =>
  yup
    .number()
    .transform(emptyToUndefined)
    .typeError('Must be a number')
    .min(0, 'Cannot be negative')
    .nullable();

const productManagementAddSchema = yup
  .object({
    productName: yup.string().trim().required('Product Name is required'),
    sku: yup.string().trim().required('SKU is required'),
    description: yup.string().nullable(),
    categoryId: yup.string().required('Category is required'),
    imageUrl: yup.string().nullable(),
    uomId: yup.string().required('Unit of Measurement is required'),
    basePrice: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Base Price must be a number')
      .required('Base Price is required')
      .min(0, 'Base Price cannot be negative'),
    salePrice: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Sale Price must be a number')
      .required('Sale Price is required')
      .min(0, 'Sale Price cannot be negative'),
    reorderQty: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Reorder Qty must be a number')
      .required('Reorder Qty is required')
      .min(0, 'Reorder Qty cannot be negative'),
    minOrderQty: optionalNumber(),
    maxOrderQty: optionalNumber(),
    serialPrefix: yup.string().nullable(),
    serialLength: optionalNumber(),
    serialStartFrom: optionalNumber(),
    isRawMaterial: yup.boolean().default(false),
    isFinishedGoods: yup.boolean().default(false),
    isAsset: yup.boolean().default(false),
    availableInSo: yup.boolean().default(false),
    availableInPo: yup.boolean().default(false)
  })
  .required();

export default productManagementAddSchema;
