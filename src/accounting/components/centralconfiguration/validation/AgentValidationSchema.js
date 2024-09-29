import * as yup from 'yup';
const AgentValidationSchema = yup
  .object({
    agentGroupId: yup.string().trim().required('This field is mandatory'),
    // chartOfParentAccountId: yup
    //   .string()
    //   .trim()
    //   .required('This field is mandatory'),
    accountNo: yup.string().trim().required('This field is mandatory'),
    emailAddress: yup
      .string()
      .trim()
      .email('Invalid email format') // Basic email validation
      .matches(
        /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
        'Invalid email format'
      ) // Custom regex for stricter validation
      .required('This field is mandatory'),
    mobileNumber: yup.string().trim().required('This field is mandatory'),
    currencyInformationId: yup
      .string()
      .trim()
      .required('This field is mandatory'),
    agentName: yup
      .string()
      .trim()
      .max(100, 'Maximum 100 characters allowed')
      .required('This field is mandatory')
  })
  .required();

export default AgentValidationSchema;

