import * as yup from 'yup';
const TrialBalanceReportSchema = yup
  .object({
    fromDate: yup.string().required('Form Date is Required'),
    toDate: yup.string().required('To Date is Required'),
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required')
  })
  .required()
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => !(new Date(values.fromDate) > new Date(values.toDate))
  );

export default TrialBalanceReportSchema;

