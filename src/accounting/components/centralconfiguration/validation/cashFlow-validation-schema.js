import * as yup from 'yup';
const CashFlowValidationSchema = yup
  .object({
    caption: yup.string().required('Caption is required'),
    level: yup.string().required('Level is required'),
    // parentId: yup.string().required('Parent is required'),
    order: yup.string().required('Order is required')
    // description: yup.string().required('Description is requied'),
    // // .required('GL Code is Required'),
    // // currencyInformationId: yup.number().required('Currency Code is required'),
    // cfsParOrder: yup
    //   .number()
    //   .typeError('Order Field must contain only numbers')
    //   .required('Order Field is required'),
    // // .required("Branch is required")
    // dataStatusFlag: yup.boolean().required('Status is requied')
  })
  .required();

export default CashFlowValidationSchema;

