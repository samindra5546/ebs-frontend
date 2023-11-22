import * as yup from "yup";
const DayOpenCloseSchema = yup
  .object({
    branchId: yup.number().required("Branch Id is required"),
    // openDate: yup.date().nullable().default(undefined),
    // closeDate: yup.date().nullable().default(undefined),
  })
  .required();

export default DayOpenCloseSchema;
