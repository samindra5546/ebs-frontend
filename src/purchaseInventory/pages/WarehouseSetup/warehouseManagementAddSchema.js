import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

// `code` has no rule here - the Warehouse Code is backend-generated, so it is
// neither entered nor submitted. Leaving a `.required()` on it would have made
// the form permanently unsubmittable once the input was removed.
const warehouseManagementAddSchema = yup
  .object({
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

export default warehouseManagementAddSchema;
