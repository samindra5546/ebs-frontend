import * as yup from 'yup';

const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const warehouseLocationManagementAddSchema = yup
  .object({
    warehouseId: yup.string().required('Warehouse is required'),
    code: yup.string().trim().required('Location Code is required'),
    name: yup.string().trim().required('Location Name is required'),
    zone: yup.string().nullable(),
    aisle: yup.string().nullable(),
    rack: yup.string().nullable(),
    shelf: yup.string().nullable(),
    bin: yup.string().nullable(),
    capacity: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Capacity must be a number')
      .nullable(),
    capacityUomId: yup.string().nullable(),
    // Optional. transform() still maps '' / null to undefined so an untouched
    // dropdown doesn't cast to NaN and trip typeError.
    status: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Status must be a number')
      .nullable()
      .notRequired(),
    remarks: yup.string().nullable()
  })
  .required();

export default warehouseLocationManagementAddSchema;
