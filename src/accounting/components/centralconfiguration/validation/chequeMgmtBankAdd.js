import * as yup from 'yup';
const chequeMgmtBankAddSchema = yup
  .object({
    bankName: yup.string().trim().required('Name of  Bank is required'),
    bankShortName: yup.string().trim().required('Bank short name is required')
  })
  .required();

export default chequeMgmtBankAddSchema;

