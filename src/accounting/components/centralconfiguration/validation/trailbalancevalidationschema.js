import * as yup from "yup";
const TrailBalanceReportSchema = yup
  .object({
    fromDate: yup
      .date()
      .required("Form Date is Required")
      .nullable()
      .default(undefined),

    // yup.date().required("Form Date is Required"),
    // reason: yup.string().required("Обязательное поле"),
    // comment: yup.string().max(4000, "Превышено количество символов"),
    toDate: yup.date().required("To Date is Required"),
  })
  .required();

export default TrailBalanceReportSchema;
