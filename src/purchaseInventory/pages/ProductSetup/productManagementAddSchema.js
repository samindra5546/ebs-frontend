import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const optionalNumber = (label = 'Value') =>
  yup
    .number()
    .transform(emptyToUndefined)
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`)
    .nullable();

const productManagementAddSchema = yup
  .object({
    productName: yup.string().trim().required('Product Name is required'),
    sku: yup.string().trim().required('SKU is required'),
    description: yup.string().nullable(),
    categoryId: yup.string().required('Category is required'),
    imageUrl: yup.string().nullable(),
    uomId: yup.string().required('Unit of Measurement is required'),
    basePrice: optionalNumber('Base Price'),
    salePrice: optionalNumber('Sale Price'),
    reorderQty: optionalNumber('Reorder Qty'),
    minOrderQty: optionalNumber('Min Order Qty'),
    maxOrderQty: optionalNumber('Max Order Qty'),
    serialPrefix: yup.string().nullable(),
    serialLength: optionalNumber('Serial Length'),
    serialStartFrom: optionalNumber('Serial Start From'),
    isRawMaterial: yup.boolean().default(false),
    isFinishedGoods: yup.boolean().default(false),
    isAsset: yup.boolean().default(false),
    availableInSo: yup.boolean().default(false),
    availableInPo: yup.boolean().default(false)
  })
  .required();

export default productManagementAddSchema;
