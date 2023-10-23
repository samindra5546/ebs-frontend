import * as yup from "yup";
const HolidayValidationSchema = yup
  .object({
    financialYearName: yup.string().trim(),
    holidayStartDate: yup.date().required("Start Date is required"),
    holidayEndDate: yup.date().required("End Date is required"),
    holidayName: yup.string().trim().required("Holiday Name is required"),
    noOfDays: yup.number().required("No of Days is required"),
  })
  .required();

export default HolidayValidationSchema;
