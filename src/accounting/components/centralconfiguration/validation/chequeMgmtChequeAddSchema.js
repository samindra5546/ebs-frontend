import * as yup from 'yup';
const chequeMgmtChequeAddSchema = yup
  .object({
    status: yup.string().min(1, 'Select A Status').required(),
    remarks: yup.string().trim().required('Bank short name is required')
  })
  .required();

export const chequeUpdateSchema = yup
  .object({
    bankId: yup.string().min(1, 'Select Bank Status').required(),
    chequeType: yup.string().min(1, 'Select Cheque Type').required(),
    bankBranchId: yup.string().min(1, 'Select A Branch').required(),
    banKAccountId: yup.string().min(1, 'Select An Account').required(),
    chequeNo: yup.string().trim().required('Cheque number is required'),
    passDate: yup.string().trim().required('Cheque pass date is required'),
    expireDate: yup.string().trim().required('Cheque expiry date is required'),
    party: yup.string().trim().required('Party name is required')
  })
  .required();

export default chequeMgmtChequeAddSchema;

