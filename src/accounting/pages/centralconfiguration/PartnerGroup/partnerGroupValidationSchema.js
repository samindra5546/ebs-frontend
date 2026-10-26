import * as yup from 'yup';

// Empty string / null coming from an untouched field should be treated as
// "not provided" so the required/typeError messages fire instead of a NaN cast.
const emptyToUndefined = (value, originalValue) =>
  originalValue === '' || originalValue === null ? undefined : value;

const partnerGroupValidationSchema = yup
  .object({
    name: yup.string().trim().required('Name is required'),
    partnerCode: yup.string().trim().required('Partner Code is required'),
    // A number, not a string: GetDropdownForReconGLFor returns numeric ids and
    // the payload carries `partnerType: 1`.
    partnerType: yup
      .number()
      .transform(emptyToUndefined)
      .typeError('Partner Type is required')
      .required('Partner Type is required'),
    // Optional - a top-level group has no parent.
    parentGroupId: yup.string().nullable()
  })
  .required();

export default partnerGroupValidationSchema;
