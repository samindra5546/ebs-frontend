import * as yup from 'yup';

const LedgerReportSchema = yup
  .object({
    accountName: yup.string().required('Account Name is Required'),
    accountNumber: yup.string().required('Account Number is Required'),
    fromDate: yup.string().required('From Date is Required'),
    toDate: yup.string().required('To Date is Required'),
    // businessCenterId: yup.string().nullable(),
    // profitCenterId: yup.string().nullable(),
    // financialCenterId: yup.string().nullable(),
    // departmentSetupId: yup.string().nullable()
    branchIds: yup
      .array()
      .min(1, 'At least a Branch is required')
      .required('At least a Branch is required'),
    currencyCode: yup.string().trim().required('Currency is required')
  })
  .required()
  .test('dateValidation', '"From Date" is greater than "To Date"', (values) => {
    if (!values?.fromDate || !values?.toDate) return true;
    return !(new Date(values.fromDate) > new Date(values.toDate));
  });

export default LedgerReportSchema;

