import * as yup from 'yup';

const LedgerReportSchema = yup
  .object({
    accountName: yup.string().required('Account Name is Required'),
    accountNumber: yup
      .string()
      .required('Account Number is Required')
      .min(8, 'Please enter correct Account Number')
      .max(8, 'Please enter correct Account Number'),
    fromDate: yup.string().required('From Date is Required'),
    toDate: yup.string().required('To Date is Required'),

    // Newly added optional fields
    businessCenterId: yup.string().nullable(),
    profitCenterId: yup.string().nullable(),
    financialCenterId: yup.string().nullable(),
    departmentSetupId: yup.string().nullable(),
  })
  .required()
  .test(
    'dateValidation',
    '"From Date" is greater than "To Date"',
    (values) => {
      if (!values?.fromDate || !values?.toDate) return true; // Skip if missing
      return !(new Date(values.fromDate) > new Date(values.toDate));
    }
  );

export default LedgerReportSchema;

