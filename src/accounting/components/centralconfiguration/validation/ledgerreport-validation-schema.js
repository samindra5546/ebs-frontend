import * as yup from "yup";
const LedgerReportSchema = yup
  .object({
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
