import * as yup from "yup";
const DayOpenCloseSchema = yup
  .object({
    openDate: yup
      .date()
      .required("Open Date is Required")
      .nullable()
      .default(undefined),
    closeDate: yup
      .date()
      .required("Close Date is Required")
      .nullable()
      .default(undefined),
    
  })
  .required();

export default DayOpenCloseSchema;
