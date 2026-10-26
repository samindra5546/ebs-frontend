// --- third-party packages ---
import * as yup from 'yup';

const glTextwiseCoaMapSchema = yup
  .object({
    glText: yup.string().trim().required('GL Text is required'),
    chartOfAccountId: yup
      .string()
      .nullable()
      .required('Chart of Account is required')
  })
  .required();

export default glTextwiseCoaMapSchema;
