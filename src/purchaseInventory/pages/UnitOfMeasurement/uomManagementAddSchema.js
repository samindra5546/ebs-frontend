import * as yup from 'yup';

// `code` has no rule here - the Code is backend-generated, so it is neither
// entered nor submitted. Leaving a `.required()` on it would have made the form
// permanently unsubmittable once the input was removed. The old 6-character cap
// went with it; length is the backend's concern now.
const uomManagementAddSchema = yup
  .object({
    name: yup.string().trim().required('Name is required'),
    description: yup.string().nullable()
  })
  .required();

export default uomManagementAddSchema;
