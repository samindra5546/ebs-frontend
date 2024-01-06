import * as yup from 'yup';

const FiscalValidationSchema = yup
  .object({
    name: yup.string().trim().required('Name of Fiscal Year is Required'),
    fromDate: yup.date().required('Start Date is required'),
    toDate: yup
      .date()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required("To Date is required")
      .test(
        'is-one-year-ahead',
        'To Date must be within one year of From Date',
        function (toDate) {
          const { fromDate } = this.parent;

          if (!fromDate || !toDate) {
            return true; // If either fromDate or toDate is missing, return true (i.e., validation passes)
          }

          // Calculate the difference in days between the two dates
          const differenceInDays =
            (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24);

          // Check if the difference is within 365 days
          return differenceInDays <= 365;
        }
      ),
    isEffective: yup.boolean()
  })
  .required();

export default FiscalValidationSchema;
