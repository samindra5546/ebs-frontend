import * as yup from 'yup'
const TransactionReportSchema = yup
  .object({
    subsidaryGlCode: yup
      .string()
      .trim()
      .required(' subsidaryGlCode is required'),
    TransactionNoFrom: yup
      .string()
      .trim()
      .required('TransactionNoFrom is required'),
    TransactionNoTo: yup
      .string()
      .trim()
      .required('TransactionNoTo is required'),
  })
  .required()

export default TransactionReportSchema
