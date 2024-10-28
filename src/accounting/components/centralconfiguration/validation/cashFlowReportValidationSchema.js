import * as yup from 'yup';
const CashFlowReportValidationSchema = yup
  .object({
    // fromDate: yup
    //   .date()
    //   .required('Form Date is Required')
    //   .nullable()
    //   .default(undefined),
    toDate: yup.date().required('As on Date is Required')
    // .nullable()
    // .default(undefined)
  })
  .required();

export default CashFlowReportValidationSchema;

