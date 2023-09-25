import * as yup from 'yup'
const CashFlowValidationSchema = yup
    .object({
        description: yup.string().required('Description is requied'),
        // .required('GL Code is Required'),
        // currencyInformationId: yup.number().required('Currency Code is required'),
        cfsParOrder: yup.number().required('Order No is required'),
        // .required("Branch is required")
        dataStatusFlag: yup.boolean().required('Status is requied'),
    })
    .required()

export default CashFlowValidationSchema
