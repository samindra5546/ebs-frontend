import * as yup from 'yup';
const TrialBalanceReportSchema = yup
  .object({
    fromDate: yup.date().required('Form Date is Required'),
    // .nullable()
    // .default(undefined),
    toDate: yup.date().required('To Date is Required')
    // .nullable()
    // .default(undefined)
  })
  .required();

export default TrialBalanceReportSchema;

