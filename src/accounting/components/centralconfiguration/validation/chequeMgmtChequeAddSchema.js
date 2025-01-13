import * as yup from 'yup';
const chequeMgmtChequeAddSchema = yup
  .object({
    status: yup.string().min(1, 'Select A Status').required(),
    remarks: yup.string().trim().required('Bank short name is required')
  })
  .required();

export const chequeUpdateSchema = yup
  .object({
    bankId: yup.string().required('Please Select A Bank'),
    chequeType: yup.string().required('Please Select Cheque Type'),
    bankBranchId: yup.string().required('Please Select A Branch'),
    bankAccountNo: yup.string().required('Please Enter Account Number'),
    chequeNo: yup.string().trim().required('Cheque number is required'),
    passDate: yup.string().trim().required('Cheque pass date is required'),
    expireDate: yup.string().trim().required('Cheque expiry date is required'),
    party: yup.string().trim().required('Party name is required')
  })
  .required();

export default chequeMgmtChequeAddSchema;

