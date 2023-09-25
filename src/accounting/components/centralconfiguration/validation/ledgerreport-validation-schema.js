import * as yup from 'yup'
const LedgerReportSchema = yup
  .object({
    GlCode: yup.string().trim().required(' GlCode is required'),
    FromAccount: yup.string().trim().required('From-Account is required'),
    ToAccount: yup.string().trim().required('To-Account is required'),
  })
  .required()

export default LedgerReportSchema
