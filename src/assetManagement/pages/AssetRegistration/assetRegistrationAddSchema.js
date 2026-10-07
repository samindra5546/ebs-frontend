// --- third-party packages ---
import * as yup from 'yup';

// --- local ---
import { getMethodFieldNames } from './utils/depreciationMethodFields';

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const requiredWhenMethodShows = (fieldName, label, baseSchema) =>
  baseSchema.when('depreciationMethodCode', {
    is: (code) => getMethodFieldNames(code).includes(fieldName),
    then: (schema) =>
      schema.typeError(`${label} is required`).required(`${label} is required`),
    otherwise: (schema) => schema.nullable()
  });

const assetRegistrationAddSchema = yup
  .object({
    assetName: yup
      .string()
      .trim()
      .required('Asset Name is required')
      .max(200, 'Asset Name must be at most 200 characters'),
    assetCodePrefix: yup
      .string()
      .trim()
      .required('Asset Code is required')
      .matches(/^[A-Za-z]{3}$/, {
        message: 'Asset Code must be exactly 3 letters',
        excludeEmptyString: true
      }),
    numberOfAsset: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Number of Asset must be a number')
      .integer('Number of Asset must be a whole number')
      .min(1, 'Number of Asset must be at least 1')
      .nullable(),
    serialOrModelNo: yup
      .string()
      .max(100, 'Serial No / Model No must be at most 100 characters'),
    assetType: yup.string().nullable().required('Asset Type is required'),
    assetGroupId: yup.string().nullable().required('Asset Group is required'),
    brand: yup.string().max(100, 'Brand must be at most 100 characters'),
    model: yup.string().max(100, 'Model must be at most 100 characters'),
    specification: yup
      .string()
      .max(1000, 'Specification must be at most 1000 characters'),
    remarks: yup.string().max(1000, 'Remarks must be at most 1000 characters'),
    supplierId: yup.string().nullable().required('Supplier is required'),
    costPricePerUnit: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Cost Price per Unit is required')
      .min(0, 'Cost Price per Unit cannot be negative')
      .required('Cost Price per Unit is required'),
    costOfPurchase: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Cost of Purchase is required')
      .moreThan(0, 'Cost of Purchase must be greater than 0')
      .required('Cost of Purchase is required'),
    tds: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('TDS must be a number')
      .min(0, 'TDS cannot be negative')
      .nullable(),
    vds: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('VDS must be a number')
      .min(0, 'VDS cannot be negative')
      .nullable(),
    depreciationMethodCode: yup.string().nullable(),
    usefulLife: requiredWhenMethodShows(
      'usefulLife',
      'Useful Life',
      yup
        .number()
        .transform(emptyToUndefined)
        .integer('Useful Life must be a whole number')
        .moreThan(0, 'Useful Life must be greater than 0')
    ),
    depreciationRate: requiredWhenMethodShows(
      'depreciationRate',
      'Depreciation Rate',
      yup
        .number()
        .transform(emptyToUndefined)
        .min(0, 'Depreciation Rate cannot be negative')
    ),
    salvageValue: requiredWhenMethodShows(
      'salvageValue',
      'Salvage Value / Per Asset',
      yup
        .number()
        .transform(emptyToUndefined)
        .min(0, 'Salvage Value / Per Asset cannot be negative')
    ),
    dateOfAcquisition: yup.string().required('Date of Acquisition is required'),
    purchaseOrderOrInvoiceNo: yup
      .string()
      .max(
        100,
        'Purchase Order No / Invoice No must be at most 100 characters'
      ),
    purchaseDate: yup.string().required('Purchase Date is required'),
    depreciationStartDate: yup
      .string()
      .nullable()
      .required('Depreciation Start Date is required')
  })
  .required();

export default assetRegistrationAddSchema;
