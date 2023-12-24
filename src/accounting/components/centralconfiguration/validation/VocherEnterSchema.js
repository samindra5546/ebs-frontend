import * as yup from 'yup';

const transactionSchema = yup.object().shape({
  accountNo: yup.string().required('Account No is required'),
  accName: yup.string(),
  drAmount: yup.string(),
  crAmount: yup.string()
  // accountParticular: yup.string(),
});

const VoucherEnterSchema = yup
  .object({
    // transNo: yup.string().required('This field is required'),
    transDate: yup
      .date()
      .nullable()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Transaction Date is required'),
    clearingDate: yup
      .date()
      .nullable()
      .transform((value) => (isNaN(value) ? undefined : value))
      .required('Value Date is required'),
    transactionDetailsGlobals: yup.array().of(transactionSchema),
    genParticular: yup.string().required('General Particulars is required')
  })
  .required();

export default VoucherEnterSchema;
