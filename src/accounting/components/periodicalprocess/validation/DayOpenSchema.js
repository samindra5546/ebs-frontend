import * as yup from "yup";
const DayOpenCloseSchema = yup
  .object({
    branchId:yup.number().required("Branch Id is required"),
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
