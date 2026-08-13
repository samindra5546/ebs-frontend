import * as yup from 'yup';

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const assetRegistrationUpdateSchema = yup
  .object({
    assetName: yup
      .string()
      .trim()
      .required('Asset Name is required')
      .max(200, 'Asset Name must be at most 200 characters'),
    serialOrModelNo: yup
      .string()
      .max(100, 'Serial No / Model No must be at most 100 characters'),
    brand: yup.string().max(100, 'Brand must be at most 100 characters'),
    model: yup.string().max(100, 'Model must be at most 100 characters'),
    specification: yup
      .string()
      .max(1000, 'Specification must be at most 1000 characters'),
    remarks: yup.string().max(1000, 'Remarks must be at most 1000 characters'),
    currentStatus: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Current Status must be a number')
      .nullable(),
    salvageValue: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Salvage Value / Per Asset must be a number')
      .min(0, 'Salvage Value / Per Asset cannot be negative')
      .nullable(),
    usefulLife: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Useful Life must be a number')
      .integer('Useful Life must be a whole number')
      .moreThan(0, 'Useful Life must be greater than 0')
      .nullable(),
    depreciationRate: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Depreciation Rate must be a number')
      .min(0, 'Depreciation Rate cannot be negative')
      .nullable(),
    purchaseOrderOrInvoiceNo: yup
      .string()
      .max(
        100,
        'Purchase Order No / Invoice No must be at most 100 characters'
      ),
    purchaseDate: yup.string().required('Purchase Date is required')
  })
  .required();

export default assetRegistrationUpdateSchema;
