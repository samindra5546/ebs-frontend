import * as yup from 'yup';
const CashFlowValidationSchema = yup
  .object({
    code: yup
      .string()
      .min(4, 'Code must be at least 4 characters')
      .max(4, 'Code must be at most 4 characters')
      .required('Code is required'),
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

