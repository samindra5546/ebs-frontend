import * as yup from 'yup';
const chequeMgmtChequeAddSchema = yup
  .object({
    status: yup.string().min(1, 'Select A Status').required(),
    remarks: yup.string().trim().required('Bank short name is required')
  })
  .required();

export default chequeMgmtChequeAddSchema;

