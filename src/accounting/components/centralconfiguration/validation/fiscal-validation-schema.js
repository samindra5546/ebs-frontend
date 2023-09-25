import * as yup from "yup";

const FiscalValidationSchema = yup
  .object({
    name: yup.string().trim().required('Financial Name is required'),
    fromDate: yup.date().required('Start Date is required'),
    toDate: yup
      .date()
      .test(
        'is-one-year-ahead',
        'To Date must be one year ahead of From Date',
        function (toDate) {
          const { fromDate } = this.parent // Get the value of fromDate from the object being validated

          if (!fromDate || !toDate) {
            // If either fromDate or toDate is missing, return true (i.e., validation passes)
            return true
          }

          // Calculate the difference in milliseconds between the two dates
          const differenceInMilliseconds = toDate.getTime() - fromDate.getTime()

          // Calculate the difference in years
          const differenceInYears =
            differenceInMilliseconds / (365 * 24 * 60 * 60 * 1000)

          // Check if the difference is approximately one year
          return Math.abs(differenceInYears - 1) < 0.01
        }
      ),
    isEffective: yup.boolean(),
  })
  .required()

export default FiscalValidationSchema;
