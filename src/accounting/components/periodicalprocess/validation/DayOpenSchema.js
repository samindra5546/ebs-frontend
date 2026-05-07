import * as yup from 'yup';
const DayOpenCloseSchema = yup
  .object({
    branchId: yup.string().required('Please select a Branch')
  })
  .required();

export default DayOpenCloseSchema;

