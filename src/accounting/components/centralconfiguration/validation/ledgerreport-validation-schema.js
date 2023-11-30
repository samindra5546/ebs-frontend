import * as yup from "yup";
const LedgerReportSchema = yup
  .object({
    accountNumber: yup.string().required("Account number is Required"),
    fromDate: yup
      .date()
      .required("Form Date is Required")
      .nullable()
      .default(undefined),
    toDate: yup
      .date()
      .required("To Date is Required")
      .nullable()
      .default(undefined),
  })
  .required();

export default LedgerReportSchema;
