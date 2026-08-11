import * as yup from 'yup';

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const optionalNumber = (label = 'Value') =>
  yup
    .number()
    .transform(emptyToUndefined)
    .typeError(`${label} must be a number`)
    .min(0, `${label} cannot be negative`)
    .nullable();

const optionalInteger = (label = 'Value') =>
  optionalNumber(label).integer(`${label} must be a whole number`);

const SERIAL_LENGTH_RANGE_MESSAGE = 'Serial Length must be between 0 and 20.';

const productManagementAddSchema = yup
  .object({
    productName: yup
      .string()
      .trim()
      .max(200, 'Product Name cannot exceed 200 characters')
      .required('Product Name is required'),
    sku: yup
      .string()
      .trim()
      .max(100, 'SKU cannot exceed 100 characters')
      .required('SKU is required'),
    description: yup
      .string()
      .max(500, 'Description cannot exceed 500 characters')
      .nullable(),
    categoryId: yup.string().required('Category is required'),
    imageUrl: yup
      .string()
      .max(500, 'Image URL cannot exceed 500 characters')
      .nullable(),
    uomId: yup.string().required('Unit of Measurement is required'),
    basePrice: optionalNumber('Base Price'),
    salePrice: optionalNumber('Sale Price'),
    reorderQty: optionalNumber('Reorder Qty'),
    minOrderQty: optionalNumber('Min Order Qty'),
    maxOrderQty: optionalNumber('Max Order Qty'),
    serialPrefix: yup
      .string()
      .max(20, 'Serial Prefix cannot exceed 20 characters')
      .nullable(),
    serialLength: optionalInteger('Serial Length')
      .min(0, SERIAL_LENGTH_RANGE_MESSAGE)
      .max(20, SERIAL_LENGTH_RANGE_MESSAGE),
    serialStartFrom: optionalInteger('Serial Start From'),
    isRawMaterial: yup.boolean().default(false),
    isFinishedGoods: yup.boolean().default(false),
    isAsset: yup.boolean().default(false),
    availableInSo: yup.boolean().default(false),
    availableInPo: yup.boolean().default(false)
  })
  .required();

export default productManagementAddSchema;
