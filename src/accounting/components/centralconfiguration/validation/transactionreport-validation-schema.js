import * as yup from "yup";
const TransactionReportSchema = yup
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
    accountNo: yup
      .string()
      .matches(/^[0-9]*$/, "only number allowed")
      .max(12, "Enter exact 12 numbers")
      .min(12, "Enter exact 12 numbers"),
    transNo: yup
      .string()
      .matches(/^[0-9]*$/, "only number allowed")
      .max(20, "Enter exact 12 numbers")
      .min(20, "Enter exact 12 numbers"),
  })
  .required();

export default TransactionReportSchema;
