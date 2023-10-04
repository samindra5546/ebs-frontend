import * as yup from "yup";
const TrailBalanceReportSchema = yup
  .object({
    fromDate: yup.date().required("Form Date is Required"),
    toDate: yup.date().required("To Date is Required"),
  })
  .required();

export default TrailBalanceReportSchema;
