import * as yup from "yup";

const transactionSchema = yup.object().shape({
  accountNo: yup.string().required("This field is required"),
  accName: yup.string(),
  drAmount: yup.string(),
  crAmount: yup.string(),
  // accountParticular: yup.string(),
});

const VoucherEnterSchema = yup
  .object({
    // transNo: yup.string().required('This field is required'),
    transDate: yup.date(),
    clearingDate: yup
      .date()
      .required("This field is required")
      .nullable()
      .default(undefined),
    transactionDetailsGlobals: yup.array().of(transactionSchema),
    genParticular: yup.string().required("This field is required"),
  })
  .required();

export default VoucherEnterSchema;
