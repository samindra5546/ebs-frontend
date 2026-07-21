import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const warehouseManagementAddSchema = yup
  .object({
    code: yup.string().trim().required('Warehouse Code is required'),
    name: yup.string().trim().required('Warehouse Name is required'),
    warehouseType: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Warehouse Type is required')
      .required('Warehouse Type is required'),
    branchId: yup.string().required('Branch / Station is required'),
    inCharge: yup.string().nullable(),
    phone: yup.string().nullable(),
    address: yup.string().nullable(),
    status: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Status is required')
      .required('Status is required'),
    remarks: yup.string().nullable()
  })
  .required();

export default warehouseManagementAddSchema;
