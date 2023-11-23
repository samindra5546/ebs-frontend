import * as yup from 'yup';
const BranchWiseGlValidationSchema = yup
  .object({
    glCode: yup.string(),
    // .required('Gl code is requied'),
    branchName: yup.string(),
    // .required('Please give a branch name'),
    accStatus: yup.boolean(),
  })
  .required()
  
export default BranchWiseGlValidationSchema;