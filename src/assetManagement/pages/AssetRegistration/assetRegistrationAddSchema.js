import * as yup from 'yup';

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const assetRegistrationAddSchema = yup
  .object({
    assetName: yup.string().trim().required('Asset Name is required'),
    assetCodePrefix: yup
      .string()
      .trim()
      .required('Asset Code is required')
      .matches(/^[A-Za-z]+$/, {
        message: 'Asset Code must contain only letters',
        excludeEmptyString: true
      })
      .max(3, 'Asset Code must be at most 3 letters'),
    assetType: yup.string().required('Asset Type is required'),
    assetGroupId: yup.string().required('Asset Group is required'),
    specification: yup
      .string()
      .max(255, 'Specification must be at most 255 characters'),
    remarks: yup.string().max(255, 'Remarks must be at most 255 characters'),
    supplierId: yup.string().required('Supplier is required'),
    costPricePerUnit: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Cost Price per Unit is required')
      .required('Cost Price per Unit is required'),
    costOfPurchase: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Cost of Purchase is required')
      .required('Cost of Purchase is required'),
    dateOfAcquisition: yup.string().required('Date of Acquisition is required'),
    purchaseDate: yup.string().required('Purchase Date is required')
  })
  .required();

export default assetRegistrationAddSchema;

